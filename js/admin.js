/* =========================================================
 *  admin.js — Logic trang Admin
 *  Phụ thuộc: utils.js, data.js, theme.js
 * ========================================================= */

let state = null;

/* ----- Self-diagnostic: cảnh báo rõ ràng nếu thiếu file ----- */
(function selfCheck() {
  const missing = [];
  if (typeof login !== 'function')      missing.push('js/data.js (login)');
  if (typeof getData !== 'function')    missing.push('js/data.js (getData)');
  if (typeof escapeHtml !== 'function') missing.push('js/utils.js');
  if (typeof window.SITE_DATA === 'undefined') missing.push('data-content.js');
  if (missing.length) {
    console.warn(
      '%c⚠️ Thiếu file:\n  - ' + missing.join('\n  - ') +
      '\n\nHãy upload đủ TẤT CẢ file trong folder lên server (đặc biệt là folder js/ và file data-content.js).',
      'color:#ef4444; font-size:14px; font-weight:bold;'
    );
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginForm').addEventListener('submit', handleLogin);

  if (typeof isLoggedIn === 'function' && isLoggedIn()) showAdmin();
  else showLogin();
});

/* ============== Login flow ============== */
function showLogin() {
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminApp').classList.remove('active');
}

async function showAdmin() {
  // Nếu data.js không load được thì không thể vào admin app
  if (typeof getData !== 'function') {
    document.getElementById('loginError').textContent =
      '⚠️ Thiếu file js/data.js trên server. Mở Console (F12) để xem chi tiết.';
    document.getElementById('loginError').classList.add('show');
    return;
  }
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminApp').classList.add('active');

  // ⭐ AUTO-PULL từ cloud nếu đã setup → đảm bảo admin luôn thấy data MỚI NHẤT
  // (tránh trường hợp thiết bị khác vừa sửa, mình mở lên thấy data cũ rồi save đè lại)
  await loadAndSyncFromCloud();

  bindTabs();
  bindSimpleFields();
  bindLiveRebinds();
  bindAppearance();
  bindCloudInputs();
  initStorageMeter();

  if (typeof isUsingDefaultPassword === 'function' && isUsingDefaultPassword()) {
    setTimeout(() => toast('🔐 Đang dùng mật khẩu mặc định. Nên đổi trong tab "Bảo mật"!', 'error'), 600);
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  const err = document.getElementById('loginError');
  const btn = e.target.querySelector('.login-btn');
  btn.disabled = true; btn.textContent = '⏳ Đang kiểm tra...';
  try {
    let ok;
    if (typeof login === 'function') {
      ok = await login(u, p);
    } else {
      // Fallback: data.js không load được — kiểm tra cứng admin/admin123
      console.warn('⚠️ js/data.js không load được. Đang dùng FALLBACK login (admin/admin123).');
      ok = (u === 'admin' && p === 'admin123');
      if (ok) sessionStorage.setItem('personal_site_auth', '1');
    }
    if (ok) {
      err.classList.remove('show');
      await showAdmin();
    } else {
      err.textContent = '❌ Sai tài khoản hoặc mật khẩu!';
      err.classList.add('show');
    }
  } catch (ex) {
    console.error(ex);
    err.textContent = '⚠️ Lỗi: ' + (ex && ex.message ? ex.message : ex);
    err.classList.add('show');
  } finally {
    btn.disabled = false; btn.textContent = '🚀 Đăng nhập';
  }
}

function handleLogout() {
  if (!confirm('Bạn chắc chắn muốn đăng xuất?')) return;
  logout();
  showLogin();
}

/* ============== Load + render ============== */

/** Render UI từ `state` hiện tại (KHÔNG đổi state). */
function renderAllFromState() {
  syncFieldsFromState();
  renderBadges();
  renderInfo();
  renderStatsList();
  renderSkillsList();
  renderTimelineList();
  renderHobbiesList();
  renderGalleryAdmin();
  renderSocials();
  renderAvatarPicker();
  syncAppearance();
  syncCloudUI();
  updateRawJson();
  updateStorageMeter();
}

/** Load LOCAL ONLY (localStorage merge SITE_DATA). Dùng cho reset/import. */
function loadFromStorage() {
  state = getData();
  renderAllFromState();
}

/**
 * ⭐ Load thông minh: nếu có cloud config thì PULL từ cloud trước (cloud =
 * source of truth), sau đó merge với localStorage làm cache. Nếu không có
 * cloud hoặc pull lỗi thì fallback về local.
 *
 * Đây là cách giải quyết vấn đề: nhiều thiết bị cùng dùng admin → mỗi lần
 * mở phải đồng bộ data mới nhất, tránh đè lên data của thiết bị khác.
 */
async function loadAndSyncFromCloud() {
  // Khởi tạo state ban đầu từ local trước (để có UI ngay nếu cloud chậm)
  state = getData();

  const cfg = getCloudConfig();
  if (!cfg.binId) {
    // Chưa setup cloud → chỉ render local
    renderAllFromState();
    return;
  }

  // Có cloud config → cố gắng pull
  toast('⏳ Đang đồng bộ từ cloud...');
  try {
    const cloud = await loadFromCloud(cfg);
    if (cloud && typeof cloud === 'object' && cloud.profile) {
      // Cloud có data hợp lệ → dùng làm master, merge với default để bù key mới
      const merged = deepMerge(getDefaultData(), cloud);
      // Đảm bảo binId không bị mất nếu cloud cũ không có
      if (!merged.remote || !merged.remote.binId) {
        merged.remote = { binId: cfg.binId, accessKey: cfg.accessKey || '' };
      }
      state = merged;
      // Cache vào localStorage để lần sau offline vẫn xem được
      saveData(state);
      toast('✅ Đã đồng bộ data mới nhất từ cloud.');
    } else {
      // Cloud rỗng hoặc data lạ → giữ nguyên local
      console.warn('[admin] Cloud trả về data không hợp lệ, dùng local.');
    }
  } catch (e) {
    console.warn('[admin] Pull cloud lỗi, dùng local:', e);
    toast('⚠️ Không kết nối được cloud, đang dùng cache local.', 'error');
  }

  renderAllFromState();
}

/* ============== Tab switching ============== */
function bindTabs() {
  document.querySelectorAll('.sidebar nav button').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.sidebar nav button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      document.getElementById('panel-' + tab).classList.add('active');

      const titleMap = {
        profile:    ['Hero / Giới thiệu',  'Avatar, lời chào, tên, mô tả ngắn'],
        about:      ['Về tôi',             'Đoạn giới thiệu và thông tin cá nhân'],
        stats:      ['Thống kê',           'Các con số ấn tượng hiển thị trên trang'],
        skills:     ['Kỹ năng',            'Quản lý danh sách kỹ năng và mức độ'],
        timeline:   ['Kinh nghiệm',        'Mốc thời gian, có thể đính kèm ảnh'],
        hobbies:    ['Sở thích',           'Emoji hoặc ảnh thumbnail tuỳ chọn'],
        gallery:    ['Thư viện ảnh',       'Bộ sưu tập ảnh trên trang chủ'],
        contact:    ['Liên hệ',            'Email, điện thoại, mạng xã hội & footer'],
        appearance: ['Giao diện',          'Bảng màu và chế độ sáng / tối'],
        sync:       ['Đồng bộ',            'Tự động đẩy nội dung lên cloud cho mọi thiết bị'],
        security:   ['Bảo mật',            'Đổi mật khẩu admin'],
        tools:      ['Công cụ',            'Sao lưu, khôi phục và xem dữ liệu thô']
      };
      const [t, s] = titleMap[tab] || ['', ''];
      document.getElementById('panelTitle').textContent = t;
      document.getElementById('panelSubtitle').textContent = s;
    });
  });
}

/* ============== Simple fields (data-bind) ============== */
function bindSimpleFields() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    const bindOnce = () => {
      el.addEventListener('input', () => {
        const v = el.type === 'checkbox' ? el.checked : el.value;
        setByPath(state, el.dataset.bind, v);
        updateRawJson();
      });
    };
    if (!el._bound) { bindOnce(); el._bound = true; }
  });
}

function syncFieldsFromState() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    const v = getByPath(state, el.dataset.bind);
    if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v ?? '';
  });
}

/* Listener phụ: chạy SAU bindSimpleFields (state đã update),
   để các side-effect (như cập nhật preview avatar) thấy giá trị mới. */
function bindLiveRebinds() {
  const avatarInput = document.querySelector('[data-bind="profile.avatar"]');
  if (avatarInput && !avatarInput._liveBound) {
    avatarInput.addEventListener('input', renderAvatarPicker);
    avatarInput._liveBound = true;
  }
}

/* ============== AVATAR (Hero — emoji + upload) ============== */
function renderAvatarPicker() {
  const preview = document.getElementById('avatarPreview');
  if (!preview) return;
  preview.innerHTML = '';
  if (state.profile.avatarImage) {
    const img = document.createElement('img');
    img.src = state.profile.avatarImage;
    preview.appendChild(img);
  } else {
    preview.textContent = state.profile.avatar || '👤';
  }
  document.getElementById('avatarHasImage').style.display = state.profile.avatarImage ? '' : 'none';
}

async function handleAvatarUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const dataUrl = await compressImage(file, { maxSize: 600, quality: 0.85 });
    state.profile.avatarImage = dataUrl;
    renderAvatarPicker();
    updateRawJson();
    updateStorageMeter();
    toast('✅ Đã cập nhật ảnh avatar.');
  } catch (err) {
    toast('❌ ' + err.message, 'error');
  }
  e.target.value = '';
}

function removeAvatarImage() {
  state.profile.avatarImage = '';
  renderAvatarPicker();
  updateRawJson();
  updateStorageMeter();
}

/* ============== BADGES ============== */
function renderBadges() {
  const list = document.getElementById('badgesList');
  list.innerHTML = state.profile.badges.map((b, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> Badge</div>
        <button class="delete-btn" onclick="removeBadge(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label>Icon (emoji)</label>
          <input type="text" value="${escapeAttr(b.icon)}"
            oninput="state.profile.badges[${i}].icon=this.value;updateBadgeCount();updateRawJson()" />
        </div>
        <div class="field" style="grid-column: span 2;">
          <label>Nội dung</label>
          <input type="text" value="${escapeAttr(b.text)}"
            oninput="state.profile.badges[${i}].text=this.value;updateRawJson()" />
        </div>
      </div>
    </div>
  `).join('');
  updateBadgeCount();
}
function updateBadgeCount() {
  document.getElementById('badgesCount').textContent = state.profile.badges.length + ' mục';
}
function addBadge() {
  state.profile.badges.push({ icon: '✨', text: 'Mới' });
  renderBadges(); updateRawJson();
}
function removeBadge(i) {
  state.profile.badges.splice(i, 1);
  renderBadges(); updateRawJson();
}

/* ============== INFO (About) ============== */
const COLORS = ['pink', 'purple', 'green', 'yellow', 'blue'];
function colorRadios(name, current, onChange) {
  return `<div class="color-select">` +
    COLORS.map(c => `
      <label>
        <input type="radio" name="${name}" value="${c}" ${c === current ? 'checked' : ''} onchange="${onChange}">
        <span class="swatch ${c}"></span>
      </label>
    `).join('') + `</div>`;
}

function renderInfo() {
  const list = document.getElementById('infoList');
  list.innerHTML = state.about.info.map((it, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(it.label || 'Dòng thông tin')}</div>
        <button class="delete-btn" onclick="removeInfo(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label>Icon</label>
          <input type="text" value="${escapeAttr(it.icon)}" oninput="state.about.info[${i}].icon=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Nhãn</label>
          <input type="text" value="${escapeAttr(it.label)}" oninput="state.about.info[${i}].label=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Giá trị</label>
          <input type="text" value="${escapeAttr(it.value)}" oninput="state.about.info[${i}].value=this.value;updateRawJson()" />
        </div>
        <div class="field full">
          <label>Màu</label>
          ${colorRadios('infoColor' + i, it.color, `state.about.info[${i}].color=this.value;updateRawJson()`)}
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('infoCount').textContent = state.about.info.length + ' mục';
}
function addInfo() {
  state.about.info.push({ icon: '📝', color: 'purple', label: 'Nhãn mới', value: 'Giá trị' });
  renderInfo(); updateRawJson();
}
function removeInfo(i) { state.about.info.splice(i,1); renderInfo(); updateRawJson(); }

/* ============== STATS ============== */
function renderStatsList() {
  const list = document.getElementById('statsList');
  list.innerHTML = state.stats.map((s, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(s.label || 'Thống kê')}</div>
        <button class="delete-btn" onclick="removeStat(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-2">
        <div class="field">
          <label>Số <span class="hint">chỉ số nguyên</span></label>
          <input type="number" min="0" value="${s.num}" oninput="state.stats[${i}].num=parseInt(this.value)||0;updateRawJson()" />
        </div>
        <div class="field">
          <label>Nhãn</label>
          <input type="text" value="${escapeAttr(s.label)}" oninput="state.stats[${i}].label=this.value;updateRawJson()" />
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('statsCount').textContent = state.stats.length + ' mục';
}
function addStat() { state.stats.push({ num: 0, label: 'Thống kê mới' }); renderStatsList(); updateRawJson(); }
function removeStat(i) { state.stats.splice(i,1); renderStatsList(); updateRawJson(); }

/* ============== SKILLS ============== */
function renderSkillsList() {
  const list = document.getElementById('skillsList');
  list.innerHTML = state.skills.map((s, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(s.name || 'Kỹ năng')}</div>
        <button class="delete-btn" onclick="removeSkill(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label>Icon</label>
          <input type="text" value="${escapeAttr(s.icon)}" oninput="state.skills[${i}].icon=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Tên kỹ năng</label>
          <input type="text" value="${escapeAttr(s.name)}" oninput="state.skills[${i}].name=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Mức độ (0-100)</label>
          <input type="number" min="0" max="100" value="${s.percent}" oninput="state.skills[${i}].percent=Math.min(100,Math.max(0,parseInt(this.value)||0));updateRawJson()" />
        </div>
        <div class="field full">
          <label>Mô tả</label>
          <textarea oninput="state.skills[${i}].desc=this.value;updateRawJson()">${escapeHtml(s.desc)}</textarea>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('skillsCount').textContent = state.skills.length + ' mục';
}
function addSkill() {
  state.skills.push({ icon: '🌟', name: 'Kỹ năng mới', desc: 'Mô tả ngắn về kỹ năng.', percent: 50 });
  renderSkillsList(); updateRawJson();
}
function removeSkill(i) { state.skills.splice(i,1); renderSkillsList(); updateRawJson(); }

/* ============== TIMELINE (có ảnh) ============== */
const TIMELINE_COLORS = ['purple', 'pink', 'green', 'yellow'];
function renderTimelineList() {
  const list = document.getElementById('timelineList');
  list.innerHTML = state.timeline.map((t, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(t.title || 'Mốc thời gian')}</div>
        <button class="delete-btn" onclick="removeTimeline(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-2">
        <div class="field">
          <label>Mốc thời gian</label>
          <input type="text" value="${escapeAttr(t.date)}" oninput="state.timeline[${i}].date=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Tổ chức / Nơi làm</label>
          <input type="text" value="${escapeAttr(t.org)}" oninput="state.timeline[${i}].org=this.value;updateRawJson()" />
        </div>
        <div class="field full">
          <label>Tiêu đề</label>
          <input type="text" value="${escapeAttr(t.title)}" oninput="state.timeline[${i}].title=this.value;updateRawJson()" />
        </div>
        <div class="field full">
          <label>Mô tả</label>
          <textarea oninput="state.timeline[${i}].desc=this.value;updateRawJson()">${escapeHtml(t.desc)}</textarea>
        </div>
        <div class="field full">
          <label>Ảnh đính kèm <span class="hint">tuỳ chọn</span></label>
          <div class="image-picker">
            <div class="image-thumb">
              ${t.image
                ? `<img src="${escapeAttr(t.image)}" alt="">`
                : `<span class="empty">Chưa có ảnh</span>`}
            </div>
            <div class="image-actions">
              <label class="btn btn-outline btn-sm">
                ${t.image ? '🔄 Đổi ảnh' : '📷 Tải ảnh'}
                <input type="file" accept="image/*" hidden
                  onchange="onTimelineImage(${i}, event)">
              </label>
              ${t.image ? `<button class="btn btn-danger btn-sm" onclick="onTimelineImageRemove(${i})">🗑 Xoá ảnh</button>` : ''}
            </div>
          </div>
        </div>
        <div class="field full">
          <label>Màu hiển thị</label>
          <div class="color-select">
            ${TIMELINE_COLORS.map(c => `
              <label>
                <input type="radio" name="tlColor${i}" value="${c}" ${c === t.color ? 'checked' : ''}
                  onchange="state.timeline[${i}].color=this.value;updateRawJson()">
                <span class="swatch ${c}"></span>
              </label>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('timelineCount').textContent = state.timeline.length + ' mục';
}
async function onTimelineImage(i, e) {
  const f = e.target.files[0]; if (!f) return;
  try {
    const dataUrl = await compressImage(f, { maxSize: 1100, quality: 0.82 });
    state.timeline[i].image = dataUrl;
    renderTimelineList(); updateRawJson(); updateStorageMeter();
    toast('✅ Đã thêm ảnh vào timeline.');
  } catch (err) { toast('❌ ' + err.message, 'error'); }
  e.target.value = '';
}
function onTimelineImageRemove(i) {
  state.timeline[i].image = '';
  renderTimelineList(); updateRawJson(); updateStorageMeter();
}
function addTimeline() {
  state.timeline.push({
    date: '2025', color: 'purple', title: '🎯 Mốc mới',
    org: 'Tên tổ chức', desc: 'Mô tả ngắn về sự kiện này.', image: ''
  });
  renderTimelineList(); updateRawJson();
}
function removeTimeline(i) { state.timeline.splice(i,1); renderTimelineList(); updateRawJson(); }

/* ============== HOBBIES (emoji hoặc ảnh) ============== */
function renderHobbiesList() {
  const list = document.getElementById('hobbiesList');
  list.innerHTML = state.hobbies.map((h, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(h.name || 'Sở thích')}</div>
        <button class="delete-btn" onclick="removeHobby(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label>Emoji <span class="hint">fallback</span></label>
          <input type="text" value="${escapeAttr(h.emoji)}" oninput="state.hobbies[${i}].emoji=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Tên</label>
          <input type="text" value="${escapeAttr(h.name)}" oninput="state.hobbies[${i}].name=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Mô tả</label>
          <input type="text" value="${escapeAttr(h.desc)}" oninput="state.hobbies[${i}].desc=this.value;updateRawJson()" />
        </div>
        <div class="field full">
          <label>Ảnh thumbnail <span class="hint">nếu có sẽ ưu tiên hơn emoji</span></label>
          <div class="image-picker">
            <div class="image-thumb small">
              ${h.image
                ? `<img src="${escapeAttr(h.image)}" alt="">`
                : `<span class="empty">${h.emoji || '—'}</span>`}
            </div>
            <div class="image-actions">
              <label class="btn btn-outline btn-sm">
                ${h.image ? '🔄 Đổi ảnh' : '📷 Tải ảnh'}
                <input type="file" accept="image/*" hidden onchange="onHobbyImage(${i}, event)">
              </label>
              ${h.image ? `<button class="btn btn-danger btn-sm" onclick="onHobbyImageRemove(${i})">🗑 Xoá ảnh</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('hobbiesCount').textContent = state.hobbies.length + ' mục';
}
async function onHobbyImage(i, e) {
  const f = e.target.files[0]; if (!f) return;
  try {
    const dataUrl = await compressImage(f, { maxSize: 600, quality: 0.82 });
    state.hobbies[i].image = dataUrl;
    renderHobbiesList(); updateRawJson(); updateStorageMeter();
    toast('✅ Đã thêm ảnh sở thích.');
  } catch (err) { toast('❌ ' + err.message, 'error'); }
  e.target.value = '';
}
function onHobbyImageRemove(i) {
  state.hobbies[i].image = '';
  renderHobbiesList(); updateRawJson(); updateStorageMeter();
}
function addHobby() {
  state.hobbies.push({ emoji: '⭐', image: '', name: 'Sở thích mới', desc: 'Mô tả' });
  renderHobbiesList(); updateRawJson();
}
function removeHobby(i) { state.hobbies.splice(i,1); renderHobbiesList(); updateRawJson(); }

/* ============== GALLERY ============== */
function renderGalleryAdmin() {
  const list = document.getElementById('galleryList');
  if (!list) return;
  if (!state.gallery.items) state.gallery.items = [];
  list.innerHTML = state.gallery.items.map((g, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(g.caption || 'Ảnh ' + (i + 1))}</div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-outline btn-sm" onclick="moveGallery(${i}, -1)" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="btn btn-outline btn-sm" onclick="moveGallery(${i}, 1)" ${i === state.gallery.items.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="delete-btn" onclick="removeGalleryItem(${i})">🗑 Xoá</button>
        </div>
      </div>
      <div class="form-grid cols-2">
        <div class="field">
          <label>Ảnh</label>
          <div class="image-picker">
            <div class="image-thumb">
              <img src="${escapeAttr(g.image)}" alt="">
            </div>
            <div class="image-actions">
              <label class="btn btn-outline btn-sm">
                🔄 Đổi ảnh
                <input type="file" accept="image/*" hidden onchange="onGalleryImage(${i}, event)">
              </label>
            </div>
          </div>
        </div>
        <div class="field">
          <label>Chú thích</label>
          <textarea oninput="state.gallery.items[${i}].caption=this.value;updateRawJson()">${escapeHtml(g.caption || '')}</textarea>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('galleryCount').textContent = state.gallery.items.length + ' ảnh';
}
async function onGalleryAdd(e) {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let added = 0;
  for (const f of files) {
    try {
      const dataUrl = await compressImage(f, { maxSize: 1400, quality: 0.82 });
      state.gallery.items.push({ image: dataUrl, caption: '' });
      added++;
    } catch (err) {
      toast('❌ ' + err.message, 'error');
    }
  }
  renderGalleryAdmin(); updateRawJson(); updateStorageMeter();
  if (added) toast(`✅ Đã thêm ${added} ảnh vào gallery.`);
  e.target.value = '';
}
async function onGalleryImage(i, e) {
  const f = e.target.files[0]; if (!f) return;
  try {
    const dataUrl = await compressImage(f, { maxSize: 1400, quality: 0.82 });
    state.gallery.items[i].image = dataUrl;
    renderGalleryAdmin(); updateRawJson(); updateStorageMeter();
    toast('✅ Đã thay ảnh.');
  } catch (err) { toast('❌ ' + err.message, 'error'); }
  e.target.value = '';
}
function removeGalleryItem(i) {
  state.gallery.items.splice(i, 1);
  renderGalleryAdmin(); updateRawJson(); updateStorageMeter();
}
function moveGallery(i, dir) {
  const arr = state.gallery.items;
  const j = i + dir;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  renderGalleryAdmin(); updateRawJson();
}

/* ============== SOCIALS ============== */
function renderSocials() {
  const list = document.getElementById('socialsList');
  list.innerHTML = state.contact.socials.map((s, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(s.title || 'Mạng xã hội')}</div>
        <button class="delete-btn" onclick="removeSocial(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label>Icon</label>
          <input type="text" value="${escapeAttr(s.icon)}" oninput="state.contact.socials[${i}].icon=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>Tên</label>
          <input type="text" value="${escapeAttr(s.title)}" oninput="state.contact.socials[${i}].title=this.value;updateRawJson()" />
        </div>
        <div class="field">
          <label>URL</label>
          <input type="text" value="${escapeAttr(s.url)}" oninput="state.contact.socials[${i}].url=this.value;updateRawJson()" />
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('socialsCount').textContent = state.contact.socials.length + ' mục';
}
function addSocial() {
  state.contact.socials.push({ icon: '🌐', title: 'Mạng xã hội', url: '#' });
  renderSocials(); updateRawJson();
}
function removeSocial(i) { state.contact.socials.splice(i,1); renderSocials(); updateRawJson(); }

/* ============== SECURITY: Đổi mật khẩu ============== */
async function handleChangePassword(e) {
  e.preventDefault();
  const oldP  = document.getElementById('oldPass').value;
  const newP  = document.getElementById('newPass').value;
  const newP2 = document.getElementById('newPass2').value;
  if (newP !== newP2) return toast('❌ Mật khẩu nhập lại không khớp.', 'error');
  const res = await changePassword(oldP, newP);
  if (!res.ok) return toast('❌ ' + res.error, 'error');
  e.target.reset();
  toast('✅ Đã đổi mật khẩu.');
}

/* ============== Save / Reset / Export / Import ============== */
async function saveAll() {
  const res = saveData(state);
  if (!res.ok) {
    toast('❌ ' + res.error, 'error');
    return;
  }
  updateStorageMeter();

  // Auto-push lên cloud nếu admin đã setup binId + masterKey
  const cfg = getCloudConfig();
  if (cfg.binId && cfg.masterKey) {
    toast('☁️ Đang đẩy lên cloud...');
    const r = await saveToCloud(state, cfg);
    if (r.ok) {
      syncCloudUI();
      toast('✅ Đã lưu + đẩy lên cloud. Mọi thiết bị refresh là thấy ngay!');
    } else {
      toast('⚠️ Lưu local OK nhưng cloud lỗi: ' + r.error, 'error');
    }
  } else if (cfg.binId && !cfg.masterKey) {
    toast('⚠️ Đã lưu local. Thiếu Master Key — vào tab "Đồng bộ" để nhập rồi push.', 'error');
  } else {
    // Chưa setup cloud → nhắc nhẹ
    toast('✅ Đã lưu admin. ⚠️ Để mọi người thấy thay đổi: setup cloud trong tab "Đồng bộ" (làm 1 lần).', 'error');
  }
}

/** ⭐ Pull dữ liệu mới nhất từ cloud (manual sync — gọi từ nút trong save-bar). */
async function reloadFromCloud() {
  const cfg = getCloudConfig();
  if (!cfg.binId) {
    // Chưa setup cloud → reload local thôi
    loadFromStorage();
    toast('↻ Đã tải lại data từ trình duyệt (chưa setup cloud).');
    return;
  }
  await loadAndSyncFromCloud();
}

/* ============== Tải file để cập nhật website (cho mọi visitor) ============== */
function downloadDataContent() {
  triggerDownloadDataContent();
  showUpdateInstructions();
}

/** Chỉ tải file, KHÔNG hiện modal (dùng từ modal first-setup). */
function triggerDownloadDataContent() {
  // Lưu localStorage trước (đảm bảo state mới nhất)
  const res = saveData(state);
  if (!res.ok) return toast('❌ ' + res.error, 'error');

  const ts = new Date();
  const tsStr = ts.toISOString().replace('T', ' ').slice(0, 19);
  const content =
    '/* =========================================================\n' +
    ' *  data-content.js — Nội dung website\n' +
    ' *  Được sinh tự động từ Admin Panel.\n' +
    ' *  Cập nhật lúc: ' + tsStr + '\n' +
    ' *\n' +
    ' *  Hướng dẫn: upload đè file này vào folder gốc website\n' +
    ' *  (cùng cấp với index.html). Refresh trang là thấy đổi.\n' +
    ' * ========================================================= */\n' +
    '\n' +
    'window.SITE_DATA = ' + JSON.stringify(state, null, 2) + ';\n';

  const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = 'data-content.js';
  a.click();
  URL.revokeObjectURL(url);
}

function showUpdateInstructions() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <h3>📤 Đã tải file <code>data-content.js</code></h3>
      <p>Để mọi người vào web đều thấy thay đổi của bạn:</p>
      <ol>
        <li>Mở trang quản lý hosting (cPanel / Filezilla / GitHub…)</li>
        <li>Vào folder gốc của website (cùng chỗ chứa <code>index.html</code>)</li>
        <li><strong>Upload đè</strong> file <code>data-content.js</code> vừa tải lên</li>
        <li>Mở web ở chế độ ẩn danh (Ctrl+Shift+N) để kiểm tra — sẽ thấy nội dung mới</li>
      </ol>
      <p class="muted-hint">💡 Tip: nếu vẫn thấy nội dung cũ, nhấn <strong>Ctrl+Shift+R</strong> để xoá cache.</p>
      <div style="text-align:right; margin-top:18px;">
        <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">Đã hiểu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function handleReset() {
  if (!confirm('Bạn chắc chắn muốn KHÔI PHỤC về dữ liệu mặc định? Mọi chỉnh sửa hiện tại sẽ mất.')) return;
  resetData();
  loadFromStorage();
  toast('♻️ Đã khôi phục dữ liệu mặc định.');
}

function handleExport() {
  const res = saveData(state);
  if (!res.ok) return toast('❌ ' + res.error, 'error');
  exportData();
  toast('⬇️ Đã xuất file JSON.');
}

function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  importData(file)
    .then(() => { loadFromStorage(); toast('⬆️ Đã nhập dữ liệu thành công!'); })
    .catch(err => toast('❌ File JSON không hợp lệ: ' + err.message, 'error'));
  e.target.value = '';
}

/* ============== Toast (admin) ============== */
let toastTimer;
function toast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.toggle('error', type === 'error');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* ============== Storage meter ============== */
function initStorageMeter() {
  const bar = document.getElementById('storageBar');
  if (!bar) return;
  updateStorageMeter();
}
function updateStorageMeter() {
  const bar  = document.getElementById('storageBar');
  const text = document.getElementById('storageText');
  if (!bar) return;
  let bytes = 0;
  try { bytes = JSON.stringify(state).length; } catch (e) {}
  const limit = 5 * 1024 * 1024; // 5 MB
  const pct = Math.min(100, (bytes / limit) * 100);
  bar.style.width = pct + '%';
  bar.classList.toggle('warn', pct > 70);
  bar.classList.toggle('danger', pct > 90);
  if (text) text.textContent = `${formatBytes(bytes)} / ~5 MB (${pct.toFixed(1)}%)`;
}

/* ============== Raw JSON viewer ============== */
function updateRawJson() {
  const ta = document.getElementById('rawJson');
  if (ta) ta.value = JSON.stringify(state, null, 2);
}



/* ============== APPEARANCE: màu + chế độ sáng/tối ============== */

const PALETTES = [
  { name: '🌸 Sunset',  colors: { accent1: '#ff6ec4', accent2: '#7873f5', accent3: '#4ade80', accent4: '#ffd166' } },
  { name: '🌊 Ocean',   colors: { accent1: '#06b6d4', accent2: '#3b82f6', accent3: '#8b5cf6', accent4: '#10b981' } },
  { name: '🌲 Forest',  colors: { accent1: '#84cc16', accent2: '#10b981', accent3: '#f59e0b', accent4: '#eab308' } },
  { name: '🍬 Candy',   colors: { accent1: '#f472b6', accent2: '#a78bfa', accent3: '#fbbf24', accent4: '#34d399' } },
  { name: '🔥 Sunset+', colors: { accent1: '#ef4444', accent2: '#f97316', accent3: '#eab308', accent4: '#dc2626' } },
  { name: '💎 Royal',   colors: { accent1: '#a855f7', accent2: '#6366f1', accent3: '#ec4899', accent4: '#f59e0b' } },
  { name: '⚫ Mono',    colors: { accent1: '#475569', accent2: '#1e293b', accent3: '#64748b', accent4: '#94a3b8' } }
];

function bindAppearance() {
  // Default mode radios
  document.querySelectorAll('input[name="defaultMode"]').forEach(r => {
    r.addEventListener('change', () => {
      state.theme.defaultMode = r.value;
      // Áp dụng ngay cho admin: xoá override trước rồi apply
      clearThemeOverride();
      // Nếu chọn light/dark thì cũng set override cho session hiện tại
      if (r.value === 'light' || r.value === 'dark') setTheme(r.value);
      refreshThemeToggle();
      updateThemePreviewLabel();
      updateRawJson();
      toast('✅ Đã đổi chế độ mặc định: ' + r.value);
    });
  });

  // 4 color pickers (color + hex text input đồng bộ 2 chiều)
  for (let i = 1; i <= 4; i++) {
    const c   = document.getElementById('color' + i);
    const hex = document.getElementById('color' + i + 'Hex');
    if (!c || !hex) continue;
    c.addEventListener('input', () => {
      hex.value = c.value;
      onColorChange(i, c.value);
    });
    hex.addEventListener('input', () => {
      const v = (hex.value || '').trim();
      if (/^#[0-9a-f]{6}$/i.test(v)) {
        c.value = v;
        onColorChange(i, v);
      }
    });
  }

  // Render preset palettes
  const wrap = document.getElementById('palettes');
  if (wrap) {
    wrap.innerHTML = PALETTES.map((p, i) => `
      <button type="button" class="palette-btn" onclick="applyPalette(${i})">
        <span class="pal-swatches">
          <span style="background:${p.colors.accent1}"></span>
          <span style="background:${p.colors.accent2}"></span>
          <span style="background:${p.colors.accent3}"></span>
          <span style="background:${p.colors.accent4}"></span>
        </span>
        <span class="pal-name">${p.name}</span>
      </button>
    `).join('');
  }
}

function syncAppearance() {
  // Mode radio
  const mode = state.theme.defaultMode || 'light';
  const r = document.querySelector(`input[name="defaultMode"][value="${mode}"]`);
  if (r) r.checked = true;
  // Colors
  const c = state.theme.colors;
  for (let i = 1; i <= 4; i++) {
    const picker = document.getElementById('color' + i);
    const hex    = document.getElementById('color' + i + 'Hex');
    const val    = c['accent' + i];
    if (picker) picker.value = val;
    if (hex)    hex.value    = val;
  }
  // Đảm bảo đã áp các màu vào CSS
  applyThemeColors(state.theme);
  updateThemePreviewLabel();
}

function updateThemePreviewLabel() {
  const el = document.getElementById('tpModeName');
  if (el) el.textContent = getTheme() === 'dark' ? 'tối' : 'sáng';
}

function onColorChange(i, hex) {
  state.theme.colors['accent' + i] = hex;
  applyThemeColors(state.theme);
  updateRawJson();
}

function applyPalette(idx) {
  const p = PALETTES[idx];
  if (!p) return;
  state.theme.colors = { ...p.colors };
  syncAppearance();   // đồng bộ pickers + apply CSS
  updateRawJson();
  toast('🎨 Đã áp dụng palette: ' + p.name);
}

function resetThemeOverride() {
  clearThemeOverride();
  refreshThemeToggle();
  updateThemePreviewLabel();
  toast('↻ Đã xoá override. Hiện đang dùng mode mặc định.');
}



/* =========================================================
 *  CLOUD SYNC (tab "Đồng bộ")
 * ========================================================= */

function bindCloudInputs() {
  const binId  = document.getElementById('cloudBinId');
  const master = document.getElementById('cloudMasterKey');
  const access = document.getElementById('cloudAccessKey');
  if (!binId) return; // panel chưa có (phòng trường hợp HTML cũ)

  // binId / accessKey lưu vào state.remote (sẽ đi vào data-content.js khi export)
  if (!binId._bound) {
    binId.addEventListener('input', () => {
      if (!state.remote) state.remote = { binId: '', accessKey: '' };
      state.remote.binId = binId.value.trim();
      updateRawJson();
      syncCloudUI();
    });
    binId._bound = true;
  }
  if (!access._bound) {
    access.addEventListener('input', () => {
      if (!state.remote) state.remote = { binId: '', accessKey: '' };
      state.remote.accessKey = access.value.trim();
      updateRawJson();
      syncCloudUI();
    });
    access._bound = true;
  }
  // master key chỉ lưu vào localStorage admin (không đi vào file public)
  if (!master._bound) {
    master.addEventListener('input', () => {
      setCloudMasterKey(master.value.trim());
      syncCloudUI();
    });
    master._bound = true;
  }
}

/** Đồng bộ giá trị form + status panel từ state + localStorage. */
function syncCloudUI() {
  const binIdEl  = document.getElementById('cloudBinId');
  const masterEl = document.getElementById('cloudMasterKey');
  const accessEl = document.getElementById('cloudAccessKey');
  if (!binIdEl) return;

  if (!state.remote) state.remote = { binId: '', accessKey: '' };

  // Tránh ghi đè khi user đang gõ → chỉ set khi giá trị hiện tại khác
  if (binIdEl.value  !== state.remote.binId)     binIdEl.value  = state.remote.binId  || '';
  if (accessEl.value !== state.remote.accessKey) accessEl.value = state.remote.accessKey || '';
  const mk = getCloudMasterKey();
  if (masterEl.value !== mk) masterEl.value = mk;

  // Status
  const csBin    = document.getElementById('csBinId');
  const csMaster = document.getElementById('csMasterKey');
  const csLast   = document.getElementById('csLastSync');
  const csAuto   = document.getElementById('csAutoPush');

  if (csBin) {
    csBin.textContent = state.remote.binId || '—';
    csBin.className = 'cs-value ' + (state.remote.binId ? 'ok' : 'warn');
  }
  if (csMaster) {
    if (mk) {
      const masked = mk.length > 10 ? mk.slice(0, 6) + '…' + mk.slice(-4) : '••••••';
      csMaster.textContent = masked + ' (đã lưu trên máy này)';
      csMaster.className = 'cs-value ok';
    } else {
      csMaster.textContent = 'Chưa nhập';
      csMaster.className = 'cs-value warn';
    }
  }
  if (csLast) {
    const last = localStorage.getItem('personal_site_cloud_last_sync');
    if (last) {
      const d = new Date(last);
      csLast.textContent = d.toLocaleString();
      csLast.className = 'cs-value ok';
    } else {
      csLast.textContent = 'Chưa đồng bộ';
      csLast.className = 'cs-value warn';
    }
  }
  if (csAuto) {
    const on = !!state.remote.binId && !!mk;
    csAuto.textContent = on ? '✓ Bật (auto-push khi bấm 💾 Lưu)' : '✗ Tắt (cần Bin ID + Master Key)';
    csAuto.className = 'cs-value ' + (on ? 'ok' : 'warn');
  }
}

async function handleCloudTest() {
  const cfg = getCloudConfig();
  if (!cfg.binId) return toast('❌ Hãy nhập Bin ID trước.', 'error');
  toast('🔌 Đang test...');
  const r = await testCloud(cfg);
  if (r.ok) toast('✅ Kết nối OK! Bin có dữ liệu hợp lệ.');
  else      toast('❌ ' + r.error, 'error');
}

/** ⭐ Kiểm tra xem visitor (không có key) có đọc được bin không. */
async function handleCheckPublicAccess() {
  const cfg = getCloudConfig();
  if (!cfg.binId) return toast('❌ Hãy nhập Bin ID trước.', 'error');
  toast('🩺 Đang kiểm tra public access...');
  const r = await testPublicAccess(cfg.binId);
  if (r.ok) {
    showPublicAccessOK();
  } else {
    showPublicAccessFail(r);
  }
}

function showPublicAccessOK() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal" style="max-width: 500px;">
      <h3 style="color:#10b981;">✅ Public site đọc được bin!</h3>
      <p>Visitor vào website sẽ thấy nội dung mới nhất từ cloud.</p>
      <p class="muted-hint">Nếu visitor vẫn thấy data cũ → bảo họ nhấn <strong>Ctrl+Shift+R</strong> để xoá cache.</p>
      <div style="text-align:right; margin-top:18px;">
        <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">Đã hiểu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function showPublicAccessFail(result) {
  const isPrivate = result.status === 401 || result.status === 403;
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal" style="max-width: 580px;">
      <h3 style="color:#ef4444;">⚠️ Public site KHÔNG đọc được bin!</h3>
      <p><strong>Đây là lý do data không cập nhật trên website.</strong></p>
      <p class="muted-hint">Lỗi: ${escapeHtml(result.error || 'Không rõ')}</p>
      ${isPrivate ? `
        <p style="margin-top:14px;"><strong>Cách fix (1 phút):</strong></p>
        <ol class="steps">
          <li>Vào <a href="https://jsonbin.io/app/bins" target="_blank" rel="noopener">jsonbin.io/app/bins</a></li>
          <li>Click vào bin của bạn</li>
          <li>Tìm icon <strong>🔒 ổ khoá</strong> ở góc trên phải (cạnh nút Save Bin)</li>
          <li>Click vào → bật <strong>"Public Read Access"</strong></li>
          <li>Quay lại đây → bấm <strong>"🩺 Kiểm tra"</strong> lại để xác nhận</li>
        </ol>
        <p class="muted-hint">💡 Khi bin PUBLIC: ai cũng đọc được, nhưng vẫn cần Master Key để ghi (an toàn).</p>
      ` : ''}
      <div style="text-align:right; margin-top:18px; display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
        <a href="https://jsonbin.io/app/bins" target="_blank" rel="noopener" class="btn btn-success">🔗 Mở jsonbin.io</a>
        <button class="btn btn-outline" onclick="this.closest('.modal-overlay').remove()">Đóng</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleCloudTestAndPush() {
  const cfg = getCloudConfig();
  if (!cfg.binId)     return toast('❌ Hãy nhập Bin ID trước.', 'error');
  if (!cfg.masterKey) return toast('❌ Hãy nhập Master Key (cần để ghi).', 'error');

  // Lưu local trước
  const local = saveData(state);
  if (!local.ok) return toast('❌ ' + local.error, 'error');

  toast('🚀 Đang đẩy lên cloud...');
  const r = await saveToCloud(state, cfg);
  if (!r.ok) {
    toast('❌ ' + r.error, 'error');
    return;
  }

  syncCloudUI();
  toast('✅ Push thành công!');

  // ⭐ Kiểm tra ngay xem visitor có đọc được bin không
  const pub = await testPublicAccess(cfg.binId);
  if (!pub.ok) {
    // Bin private → nhắc user chuyển public
    showPublicAccessFail(pub);
  } else {
    // Bin OK → nhắc upload data-content.js (lần đầu)
    showFirstSetupModal();
  }
}

/** Modal chỉ rõ bước upload data-content.js sau khi setup cloud lần đầu. */
function showFirstSetupModal() {
  // Tránh hiện lặp lại nếu user đã làm rồi
  if (localStorage.getItem('personal_site_first_setup_done') === '1') return;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal" style="max-width: 580px;">
      <h3>🎉 Cloud sync đã hoạt động!</h3>
      <p>Còn <strong>1 BƯỚC CUỐI</strong> để mọi visitor xem được data từ cloud:</p>
      <ol>
        <li>Bấm nút <strong>"📥 Tải data-content.js"</strong> bên dưới — file này nay đã chứa <code>Bin ID</code></li>
        <li>Upload <strong>đè</strong> file đó vào folder gốc website (cùng chỗ <code>index.html</code>)</li>
        <li>Xong! Từ đây mỗi lần bạn bấm <strong>"💾 Lưu"</strong> trong admin, mọi thiết bị refresh là thấy ngay — <strong>không cần upload file nữa</strong>.</li>
      </ol>
      <p class="muted-hint">💡 Đây là <strong>lần upload duy nhất</strong> bạn cần làm. Sau khi xong, đánh dấu vào ô bên dưới để admin không nhắc nữa.</p>
      <label style="display:flex; align-items:center; gap:8px; margin: 14px 0; cursor:pointer;">
        <input type="checkbox" id="firstSetupDone" style="width:18px; height:18px;">
        <span>Tôi đã upload xong, đừng nhắc nữa</span>
      </label>
      <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
        <button class="btn btn-outline" onclick="this.closest('.modal-overlay').remove()">Để sau</button>
        <button class="btn btn-success" onclick="downloadDataContentFromModal(this)">📥 Tải data-content.js</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

/** Wrapper cho nút "Tải data-content.js" trong modal first-setup. */
function downloadDataContentFromModal(btn) {
  const modal = btn.closest('.modal-overlay');
  const checkbox = modal.querySelector('#firstSetupDone');
  if (checkbox && checkbox.checked) {
    localStorage.setItem('personal_site_first_setup_done', '1');
  }
  modal.remove();
  // Tải file (không hiện modal "showUpdateInstructions" thừa)
  triggerDownloadDataContent();
}

async function handleCloudPull() {
  const cfg = getCloudConfig();
  if (!cfg.binId) return toast('❌ Hãy nhập Bin ID trước.', 'error');
  if (!confirm('Pull về sẽ GHI ĐÈ dữ liệu admin hiện tại bằng dữ liệu trên cloud. Tiếp tục?')) return;

  toast('⬇️ Đang pull...');
  const data = await loadFromCloud(cfg);
  if (!data) return toast('❌ Không pull được — kiểm tra Bin ID / quyền truy cập.', 'error');

  // Giữ lại remote config hiện tại (nếu cloud không có) + merge với default để bù key mới
  const merged = deepMerge(getDefaultData(), data);
  // Đảm bảo remote không bị mất nếu cloud không lưu
  if (!merged.remote || !merged.remote.binId) {
    merged.remote = { ...(state.remote || {}) };
  }
  state = merged;
  saveData(state);
  loadFromStorage();
  toast('✅ Đã pull dữ liệu mới nhất từ cloud.');
}

function handleCloudClearKey() {
  if (!confirm('Xoá Master Key khỏi máy này? (Bin ID vẫn giữ — chỉ cần nhập lại Master Key khi muốn push tiếp.)')) return;
  setCloudMasterKey('');
  syncCloudUI();
  toast('🗑 Đã xoá Master Key khỏi máy này.');
}
