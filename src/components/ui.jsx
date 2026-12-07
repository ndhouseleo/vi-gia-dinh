import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { fmt, parseMoney, monthLabel } from '../lib/format.js';

export function MonthPicker({ y, m, onChange }) {
  const go = (d) => {
    const dt = new Date(y, m + d, 1);
    onChange(dt.getFullYear(), dt.getMonth());
  };
  const now = new Date();
  const isNow = now.getFullYear() === y && now.getMonth() === m;
  return (
    <div className="month-picker">
      <button className="icon-btn" onClick={() => go(-1)} aria-label="Tháng trước"><Icon name="left" size={18} /></button>
      <button className="month-label" onClick={() => onChange(now.getFullYear(), now.getMonth())}>
        {monthLabel(y, m)}
        {!isNow && <small>về tháng này</small>}
      </button>
      <button className="icon-btn" onClick={() => go(1)} aria-label="Tháng sau"><Icon name="right" size={18} /></button>
    </div>
  );
}

export function MoneyInput({ value, onChange, autoFocus, className = '' }) {
  return (
    <div className={'money-input ' + className}>
      <input
        inputMode="numeric"
        autoFocus={autoFocus}
        placeholder="0"
        value={value ? fmt(value) : ''}
        onChange={(e) => onChange(parseMoney(e.target.value))}
      />
      <span>đ</span>
    </div>
  );
}

export function Sheet({ title, onClose, children, footer }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng"><Icon name="close" size={18} /></button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}

let toastFn = () => {};
export const toast = (msg, kind = 'ok') => toastFn(msg, kind);
export function Toaster() {
  const [t, setT] = useState(null);
  useEffect(() => {
    toastFn = (msg, kind) => {
      setT({ msg, kind, k: Date.now() });
    };
  }, []);
  useEffect(() => {
    if (!t) return undefined;
    const id = setTimeout(() => setT(null), 2800);
    return () => clearTimeout(id);
  }, [t]);
  return t ? <div className={'toast ' + t.kind} key={t.k}>{t.msg}</div> : null;
}

export function Bar({ value, max, color }) {
  const w = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="bar">
      <div style={{ width: w + '%', background: color }} />
    </div>
  );
}

export function Empty({ icon = 'receipt', text, children }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon name={icon} size={40} stroke={1.2} /></div>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function Spinner({ text }) {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      {text && <p>{text}</p>}
    </div>
  );
}
