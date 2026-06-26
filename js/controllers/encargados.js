/**
 * GestorEPN — Controller de Encargados (fragmentación vertical)
 */
const EncargadosController = {
  _editing: null,
  TABS: [
    {key:'list',   label:'Encargados',      icon:'ti-list'},
    {key:'create', label:'Nuevo encargado', icon:'ti-plus'},
    {key:'edit',   label:'Editar',          icon:'ti-edit'},
    {key:'detail', label:'Detalle',         icon:'ti-eye'},
    {key:'delete', label:'Eliminar',        icon:'ti-trash'},
  ],
  NIVELES: ['Tercer nivel — Ingeniería / Licenciatura','Cuarto nivel — Maestría','Quinto nivel — Doctorado'],

  async render(tab='list') {
    LayoutController.setTopbar('Encargados','Gestión de personal · EPN');
    LayoutController.setTabs('encargados', this.TABS, tab);
    this.renderTab(tab);
  },

  async renderTab(tab) {
    document.querySelectorAll('.tabs .tab').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));
    const c = document.getElementById('page-content');
    if(tab==='list')   await this.renderList(c);
    if(tab==='create') this.renderCreate(c);
    if(tab==='edit')   await this.renderEditForm(c);
    if(tab==='detail') await this.renderDetail(c);
    if(tab==='delete') await this.renderDelete(c);
  },

  async renderList(c) {
    const [enc, sedes] = await Promise.all([EncargadoModel.getAll(), SedeModel.getAll()]);
    c.innerHTML = `
      <div class="metrics metrics-3">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-teal"><i class="ti ti-users"></i></div></div><div class="metric-val">${enc.length}</div><div class="metric-lbl">Total encargados</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-building"></i></div></div><div class="metric-val" style="color:var(--blue-600)">${enc.filter(e=>e.id_sede_encargado==='01').length}</div><div class="metric-lbl">Sede Orellana</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-amber"><i class="ti ti-building"></i></div></div><div class="metric-val" style="color:var(--amber-600)">${enc.filter(e=>e.id_sede_encargado==='02').length}</div><div class="metric-lbl">Sede El Bosque</div></div>
      </div>
      <div class="card">
        <div class="card-hdr">
          <div><div class="card-title"><i class="ti ti-users" style="color:var(--teal-600)"></i> Lista de encargados</div><div class="card-sub">${enc.length} registros encontrados</div></div>
          <div style="display:flex;gap:6px">
            <input class="search-input" style="width:200px" placeholder="Buscar…">
            <button class="btn btn-primary btn-sm" style="background:var(--teal-600)" onclick="Router.setTab('create')"><i class="ti ti-plus"></i> Nuevo encargado</button>
          </div>
        </div>
        <table class="tbl">
          <thead><tr><th>Cédula</th><th>Nombre</th><th>Correo</th><th>Nivel título</th><th>Salario</th><th>Sede</th><th>Acciones</th></tr></thead>
          <tbody>${enc.map(e=>`
            <tr>
              <td class="mono" style="font-size:11px">${e.cedula_encargado}</td>
              <td><div style="display:flex;align-items:center;gap:7px"><div class="av ${avColor(e.cedula_encargado)}" style="width:27px;height:27px;font-size:10px">${initials(e.nombre_encargado,e.apellido_encargado)}</div>${e.nombre_encargado} ${e.apellido_encargado}</div></td>
              <td class="text-blue fs-11">${e.correo_encargado}</td>
              <td>${tituloBadge(e.nivel_titulo_encargado)}</td>
              <td>$${Number(e.salario).toLocaleString()}</td>
              <td>${SedeHelper.badge(e.id_sede_encargado)}</td>
              <td><div class="btn-actions">
                <button class="btn btn-icon btn-sm" onclick="EncargadosController._editing='${e.cedula_encargado}';Router.setTab('detail')"><i class="ti ti-eye"></i></button>
                <button class="btn btn-icon btn-sm" onclick="EncargadosController._editing='${e.cedula_encargado}';Router.setTab('edit')"><i class="ti ti-edit"></i></button>
                <button class="btn btn-icon btn-sm btn-danger" onclick="EncargadosController._editing='${e.cedula_encargado}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  },

  renderCreate(c) {
    c.innerHTML = `
      <div class="card form-card">
        <div class="card-hdr"><div><div class="card-title">Nuevo encargado</div><div class="card-sub">Complete todos los campos requeridos</div></div></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Identificación</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Cédula <span class="req">*</span></label><input class="finput" id="enc-ced" placeholder="10 dígitos" maxlength="10"></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Datos personales</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nombre <span class="req">*</span></label><input class="finput" id="enc-nom" placeholder="Nombre(s)"></div>
          <div class="fgroup"><label class="flabel">Apellido <span class="req">*</span></label><input class="finput" id="enc-ape" placeholder="Apellido(s)"></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Contacto</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Correo institucional <span class="req">*</span></label><input class="finput" id="enc-cor" placeholder="@epn.edu.ec" type="email"></div>
        <div class="fgroup"><label class="flabel">Teléfono</label><input class="finput" id="enc-tel" placeholder="09XXXXXXXX"></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Perfil académico y laboral</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Nivel de título <span class="req">*</span></label>
          <select class="fselect" id="enc-niv"><option value="">— Seleccionar —</option>${this.NIVELES.map(n=>`<option>${n}</option>`).join('')}</select></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Salario mensual ($) <span class="req">*</span></label><input class="finput" id="enc-sal" type="number" placeholder="0.00"></div>
          <div class="fgroup"><label class="flabel">Sede <span class="req">*</span></label>
            <select class="fselect" id="enc-sede"><option value="">— Seleccionar —</option><option value="01">Rubén Orellana</option><option value="02">El Bosque</option></select></div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;color:var(--hint)"><span class="req">*</span> Campo requerido</span>
          <div style="display:flex;gap:8px"><button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn btn-primary" style="background:var(--teal-600)" onclick="EncargadosController.create()"><i class="ti ti-check"></i> Guardar encargado</button></div>
        </div>
      </div>`;
  },

  async create() {
    const rules=[
      {field:'enc-ced',label:'Cédula',required:true,minLen:10},
      {field:'enc-nom',label:'Nombre',required:true},
      {field:'enc-ape',label:'Apellido',required:true},
      {field:'enc-cor',label:'Correo',required:true},
      {field:'enc-niv',label:'Nivel título',required:true},
      {field:'enc-sal',label:'Salario',required:true},
      {field:'enc-sede',label:'Sede',required:true},
    ];
    if(!validateForm('page-content',rules)) return;
    try {
      await EncargadoModel.create({
        cedula_encargado: document.getElementById('enc-ced').value.trim(),
        nombre_encargado: document.getElementById('enc-nom').value.trim(),
        apellido_encargado: document.getElementById('enc-ape').value.trim(),
        correo_encargado: document.getElementById('enc-cor').value.trim(),
        telefono_encargado: document.getElementById('enc-tel').value.trim(),
        nivel_titulo_encargado: document.getElementById('enc-niv').value,
        salario: parseFloat(document.getElementById('enc-sal').value),
        id_sede_encargado: document.getElementById('enc-sede').value,
      });
      Toast.success('Encargado guardado en ambos fragmentos');
      Router.setTab('list');
    } catch(e) { Toast.error(e); }
  },

  async renderEditForm(c) {
    if(!this._editing){Router.setTab('list');return;}
    const e = await EncargadoModel.getById(this._editing);
    if(!e){Router.setTab('list');return;}
    c.innerHTML = `
      <div class="card form-card">
        <div class="card-hdr"><div style="display:flex;align-items:center;gap:10px">
          <div class="av ${avColor(e.cedula_encargado)}" style="width:36px;height:36px;font-size:13px">${initials(e.nombre_encargado,e.apellido_encargado)}</div>
          <div><div class="card-title">${e.nombre_encargado} ${e.apellido_encargado}</div><div class="card-sub">Cédula: ${e.cedula_encargado} · Editando</div></div>
        </div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nombre</label><input class="finput" id="enc-nom" value="${e.nombre_encargado}"></div>
          <div class="fgroup"><label class="flabel">Apellido</label><input class="finput" id="enc-ape" value="${e.apellido_encargado}"></div>
        </div>
        <div class="fgroup"><label class="flabel">Correo institucional</label><input class="finput" id="enc-cor" value="${e.correo_encargado}" type="email"></div>
        <div class="fgroup"><label class="flabel">Teléfono</label><input class="finput" id="enc-tel" value="${e.telefono_encargado||''}"></div>
        <div class="fgroup"><label class="flabel">Nivel de título</label>
          <select class="fselect" id="enc-niv">${this.NIVELES.map(n=>`<option ${e.nivel_titulo_encargado===n||e.nivel_titulo_encargado===n.split('—')[0].trim()?'selected':''}>${n}</option>`).join('')}</select></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Salario mensual ($)</label><input class="finput" id="enc-sal" type="number" value="${e.salario}"></div>
          <div class="fgroup"><label class="flabel">Sede</label>
            <select class="fselect" id="enc-sede"><option value="01" ${e.id_sede_encargado==='01'?'selected':''}>Rubén Orellana</option><option value="02" ${e.id_sede_encargado==='02'?'selected':''}>El Bosque</option></select></div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn btn-primary" style="background:var(--teal-600)" onclick="EncargadosController.update()"><i class="ti ti-device-floppy"></i> Guardar cambios</button>
        </div>
      </div>`;
  },

  async update() {
    try {
      await EncargadoModel.update(this._editing,{
        nombre_encargado: document.getElementById('enc-nom').value.trim(),
        apellido_encargado: document.getElementById('enc-ape').value.trim(),
        correo_encargado: document.getElementById('enc-cor').value.trim(),
        telefono_encargado: document.getElementById('enc-tel').value.trim(),
        nivel_titulo_encargado: document.getElementById('enc-niv').value,
        salario: parseFloat(document.getElementById('enc-sal').value),
        id_sede_encargado: document.getElementById('enc-sede').value,
      });
      Toast.success('Cambios actualizados en fragmentos correspondientes');
      Router.setTab('list');
    } catch(e){Toast.error(e);}
  },

  async renderDetail(c) {
    if(!this._editing){Router.setTab('list');return;}
    const e = await EncargadoModel.getById(this._editing);
    if(!e){Router.setTab('list');return;}
    c.innerHTML=`
      <div class="card" style="max-width:480px;margin:0 auto">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <div class="av ${avColor(e.cedula_encargado)}" style="width:48px;height:48px;font-size:16px">${initials(e.nombre_encargado,e.apellido_encargado)}</div>
          <div style="flex:1"><div style="font-size:16px;font-weight:500">${e.nombre_encargado} ${e.apellido_encargado}</div><div style="font-size:12px;color:var(--muted)">Encargado · ${SedeHelper.nombre(e.id_sede_encargado)}</div></div>
          <span class="badge bdg-green">Activo</span>
        </div>
        <div class="divider"></div>
        <div class="detail-row"><span class="detail-lbl">Cédula</span><span class="mono">${e.cedula_encargado}</span></div>
        <div class="detail-row"><span class="detail-lbl">Nombre completo</span><span>${e.nombre_encargado} ${e.apellido_encargado}</span></div>
        <div class="detail-row"><span class="detail-lbl">Correo institucional</span><span class="text-blue">${e.correo_encargado}</span></div>
        <div class="detail-row"><span class="detail-lbl">Teléfono</span><span>${e.telefono_encargado||'—'}</span></div>
        <div class="detail-row"><span class="detail-lbl">Nivel de título</span><span>${tituloBadge(e.nivel_titulo_encargado)}</span></div>
        <div class="detail-row"><span class="detail-lbl">Salario mensual</span><span style="font-weight:500">$${Number(e.salario).toLocaleString()}</span></div>
        <div class="detail-row"><span class="detail-lbl">Sede</span><span>${SedeHelper.badge(e.id_sede_encargado)}</span></div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm btn-primary" style="background:var(--teal-600)" onclick="EncargadosController._editing='${e.cedula_encargado}';Router.setTab('edit')"><i class="ti ti-edit"></i> Editar</button>
          <button class="btn btn-sm btn-danger" onclick="EncargadosController._editing='${e.cedula_encargado}';Router.setTab('delete')"><i class="ti ti-trash"></i> Eliminar</button>
          <button class="btn btn-sm" onclick="Router.setTab('list')"><i class="ti ti-arrow-left"></i> Volver</button>
        </div>
      </div>`;
  },

  async renderDelete(c) {
    if(!this._editing){Router.setTab('list');return;}
    const e = await EncargadoModel.getById(this._editing);
    if(!e){Router.setTab('list');return;}
    c.innerHTML=`
      <div style="min-height:360px;background:rgba(0,0,0,0.25);border-radius:var(--r-lg);display:flex;align-items:center;justify-content:center;padding:20px">
        <div class="modal">
          <div class="modal-hdr"><div style="display:flex;align-items:center;gap:10px">
            <div class="modal-icon modal-icon-red"><i class="ti ti-trash"></i></div>
            <div><div class="modal-title">Eliminar encargado</div><div style="font-size:12px;color:var(--muted)">Esta acción no se puede deshacer</div></div>
          </div></div>
          <div class="summary-box" style="margin-bottom:14px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <div class="av ${avColor(e.cedula_encargado)}" style="width:32px;height:32px;font-size:11px">${initials(e.nombre_encargado,e.apellido_encargado)}</div>
              <div><div style="font-size:13px;font-weight:500">${e.nombre_encargado} ${e.apellido_encargado}</div><div style="font-size:11px;color:var(--muted)">Cédula: ${e.cedula_encargado} · ${tituloBadge(e.nivel_titulo_encargado)}</div></div>
            </div>
          </div>
          <div class="danger-box" style="margin-bottom:16px"><i class="ti ti-alert-triangle"></i> Se eliminarán sus datos de ambos fragmentos (Orellana y El Bosque).</div>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
            <button class="btn btn-danger" onclick="EncargadosController.destroy()"><i class="ti ti-trash"></i> Sí, eliminar</button>
          </div>
        </div>
      </div>`;
  },

  async destroy() {
    try{
      await EncargadoModel.delete(this._editing);
      Toast.success('Encargado eliminado de ambos fragmentos');
      this._editing=null; Router.setTab('list');
    }catch(e){Toast.error(e);}
  },
};
