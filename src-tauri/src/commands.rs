use crate::db::Database;
use crate::models::*;
use tauri::State;

/// 添加一笔花销
#[tauri::command]
pub fn add_expense(
    db: State<Database>,
    amount: f64,
    major_cat: String,
    sub_cat: String,
    expense_date: String,
    note: Option<String>,
) -> Result<Expense, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let note = note.unwrap_or_default();

    conn.execute(
        "INSERT INTO expenses (amount, major_cat, sub_cat, expense_date, note)
         VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![amount, major_cat, sub_cat, expense_date, note],
    )
    .map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let expense = conn
        .query_row(
            "SELECT id, amount, major_cat, sub_cat, expense_date, note, created_at, updated_at
             FROM expenses WHERE id = ?1",
            rusqlite::params![id],
            |row| {
                Ok(Expense {
                    id: row.get(0)?,
                    amount: row.get(1)?,
                    major_cat: row.get(2)?,
                    sub_cat: row.get(3)?,
                    expense_date: row.get(4)?,
                    note: row.get(5)?,
                    created_at: row.get(6)?,
                    updated_at: row.get(7)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    Ok(expense)
}

/// 查询花销列表（分页 + 筛选 + 搜索）
#[tauri::command]
pub fn get_expenses(
    db: State<Database>,
    query: ExpenseQuery,
) -> Result<PaginatedExpenses, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let page = query.page.unwrap_or(1).max(1);
    let page_size = query.page_size.unwrap_or(20).max(1).min(100);
    let offset = (page - 1) * page_size;

    // 构建动态查询
    let mut where_clauses = Vec::new();
    let mut params: Vec<Box<dyn rusqlite::types::ToSql>> = Vec::new();

    if let Some(ref date_from) = query.date_from {
        where_clauses.push(format!("expense_date >= ?{}", params.len() + 1));
        params.push(Box::new(date_from.clone()));
    }
    if let Some(ref date_to) = query.date_to {
        where_clauses.push(format!("expense_date <= ?{}", params.len() + 1));
        params.push(Box::new(date_to.clone()));
    }
    if let Some(ref search) = query.search {
        if !search.is_empty() {
            let pattern = format!("%{}%", search);
            where_clauses.push(format!(
                "(note LIKE ?{} OR major_cat LIKE ?{} OR sub_cat LIKE ?{})",
                params.len() + 1,
                params.len() + 2,
                params.len() + 3
            ));
            params.push(Box::new(pattern.clone()));
            params.push(Box::new(pattern.clone()));
            params.push(Box::new(pattern));
        }
    }

    let where_sql = if where_clauses.is_empty() {
        String::new()
    } else {
        format!("WHERE {}", where_clauses.join(" AND "))
    };

    // 查询总数
    let count_sql = format!("SELECT COUNT(*) FROM expenses {}", where_sql);
    let total: i64 = {
        let mut stmt = conn.prepare(&count_sql).map_err(|e| e.to_string())?;
        let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
        stmt.query_row(param_refs.as_slice(), |row| row.get(0))
            .map_err(|e| e.to_string())?
    };

    // 查询数据
    let data_sql = format!(
        "SELECT id, amount, major_cat, sub_cat, expense_date, note, created_at, updated_at
         FROM expenses {}
         ORDER BY expense_date DESC, id DESC
         LIMIT ?{} OFFSET ?{}",
        where_sql,
        params.len() + 1,
        params.len() + 2
    );
    params.push(Box::new(page_size));
    params.push(Box::new(offset));

    let mut stmt = conn.prepare(&data_sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let expenses = stmt
        .query_map(param_refs.as_slice(), |row| {
            Ok(Expense {
                id: row.get(0)?,
                amount: row.get(1)?,
                major_cat: row.get(2)?,
                sub_cat: row.get(3)?,
                expense_date: row.get(4)?,
                note: row.get(5)?,
                created_at: row.get(6)?,
                updated_at: row.get(7)?,
            })
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    Ok(PaginatedExpenses {
        expenses,
        total,
        page,
        page_size,
    })
}

/// 删除一条花销记录
#[tauri::command]
pub fn delete_expense(db: State<Database>, id: i64) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM expenses WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

/// 获取月度汇总（按大类统计）
#[tauri::command]
pub fn get_monthly_summary(
    db: State<Database>,
    year: i32,
    month: u32,
) -> Result<Vec<MonthlySummary>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let date_prefix = format!("{}-{:02}", year, month);

    // 查询本月总金额
    let total: f64 = conn
        .query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE expense_date LIKE ?1",
            rusqlite::params![format!("{}%", date_prefix)],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    // 按大类汇总
    let mut stmt = conn
        .prepare(
            "SELECT major_cat, SUM(amount) as total, COUNT(*) as cnt
             FROM expenses
             WHERE expense_date LIKE ?1
             GROUP BY major_cat
             ORDER BY total DESC",
        )
        .map_err(|e| e.to_string())?;

    let summaries: Vec<MonthlySummary> = stmt
        .query_map(rusqlite::params![format!("{}%", date_prefix)], |row| {
            let cat_total: f64 = row.get(1)?;
            Ok(MonthlySummary {
                major_cat: row.get(0)?,
                total_amount: cat_total,
                count: row.get(2)?,
                percentage: if total > 0.0 {
                    (cat_total / total) * 100.0
                } else {
                    0.0
                },
            })
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    Ok(summaries)
}

/// 获取分类树
#[tauri::command]
pub fn get_categories(db: State<Database>) -> Result<Vec<CategoryTreeNode>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare(
            "SELECT major_name, major_code, sub_name, sub_code
             FROM categories
             ORDER BY major_code ASC, sort_order ASC",
        )
        .map_err(|e| e.to_string())?;

    let rows: Vec<(String, String, String, String)> = stmt
        .query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, String>(2)?,
                row.get::<_, String>(3)?,
            ))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    // 将平铺数据转为树形结构
    let mut tree: Vec<CategoryTreeNode> = Vec::new();
    let mut current_major: Option<CategoryTreeNode> = None;

    for (major_name, major_code, sub_name, sub_code) in rows {
        match &mut current_major {
            Some(node) if node.major_code == major_code => {
                // 同一个大类，直接向当前节点追加子分类
                node.subs.push(SubCategory {
                    sub_name,
                    sub_code,
                });
            }
            _ => {
                // 切换到大类，先把上一个存入 tree
                if let Some(node) = current_major.take() {
                    tree.push(node);
                }
                current_major = Some(CategoryTreeNode {
                    major_name: major_name.clone(),
                    major_code: major_code.clone(),
                    subs: vec![SubCategory {
                        sub_name,
                        sub_code,
                    }],
                });
            }
        }
    }
    if let Some(node) = current_major.take() {
        tree.push(node);
    }

    Ok(tree)
}

// ═══════════════════════════════════════════
// 分类管理 CRUD
// ═══════════════════════════════════════════

/// 添加新的一级分类
#[tauri::command]
pub fn add_major_category(db: State<Database>, major_name: String) -> Result<CategoryTreeNode, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // 获取下一个 major_code
    let max_code: i64 = conn
        .query_row(
            "SELECT COALESCE(MAX(CAST(major_code AS INTEGER)), 0) FROM categories",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    let new_code = format!("{:02}", max_code + 1);

    // 获取 sort_order
    let max_sort: i32 = conn
        .query_row("SELECT COALESCE(MAX(sort_order), -1) FROM categories", [], |row| row.get(0))
        .map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO categories (major_name, major_code, sub_name, sub_code, sort_order) VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![major_name, new_code, "其他", "01", max_sort + 1],
    ).map_err(|e| e.to_string())?;

    Ok(CategoryTreeNode {
        major_name,
        major_code: new_code,
        subs: vec![SubCategory { sub_name: "其他".into(), sub_code: "01".into() }],
    })
}

/// 添加二级分类到指定一级分类下
#[tauri::command]
pub fn add_sub_category(db: State<Database>, major_code: String, sub_name: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // 获取该大类下最大 sub_code
    let max_sub: i64 = conn
        .query_row(
            "SELECT COALESCE(MAX(CAST(sub_code AS INTEGER)), 0) FROM categories WHERE major_code = ?1",
            rusqlite::params![&major_code],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    let new_sub = format!("{:02}", max_sub + 1);

    let max_sort: i32 = conn
        .query_row(
            "SELECT COALESCE(MAX(sort_order), -1) FROM categories",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    // 查 major_name
    let major_name: String = conn
        .query_row(
            "SELECT major_name FROM categories WHERE major_code = ?1 LIMIT 1",
            rusqlite::params![&major_code],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO categories (major_name, major_code, sub_name, sub_code, sort_order) VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![major_name, major_code, sub_name, new_sub, max_sort + 1],
    ).map_err(|e| e.to_string())?;

    Ok(())
}

/// 删除一个二级分类
#[tauri::command]
pub fn delete_sub_category(db: State<Database>, major_code: String, sub_code: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // 不允许删除大类下最后一个子分类
    let count: i64 = conn
        .query_row(
            "SELECT COUNT(*) FROM categories WHERE major_code = ?1",
            rusqlite::params![&major_code],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    if count <= 1 {
        return Err("每个大类至少保留一个子分类哦～".into());
    }

    conn.execute(
        "DELETE FROM categories WHERE major_code = ?1 AND sub_code = ?2",
        rusqlite::params![major_code, sub_code],
    ).map_err(|e| e.to_string())?;

    Ok(())
}

/// 删除一级分类及其所有子分类
#[tauri::command]
pub fn delete_major_category(db: State<Database>, major_code: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "DELETE FROM categories WHERE major_code = ?1",
        rusqlite::params![&major_code],
    ).map_err(|e| e.to_string())?;

    Ok(())
}

/// 重命名二级分类
#[tauri::command]
pub fn rename_sub_category(
    db: State<Database>,
    major_code: String,
    sub_code: String,
    new_name: String,
) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "UPDATE categories SET sub_name = ?1 WHERE major_code = ?2 AND sub_code = ?3",
        rusqlite::params![new_name, major_code, sub_code],
    ).map_err(|e| e.to_string())?;

    Ok(())
}

/// 重命名一级分类
#[tauri::command]
pub fn rename_major_category(
    db: State<Database>,
    major_code: String,
    new_name: String,
) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "UPDATE categories SET major_name = ?1 WHERE major_code = ?2",
        rusqlite::params![new_name, major_code],
    ).map_err(|e| e.to_string())?;

    Ok(())
}
