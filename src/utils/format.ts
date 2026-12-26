export function formatYen(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}¥${Math.abs(amount).toLocaleString('ja-JP')}`;
}

export function formatSignedYen(amount: number): string {
  if (amount === 0) return '¥0';
  const sign = amount > 0 ? '+' : '-';
  return `${sign}¥${Math.abs(amount).toLocaleString('ja-JP')}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('ja-JP');
}

export function calcTax10(amountExclTax: number): number {
  return Math.floor(amountExclTax * 0.1);
}

export function getCurrentTimeStamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function getCurrentDateTimeStamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}/${mo}/${dd} ${getCurrentTimeStamp()}`;
}
