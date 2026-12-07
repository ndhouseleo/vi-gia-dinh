import { MonthPicker, Bar, Empty, Spinner } from '../components/ui.jsx';
import { SummaryCard, TxItem, groupBy, totals } from './shared.jsx';
import Icon from '../components/Icon.jsx';
import { iconOf } from '../lib/categories.js';
import { fmt, monthLabel } from '../lib/format.js';

export default function Home({ family, ym, setYm, data, actions, openTx, goList }) {
  const { items, loading } = data;
  const chiByCat = groupBy(items.filter((t) => t.type === 'chi'), (t) => t.category).slice(0, 6);
  const maxCat = chiByCat[0]?.[1] || 0;
  const { chi } = totals(items);

  return (
    <div className="page">
      <header className="top">
        <div>
          <small>{family.name}</small>
          <h1>Ví Gia Đình</h1>
        </div>
        <MonthPicker y={ym[0]} m={ym[1]} onChange={(y, m) => setYm([y, m])} />
      </header>

      <SummaryCard items={items} label={monthLabel(ym[0], ym[1])} />

      <div className="quick">
        <button className="q-scan" onClick={actions.scan}><Icon name="scan" size={26} />Quét bill</button>
        <button onClick={() => actions.add('chi')}><Icon name="minus" size={26} className="chi" />Nhập chi</button>
        <button onClick={() => actions.add('thu')}><Icon name="plus" size={26} className="thu" />Nhập thu</button>
      </div>

      {loading ? <Spinner /> : items.length === 0 ? (
        <Empty icon="sparkle" text="Tháng này chưa có khoản nào. Chụp màn hình bill chuyển khoản rồi bấm “Quét bill” để bắt đầu." />
      ) : (
        <>
          <section className="card">
            <h3>Chi nhiều nhất</h3>
            {chiByCat.length === 0 && <p className="meta">Chưa có khoản chi.</p>}
            {chiByCat.map(([name, v]) => (
              <div className="cat-row" key={name}>
                <span className="cat-name"><Icon name={iconOf(family, 'chi', name)} size={18} /> {name}</span>
                <span className="cat-val">{fmt(v)} <small>{chi ? Math.round((v / chi) * 100) : 0}%</small></span>
                <Bar value={v} max={maxCat} color="var(--chi)" />
              </div>
            ))}
          </section>

          <section className="card">
            <div className="row between">
              <h3>Gần đây</h3>
              <button className="link" onClick={goList}>Xem tất cả ›</button>
            </div>
            {items.slice(0, 8).map((t) => <TxItem key={t.id} tx={t} family={family} onClick={openTx} />)}
          </section>
        </>
      )}
    </div>
  );
}
