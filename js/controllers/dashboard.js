/**
 * GestorEPN — Controller del Dashboard
 */
const DashboardController = {
  async render() {
    LayoutController.setTopbar('Dashboard', 'Resumen general del sistema');
    document.getElementById('tabs-bar').innerHTML = '';

    const [sedes, laptops, encargados, estudiantes, prestamos, ayudantes] = await Promise.all([
      SedeModel.getAll(), LaptopModel.getAll(), EncargadoModel.getAll(),
      EstudianteModel.getAll(), PrestamoModel.getAll(), AyudanteModel.getAll()
    ]);

    const activos = prestamos.filter(p => p.estado_prestamo === 'Activo').length;
    const disponibles = laptops.filter(l => l.disponibilidad === 'Disponible').length;

    document.getElementById('page-content').innerHTML = `
      <!-- Hero -->
      <div class="card" style="margin-bottom:18px;padding:22px 24px">
        <div style="display:flex;align-items:center;gap:18px">
          <img src="${LayoutController.LOGO_B64}" alt="Poli" style="width:80px;height:80px;border-radius:12px;border:0.5px solid var(--border);object-fit:cover;flex-shrink:0">
          <div>
            <div style="font-size:19px;font-weight:500;line-height:1.3">Sistema de Gestión de Préstamos de Equipos Tecnológicos</div>
            <div style="font-size:12px;color:var(--muted);margin-top:5px;max-width:560px;line-height:1.6">
              Administración distribuida de laptops y préstamos entre las sedes Rubén Orellana y El Bosque de la Escuela Politécnica Nacional.
            </div>
            <div style="display:flex;gap:14px;margin-top:10px;font-size:11px;color:var(--muted)">
              <span><i class="ti ti-server-2" style="font-size:13px"></i> Base de datos distribuida · 2 nodos</span>
              <span><i class="ti ti-circle-check" style="color:#3B6D11;font-size:13px"></i> Ambos nodos en línea</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Métricas -->
      <div class="metrics metrics-4">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-device-laptop"></i></div></div><div class="metric-val">${laptops.length}</div><div class="metric-lbl">Laptops registradas</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-green"><i class="ti ti-circle-check"></i></div></div><div class="metric-val" style="color:#3B6D11">${disponibles}</div><div class="metric-lbl">Disponibles ahora</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-teal"><i class="ti ti-clipboard-list"></i></div></div><div class="metric-val" style="color:var(--teal-600)">${activos}</div><div class="metric-lbl">Préstamos activos</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-purple"><i class="ti ti-school"></i></div></div><div class="metric-val">${estudiantes.length}</div><div class="metric-lbl">Estudiantes</div></div>
      </div>

      <!-- Módulos -->
      <div style="font-size:10px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--hint);margin-bottom:10px">Módulos del sistema</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">
        ${[
          { mod:'sedes',       ic:'ti-building',      color:'ic-gray',   title:'Sedes',       desc:'Información de las dos sedes del sistema.', count: sedes.length + ' sedes', badge:'bdg-gray' },
          { mod:'laptops',     ic:'ti-device-laptop', color:'ic-blue',   title:'Laptops',     desc:'Inventario de equipos por sede.', count: laptops.length + ' equipos', badge:'bdg-blue' },
          { mod:'encargados',  ic:'ti-users',         color:'ic-teal',   title:'Encargados',  desc:'Personal responsable de administrar préstamos.', count: encargados.length + ' encargados', badge:'bdg-teal' },
          { mod:'ayudantes',   ic:'ti-user-cog',      color:'ic-amber',  title:'Ayudantes',   desc:'Personal por hora, exclusivo de Orellana.', count: ayudantes.length + ' ayudantes', badge:'bdg-amber' },
          { mod:'estudiantes', ic:'ti-school',        color:'ic-purple', title:'Estudiantes', desc:'Solicitantes de préstamos de la EPN.', count: estudiantes.length + ' registros', badge:'bdg-purple' },
          { mod:'prestamos',   ic:'ti-clipboard-list',color:'ic-teal',   title:'Préstamos',   desc:'Registro de préstamos de laptops.', count: activos + ' activos', badge:'bdg-teal' },
        ].map(m => `
          <div class="card" style="cursor:pointer;transition:border-color .15s" onclick="Router.navigate('${m.mod}')"
               onmouseover="this.style.borderColor='var(--border-md)'" onmouseout="this.style.borderColor='var(--border)'">
            <div class="metric-ic ${m.color}" style="width:40px;height:40px;font-size:19px;border-radius:var(--r-md);margin-bottom:10px"><i class="ti ${m.ic}"></i></div>
            <div style="font-size:14px;font-weight:500;display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              ${m.title} <i class="ti ti-arrow-right" style="font-size:14px;color:var(--hint)"></i>
            </div>
            <div style="font-size:11px;color:var(--muted);margin-bottom:8px;line-height:1.5">${m.desc}</div>
            <span class="badge ${m.badge}">${m.count}</span>
          </div>`).join('')}
      </div>`;
  },
};
