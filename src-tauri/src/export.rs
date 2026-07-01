use crate::models::Expense;
use chrono::Local;

const EXPORT_DIR: &str = "D:/liam-ledger/exports";

fn ensure_export_dir() -> Result<(), String> {
    std::fs::create_dir_all(EXPORT_DIR).map_err(|e| format!("创建导出目录失败: {}", e))
}

fn timestamp_filename(ext: &str) -> String {
    let now = Local::now();
    format!(
        "{}/花销导出_{}.{}",
        EXPORT_DIR,
        now.format("%Y%m%d_%H%M%S"),
        ext
    )
}

/// 导出花销列表为 CSV，返回文件路径
#[tauri::command]
pub fn export_csv(expenses: Vec<Expense>) -> Result<String, String> {
    ensure_export_dir()?;
    let file_path = timestamp_filename("csv");

    let mut wtr = csv::Writer::from_path(&file_path).map_err(|e| e.to_string())?;

    // 写入 BOM 以便 Excel 正确识别中文 UTF-8
    wtr.write_record(&[
        "ID", "金额", "一级分类", "二级分类", "日期", "备注", "创建时间", "更新时间",
    ])
    .map_err(|e| e.to_string())?;

    for e in &expenses {
        wtr.write_record(&[
            e.id.to_string(),
            format!("{:.2}", e.amount),
            e.major_cat.clone(),
            e.sub_cat.clone(),
            e.expense_date.clone(),
            e.note.clone(),
            e.created_at.clone(),
            e.updated_at.clone(),
        ])
        .map_err(|e| e.to_string())?;
    }

    wtr.flush().map_err(|e| e.to_string())?;
    Ok(file_path)
}

/// 导出花销列表为 Excel (xlsx)，返回文件路径
#[tauri::command]
pub fn export_xlsx(expenses: Vec<Expense>) -> Result<String, String> {
    use rust_xlsxwriter::*;

    ensure_export_dir()?;
    let file_path = timestamp_filename("xlsx");

    let mut workbook = Workbook::new();
    let worksheet = workbook.add_worksheet();

    // 标题行样式
    let header_format = Format::new()
        .set_bold()
        .set_background_color(Color::RGB(0x4472C4))
        .set_font_color(Color::White)
        .set_border(FormatBorder::Thin);

    // 表头
    let headers = ["ID", "金额", "一级分类", "二级分类", "日期", "备注", "创建时间", "更新时间"];
    for (col, header) in headers.iter().enumerate() {
        worksheet
            .write_string_with_format(0, col as u16, *header, &header_format)
            .map_err(|e| e.to_string())?;
    }

    // 列宽
    worksheet.set_column_width(0, 5).map_err(|e| e.to_string())?;
    worksheet.set_column_width(1, 10).map_err(|e| e.to_string())?;
    worksheet.set_column_width(2, 12).map_err(|e| e.to_string())?;
    worksheet.set_column_width(3, 14).map_err(|e| e.to_string())?;
    worksheet.set_column_width(4, 12).map_err(|e| e.to_string())?;
    worksheet.set_column_width(5, 30).map_err(|e| e.to_string())?;
    worksheet.set_column_width(6, 20).map_err(|e| e.to_string())?;
    worksheet.set_column_width(7, 20).map_err(|e| e.to_string())?;

    let amount_format = Format::new().set_num_format("¥#,##0.00");

    for (row, e) in expenses.iter().enumerate() {
        let r = (row + 1) as u32;
        worksheet.write_number(r, 0, e.id as f64).map_err(|e| e.to_string())?;
        worksheet.write_number_with_format(r, 1, e.amount, &amount_format).map_err(|e| e.to_string())?;
        worksheet.write_string(r, 2, &e.major_cat).map_err(|e| e.to_string())?;
        worksheet.write_string(r, 3, &e.sub_cat).map_err(|e| e.to_string())?;
        worksheet.write_string(r, 4, &e.expense_date).map_err(|e| e.to_string())?;
        worksheet.write_string(r, 5, &e.note).map_err(|e| e.to_string())?;
        worksheet.write_string(r, 6, &e.created_at).map_err(|e| e.to_string())?;
        worksheet.write_string(r, 7, &e.updated_at).map_err(|e| e.to_string())?;
    }

    workbook.save(&file_path).map_err(|e| e.to_string())?;
    Ok(file_path)
}
