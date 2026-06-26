/**
 * GestorEPN — Controller de Sedes (módulo de solo lectura + edición limitada)
 */
const SedesController = {
  TABS: [
    { key:'list', label:'Sedes', icon:'ti-list' },
    { key:'detalle-01', label:'Orellana', icon:'ti-building' },
    { key:'detalle-02', label:'El Bosque', icon:'ti-building' },
    { key:'edit', label:'Editar sede', icon:'ti-edit' },
  ],

  async render(tab = 'list') {
    LayoutController.setTopbar('Sedes', 'Módulo administrativo · infraestructura del sistema');
    LayoutController.setTabs('sedes', this.TABS, tab);
    this.renderTab(tab);
  },

  async renderTab(tab) {
    const content = document.getElementById('page-content');
    document.querySelectorAll('.tabs .tab').forEach(el => el.classList.toggle('active', el.dataset.tab === tab));
    if (tab === 'list') await this.renderList(content);
    else if (tab === 'detalle-01') await this.renderDetalle('01', content);
    else if (tab === 'detalle-02') await this.renderDetalle('02', content);
    else if (tab === 'edit') await this.renderEdit(content);
  },

  async renderList(content) {
    const [sedes, laptops, encargados, ayudantes, prestamos] = await Promise.all([
      SedeModel.getAll(), LaptopModel.getAll(), EncargadoModel.getAll(),
      AyudanteModel.getAll(), PrestamoModel.getAll()
    ]);
    content.innerHTML = `
      <div class="banner banner-blue" style="margin-bottom:16px">
        <i class="ti ti-info-circle"></i>
        <div>Las sedes representan los <strong>nodos físicos</strong> del sistema distribuido. Su número y configuración es fija. Aquí puedes consultar su estado y estadísticas.</div>
      </div>
      <div class="metrics metrics-4">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-gray"><i class="ti ti-building"></i></div></div><div class="metric-val">2</div><div class="metric-lbl">Sedes activas</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-device-laptop"></i></div></div><div class="metric-val">${laptops.length}</div><div class="metric-lbl">Laptops en total</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-teal"><i class="ti ti-users"></i></div></div><div class="metric-val">${encargados.length}</div><div class="metric-lbl">Encargados</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-green"><i class="ti ti-copy-check"></i></div></div><div class="metric-val" style="color:#3B6D11">2/2</div><div class="metric-lbl">Réplicas en línea</div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        ${sedes.map(s => {
          const laps = laptops.filter(l => l.id_sede === s.id_sede);
          const encs = encargados.filter(e => e.id_sede_encargado === s.id_sede);
          const ayus = s.id_sede === '01' ? ayudantes : [];
          const prests = prestamos.filter(p => {
            const lap = laptops.find(l => l.id_laptop === p.id_laptop_prestamo);
            return lap && lap.id_sede === s.id_sede && p.estado_prestamo === 'Activo';
          });
          const isOre = s.id_sede === '01';
          const hdColor = isOre ? 'background:var(--blue-50);border-bottom:0.5px solid #85B7EB' : 'background:var(--amber-50);border-bottom:0.5px solid #EF9F27';
          const tabKey = `detalle-${s.id_sede}`;
          return `
          <div class="card" style="padding:0;overflow:hidden">
            <div style="${hdColor};padding:16px 18px;display:flex;align-items:center;justify-content:space-between">
              <div style="display:flex;align-items:center;gap:10px">
                <div class="metric-ic ${isOre?'ic-blue':'ic-amber'}" style="width:40px;height:40px;font-size:20px;border-radius:var(--r-md)"><i class="ti ti-building"></i></div>
                <div><div style="font-size:15px;font-weight:500">${s.nombre_sede}</div><div style="font-size:11px;color:var(--muted)">ID sede: ${s.id_sede}</div></div>
              </div>
              <span class="badge bdg-green"><i class="ti ti-circle-check" style="font-size:10px"></i> En línea</span>
            </div>
            <div style="padding:14px 18px">
              <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border);font-size:12px"><span style="color:var(--muted)"><i class="ti ti-map-pin" style="font-size:13px"></i> Ciudad</span><span>${s.ciudad}</span></div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border);font-size:12px"><span style="color:var(--muted)"><i class="ti ti-road" style="font-size:13px"></i> Dirección</span><span style="font-size:11px">${s.direccion}</span></div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border);font-size:12px"><span style="color:var(--muted)"><i class="ti ti-device-laptop" style="font-size:13px"></i> Laptops</span><span class="badge bdg-blue">${laps.length} equipos</span></div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border);font-size:12px"><span style="color:var(--muted)"><i class="ti ti-users" style="font-size:13px"></i> Encargados</span><span class="badge bdg-gray">${encs.length} personas</span></div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border);font-size:12px"><span style="color:var(--muted)"><i class="ti ti-user-cog" style="font-size:13px"></i> Ayudantes</span><span>${isOre ? `<span class="badge bdg-amber">${ayus.length} ayudantes</span>` : '<span class="badge bdg-gray">No aplica</span>'}</span></div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;font-size:12px"><span style="color:var(--muted)"><i class="ti ti-clipboard-list" style="font-size:13px"></i> Préstamos activos</span><span class="badge bdg-teal">${prests.length} activos</span></div>
              <div style="margin-top:12px">
                <button class="btn btn-sm btn-primary" onclick="Router.setTab('${tabKey}')"><i class="ti ti-eye"></i> Ver detalle</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  },

  async renderDetalle(sedeId, content) {
    const [sede, laptops, encargados, ayudantes, prestamos] = await Promise.all([
      SedeModel.getById(sedeId), LaptopModel.getAll(), EncargadoModel.getAll(),
      AyudanteModel.getAll(), PrestamoModel.getAll()
    ]);
    const laps = laptops.filter(l => l.id_sede === sedeId);
    const encs = encargados.filter(e => e.id_sede_encargado === sedeId);
    const ayus = sedeId === '01' ? ayudantes : [];
    const prests = prestamos.filter(p => {
      const lap = laptops.find(l => l.id_laptop === p.id_laptop_prestamo);
      return lap && lap.id_sede === sedeId && p.estado_prestamo === 'Activo';
    });
    const isOre = sedeId === '01';
    const heroStyle = isOre
      ? 'background:var(--blue-50);border:0.5px solid #85B7EB'
      : 'background:var(--amber-50);border:0.5px solid #EF9F27';

    content.innerHTML = `
      <div class="card" style="${heroStyle};margin-bottom:16px;padding:20px 22px;display:flex;align-items:center;gap:16px">
        <div class="metric-ic ${isOre?'ic-blue':'ic-amber'}" style="width:56px;height:56px;font-size:26px;border-radius:var(--r-md);flex-shrink:0"><i class="ti ti-building"></i></div>
        <div style="flex:1">
          <div style="font-size:18px;font-weight:500">${sede.nombre_sede}</div>
          <div style="font-size:12px;color:var(--muted);margin-top:3px"><i class="ti ti-map-pin" style="font-size:12px"></i> ${sede.direccion}, ${sede.ciudad}</div>
          <div style="display:flex;gap:8px;margin-top:8px">
            <span class="badge bdg-green"><i class="ti ti-circle-check" style="font-size:10px"></i> Nodo en línea</span>
            <span class="badge ${isOre?'bdg-blue':'bdg-amber'}">ID sede: ${sede.id_sede}</span>
            ${isOre ? '<span class="badge bdg-amber">Sede diferenciadora — tiene ayudantes</span>' : '<span class="badge bdg-gray">Sin ayudantes</span>'}
          </div>
        </div>
        <button class="btn btn-sm" onclick="Router.setTab('edit')"><i class="ti ti-edit"></i> Editar datos</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div class="card">
          <div class="card-hdr"><div class="card-title"><i class="ti ti-device-laptop" style="color:var(--blue-600)"></i> Laptops asignadas</div><span class="badge ${isOre?'bdg-blue':'bdg-amber'}">${laps.length} equipos</span></div>
          <table class="tbl"><thead><tr><th>ID</th><th>Marca</th><th>Estado</th><th>Disponibilidad</th></tr></thead>
          <tbody>${laps.map(l=>`<tr><td class="mono" style="font-size:11px">${l.id_laptop}</td><td>${l.marca} ${l.modelo}</td><td>${estadoFisicoBadge(l.estado_fisico)}</td><td>${disponibilidadBadge(l.disponibilidad)}</td></tr>`).join('')}</tbody></table>
        </div>
        <div class="card">
          <div class="card-hdr"><div class="card-title"><i class="ti ti-users" style="color:var(--blue-600)"></i> Personal</div></div>
          <div style="font-size:10px;font-weight:500;color:var(--muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.04em">Encargados</div>
          <table class="tbl" style="margin-bottom:12px"><thead><tr><th>Cédula</th><th>Nombre</th><th>Título</th></tr></thead>
          <tbody>${encs.map(e=>`<tr><td class="mono" style="font-size:10px">${e.cedula_encargado}</td><td>${e.nombre_encargado} ${e.apellido_encargado}</td><td>${tituloBadge(e.nivel_titulo_encargado)}</td></tr>`).join('')}</tbody></table>
          ${isOre ? `
            <div style="font-size:10px;font-weight:500;color:var(--muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.04em">Ayudantes <span class="badge bdg-amber" style="text-transform:none;letter-spacing:0">exclusivo Orellana</span></div>
            <table class="tbl"><thead><tr><th>Cédula</th><th>Nombre</th><th>Costo/h</th></tr></thead>
            <tbody>${ayus.map(a=>`<tr><td class="mono" style="font-size:10px">${a.cedula_ayudante}</td><td>${a.nombre_ayudante} ${a.apellido_ayudante}</td><td>$${a.costo_hora.toFixed(2)}</td></tr>`).join('')}</tbody></table>
          ` : `<div style="background:var(--gray-50);border-radius:var(--r-md);padding:10px 12px;font-size:11px;color:var(--muted)"><i class="ti ti-info-circle"></i> Esta sede no cuenta con ayudantes.</div>`}
        </div>
        <div class="card" style="grid-column:1/-1">
          <div class="card-hdr"><div class="card-title"><i class="ti ti-clipboard-list" style="color:var(--blue-600)"></i> Préstamos activos en esta sede</div><span class="badge bdg-teal">${prests.length} activos</span></div>
          ${prests.length ? `
          <table class="tbl"><thead><tr><th>Nro</th><th>Laptop</th><th>Estudiante</th><th>Encargado</th><th>Fecha</th><th>Estado</th></tr></thead>
          <tbody>${prests.map(p => {
            const lap = laptops.find(l=>l.id_laptop===p.id_laptop_prestamo);
            const enc = encargados.find(e=>e.cedula_encargado===p.cedula_encargado_prestamo);
            return `<tr><td class="mono" style="font-size:10px">${p.nro_prestamo}</td><td>${p.id_laptop_prestamo}${lap?' — '+lap.marca:''}</td><td>${p.codigo_unico_estudiante}</td><td>${enc?enc.nombre_encargado+' '+enc.apellido_encargado:p.cedula_encargado_prestamo}</td><td style="font-size:11px">${fmtDate(p.fecha_prestamo)}</td><td>${estadoPrestamoEl(p.estado_prestamo)}</td></tr>`;
          }).join('')}</tbody></table>` : `<div class="empty-state"><i class="ti ti-clipboard-off"></i><p>No hay préstamos activos en esta sede.</p></div>`}
        </div>
      </div>`;
  },

  async renderEdit(content) {
    const sedes = await SedeModel.getAll();
    content.innerHTML = `
      <div class="banner banner-blue" style="margin-bottom:16px">
        <i class="ti ti-pencil"></i>
        <div>Solo puedes modificar los <strong>datos descriptivos</strong> de cada sede. El ID es fijo y no puede cambiarse desde la aplicación.</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        ${sedes.map(s => `
        <div class="card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
            <div class="metric-ic ${s.id_sede==='01'?'ic-blue':'ic-amber'}" style="width:36px;height:36px;font-size:18px;border-radius:var(--r-md)"><i class="ti ti-building"></i></div>
            <div><div class="card-title">${s.nombre_sede}</div><div class="card-sub">ID: ${s.id_sede} · Editando datos descriptivos</div></div>
          </div>
          <div class="fgroup"><label class="flabel">ID sede (no editable)</label><input class="finput" value="${s.id_sede}" disabled></div>
          <div class="fgroup"><label class="flabel">Nombre de la sede</label><input class="finput" id="sede-nombre-${s.id_sede}" value="${s.nombre_sede}"></div>
          <div class="fgroup"><label class="flabel">Ciudad</label><input class="finput" id="sede-ciudad-${s.id_sede}" value="${s.ciudad}"></div>
          <div class="fgroup"><label class="flabel">Dirección</label><textarea class="farea" id="sede-dir-${s.id_sede}">${s.direccion}</textarea></div>
          <div class="info-note note-green"><i class="ti ti-copy-check" style="font-size:13px;flex-shrink:0"></i> Los cambios se propagarán a ambas réplicas automáticamente.</div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
            <button class="btn">Cancelar</button>
            <button class="btn btn-primary" onclick="SedesController.save('${s.id_sede}')"><i class="ti ti-device-floppy"></i> Guardar cambios</button>
          </div>
        </div>`).join('')}
      </div>`;
  },

  async save(sedeId) {
    const data = {
      nombre_sede: document.getElementById(`sede-nombre-${sedeId}`)?.value.trim(),
      ciudad:      document.getElementById(`sede-ciudad-${sedeId}`)?.value.trim(),
      direccion:   document.getElementById(`sede-dir-${sedeId}`)?.value.trim(),
    };
    try {
      await SedeModel.update(sedeId, data);
      Toast.success('Sede actualizada en ambas réplicas');
    } catch(e) { Toast.error(e); }
  },
};
