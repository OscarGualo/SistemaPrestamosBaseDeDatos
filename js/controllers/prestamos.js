/**
 * GestorEPN — Controller de Préstamos (fragmentación horizontal derivada)
 */
const PrestamosController = {
  _editing:null, _page:1, _perPage:8, _filter:'', _filterEstado:'', _filterSede:'',
  TABS:[{key:'list',label:'Préstamos',icon:'ti-list'},{key:'create',label:'Nuevo préstamo',icon:'ti-plus'},{key:'edit',label:'Editar / Devolver',icon:'ti-edit'},{key:'detail',label:'Detalle',icon:'ti-eye'},{key:'delete',label:'Eliminar',icon:'ti-trash'}],

  async render(tab='list'){
    LayoutController.setTopbar('Préstamos','Fragmentación horizontal derivada · enrutado por sede de la laptop',
      '<div class="pill pill-teal"><i class="ti ti-git-branch" style="font-size:12px"></i> Frag. derivada</div>');
    LayoutController.setTabs('prestamos',this.TABS,tab);
    this.renderTab(tab);
  },

  async renderTab(tab){
    document.querySelectorAll('.tabs .tab').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));
    const c=document.getElementById('page-content');
    if(tab==='list')   await this.renderList(c);
    if(tab==='create') await this.renderCreate(c);
    if(tab==='edit')   await this.renderEditForm(c);
    if(tab==='detail') await this.renderDetail(c);
    if(tab==='delete') await this.renderDelete(c);
  },

  async renderList(c){
    const [all,laptops,encs]=await Promise.all([PrestamoModel.getAll(),LaptopModel.getAll(),EncargadoModel.getAll()]);
    let items=all.filter(p=>{
      const l=laptops.find(x=>x.id_laptop===p.id_laptop_prestamo);
      return(!this._filterEstado||p.estado_prestamo===this._filterEstado)&&
             (!this._filterSede||l?.id_sede===this._filterSede);
    });
    const total=items.length;
    const paged=items.slice((this._page-1)*this._perPage,this._page*this._perPage);
    const activos=all.filter(p=>p.estado_prestamo==='Activo').length;
    const cerrados=all.length-activos;
    const ore=all.filter(p=>laptops.find(l=>l.id_laptop===p.id_laptop_prestamo&&l.id_sede==='01')&&p.estado_prestamo==='Activo').length;
    const bos=activos-ore;
    c.innerHTML=`
      <div class="metrics metrics-4">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-teal"><i class="ti ti-clipboard-list"></i></div></div><div class="metric-val">${activos}</div><div class="metric-lbl">Préstamos activos</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-gray"><i class="ti ti-clipboard-check"></i></div></div><div class="metric-val" style="color:var(--gray-800)">${cerrados}</div><div class="metric-lbl">Préstamos cerrados</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-building"></i></div></div><div class="metric-val" style="color:var(--blue-600)">${ore}</div><div class="metric-lbl">Activos en Orellana</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-amber"><i class="ti ti-building"></i></div></div><div class="metric-val" style="color:var(--amber-600)">${bos}</div><div class="metric-lbl">Activos en El Bosque</div></div>
      </div>
      <div class="card">
        <div class="card-hdr">
          <div><div class="card-title"><i class="ti ti-clipboard-list" style="color:var(--teal-600)"></i> Todos los préstamos</div><div class="card-sub">${total} registros</div></div>
          <div style="display:flex;gap:6px">
            <select class="fselect" style="width:130px;height:36px" onchange="PrestamosController._filterEstado=this.value;PrestamosController._page=1;PrestamosController.renderList(document.getElementById('page-content'))">
              <option value="">Todos los estados</option>
              <option value="Activo" ${this._filterEstado==='Activo'?'selected':''}>Activo</option>
              <option value="Inactivo" ${this._filterEstado==='Inactivo'?'selected':''}>Inactivo</option>
            </select>
            <select class="fselect" style="width:150px;height:36px" onchange="PrestamosController._filterSede=this.value;PrestamosController._page=1;PrestamosController.renderList(document.getElementById('page-content'))">
              <option value="">Todas las sedes</option>
              <option value="01" ${this._filterSede==='01'?'selected':''}>Orellana</option>
              <option value="02" ${this._filterSede==='02'?'selected':''}>El Bosque</option>
            </select>
            <button class="btn btn-sm btn-mod-teal" onclick="Router.setTab('create')"><i class="ti ti-plus"></i> Nuevo préstamo</button>
          </div>
        </div>
        <table class="tbl">
          <thead><tr><th>Nro</th><th>Laptop</th><th>Estudiante</th><th>Encargado</th><th>F. préstamo</th><th>F. devolución</th><th>Estado</th><th>Sede</th><th>Acciones</th></tr></thead>
          <tbody>${paged.map(p=>{
            const l=laptops.find(x=>x.id_laptop===p.id_laptop_prestamo);
            const e=encs.find(x=>x.cedula_encargado===p.cedula_encargado_prestamo);
            const isOre=l?.id_sede==='01';
            const rowOp=p.estado_prestamo==='Inactivo'?'opacity:.7':'';
            return`<tr style="${rowOp}">
              <td class="mono" style="font-size:10px">${p.nro_prestamo}</td>
              <td><div style="display:flex;align-items:center;gap:5px"><div class="metric-ic ${isOre?'ic-blue':'ic-amber'}" style="width:22px;height:22px;font-size:11px;border-radius:4px"><i class="ti ti-device-laptop"></i></div><span style="font-size:11px">${p.id_laptop_prestamo}</span></div></td>
              <td style="font-size:11px">${p.codigo_unico_estudiante}</td>
              <td style="font-size:11px">${e?e.nombre_encargado+' '+e.apellido_encargado:p.cedula_encargado_prestamo}</td>
              <td style="font-size:11px">${fmtDate(p.fecha_prestamo)}</td>
              <td style="font-size:11px;color:var(--muted)">${fmtDate(p.fecha_devolucion)}</td>
              <td>${estadoPrestamoEl(p.estado_prestamo)}</td>
              <td>${l?SedeHelper.badge(l.id_sede):''}</td>
              <td><div class="btn-actions">
                <button class="btn btn-icon btn-sm" onclick="PrestamosController._editing='${p.nro_prestamo}';Router.setTab('detail')"><i class="ti ti-eye"></i></button>
                <button class="btn btn-icon btn-sm" onclick="PrestamosController._editing='${p.nro_prestamo}';Router.setTab('edit')"><i class="ti ti-edit"></i></button>
                <button class="btn btn-icon btn-sm btn-danger" onclick="PrestamosController._editing='${p.nro_prestamo}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
              </div></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
        <div id="pag-pre"></div>
      </div>`;
    renderPagination(document.getElementById('pag-pre'),total,this._page,this._perPage,'PrestamosController.goPage');
  },

  goPage(p){PrestamosController._page=p;PrestamosController.renderList(document.getElementById('page-content'));},

  async renderCreate(c){
    const [laptops,estudiantes,encs]=await Promise.all([LaptopModel.getAll(),EstudianteModel.getAll(),EncargadoModel.getAll()]);
    const disponibles=laptops.filter(l=>l.disponibilidad==='Disponible');
    c.innerHTML=`
      <div class="card form-card">
        <div class="card-hdr"><div><div class="card-title">Nuevo préstamo</div><div class="card-sub">El nodo destino se determina automáticamente según la laptop seleccionada</div></div></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Laptop a prestar</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Laptop disponible <span class="req">*</span></label>
          <select class="fselect" id="pre-lap" onchange="PrestamosController.onLapChange()">
            <option value="">— Seleccionar laptop —</option>
            ${disponibles.map(l=>`<option value="${l.id_laptop}">${l.id_laptop} — ${l.marca} ${l.modelo} · Sede ${l.id_sede==='01'?'Orellana':'El Bosque'}</option>`).join('')}
          </select>
          <div class="info-note note-teal"><i class="ti ti-git-branch" style="font-size:13px;flex-shrink:0"></i> Al seleccionar la laptop el sistema determina automáticamente el nodo (fragmentación derivada).</div>
        </div>
        <div id="nodo-resuelto" style="display:none;padding:8px 12px;background:var(--teal-50);border:0.5px solid #5CC4A8;border-radius:var(--r-md);font-size:11px;color:var(--teal-800);margin-bottom:12px">
          <i class="ti ti-server" style="font-size:13px"></i> <strong>Nodo destino resuelto:</strong> <span id="nodo-texto"></span>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Participantes</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Estudiante solicitante <span class="req">*</span></label>
            <select class="fselect" id="pre-est">
              <option value="">— Buscar estudiante —</option>
              ${estudiantes.map(e=>`<option value="${e.codigo_unico}">${e.codigo_unico} — ${e.nombre_estudiante} ${e.apellido_estudiante}</option>`).join('')}
            </select></div>
          <div class="fgroup"><label class="flabel">Encargado responsable <span class="req">*</span></label>
            <select class="fselect" id="pre-enc">
              <option value="">— Seleccionar encargado —</option>
              ${encs.map(e=>`<option value="${e.cedula_encargado}">${e.nombre_encargado} ${e.apellido_encargado} · ${SedeHelper.nombre(e.id_sede_encargado)}</option>`).join('')}
            </select></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Fechas</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Fecha de préstamo <span class="req">*</span></label><input class="finput" id="pre-fec" type="date" value="${new Date().toISOString().split('T')[0]}"></div>
          <div class="fgroup"><label class="flabel">Fecha de devolución estimada</label><input class="finput" id="pre-fdev" type="date"></div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;color:var(--hint)"><span class="req">*</span> Campo requerido</span>
          <div style="display:flex;gap:8px"><button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn btn-mod-teal" onclick="PrestamosController.create()"><i class="ti ti-check"></i> Registrar préstamo</button></div>
        </div>
      </div>`;
  },

  async onLapChange(){
    const id=document.getElementById('pre-lap')?.value;
    const box=document.getElementById('nodo-resuelto');
    const txt=document.getElementById('nodo-texto');
    if(!id){box.style.display='none';return;}
    const l=await LaptopModel.getById(id);
    if(l){
      txt.innerHTML=`${id} pertenece a Sede ${l.id_sede==='01'?'Orellana':'El Bosque'} → <strong>Nodo ${l.id_sede==='01'?'Orellana':'El Bosque'}</strong>`;
      box.style.display='block';
    }
  },

  async create(){
    const rules=[{field:'pre-lap',label:'Laptop',required:true},{field:'pre-est',label:'Estudiante',required:true},{field:'pre-enc',label:'Encargado',required:true},{field:'pre-fec',label:'Fecha préstamo',required:true}];
    if(!validateForm('page-content',rules)) return;
    try{
      await PrestamoModel.create({
        id_laptop_prestamo: document.getElementById('pre-lap').value,
        codigo_unico_estudiante: document.getElementById('pre-est').value,
        cedula_encargado_prestamo: document.getElementById('pre-enc').value,
        fecha_prestamo: document.getElementById('pre-fec').value,
        fecha_devolucion: document.getElementById('pre-fdev').value||null,
      });
      Toast.success('Préstamo registrado correctamente');
      Router.setTab('list');
    }catch(e){Toast.error(e);}
  },

  async renderEditForm(c){
    if(!this._editing){Router.setTab('list');return;}
    const [p,laptops,encs]=await Promise.all([PrestamoModel.getById(this._editing),LaptopModel.getAll(),EncargadoModel.getAll()]);
    if(!p){Router.setTab('list');return;}
    const l=laptops.find(x=>x.id_laptop===p.id_laptop_prestamo);
    c.innerHTML=`
      <div class="card form-card">
        <div class="card-hdr"><div style="display:flex;align-items:center;gap:10px">
          <div class="metric-ic ic-teal" style="width:36px;height:36px;font-size:17px;border-radius:var(--r-md)"><i class="ti ti-clipboard-list"></i></div>
          <div><div class="card-title">Préstamo ${p.nro_prestamo}</div><div class="card-sub">${p.id_laptop_prestamo} → ${p.codigo_unico_estudiante} · ${l?'Nodo '+SedeHelper.nombre(l.id_sede):''}</div></div>
        </div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Laptop (no editable)</label><input class="finput" value="${p.id_laptop_prestamo}${l?' — '+l.marca+' '+l.modelo:''}" disabled></div>
          <div class="fgroup"><label class="flabel">Estudiante (no editable)</label><input class="finput" value="${p.codigo_unico_estudiante}" disabled></div>
        </div>
        <div class="fgroup"><label class="flabel">Encargado responsable</label>
          <select class="fselect" id="pre-enc">
            ${encs.map(e=>`<option value="${e.cedula_encargado}" ${p.cedula_encargado_prestamo===e.cedula_encargado?'selected':''}>${e.nombre_encargado} ${e.apellido_encargado} · ${SedeHelper.nombre(e.id_sede_encargado)}</option>`).join('')}
          </select></div>
        <div class="g3">
          <div class="fgroup"><label class="flabel">Fecha préstamo</label><input class="finput" value="${p.fecha_prestamo}" type="date" disabled></div>
          <div class="fgroup"><label class="flabel">Fecha devolución</label><input class="finput" id="pre-fdev" type="date" value="${p.fecha_devolucion||''}"></div>
          <div class="fgroup"><label class="flabel">Estado</label>
            <select class="fselect" id="pre-est"><option value="Activo" ${p.estado_prestamo==='Activo'?'selected':''}>Activo</option><option value="Inactivo" ${p.estado_prestamo==='Inactivo'?'selected':''}>Inactivo</option></select></div>
        </div>
        <div class="info-note note-green"><i class="ti ti-rotate-clockwise" style="font-size:13px;flex-shrink:0"></i> Para registrar una devolución: ingresa la fecha de devolución y cambia el estado a <strong>Inactivo</strong>. Esto liberará la laptop automáticamente.</div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn btn-success" onclick="PrestamosController.devolver()"><i class="ti ti-rotate-clockwise"></i> Registrar devolución</button>
          <button class="btn btn-mod-teal" onclick="PrestamosController.update()"><i class="ti ti-device-floppy"></i> Guardar cambios</button>
        </div>
      </div>`;
  },

  async devolver(){
    const hoy=new Date().toISOString().split('T')[0];
    document.getElementById('pre-fdev').value=hoy;
    document.getElementById('pre-est').value='Inactivo';
    await this.update();
  },

  async update(){
    try{
      await PrestamoModel.update(this._editing,{
        cedula_encargado_prestamo: document.getElementById('pre-enc').value,
        fecha_devolucion: document.getElementById('pre-fdev').value||null,
        estado_prestamo: document.getElementById('pre-est').value,
      });
      Toast.success('Préstamo actualizado correctamente');
      Router.setTab('list');
    }catch(e){Toast.error(e);}
  },

  async renderDetail(c){
    if(!this._editing){Router.setTab('list');return;}
    const [p,laptops,estudiantes,encs]=await Promise.all([PrestamoModel.getById(this._editing),LaptopModel.getAll(),EstudianteModel.getAll(),EncargadoModel.getAll()]);
    if(!p){Router.setTab('list');return;}
    const l=laptops.find(x=>x.id_laptop===p.id_laptop_prestamo);
    const est=estudiantes.find(x=>x.codigo_unico===p.codigo_unico_estudiante);
    const enc=encs.find(x=>x.cedula_encargado===p.cedula_encargado_prestamo);
    c.innerHTML=`
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div>
          <div class="card" style="margin-bottom:14px">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
              <div class="metric-ic ic-teal" style="width:44px;height:44px;font-size:20px;border-radius:var(--r-md)"><i class="ti ti-clipboard-list"></i></div>
              <div style="flex:1"><div style="font-size:15px;font-weight:500">Préstamo ${p.nro_prestamo}</div><div style="font-size:11px;color:var(--muted)">Nodo ${l?SedeHelper.nombre(l.id_sede):''}</div></div>
              ${estadoPrestamoEl(p.estado_prestamo)}
            </div>
            <div class="divider"></div>
            <div class="detail-row"><span class="detail-lbl">Número de préstamo</span><span class="mono">${p.nro_prestamo}</span></div>
            <div class="detail-row"><span class="detail-lbl">Fecha de préstamo</span><span>${fmtDate(p.fecha_prestamo)}</span></div>
            <div class="detail-row"><span class="detail-lbl">Fecha de devolución</span><span ${!p.fecha_devolucion?'style="color:var(--muted)"':''}>${fmtDate(p.fecha_devolucion)}</span></div>
            <div class="detail-row"><span class="detail-lbl">Estado</span><span>${estadoPrestamoEl(p.estado_prestamo)}</span></div>
            <div class="detail-row"><span class="detail-lbl">Sede / Nodo</span><span>${l?SedeHelper.badge(l.id_sede):''}</span></div>
            <div class="divider"></div>
            <div style="display:flex;gap:8px">
              ${p.estado_prestamo==='Activo'?`<button class="btn btn-sm btn-success" onclick="PrestamosController._editing='${p.nro_prestamo}';Router.setTab('edit')"><i class="ti ti-rotate-clockwise"></i> Devolver</button>`:''}
              <button class="btn btn-sm btn-mod-teal" onclick="PrestamosController._editing='${p.nro_prestamo}';Router.setTab('edit')"><i class="ti ti-edit"></i> Editar</button>
              <button class="btn btn-sm" onclick="Router.setTab('list')"><i class="ti ti-arrow-left"></i> Volver</button>
            </div>
          </div>
        </div>
        <div>
          <div class="card" style="margin-bottom:12px">
            <div class="card-hdr"><div class="card-title"><i class="ti ti-device-laptop" style="color:var(--blue-600)"></i> Laptop prestada</div></div>
            ${l?`<div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--blue-50);border-radius:var(--r-md)">
              <div class="metric-ic ic-blue" style="width:36px;height:36px;font-size:18px;border-radius:6px"><i class="ti ti-device-laptop"></i></div>
              <div><div style="font-size:13px;font-weight:500">${l.marca} ${l.modelo}</div><div style="font-size:11px;color:var(--muted)">${l.id_laptop} · ${l.procesador} · ${l.memoria_ram}</div></div>
              ${disponibilidadBadge(l.disponibilidad)}
            </div>`:'—'}
          </div>
          <div class="card" style="margin-bottom:12px">
            <div class="card-hdr"><div class="card-title"><i class="ti ti-school" style="color:var(--purple-600)"></i> Estudiante</div></div>
            ${est?`<div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--purple-50);border-radius:var(--r-md)">
              <div class="av av-purple" style="width:36px;height:36px;font-size:13px">${initials(est.nombre_estudiante,est.apellido_estudiante)}</div>
              <div><div style="font-size:13px;font-weight:500">${est.nombre_estudiante} ${est.apellido_estudiante}</div><div style="font-size:11px;color:var(--muted)">${est.codigo_unico} · ${est.carrera}</div></div>
            </div>`:'—'}
          </div>
          <div class="card">
            <div class="card-hdr"><div class="card-title"><i class="ti ti-users" style="color:var(--teal-600)"></i> Encargado responsable</div></div>
            ${enc?`<div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--teal-50);border-radius:var(--r-md)">
              <div class="av av-teal" style="width:36px;height:36px;font-size:13px">${initials(enc.nombre_encargado,enc.apellido_encargado)}</div>
              <div><div style="font-size:13px;font-weight:500">${enc.nombre_encargado} ${enc.apellido_encargado}</div><div style="font-size:11px;color:var(--muted)">${enc.cedula_encargado} · ${SedeHelper.nombre(enc.id_sede_encargado)}</div></div>
            </div>`:'—'}
          </div>
        </div>
      </div>`;
  },

  async renderDelete(c){
    if(!this._editing){Router.setTab('list');return;}
    const [p,laptops]=await Promise.all([PrestamoModel.getById(this._editing),LaptopModel.getAll()]);
    if(!p){Router.setTab('list');return;}
    const l=laptops.find(x=>x.id_laptop===p.id_laptop_prestamo);
    const isActive=p.estado_prestamo==='Activo';
    c.innerHTML=`
      <div style="min-height:380px;background:rgba(0,0,0,0.25);border-radius:var(--r-lg);display:flex;align-items:center;justify-content:center;padding:20px">
        <div class="modal">
          <div class="modal-hdr"><div style="display:flex;align-items:center;gap:10px">
            <div class="modal-icon modal-icon-red"><i class="ti ti-trash"></i></div>
            <div><div class="modal-title">Eliminar préstamo</div><div style="font-size:12px;color:var(--muted)">Esta acción no se puede deshacer</div></div>
          </div></div>
          <div class="summary-box" style="margin-bottom:12px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <div class="metric-ic ic-teal" style="width:32px;height:32px;font-size:14px;border-radius:6px"><i class="ti ti-clipboard-list"></i></div>
              <div><div style="font-size:13px;font-weight:500">Préstamo ${p.nro_prestamo}</div><div style="font-size:11px;color:var(--muted)">${p.id_laptop_prestamo} → ${p.codigo_unico_estudiante}</div></div>
              ${estadoPrestamoEl(p.estado_prestamo)}
            </div>
          </div>
          ${isActive
            ?`<div class="danger-box" style="margin-bottom:12px"><i class="ti ti-alert-triangle"></i> <strong>No se puede eliminar:</strong> el préstamo está activo. Regístrelo como devuelto primero.</div>
              <div style="background:var(--blue-50);border:0.5px solid #85B7EB;border-radius:6px;padding:8px 12px;font-size:11px;color:var(--blue-800);margin-bottom:14px"><i class="ti ti-info-circle"></i> Una vez inactivo, el DELETE se ejecutará en el <strong>Nodo ${l?SedeHelper.nombre(l.id_sede):''}</strong>.</div>
              <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="Router.setTab('list')">Cancelar</button><button class="btn btn-danger" disabled style="opacity:.4"><i class="ti ti-trash"></i> Eliminar</button></div>`
            :`<div class="danger-box" style="margin-bottom:14px"><i class="ti ti-alert-triangle"></i> El registro se borrará del Nodo ${l?SedeHelper.nombre(l.id_sede):''}. ¿Confirma?</div>
              <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="Router.setTab('list')">Cancelar</button><button class="btn btn-danger" onclick="PrestamosController.destroy()"><i class="ti ti-trash"></i> Sí, eliminar</button></div>`}
        </div>
      </div>`;
  },

  async destroy(){
    try{
      await PrestamoModel.delete(this._editing);
      Toast.success('Préstamo eliminado del nodo correspondiente');
      this._editing=null; Router.setTab('list');
    }catch(e){Toast.error(e);}
  },
};
