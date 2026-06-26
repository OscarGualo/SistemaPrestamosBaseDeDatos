/**
 * GestorEPN — Capa de datos (Model)
 * Base de datos en memoria. Lista para reemplazarse con llamadas a API REST.
 * Cada función retorna una Promise para simular asincronía real.
 */

const DB = {

  /* ── Sedes ── */
  sedes: [
    { id_sede: '01', nombre_sede: 'Rubén Orellana', ciudad: 'Quito', direccion: 'Av. Ladrón de Guevara E11-253' },
    { id_sede: '02', nombre_sede: 'El Bosque',      ciudad: 'Quito', direccion: 'Av. Occidental y Av. Mariana de Jesús' },
  ],

  /* ── Laptops ── */
  laptops: [
    { id_laptop: 'LP-001', marca: 'Dell', modelo: 'XPS 9310', procesador: 'Intel i7', memoria_ram: '16GB', estado_fisico: 'Bueno', disponibilidad: 'Ocupada',    id_sede: '01' },
    { id_laptop: 'LP-002', marca: 'HP',   modelo: 'Pavilion 15', procesador: 'Intel i5', memoria_ram: '8GB', estado_fisico: 'Regular', disponibilidad: 'Ocupada', id_sede: '01' },
    { id_laptop: 'LP-005', marca: 'Acer', modelo: 'Aspire 5', procesador: 'Ryzen 5', memoria_ram: '12GB', estado_fisico: 'Bueno', disponibilidad: 'Disponible', id_sede: '01' },
    { id_laptop: 'LP-003', marca: 'Lenovo', modelo: 'ThinkPad E14', procesador: 'Intel i7', memoria_ram: '16GB', estado_fisico: 'Bueno', disponibilidad: 'Ocupada', id_sede: '02' },
    { id_laptop: 'LP-004', marca: 'Asus', modelo: 'VivoBook 14', procesador: 'Ryzen 3', memoria_ram: '8GB', estado_fisico: 'Malo', disponibilidad: 'Ocupada', id_sede: '02' },
  ],

  /* ── Encargados ── */
  encargados: [
    { cedula_encargado: '1712345678', nombre_encargado: 'Ana', apellido_encargado: 'Torres', correo_encargado: 'a.torres@epn.edu.ec', telefono_encargado: '0991234567', nivel_titulo_encargado: 'Maestría', salario: 1800, id_sede_encargado: '01' },
    { cedula_encargado: '1798765432', nombre_encargado: 'Luis', apellido_encargado: 'Méndez', correo_encargado: 'l.mendez@epn.edu.ec', telefono_encargado: '0987654321', nivel_titulo_encargado: 'Doctorado', salario: 2400, id_sede_encargado: '02' },
    { cedula_encargado: '1756234890', nombre_encargado: 'María', apellido_encargado: 'Salazar', correo_encargado: 'm.salazar@epn.edu.ec', telefono_encargado: '0976543210', nivel_titulo_encargado: 'Ingeniería', salario: 1500, id_sede_encargado: '01' },
  ],

  /* ── Ayudantes ── */
  ayudantes: [
    { cedula_ayudante: '1734567890', nombre_ayudante: 'Pedro', apellido_ayudante: 'Lema', correo_ayudante: 'p.lema@epn.edu.ec', telefono_ayudante: '0987654321', nivel_titulo_ayudante: 'Ingeniería', costo_hora: 8.50, cedula_encargado: '1712345678' },
    { cedula_ayudante: '1767890123', nombre_ayudante: 'Gabriela', apellido_ayudante: 'Vega', correo_ayudante: 'g.vega@epn.edu.ec', telefono_ayudante: '0976543219', nivel_titulo_ayudante: 'Maestría', costo_hora: 7.00, cedula_encargado: '1756234890' },
  ],

  /* ── Estudiantes ── */
  estudiantes: [
    { codigo_unico: 'EST-2024-001', cedula_estudiante: '1712300001', nombre_estudiante: 'Juan', apellido_estudiante: 'Pérez', correo_institucional: 'j.perez@epn.edu.ec', carrera: 'Sistemas Informáticos y de Computación' },
    { codigo_unico: 'EST-2024-002', cedula_estudiante: '1756300002', nombre_estudiante: 'Sofía', apellido_estudiante: 'Ríos', correo_institucional: 's.rios@epn.edu.ec', carrera: 'Ingeniería Eléctrica' },
    { codigo_unico: 'EST-2024-003', cedula_estudiante: '1798300003', nombre_estudiante: 'Carlos', apellido_estudiante: 'Mora', correo_institucional: 'c.mora@epn.edu.ec', carrera: 'Ingeniería Civil' },
    { codigo_unico: 'EST-2024-045', cedula_estudiante: '1734300045', nombre_estudiante: 'María', apellido_estudiante: 'Vera', correo_institucional: 'm.vera@epn.edu.ec', carrera: 'Ingeniería Mecánica' },
    { codigo_unico: 'EST-2024-102', cedula_estudiante: '1767300102', nombre_estudiante: 'Andrés', apellido_estudiante: 'Luna', correo_institucional: 'a.luna@epn.edu.ec', carrera: 'Sistemas Informáticos y de Computación' },
  ],

  /* ── Préstamos ── */
  prestamos: [
    { id_laptop_prestamo: 'LP-001', nro_prestamo: 'PR-001', fecha_prestamo: '2026-06-10', fecha_devolucion: null, estado_prestamo: 'Activo', codigo_unico_estudiante: 'EST-2024-001', cedula_encargado_prestamo: '1712345678' },
    { id_laptop_prestamo: 'LP-002', nro_prestamo: 'PR-002', fecha_prestamo: '2026-06-20', fecha_devolucion: null, estado_prestamo: 'Activo', codigo_unico_estudiante: 'EST-2024-002', cedula_encargado_prestamo: '1756234890' },
    { id_laptop_prestamo: 'LP-003', nro_prestamo: 'PR-003', fecha_prestamo: '2026-06-22', fecha_devolucion: null, estado_prestamo: 'Activo', codigo_unico_estudiante: 'EST-2024-003', cedula_encargado_prestamo: '1798765432' },
    { id_laptop_prestamo: 'LP-001', nro_prestamo: 'PR-004', fecha_prestamo: '2026-04-15', fecha_devolucion: '2026-04-22', estado_prestamo: 'Inactivo', codigo_unico_estudiante: 'EST-2024-001', cedula_encargado_prestamo: '1712345678' },
  ],

  /* ── Helpers internos ── */
  _nextId(prefix, arr, field) {
    const nums = arr.map(r => parseInt(r[field].replace(prefix + '-','')) || 0);
    return prefix + '-' + String(Math.max(0,...nums) + 1).padStart(3,'0');
  },
};

/* ═══════════════════════════════════════════════════════
   API de acceso — retornan Promise para preparar conexión
   ═══════════════════════════════════════════════════════ */

const SedeModel = {
  getAll:   ()   => Promise.resolve([...DB.sedes]),
  getById:  (id) => Promise.resolve(DB.sedes.find(s => s.id_sede === id) || null),
  update:   (id, data) => {
    const i = DB.sedes.findIndex(s => s.id_sede === id);
    if (i === -1) return Promise.reject('Sede no encontrada');
    DB.sedes[i] = { ...DB.sedes[i], ...data };
    return Promise.resolve(DB.sedes[i]);
  },
};

const LaptopModel = {
  getAll:   ()   => Promise.resolve([...DB.laptops]),
  getById:  (id) => Promise.resolve(DB.laptops.find(l => l.id_laptop === id) || null),
  create:   (data) => {
    const next = DB._nextId('LP', DB.laptops, 'id_laptop');
    const laptop = { id_laptop: next, ...data };
    DB.laptops.push(laptop);
    return Promise.resolve(laptop);
  },
  update:   (id, data) => {
    const i = DB.laptops.findIndex(l => l.id_laptop === id);
    if (i === -1) return Promise.reject('Laptop no encontrada');
    DB.laptops[i] = { ...DB.laptops[i], ...data };
    return Promise.resolve(DB.laptops[i]);
  },
  delete:   (id) => {
    const i = DB.laptops.findIndex(l => l.id_laptop === id);
    if (i === -1) return Promise.reject('Laptop no encontrada');
    DB.laptops.splice(i, 1);
    return Promise.resolve(true);
  },
};

const EncargadoModel = {
  getAll:   ()    => Promise.resolve([...DB.encargados]),
  getById:  (ced) => Promise.resolve(DB.encargados.find(e => e.cedula_encargado === ced) || null),
  create:   (data) => {
    if (DB.encargados.find(e => e.cedula_encargado === data.cedula_encargado))
      return Promise.reject('Ya existe un encargado con esa cédula');
    DB.encargados.push(data);
    return Promise.resolve(data);
  },
  update:   (ced, data) => {
    const i = DB.encargados.findIndex(e => e.cedula_encargado === ced);
    if (i === -1) return Promise.reject('Encargado no encontrado');
    DB.encargados[i] = { ...DB.encargados[i], ...data };
    return Promise.resolve(DB.encargados[i]);
  },
  delete:   (ced) => {
    const active = DB.prestamos.find(p => p.cedula_encargado_prestamo === ced && p.estado_prestamo === 'Activo');
    if (active) return Promise.reject('Encargado tiene préstamos activos');
    const i = DB.encargados.findIndex(e => e.cedula_encargado === ced);
    if (i === -1) return Promise.reject('Encargado no encontrado');
    DB.encargados.splice(i, 1);
    return Promise.resolve(true);
  },
};

const AyudanteModel = {
  getAll:   ()    => Promise.resolve([...DB.ayudantes]),
  getById:  (ced) => Promise.resolve(DB.ayudantes.find(a => a.cedula_ayudante === ced) || null),
  create:   (data) => {
    if (DB.ayudantes.find(a => a.cedula_ayudante === data.cedula_ayudante))
      return Promise.reject('Ya existe un ayudante con esa cédula');
    if (DB.encargados.find(e => e.cedula_encargado === data.cedula_ayudante))
      return Promise.reject('Esta persona ya es encargado');
    DB.ayudantes.push(data);
    return Promise.resolve(data);
  },
  update:   (ced, data) => {
    const i = DB.ayudantes.findIndex(a => a.cedula_ayudante === ced);
    if (i === -1) return Promise.reject('Ayudante no encontrado');
    DB.ayudantes[i] = { ...DB.ayudantes[i], ...data };
    return Promise.resolve(DB.ayudantes[i]);
  },
  delete:   (ced) => {
    const i = DB.ayudantes.findIndex(a => a.cedula_ayudante === ced);
    if (i === -1) return Promise.reject('Ayudante no encontrado');
    DB.ayudantes.splice(i, 1);
    return Promise.resolve(true);
  },
};

const EstudianteModel = {
  getAll:   ()    => Promise.resolve([...DB.estudiantes]),
  getById:  (cod) => Promise.resolve(DB.estudiantes.find(e => e.codigo_unico === cod) || null),
  create:   (data) => {
    if (DB.estudiantes.find(e => e.codigo_unico === data.codigo_unico || e.cedula_estudiante === data.cedula_estudiante))
      return Promise.reject('Ya existe un estudiante con ese código o cédula');
    DB.estudiantes.push(data);
    return Promise.resolve(data);
  },
  update:   (cod, data) => {
    const i = DB.estudiantes.findIndex(e => e.codigo_unico === cod);
    if (i === -1) return Promise.reject('Estudiante no encontrado');
    DB.estudiantes[i] = { ...DB.estudiantes[i], ...data };
    return Promise.resolve(DB.estudiantes[i]);
  },
  delete:   (cod) => {
    const active = DB.prestamos.find(p => p.codigo_unico_estudiante === cod && p.estado_prestamo === 'Activo');
    if (active) return Promise.reject('El estudiante tiene préstamos activos');
    const i = DB.estudiantes.findIndex(e => e.codigo_unico === cod);
    if (i === -1) return Promise.reject('Estudiante no encontrado');
    DB.estudiantes.splice(i, 1);
    return Promise.resolve(true);
  },
};

const PrestamoModel = {
  getAll:   ()    => Promise.resolve([...DB.prestamos]),
  getById:  (nro) => Promise.resolve(DB.prestamos.find(p => p.nro_prestamo === nro) || null),
  create:   (data) => {
    const next = DB._nextId('PR', DB.prestamos, 'nro_prestamo');
    const lap  = DB.laptops.find(l => l.id_laptop === data.id_laptop_prestamo);
    if (!lap) return Promise.reject('Laptop no encontrada');
    if (lap.disponibilidad !== 'Disponible') return Promise.reject('La laptop no está disponible');
    const prestamo = { nro_prestamo: next, estado_prestamo: 'Activo', fecha_devolucion: null, ...data };
    DB.prestamos.push(prestamo);
    lap.disponibilidad = 'Ocupada';
    return Promise.resolve(prestamo);
  },
  update:   (nro, data) => {
    const i = DB.prestamos.findIndex(p => p.nro_prestamo === nro);
    if (i === -1) return Promise.reject('Préstamo no encontrado');
    const old = DB.prestamos[i];
    DB.prestamos[i] = { ...old, ...data };
    if (data.estado_prestamo === 'Inactivo' && old.estado_prestamo === 'Activo') {
      const lap = DB.laptops.find(l => l.id_laptop === old.id_laptop_prestamo);
      if (lap) lap.disponibilidad = 'Disponible';
    }
    return Promise.resolve(DB.prestamos[i]);
  },
  delete:   (nro) => {
    const p = DB.prestamos.find(p => p.nro_prestamo === nro);
    if (!p) return Promise.reject('Préstamo no encontrado');
    if (p.estado_prestamo === 'Activo') return Promise.reject('No se puede eliminar un préstamo activo');
    const i = DB.prestamos.findIndex(p => p.nro_prestamo === nro);
    DB.prestamos.splice(i, 1);
    return Promise.resolve(true);
  },
};
