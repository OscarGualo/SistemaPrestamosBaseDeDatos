/**
 * GestorEPN — Controller de layout (Sidebar + Topbar + Tabs)
 */

const LayoutController = {
  LOGO_B64: '', // Se inyecta desde index.html

  renderShell() {
    document.getElementById('app').innerHTML = `
      <div class="app-shell">
        ${this.renderSidebar()}
        <div class="main" id="main-area">
          <div class="topbar" id="topbar"></div>
          <div class="tabs" id="tabs-bar"></div>
          <div class="page-content" id="page-content"></div>
        </div>
      </div>
      <!-- Modales globales -->
      <div id="modals-root"></div>
      <!-- Toasts -->
      <div class="toast-container" id="toast-root"></div>
    `;
    Toast.container = document.getElementById('toast-root');
    document.querySelectorAll('.sb-item').forEach(el => {
      el.addEventListener('click', () => Router.navigate(el.dataset.module));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') Modal.closeAll();
    });
  },

  renderSidebar() {
    return `
    <aside class="sidebar">
      <div class="sb-brand">
        <div class="sb-logo"><img src="${this.LOGO_B64}" alt="Logo EPN"></div>
        <div><div class="sb-name">GestorEPN</div><div class="sb-sub">Préstamos de equipos</div></div>
      </div>
      <div class="sb-section">Principal</div>
      <div class="sb-item active" data-module="dashboard"><i class="ti ti-layout-dashboard"></i> Dashboard</div>
      <div class="sb-section">Módulos</div>
      <div class="sb-item" data-module="sedes"><i class="ti ti-building"></i> Sedes</div>
      <div class="sb-item" data-module="laptops"><i class="ti ti-device-laptop"></i> Laptops</div>
      <div class="sb-item" data-module="encargados"><i class="ti ti-users"></i> Encargados</div>
      <div class="sb-item" data-module="ayudantes"><i class="ti ti-user-cog"></i> Ayudantes</div>
      <div class="sb-item" data-module="estudiantes"><i class="ti ti-school"></i> Estudiantes</div>
      <div class="sb-item" data-module="prestamos"><i class="ti ti-clipboard-list"></i> Préstamos</div>
      <div class="sb-section">Sistema</div>
      <div class="sb-item" data-module="dashboard" style="opacity:.5;pointer-events:none"><i class="ti ti-database-cog"></i> Vista técnica (DBA)</div>
      <div class="sb-item" data-module="dashboard" style="opacity:.5;pointer-events:none"><i class="ti ti-settings"></i> Configuración</div>
      <div class="sb-foot">Escuela Politécnica Nacional<br>Facultad de Ingeniería de Sistemas · 2026</div>
    </aside>`;
  },

  setTopbar(title, sub, pillsHtml = '') {
    document.getElementById('topbar').innerHTML = `
      <div class="tb-left">
        <div><div class="tb-title">${title}</div><div class="tb-sub">${sub}</div></div>
      </div>
      <div class="tb-right">
        ${pillsHtml}
        <div class="pill pill-blue"><div class="dot dot-g"></div>Nodo Orellana</div>
        <div class="pill pill-amber"><div class="dot dot-a"></div>Nodo El Bosque</div>
        <div class="av-user">JV</div>
      </div>`;
  },

  setTabs(module, tabs, activeTab) {
    const area = document.getElementById('tabs-bar');
    area.dataset.mod = module;
    area.innerHTML = tabs.map(t => `
      <div class="tab ${t.key === activeTab ? 'active' : ''}" data-tab="${t.key}"
           onclick="Router.setTab('${t.key}')">
        <i class="ti ${t.icon}"></i> ${t.label}
      </div>`).join('') + '<div class="tab-gap"></div>';
  },
};
