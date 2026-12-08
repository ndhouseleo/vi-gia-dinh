import Icon from '../components/Icon.jsx';
import { iconOf } from '../lib/categories.js';
import { fmt, timeLabel } from '../lib/format.js';

export function totals(items) {
  let thu = 0;
  let chi = 0;
  for (const t of items) t.type === 'thu' ? (thu += t.amount) : (chi += t.amount);
  return { thu, chi, net: thu - chi };
}

export function groupBy(items, keyFn) {
  const m = new Map();
  for (const t of items) {
    const k = keyFn(t);
    m.set(k, (m.get(k) || 0) + t.amount);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function TxItem({ tx, family, onClick, showMember = true }) {
  const who = family.memberNames?.[tx.createdBy] || tx.createdByName || '';
  return (
    <button className="tx" onClick={() => onClick(tx)}>
      <span className={'tx-icon ' + tx.type}><Icon name={iconOf(family, tx.type, tx.category)} /></span>
      <span className="tx-main">
        <b>{tx.note || tx.category}</b>
        <small>
          {tx.note ? tx.category + ' · ' : ''}
          {timeLabel(tx.date)}
          {showMember && who ? ' · ' + who : ''}
          {tx.source === 'bill' && <span className="bill-flag"> · <Icon name="receipt" size={13} /> bill</span>}
        </small>
      </span>
      <span className={'tx-amt ' + tx.type}>{tx.type === 'thu' ? '+' : '−'}{fmt(tx.amount)}</span>
    </button>
  );
}

export function SummaryCard({ items, label }) {
  const { thu, chi, net } = totals(items);
  return (
    <div className="summary">
      <div className="summary-top">
        <span>{label}</span>
        <b className={net >= 0 ? 'pos' : 'neg'}>{net >= 0 ? '+' : '−'}{fmt(Math.abs(net))} đ</b>
        <small>Còn lại (thu − chi)</small>
      </div>
      <div className="summary-row">
        <div><small>Tổng thu</small><b className="thu">{thu ? "+" : ""}{fmt(thu)}</b></div>
        <div><small>Tổng chi</small><b className="chi">{chi ? "−" : ""}{fmt(chi)}</b></div>
      </div>
    </div>
  );
}
