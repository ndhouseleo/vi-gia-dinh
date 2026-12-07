import { parseBill } from '../../src/lib/billParser.js';
const TEXTS = {
  bill1: ['NGÂN HÀNG MẪU', 'Chuyển tiền thành công', '-500.000 VND', 'Thời gian | 21:35 - 07/12/2026', 'Tên người nhận | NGUYEN THI HOA', 'Tài khoản nhận | 0123 456 789', 'Nội dung | Tien dien thang 11', 'Mã giao dịch | FT26341A1B2C'],
  bill2: ['NGÂN HÀNG MẪU', 'Chuyển khoản thành công', '-1.250.000 VND', 'Thời gian | 07:15 - 06/12/2026', 'Người nhận | TRUONG MAM NON HOA SEN', 'Tài khoản nhận | 9988 776 655', 'Nội dung | hoc phi be Na thang 12', 'Mã giao dịch | FT26340Z9Y8X'],
  bill3: ['NGÂN HÀNG MẪU', 'Bạn vừa nhận tiền', '+3.500.000 VND', 'Thời gian | 10:02 - 05/12/2026', 'Người chuyển | TRAN VAN BINH', 'Từ tài khoản | 1122 334 455', 'Nội dung | tra tien hang', 'Mã giao dịch | FT26339K7L6M'],
};
export const canScan = () => true;
const read = (file) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
export async function scanBill(file) {
  await new Promise((r) => setTimeout(r, 900));
  const key = file.name.replace(/\..*$/, '');
  return { ...parseBill(TEXTS[key] || TEXTS.bill1), thumb: await read(file) };
}
