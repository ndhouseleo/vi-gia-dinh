import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBill, rowsFromBlocks } from '../src/lib/billParser.js';

test('Vietcombank - chuyển tiền thành công (nhãn | giá trị)', () => {
  const r = parseBill([
    'Vietcombank',
    'Chuyển tiền thành công',
    '500,000 VND',
    '21:35 Thứ Hai 07/12/2026',
    'Tên người nhận | NGUYEN THI HOA',
    'Tài khoản nhận | 0123456789',
    'Ngân hàng nhận | MB Bank',
    'Mã giao dịch | 5342 FT26341XYZ12',
    'Nội dung | Tien dien thang 11',
  ]);
  assert.equal(r.amount, 500000);
  assert.equal(r.type, 'chi');
  assert.equal(r.bank, 'Vietcombank');
  assert.equal(r.counterparty, 'NGUYEN THI HOA');
  assert.equal(r.note, 'Tien dien thang 11');
  assert.equal(r.category, 'Điện nước');
  assert.equal(r.date.getDate(), 7);
  assert.equal(r.date.getMonth(), 11);
  assert.equal(r.date.getHours(), 21);
});

test('MB Bank - nhãn và giá trị ở hai dòng, có số dư gây nhiễu', () => {
  const r = parseBill(`MB BANK
Chuyển khoản thành công
Số tiền
1.250.000 VND
Số dư khả dụng: 15.320.000 VND
Người nhận
TRAN VAN BINH
Nội dung chuyển khoản
hoc phi be Na thang 12
Thời gian
08/12/2026 07:15:20`);
  assert.equal(r.amount, 1250000);
  assert.equal(r.type, 'chi');
  assert.equal(r.bank, 'MB Bank');
  assert.equal(r.counterparty, 'TRAN VAN BINH');
  assert.equal(r.category, 'Con cái & học hành');
  assert.equal(r.date.getHours(), 7);
});

test('Biến động số dư - tiền vào', () => {
  const r = parseBill('Techcombank: TK 1903xxxx5678 | GD: +3,500,000VND 05/12/26 10:02 | SD: 20,100,000VND | ND: CHUYEN LUONG THANG 11');
  assert.equal(r.amount, 3500000);
  assert.equal(r.type, 'thu');
  assert.equal(r.date.getFullYear(), 2026);
});

test('MoMo - số tiền có dấu trừ và đ', () => {
  const r = parseBill(['MoMo', 'Chuyển tiền thành công', '-85.000đ', 'Lời nhắn: tien cafe sang', '07/12/2026 08:30']);
  assert.equal(r.amount, 85000);
  assert.equal(r.type, 'chi');
  assert.equal(r.bank, 'MoMo');
  assert.equal(r.category, 'Ăn uống & chợ');
});

test('Nhận tiền', () => {
  const r = parseBill(['Bạn vừa nhận được tiền', '+2.000.000 VND', 'Từ: LE VAN CUONG', 'Nội dung: tra no anh', '01/12/2026 19:00']);
  assert.equal(r.type, 'thu');
  assert.equal(r.amount, 2000000);
  assert.equal(r.counterparty, 'LE VAN CUONG');
});

test('Ghép hàng từ toạ độ ML Kit', () => {
  const blocks = [
    { lines: [{ text: 'Số tiền', boundingBox: { left: 10, top: 100, right: 80, bottom: 120 } }] },
    { lines: [{ text: '750,000 VND', boundingBox: { left: 300, top: 102, right: 420, bottom: 122 } }] },
    { lines: [{ text: 'Nội dung', boundingBox: { left: 10, top: 140, right: 80, bottom: 160 } }] },
    { lines: [{ text: 'mua thuoc cho me', boundingBox: { left: 300, top: 141, right: 450, bottom: 161 } }] },
  ];
  const rows = rowsFromBlocks(blocks);
  assert.equal(rows[0].text, 'Số tiền | 750,000 VND');
  const r = parseBill(rows);
  assert.equal(r.amount, 750000);
  assert.equal(r.note, 'mua thuoc cho me');
  assert.equal(r.category, 'Sức khỏe');
});

test('Giờ đứng trước ngày: "21:35 - 07/12/2026"', () => {
  const r = parseBill(['Chuyển tiền thành công', '-500.000 VND', 'Thời gian | 21:35 - 07/12/2026', 'Nội dung | tra tien hang']);
  assert.equal(r.date.getDate(), 7);
  assert.equal(r.date.getMonth(), 11);
  assert.equal(r.date.getHours(), 21);
  assert.equal(r.date.getMinutes(), 35);
});
