/* =========================================================
 *  utils.js — Helpers dùng chung cho cả trang public & admin
 * ========================================================= */

/* ---------- Escape HTML ---------- */
function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function escapeAttr(s) { return escapeHtml(s); }

/* ---------- Deep clone / merge ---------- */
function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function deepMerge(target, source) {
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      target[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

/* ---------- Image compression (Canvas) ----------
 * Resize ảnh về kích thước tối đa rồi xuất base64 JPEG/PNG.
 * Giúp giảm dung lượng để không tràn localStorage (~5 MB).
 *
 * @param {File} file        - File ảnh do user chọn
 * @param {Object} options   - { maxSize, quality, mime }
 * @returns {Promise<string>} - data URL (base64)
 */
function compressImage(file, options = {}) {
  const {
    maxSize = 1280,           // chiều dài cạnh lớn nhất (px)
    quality = 0.85,           // chất lượng JPEG (0..1)
    mime    = 'image/jpeg'    // 'image/jpeg' | 'image/png' | 'image/webp'
  } = options;

  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('File không phải là ảnh.'));
    }
    // Bỏ qua compress với SVG/GIF (giữ nguyên)
    if (/svg|gif/.test(file.type)) {
      const reader = new FileReader();
      reader.onload  = e => resolve(e.target.result);
      reader.onerror = () => reject(new Error('Không đọc được file.'));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được file.'));
    reader.onload  = e => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        // Tính kích thước mới giữ tỉ lệ
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round(height * (maxSize / width));
            width  = maxSize;
          } else {
            width  = Math.round(width * (maxSize / height));
            height = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        // Nền trắng để tránh ảnh PNG trong suốt thành đen khi xuất JPEG
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL(mime, quality));
        } catch (err) { reject(err); }
      };
      img.onerror = () => reject(new Error('Ảnh không hợp lệ.'));
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- Format file size ---------- */
function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) { bytes /= 1024; i++; }
  return bytes.toFixed(i === 0 ? 0 : 1) + ' ' + units[i];
}

/* ---------- Hash mật khẩu ----------
 * Ưu tiên SHA-256 qua Web Crypto. Khi mở qua file:// (Chrome/Firefox)
 * thì crypto.subtle = undefined → fallback sang djb2 (đủ cho demo
 * client-side, KHÔNG dùng cho hệ thống thật).
 * Hash có prefix 's256:' hoặc 'djb2:' để biết loại khi compare.
 */
async function hashPassword(plain) {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest) {
      const enc = new TextEncoder().encode(plain);
      const buf = await crypto.subtle.digest('SHA-256', enc);
      const hex = Array.from(new Uint8Array(buf))
        .map(b => b.toString(16).padStart(2, '0')).join('');
      return 's256:' + hex;
    }
  } catch (e) {
    console.warn('crypto.subtle không khả dụng, dùng fallback hash.', e);
  }
  return 'djb2:' + djb2Hex(plain);
}

/** djb2 hash (32-bit) — fallback khi không có Web Crypto */
function djb2Hex(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (((h << 5) + h) + str.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/* ---------- Path get/set ---------- */
function getByPath(obj, path) {
  return path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
}
function setByPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const target = keys.reduce((o, k) => (o[k] = o[k] || {}), obj);
  target[last] = value;
}
