import { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { auth, errorText } from '../lib/firebase.js';
import Icon from '../components/Icon.jsx';
import { ensureProfile } from '../lib/data.js';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setMsg('');
    setBusy(true);
    try {
      if (mode === 'register') {
        if (!name.trim()) throw new Error('Vui lòng nhập tên của bạn (ví dụ: Bố, Mẹ, Anh Nam).');
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), pw);
        await updateProfile(cred.user, { displayName: name.trim() });
        await ensureProfile(cred.user, name.trim());
      } else if (mode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), pw);
        await ensureProfile(cred.user, cred.user.displayName);
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setMsg('Đã gửi email đặt lại mật khẩu. Hãy kiểm tra hộp thư (cả mục Spam).');
      }
    } catch (ex) {
      setErr(errorText(ex));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-hero">
        <div className="logo"><Icon name="wallet" size={38} stroke={1.4} /></div>
        <h1>Ví Gia Đình</h1>
        <div className="rule" />
        <p>Ghi thu chi cả nhà — chụp bill là xong</p>
      </div>
      <form className="card auth-card" onSubmit={submit}>
        {mode !== 'reset' && (
          <div className="seg">
            <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>Đăng nhập</button>
            <button type="button" className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>Đăng ký</button>
          </div>
        )}
        {mode === 'reset' && <h2>Quên mật khẩu</h2>}
        {mode === 'register' && (
          <label>Tên hiển thị trong gia đình
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ví dụ: Bố Dũng, Mẹ Hoa" maxLength={30} />
          </label>
        )}
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@gmail.com" autoComplete="email" required />
        </label>
        {mode !== 'reset' && (
          <label>Mật khẩu
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Ít nhất 6 ký tự" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
          </label>
        )}
        {err && <div className="alert err">{err}</div>}
        {msg && <div className="alert ok">{msg}</div>}
        <button className="btn primary big" disabled={busy}>
          {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : mode === 'register' ? 'Tạo tài khoản' : 'Gửi email đặt lại'}
        </button>
        {mode === 'login' && <button type="button" className="link" onClick={() => setMode('reset')}>Quên mật khẩu?</button>}
        {mode === 'reset' && <button type="button" className="link" onClick={() => setMode('login')}>‹ Quay lại đăng nhập</button>}
      </form>
    </div>
  );
}
