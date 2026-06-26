/**
 * GestorEPN — Controller de Laptops
 */
const LaptopsController = {
  _page: 1, _perPage: 8, _filter: '', _filterSede: '', _editing: null,

  TABS: [
    { key:'list',   label:'Laptops',       icon:'ti-list' },
    { key:'create', label:'Nueva laptop',  icon:'ti-plus' },
    { key:'edit',   label:'Editar',        icon:'ti-edit' },
    { key:'detail', label:'Detalle',       icon:'ti-eye'  },
    { key:'delete', label:'Eliminar',      icon:'ti-trash'},
  ],

  async render(tab = 'list') {
    LayoutController.setTopbar('Laptops', 'Inventario de equipos · EPN');
    LayoutController.setTabs('laptops', this.TABS, tab);
    this.renderTab(tab);
  },

  async renderTab(tab) {
    document.querySelectorAll('.tabs .tab').forEach(el => el.classList.toggle('active', el.dataset.tab === tab));
    const c = document.getElementById('page-content');
    if (tab === 'list')   await this.renderList(c);
    if (tab === 'create') this.renderCreate(c);
    if (tab === 'edit')   await this.renderEditForm(c);
    if (tab === 'detail') await this.renderDetail(c);
    if (tab === 'delete') await this.renderDelete(c);
  },

  async renderList(c) {
    const all = await LaptopModel.getAll();
    let items = all.filter(l =>
      (!this._filter || `${l.marca} ${l.modelo} ${l.id_laptop}`.toLowerCase().includes(this._filter.toLowerCase())) &&
      (!this._filterSede || l.id_sede === this._filterSede)
    );
    const total = items.length;
    const paged = items.slice((this._page-1)*this._perPage, this._page*this._perPage);
    const disp  = all.filter(l=>l.disponibilidad==='Disponible').length;
    const ore   = all.filter(l=>l.id_sede==='01').length;
    const bos   = all.filter(l=>l.id_sede==='02').length;

    c.innerHTML = `
      <div class="metrics metrics-4">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-device-laptop"></i></div></div><div class="metric-val">${all.length}</div><div class="metric-lbl">Total laptops</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-green"><i class="ti ti-circle-check"></i></div></div><div class="metric-val" style="color:#3B6D11">${disp}</div><div class="metric-lbl">Disponibles</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-building"></i></div></div><div class="metric-val" style="color:var(--blue-600)">${ore}</div><div class="metric-lbl">Sede Orellana</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-amber"><i class="ti ti-building"></i></div></div><div class="metric-val" style="color:var(--amber-600)">${bos}</div><div class="metric-lbl">Sede El Bosque</div></div>
      </div>
      <div class="card">
        <div class="card-hdr">
          <div><div class="card-title"><i class="ti ti-device-laptop" style="color:var(--blue-600)"></i> Inventario de laptops</div><div class="card-sub">${total} equipos encontrados</div></div>
          <div style="display:flex;gap:6px">
            <input class="search-input" style="width:200px" placeholder="Buscar…" value="${this._filter}" oninput="LaptopsController._filter=this.value;LaptopsController._page=1;LaptopsController.renderList(document.getElementById('page-content'))">
            <select class="fselect" style="width:150px;height:36px" onchange="LaptopsController._filterSede=this.value;LaptopsController._page=1;LaptopsController.renderList(document.getElementById('page-content'))">
              <option value="">Todas las sedes</option>
              <option value="01" ${this._filterSede==='01'?'selected':''}>Orellana</option>
              <option value="02" ${this._filterSede==='02'?'selected':''}>El Bosque</option>
            </select>
            <button class="btn btn-primary btn-sm" onclick="Router.setTab('create')"><i class="ti ti-plus"></i> Nueva laptop</button>
          </div>
        </div>
        <table class="tbl">
          <thead><tr><th>ID</th><th>Marca / Modelo</th><th>Procesador</th><th>RAM</th><th>Estado físico</th><th>Disponibilidad</th><th>Sede</th><th>Acciones</th></tr></thead>
          <tbody>
            ${paged.length ? paged.map(l => `
              <tr>
                <td class="mono" style="font-size:11px">${l.id_laptop}</td>
                <td><div style="display:flex;align-items:center;gap:7px">
                  <div class="metric-ic ${l.id_sede==='01'?'ic-blue':'ic-amber'}" style="width:26px;height:26px;font-size:12px;border-radius:4px"><i class="ti ti-device-laptop"></i></div>
                  <div><div>${l.marca}</div><div style="font-size:10px;color:var(--muted)">${l.modelo}</div></div></div></td>
                <td style="font-size:11px">${l.procesador}</td>
                <td style="font-size:11px">${l.memoria_ram}</td>
                <td>${estadoFisicoBadge(l.estado_fisico)}</td>
                <td>${disponibilidadBadge(l.disponibilidad)}</td>
                <td>${SedeHelper.badge(l.id_sede)}</td>
                <td><div class="btn-actions">
                  <button class="btn btn-icon btn-sm" title="Detalle" onclick="LaptopsController._editing='${l.id_laptop}';Router.setTab('detail')"><i class="ti ti-eye"></i></button>
                  <button class="btn btn-icon btn-sm" title="Editar"  onclick="LaptopsController._editing='${l.id_laptop}';Router.setTab('edit')"><i class="ti ti-edit"></i></button>
                  <button class="btn btn-icon btn-sm btn-danger" title="Eliminar" onclick="LaptopsController._editing='${l.id_laptop}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
                </div></td>
              </tr>`).join('') : `<tr><td colspan="8"><div class="empty-state"><i class="ti ti-device-laptop-off"></i><p>No se encontraron laptops.</p></div></td></tr>`}
          </tbody>
        </table>
        <div id="pagination-lap"></div>
      </div>`;
    renderPagination(document.getElementById('pagination-lap'), total, this._page, this._perPage, 'LaptopsController.goPage');
  },

  goPage(p) { LaptopsController._page = p; LaptopsController.renderList(document.getElementById('page-content')); },

  renderCreate(c) {
    c.innerHTML = `
      <div class="card form-card">
        <div class="card-hdr"><div><div class="card-title">Nueva laptop</div><div class="card-sub">Registre un equipo en el inventario</div></div></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Ubicación</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Sede <span class="req">*</span></label>
          <select class="fselect" id="lap-sede">
            <option value="">— Seleccionar sede —</option>
            <option value="01">Rubén Orellana</option>
            <option value="02">El Bosque</option>
          </select>
          <div class="info-note note-blue"><i class="ti ti-arrow-right"></i> La laptop quedará registrada en la sede seleccionada.</div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Identificación del equipo</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Marca <span class="req">*</span></label><input class="finput" id="lap-marca" placeholder="Dell, HP, Lenovo…"></div>
          <div class="fgroup"><label class="flabel">Modelo <span class="req">*</span></label><input class="finput" id="lap-modelo" placeholder="XPS 9310…"></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Especificaciones</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Procesador <span class="req">*</span></label><input class="finput" id="lap-proc" placeholder="Intel i5, Ryzen 5…"></div>
          <div class="fgroup"><label class="flabel">Memoria RAM <span class="req">*</span></label><input class="finput" id="lap-ram" placeholder="8GB, 16GB…"></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Estado</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Estado físico <span class="req">*</span></label>
            <select class="fselect" id="lap-estado"><option value="">— Seleccionar —</option><option>Bueno</option><option>Regular</option><option>Malo</option></select></div>
          <div class="fgroup"><label class="flabel">Disponibilidad</label>
            <select class="fselect" id="lap-disp"><option>Disponible</option><option>Ocupada</option></select></div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;color:var(--hint)"><span class="req">*</span> Campo requerido</span>
          <div style="display:flex;gap:8px">
            <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
            <button class="btn btn-primary" onclick="LaptopsController.create()"><i class="ti ti-check"></i> Guardar laptop</button>
          </div>
        </div>
      </div>`;
  },

  async create() {
    const rules = [
      {field:'lap-sede',  label:'Sede',      required:true},
      {field:'lap-marca', label:'Marca',     required:true},
      {field:'lap-modelo',label:'Modelo',    required:true},
      {field:'lap-proc',  label:'Procesador',required:true},
      {field:'lap-ram',   label:'RAM',       required:true},
      {field:'lap-estado',label:'Estado',    required:true},
    ];
    if (!validateForm('page-content', rules)) return;
    try {
      await LaptopModel.create({
        marca: document.getElementById('lap-marca').value.trim(),
        modelo: document.getElementById('lap-modelo').value.trim(),
        procesador: document.getElementById('lap-proc').value.trim(),
        memoria_ram: document.getElementById('lap-ram').value.trim(),
        estado_fisico: document.getElementById('lap-estado').value,
        disponibilidad: document.getElementById('lap-disp').value,
        id_sede: document.getElementById('lap-sede').value,
      });
      Toast.success('Laptop registrada correctamente');
      Router.setTab('list');
    } catch(e) { Toast.error(e); }
  },

  async renderEditForm(c) {
    if (!this._editing) { Router.setTab('list'); return; }
    const l = await LaptopModel.getById(this._editing);
    if (!l) { Toast.error('Laptop no encontrada'); Router.setTab('list'); return; }
    c.innerHTML = `
      <div class="card form-card">
        <div class="card-hdr"><div style="display:flex;align-items:center;gap:10px">
          <div class="metric-ic ${l.id_sede==='01'?'ic-blue':'ic-amber'}" style="width:36px;height:36px;font-size:17px;border-radius:var(--r-md)"><i class="ti ti-device-laptop"></i></div>
          <div><div class="card-title">${l.marca} ${l.modelo}</div><div class="card-sub">ID: ${l.id_laptop} · Editando laptop</div></div>
        </div></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Ubicación</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Sede</label>
          <select class="fselect" id="lap-sede">
            <option value="01" ${l.id_sede==='01'?'selected':''}>Rubén Orellana</option>
            <option value="02" ${l.id_sede==='02'?'selected':''}>El Bosque</option>
          </select>
          <div class="info-note note-amber"><i class="ti ti-alert-triangle"></i> Cambiar la sede reubica la laptop al otro nodo.</div>
        </div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Marca</label><input class="finput" id="lap-marca" value="${l.marca}"></div>
          <div class="fgroup"><label class="flabel">Modelo</label><input class="finput" id="lap-modelo" value="${l.modelo}"></div>
          <div class="fgroup"><label class="flabel">Procesador</label><input class="finput" id="lap-proc" value="${l.procesador}"></div>
          <div class="fgroup"><label class="flabel">Memoria RAM</label><input class="finput" id="lap-ram" value="${l.memoria_ram}"></div>
          <div class="fgroup"><label class="flabel">Estado físico</label>
            <select class="fselect" id="lap-estado">
              ${['Bueno','Regular','Malo'].map(v=>`<option ${l.estado_fisico===v?'selected':''}>${v}</option>`).join('')}
            </select></div>
          <div class="fgroup"><label class="flabel">Disponibilidad</label>
            <select class="fselect" id="lap-disp">
              ${['Disponible','Ocupada'].map(v=>`<option ${l.disponibilidad===v?'selected':''}>${v}</option>`).join('')}
            </select></div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn btn-primary" onclick="LaptopsController.update()"><i class="ti ti-device-floppy"></i> Guardar cambios</button>
        </div>
      </div>`;
  },

  async update() {
    try {
      await LaptopModel.update(this._editing, {
        marca: document.getElementById('lap-marca').value.trim(),
        modelo: document.getElementById('lap-modelo').value.trim(),
        procesador: document.getElementById('lap-proc').value.trim(),
        memoria_ram: document.getElementById('lap-ram').value.trim(),
        estado_fisico: document.getElementById('lap-estado').value,
        disponibilidad: document.getElementById('lap-disp').value,
        id_sede: document.getElementById('lap-sede').value,
      });
      Toast.success('Laptop actualizada');
      Router.setTab('list');
    } catch(e) { Toast.error(e); }
  },

  async renderDetail(c) {
    if (!this._editing) { Router.setTab('list'); return; }
    const [l, prestamos] = await Promise.all([LaptopModel.getById(this._editing), PrestamoModel.getAll()]);
    if (!l) { Router.setTab('list'); return; }
    const historial = prestamos.filter(p => p.id_laptop_prestamo === l.id_laptop);
    c.innerHTML = `
      <div class="card" style="max-width:500px;margin:0 auto">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <div class="metric-ic ${l.id_sede==='01'?'ic-blue':'ic-amber'}" style="width:48px;height:48px;font-size:23px;border-radius:var(--r-md)"><i class="ti ti-device-laptop"></i></div>
          <div style="flex:1"><div style="font-size:16px;font-weight:500">${l.marca} ${l.modelo}</div><div style="font-size:12px;color:var(--muted)">ID: ${l.id_laptop} · ${SedeHelper.nombre(l.id_sede)}</div></div>
          ${disponibilidadBadge(l.disponibilidad)}
        </div>
        <div class="divider"></div>
        <div class="detail-row"><span class="detail-lbl">ID laptop</span><span class="mono">${l.id_laptop}</span></div>
        <div class="detail-row"><span class="detail-lbl">Marca</span><span>${l.marca}</span></div>
        <div class="detail-row"><span class="detail-lbl">Modelo</span><span>${l.modelo}</span></div>
        <div class="detail-row"><span class="detail-lbl">Procesador</span><span>${l.procesador}</span></div>
        <div class="detail-row"><span class="detail-lbl">Memoria RAM</span><span>${l.memoria_ram}</span></div>
        <div class="detail-row"><span class="detail-lbl">Estado físico</span><span>${estadoFisicoBadge(l.estado_fisico)}</span></div>
        <div class="detail-row"><span class="detail-lbl">Disponibilidad</span><span>${disponibilidadBadge(l.disponibilidad)}</span></div>
        <div class="detail-row"><span class="detail-lbl">Sede</span><span>${SedeHelper.badge(l.id_sede)}</span></div>
        <div class="detail-row"><span class="detail-lbl">Préstamos realizados</span><span style="font-weight:500">${historial.length}</span></div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm btn-primary" onclick="LaptopsController._editing='${l.id_laptop}';Router.setTab('edit')"><i class="ti ti-edit"></i> Editar</button>
          <button class="btn btn-sm btn-danger" onclick="LaptopsController._editing='${l.id_laptop}';Router.setTab('delete')"><i class="ti ti-trash"></i> Eliminar</button>
          <button class="btn btn-sm" onclick="Router.setTab('list')"><i class="ti ti-arrow-left"></i> Volver</button>
        </div>
      </div>`;
  },

  async renderDelete(c) {
    if (!this._editing) { Router.setTab('list'); return; }
    const l = await LaptopModel.getById(this._editing);
    if (!l) { Router.setTab('list'); return; }
    c.innerHTML = `
      <div style="min-height:380px;background:rgba(0,0,0,0.25);border-radius:var(--r-lg);display:flex;align-items:center;justify-content:center;padding:20px">
        <div class="modal" style="position:relative">
          <div class="modal-hdr">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="modal-icon modal-icon-red"><i class="ti ti-trash"></i></div>
              <div><div class="modal-title">Eliminar laptop</div><div style="font-size:12px;color:var(--muted)">Esta acción no se puede deshacer</div></div>
            </div>
          </div>
          <div class="summary-box" style="margin-bottom:14px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <div class="metric-ic ${l.id_sede==='01'?'ic-blue':'ic-amber'}" style="width:32px;height:32px;font-size:14px;border-radius:6px"><i class="ti ti-device-laptop"></i></div>
              <div><div style="font-size:13px;font-weight:500">${l.marca} ${l.modelo}</div><div style="font-size:11px;color:var(--muted)">${l.id_laptop} · ${l.procesador} · ${l.memoria_ram}</div></div>
            </div>
            <div style="font-size:11px;color:var(--muted)">Sede: ${SedeHelper.nombre(l.id_sede)} · Estado: ${l.estado_fisico}</div>
          </div>
          <div class="danger-box" style="margin-bottom:16px"><i class="ti ti-alert-triangle"></i> Al eliminar esta laptop se borrará del inventario. ¿Está seguro?</div>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
            <button class="btn btn-danger" onclick="LaptopsController.destroy()"><i class="ti ti-trash"></i> Sí, eliminar</button>
          </div>
        </div>
      </div>`;
  },

  async destroy() {
    try {
      await LaptopModel.delete(this._editing);
      Toast.success('Laptop eliminada correctamente');
      this._editing = null;
      Router.setTab('list');
    } catch(e) { Toast.error(e); }
  },
};
