/* =========================================================
 *  main.js — Bootstrap trang public
 *  Phụ thuộc: utils.js, data.js, theme.js, render.js
 * ========================================================= */

document.addEventListener('DOMContentLoaded', async () => {
  // 1) Ưu tiên fetch dữ liệu mới nhất từ cloud (nếu admin đã setup JSONBin)
  //    → mọi thiết bị thấy nội dung đồng nhất, đỡ phải upload lại file.
  // 2) Fallback: dùng SITE_DATA trong data-content.js (offline-friendly).
  let data = getData();
  try {
    if (typeof hasCloudConfig === 'function' && hasCloudConfig()) {
      const cloud = await loadFromCloud();
      if (cloud && typeof cloud === 'object') {
        // Merge với default để bù các key mới (nếu code thêm field mà cloud chưa có)
        data = deepMerge(getData(), cloud);
      }
    }
  } catch (e) {
    console.warn('[main] Bỏ qua cloud, dùng file local:', e);
  }

  // Áp màu chủ đạo từ data (kể cả khi vừa fetch từ cloud)
  if (typeof applyThemeColors === 'function') applyThemeColors(data.theme);

  renderProfile(data.profile);
  renderAbout(data.about);
  renderStats(data.stats);
  renderSkills(data.skills);
  renderTimeline(data.timeline);
  renderHobbies(data.hobbies);
  renderGallery(data.gallery);
  renderContact(data.contact);
  renderFooter(data.footer);

  initAnimations();
  initNavbar();
  initScrollProgress();
  initScrollToTop();
  initFadeInSections();
  initContactForm();
});

/* ----- Skill bars + counters animation ----- */
function initAnimations() {
  document.querySelectorAll('.skill-bar .fill').forEach(bar => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          bar.style.width = bar.dataset.width + '%';
          obs.unobserve(bar);
        }
      });
    }, { threshold: 0.4 });
    obs.observe(bar);
  });

  document.querySelectorAll('.stat-card .num').forEach(el => {
    const target = +el.dataset.target;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          let current = 0;
          const step = Math.max(1, Math.ceil(target / 40));
          const t = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(t); }
            el.textContent = current + (target >= 10 ? '+' : '');
          }, 40);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    obs.observe(el);
  });
}

/* ----- Navbar shadow + auto-close mobile menu ----- */
function initNavbar() {
  const nav = document.querySelector('nav');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll);
  onScroll();

  document.querySelectorAll('#navList a').forEach(a => {
    a.addEventListener('click', () => {
      document.getElementById('navList').classList.remove('open');
    });
  });
}

/* ----- Scroll progress bar ----- */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  const update = () => {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = (isFinite(pct) ? pct : 0) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ----- Scroll to top button ----- */
function initScrollToTop() {
  const btn = document.getElementById('scroll-top');
  if (!btn) return;
  const toggle = () => btn.classList.toggle('show', window.scrollY > 400);
  window.addEventListener('scroll', toggle, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  toggle();
}

/* ----- Fade in sections on scroll ----- */
function initFadeInSections() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('section').forEach(s => {
    s.classList.add('fade-section');
    obs.observe(s);
  });
}

/* ----- Contact form: validate + toast ----- */
function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = form.querySelector('#name').value.trim();
    const email   = form.querySelector('#email').value.trim();
    const subject = form.querySelector('#subject').value.trim();
    const message = form.querySelector('#message').value.trim();

    if (!name || !email || !subject || !message) {
      showToast('⚠️ Vui lòng điền đầy đủ thông tin.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('⚠️ Email không hợp lệ.', 'error');
      return;
    }
    showToast(`✨ Cảm ơn ${name}! Tin nhắn đã được gửi (demo).`, 'success');
    form.reset();
  });
}

/* ----- Toast (dùng chung) ----- */
let _toastTimer;
function showToast(msg, type = 'success') {
  let el = document.getElementById('site-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'site-toast';
    el.className = 'site-toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.remove('error', 'success');
  el.classList.add(type, 'show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
