import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Sheet, MoneyInput, toast } from '../components/ui.jsx';
import { categoriesOf } from '../lib/categories.js';
import { toLocalInput, fromLocalInput, money } from '../lib/format.js';
import { saveTx, deleteTx, findDuplicate, loadBillImage } from '../lib/data.js';
import { guessCategory } from '../lib/billParser.js';
import { errorText } from '../lib/firebase.js';

// draft: { id?, type, amount, category, note, counterparty, bank, billRef, date, source, thumb?, hasImage?, confident? }
export default function TxForm({ family, user, profile, draft, queue, onSaved, onSkip, onClose }) {
  const [tx, setTx] = useState(draft);
  const [more, setMore] = useState(!!(draft.counterparty || draft.bank));
  const [busy, setBusy] = useState(false);
  const [img, setImg] = useState(draft.thumb || null);
  const [showImg, setShowImg] = useState(false);
  const editing = !!draft.id;
  const cats = categoriesOf(family, tx.type);

  useEffect(() => {
    setTx(draft);
    setImg(draft.thumb || null);
    setMore(!!(draft.counterparty || draft.bank));
  }, [draft]);

  useEffect(() => {
    if (editing && draft.hasImage && !draft.thumb) loadBillImage(family.id, draft.id).then(setImg).catch(() => {});
  }, [editing, draft, family.id]);

  const set = (k, v) => setTx((p) => ({ ...p, [k]: v }));
  const setType = (type) => setTx((p) => ({ ...p, type, category: guessCategory(type, p.note, p.counterparty) || '' }));

  async function save() {
    if (!tx.amount) return toast('Vui lòng nhập số tiền', 'err');
    setBusy(true);
    try {
      if (!editing && tx.billRef) {
        const dup = await findDuplicate(family.id, tx).catch(() => null);
        if (dup && !window.confirm(`Bill này có vẻ đã được ghi rồi (${money(dup.amount)}, ${dup.createdByName || ''}). Vẫn lưu thêm?`)) {
          setBusy(false);
          return;
        }
      }
      await saveTx(family.id, user, profile, { ...tx, category: tx.category || 'Khác' }, editing ? null : tx.thumb);
      toast(editing ? 'Đã cập nhật' : `Đã lưu ${tx.type === 'thu' ? 'khoản thu' : 'khoản chi'} ${money(tx.amount)}`);
      onSaved();
    } catch (e) {
      toast(errorText(e), 'err');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Xóa khoản này? Mọi người trong gia đình sẽ không còn thấy nữa.')) return;
    try {
      await deleteTx(family.id, draft);
      toast('Đã xóa');
      onSaved();
    } catch (e) { toast(errorText(e), 'err'); }
  }

  const title = queue ? `Bill ${queue.index + 1}/${queue.total}` : editing ? 'Sửa khoản' : tx.type === 'thu' ? 'Thêm khoản thu' : 'Thêm khoản chi';

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <div className="row gap">
          {editing && <button className="btn danger-ghost" onClick={remove}>Xóa</button>}
          {queue && <button className="btn ghost" onClick={onSkip}>Bỏ qua</button>}
          <button className={'btn big grow ' + (tx.type === 'thu' ? 'thu' : 'primary')} disabled={busy} onClick={save}>
            {busy ? 'Đang lưu…' : queue && queue.index + 1 < queue.total ? 'Lưu & bill tiếp' : 'Lưu'}
          </button>
        </div>
      }
    >
      {draft.source === 'bill' && !editing && (
        <div className={'alert ' + (draft.confident ? 'ok' : 'warn')}>
          {draft.confident ? 'Đã đọc bill. Kiểm tra lại số tiền và danh mục rồi bấm Lưu.' : 'Chưa đọc rõ số tiền trên bill — bạn nhập giúp nhé.'}
        </div>
      )}

      <div className="seg big">
        <button className={tx.type === 'chi' ? 'on chi' : ''} onClick={() => setType('chi')}>Khoản chi</button>
        <button className={tx.type === 'thu' ? 'on thu' : ''} onClick={() => setType('thu')}>Khoản thu</button>
      </div>

      <MoneyInput value={tx.amount} onChange={(v) => set('amount', v)} autoFocus={!editing && !draft.amount} className={tx.type} />

      <div className="field-label">Danh mục</div>
      <div className="chips">
        {cats.map((c) => (
          <button key={c.name} className={'chip ' + (tx.category === c.name ? 'on ' + tx.type : '')} onClick={() => set('category', c.name)}>
            <Icon name={c.icon} size={17} /> {c.name}
          </button>
        ))}
      </div>

      <label>Ghi chú / nội dung
        <input value={tx.note} onChange={(e) => set('note', e.target.value)} placeholder="Ví dụ: tiền điện tháng 12" maxLength={200} />
      </label>

      <label>Thời gian
        <input type="datetime-local" value={toLocalInput(tx.date)} onChange={(e) => set('date', fromLocalInput(e.target.value))} />
      </label>

      {!more ? (
        <button className="link" onClick={() => setMore(true)}>+ Người nhận / ngân hàng</button>
      ) : (
        <div className="grid2">
          <label>{tx.type === 'thu' ? 'Người chuyển' : 'Người nhận'}
            <input value={tx.counterparty} onChange={(e) => set('counterparty', e.target.value)} maxLength={80} />
          </label>
          <label>Ngân hàng / ví
            <input value={tx.bank} onChange={(e) => set('bank', e.target.value)} maxLength={40} />
          </label>
        </div>
      )}

      {img && (
        <div className="bill-thumb">
          <button className="link" onClick={() => setShowImg(!showImg)}>{showImg ? 'Ẩn ảnh bill' : 'Xem ảnh bill'}</button>
          {showImg && <img src={img} alt="Ảnh bill" />}
        </div>
      )}

      {editing && (
        <p className="meta">Người nhập: <b>{draft.createdByName}</b>{draft.source === 'bill' ? ' · từ ảnh bill' : ''}</p>
      )}
    </Sheet>
  );
}
