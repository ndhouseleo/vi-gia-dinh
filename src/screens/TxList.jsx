import { useMemo, useState } from 'react';
import { MonthPicker, Empty, Spinner } from '../components/ui.jsx';
import { TxItem, totals } from './shared.jsx';
import { dateLabel, dayKey, fmt } from '../lib/format.js';
import { deaccent } from '../lib/billParser.js';

export default function TxList({ family, ym, setYm, data, openTx }) {
  const [type, setType] = useState('all');
  const [member, setMember] = useState('all');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const qq = deaccent(q.trim());
    return data.items.filter((t) =>
      (type === 'all' || t.type === type) &&
      (member === 'all' || t.createdBy === member) &&
      (!qq || deaccent(`${t.note} ${t.category} ${t.counterparty} ${t.bank}`).includes(qq)));
  }, [data.items, type, member, q]);

  const days = useMemo(() => {
    const m = new Map();
    for (const t of filtered) {
      const k = dayKey(t.date);
      if (!m.has(k)) m.set(k, { date: t.date, items: [] });
      m.get(k).items.push(t);
    }
    return [...m.values()];
  }, [filtered]);

  const sum = totals(filtered);
  const members = Object.entries(family.memberNames || {});

  return (
    <div className="page">
      <header className="top">
        <h1>Sổ thu chi</h1>
        <MonthPicker y={ym[0]} m={ym[1]} onChange={(y, m) => setYm([y, m])} />
      </header>

      <div className="filters">
        <div className="seg small">
          {[['all', 'Tất cả'], ['chi', 'Chi'], ['thu', 'Thu']].map(([k, l]) => (
            <button key={k} className={type === k ? 'on' : ''} onClick={() => setType(k)}>{l}</button>
          ))}
        </div>
        {members.length > 1 && (
          <select value={member} onChange={(e) => setMember(e.target.value)}>
            <option value="all">Cả nhà</option>
            {members.map(([uid, n]) => <option key={uid} value={uid}>{n}</option>)}
          </select>
        )}
      </div>
      <input className="search" placeholder="Tìm theo nội dung, người nhận…" value={q} onChange={(e) => setQ(e.target.value)} />

      <div className="mini-sum">
        <span>Thu <b className="thu">{sum.thu ? "+" : ""}{fmt(sum.thu)}</b></span>
        <span>Chi <b className="chi">{sum.chi ? "−" : ""}{fmt(sum.chi)}</b></span>
      </div>

      {data.loading ? <Spinner /> : days.length === 0 ? (
        <Empty text="Không có khoản nào khớp." />
      ) : days.map((d) => {
        const s = totals(d.items);
        return (
          <section className="card day" key={dayKey(d.date)}>
            <div className="day-head">
              <b>{dateLabel(d.date)}</b>
              <span>{s.thu > 0 && <span className="thu">+{fmt(s.thu)} </span>}{s.chi > 0 && <span className="chi">−{fmt(s.chi)}</span>}</span>
            </div>
            {d.items.map((t) => <TxItem key={t.id} tx={t} family={family} onClick={openTx} />)}
          </section>
        );
      })}
    </div>
  );
}
