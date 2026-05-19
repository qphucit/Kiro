/* =========================================================
 *  data.js — Lớp dữ liệu (Data Layer)
 *  - Chứa dữ liệu mặc định
 *  - Cung cấp hàm getData / saveData / resetData
 *  - Cung cấp hàm login / logout / isLoggedIn cho admin
 *  Dữ liệu lưu trong localStorage của trình duyệt.
 * ========================================================= */

const STORAGE_KEY = 'personal_site_data';
const AUTH_KEY    = 'personal_site_auth';

/* ----- Tài khoản admin (DEMO — đổi tuỳ ý) ----- */
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

/* ----- Dữ liệu mặc định ----- */
const DEFAULT_DATA = {
  profile: {
    logo: 'Minh Anh',
    greeting: '👋 Xin chào, rất vui được gặp bạn!',
    name: 'Nguyễn Minh Anh',
    role: '💻 Lập trình viên Full-stack & Designer',
    bio: 'Tôi là một developer trẻ đầy đam mê, yêu thích việc xây dựng những sản phẩm web đẹp, nhanh và mang lại trải nghiệm tuyệt vời cho người dùng. Luôn tò mò, luôn học hỏi và luôn sẵn sàng cho những thử thách mới! 🚀',
    avatar: '👨‍💻',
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
      org: 'Tự do · Remote',
      desc: 'Nhận và triển khai các dự án website doanh nghiệp, landing page, hệ thống quản lý cho khách hàng trong và ngoài nước. Sử dụng React, Next.js, Node.js, Tailwind CSS.'
    },
    {
      date: '2023 - 2024', color: 'pink',
      title: '🚀 Frontend Developer Intern',
      org: 'FPT Software · Hà Nội',
      desc: 'Tham gia phát triển dashboard quản trị nội bộ, cải thiện hiệu năng trang web lên 35%, viết unit test cho các component React.'
    },
    {
      date: '2020 - 2024', color: 'green',
      title: '🎓 Cử nhân Công nghệ Thông tin',
      org: 'Đại học Bách Khoa Hà Nội',
      desc: 'Chuyên ngành Khoa học Máy tính — GPA 3.6/4.0. Tham gia CLB lập trình HUST, đạt giải Nhì cuộc thi Hackathon HUST 2023.'
    },
    {
      date: '2022', color: 'yellow',
      title: '🏆 Hackathon HUST — Giải Nhì',
      org: 'CLB Lập trình HUST',
      desc: 'Cùng team xây dựng ứng dụng quản lý công việc nhóm trong 48h, giành giải Nhì toàn trường giữa 60+ đội tham gia.'
    }
  ],

  hobbies: [
    { emoji: '📚', name: 'Đọc sách',   desc: 'Sách kỹ năng & tiểu thuyết' },
    { emoji: '☕', name: 'Cà phê',     desc: 'Khám phá quán mới' },
    { emoji: '✈️', name: 'Du lịch',    desc: 'Đi để học hỏi' },
    { emoji: '🎵', name: 'Âm nhạc',    desc: 'Indie & Lo-fi' },
    { emoji: '🏃', name: 'Chạy bộ',    desc: '5km mỗi sáng' },
    { emoji: '📷', name: 'Nhiếp ảnh',  desc: 'Street & Travel' },
    { emoji: '🎮', name: 'Game',       desc: 'RPG & Indie' },
    { emoji: '🍳', name: 'Nấu ăn',     desc: 'Món Á và Âu' }
  ],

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

  footer: '© 2026 Nguyễn Minh Anh — Được tạo với ❤️ bằng HTML, CSS & JavaScript'
};

/* ============== Helpers ============== */

/** Lấy dữ liệu hiện tại (localStorage hoặc default) */
function getData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Merge with defaults để tránh thiếu field nếu cấu trúc thay đổi
      return deepMerge(deepClone(DEFAULT_DATA), parsed);
    }
  } catch (e) {
    console.warn('Lỗi đọc dữ liệu, dùng default.', e);
  }
  return deepClone(DEFAULT_DATA);
}

/** Lưu dữ liệu mới */
function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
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
  a.href = url;
  a.download = 'personal-site-data.json';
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
        saveData(data);
        resolve(data);
      } catch (err) { reject(err); }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

/* ============== Auth (đơn giản, dùng cho demo) ============== */

function isLoggedIn() {
  return sessionStorage.getItem(AUTH_KEY) === '1';
}

function login(user, pass) {
  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    sessionStorage.setItem(AUTH_KEY, '1');
    return true;
  }
  return false;
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
}

/* ============== Tiện ích ============== */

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
