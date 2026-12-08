import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { App as CapApp } from '@capacitor/app';
import { auth, configured } from './lib/firebase.js';
import { useDoc, userRef, familyRef, useRangeTx, ensureProfile } from './lib/data.js';
import { monthStart, monthEnd } from './lib/format.js';
import { canScan, scanBill } from './lib/ocr.js';
import Icon from './components/Icon.jsx';
import { Toaster, Spinner, Sheet, toast } from './components/ui.jsx';
import Auth from './screens/Auth.jsx';
import FamilySetup from './screens/FamilySetup.jsx';
import Home from './screens/Home.jsx';
import TxList from './screens/TxList.jsx';
import Stats from './screens/Stats.jsx';
import FamilyScreen from './screens/FamilyScreen.jsx';
import TxForm from './screens/TxForm.jsx';

const TABS = [
  ['home', 'home', 'Tổng quan'],
  ['list', 'list', 'Sổ thu chi'],
  ['add', '', ''],
  ['stats', 'chart', 'Thống kê'],
  ['family', 'users', 'Gia đình'],
];

function emptyDraft(type = 'chi') {
  return { type, amount: 0, category: '', note: '', counterparty: '', bank: '', billRef: '', date: new Date(), source: 'manual' };
}

export function Main({ user, profile, family }) {
  const now = new Date();
  const [tab, setTab] = useState('home');
  const [ym, setYm] = useState([now.getFullYear(), now.getMonth()]);
  const [menu, setMenu] = useState(false);
  const [form, setForm] = useState(null); // { draft, queue? }
  const [scanQueue, setScanQueue] = useState(null); // { files, index }
  const [scanning, setScanning] = useState(false);
  const fileRef = useRef(null);
  const data = useRangeTx(family.id, monthStart(ym[0], ym[1]), monthEnd(ym[0], ym[1]));

  const state = useRef({});
  state.current = { tab, menu, form, scanning };
  useEffect(() => {
    const h = CapApp.addListener('backButton', () => {
      const s = state.current;
      if (s.scanning) return;
      if (s.form) { setForm(null); setScanQueue(null); } else if (s.menu) setMenu(false);
      else if (s.tab !== 'home') setTab('home');
      else CapApp.exitApp();
    });
    return () => { h.then((x) => x.remove()); };
  }, []);

  const actions = {
    add: (type) => { setMenu(false); setForm({ draft: emptyDraft(type) }); },
    scan: () => {
      setMenu(false);
      if (!canScan()) { toast('Quét bill chỉ chạy trên điện thoại Android (bản cài từ Google Play).', 'err'); return; }
      fileRef.current?.click();
    },
  };

  async function processFile(files, index) {
    setScanning(true);
    try {
      const r = await scanBill(files[index]);
      setForm({
        draft: {
          ...emptyDraft(r.type),
          amount: r.amount,
          category: r.category,
          note: r.note,
          counterparty: r.counterparty,
          bank: r.bank,
          billRef: r.ref,
          date: r.date || new Date(),
          source: 'bill',
          thumb: r.thumb,
          confident: r.confident,
        },
        queue: files.length > 1 ? { index, total: files.length } : null,
      });
    } catch (e) {
      toast('Không đọc được ảnh: ' + (e.message || e), 'err');
      next(files, index);
    } finally {
      setScanning(false);
    }
  }

  function next(files, index) {
    if (files && index + 1 < files.length) {
      setScanQueue({ files, index: index + 1 });
      processFile(files, index + 1);
    } else {
      setScanQueue(null);
      setForm(null);
    }
  }

  function onFiles(e) {
    const files = [...(e.target.files || [])].slice(0, 20);
    e.target.value = '';
    if (!files.length) return;
    setScanQueue({ files, index: 0 });
    processFile(files, 0);
  }

  const openTx = (tx) => setForm({ draft: { ...tx } });
  const common = { family, ym, setYm, data, openTx };

  return (
    <div className="app">
      <main>
        {tab === 'home' && <Home {...common} actions={actions} goList={() => setTab('list')} />}
        {tab === 'list' && <TxList {...common} />}
        {tab === 'stats' && <Stats {...common} />}
        {tab === 'family' && <FamilyScreen family={family} user={user} profile={profile} />}
      </main>

      <nav className="tabbar">
        {TABS.map(([k, icon, label]) => k === 'add' ? (
          <button key={k} className="fab" onClick={() => setMenu(true)} aria-label="Thêm"><Icon name="plus" size={28} stroke={1.8} /></button>
        ) : (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            <Icon name={icon} size={23} />{label}
          </button>
        ))}
      </nav>

      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />

      {menu && (
        <Sheet title="Thêm khoản mới" onClose={() => setMenu(false)}>
          <button className="choice" onClick={actions.scan}>
            <span className="choice-icon"><Icon name="scan" /></span>
            <span><b>Quét bill chuyển khoản</b><small>Chọn 1 hoặc nhiều ảnh chụp màn hình bill, app tự đọc số tiền</small></span>
          </button>
          <button className="choice" onClick={() => actions.add('chi')}>
            <span className="choice-icon chi"><Icon name="minus" /></span>
            <span><b>Nhập tay khoản chi</b><small>Tiền mặt, đi chợ, tiêu vặt…</small></span>
          </button>
          <button className="choice" onClick={() => actions.add('thu')}>
            <span className="choice-icon thu"><Icon name="plus" /></span>
            <span><b>Nhập tay khoản thu</b><small>Lương, tiền bán hàng, được cho…</small></span>
          </button>
        </Sheet>
      )}

      {scanning && (
        <div className="overlay"><Spinner text={scanQueue?.files.length > 1 ? `Đang đọc bill ${scanQueue.index + 1}/${scanQueue.files.length}…` : 'Đang đọc bill…'} /></div>
      )}

      {form && !scanning && (
        <TxForm
          family={family}
          user={user}
          profile={profile}
          draft={form.draft}
          queue={form.queue}
          onSaved={() => (scanQueue ? next(scanQueue.files, scanQueue.index) : setForm(null))}
          onSkip={() => next(scanQueue?.files, scanQueue?.index ?? 0)}
          onClose={() => { setForm(null); setScanQueue(null); }}
        />
      )}
    </div>
  );
}

function LoadError({ err }) {
  return (
    <div className="auth">
      <div className="auth-hero"><h1>Không tải được dữ liệu</h1>
        <p>Mã lỗi: {err?.code || ''} — {err?.message || String(err)}</p></div>
      <button className="btn primary big" onClick={() => location.reload()}>Thử lại</button>
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="auth">
      <div className="auth-hero"><div className="logo"><Icon name="key" size={36} /></div><h1>Chưa cấu hình Firebase</h1>
        <p>Dán cấu hình Firebase vào file src/firebase-config.json rồi đóng gói lại.</p></div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => (configured ? onAuthStateChanged(auth, (u) => {
    setUser(u);
    if (u) ensureProfile(u, u.displayName).catch(() => {});
  }) : undefined), []);

  const profileRaw = useDoc(user ? userRef(user.uid) : null);
  const profile = profileRaw?.__error ? null : profileRaw;
  const familyRaw = useDoc(profile?.familyId ? familyRef(profile.familyId) : null);
  const family = familyRaw?.__error ? null : familyRaw;
  const loadError = profileRaw?.__error || familyRaw?.__error || null;

  let body;
  if (!configured) body = <NotConfigured />;
  else if (user === undefined) body = <div className="center-screen"><Spinner /></div>;
  else if (!user) body = <Auth />;
  else if (profile === undefined || (profile?.familyId && family === undefined)) body = <div className="center-screen"><Spinner text="Đang tải…" /></div>;
  else if (!profile && loadError) body = <LoadError err={loadError} />;
  else if (!profile) body = <div className="center-screen"><Spinner text="Đang tạo hồ sơ…" /></div>;
  else if (!profile.familyId || !family || !family.members?.includes(user.uid)) body = <FamilySetup user={user} profile={profile} loadError={profile.familyId ? loadError : null} />;
  else body = <Main user={user} profile={profile} family={family} />;

  return (
    <>
      {body}
      <Toaster />
    </>
  );
}
