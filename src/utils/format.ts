/// 格式化金额为人民币
export function formatRMB(amount: number): string {
  if (amount === 0) return '¥0.00';
  const sign = amount < 0 ? '-' : '';
  return `${sign}¥${Math.abs(amount).toFixed(2)}`;
}

/// 格式化日期为中文
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  // ISO 8601: YYYY-MM-DD
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[0]}年${parseInt(parts[1])}月${parseInt(parts[2])}日`;
  }
  // datetime: YYYY-MM-DD HH:mm:ss
  const [d, t] = dateStr.split(' ');
  if (d && t) {
    const dp = d.split('-');
    const tp = t.split(':');
    return `${dp[0]}年${parseInt(dp[1])}月${parseInt(dp[2])}日 ${tp[0]}:${tp[1]}`;
  }
  return dateStr;
}

/// 获取今天的日期字符串 YYYY-MM-DD
export function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/// 获取本月的第一天
export function monthFirstDay(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-01`;
}

/// 获取本周的第一天（周一）
export function weekFirstDay(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const dayStr = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${dayStr}`;
}
