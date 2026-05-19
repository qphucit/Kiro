/* =========================================================
 *  theme.js — Bind nút toggle + apply theme/colors lúc khởi động
 *  Phụ thuộc: data.js (getTheme, toggleTheme, applyTheme,
 *  applyThemeColors, getData)
 * ========================================================= */

(function () {
  // 1) Apply theme NGAY khi script chạy để tránh flash trắng.
  if (typeof applyTheme === 'function') applyTheme();

  // 2) Apply màu accent từ data đã lưu.
  if (typeof applyThemeColors === 'function') {
    try { applyThemeColors(getData().theme); } catch (e) { /* ignore */ }
  }

  // 3) Lắng nghe thay đổi prefers-color-scheme (cho mode 'auto').
  if (window.matchMedia) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      // Chỉ re-apply nếu user chưa set override thủ công
      if (!localStorage.getItem('personal_site_theme')) {
        applyTheme();
        refreshThemeToggle();
      }
    };
    if (mql.addEventListener) mql.addEventListener('change', handler);
    else if (mql.addListener) mql.addListener(handler);
  }

  document.addEventListener('DOMContentLoaded', () => {
    refreshThemeToggle();
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleTheme();
        refreshThemeToggle();
        if (typeof updateThemePreviewLabel === 'function') updateThemePreviewLabel();
      });
    });
  });
})();

/* Để admin.js có thể gọi sau khi đổi màu / mode mặc định */
function refreshThemeToggle() {
  const theme = getTheme();
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    btn.setAttribute('aria-label',
      theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối');
    btn.setAttribute('title',
      theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối');
  });
}
