import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import cfg from '../firebase-config.json';

export const configured = !!(cfg && cfg.apiKey && cfg.projectId);

export let auth = null;
export let db = null;

if (configured) {
  const app = initializeApp(cfg);
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  auth.languageCode = 'vi';
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
}

const AUTH_ERRORS = {
  'auth/invalid-email': 'Email không hợp lệ.',
  'auth/missing-password': 'Vui lòng nhập mật khẩu.',
  'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.',
  'auth/email-already-in-use': 'Email này đã được đăng ký. Hãy chọn Đăng nhập.',
  'auth/invalid-credential': 'Email hoặc mật khẩu không đúng.',
  'auth/wrong-password': 'Mật khẩu không đúng.',
  'auth/user-not-found': 'Không tìm thấy tài khoản với email này.',
  'auth/too-many-requests': 'Thử sai quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.',
  'auth/network-request-failed': 'Không có kết nối mạng.',
  'auth/requires-recent-login': 'Vì lý do bảo mật, vui lòng nhập lại mật khẩu.',
  'permission-denied': 'Bạn không có quyền thực hiện thao tác này.',
  unavailable: 'Không kết nối được máy chủ. Dữ liệu sẽ tự đồng bộ khi có mạng.',
};

export function errorText(e) {
  if (!e) return '';
  return AUTH_ERRORS[e.code] || e.message || String(e);
}
