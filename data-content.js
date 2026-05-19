/* =========================================================
 *  data-content.js — Nội dung website (chia sẻ cho mọi visitor)
 *
 *  Đây là file duy nhất quyết định nội dung mọi người thấy
 *  khi vào trang. Khi admin chỉnh sửa và bấm
 *  "📤 Tải file để cập nhật website" → tải về file mới
 *  → upload đè file này lên server.
 *
 *  Lần cập nhật cuối: 2026-05-19 (initial)
 * ========================================================= */

window.SITE_DATA = {
  profile: {
    logo: 'Minh Anh',
    greeting: '👋 Xin chào, rất vui được gặp bạn!',
    name: 'Nguyễn Minh Anh',
    role: '💻 Lập trình viên Full-stack & Designer',
    bio: 'Tôi là một developer trẻ đầy đam mê, yêu thích việc xây dựng những sản phẩm web đẹp, nhanh và mang lại trải nghiệm tuyệt vời cho người dùng. Luôn tò mò, luôn học hỏi và luôn sẵn sàng cho những thử thách mới! 🚀',
    avatar: '👨‍💻',
    avatarImage: '',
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
    { date: '2024 - Hiện tại', color: 'purple', title: '💼 Full-stack Developer (Freelance)', org: 'Tự do · Remote', image: '', desc: 'Nhận và triển khai các dự án website doanh nghiệp, landing page, hệ thống quản lý cho khách hàng trong và ngoài nước. Sử dụng React, Next.js, Node.js, Tailwind CSS.' },
    { date: '2023 - 2024', color: 'pink', title: '🚀 Frontend Developer Intern', org: 'FPT Software · Hà Nội', image: '', desc: 'Tham gia phát triển dashboard quản trị nội bộ, cải thiện hiệu năng trang web lên 35%, viết unit test cho các component React.' },
    { date: '2020 - 2024', color: 'green', title: '🎓 Cử nhân Công nghệ Thông tin', org: 'Đại học Bách Khoa Hà Nội', image: '', desc: 'Chuyên ngành Khoa học Máy tính — GPA 3.6/4.0. Tham gia CLB lập trình HUST, đạt giải Nhì cuộc thi Hackathon HUST 2023.' },
    { date: '2022', color: 'yellow', title: '🏆 Hackathon HUST — Giải Nhì', org: 'CLB Lập trình HUST', image: '', desc: 'Cùng team xây dựng ứng dụng quản lý công việc nhóm trong 48h, giành giải Nhì toàn trường giữa 60+ đội tham gia.' }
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
  gallery: {
    enabled: true,
    title: 'Khoảnh khắc',
    subtitle: 'Một vài bức ảnh tôi yêu thích',
    items: []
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
  theme: {
    defaultMode: 'light',
    colors: {
      accent1: '#ff6ec4',
      accent2: '#7873f5',
      accent3: '#4ade80',
      accent4: '#ffd166'
    }
  },

  /* ----- Đồng bộ qua JSONBin.io (điền trong tab "Đồng bộ" của admin) -----
   *  Khi `binId` được điền và file này được upload 1 lần lên hosting,
   *  trang public sẽ TỰ ĐỘNG fetch nội dung mới nhất từ cloud.
   *  Từ đó mỗi lần admin "💾 Lưu" là mọi thiết bị refresh thấy ngay,
   *  KHÔNG cần upload lại file này nữa. */
  remote: {
    binId: '',       // ví dụ: "65a1b2c3d4e5f6..."
    accessKey: ''    // chỉ cần nếu bin private — bin public bỏ trống
  }
};
