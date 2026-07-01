use serde::{Deserialize, Serialize};

/// 花销记录
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Expense {
    pub id: i64,
    pub amount: f64,
    pub major_cat: String,
    pub sub_cat: String,
    pub expense_date: String,
    pub note: String,
    pub created_at: String,
    pub updated_at: String,
}

/// 新建花销的请求体
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewExpense {
    pub amount: f64,
    pub major_cat: String,
    pub sub_cat: String,
    pub expense_date: String,
    pub note: Option<String>,
}

/// 分类字典
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Category {
    pub id: i64,
    pub major_name: String,
    pub major_code: String,
    pub sub_name: String,
    pub sub_code: String,
    pub sort_order: i32,
}

/// 一级分类（含子分类列表）
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CategoryTreeNode {
    pub major_name: String,
    pub major_code: String,
    pub subs: Vec<SubCategory>,
}

/// 二级分类
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubCategory {
    pub sub_name: String,
    pub sub_code: String,
}

/// 月度汇总数据
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MonthlySummary {
    pub major_cat: String,
    pub total_amount: f64,
    pub count: i64,
    pub percentage: f64,
}

/// 分页查询参数
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExpenseQuery {
    pub date_from: Option<String>,
    pub date_to: Option<String>,
    pub search: Option<String>,
    pub page: Option<i64>,
    pub page_size: Option<i64>,
}

/// 分页结果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaginatedExpenses {
    pub expenses: Vec<Expense>,
    pub total: i64,
    pub page: i64,
    pub page_size: i64,
}
