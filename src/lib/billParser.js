// Đọc nội dung bill chuyển khoản / biến động số dư (văn bản đã OCR) và trích xuất thông tin.
// Đầu vào: mảng "dòng" (mỗi dòng là các đoạn chữ cùng hàng, nối bằng " | ") hoặc chuỗi văn bản.

export function deaccent(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const BANKS = [
  ['Vietcombank', /vietcombank|\bvcb\b/],
  ['MB Bank', /\bmb\s?bank\b|\bmbbank\b|ngan hang quan doi/],
  ['Techcombank', /techcombank|\btcb\b/],
  ['BIDV', /\bbidv\b/],
  ['VietinBank', /vietinbank|vietin bank/],
  ['Agribank', /agribank/],
  ['ACB', /\bacb\b/],
  ['TPBank', /tpbank|tp bank/],
  ['VPBank', /vpbank|vp bank/],
  ['Sacombank', /sacombank/],
  ['VIB', /\bvib\b/],
  ['SHB', /\bshb\b/],
  ['HDBank', /hdbank/],
  ['OCB', /\bocb\b/],
  ['SeABank', /seabank/],
  ['MSB', /\bmsb\b/],
  ['LPBank', /lpbank|lienviet/],
  ['Eximbank', /eximbank/],
  ['Nam A Bank', /nam\s?a\s?bank/],
  ['Bac A Bank', /bac\s?a\s?bank/],
  ['PVcomBank', /pvcombank/],
  ['ABBANK', /abbank/],
  ['Kienlongbank', /kienlong/],
  ['VietABank', /vietabank/],
  ['SCB', /\bscb\b/],
  ['Shinhan', /shinhan/],
  ['Woori', /woori/],
  ['Cake', /\bcake\b/],
  ['Timo', /\btimo\b/],
  ['MoMo', /\bmomo\b/],
  ['ZaloPay', /zalopay|zalo pay/],
  ['Viettel Money', /viettel\s?money|viettelpay/],
  ['ShopeePay', /shopeepay/],
];

const AMOUNT_RE = /([+\-−–]?)\s*(\d{1,3}(?:[.,\s]\d{3})+|\d{4,})(?:[.,]\d{1,2}(?!\d))?\s*(vnd|vnđ|vnd\.|đ|₫|dong|d)?(?![\w\d])/gi;

const LABELS = {
  amount: /(so tien|tong tien|amount|so tien giao dich|so tien chuyen|gia tri|thanh tien)/,
  bad: /(so du|sd\s*:|\bsd\b|balance|phi|fee|han muc|so tai khoan|\bstk\b|tai khoan nguon|tai khoan nhan|account|ma giao dich|so tham chieu|ma gd|hotline|tong dai|so the)/,
  time: /(thoi gian|ngay giao dich|ngay|time|date)/,
  content: /^(noi dung( chuyen (khoan|tien))?( giao dich)?|loi nhan|mo ta|dien giai|message|description|content|nd)\s*[:|]?/,
  toName: /^(ten nguoi nhan|nguoi nhan|nguoi thu huong|ten nguoi thu huong|ten tai khoan nhan|ten tk nhan|chuyen den|chuyen toi|den|toi|beneficiary( name)?|to)\s*[:|]?/,
  fromName: /^(ten nguoi chuyen|nguoi chuyen|nguoi gui|tu|from|ten tai khoan chuyen)\s*[:|]?/,
  ref: /^(ma giao dich|ma gd|so giao dich|so tham chieu|ma tham chieu|ma tra soat|transaction (id|code)|ref(erence)?( no)?|trace)\s*[:|.]?/,
};

const INCOME = /(da nhan|nhan tien|ban vua nhan|nhan duoc|tien vao|ghi co|credit|received|tien ve|bien dong so du\s*\+|cong tien)/;
const EXPENSE = /(chuyen tien thanh cong|chuyen khoan thanh cong|giao dich thanh cong|thanh toan thanh cong|da chuyen|ghi no|tien ra|debit|tru tien|chuyen tien|chuyen khoan|thanh toan)/;

function toNumber(raw) {
  const digits = raw.replace(/[^\d]/g, '');
  return Number(digits) || 0;
}

function splitRow(row) {
  const parts = row.split('|').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) return parts;
  const i = row.indexOf(':');
  if (i > 0) return [row.slice(0, i).trim(), row.slice(i + 1).trim()].filter(Boolean);
  return [row.trim()];
}

// Lấy giá trị đi kèm nhãn: cùng dòng (sau nhãn) hoặc dòng kế tiếp.
function valueFor(rows, labelRe, accept = () => true) {
  for (let i = 0; i < rows.length; i++) {
    const d = deaccent(rows[i].text).trim();
    const m = d.match(labelRe);
    if (!m) continue;
    const parts = splitRow(rows[i].text);
    let candidates = [];
    if (parts.length > 1) candidates.push(parts.slice(1).join(' '));
    else {
      // "Nội dung chuyen tien dien" trên cùng một đoạn
      const rest = rows[i].text.trim().slice(m[0].length).replace(/^[\s:.\-|]+/, '');
      if (rest) candidates.push(rest);
    }
    if (rows[i + 1]) candidates.push(rows[i + 1].text.replace(/\|/g, ' ').trim());
    for (const c of candidates) {
      const v = c.replace(/\s+/g, ' ').trim();
      if (v && accept(v)) return v;
    }
  }
  return '';
}

function findAmount(rows) {
  const heights = rows.map((r) => r.h || 0).filter(Boolean).sort((a, b) => a - b);
  const medianH = heights.length ? heights[Math.floor(heights.length / 2)] : 0;
  let best = null;
  rows.forEach((row, idx) => {
    const d = deaccent(row.text);
    const prev = idx > 0 ? deaccent(rows[idx - 1].text) : '';
    const sameLabel = LABELS.amount.test(d);
    const prevLabel = LABELS.amount.test(prev) && !/\d{3}/.test(prev);
    const isBad = LABELS.bad.test(d) && !sameLabel;
    const prevBad = LABELS.bad.test(prev) && !LABELS.amount.test(prev) && !/\d{3}/.test(prev);
    AMOUNT_RE.lastIndex = 0;
    let m;
    while ((m = AMOUNT_RE.exec(row.text))) {
      const [, sign, num, cur] = m;
      const hasSep = /[.,\s]/.test(num);
      if (!cur && !hasSep) continue; // số dài không có dấu phân cách & không có đơn vị => số tài khoản
      if (/\s/.test(num) && !cur) continue;
      const value = toNumber(num);
      if (value < 1000 || value > 1e11) continue;
      // bỏ qua ngày tháng dạng 07.12.2026
      const around = row.text.slice(Math.max(0, m.index - 3), m.index + m[0].length + 3);
      if (/\d{1,2}[./-]\d{1,2}[./-]\d{2,4}/.test(around) && !cur) continue;
      let score = 0;
      if (sameLabel) score += 6;
      if (prevLabel) score += 5;
      if (cur) score += 3;
      if (sign) score += 2;
      if (medianH && row.h > medianH * 1.3) score += 2;
      if (isBad) score -= 10;
      if (prevBad && !sameLabel) score -= 4;
      if (!best || score > best.score) {
        best = { value, sign: sign && sign !== '+' ? '-' : sign, score, row: idx };
      }
    }
  });
  return best;
}

function findDate(rows) {
  const ordered = [...rows].sort((a, b) => {
    const la = LABELS.time.test(deaccent(a.text)) ? 0 : 1;
    const lb = LABELS.time.test(deaccent(b.text)) ? 0 : 1;
    return la - lb;
  });
  for (const r of ordered) {
    const t = r.text;
    const cands = [];
    for (const iso of t.matchAll(/(20\d{2})-(\d{1,2})-(\d{1,2})/g)) cands.push([+iso[1], +iso[2], +iso[3]]);
    for (const dm of t.matchAll(/(?<!\d)(\d{1,2})\s*([/\-.])\s*(\d{1,2})\s*\2\s*(\d{4}|\d{2})(?!\d)/g)) {
      let yy = +dm[4];
      if (yy < 100) yy += 2000;
      cands.push([yy, +dm[3], +dm[1]]);
    }
    const ok = cands.find(([yy, mm, dd]) => mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31 && yy >= 2015 && yy <= 2100);
    if (!ok) continue;
    const [y, mo, d] = ok;
    // tìm giờ trong cùng dòng, hoặc trong toàn bộ bill
    let tm = t.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (!tm) {
      for (const r2 of rows) { tm = r2.text.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/); if (tm) break; }
    }
    const hh = tm ? Math.min(23, +tm[1]) : 12;
    const mm = tm ? Math.min(59, +tm[2]) : 0;
    return new Date(y, mo - 1, d, hh, mm);
  }
  return null;
}

const CATEGORY_RULES = {
  chi: [
    ['Internet & điện thoại', / (dien thoai|internet|wifi|viettel|vnpt|fpt|mobifone|vinaphone|nap the|nap tien dt|cuoc dt|truyen hinh|cap quang) /],
    ['Điện nước', / (tien dien|evn|hoa don dien|dien thang|tien nuoc|nuoc sinh hoat|cap nuoc|nuoc thang|dien nuoc) /],
    ['Con cái & học hành', / (hoc phi|hoc them|truong|mam non|tieu hoc|thcs|thpt|sach vo|dong phuc|sua cho be|bim|ta bim) /],
    ['Đi lại & xăng', / (xang|petrolimex|grab|xanh sm|taxi|gui xe|ve xe|ve may bay|vietjet|vietnam airlines|bao duong xe|sua xe) /],
    ['Sức khỏe', / (thuoc|nha thuoc|benh vien|kham|nha khoa|pharmacity|long chau|an khang|bao hiem y te|xet nghiem) /],
    ['Ăn uống & chợ', / (an sang|an trua|an toi|an uong|tien com|com trua|di cho|tien cho|sieu thi|bach hoa|bhx|winmart|coopmart|go!|thuc pham|rau|thit|ca phe|cafe|tra sua|nha hang|quan an|banh mi|pho|bun) /],
    ['Nhà cửa', / (tien nha|thue nha|tien phong|sua nha|do gia dung|noi that|dien may|dien may xanh) /],
    ['Hiếu hỉ & biếu tặng', / (dam cuoi|mung cuoi|an cuoi|dam gio|phung vieng|bieu|mung tho|sinh nhat|li xi|mung) /],
    ['Trả nợ & trả góp', / (tra no|tra gop|tra tien vay|khoan vay|tat toan|home credit|fe credit) /],
    ['Mua sắm', / (shopee|lazada|tiki|tiktok shop|quan ao|giay dep|my pham) /],
    ['Bảo hiểm', / (bao hiem|prudential|manulife|aia|bao viet) /],
  ],
  thu: [
    ['Lương', / (luong|salary|tien cong) /],
    ['Thưởng', / (thuong|bonus) /],
    ['Kinh doanh', / (don hang|thanh toan don|tien hang|coc|dat coc|hop dong) /],
    ['Thu nợ', / (tra no|tra tien|hoan tien|tra lai) /],
    ['Được cho / biếu', / (bieu|cho con|mung|li xi|qua) /],
  ],
};

export function guessCategory(type, ...texts) {
  const s = ' ' + deaccent(texts.filter(Boolean).join(' ')).replace(/[^a-z0-9!]+/g, ' ') + ' ';
  for (const [name, re] of CATEGORY_RULES[type] || []) if (re.test(s)) return name;
  return '';
}

function toRows(input) {
  if (Array.isArray(input)) return input.map((r) => (typeof r === 'string' ? { text: r } : r));
  return String(input || '')
    .split(/\r?\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((text) => ({ text }));
}

export function parseBill(input) {
  const rows = toRows(input);
  const all = deaccent(rows.map((r) => r.text).join('\n'));

  const amt = findAmount(rows);
  let type = 'chi';
  if (amt?.sign === '+') type = 'thu';
  else if (amt?.sign === '-') type = 'chi';
  else if (INCOME.test(all) && !/(chuyen tien thanh cong|chuyen khoan thanh cong|da chuyen)/.test(all)) type = 'thu';
  else if (EXPENSE.test(all)) type = 'chi';

  let bank = '';
  let bankPos = Infinity;
  for (const [name, re] of BANKS) {
    const m = all.match(re);
    if (m && m.index < bankPos) { bank = name; bankPos = m.index; }
  }

  const note = valueFor(rows, LABELS.content, (v) => /[a-zA-ZÀ-ỹ]/.test(v) && !LABELS.amount.test(deaccent(v)));
  const looksName = (v) => /[A-Za-zÀ-ỹ]{2,}/.test(v) && !/^\d[\d\s.-]*$/.test(v);
  const counterparty =
    valueFor(rows, type === 'thu' ? LABELS.fromName : LABELS.toName, looksName) ||
    valueFor(rows, type === 'thu' ? LABELS.toName : LABELS.fromName, looksName);
  const refRaw = valueFor(rows, LABELS.ref, (v) => /[A-Za-z0-9]{5,}/.test(v));
  const ref = (refRaw.match(/[A-Za-z0-9]{5,}/) || [''])[0];

  const date = findDate(rows);
  const category = guessCategory(type, note, counterparty);

  return {
    amount: amt?.value || 0,
    type,
    date,
    note: note.slice(0, 200),
    counterparty: counterparty.replace(/\s*-\s*\d{6,}.*/, '').slice(0, 80),
    bank,
    ref,
    category,
    confident: !!amt && amt.score >= 3,
  };
}

// Ghép các dòng ML Kit thành hàng theo toạ độ (nhãn bên trái, giá trị bên phải cùng một hàng).
export function rowsFromBlocks(blocks) {
  const lines = [];
  for (const b of blocks || []) for (const l of b.lines || []) {
    const bb = l.boundingBox || {};
    if (!l.text) continue;
    lines.push({ text: l.text, x: bb.left || 0, y: ((bb.top || 0) + (bb.bottom || 0)) / 2, h: Math.max(1, (bb.bottom || 0) - (bb.top || 0)) });
  }
  lines.sort((a, b) => a.y - b.y);
  const rows = [];
  for (const l of lines) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - l.y) < Math.min(last.h, l.h) * 0.6) {
      last.items.push(l);
      last.h = Math.max(last.h, l.h);
    } else rows.push({ y: l.y, h: l.h, items: [l] });
  }
  return rows.map((r) => ({
    text: r.items.sort((a, b) => a.x - b.x).map((i) => i.text).join(' | '),
    h: r.h,
  }));
}
