mod commands;
mod db;
mod export;
mod models;

use db::Database;
use std::sync::Mutex;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // 初始化数据库（存储在 D 盘）
            let app_data_dir = std::path::PathBuf::from("D:/liam-ledger/data");
            std::fs::create_dir_all(&app_data_dir).expect("Failed to create app data dir");

            let db_path = db::get_db_path(&app_data_dir);
            log::info!("Database path: {:?}", db_path);

            let conn = db::init_db(&db_path).expect("Failed to initialize database");

            app.manage(Database {
                conn: Mutex::new(conn),
                db_path: db_path.clone(),
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::Destroyed = event {
                // 窗口关闭时自动备份数据库
                if let Some(db) = window.try_state::<Database>() {
                    let path = db.db_path.clone();
                    db::backup_db(&path);
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::add_expense,
            commands::get_expenses,
            commands::delete_expense,
            commands::get_monthly_summary,
            commands::get_categories,
            commands::add_major_category,
            commands::add_sub_category,
            commands::delete_sub_category,
            commands::delete_major_category,
            commands::rename_sub_category,
            commands::rename_major_category,
            export::export_csv,
            export::export_xlsx,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
