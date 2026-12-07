import { Capacitor } from '@capacitor/core';
import { CapacitorPluginMlKitTextRecognition as TextRec } from '@pantrist/capacitor-plugin-ml-kit-text-recognition';
import { parseBill, rowsFromBlocks } from './billParser.js';

export const canScan = () => Capacitor.isNativePlatform();

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => reject(new Error('Không mở được ảnh'));
    img.src = url;
  });
}

function draw(img, maxSide, quality) {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/jpeg', quality);
}

// Đọc một ảnh bill: trả về thông tin đã trích xuất + ảnh thu nhỏ để lưu kèm.
export async function scanBill(file) {
  const { img, url } = await loadImage(file);
  try {
    const big = draw(img, 2200, 0.92);
    const thumb = draw(img, 900, 0.6);
    const res = await TextRec.detectText({ base64Image: big.split(',')[1], rotation: 0 });
    const rows = rowsFromBlocks(res.blocks);
    const parsed = parseBill(rows.length ? rows : res.text);
    return { ...parsed, thumb, rawText: res.text };
  } finally {
    URL.revokeObjectURL(url);
  }
}
