import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth, errorText } from '../lib/firebase.js';
import Icon from '../components/Icon.jsx';
import { createFamily, joinFamily } from '../lib/data.js';

export default function FamilySetup({ user, profile, loadError }) {
  const [mode, setMode] = useState(null);
  const [name, setName] = useState('Nhà mình');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function go(fn) {
    setErr('');
    setBusy(true);
    try { await fn(); } catch (e) { setErr(errorText(e)); setBusy(false); }
  }

  return (
    <div className="auth">
      <div className="auth-hero">
        <div className="logo"><Icon name="home" size={36} stroke={1.4} /></div>
        <h1>Xin chào, {profile.name}!</h1>
        <p>Kết nối với gia đình để cùng ghi chép thu chi</p>
      </div>
      <div className="card auth-card">
        {loadError && !mode && (
          <div className="alert err">Không mở được gia đình đã tạo. Mã lỗi: {loadError.code || ''} — {loadError.message || String(loadError)}</div>
        )}
        {!mode && (
          <>
            <button className="choice" onClick={() => setMode('create')}>
              <span className="choice-icon"><Icon name="sparkle" /></span>
              <span><b>Tạo gia đình mới</b><small>Bạn là người đầu tiên dùng app trong nhà</small></span>
            </button>
            <button className="choice" onClick={() => setMode('join')}>
              <span className="choice-icon"><Icon name="key" /></span>
              <span><b>Tham gia bằng mã mời</b><small>Người nhà đã tạo và gửi mã 6 ký tự cho bạn</small></span>
            </button>
          </>
        )}
        {mode === 'create' && (
          <>
            <label>Tên gia đình
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            </label>
            {err && <div className="alert err">{err}</div>}
            <button className="btn primary big" disabled={busy} onClick={() => go(() => createFamily(user, profile, name.trim()))}>
              {busy ? 'Đang tạo…' : 'Tạo gia đình'}
            </button>
            <button className="link" onClick={() => setMode(null)}>‹ Quay lại</button>
          </>
        )}
        {mode === 'join' && (
          <>
            <label>Mã mời
              <input className="code-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} placeholder="VD: K7M2QX" autoCapitalize="characters" />
            </label>
            {err && <div className="alert err">{err}</div>}
            <button className="btn primary big" disabled={busy || code.length < 6} onClick={() => go(() => joinFamily(user, profile, code))}>
              {busy ? 'Đang tham gia…' : 'Tham gia'}
            </button>
            <button className="link" onClick={() => setMode(null)}>‹ Quay lại</button>
          </>
        )}
      </div>
      <button className="link muted" onClick={() => signOut(auth)}>Đăng xuất ({user.email})</button>
    </div>
  );
}
