use rusqlite::{Connection, Result as SqliteResult};
use std::path::PathBuf;
use std::sync::Mutex;

pub struct Database {
    pub conn: Mutex<Connection>,
    pub db_path: PathBuf,
}

/// 备份数据库到同目录下的 .backup 文件
pub fn backup_db(db_path: &PathBuf) {
    let backup_path = db_path.with_extension("db.backup");
    if let Err(e) = std::fs::copy(db_path, &backup_path) {
        log::error!("数据库备份失败: {}", e);
    } else {
        log::info!("数据库已备份到: {:?}", backup_path);
    }
}

/// 获取数据库文件路径（应用数据目录）
pub fn get_db_path(app_data_dir: &PathBuf) -> PathBuf {
    app_data_dir.join("liam_ledger.db")
}

/// 初始化数据库：创建表 + 种子数据
pub fn init_db(db_path: &PathBuf) -> SqliteResult<Connection> {
    let conn = Connection::open(db_path)?;

    // 启用 WAL 模式，提升并发性能
    conn.execute_batch("PRAGMA journal_mode=WAL;")?;
    conn.execute_batch("PRAGMA foreign_keys=ON;")?;

    // 创建花销表
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS expenses (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            amount        REAL NOT NULL,
            major_cat     TEXT NOT NULL,
            sub_cat       TEXT NOT NULL,
            expense_date  TEXT NOT NULL,
            note          TEXT DEFAULT '',
            created_at    TEXT DEFAULT (datetime('now','localtime')),
            updated_at    TEXT DEFAULT (datetime('now','localtime'))
        );

        CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date DESC);
        CREATE INDEX IF NOT EXISTS idx_expenses_major ON expenses(major_cat, expense_date);"
    )?;

    // 创建分类字典表
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS categories (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            major_name  TEXT NOT NULL,
            major_code  TEXT NOT NULL,
            sub_name    TEXT NOT NULL,
            sub_code    TEXT NOT NULL,
            sort_order  INTEGER NOT NULL,
            UNIQUE(major_code, sub_code)
        );"
    )?;

    // 种子数据：仅在表为空时插入
    let count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM categories",
        [],
        |row| row.get(0),
    )?;

    if count == 0 {
        seed_categories(&conn)?;
    }

    Ok(conn)
}

/// 预设分类种子数据
fn seed_categories(conn: &Connection) -> SqliteResult<()> {
    let categories = vec![
        // 01. 餐饮饮食
        ("餐饮饮食", "01", "早餐", "01"),
        ("餐饮饮食", "01", "午餐", "02"),
        ("餐饮饮食", "01", "晚餐", "03"),
        ("餐饮饮食", "01", "零食小吃", "04"),
        ("餐饮饮食", "01", "水果", "05"),
        ("餐饮饮食", "01", "饮品奶茶", "06"),
        ("餐饮饮食", "01", "外卖配送费", "07"),
        ("餐饮饮食", "01", "聚餐聚会", "08"),
        ("餐饮饮食", "01", "其他餐饮", "09"),
        // 02. 交通出行
        ("交通出行", "02", "公交", "01"),
        ("交通出行", "02", "地铁", "02"),
        ("交通出行", "02", "出租车", "03"),
        ("交通出行", "02", "网约车/滴滴", "04"),
        ("交通出行", "02", "共享单车", "05"),
        ("交通出行", "02", "火车/高铁", "06"),
        ("交通出行", "02", "飞机票", "07"),
        ("交通出行", "02", "加油/充电", "08"),
        ("交通出行", "02", "停车费", "09"),
        ("交通出行", "02", "高速过路费", "10"),
        ("交通出行", "02", "其他交通", "11"),
        // 03. 购物消费
        ("购物消费", "03", "日用百货", "01"),
        ("购物消费", "03", "数码电子", "02"),
        ("购物消费", "03", "家居用品", "03"),
        ("购物消费", "03", "图书文具", "04"),
        ("购物消费", "03", "宠物用品", "05"),
        ("购物消费", "03", "运动户外", "06"),
        ("购物消费", "03", "美妆护肤", "07"),
        ("购物消费", "03", "礼品礼物", "08"),
        ("购物消费", "03", "其他购物", "09"),
        // 04. 住房居家
        ("住房居家", "04", "房租", "01"),
        ("住房居家", "04", "房贷", "02"),
        ("住房居家", "04", "水费", "03"),
        ("住房居家", "04", "电费", "04"),
        ("住房居家", "04", "燃气费", "05"),
        ("住房居家", "04", "物业费", "06"),
        ("住房居家", "04", "网费宽带", "07"),
        ("住房居家", "04", "维修装修", "08"),
        ("住房居家", "04", "家政清洁", "09"),
        ("住房居家", "04", "其他居家", "10"),
        // 05. 服饰美容
        ("服饰美容", "05", "衣服", "01"),
        ("服饰美容", "05", "鞋帽", "02"),
        ("服饰美容", "05", "箱包", "03"),
        ("服饰美容", "05", "配饰首饰", "04"),
        ("服饰美容", "05", "美发美甲", "05"),
        ("服饰美容", "05", "其他服饰", "06"),
        // 06. 医疗健康
        ("医疗健康", "06", "门诊挂号", "01"),
        ("医疗健康", "06", "药品", "02"),
        ("医疗健康", "06", "检查体检", "03"),
        ("医疗健康", "06", "住院", "04"),
        ("医疗健康", "06", "牙科", "05"),
        ("医疗健康", "06", "眼镜/隐形", "06"),
        ("医疗健康", "06", "保健品", "07"),
        ("医疗健康", "06", "健身", "08"),
        ("医疗健康", "06", "其他医疗", "09"),
        // 07. 休闲娱乐
        ("休闲娱乐", "07", "电影", "01"),
        ("休闲娱乐", "07", "游戏充值", "02"),
        ("休闲娱乐", "07", "视频会员", "03"),
        ("休闲娱乐", "07", "音乐会员", "04"),
        ("休闲娱乐", "07", "旅游度假", "05"),
        ("休闲娱乐", "07", "景点门票", "06"),
        ("休闲娱乐", "07", "KTV/桌游", "07"),
        ("休闲娱乐", "07", "演出展览", "08"),
        ("休闲娱乐", "07", "其他娱乐", "09"),
        // 08. 教育学习
        ("教育学习", "08", "学费", "01"),
        ("教育学习", "08", "培训课程", "02"),
        ("教育学习", "08", "书籍教材", "03"),
        ("教育学习", "08", "考试报名", "04"),
        ("教育学习", "08", "文具耗材", "05"),
        ("教育学习", "08", "网课订阅", "06"),
        ("教育学习", "08", "其他教育", "07"),
        // 09. 通讯联络
        ("通讯联络", "09", "手机话费", "01"),
        ("通讯联络", "09", "流量套餐", "02"),
        ("通讯联络", "09", "快递邮寄", "03"),
        ("通讯联络", "09", "其他通讯", "04"),
        // 10. 人情往来
        ("人情往来", "10", "红包礼金", "01"),
        ("人情往来", "10", "婚礼份子", "02"),
        ("人情往来", "10", "生日礼物", "03"),
        ("人情往来", "10", "请客吃饭", "04"),
        ("人情往来", "10", "探病慰问", "05"),
        ("人情往来", "10", "捐赠慈善", "06"),
        ("人情往来", "10", "其他人情", "07"),
        // 11. 金融保险
        ("金融保险", "11", "银行手续费", "01"),
        ("金融保险", "11", "利息支出", "02"),
        ("金融保险", "11", "保险保费", "03"),
        ("金融保险", "11", "信用卡年费", "04"),
        ("金融保险", "11", "理财亏损", "05"),
        ("金融保险", "11", "其他金融", "06"),
        // 12. 其他支出
        ("其他支出", "12", "税费", "01"),
        ("其他支出", "12", "罚款滞纳金", "02"),
        ("其他支出", "12", "丢失损坏", "03"),
        ("其他支出", "12", "以上未涵盖", "04"),
    ];

    let mut stmt = conn.prepare(
        "INSERT INTO categories (major_name, major_code, sub_name, sub_code, sort_order)
         VALUES (?1, ?2, ?3, ?4, ?5)"
    )?;

    for (i, (major, major_code, sub, sub_code)) in categories.iter().enumerate() {
        stmt.execute(rusqlite::params![major, major_code, sub, sub_code, i as i32])?;
    }

    Ok(())
}
