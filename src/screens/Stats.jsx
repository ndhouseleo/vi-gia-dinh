import { useState } from 'react';
import { MonthPicker, Bar, Spinner, Empty } from '../components/ui.jsx';
import { SummaryCard, groupBy, totals } from './shared.jsx';
import { useRangeTx } from '../lib/data.js';
import Icon from '../components/Icon.jsx';
import { iconOf } from '../lib/categories.js';
import { fmt, shortMoney, monthLabel } from '../lib/format.js';

function Breakdown({ title, entries, total, color, iconFn }) {
  const max = entries[0]?.[1] || 0;
  return (
    <section className="card">
      <div className="row between"><h3>{title}</h3><b>{fmt(total)} đ</b></div>
      {entries.length === 0 && <p className="meta">Chưa có dữ liệu.</p>}
      {entries.map(([name, v]) => (
        <div className="cat-row" key={name}>
          <span className="cat-name">{iconFn && <Icon name={iconFn(name)} size={18} />} {name}</span>
          <span className="cat-val">{fmt(v)} <small>{total ? Math.round((v / total) * 100) : 0}%</small></span>
          <Bar value={v} max={max} color={color} />
        </div>
      ))}
    </section>
  );
}

function DailyChart({ items, y, m }) {
  const days = new Date(y, m + 1, 0).getDate();
  const arr = Array(days).fill(0);
  for (const t of items) if (t.type === 'chi') arr[t.date.getDate() - 1] += t.amount;
  const max = Math.max(...arr, 1);
  return (
    <section className="card">
      <h3>Chi theo ngày</h3>
      <div className="daily">
        {arr.map((v, i) => (
          <div key={i} className="daily-col" title={`${i + 1}: ${fmt(v)}`}>
            <div style={{ height: (v / max) * 100 + '%' }} />
            {(i === 0 || (i + 1) % 5 === 0) && <small>{i + 1}</small>}
          </div>
        ))}
      </div>
      <p className="meta">Cao nhất: {fmt(max)} đ/ngày · Trung bình: {fmt(arr.reduce((a, b) => a + b, 0) / days)} đ/ngày</p>
    </section>
  );
}

function YearView({ family, year, setYear }) {
  const data = useRangeTx(family.id, new Date(year, 0, 1), new Date(year + 1, 0, 1));
  const months = Array.from({ length: 12 }, (_, i) => totals(data.items.filter((t) => t.date.getMonth() === i)));
  const max = Math.max(1, ...months.map((x) => Math.max(x.thu, x.chi)));
  const sum = totals(data.items);
  return (
    <>
      <div className="month-picker solo">
        <button className="icon-btn" onClick={() => setYear(year - 1)}>‹</button>
        <span className="month-label">Năm {year}</span>
        <button className="icon-btn" onClick={() => setYear(year + 1)}>›</button>
      </div>
      {data.loading ? <Spinner /> : (
        <>
          <SummaryCard items={data.items} label={`Năm ${year}`} />
          <section className="card">
            <h3>Thu – chi từng tháng</h3>
            <div className="yearly">
              {months.map((x, i) => (
                <div className="ycol" key={i}>
                  <div className="ybars">
                    <div className="ythu" style={{ height: (x.thu / max) * 100 + '%' }} />
                    <div className="ychi" style={{ height: (x.chi / max) * 100 + '%' }} />
                  </div>
                  <small>T{i + 1}</small>
                </div>
              ))}
            </div>
            <div className="legend"><span><i className="dot thu" />Thu</span><span><i className="dot chi" />Chi</span></div>
            <table className="ytable">
              <thead><tr><th>Tháng</th><th>Thu</th><th>Chi</th><th>Còn lại</th></tr></thead>
              <tbody>
                {months.map((x, i) => (x.thu || x.chi) ? (
                  <tr key={i}><td>{i + 1}</td><td className="thu">{shortMoney(x.thu)}</td><td className="chi">{shortMoney(x.chi)}</td><td className={x.net >= 0 ? 'thu' : 'chi'}>{shortMoney(x.net)}</td></tr>
                ) : null)}
              </tbody>
            </table>
          </section>
          <Breakdown title="Chi theo danh mục (cả năm)" entries={groupBy(data.items.filter((t) => t.type === 'chi'), (t) => t.category)} total={sum.chi} color="var(--chi)" iconFn={(n) => iconOf(family, 'chi', n)} />
        </>
      )}
    </>
  );
}

export default function Stats({ family, ym, setYm, data }) {
  const [view, setView] = useState('month');
  const [year, setYear] = useState(ym[0]);
  const { items } = data;
  const chiItems = items.filter((t) => t.type === 'chi');
  const thuItems = items.filter((t) => t.type === 'thu');
  const sum = totals(items);
  const nameOf = (t) => family.memberNames?.[t.createdBy] || t.createdByName || 'Khác';

  return (
    <div className="page">
      <header className="top">
        <h1>Thống kê</h1>
        <div className="seg small">
          <button className={view === 'month' ? 'on' : ''} onClick={() => setView('month')}>Tháng</button>
          <button className={view === 'year' ? 'on' : ''} onClick={() => setView('year')}>Năm</button>
        </div>
      </header>

      {view === 'year' ? <YearView family={family} year={year} setYear={setYear} /> : (
        <>
          <MonthPicker y={ym[0]} m={ym[1]} onChange={(y, m) => setYm([y, m])} />
          {data.loading ? <Spinner /> : items.length === 0 ? <Empty text={`${monthLabel(ym[0], ym[1])} chưa có dữ liệu.`} /> : (
            <>
              <SummaryCard items={items} label={monthLabel(ym[0], ym[1])} />
              <Breakdown title="Chi theo danh mục" entries={groupBy(chiItems, (t) => t.category)} total={sum.chi} color="var(--chi)" iconFn={(n) => iconOf(family, 'chi', n)} />
              <Breakdown title="Thu theo nguồn" entries={groupBy(thuItems, (t) => t.category)} total={sum.thu} color="var(--thu)" iconFn={(n) => iconOf(family, 'thu', n)} />
              <DailyChart items={items} y={ym[0]} m={ym[1]} />
              {Object.keys(family.memberNames || {}).length > 1 && (
                <Breakdown title="Ai chi bao nhiêu" entries={groupBy(chiItems, nameOf)} total={sum.chi} color="var(--primary)" />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
