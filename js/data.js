/* =========================================================
 *  data.js — Lớp dữ liệu (Data Layer)
 *  - Chứa dữ liệu mặc định
 *  - Cung cấp hàm getData / saveData / resetData
 *  - Quản lý auth + đổi mật khẩu
 *  - Quản lý theme (dark/light)
 *  Dữ liệu lưu trong localStorage của trình duyệt.
 *  Phụ thuộc: js/utils.js (deepClone, deepMerge, hashPassword)
 * ========================================================= */

const STORAGE_KEY    = 'personal_site_data';
const AUTH_KEY       = 'personal_site_auth';
const PASSWORD_KEY   = 'personal_site_pwd';   // sha256 mật khẩu (sau khi đổi)
const THEME_KEY      = 'personal_site_theme'; // 'light' | 'dark'
const CLOUD_KEY_LS   = 'personal_site_cloud_master_key'; // X-Master-Key (chỉ admin)
const CLOUD_LAST_LS  = 'personal_site_cloud_last_sync';  // ISO time lần sync cuối

/* JSONBin.io endpoint — free tier ~10k requests/tháng, đủ dùng cho site cá nhân */
const JSONBIN_BASE = 'https://api.jsonbin.io/v3/b';

/* ----- Tài khoản admin mặc định (đổi qua admin panel) ----- */
const ADMIN_USER = 'admin';
const DEFAULT_PASS = 'admin123';

/* ----- Dữ liệu mặc định (fallback nếu data-content.js không load) -----
 *  ƯU TIÊN: window.SITE_DATA (load từ data-content.js) → file này → hardcoded
 *  Khi admin chỉnh sửa thì lưu vào localStorage (override tạm thời cho admin),
 *  cuối cùng admin tải về data-content.js để upload lên server cho mọi visitor. */
const HARDCODED_DEFAULT = {
  profile: {
    logo: 'Minh Anh',
    greeting: '👋 Xin chào, rất vui được gặp bạn!',
    name: 'Nguyễn Minh Anh',
    role: '💻 Lập trình viên Full-stack & Designer',
    bio: 'Tôi là một developer trẻ đầy đam mê, yêu thích việc xây dựng những sản phẩm web đẹp, nhanh và mang lại trải nghiệm tuyệt vời cho người dùng. Luôn tò mò, luôn học hỏi và luôn sẵn sàng cho những thử thách mới! 🚀',
    avatar: '👨‍💻',
    avatarImage: '',           // base64 ảnh — nếu có sẽ ưu tiên hiển thị
    badges: [
      { icon: '⚡', text: 'Code' },
      { icon: '🎨', text: 'Design' },
      { icon: '🚀', text: 'Build' }
    ]
  },

  about: {
    title: '👋 Hi, tôi là Minh Anh!',
    text1: 'Hiện tại tôi đang là sinh viên năm cuối ngành Công nghệ Thông tin tại Đại học Bách Khoa Hà Nội. Tôi có niềm đam mê đặc biệt với lập trình web, thiết kế UI/UX và xây dựng các sản phẩm tạo ra giá trị thực.',
    text2: 'Khi không ngồi trước màn hình, bạn sẽ thấy tôi đi du lịch, đọc sách hoặc thử một quán cà phê mới ở đâu đó trong thành phố ☕',
    info: [
      { icon: '👤', color: 'pink',   label: 'Họ tên',    value: 'Nguyễn Minh Anh' },
      { icon: '🎂', color: 'purple', label: 'Sinh nhật', value: '15/08/2002' },
      { icon: '📍', color: 'green',  label: 'Địa chỉ',   value: 'Hà Nội, Việt Nam' },
      { icon: '🎓', color: 'yellow', label: 'Học vấn',   value: 'ĐH Bách Khoa Hà Nội' },
      { icon: '💼', color: 'blue',   label: 'Công việc', value: 'Web Developer (Freelance)' }
    ]
  },

  stats: [
    { num: 3,  label: 'Năm kinh nghiệm' },
    { num: 42, label: 'Dự án hoàn thành' },
    { num: 28, label: 'Khách hàng hài lòng' },
    { num: 15, label: 'Giải thưởng & Chứng chỉ' }
  ],

  skills: [
    { icon: '🎨', name: 'HTML & CSS',  desc: 'Thiết kế giao diện đẹp, responsive với CSS hiện đại.', percent: 95 },
    { icon: '⚡', name: 'JavaScript',  desc: 'Lập trình web động, tương tác mượt mà với ES6+.',     percent: 90 },
    { icon: '⚛️', name: 'React.js',    desc: 'Xây dựng SPA hiện đại với Hooks, Context, Redux.',    percent: 88 },
    { icon: '🟢', name: 'Node.js',     desc: 'Phát triển API RESTful, real-time với Express.',      percent: 82 },
    { icon: '🗄️', name: 'Database',    desc: 'MySQL, MongoDB, PostgreSQL — thiết kế schema tối ưu.', percent: 78 },
    { icon: '🎯', name: 'UI/UX Design',desc: 'Figma, Adobe XD — tư duy lấy người dùng làm trung tâm.', percent: 85 }
  ],

  timeline: [
    {
      date: '2024 - Hiện tại', color: 'purple',
      title: '💼 Full-stack Developer (Freelance)',
      org: 'Tự do · Remote', image: '',
      desc: 'Nhận và triển khai các dự án website doanh nghiệp, landing page, hệ thống quản lý cho khách hàng trong và ngoài nước. Sử dụng React, Next.js, Node.js, Tailwind CSS.'
    },
    {
      date: '2023 - 2024', color: 'pink',
      title: '🚀 Frontend Developer Intern',
      org: 'FPT Software · Hà Nội', image: '',
      desc: 'Tham gia phát triển dashboard quản trị nội bộ, cải thiện hiệu năng trang web lên 35%, viết unit test cho các component React.'
    },
    {
      date: '2020 - 2024', color: 'green',
      title: '🎓 Cử nhân Công nghệ Thông tin',
      org: 'Đại học Bách Khoa Hà Nội', image: '',
      desc: 'Chuyên ngành Khoa học Máy tính — GPA 3.6/4.0. Tham gia CLB lập trình HUST, đạt giải Nhì cuộc thi Hackathon HUST 2023.'
    },
    {
      date: '2022', color: 'yellow',
      title: '🏆 Hackathon HUST — Giải Nhì',
      org: 'CLB Lập trình HUST', image: '',
      desc: 'Cùng team xây dựng ứng dụng quản lý công việc nhóm trong 48h, giành giải Nhì toàn trường giữa 60+ đội tham gia.'
    }
  ],

  hobbies: [
    { emoji: '📚', image: '', name: 'Đọc sách',   desc: 'Sách kỹ năng & tiểu thuyết' },
    { emoji: '☕', image: '', name: 'Cà phê',     desc: 'Khám phá quán mới' },
    { emoji: '✈️', image: '', name: 'Du lịch',    desc: 'Đi để học hỏi' },
    { emoji: '🎵', image: '', name: 'Âm nhạc',    desc: 'Indie & Lo-fi' },
    { emoji: '🏃', image: '', name: 'Chạy bộ',    desc: '5km mỗi sáng' },
    { emoji: '📷', image: '', name: 'Nhiếp ảnh',  desc: 'Street & Travel' },
    { emoji: '🎮', image: '', name: 'Game',       desc: 'RPG & Indie' },
    { emoji: '🍳', image: '', name: 'Nấu ăn',     desc: 'Món Á và Âu' }
  ],

  /* ----- Section Gallery (mới) ----- */
  gallery: {
    enabled: true,
    title: 'Khoảnh khắc',
    subtitle: 'Một vài bức ảnh tôi yêu thích',
    items: [
      // { image: 'data:image/jpeg;base64,...', caption: 'Mô tả' }
    ]
  },

  contact: {
    title: '💌 Cùng làm điều gì đó tuyệt vời!',
    description: 'Tôi luôn sẵn sàng cho các cơ hội hợp tác, dự án freelance hay đơn giản là một cuộc trò chuyện về công nghệ. Đừng ngại nhắn cho tôi nhé!',
    email:   'minhanh.dev@gmail.com',
    phone:   '+84 912 345 678',
    address: 'Cầu Giấy, Hà Nội',
    socials: [
      { icon: '📘', title: 'Facebook',  url: '#' },
      { icon: '📸', title: 'Instagram', url: '#' },
      { icon: '🐙', title: 'GitHub',    url: '#' },
      { icon: '💼', title: 'LinkedIn',  url: '#' },
      { icon: '🐦', title: 'Twitter',   url: '#' }
    ]
  },

  footer: '© 2026 Nguyễn Minh Anh — Được tạo với ❤️ bằng HTML, CSS & JavaScript',

  /* ----- Cấu hình giao diện (mới) ----- */
  theme: {
    defaultMode: 'light',   // 'light' | 'dark' | 'auto'
    colors: {
      accent1: '#ff6ec4',   // Hồng — màu chủ đạo 1
      accent2: '#7873f5',   // Tím — màu chủ đạo 2
      accent3: '#4ade80',   // Xanh lá
      accent4: '#ffd166'    // Vàng
    }
  },

  /* ----- Cấu hình đồng bộ cloud (JSONBin.io) -----
   *  Khi `binId` được điền → trang public sẽ ưu tiên fetch dữ liệu mới
   *  nhất từ jsonbin.io, fallback về file data-content.js nếu lỗi mạng.
   *  Chỉ cần điền 1 lần qua admin → tải data-content.js → upload lên hosting.
   *  Từ đó về sau, admin lưu là mọi thiết bị thấy ngay (không cần upload nữa). */
  remote: {
    binId: '',       // ID của bin trên jsonbin.io (lấy từ URL khi tạo bin)
    accessKey: ''    // X-Access-Key (chỉ cần nếu bin private — bin public bỏ trống)
  }
};

/* ============== Resolve nguồn dữ liệu ============== */

/**
 * Trả về "default" hiện tại — ưu tiên data-content.js trên server,
 * fallback về hardcoded trong code.
 */
function getDefaultData() {
  if (typeof window !== 'undefined' && window.SITE_DATA) {
    return deepMerge(deepClone(HARDCODED_DEFAULT), window.SITE_DATA);
  }
  return deepClone(HARDCODED_DEFAULT);
}

/* ============== Data API ============== */

/** Lấy dữ liệu hiện tại
 *  - Trang public: ưu tiên SITE_DATA (file trên server), KHÔNG đọc localStorage
 *    (để mọi visitor thấy giống nhau)
 *  - Trang admin: deepMerge SITE_DATA với localStorage (để admin xem preview
 *    các chỉnh sửa chưa export)
 */
function getData() {
  const useLocal = (typeof window !== 'undefined') && window.__USE_LOCAL_OVERRIDE__;
  const def = getDefaultData();
  if (!useLocal) return def;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return deepMerge(def, parsed);
    }
  } catch (e) {
    console.warn('Lỗi đọc localStorage, dùng SITE_DATA.', e);
  }
  return def;
}

/** Lưu dữ liệu — có bắt lỗi QuotaExceeded vì localStorage chỉ ~5 MB */
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    console.error('Lỗi khi lưu:', err);
    return {
      ok: false,
      error: err.name === 'QuotaExceededError'
        ? 'Hết dung lượng lưu trữ (>5 MB). Vui lòng xoá bớt ảnh hoặc dùng ảnh nhỏ hơn.'
        : ('Không thể lưu: ' + err.message)
    };
  }
}

/** Reset về mặc định */
function resetData() {
  localStorage.removeItem(STORAGE_KEY);
}

/** Xuất file JSON để backup */
function exportData() {
  const data = getData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  const ts   = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `personal-site-data-${ts}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Nhập file JSON */
function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        const res  = saveData(data);
        if (!res.ok) return reject(new Error(res.error));
        resolve(data);
      } catch (err) { reject(err); }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

/* ============== Auth ============== */

function isLoggedIn() {
  return sessionStorage.getItem(AUTH_KEY) === '1';
}

/** Login bất đồng bộ vì hash là async */
async function login(user, pass) {
  if (user !== ADMIN_USER) return false;
  const stored = localStorage.getItem(PASSWORD_KEY);
  const hash   = await hashPassword(pass);
  if (stored) {
    if (hash !== stored) return false;
  } else {
    if (pass !== DEFAULT_PASS) return false;
  }
  sessionStorage.setItem(AUTH_KEY, '1');
  return true;
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
}

/**
 * Đổi mật khẩu.
 * @returns {Promise<{ok:boolean, error?:string}>}
 */
async function changePassword(oldPass, newPass) {
  if (!newPass || newPass.length < 6) {
    return { ok: false, error: 'Mật khẩu mới cần ít nhất 6 ký tự.' };
  }
  const stored = localStorage.getItem(PASSWORD_KEY);
  const oldOk  = stored
    ? (await hashPassword(oldPass)) === stored
    : oldPass === DEFAULT_PASS;
  if (!oldOk) return { ok: false, error: 'Mật khẩu cũ không đúng.' };
  localStorage.setItem(PASSWORD_KEY, await hashPassword(newPass));
  return { ok: true };
}

/** Có dùng mật khẩu mặc định không? (để admin biết nên đổi) */
function isUsingDefaultPassword() {
  return !localStorage.getItem(PASSWORD_KEY);
}

/* ============== Theme ============== */

function getTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  // Không có override → đọc từ data.theme.defaultMode
  try {
    const def = getData().theme.defaultMode;
    if (def === 'dark' || def === 'light') return def;
    if (def === 'auto' && typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  } catch (e) { /* ignore */ }
  return 'light';
}
function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
  applyTheme();
}
function clearThemeOverride() {
  // Xoá override để default từ data.theme có hiệu lực
  localStorage.removeItem(THEME_KEY);
  applyTheme();
}
function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}
function applyTheme() {
  document.documentElement.setAttribute('data-theme', getTheme());
}

/** Áp các màu accent vào CSS variables.
 *  @param {{colors?: {accent1?:string,accent2?:string,accent3?:string,accent4?:string}}} themeData
 */
function applyThemeColors(themeData) {
  const root = document.documentElement;
  const c = (themeData && themeData.colors) || {};
  if (c.accent1) root.style.setProperty('--accent-1', c.accent1);
  if (c.accent2) root.style.setProperty('--accent-2', c.accent2);
  if (c.accent3) root.style.setProperty('--accent-3', c.accent3);
  if (c.accent4) root.style.setProperty('--accent-4', c.accent4);
}



/* =========================================================
 *  CLOUD SYNC — JSONBin.io
 *  - Trang public: chỉ GET (read-only, không cần master key)
 *  - Admin: GET / PUT (cần master key → lưu trong localStorage admin)
 * ========================================================= */

/** Lấy master key (X-Master-Key) — chỉ admin có. */
function getCloudMasterKey() {
  try { return localStorage.getItem(CLOUD_KEY_LS) || ''; } catch (e) { return ''; }
}

/** Lưu master key vào localStorage admin. */
function setCloudMasterKey(key) {
  try {
    if (key) localStorage.setItem(CLOUD_KEY_LS, key);
    else     localStorage.removeItem(CLOUD_KEY_LS);
    return true;
  } catch (e) { return false; }
}

/** Đọc binId/accessKey từ data hiện tại. */
function getCloudConfig() {
  const d = getData();
  return {
    binId:     (d.remote && d.remote.binId)     || '',
    accessKey: (d.remote && d.remote.accessKey) || '',
    masterKey: getCloudMasterKey(),
    lastSync:  localStorage.getItem(CLOUD_LAST_LS) || ''
  };
}

/** Có cấu hình cloud chưa? */
function hasCloudConfig() {
  const c = getCloudConfig();
  return !!c.binId;
}

/**
 * Fetch dữ liệu mới nhất từ JSONBin.
 * @param {{binId:string, accessKey?:string, masterKey?:string}} cfg
 * @returns {Promise<object|null>} record (object SITE_DATA) hoặc null nếu lỗi
 */
async function loadFromCloud(cfg) {
  cfg = cfg || getCloudConfig();
  if (!cfg.binId) return null;

  const headers = {};
  // Nếu bin private → cần access key hoặc master key. Bin public thì không.
  if (cfg.accessKey) headers['X-Access-Key'] = cfg.accessKey;
  if (cfg.masterKey) headers['X-Master-Key'] = cfg.masterKey;

  // ?meta=false → trả về thẳng record, không bọc { record, metadata }
  const url = `${JSONBIN_BASE}/${encodeURIComponent(cfg.binId)}/latest?meta=false`;
  try {
    const res = await fetch(url, { headers, cache: 'no-store' });
    if (!res.ok) {
      const errBody = await safeText(res);
      const hint = res.status === 401
        ? '⚠️ Bin đang PRIVATE và public site không có Master Key. Vào jsonbin.io → mở khoá bin sang PUBLIC để visitor đọc được.'
        : '';
      console.warn(`%c[cloud] Load failed: HTTP ${res.status}\n${hint}\nResponse: ${errBody}`,
        'color:#ef4444; font-weight:bold;');
      return null;
    }
    const json = await res.json();
    return json;
  } catch (err) {
    console.warn('[cloud] Network error khi load:', err);
    return null;
  }
}

/**
 * Test xem bin có public không — gửi GET KHÔNG kèm bất kỳ key nào,
 * mô phỏng đúng cách trang public truy cập.
 * @returns {Promise<{ok:boolean, status:number, error?:string}>}
 */
async function testPublicAccess(binId) {
  if (!binId) return { ok: false, status: 0, error: 'Chưa có Bin ID.' };
  const url = `${JSONBIN_BASE}/${encodeURIComponent(binId)}/latest?meta=false`;
  try {
    const res = await fetch(url, { cache: 'no-store' }); // KHÔNG kèm header auth
    if (res.ok) return { ok: true, status: res.status };
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false, status: res.status,
        error: 'Bin đang PRIVATE — visitor không đọc được. Vào jsonbin.io → click 🔒 cạnh tên bin → chuyển sang PUBLIC.'
      };
    }
    if (res.status === 404) {
      return { ok: false, status: 404, error: 'Bin ID không tồn tại. Kiểm tra lại.' };
    }
    return { ok: false, status: res.status, error: `HTTP ${res.status} — ${await safeText(res)}` };
  } catch (err) {
    return { ok: false, status: 0, error: 'Network error: ' + (err.message || err) };
  }
}

/**
 * Đẩy dữ liệu lên JSONBin (PUT — ghi đè).
 * @param {object} data — toàn bộ object SITE_DATA
 * @param {{binId:string, masterKey:string}} cfg
 * @returns {Promise<{ok:boolean, error?:string}>}
 */
async function saveToCloud(data, cfg) {
  cfg = cfg || getCloudConfig();
  if (!cfg.binId)     return { ok: false, error: 'Chưa điền Bin ID.' };
  if (!cfg.masterKey) return { ok: false, error: 'Chưa điền Master Key (cần để ghi).' };

  const url = `${JSONBIN_BASE}/${encodeURIComponent(cfg.binId)}`;
  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type':  'application/json',
        'X-Master-Key':  cfg.masterKey,
        // Cho phép cả khi bin private — đỡ lỗi 401
        'X-Bin-Versioning': 'false'
      },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const txt = await safeText(res);
      return { ok: false, error: `HTTP ${res.status} — ${txt || res.statusText}` };
    }
    localStorage.setItem(CLOUD_LAST_LS, new Date().toISOString());
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Network error: ' + (err.message || err) };
  }
}

/** Test kết nối: thử GET một lần, trả về { ok, error?, data? } */
async function testCloud(cfg) {
  cfg = cfg || getCloudConfig();
  if (!cfg.binId) return { ok: false, error: 'Chưa điền Bin ID.' };
  const data = await loadFromCloud(cfg);
  if (data === null) return { ok: false, error: 'Không đọc được bin (kiểm tra Bin ID + quyền).' };
  return { ok: true, data };
}

async function safeText(res) {
  try { return await res.text(); } catch (e) { return ''; }
}
