import { useState } from 'react';
import { signOut, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { auth, errorText } from '../lib/firebase.js';
import Icon from '../components/Icon.jsx';
import { toast } from '../components/ui.jsx';
import { DEFAULT_CATEGORIES } from '../lib/categories.js';
import {
  newInviteCode, leaveFamily, removeMember, deleteAccount, renameMe, renameFamily, addCustomCategory, removeCustomCategory,
} from '../lib/data.js';
import { PRIVACY_URL } from '../app-config.js';


export default function FamilyScreen({ family, user, profile }) {
  const [catType, setCatType] = useState('chi');
  const [newCat, setNewCat] = useState('');
  const isOwner = family.ownerUid === user.uid;
  const members = Object.entries(family.memberNames || {});

  const run = async (fn, okMsg) => {
    try { await fn(); if (okMsg) toast(okMsg); } catch (e) { toast(errorText(e), 'err'); }
  };

  async function copyCode() {
    const text = `Tham gia sổ thu chi "${family.name}" trên app Ví Gia Đình. Mã mời: ${family.inviteCode}`;
    try { await navigator.clipboard.writeText(text); toast('Đã sao chép lời mời — dán gửi qua Zalo nhé'); } catch { toast('Mã mời: ' + family.inviteCode); }
  }

  async function doDelete() {
    if (!window.confirm('XÓA TÀI KHOẢN vĩnh viễn? Bạn sẽ rời khỏi gia đình. Nếu bạn là thành viên cuối cùng, toàn bộ sổ thu chi cũng bị xóa.')) return;
    try {
      await deleteAccount(user, family);
    } catch (e) {
      if (e.code === 'auth/requires-recent-login') {
        const pw = window.prompt('Nhập lại mật khẩu để xác nhận xóa tài khoản:');
        if (!pw) return;
        try {
          await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(user.email, pw));
          await deleteAccount(user, null);
        } catch (e2) { toast(errorText(e2), 'err'); }
      } else toast(errorText(e), 'err');
    }
  }

  const custom = family.customCategories?.[catType] || [];

  return (
    <div className="page">
      <header className="top"><h1>Gia đình</h1></header>

      <section className="card invite">
        <small>Mã mời vào “{family.name}”</small>
        <div className="code">{family.inviteCode}</div>
        <p className="meta">Người nhà cài app → Đăng ký → “Tham gia bằng mã mời” → nhập mã này.</p>
        <div className="row gap">
          <button className="btn primary grow" onClick={copyCode}>Sao chép lời mời</button>
          <button className="btn ghost" onClick={() => window.confirm('Đổi mã mời? Mã cũ sẽ không dùng được nữa.') && run(() => newInviteCode(family), 'Đã đổi mã mời')}>Đổi mã</button>
        </div>
      </section>

      <section className="card">
        <h3>Thành viên ({members.length})</h3>
        {members.map(([uid, name]) => (
          <div className="member" key={uid}>
            <span className="avatar">{(name || '?').slice(0, 1).toUpperCase()}</span>
            <span className="grow">
              <b>{name}{uid === user.uid ? ' (bạn)' : ''}</b>
              {uid === family.ownerUid && <small>Người tạo gia đình</small>}
            </span>
            {isOwner && uid !== user.uid && (
              <button className="link danger" onClick={() => window.confirm(`Mời ${name} ra khỏi gia đình?`) && run(() => removeMember(family, uid), 'Đã xóa thành viên')}>Xóa</button>
            )}
          </div>
        ))}
        <div className="row gap wrap">
          <button className="btn ghost small" onClick={() => { const n = window.prompt('Tên hiển thị của bạn:', profile.name); if (n?.trim()) run(() => renameMe(user, family, n.trim()), 'Đã đổi tên'); }}>Đổi tên tôi</button>
          <button className="btn ghost small" onClick={() => { const n = window.prompt('Tên gia đình:', family.name); if (n?.trim()) run(() => renameFamily(family, n.trim()), 'Đã đổi tên gia đình'); }}>Đổi tên gia đình</button>
        </div>
      </section>

      <section className="card">
        <h3>Danh mục</h3>
        <div className="seg small">
          <button className={catType === 'chi' ? 'on' : ''} onClick={() => setCatType('chi')}>Khoản chi</button>
          <button className={catType === 'thu' ? 'on' : ''} onClick={() => setCatType('thu')}>Khoản thu</button>
        </div>
        <div className="chips">
          {DEFAULT_CATEGORIES[catType].map((c) => <span className="chip static" key={c.name}><Icon name={c.icon} size={16} /> {c.name}</span>)}
          {custom.map((c) => (
            <span className="chip static custom" key={c}><Icon name="tag" size={16} /> {c}
              <button onClick={() => window.confirm(`Xóa danh mục "${c}"? Các khoản cũ vẫn giữ tên này.`) && run(() => removeCustomCategory(family, catType, c))}>✕</button>
            </span>
          ))}
        </div>
        <div className="row gap">
          <input className="grow" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Thêm danh mục riêng…" maxLength={30} />
          <button className="btn primary" disabled={!newCat.trim()} onClick={() => { run(() => addCustomCategory(family, catType, newCat.trim()), 'Đã thêm danh mục'); setNewCat(''); }}>Thêm</button>
        </div>
      </section>

      <section className="card">
        <h3>Tài khoản</h3>
        <p className="meta">{profile.name} · {user.email}</p>
        <button className="btn ghost full" onClick={() => signOut(auth)}>Đăng xuất</button>
        <button className="btn ghost full" onClick={() => window.confirm(`Rời khỏi "${family.name}"? Bạn sẽ không còn thấy sổ thu chi chung.`) && run(() => leaveFamily(user, family))}>Rời gia đình</button>
        <button className="btn danger-ghost full" onClick={doDelete}>Xóa tài khoản</button>
        <a className="link block" href={PRIVACY_URL} target="_blank" rel="noreferrer">Chính sách quyền riêng tư</a>
        <p className="meta center">Ví Gia Đình · phiên bản {import.meta.env.VITE_APP_VERSION || '1.0.0'}</p>
      </section>
    </div>
  );
}
