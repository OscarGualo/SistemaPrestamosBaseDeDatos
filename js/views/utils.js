/**
 * GestorEPN — Utilidades de vista
 */

/* ── Toast notifications ── */
const Toast = {
  container: null,
  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },
  show(msg, type = 'info') {
    const icons = { success: 'ti-check', error: 'ti-alert-triangle', info: 'ti-info-circle' };
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.innerHTML = `<i class="ti ${icons[type] || icons.info}"></i><span>${msg}</span>`;
    this.container.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  },
  success: (msg) => Toast.show(msg, 'success'),
  error:   (msg) => Toast.show(msg, 'error'),
  info:    (msg) => Toast.show(msg, 'info'),
};

/* ── Modal manager ── */
const Modal = {
  open(id)  { document.getElementById(id)?.classList.add('open'); },
  close(id) { document.getElementById(id)?.classList.remove('open'); },
  closeAll() { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); },
};

/* ── Sede helpers ── */
const SedeHelper = {
  nombre: (id) => id === '01' ? 'Rubén Orellana' : 'El Bosque',
  badge:  (id) => id === '01'
    ? `<span class="badge bdg-blue">Orellana</span>`
    : `<span class="badge bdg-amber">El Bosque</span>`,
};

/* ── Badge helpers ── */
function estadoFisicoBadge(v) {
  const m = { 'Bueno': 'bdg-green', 'Regular': 'bdg-amber', 'Malo': 'bdg-red' };
  return `<span class="badge ${m[v] || 'bdg-gray'}">${v}</span>`;
}
function disponibilidadBadge(v) {
  return v === 'Disponible'
    ? `<span class="badge bdg-green">Disponible</span>`
    : `<span class="badge bdg-red">Ocupada</span>`;
}
function estadoPrestamoEl(v) {
  return v === 'Activo'
    ? `<span class="status-activo">Activo</span>`
    : `<span class="status-inactivo">Inactivo</span>`;
}
function tituloBadge(v) {
  const m = { 'Ingeniería': 'bdg-blue', 'Maestría': 'bdg-purple', 'Doctorado': 'bdg-purple',
              'Tercer nivel — Ingeniería / Licenciatura': 'bdg-blue',
              'Cuarto nivel — Maestría': 'bdg-purple', 'Quinto nivel — Doctorado': 'bdg-purple' };
  const label = v.includes('—') ? v.split('—')[0].trim() : v;
  return `<span class="badge ${m[v] || 'bdg-gray'}">${label}</span>`;
}

/* ── Initials ── */
function initials(nombre, apellido) {
  return ((nombre||'').charAt(0) + (apellido||'').charAt(0)).toUpperCase();
}

/* ── Avatar color by index ── */
const AV_COLORS = ['av-blue','av-amber','av-purple','av-teal','av-green','av-coral'];
function avColor(str) {
  let h = 0;
  for (let c of (str||'')) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  return AV_COLORS[h % AV_COLORS.length];
}

/* ── Pagination ── */
function renderPagination(container, total, page, perPage, onPage) {
  const pages = Math.ceil(total / perPage);
  const from = (page - 1) * perPage + 1;
  const to   = Math.min(page * perPage, total);
  container.innerHTML = `
    <div class="pagination">
      <span>Mostrando ${from}–${to} de ${total} registros</span>
      <div class="pagination-btns">
        <button class="page-btn" onclick="${onPage}(${page - 1})" ${page===1?'disabled':''}>
          <i class="ti ti-chevron-left"></i>
        </button>
        ${Array.from({length: pages}, (_,i) => `
          <button class="page-btn ${i+1===page?'active':''}" onclick="${onPage}(${i+1})">${i+1}</button>
        `).join('')}
        <button class="page-btn" onclick="${onPage}(${page + 1})" ${page===pages?'disabled':''}>
          <i class="ti ti-chevron-right"></i>
        </button>
      </div>
    </div>`;
}

/* ── Form validation ── */
function validateForm(formId, rules) {
  let valid = true;
  document.querySelectorAll(`#${formId} .field-error`).forEach(e => e.remove());
  document.querySelectorAll(`#${formId} .error`).forEach(e => e.classList.remove('error'));

  rules.forEach(({ field, label, required, minLen }) => {
    const el = document.getElementById(field);
    if (!el) return;
    const val = el.value.trim();
    if (required && !val) {
      showFieldError(el, `${label} es requerido`); valid = false;
    } else if (minLen && val.length < minLen) {
      showFieldError(el, `${label} debe tener al menos ${minLen} caracteres`); valid = false;
    }
  });
  return valid;
}
function showFieldError(el, msg) {
  el.classList.add('error');
  const err = document.createElement('span');
  err.className = 'field-error';
  err.textContent = msg;
  el.parentNode.appendChild(err);
}

/* ── Collect form data ── */
function collectForm(fieldIds) {
  const data = {};
  fieldIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) data[id] = el.value.trim();
  });
  return data;
}

/* ── Date format ── */
function fmtDate(d) {
  if (!d) return '—';
  const [y,m,day] = d.split('-');
  return `${day}/${m}/${y}`;
}
