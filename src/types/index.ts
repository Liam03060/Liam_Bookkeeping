/// 花销记录
export interface Expense {
  id: number;
  amount: number;
  major_cat: string;
  sub_cat: string;
  expense_date: string;
  note: string;
  created_at: string;
  updated_at: string;
}

/// 新建花销
export interface NewExpense {
  amount: number;
  major_cat: string;
  sub_cat: string;
  expense_date: string;
  note?: string;
}

/// 二级分类
export interface SubCategory {
  sub_name: string;
  sub_code: string;
}

/// 一级分类（含子分类）
export interface CategoryTreeNode {
  major_name: string;
  major_code: string;
  subs: SubCategory[];
}

/// 月度汇总
export interface MonthlySummary {
  major_cat: string;
  total_amount: number;
  count: number;
  percentage: number;
}

/// 分页查询参数
export interface ExpenseQuery {
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

/// 分页结果
export interface PaginatedExpenses {
  expenses: Expense[];
  total: number;
  page: number;
  page_size: number;
}
