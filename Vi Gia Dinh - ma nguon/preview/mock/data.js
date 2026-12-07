// Dữ liệu giả lập trong bộ nhớ cho bản xem thử (thay cho Firebase).
import { useEffect, useState } from 'react';
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const ME = 'u1';
export const store = {
  family: { id: 'f1', name: 'Nhà mình', inviteCode: 'K7M2QX', ownerUid: ME, members: [ME, 'u2', 'u3'], memberNames: { u1: 'Bố Dũng', u2: 'Mẹ Hoa', u3: 'Bà nội' }, customCategories: { chi: [], thu: [] } },
  profile: { name: 'Bố Dũng', familyId: 'f1' },
  tx: [], images: {},
};
const now = new Date();
const Y = now.getFullYear(), M = now.getMonth();
const seed = [
  ['chi', 85000, 'Ăn uống & chợ', 'đi chợ sáng', 0, 8, 'u2'], ['chi', 45000, 'Ăn uống & chợ', 'bánh mì + cà phê', 0, 7, 'u1'],
  ['thu', 15000000, 'Lương', 'Lương tháng trước', 4, 10, 'u1'], ['chi', 300000, 'Đi lại & xăng', 'đổ xăng', 1, 17, 'u1'],
  ['chi', 2000000, 'Hiếu hỉ & biếu tặng', 'đám cưới em Tâm', 2, 11, 'u1'], ['thu', 4500000, 'Kinh doanh', 'bán hàng online', 3, 20, 'u2'],
  ['chi', 240000, 'Internet & điện thoại', 'cước FPT', 5, 9, 'u2'], ['chi', 650000, 'Ăn uống & chợ', 'siêu thị cuối tuần', 6, 16, 'u2'],
  ['chi', 180000, 'Sức khỏe', 'thuốc cảm cho bé', 3, 19, 'u3'], ['chi', 120000, 'Ăn uống & chợ', 'rau, thịt', 2, 6, 'u3'],
  ['chi', 1500000, 'Mua sắm', 'áo khoác cho bé', 8, 15, 'u2'], ['chi', 90000, 'Ăn uống & chợ', 'trái cây', 9, 17, 'u3'],
];
seed.forEach(([type, amount, category, note, ago, h, by], i) => {
  const date = new Date(Y, M, Math.max(1, now.getDate() - ago), h, 10 + i);
  store.tx.push({ id: 's' + i, type, amount, category, note, date, createdBy: by, createdByName: store.family.memberNames[by], source: 'manual', counterparty: '', bank: '' });
});
// vài tháng trước cho thống kê năm
for (let m = 0; m < M; m++) {
  store.tx.push({ id: 'l' + m, type: 'thu', amount: 15000000 + (m % 3) * 2000000, category: 'Lương', note: 'Lương', date: new Date(Y, m, 5, 10), createdBy: 'u1', createdByName: 'Bố Dũng', source: 'manual' });
  [['Ăn uống & chợ', 4200000], ['Điện nước', 650000 + m * 20000], ['Con cái & học hành', 1250000], ['Đi lại & xăng', 800000], ['Hiếu hỉ & biếu tặng', m % 2 ? 1000000 : 300000]]
    .forEach(([c, a], k) => store.tx.push({ id: `c${m}-${k}`, type: 'chi', amount: a + ((m * 137000) % 500000), category: c, note: c, date: new Date(Y, m, 3 + k * 5, 9), createdBy: k % 2 ? 'u2' : 'u1', createdByName: k % 2 ? 'Mẹ Hoa' : 'Bố Dũng', source: 'manual' }));
}
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 150));
export const userRef = () => ({ path: 'u' });
export const familyRef = () => ({ path: 'f' });
export async function ensureProfile() {}
export async function createFamily() {} export async function joinFamily() {}
export async function newInviteCode() { store.family = { ...store.family, inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase() }; emit(); }
export async function leaveFamily() { throw new Error('Bản xem thử: không rời gia đình được.'); }
export async function removeMember(f, uid) { const n = { ...store.family.memberNames }; delete n[uid]; store.family = { ...store.family, members: store.family.members.filter((x) => x !== uid), memberNames: n }; emit(); }
export async function deleteAccount() { throw new Error('Bản xem thử: không xóa tài khoản được.'); }
export async function renameMe() {} export async function renameFamily() {}
export async function saveTx(fid, user, profile, tx, thumb) {
  const data = { ...tx, category: tx.category || 'Khác', hasImage: tx.hasImage || !!thumb };
  delete data.thumb; delete data.confident;
  let id = tx.id;
  if (id) store.tx = store.tx.map((t) => (t.id === id ? { ...t, ...data } : t));
  else { id = 'n' + Date.now(); store.tx = [{ ...data, id, createdBy: 'u1', createdByName: 'Bố Dũng' }, ...store.tx]; }
  if (thumb) store.images[id] = thumb;
  emit(); return delay(id);
}
export async function deleteTx(fid, tx) { store.tx = store.tx.filter((t) => t.id !== tx.id); emit(); }
export async function loadBillImage(fid, id) { return store.images[id] || null; }
export async function findDuplicate(fid, tx) { return tx.billRef ? store.tx.find((t) => t.billRef === tx.billRef) || null : null; }
export async function addCustomCategory(f, type, name) { const c = store.family.customCategories; store.family = { ...store.family, customCategories: { ...c, [type]: [...new Set([...(c[type] || []), name])] } }; emit(); }
export async function removeCustomCategory(f, type, name) { const c = store.family.customCategories; store.family = { ...store.family, customCategories: { ...c, [type]: c[type].filter((x) => x !== name) } }; emit(); }
export function useStore() { const [, set] = useState(0); useEffect(() => { const f = () => set((x) => x + 1); subs.add(f); return () => subs.delete(f); }, []); return store; }
export function useRangeTx(fid, start, end) {
  const s = useStore();
  const items = s.tx.filter((t) => t.date >= start && t.date < end).sort((a, b) => b.date - a.date);
  return { items, loading: false };
}
export function useDoc() { return null; }
