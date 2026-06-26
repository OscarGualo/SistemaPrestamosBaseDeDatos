/**
 * GestorEPN — Controller de Ayudantes (solo Nodo Orellana)
 */
const AyudantesController = {
  _editing: null,
  TABS:[{key:'list',label:'Ayudantes',icon:'ti-list'},{key:'create',label:'Nuevo ayudante',icon:'ti-plus'},{key:'edit',label:'Editar',icon:'ti-edit'},{key:'detail',label:'Detalle',icon:'ti-eye'},{key:'delete',label:'Eliminar',icon:'ti-trash'}],
  NIVELES:['Tercer nivel — Ingeniería / Licenciatura','Cuarto nivel — Maestría','Quinto nivel — Doctorado'],

  async render(tab='list'){
    LayoutController.setTopbar('Ayudantes','Exclusivo sede Rubén Orellana · personal por hora',
      '<div class="pill pill-warn"><i class="ti ti-building" style="font-size:12px"></i> Solo Nodo Orellana</div>');
    LayoutController.setTabs('ayudantes',this.TABS,tab);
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
    const [ays,encs]=await Promise.all([AyudanteModel.getAll(),EncargadoModel.getAll()]);
    const total=ays.length;
    const avg=total?ays.reduce((s,a)=>s+a.costo_hora,0)/total:0;
    const encsOre=encs.filter(e=>e.id_sede_encargado==='01');
    c.innerHTML=`
      <div class="banner banner-amber"><i class="ti ti-alert-triangle"></i>
        <div>Los ayudantes son <strong>exclusivos de la sede Rubén Orellana</strong>. Esta tabla no existe en El Bosque. Cada ayudante debe estar asociado a un encargado de Orellana.</div>
      </div>
      <div class="metrics metrics-4">
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-amber"><i class="ti ti-user-cog"></i></div></div><div class="metric-val">${total}</div><div class="metric-lbl">Ayudantes activos</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-blue"><i class="ti ti-users"></i></div></div><div class="metric-val">${new Set(ays.map(a=>a.cedula_encargado)).size}</div><div class="metric-lbl">Encargados con apoyo</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-coral"><i class="ti ti-coin"></i></div></div><div class="metric-val" style="color:var(--coral-800)">$${avg.toFixed(2)}</div><div class="metric-lbl">Costo promedio / hora</div></div>
        <div class="metric"><div class="metric-top"><div></div><div class="metric-ic ic-green"><i class="ti ti-map-pin"></i></div></div><div class="metric-val" style="font-size:14px;margin-top:14px">Orellana</div><div class="metric-lbl">Único nodo activo</div></div>
      </div>
      <div class="card">
        <div class="card-hdr">
          <div><div class="card-title"><i class="ti ti-user-cog" style="color:var(--amber-600)"></i> Lista de ayudantes</div><div class="card-sub">${total} ayudantes registrados</div></div>
          <div style="display:flex;gap:6px">
            <input class="search-input" style="width:200px" placeholder="Buscar…">
            <button class="btn btn-sm" style="background:var(--amber-600);color:#fff;border-color:transparent" onclick="Router.setTab('create')"><i class="ti ti-plus"></i> Nuevo ayudante</button>
          </div>
        </div>
        <table class="tbl">
          <thead><tr><th>Cédula</th><th>Nombre</th><th>Correo</th><th>Título</th><th>Costo/hora</th><th>Encargado asignado</th><th>Acciones</th></tr></thead>
          <tbody>${ays.map(a=>{
            const enc=encs.find(e=>e.cedula_encargado===a.cedula_encargado);
            return `<tr>
              <td class="mono" style="font-size:11px">${a.cedula_ayudante}</td>
              <td><div style="display:flex;align-items:center;gap:7px"><div class="av ${avColor(a.cedula_ayudante)}" style="width:27px;height:27px;font-size:10px">${initials(a.nombre_ayudante,a.apellido_ayudante)}</div>${a.nombre_ayudante} ${a.apellido_ayudante}</div></td>
              <td class="text-blue fs-11">${a.correo_ayudante}</td>
              <td>${tituloBadge(a.nivel_titulo_ayudante)}</td>
              <td><span class="hora-badge">$${Number(a.costo_hora).toFixed(2)} / h</span></td>
              <td>${enc?`<span class="encargado-chip"><div class="av av-blue" style="width:20px;height:20px;font-size:9px">${initials(enc.nombre_encargado,enc.apellido_encargado)}</div>${enc.nombre_encargado} ${enc.apellido_encargado}</span>`:'—'}</td>
              <td><div class="btn-actions">
                <button class="btn btn-icon btn-sm" onclick="AyudantesController._editing='${a.cedula_ayudante}';Router.setTab('detail')"><i class="ti ti-eye"></i></button>
                <button class="btn btn-icon btn-sm" onclick="AyudantesController._editing='${a.cedula_ayudante}';Router.setTab('edit')"><i class="ti ti-edit"></i></button>
                <button class="btn btn-icon btn-sm btn-danger" onclick="AyudantesController._editing='${a.cedula_ayudante}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
              </div></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>`;
  },

  async renderCreate(c){
    const encs=(await EncargadoModel.getAll()).filter(e=>e.id_sede_encargado==='01');
    c.innerHTML=`
      <div class="card form-card">
        <div class="card-hdr"><div><div class="card-title">Nuevo ayudante</div><div class="card-sub">Se registrará únicamente en el Nodo Orellana</div></div></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Identificación</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Cédula <span class="req">*</span></label><input class="finput" id="ayu-ced" placeholder="10 dígitos" maxlength="10"></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Datos personales</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nombre <span class="req">*</span></label><input class="finput" id="ayu-nom"></div>
          <div class="fgroup"><label class="flabel">Apellido <span class="req">*</span></label><input class="finput" id="ayu-ape"></div>
        </div>
        <div class="fgroup"><label class="flabel">Correo institucional <span class="req">*</span></label><input class="finput" id="ayu-cor" type="email" placeholder="@epn.edu.ec"></div>
        <div class="fgroup"><label class="flabel">Teléfono</label><input class="finput" id="ayu-tel" placeholder="09XXXXXXXX"></div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Perfil académico y laboral</div><div class="sep-line"></div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nivel de título <span class="req">*</span></label>
            <select class="fselect" id="ayu-niv"><option value="">— Seleccionar —</option>${this.NIVELES.map(n=>`<option>${n}</option>`).join('')}</select></div>
          <div class="fgroup"><label class="flabel">Costo por hora ($) <span class="req">*</span></label><input class="finput" id="ayu-cos" type="number" min="0" step="0.01" placeholder="0.00"></div>
        </div>
        <div class="sec-sep"><div class="sep-line"></div><div class="sep-lbl">Asignación</div><div class="sep-line"></div></div>
        <div class="fgroup"><label class="flabel">Encargado asignado <span class="req">*</span></label>
          <select class="fselect" id="ayu-enc"><option value="">— Seleccionar encargado —</option>
            ${encs.map(e=>`<option value="${e.cedula_encargado}">${e.cedula_encargado} — ${e.nombre_encargado} ${e.apellido_encargado}</option>`).join('')}
          </select>
          <div class="info-note note-amber"><i class="ti ti-info-circle" style="font-size:13px;flex-shrink:0"></i> Solo encargados de Orellana. Un ayudante no puede ser también encargado.</div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;color:var(--hint)"><span class="req">*</span> Campo requerido</span>
          <div style="display:flex;gap:8px"><button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn" style="background:var(--amber-600);color:#fff;border-color:transparent" onclick="AyudantesController.create()"><i class="ti ti-check"></i> Registrar ayudante</button></div>
        </div>
      </div>`;
  },

  async create(){
    const rules=[{field:'ayu-ced',label:'Cédula',required:true,minLen:10},{field:'ayu-nom',label:'Nombre',required:true},{field:'ayu-ape',label:'Apellido',required:true},{field:'ayu-cor',label:'Correo',required:true},{field:'ayu-niv',label:'Nivel título',required:true},{field:'ayu-cos',label:'Costo/hora',required:true},{field:'ayu-enc',label:'Encargado',required:true}];
    if(!validateForm('page-content',rules)) return;
    try{
      await AyudanteModel.create({
        cedula_ayudante: document.getElementById('ayu-ced').value.trim(),
        nombre_ayudante: document.getElementById('ayu-nom').value.trim(),
        apellido_ayudante: document.getElementById('ayu-ape').value.trim(),
        correo_ayudante: document.getElementById('ayu-cor').value.trim(),
        telefono_ayudante: document.getElementById('ayu-tel').value.trim(),
        nivel_titulo_ayudante: document.getElementById('ayu-niv').value,
        costo_hora: parseFloat(document.getElementById('ayu-cos').value),
        cedula_encargado: document.getElementById('ayu-enc').value,
      });
      Toast.success('Ayudante registrado en Nodo Orellana');
      Router.setTab('list');
    }catch(e){Toast.error(e);}
  },

  async renderEditForm(c){
    if(!this._editing){Router.setTab('list');return;}
    const [a,encs]=await Promise.all([AyudanteModel.getById(this._editing),EncargadoModel.getAll()]);
    if(!a){Router.setTab('list');return;}
    const encsOre=encs.filter(e=>e.id_sede_encargado==='01');
    c.innerHTML=`
      <div class="card form-card">
        <div class="card-hdr"><div style="display:flex;align-items:center;gap:10px">
          <div class="av ${avColor(a.cedula_ayudante)}" style="width:36px;height:36px;font-size:13px">${initials(a.nombre_ayudante,a.apellido_ayudante)}</div>
          <div><div class="card-title">${a.nombre_ayudante} ${a.apellido_ayudante}</div><div class="card-sub">Cédula: ${a.cedula_ayudante} · Editando</div></div>
        </div></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nombre</label><input class="finput" id="ayu-nom" value="${a.nombre_ayudante}"></div>
          <div class="fgroup"><label class="flabel">Apellido</label><input class="finput" id="ayu-ape" value="${a.apellido_ayudante}"></div>
        </div>
        <div class="fgroup"><label class="flabel">Correo</label><input class="finput" id="ayu-cor" value="${a.correo_ayudante}" type="email"></div>
        <div class="fgroup"><label class="flabel">Teléfono</label><input class="finput" id="ayu-tel" value="${a.telefono_ayudante||''}"></div>
        <div class="g2">
          <div class="fgroup"><label class="flabel">Nivel de título</label>
            <select class="fselect" id="ayu-niv">${this.NIVELES.map(n=>`<option ${a.nivel_titulo_ayudante===n?'selected':''}>${n}</option>`).join('')}</select></div>
          <div class="fgroup"><label class="flabel">Costo por hora ($)</label><input class="finput" id="ayu-cos" type="number" step="0.01" value="${a.costo_hora}"></div>
        </div>
        <div class="fgroup"><label class="flabel">Encargado asignado</label>
          <select class="fselect" id="ayu-enc">
            ${encsOre.map(e=>`<option value="${e.cedula_encargado}" ${a.cedula_encargado===e.cedula_encargado?'selected':''}>${e.nombre_encargado} ${e.apellido_encargado}</option>`).join('')}
          </select>
          <div class="info-note note-blue"><i class="ti ti-info-circle" style="font-size:13px;flex-shrink:0"></i> Solo encargados de Orellana disponibles.</div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
          <button class="btn" style="background:var(--amber-600);color:#fff;border-color:transparent" onclick="AyudantesController.update()"><i class="ti ti-device-floppy"></i> Guardar cambios</button>
        </div>
      </div>`;
  },

  async update(){
    try{
      await AyudanteModel.update(this._editing,{
        nombre_ayudante: document.getElementById('ayu-nom').value.trim(),
        apellido_ayudante: document.getElementById('ayu-ape').value.trim(),
        correo_ayudante: document.getElementById('ayu-cor').value.trim(),
        telefono_ayudante: document.getElementById('ayu-tel').value.trim(),
        nivel_titulo_ayudante: document.getElementById('ayu-niv').value,
        costo_hora: parseFloat(document.getElementById('ayu-cos').value),
        cedula_encargado: document.getElementById('ayu-enc').value,
      });
      Toast.success('Ayudante actualizado en Nodo Orellana');
      Router.setTab('list');
    }catch(e){Toast.error(e);}
  },

  async renderDetail(c){
    if(!this._editing){Router.setTab('list');return;}
    const [a,encs]=await Promise.all([AyudanteModel.getById(this._editing),EncargadoModel.getAll()]);
    if(!a){Router.setTab('list');return;}
    const enc=encs.find(e=>e.cedula_encargado===a.cedula_encargado);
    c.innerHTML=`
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div>
          <div class="card" style="margin-bottom:14px">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
              <div class="av ${avColor(a.cedula_ayudante)}" style="width:48px;height:48px;font-size:16px">${initials(a.nombre_ayudante,a.apellido_ayudante)}</div>
              <div style="flex:1"><div style="font-size:16px;font-weight:500">${a.nombre_ayudante} ${a.apellido_ayudante}</div><div style="font-size:12px;color:var(--muted)">Ayudante · Sede Rubén Orellana</div></div>
              <span class="badge bdg-amber"><i class="ti ti-building" style="font-size:10px"></i> Orellana</span>
            </div>
            <div class="divider"></div>
            <div class="detail-row"><span class="detail-lbl">Cédula</span><span class="mono">${a.cedula_ayudante}</span></div>
            <div class="detail-row"><span class="detail-lbl">Nombre completo</span><span>${a.nombre_ayudante} ${a.apellido_ayudante}</span></div>
            <div class="detail-row"><span class="detail-lbl">Correo</span><span class="text-blue">${a.correo_ayudante}</span></div>
            <div class="detail-row"><span class="detail-lbl">Teléfono</span><span>${a.telefono_ayudante||'—'}</span></div>
            <div class="detail-row"><span class="detail-lbl">Nivel de título</span><span>${tituloBadge(a.nivel_titulo_ayudante)}</span></div>
            <div class="detail-row"><span class="detail-lbl">Costo por hora</span><span style="font-weight:500;color:var(--amber-800)">$${Number(a.costo_hora).toFixed(2)} / hora</span></div>
            <div class="divider"></div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-sm" style="background:var(--amber-600);color:#fff;border-color:transparent" onclick="AyudantesController._editing='${a.cedula_ayudante}';Router.setTab('edit')"><i class="ti ti-edit"></i> Editar</button>
              <button class="btn btn-sm btn-danger" onclick="AyudantesController._editing='${a.cedula_ayudante}';Router.setTab('delete')"><i class="ti ti-trash"></i></button>
              <button class="btn btn-sm" onclick="Router.setTab('list')"><i class="ti ti-arrow-left"></i> Volver</button>
            </div>
          </div>
        </div>
        <div>
          <div class="card" style="margin-bottom:14px">
            <div class="card-hdr"><div class="card-title"><i class="ti ti-users" style="color:var(--blue-600)"></i> Encargado asignado</div></div>
            ${enc?`
            <div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--blue-50);border-radius:var(--r-md)">
              <div class="av av-blue" style="width:36px;height:36px;font-size:12px">${initials(enc.nombre_encargado,enc.apellido_encargado)}</div>
              <div><div style="font-size:13px;font-weight:500">${enc.nombre_encargado} ${enc.apellido_encargado}</div><div style="font-size:11px;color:var(--muted)">${enc.cedula_encargado} · ${enc.nivel_titulo_encargado}</div></div>
            </div>
            <div class="info-note note-amber" style="margin-top:8px"><i class="ti ti-info-circle" style="font-size:13px;flex-shrink:0"></i> ${a.nombre_ayudante} no puede ser encargado mientras sea ayudante.</div>`:'—'}
          </div>
        </div>
      </div>`;
  },

  async renderDelete(c){
    if(!this._editing){Router.setTab('list');return;}
    const [a,encs]=await Promise.all([AyudanteModel.getById(this._editing),EncargadoModel.getAll()]);
    if(!a){Router.setTab('list');return;}
    const enc=encs.find(e=>e.cedula_encargado===a.cedula_encargado);
    c.innerHTML=`
      <div style="min-height:360px;background:rgba(0,0,0,0.25);border-radius:var(--r-lg);display:flex;align-items:center;justify-content:center;padding:20px">
        <div class="modal">
          <div class="modal-hdr"><div style="display:flex;align-items:center;gap:10px">
            <div class="modal-icon modal-icon-red"><i class="ti ti-trash"></i></div>
            <div><div class="modal-title">Eliminar ayudante</div><div style="font-size:12px;color:var(--muted)">Esta acción no se puede deshacer</div></div>
          </div></div>
          <div class="summary-box" style="margin-bottom:12px">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <div class="av ${avColor(a.cedula_ayudante)}" style="width:32px;height:32px;font-size:11px">${initials(a.nombre_ayudante,a.apellido_ayudante)}</div>
              <div><div style="font-size:13px;font-weight:500">${a.nombre_ayudante} ${a.apellido_ayudante}</div><div style="font-size:11px;color:var(--muted)">${a.cedula_ayudante} · $${a.costo_hora}/h</div></div>
            </div>
            ${enc?`<div style="font-size:11px;color:var(--muted)">Encargado: ${enc.nombre_encargado} ${enc.apellido_encargado}</div>`:''}
          </div>
          <div class="danger-box" style="margin-bottom:14px"><i class="ti ti-alert-triangle"></i> El registro se eliminará del Nodo Orellana. ¿Está seguro?</div>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <button class="btn" onclick="Router.setTab('list')">Cancelar</button>
            <button class="btn btn-danger" onclick="AyudantesController.destroy()"><i class="ti ti-trash"></i> Sí, eliminar</button>
          </div>
        </div>
      </div>`;
  },

  async destroy(){
    try{
      await AyudanteModel.delete(this._editing);
      Toast.success('Ayudante eliminado del Nodo Orellana');
      this._editing=null; Router.setTab('list');
    }catch(e){Toast.error(e);}
  },
};
