/* =========================================================
 *  admin.js — Logic trang admin
 * ========================================================= */

let state = null;

document.addEventListener('DOMContentLoaded', () => {
  // Login form
  document.getElementById('loginForm').addEventListener('submit', handleLogin);

  if (isLoggedIn()) {
    showAdmin();
  } else {
    showLogin();
  }
});

/* ============== Login flow ============== */
function showLogin() {
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminApp').classList.remove('active');
}

function showAdmin() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminApp').classList.add('active');
  loadFromStorage();
  bindTabs();
  bindSimpleFields();
}

function handleLogin(e) {
  e.preventDefault();
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  const err = document.getElementById('loginError');
  if (login(u, p)) {
    err.classList.remove('show');
    showAdmin();
  } else {
    err.classList.add('show');
  }
}

function handleLogout() {
  if (!confirm('Bạn chắc chắn muốn đăng xuất?')) return;
  logout();
  showLogin();
}

/* ============== Load + render ============== */
function loadFromStorage() {
  state = getData();
  syncFieldsFromState();
  renderBadges();
  renderInfo();
  renderStats();
  renderSkills();
  renderTimeline();
  renderHobbies();
  renderSocials();
  updateRawJson();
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

      // Update title
      const titleMap = {
        profile:  ['Hero / Giới thiệu',  'Chỉnh sửa thông tin hiển thị ở đầu trang'],
        about:    ['Về tôi',             'Đoạn giới thiệu và thông tin cá nhân'],
        stats:    ['Thống kê',           'Các con số ấn tượng hiển thị trên trang'],
        skills:   ['Kỹ năng',            'Quản lý danh sách kỹ năng và mức độ'],
        timeline: ['Kinh nghiệm',        'Mốc thời gian sự nghiệp và học vấn'],
        hobbies:  ['Sở thích',           'Những điều bạn yêu thích khi không làm việc'],
        contact:  ['Liên hệ',            'Email, điện thoại, mạng xã hội & footer'],
        tools:    ['Công cụ',            'Sao lưu, khôi phục và xem dữ liệu thô']
      };
      const [t, s] = titleMap[tab] || ['', ''];
      document.getElementById('panelTitle').textContent = t;
      document.getElementById('panelSubtitle').textContent = s;
    });
  });
}

/* ============== Simple fields (data-bind="profile.logo") ============== */
function bindSimpleFields() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    el.addEventListener('input', () => {
      setByPath(state, el.dataset.bind, el.value);
      updateRawJson();
    });
  });
}

function syncFieldsFromState() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    el.value = getByPath(state, el.dataset.bind) ?? '';
  });
}

function getByPath(obj, path) {
  return path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
}
function setByPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const target = keys.reduce((o, k) => (o[k] = o[k] || {}), obj);
  target[last] = value;
}

/* ============== BADGES (Hero) ============== */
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
          <input type="text" value="${escapeAttr(b.icon)}" oninput="state.profile.badges[${i}].icon=this.value;updateBadgeCount();updateRawJson()" />
        </div>
        <div class="field" style="grid-column: span 2;">
          <label>Nội dung</label>
          <input type="text" value="${escapeAttr(b.text)}" oninput="state.profile.badges[${i}].text=this.value;updateRawJson()" />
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
function renderStats() {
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
function addStat() {
  state.stats.push({ num: 0, label: 'Thống kê mới' });
  renderStats(); updateRawJson();
}
function removeStat(i) { state.stats.splice(i,1); renderStats(); updateRawJson(); }

/* ============== SKILLS ============== */
function renderSkills() {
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
  renderSkills(); updateRawJson();
}
function removeSkill(i) { state.skills.splice(i,1); renderSkills(); updateRawJson(); }

/* ============== TIMELINE ============== */
const TIMELINE_COLORS = ['purple', 'pink', 'green', 'yellow'];
function renderTimeline() {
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
function addTimeline() {
  state.timeline.push({
    date: '2025', color: 'purple', title: '🎯 Mốc mới',
    org: 'Tên tổ chức', desc: 'Mô tả ngắn về sự kiện này.'
  });
  renderTimeline(); updateRawJson();
}
function removeTimeline(i) { state.timeline.splice(i,1); renderTimeline(); updateRawJson(); }

/* ============== HOBBIES ============== */
function renderHobbies() {
  const list = document.getElementById('hobbiesList');
  list.innerHTML = state.hobbies.map((h, i) => `
    <div class="item-card">
      <div class="item-head">
        <div class="item-title"><span class="num">${i + 1}</span> ${escapeHtml(h.name || 'Sở thích')}</div>
        <button class="delete-btn" onclick="removeHobby(${i})">🗑 Xoá</button>
      </div>
      <div class="form-grid cols-3">
        <div class="field">
          <label>Emoji</label>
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
      </div>
    </div>
  `).join('');
  document.getElementById('hobbiesCount').textContent = state.hobbies.length + ' mục';
}
function addHobby() {
  state.hobbies.push({ emoji: '⭐', name: 'Sở thích mới', desc: 'Mô tả' });
  renderHobbies(); updateRawJson();
}
function removeHobby(i) { state.hobbies.splice(i,1); renderHobbies(); updateRawJson(); }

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

/* ============== Save / Reset / Export / Import ============== */
function saveAll() {
  saveData(state);
  toast('✅ Đã lưu thành công! Mở trang web để xem thay đổi.');
}

function handleReset() {
  if (!confirm('Bạn chắc chắn muốn KHÔI PHỤC về dữ liệu mặc định? Mọi chỉnh sửa hiện tại sẽ mất.')) return;
  resetData();
  loadFromStorage();
  toast('♻️ Đã khôi phục dữ liệu mặc định.');
}

function handleExport() {
  saveData(state); // lưu trước khi xuất
  exportData();
  toast('⬇️ Đã xuất file JSON.');
}

function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  importData(file)
    .then(() => {
      loadFromStorage();
      toast('⬆️ Đã nhập dữ liệu thành công!');
    })
    .catch(err => {
      toast('❌ File JSON không hợp lệ: ' + err.message, true);
    });
  e.target.value = '';
}

/* ============== Toast ============== */
let toastTimer;
function toast(msg, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* ============== Raw JSON viewer ============== */
function updateRawJson() {
  const ta = document.getElementById('rawJson');
  if (ta) ta.value = JSON.stringify(state, null, 2);
}

/* ============== Helpers ============== */
function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}
