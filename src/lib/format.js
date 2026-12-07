export const fmt = (n) => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const money = (n) => fmt(n) + ' đ';
export const parseMoney = (s) => Number(String(s ?? '').replace(/[^\d]/g, '')) || 0;

export function shortMoney(n) {
  const v = Math.abs(n);
  if (v >= 1e9) return (n / 1e9).toFixed(v >= 1e10 ? 0 : 1).replace('.', ',') + ' tỷ';
  if (v >= 1e6) return (n / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace('.', ',').replace(',0', '') + ' tr';
  if (v >= 1e3) return Math.round(n / 1e3) + 'k';
  return String(Math.round(n));
}

const pad = (n) => String(n).padStart(2, '0');
const WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dateLabel = (d) => `${WEEKDAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const timeLabel = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const toLocalInput = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const fromLocalInput = (s) => (s ? new Date(s) : new Date());

export const monthStart = (y, m) => new Date(y, m, 1);
export const monthEnd = (y, m) => new Date(y, m + 1, 1);
export const monthLabel = (y, m) => `Tháng ${m + 1}/${y}`;

export function makeCode(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  for (const n of arr) s += chars[n % chars.length];
  return s;
}
