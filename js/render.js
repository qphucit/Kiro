/* =========================================================
 *  render.js — Render trang public từ data
 *  Phụ thuộc: utils.js (escapeHtml, escapeAttr), data.js
 * ========================================================= */

/* ----- Hero / Profile ----- */
function renderProfile(p) {
  document.getElementById('logo').textContent = p.logo;
  document.getElementById('hero-greeting').textContent = p.greeting;
  document.getElementById('hero-name').textContent = p.name;
  document.getElementById('hero-role').textContent = p.role;
  document.getElementById('hero-bio').textContent = p.bio;
  document.title = p.name + ' — Hồ Sơ Cá Nhân';

  const avatar = document.getElementById('hero-avatar');
  avatar.innerHTML = '';
  if (p.avatarImage) {
    const img = document.createElement('img');
    img.src = p.avatarImage;
    img.alt = p.name + ' avatar';
    img.className = 'avatar-photo';
    avatar.appendChild(img);
  } else {
    avatar.textContent = p.avatar;
  }

  const wrap = document.querySelector('.hero-avatar');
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

  document.getElementById('info-list').innerHTML = a.info.map(i => `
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
        ${t.image ? `<img class="timeline-image" src="${escapeAttr(t.image)}" alt="${escapeAttr(t.title)}" loading="lazy">` : ''}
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
      ${h.image
        ? `<div class="hobby-photo"><img src="${escapeAttr(h.image)}" alt="${escapeAttr(h.name)}" loading="lazy"></div>`
        : `<span class="emoji">${h.emoji}</span>`}
      <h5>${escapeHtml(h.name)}</h5>
      <p>${escapeHtml(h.desc)}</p>
    </div>
  `).join('');
}

/* ----- Gallery (mới) ----- */
function renderGallery(gallery) {
  const section = document.getElementById('gallery');
  if (!section) return;

  if (!gallery || !gallery.enabled || !(gallery.items || []).length) {
    section.style.display = 'none';
    return;
  }
  section.style.display = '';

  section.querySelector('[data-gallery-title]').textContent = gallery.title || 'Thư viện ảnh';
  section.querySelector('[data-gallery-subtitle]').textContent = gallery.subtitle || '';

  const grid = section.querySelector('#gallery-grid');
  grid.innerHTML = gallery.items.map((g, i) => `
    <figure class="gallery-item" data-index="${i}">
      <img src="${escapeAttr(g.image)}" alt="${escapeAttr(g.caption || 'Ảnh ' + (i + 1))}" loading="lazy">
      ${g.caption ? `<figcaption>${escapeHtml(g.caption)}</figcaption>` : ''}
    </figure>
  `).join('');

  // Lightbox click
  grid.querySelectorAll('.gallery-item').forEach(el => {
    el.addEventListener('click', () => openLightbox(gallery.items, +el.dataset.index));
  });
}

function openLightbox(items, index) {
  let cur = index;
  let box = document.getElementById('lightbox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'lightbox';
    box.className = 'lightbox';
    box.innerHTML = `
      <button class="lb-close" aria-label="Đóng">✕</button>
      <button class="lb-prev" aria-label="Trước">‹</button>
      <figure class="lb-stage">
        <img alt="">
        <figcaption></figcaption>
      </figure>
      <button class="lb-next" aria-label="Sau">›</button>
    `;
    document.body.appendChild(box);
  }
  const imgEl = box.querySelector('img');
  const capEl = box.querySelector('figcaption');
  function update() {
    const it = items[cur];
    imgEl.src = it.image;
    capEl.textContent = it.caption || '';
    capEl.style.display = it.caption ? '' : 'none';
  }
  function close() { box.classList.remove('show'); document.removeEventListener('keydown', onKey); }
  function next() { cur = (cur + 1) % items.length; update(); }
  function prev() { cur = (cur - 1 + items.length) % items.length; update(); }
  function onKey(e) {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  }
  box.onclick = e => { if (e.target === box) close(); };
  box.querySelector('.lb-close').onclick = close;
  box.querySelector('.lb-next').onclick  = next;
  box.querySelector('.lb-prev').onclick  = prev;
  document.addEventListener('keydown', onKey);

  update();
  box.classList.add('show');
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

/* ----- Footer ----- */
function renderFooter(text) {
  document.getElementById('footer-text').innerHTML =
    escapeHtml(text).replace('❤️', '<span class="heart">❤️</span>');
}
