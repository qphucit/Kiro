/* =========================================================
 *  theme.js — Bind nút toggle theme dùng chung 2 trang
 *  Gắn vào mọi phần tử có data-theme-toggle
 *  Phụ thuộc: data.js (getTheme, toggleTheme, applyTheme)
 * ========================================================= */

(function () {
  // Apply theme NGAY khi script chạy để tránh flash trắng
  if (typeof applyTheme === 'function') applyTheme();

  document.addEventListener('DOMContentLoaded', () => {
    refreshThemeToggle();
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleTheme();
        refreshThemeToggle();
      });
    });
  });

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
})();
