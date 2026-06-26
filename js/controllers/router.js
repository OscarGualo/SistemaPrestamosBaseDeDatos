/**
 * GestorEPN — Router principal
 * Controla qué módulo está activo y gestiona las tabs internas.
 */

const Router = {
  currentModule: 'dashboard',
  currentTab: 'list',

  modules: {
    dashboard:    { label: 'Dashboard',   icon: 'ti-layout-dashboard' },
    sedes:        { label: 'Sedes',       icon: 'ti-building'         },
    laptops:      { label: 'Laptops',     icon: 'ti-device-laptop'    },
    encargados:   { label: 'Encargados',  icon: 'ti-users'            },
    ayudantes:    { label: 'Ayudantes',   icon: 'ti-user-cog'         },
    estudiantes:  { label: 'Estudiantes', icon: 'ti-school'           },
    prestamos:    { label: 'Préstamos',   icon: 'ti-clipboard-list'   },
  },

  navigate(module, tab = 'list') {
    this.currentModule = module;
    this.currentTab    = tab;

    /* Sidebar activo */
    document.querySelectorAll('.sb-item').forEach(el => el.classList.remove('active'));
    const sbEl = document.querySelector(`.sb-item[data-module="${module}"]`);
    if (sbEl) sbEl.classList.add('active');

    /* Renderizar módulo */
    const mod = Controllers[module];
    if (mod && mod.render) mod.render(tab);
  },

  setTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.tabs .tab').forEach(el => {
      el.classList.toggle('active', el.dataset.tab === tab);
    });
    const mod = Controllers[this.currentModule];
    if (mod && mod.renderTab) mod.renderTab(tab);
  },
};
