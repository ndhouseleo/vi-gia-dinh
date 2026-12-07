import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/playfair-display/vietnamese-600.css';
import '@fontsource/playfair-display/latin-600.css';
import '../src/styles.css';
import './demo.css';
import { Main } from '../src/App.jsx';
import Auth from '../src/screens/Auth.jsx';
import FamilySetup from '../src/screens/FamilySetup.jsx';
import { Toaster } from '../src/components/ui.jsx';
import { useStore } from './mock/data.js';
import b1 from './bills/bill1.jpg';
import b2 from './bills/bill2.jpg';
import b3 from './bills/bill3.jpg';

// Hộp thoại xác nhận của trình duyệt bị chặn trong khung xem → luôn đồng ý
window.confirm = () => true;
window.prompt = (m, d) => d ?? '';

function toFile(dataUrl, name) {
  const [head, b64] = dataUrl.split(',');
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], name, { type: head.match(/:(.*?);/)[1] });
}
// Bấm "Quét bill" → đưa 3 bill mẫu vào thay cho thư viện ảnh
const origClick = HTMLInputElement.prototype.click;
HTMLInputElement.prototype.click = function () {
  if (this.type !== 'file') return origClick.call(this);
  const dt = new DataTransfer();
  [[b1, 'bill1.jpg'], [b2, 'bill2.jpg'], [b3, 'bill3.jpg']].forEach(([u, n]) => dt.items.add(toFile(u, n)));
  this.files = dt.files;
  this.dispatchEvent(new Event('change', { bubbles: true }));
};

const USER = { uid: 'u1', email: 'bodung@gmail.com' };

function Demo() {
  const [view, setView] = useState('app');
  const s = useStore();
  return (
    <div className="stage">
      <aside className="intro">
        <h1>Ví Gia Đình</h1>
        <p>Bản xem thử chạy trên trình duyệt, dùng <b>dữ liệu mẫu</b> và không lưu lại gì. Bấm thử mọi nút như trên điện thoại.</p>
        <div className="views">
          {[['app', 'Trong app'], ['auth', 'Đăng nhập'], ['setup', 'Tạo / tham gia gia đình']].map(([k, l]) => (
            <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{l}</button>
          ))}
        </div>
        <ul>
          <li><b>Quét bill:</b> bấm nút ＋ → “Quét bill chuyển khoản”. Bản xem thử nạp sẵn 3 bill mẫu; trên điện thoại bạn chọn ảnh chụp màn hình bill thật.</li>
          <li><b>Nhập tay:</b> nút ＋ → Nhập tay khoản chi / thu.</li>
          <li><b>Sửa, xóa:</b> bấm vào một khoản bất kỳ.</li>
          <li><b>Thống kê:</b> xem theo tháng hoặc cả năm.</li>
          <li><b>Gia đình:</b> mã mời, thành viên, thêm danh mục riêng.</li>
        </ul>
        <p className="small">Đăng nhập, đồng bộ và đọc ảnh bill thật chỉ chạy trên bản Android cài từ Google Play.</p>
      </aside>
      <div className="phone">
        <div className="screen">
          {view === 'app' && <Main user={USER} profile={s.profile} family={s.family} />}
          {view === 'auth' && <Auth />}
          {view === 'setup' && <FamilySetup user={USER} profile={s.profile} />}
          <Toaster />
        </div>
      </div>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<Demo />);
