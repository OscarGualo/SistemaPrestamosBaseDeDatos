/**
 * GestorEPN — Controller de Estudiantes (replicación total)
 */
const EstudiantesController = {
  _editing:null, _page:1, _perPage:8, _filter:'', _filterCarrera:'',
  TABS:[{key:'list',label:'Estudiantes',icon:'ti-list'},{key:'create',label:'Nuevo estudiante',icon:'ti-plus'},{key:'edit',label:'Editar',icon:'ti-edit'},{key:'detail',label:'Detalle',icon:'ti-eye'},{key:'delete',label:'Eliminar',icon:'ti-trash'}],
  CARRERAS:['Sistemas Informáticos y de Computación','Ingeniería Eléctrica','Ingeniería Civil','Ingeniería Mecánica','Ingeniería Química','Ingeniería en Petroquímica'],

  async render(tab='list'){
    LayoutController.setTopbar('Estudiantes','Replicación total · disponible en ambos nodos',
      '<div class="pill pill-green"><i class="ti ti-copy-check" style="font-size:12px"></i> Replicado en ambos nodos</div>');
    LayoutController.setTabs('estudiantes',this.TABS,tab);
    this.renderTab(tab);
  },

  async renderTab(tab){
    document.querySelectorAll('.tabs .tab').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));
    const c=document.getElementById('page-content');
    if(tab==='list')   await this.renderList(c);
    if(tab==='create') this.renderCreate(c);
    if(tab==='edit')   await this.renderEditForm(c);
    if(tab==='detail') await this.renderDetail(c);
    if(tab==='delete') await this.renderDelete(c);
  },

  async renderList(c){
    const [all,prest]=await Promise.all([EstudianteModel.getAll(),PrestamoModel.getAll()]);
    let items=all.filter(e=>
      (!this._filter||`${e.nombre_estudiante} ${e.apellido_estudiante} ${e.cedula_estudiante} ${e.codigo_unico}`.toLowerCase().includes(this._filter.toLowerCase()))&&
      (!this._filterCarrera||e.carrera===this._filterCarrera)
    );
    const total=items.length;
    const paged=items.slice((this._page-1)*this._perPage,this._page*this._perPage);
    const conActivos=new Set(prest.filter(p=>p.estado_prestamo==='Activo').map(p=>p.codigo_unico_estudiante)).size;
    const carreras=new Set(all.map(e=>e.carrera)).size;
    c.innerHTML=`
      <div class="banner banner-green"><i class="ti ti-copy-check"></i>
        <div>La tabla <strong>Estudiante</strong> usa <strong>replicación total</strong>. Una copia idéntica existe en ambos nodos. Las escrituras se propagan automáticamente.</div>
      </div>
      <div class="metrics metrics-4">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-purple"><i class="ti ti-school"></i></div></div><div class="metric-val">${all.length}</div><div class="metric-lbl">Estudiantes registrados</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-teal"><i class="ti ti-clipboard-list"></i></div></div><div class="metric-val" style="color:var(--teal-600)">${conActivos}</div><div class="metric-lbl">Con préstamos activos</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-gray"><i class="ti ti-clock-off"></i></div></div><div class="metric-val" style="color:var(--gray-800)">${all.length-conActivos}</div><div class="metric-lbl">Sin préstamos activos</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-book"></i></div></div><div class="metric-val" style="color:var(--blue-600)">${carreras}</div><div class="metric-lbl">Carreras distintas</div></div>
      </div>
      <div class="card">
        <div class="card-hdr">
          <div><div class="card-title"><i class="ti ti-school" style="color:var(--purple-600)"></i> Lista de estudiantes</div><div class="card-sub">Mostrando ${Math.min((this._page-1)*this._perPage+1,total)}–${Math.min(this._page*this._perPage,total)} de ${total}</div></div>
          <div style="display:flex;gap:6px">
            <input class="search-input" style="width:200px" placeholder="Buscar…" value="${this._filter}" oninput="EstudiantesController._filter=this.value;EstudiantesController._page=1;EstudiantesController.renderList(document.getElementById('page-content'))">
            <select class="fselect" style="width:200px;height:36px" onchange="EstudiantesController._filterCarrera=this.value;EstudiantesController._page=1;EstudiantesController.renderList(document.getElementById('page-content'))">
              <option value="">Todas las carreras</option>
              ${this.CARRERAS.map(k=>`<option value="${k}" ${this._filterCarrera===k?'selected':''}>${k}</option>`).join('')}
            </select>
            <button class="btn btn-sm" style="background:var(--purple-600);color:#fff;border-color:transparent" onclick="Router.setTab('create')"><i class="ti ti-plus"></i> Nuevo estudiante</button>
          </div>
        </div>
        <table class="tbl">
          <thead><tr><th>Código único</th><th>Cédula</th><th>Nombre</th><th>Correo</th><th>Carrera</th><th>Préstamos</th><th>Acciones</th></tr></thead>
          <tbody>${paged.length?paged.map(e=>{
            const activos=prest.filter(p=>p.codigo_unico_estudiante===e.codigo_unico&&p.estado_prestamo==='Activo').length;
            return `<tr>
              <td class="mono" style="font-size:10px">${e.codigo_unico}</td>
              <td class="mono" style="font-size:10px">${e.cedula_estudiante}</td>
              <td><div style="display:flex;align-items:center;gap:7px"><div class="av ${avColor(e.codigo_unico)}" style="width:27px;height:27px;font-size:10px">${initials(e.nombre_estudiante,e.apellido_estudiante)}</div>${e.nombre_estudiante} ${e.apellido_estudiante}</div></td>
              <td class="text-blue fs-11">${e.correo_institucional}</td>
              <td><span class="carrera-chip">${e.carrera.includes('Sistemas')?'Sistemas':e.carrera.replace('Ingeniería ','')}</span></td>
              <td>${activos?`<span class="badge bdg-teal">${activos} activo${activos>1?'s':''}</span>`:'<span class="badge bdg-gray">Sin activos</span>'}</td>
              <td><div class="btn-actions">
                <button class="btn btn-icon btn-sm" onclick="EstudiantesController._editing='${e.codigo_unico}';Router.setTab('detail')"><i class="ti ti-eye"></i></button>
                <button class="btn btn-icon btn-sm" onclick="EstudiantesController._editing='${e.codigo_unico}';Router.setTab('edit')"><i class="ti ti-edit"></i></button>
                <button class="btn btn-icon btn-sm btn-danger" onclick="EstudiantesController._editing='${e.codigo_unico}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
              </div></td>
            </tr>`;
          }).join(''):`<tr><td colspan="7"><div class="empty-state"><i class="ti ti-school-off"></i><p>No se encontraron estudiantes.</p></div></td></tr>`}
          </tbody>
        </table>
        <div id="pag-est"></div>
      </div>`;
    renderPagination(document.getElementById('pag-est'),total,this._page,this._perPage,'EstudiantesController.goPage');
  },

  goPage(p){EstudiantesController._page=p;EstudiantesController.renderList(document.getElementById('page-content'));},

  renderCreate(c){
    c.innerHTML=`
      <div class="card form-card">
        <div class="card-hdr"><div><div class="card-title">Nuevo estudiante</div><div class="card-sub">El registro se replicará automáticamente en ambos nodos</div></div></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Identificación</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Código único <span class="req">*</span></label><input class="finput" id="est-cod" placeholder="EST-2024-XXX"></div>
          <div class="fgroup"><label class="flabel">Cédula <span class="req">*</span></label><input class="finput" id="est-ced" placeholder="10 dígitos" maxlength="10"></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Datos personales</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nombre <span class="req">*</span></label><input class="finput" id="est-nom"></div>
          <div class="fgroup"><label class="flabel">Apellido <span class="req">*</span></label><input class="finput" id="est-ape"></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Contacto y academia</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Correo institucional <span class="req">*</span></label><input class="finput" id="est-cor" type="email" placeholder="@epn.edu.ec"></div>
        <div class="fgroup"><label class="flabel">Carrera <span class="req">*</span></label>
          <select class="fselect" id="est-car"><option value="">— Seleccionar —</option>${this.CARRERAS.map(k=>`<option>${k}</option>`).join('')}</select></div>
        <div class="info-note note-green"><i class="ti ti-copy-check" style="font-size:13px;flex-shrink:0"></i> Al guardar, el registro se insertará en ambos nodos (replicación total).</div>
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;color:var(--hint)"><span class="req">*</span> Campo requerido</span>
          <div style="display:flex;gap:8px"><button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn btn-sm" style="background:var(--purple-600);color:#fff;border-color:transparent;padding:6px 12px" onclick="EstudiantesController.create()"><i class="ti ti-check"></i> Guardar y replicar</button></div>
        </div>
      </div>`;
  },

  async create(){
    const rules=[{field:'est-cod',label:'Código único',required:true},{field:'est-ced',label:'Cédula',required:true,minLen:10},{field:'est-nom',label:'Nombre',required:true},{field:'est-ape',label:'Apellido',required:true},{field:'est-cor',label:'Correo',required:true},{field:'est-car',label:'Carrera',required:true}];
    if(!validateForm('page-content',rules)) return;
    try{
      await EstudianteModel.create({
        codigo_unico: document.getElementById('est-cod').value.trim(),
        cedula_estudiante: document.getElementById('est-ced').value.trim(),
        nombre_estudiante: document.getElementById('est-nom').value.trim(),
        apellido_estudiante: document.getElementById('est-ape').value.trim(),
        correo_institucional: document.getElementById('est-cor').value.trim(),
        carrera: document.getElementById('est-car').value,
      });
      Toast.success('Estudiante replicado en ambos nodos');
      Router.setTab('list');
    }catch(e){Toast.error(e);}
  },

  async renderEditForm(c){
    if(!this._editing){Router.setTab('list');return;}
    const e=await EstudianteModel.getById(this._editing);
    if(!e){Router.setTab('list');return;}
    c.innerHTML=`
      <div class="card form-card">
        <div class="card-hdr"><div style="display:flex;align-items:center;gap:10px">
          <div class="av ${avColor(e.codigo_unico)}" style="width:36px;height:36px;font-size:13px">${initials(e.nombre_estudiante,e.apellido_estudiante)}</div>
          <div><div class="card-title">${e.nombre_estudiante} ${e.apellido_estudiante}</div><div class="card-sub">${e.codigo_unico} · Editando</div></div>
        </div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Código único (no editable)</label><input class="finput" value="${e.codigo_unico}" disabled></div>
          <div class="fgroup"><label class="flabel">Cédula (no editable)</label><input class="finput" value="${e.cedula_estudiante}" disabled></div>
        </div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nombre</label><input class="finput" id="est-nom" value="${e.nombre_estudiante}"></div>
          <div class="fgroup"><label class="flabel">Apellido</label><input class="finput" id="est-ape" value="${e.apellido_estudiante}"></div>
        </div>
        <div class="fgroup"><label class="flabel">Correo institucional</label><input class="finput" id="est-cor" value="${e.correo_institucional}" type="email"></div>
        <div class="fgroup"><label class="flabel">Carrera</label>
          <select class="fselect" id="est-car">${this.CARRERAS.map(k=>`<option ${e.carrera===k?'selected':''}>${k}</option>`).join('')}</select></div>
        <div class="info-note note-blue"><i class="ti ti-copy-check" style="font-size:13px;flex-shrink:0"></i> Los cambios se propagarán a ambas réplicas.</div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn" style="background:var(--purple-600);color:#fff;border-color:transparent;font-size:12px;padding:6px 12px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;gap:5px" onclick="EstudiantesController.update()"><i class="ti ti-device-floppy"></i> Guardar y replicar</button>
        </div>
      </div>`;
  },

  async update(){
    try{
      await EstudianteModel.update(this._editing,{
        nombre_estudiante: document.getElementById('est-nom').value.trim(),
        apellido_estudiante: document.getElementById('est-ape').value.trim(),
        correo_institucional: document.getElementById('est-cor').value.trim(),
        carrera: document.getElementById('est-car').value,
      });
      Toast.success('Estudiante actualizado en ambas réplicas');
      Router.setTab('list');
    }catch(e){Toast.error(e);}
  },

  async renderDetail(c){
    if(!this._editing){Router.setTab('list');return;}
    const [e,prest,laptops]=await Promise.all([EstudianteModel.getById(this._editing),PrestamoModel.getAll(),LaptopModel.getAll()]);
    if(!e){Router.setTab('list');return;}
    const historial=prest.filter(p=>p.codigo_unico_estudiante===e.codigo_unico);
    const activos=historial.filter(p=>p.estado_prestamo==='Activo').length;
    c.innerHTML=`
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div>
          <div class="card" style="margin-bottom:14px">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
              <div class="av ${avColor(e.codigo_unico)}" style="width:48px;height:48px;font-size:16px">${initials(e.nombre_estudiante,e.apellido_estudiante)}</div>
              <div style="flex:1"><div style="font-size:16px;font-weight:500">${e.nombre_estudiante} ${e.apellido_estudiante}</div><div style="font-size:12px;color:var(--muted)">Estudiante · ${e.carrera}</div></div>
              ${activos?`<span class="badge bdg-teal">${activos} activo</span>`:''}
            </div>
            <div class="divider"></div>
            <div class="detail-row"><span class="detail-lbl">Código único</span><span class="mono">${e.codigo_unico}</span></div>
            <div class="detail-row"><span class="detail-lbl">Cédula</span><span class="mono">${e.cedula_estudiante}</span></div>
            <div class="detail-row"><span class="detail-lbl">Nombre completo</span><span>${e.nombre_estudiante} ${e.apellido_estudiante}</span></div>
            <div class="detail-row"><span class="detail-lbl">Correo institucional</span><span class="text-blue">${e.correo_institucional}</span></div>
            <div class="detail-row"><span class="detail-lbl">Carrera</span><span><span class="carrera-chip">${e.carrera}</span></span></div>
            <div class="divider"></div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-sm" style="background:var(--purple-600);color:#fff;border-color:transparent" onclick="EstudiantesController._editing='${e.codigo_unico}';Router.setTab('edit')"><i class="ti ti-edit"></i> Editar</button>
              <button class="btn btn-sm btn-danger" onclick="EstudiantesController._editing='${e.codigo_unico}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
              <button class="btn btn-sm" onclick="Router.setTab('list')"><i class="ti ti-arrow-left"></i> Volver</button>
            </div>
          </div>
          <div class="card">
            <div class="card-hdr"><div class="card-title"><i class="ti ti-chart-bar" style="color:var(--purple-600)"></i> Resumen de actividad</div></div>
            <div class="detail-row"><span class="detail-lbl">Total préstamos</span><span style="font-weight:500">${historial.length}</span></div>
            <div class="detail-row"><span class="detail-lbl">Préstamos activos</span><span>${activos?`<span class="badge bdg-teal">${activos} activo</span>`:'<span class="badge bdg-gray">Ninguno</span>'}</span></div>
            <div class="detail-row"><span class="detail-lbl">Préstamos cerrados</span><span>${historial.length-activos}</span></div>
            <div class="detail-row"><span class="detail-lbl">Último préstamo</span><span style="font-size:12px;color:var(--muted)">${historial.length?fmtDate(historial[historial.length-1].fecha_prestamo):'—'}</span></div>
          </div>
        </div>
        <div class="card">
          <div class="card-hdr"><div class="card-title"><i class="ti ti-clipboard-list" style="color:var(--purple-600)"></i> Historial de préstamos</div><span class="badge bdg-purple">${historial.length} préstamo${historial.length!==1?'s':''}</span></div>
          ${historial.length?`<table class="tbl"><thead><tr><th>Nro</th><th>Laptop</th><th>Sede</th><th>Fecha</th><th>Estado</th></tr></thead>
          <tbody>${historial.map(p=>{const l=laptops.find(x=>x.id_laptop===p.id_laptop_prestamo);return`<tr><td class="mono" style="font-size:10px">${p.nro_prestamo}</td><td>${p.id_laptop_prestamo}${l?' — '+l.marca:''}</td><td>${l?SedeHelper.badge(l.id_sede):''}</td><td style="font-size:11px">${fmtDate(p.fecha_prestamo)}</td><td>${estadoPrestamoEl(p.estado_prestamo)}</td></tr>`;}).join('')}</tbody></table>`:`<div class="empty-state"><i class="ti ti-clipboard-off"></i><p>Sin préstamos registrados.</p></div>`}
        </div>
      </div>`;
  },

  async renderDelete(c){
    if(!this._editing){Router.setTab('list');return;}
    const [e,prest]=await Promise.all([EstudianteModel.getById(this._editing),PrestamoModel.getAll()]);
    if(!e){Router.setTab('list');return;}
    const activos=prest.filter(p=>p.codigo_unico_estudiante===e.codigo_unico&&p.estado_prestamo==='Activo').length;
    c.innerHTML=`
      <div style="min-height:380px;background:rgba(0,0,0,0.25);border-radius:var(--r-lg);display:flex;align-items:center;justify-content:center;padding:20px">
        <div class="modal">
          <div class="modal-hdr"><div style="display:flex;align-items:center;gap:10px">
            <div class="modal-icon modal-icon-red"><i class="ti ti-trash"></i></div>
            <div><div class="modal-title">Eliminar estudiante</div><div style="font-size:12px;color:var(--muted)">Esta acción no se puede deshacer</div></div>
          </div></div>
          <div class="summary-box" style="margin-bottom:12px">
            <div style="display:flex;align-items:center;gap:8px">
              <div class="av ${avColor(e.codigo_unico)}" style="width:32px;height:32px;font-size:11px">${initials(e.nombre_estudiante,e.apellido_estudiante)}</div>
              <div><div style="font-size:13px;font-weight:500">${e.nombre_estudiante} ${e.apellido_estudiante}</div><div style="font-size:11px;color:var(--muted)">${e.codigo_unico} · ${e.carrera}</div></div>
            </div>
          </div>
          ${activos?`<div class="danger-box" style="margin-bottom:10px"><i class="ti ti-alert-triangle"></i> <strong>No se puede eliminar:</strong> tiene ${activos} préstamo(s) activo(s). Ciérrelos primero.</div>
          <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="Router.setTab('list')">Cancelar</button><button class="btn btn-danger" disabled style="opacity:.4"><i class="ti ti-trash"></i> Eliminar</button></div>`
          :`<div class="danger-box" style="margin-bottom:14px"><i class="ti ti-alert-triangle"></i> El DELETE se propagará a ambas réplicas (Orellana y El Bosque). ¿Confirma?</div>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
            <button class="btn btn-danger" onclick="EstudiantesController.destroy()"><i class="ti ti-trash"></i> Sí, eliminar</button>
          </div>`}
        </div>
      </div>`;
  },

  async destroy(){
    try{
      await EstudianteModel.delete(this._editing);
      Toast.success('Estudiante eliminado de ambas réplicas');
      this._editing=null; Router.setTab('list');
    }catch(e){Toast.error(e);}
  },
};
