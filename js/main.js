/* =========================================================
 *  main.js — Render trang công khai từ dữ liệu
 * ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const data = getData();
  renderProfile(data.profile);
  renderAbout(data.about);
  renderStats(data.stats);
  renderSkills(data.skills);
  renderTimeline(data.timeline);
  renderHobbies(data.hobbies);
  renderContact(data.contact);
  document.getElementById('footer-text').innerHTML =
    data.footer.replace('❤️', '<span class="heart">❤️</span>');

  initAnimations();
  initNavbar();
});

/* ----- Hero / Profile ----- */
function renderProfile(p) {
  document.getElementById('logo').textContent = p.logo;
  document.getElementById('hero-greeting').textContent = p.greeting;
  document.getElementById('hero-name').textContent = p.name;
  document.getElementById('hero-role').textContent = p.role;
  document.getElementById('hero-bio').textContent = p.bio;
  document.getElementById('hero-avatar').textContent = p.avatar;
  document.title = p.name + ' — Hồ Sơ Cá Nhân';

  const wrap = document.querySelector('.hero-avatar');
  // Xoá badge cũ nếu có
  wrap.querySelectorAll('.floating-badge').forEach(el => el.remove());
  (p.badges || []).forEach(b => {
    const el = document.createElement('div');
    el.className = 'floating-badge';
    el.textContent = `${b.icon} ${b.text}`;
    wrap.appendChild(el);
  });
}

/* ----- About ----- */
function renderAbout(a) {
  document.getElementById('about-title').textContent = a.title;
  document.getElementById('about-text1').textContent = a.text1;
  document.getElementById('about-text2').textContent = a.text2;

  const list = document.getElementById('info-list');
  list.innerHTML = a.info.map(i => `
    <li>
      <span class="icon ${i.color}">${i.icon}</span>
      <div><strong>${escapeHtml(i.label)}:</strong> <span>${escapeHtml(i.value)}</span></div>
    </li>
  `).join('');
}

/* ----- Stats ----- */
function renderStats(stats) {
  document.getElementById('stats').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="num" data-target="${s.num}">0</div>
      <div class="label">${escapeHtml(s.label)}</div>
    </div>
  `).join('');
}

/* ----- Skills ----- */
function renderSkills(skills) {
  document.getElementById('skills-grid').innerHTML = skills.map((s, i) => `
    <div class="skill-card c${(i % 6) + 1}">
      <div class="icon-box">${s.icon}</div>
      <h4>${escapeHtml(s.name)} <span class="percent">${s.percent}%</span></h4>
      <p>${escapeHtml(s.desc)}</p>
      <div class="skill-bar"><div class="fill" data-width="${s.percent}"></div></div>
    </div>
  `).join('');
}

/* ----- Timeline ----- */
function renderTimeline(items) {
  document.getElementById('timeline').innerHTML = items.map(t => `
    <div class="timeline-item ${t.color || 'purple'}">
      <div class="timeline-content">
        <span class="date">${escapeHtml(t.date)}</span>
        <h4>${escapeHtml(t.title)}</h4>
        <div class="org">${escapeHtml(t.org)}</div>
        <p>${escapeHtml(t.desc)}</p>
      </div>
    </div>
  `).join('');
}

/* ----- Hobbies ----- */
function renderHobbies(hobbies) {
  document.getElementById('hobbies-grid').innerHTML = hobbies.map(h => `
    <div class="hobby-card">
      <span class="emoji">${h.emoji}</span>
      <h5>${escapeHtml(h.name)}</h5>
      <p>${escapeHtml(h.desc)}</p>
    </div>
  `).join('');
}

/* ----- Contact ----- */
function renderContact(c) {
  document.getElementById('contact-title').textContent = c.title;
  document.getElementById('contact-desc').textContent = c.description;
  document.getElementById('contact-list').innerHTML = `
    <li>
      <span class="icon">📧</span>
      <div><strong>Email</strong><br><small>${escapeHtml(c.email)}</small></div>
    </li>
    <li>
      <span class="icon">📱</span>
      <div><strong>Điện thoại</strong><br><small>${escapeHtml(c.phone)}</small></div>
    </li>
    <li>
      <span class="icon">📍</span>
      <div><strong>Địa chỉ</strong><br><small>${escapeHtml(c.address)}</small></div>
    </li>
  `;
  document.getElementById('socials').innerHTML = (c.socials || []).map(s => `
    <a href="${escapeAttr(s.url || '#')}" title="${escapeAttr(s.title)}" target="_blank" rel="noopener">${s.icon}</a>
  `).join('');
}

/* ----- Animations: skill bars + counters ----- */
function initAnimations() {
  // Skill bars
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

  // Counters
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

/* ----- Navbar shadow + close mobile menu ----- */
function initNavbar() {
  window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    nav.style.boxShadow = window.scrollY > 30 ? '0 8px 24px rgba(0,0,0,.06)' : 'none';
  });
  document.querySelectorAll('#navList a').forEach(a => {
    a.addEventListener('click', () => {
      document.getElementById('navList').classList.remove('open');
    });
  });
}

/* ----- Form demo ----- */
function handleSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('name').value;
  alert('✨ Cảm ơn ' + name + '! Tin nhắn của bạn đã được gửi (demo).');
  e.target.reset();
}

/* ----- Helpers ----- */
function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escapeAttr(s) { return escapeHtml(s); }
