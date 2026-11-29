import { api } from './api.js';

const TOKEN_STORAGE_KEY = 'kashevi_admin_token';
const BASE_ESPECIALIDADES = [
  'Fade Moderno y Texturizado',
  'Corte Clásico a Tijera y Estilismo',
  'Colorimetría y Tintes',
  'Diseño de Barba y Ritual Facial',
];

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextBusinessDateString() {
  const date = new Date();
  if (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function setStatus(el, msg = '', type = '') {
  if (!el) return;
  el.textContent = msg;
  el.className = 'agenda-status';
  if (type) el.classList.add(`is-${type}`);
}

function bindImagePreview(fileInput, previewImg) {
  if (!fileInput || !previewImg) return;
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      previewImg.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function createLabeledField(labelText, controlEl) {
  const group = document.createElement('div');
  group.className = 'field-group';
  const label = document.createElement('label');
  label.className = 'field-label';
  label.textContent = labelText;
  group.append(label, controlEl);
  return group;
}

document.addEventListener('DOMContentLoaded', () => {
  const loginSection = document.getElementById('admin-login-section');
  const dashboardSection = document.getElementById('admin-dashboard-section');
  const userBadge = document.getElementById('admin-user-badge');
  const logoutBtn = document.getElementById('admin-logout-btn');
  const loginForm = document.getElementById('admin-login-form');
  const loginStatus = document.getElementById('login-status');
  const loginSubmitBtn = document.getElementById('login-submit-btn');

  const tabs = document.querySelectorAll('.admin-tab');
  const panels = document.querySelectorAll('[data-panel]');

  const filtroFecha = document.getElementById('filtro-fecha');
  const filtroEstado = document.getElementById('filtro-estado');
  const filtroBarbero = document.getElementById('filtro-barbero');
  const btnFiltrar = document.getElementById('btn-filtrar');
  const btnVerTodas = document.getElementById('btn-ver-todas');
  const citasTbody = document.getElementById('citas-tbody');
  const citasStatus = document.getElementById('citas-status');

  const citasHoyTitulo = document.getElementById('citas-hoy-titulo');
  const hoyFiltroBarbero = document.getElementById('hoy-filtro-barbero');
  const btnHoyRefrescar = document.getElementById('btn-hoy-refrescar');
  const btnHoyNuevaCita = document.getElementById('btn-hoy-nueva-cita');
  const citasHoyTbody = document.getElementById('citas-hoy-tbody');
  const citasHoyStatus = document.getElementById('citas-hoy-status');

  const bloqueoForm = document.getElementById('bloqueo-form');
  const bloqueoBarbero = document.getElementById('bloqueo-barbero');
  const bloqueoFecha = document.getElementById('bloqueo-fecha');
  const bloqueoInicio = document.getElementById('bloqueo-inicio');
  const bloqueoFin = document.getElementById('bloqueo-fin');
  const bloqueoMotivo = document.getElementById('bloqueo-motivo');
  const bloqueoStatus = document.getElementById('bloqueo-status');
  const bloqueosList = document.getElementById('bloqueos-list');

  const servicioCreateForm = document.getElementById('servicio-create-form');
  const nuevoServicioImgInput = document.getElementById('nuevo-servicio-imagen');
  const nuevoServicioPreview = document.getElementById('nuevo-servicio-preview');
  const nuevoServicioStatus = document.getElementById('nuevo-servicio-status');
  const serviciosAdminList = document.getElementById('servicios-admin-list');
  const serviciosAdminStatus = document.getElementById('servicios-admin-status');

  const barberosAdminList = document.getElementById('barberos-admin-list');
  const barberoForm = document.getElementById('barbero-form');
  const barberoEspecialidadInput = document.getElementById('barbero-especialidad');
  const especialidadesChips = document.getElementById('especialidades-chips');
  const nuevaEspecialidadInput = document.getElementById('nueva-especialidad-input');
  const btnAgregarEspecialidad = document.getElementById('btn-agregar-especialidad');
  const barberoStatus = document.getElementById('barbero-status');
  const barberosListStatus = document.getElementById('barberos-list-status');

  const testimoniosAdminList = document.getElementById('testimonios-admin-list');
  const testimonioForm = document.getElementById('testimonio-form');
  const testimonioImgInput = document.getElementById('testimonio-imagen');
  const testimonioPreview = document.getElementById('testimonio-preview');
  const testimonioStatus = document.getElementById('testimonio-status');

  const usuariosAdminList = document.getElementById('usuarios-admin-list');
  const nuevoAdminForm = document.getElementById('nuevo-admin-form');
  const nuevoAdminStatus = document.getElementById('nuevo-admin-status');
  const passwordForm = document.getElementById('password-form');
  const passwordStatus = document.getElementById('password-status');

  const nuevaCitaModal = document.getElementById('nueva-cita-modal');
  const btnOpenNuevaCita = document.getElementById('btn-open-nueva-cita');
  const btnCerrarNuevaCita = document.getElementById('cerrar-nueva-cita-modal');
  const btnCancelarNuevaCita = document.getElementById('cancelar-nueva-cita-modal');
  const nuevaCitaForm = document.getElementById('nueva-cita-form');
  const manualServicio = document.getElementById('manual-servicio');
  const manualFecha = document.getElementById('manual-fecha');
  const manualBarbero = document.getElementById('manual-barbero');
  const manualHora = document.getElementById('manual-hora');
  const manualCitaStatus = document.getElementById('manual-cita-status');

  let authToken = localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  const especialidadesSet = new Set(BASE_ESPECIALIDADES);

  filtroFecha.value = '';
  bloqueoFecha.value = getNextBusinessDateString();
  manualFecha.min = getTodayDateString();
  manualFecha.value = getNextBusinessDateString();

  bindImagePreview(nuevoServicioImgInput, nuevoServicioPreview);
  bindImagePreview(testimonioImgInput, testimonioPreview);

  function activateTab(tabName) {
    tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.tab === tabName));
    panels.forEach((p) => {
      p.hidden = p.dataset.panel !== tabName;
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
  });

  function showLogin(message = '') {
    authToken = '';
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    loginSection.hidden = false;
    dashboardSection.hidden = true;
    logoutBtn.hidden = true;
    userBadge.hidden = true;
    userBadge.textContent = '';
    citasTbody.replaceChildren();
    citasHoyTbody.replaceChildren();
    if (message) setStatus(loginStatus, message, 'error');
  }

  async function showDashboard(adminUser) {
    loginSection.hidden = true;
    dashboardSection.hidden = false;
    logoutBtn.hidden = false;
    userBadge.hidden = false;
    userBadge.textContent = `${adminUser.nombre} (@${adminUser.usuario})`;
    citasHoyTitulo.textContent = `Agenda de Hoy (${getTodayDateString()})`;
    activateTab('citas-generales');

    await Promise.all([
      loadBarberosAdmin(),
      loadServiciosAdmin(),
      refreshBothCitasViews(),
      loadBloqueos(),
      loadTestimoniosAdmin(),
      loadUsuariosAdmin(),
    ]);
  }

  function handleAuthError(err, statusEl = citasStatus) {
    if (err.status === 401) {
      showLogin(err.message);
    } else {
      setStatus(statusEl, err.message, 'error');
    }
  }

  function renderKpis(prefix, resumen = {}) {
    document.getElementById(`${prefix}total`).textContent = String(resumen.total ?? 0);
    document.getElementById(`${prefix}pendiente`).textContent = String(resumen.pendiente ?? 0);
    document.getElementById(`${prefix}confirmada`).textContent = String(resumen.confirmada ?? 0);
    document.getElementById(`${prefix}completada`).textContent = String(resumen.completada ?? 0);
    document.getElementById(`${prefix}cancelada`).textContent = String(resumen.cancelada ?? 0);
  }

  function renderEspecialidadesChips() {
    especialidadesChips.replaceChildren();
    const currentVal = barberoEspecialidadInput.value.trim();

    especialidadesSet.forEach((esp) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'specialty-chip';
      if (currentVal === esp) chip.classList.add('is-selected');
      chip.textContent = esp;
      chip.addEventListener('click', () => {
        barberoEspecialidadInput.value = esp;
        renderEspecialidadesChips();
      });
      especialidadesChips.appendChild(chip);
    });
  }

  btnAgregarEspecialidad.addEventListener('click', () => {
    const nueva = nuevaEspecialidadInput.value.trim();
    if (nueva.length < 3) {
      setStatus(barberoStatus, 'Escribe una especialidad (mínimo 3 caracteres).', 'error');
      return;
    }
    especialidadesSet.add(nueva);
    barberoEspecialidadInput.value = nueva;
    nuevaEspecialidadInput.value = '';
    setStatus(barberoStatus, `Especialidad "${nueva}" agregada y seleccionada.`, 'success');
    renderEspecialidadesChips();
  });

  function renderCitasTable({ citas, tbodyEl, statusEl, emptyMessage, showDate = true }) {
    tbodyEl.replaceChildren();

    if (!citas.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 7;
      td.textContent = emptyMessage;
      tr.appendChild(td);
      tbodyEl.appendChild(tr);
      return;
    }

    citas.forEach((cita) => {
      const tr = document.createElement('tr');

      const tdCodigo = document.createElement('td');
      tdCodigo.dataset.label = 'Código';
      tdCodigo.textContent = cita.codigo_reserva;

      const tdFechaHora = document.createElement('td');
      tdFechaHora.dataset.label = showDate ? 'Fecha / Hora' : 'Hora';
      const horario = `${cita.hora_inicio.slice(0, 5)} - ${cita.hora_fin.slice(0, 5)}`;
      tdFechaHora.textContent = showDate ? `${cita.fecha} · ${horario}` : horario;

      const tdCliente = document.createElement('td');
      tdCliente.dataset.label = 'Cliente';
      const clienteWrap = document.createElement('div');
      const nombreDiv = document.createElement('div');
      nombreDiv.textContent = cita.cliente_nombre;
      const digits = String(cita.cliente_telefono || '').replace(/\D/g, '');
      const waDigits = digits.length === 9 ? `51${digits}` : digits;
      const telLink = document.createElement('a');
      telLink.href = `https://wa.me/${waDigits}`;
      telLink.target = '_blank';
      telLink.rel = 'noopener noreferrer';
      telLink.style.color = 'var(--accent-text)';
      telLink.style.fontSize = '0.82rem';
      telLink.textContent = `WhatsApp: ${cita.cliente_telefono}`;
      clienteWrap.append(nombreDiv, telLink);
      tdCliente.appendChild(clienteWrap);

      const tdServicio = document.createElement('td');
      tdServicio.dataset.label = 'Servicio';
      tdServicio.textContent = `${cita.servicio_nombre} (S/ ${Number(cita.precio).toFixed(2)})`;

      const tdBarbero = document.createElement('td');
      tdBarbero.dataset.label = 'Barbero';
      tdBarbero.textContent = cita.barbero_nombre;

      const tdEstado = document.createElement('td');
      tdEstado.dataset.label = 'Estado';
      const badge = document.createElement('span');
      badge.className = `estado-badge estado-${cita.estado}`;
      badge.textContent = cita.estado;
      tdEstado.appendChild(badge);

      const tdAccion = document.createElement('td');
      tdAccion.dataset.label = 'Acciones';
      const actionWrap = document.createElement('div');
      actionWrap.style.display = 'flex';
      actionWrap.style.gap = '0.45rem';
      actionWrap.style.alignItems = 'center';

      const select = document.createElement('select');
      select.className = 'estado-select';
      ['pendiente', 'confirmada', 'completada', 'cancelada'].forEach((estadoOpt) => {
        const opt = new Option(estadoOpt, estadoOpt);
        opt.selected = estadoOpt === cita.estado;
        select.appendChild(opt);
      });
      select.addEventListener('change', async () => {
        const nuevoEstado = select.value;
        try {
          await api.adminRequest(`/api/admin/citas/${cita.id}/estado`, authToken, {
            method: 'PATCH',
            body: JSON.stringify({ estado: nuevoEstado }),
          });
          setStatus(statusEl, `Cita ${cita.codigo_reserva} actualizada a "${nuevoEstado}".`, 'success');
          await refreshBothCitasViews();
        } catch (err) {
          select.value = cita.estado;
          handleAuthError(err, statusEl);
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-danger-sm';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`¿Eliminar la cita ${cita.codigo_reserva} de ${cita.cliente_nombre}?`)) {
          return;
        }
        try {
          await api.adminRequest(`/api/admin/citas/${cita.id}`, authToken, { method: 'DELETE' });
          setStatus(statusEl, `Cita ${cita.codigo_reserva} eliminada.`, 'success');
          await refreshBothCitasViews();
        } catch (err) {
          handleAuthError(err, statusEl);
        }
      });

      actionWrap.append(select, delBtn);
      tdAccion.appendChild(actionWrap);

      tr.append(tdCodigo, tdFechaHora, tdCliente, tdServicio, tdBarbero, tdEstado, tdAccion);
      tbodyEl.appendChild(tr);
    });
  }

  async function loadCitasGenerales() {
    const params = new URLSearchParams();
    if (filtroFecha.value) params.set('fecha', filtroFecha.value);
    if (filtroEstado.value) params.set('estado', filtroEstado.value);
    if (filtroBarbero.value) params.set('barbero_id', filtroBarbero.value);

    try {
      const res = await api.adminRequest(`/api/admin/citas?${params.toString()}`, authToken);
      renderKpis('kpi-', res.resumen);
      renderCitasTable({
        citas: res.data || [],
        tbodyEl: citasTbody,
        statusEl: citasStatus,
        emptyMessage: 'No hay citas registradas para el filtro actual.',
        showDate: true,
      });
    } catch (err) {
      handleAuthError(err, citasStatus);
    }
  }

  async function loadCitasHoy() {
    const params = new URLSearchParams({ fecha: getTodayDateString() });
    if (hoyFiltroBarbero.value) params.set('barbero_id', hoyFiltroBarbero.value);

    try {
      const res = await api.adminRequest(`/api/admin/citas?${params.toString()}`, authToken);
      const citasHoy = (res.data || []).slice().sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
      renderKpis('hoy-kpi-', res.resumen);
      renderCitasTable({
        citas: citasHoy,
        tbodyEl: citasHoyTbody,
        statusEl: citasHoyStatus,
        emptyMessage: 'No hay citas programadas para hoy.',
        showDate: false,
      });
    } catch (err) {
      handleAuthError(err, citasHoyStatus);
    }
  }

  async function refreshBothCitasViews() {
    await Promise.all([loadCitasGenerales(), loadCitasHoy()]);
  }

  async function loadBloqueos() {
    try {
      const res = await api.adminRequest('/api/admin/bloqueos', authToken);
      const bloqueos = res.data || [];
      bloqueosList.replaceChildren();

      if (!bloqueos.length) {
        const p = document.createElement('p');
        p.className = 'agenda-status';
        p.textContent = 'No hay bloqueos manuales registrados.';
        bloqueosList.appendChild(p);
        return;
      }

      bloqueos.forEach((b) => {
        const item = document.createElement('div');
        item.className = 'admin-list-item';

        const info = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = `${b.fecha} · ${b.hora_inicio.slice(0, 5)} - ${b.hora_fin.slice(0, 5)}`;
        const sub = document.createElement('div');
        sub.style.color = 'var(--text-muted)';
        sub.style.fontSize = '0.85rem';
        sub.textContent = `${b.barbero_nombre} · ${b.motivo}`;
        info.append(title, sub);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-danger-sm';
        delBtn.textContent = 'Eliminar';
        delBtn.addEventListener('click', async () => {
          try {
            await api.adminRequest(`/api/admin/bloqueos/${b.id}`, authToken, { method: 'DELETE' });
            setStatus(bloqueoStatus, 'Bloqueo eliminado.', 'success');
            await loadBloqueos();
          } catch (err) {
            handleAuthError(err, bloqueoStatus);
          }
        });

        item.append(info, delBtn);
        bloqueosList.appendChild(item);
      });
    } catch (err) {
      handleAuthError(err, bloqueoStatus);
    }
  }

  async function loadServiciosAdmin() {
    try {
      const res = await api.adminRequest('/api/admin/servicios', authToken);
      const servicios = res.data || [];
      const prevManualServicio = manualServicio.value;

      serviciosAdminList.replaceChildren();
      manualServicio.replaceChildren();

      servicios.forEach((s) => {
        if (s.activo) {
          manualServicio.appendChild(
            new Option(`${s.nombre} (${s.duracion_min} min — S/ ${Number(s.precio).toFixed(2)})`, String(s.id))
          );
        }

        const card = document.createElement('div');
        card.className = 'service-edit-card';

        const topRow = document.createElement('div');
        topRow.className = 'service-edit-card__top';

        const thumb = document.createElement('img');
        thumb.className = 'thumb-circle';
        thumb.src = s.imagen_url || 'img/servicio-corte.jpg';
        thumb.alt = s.nombre;

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'inline-input';
        nameInput.value = s.nombre;

        const durInput = document.createElement('input');
        durInput.type = 'number';
        durInput.className = 'inline-input';
        durInput.value = String(s.duracion_min);
        durInput.min = '15';
        durInput.max = '240';

        const priceInput = document.createElement('input');
        priceInput.type = 'number';
        priceInput.step = '0.50';
        priceInput.className = 'inline-input';
        priceInput.value = String(s.precio);

        topRow.append(
          thumb,
          createLabeledField('Título / Servicio', nameInput),
          createLabeledField('Duración (min)', durInput),
          createLabeledField('Precio (S/)', priceInput)
        );

        const descRow = document.createElement('div');
        descRow.className = 'service-edit-card__descriptions';

        const cortaInput = document.createElement('input');
        cortaInput.type = 'text';
        cortaInput.className = 'inline-input';
        cortaInput.value = s.descripcion_corta;

        const detalleInput = document.createElement('textarea');
        detalleInput.className = 'field-control';
        detalleInput.value = s.descripcion_detalle;

        descRow.append(
          createLabeledField('Descripción corta', cortaInput),
          createLabeledField('Descripción detallada (+ DETALLES)', detalleInput)
        );

        const footerRow = document.createElement('div');
        footerRow.className = 'service-edit-card__footer';

        const imgUploadInput = document.createElement('input');
        imgUploadInput.type = 'file';
        imgUploadInput.accept = 'image/png,image/jpeg,image/webp';
        imgUploadInput.className = 'inline-input';
        bindImagePreview(imgUploadInput, thumb);

        const activeLabel = document.createElement('label');
        activeLabel.style.display = 'flex';
        activeLabel.style.alignItems = 'center';
        activeLabel.style.gap = '0.4rem';
        activeLabel.style.fontSize = '0.84rem';
        const activeCheck = document.createElement('input');
        activeCheck.type = 'checkbox';
        activeCheck.checked = Boolean(s.activo);
        activeLabel.append(activeCheck, document.createTextNode('Activo en la web'));

        const actionsDiv = document.createElement('div');
        actionsDiv.style.display = 'flex';
        actionsDiv.style.gap = '0.5rem';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn-sm btn-sm--gold';
        saveBtn.textContent = 'Guardar';
        saveBtn.addEventListener('click', async () => {
          try {
            let nuevaImagenUrl = null;
            const file = imgUploadInput.files?.[0];
            if (file) {
              setStatus(serviciosAdminStatus, 'Subiendo imagen...', '');
              const upRes = await api.adminUploadImage(file, authToken);
              nuevaImagenUrl = upRes.data.url;
            }
            await api.adminRequest(`/api/admin/servicios/${s.id}`, authToken, {
              method: 'PATCH',
              body: JSON.stringify({
                nombre: nameInput.value.trim(),
                descripcion_corta: cortaInput.value.trim(),
                descripcion_detalle: detalleInput.value.trim(),
                duracion_min: Number(durInput.value),
                precio: Number(priceInput.value),
                imagen_url: nuevaImagenUrl,
                activo: activeCheck.checked,
              }),
            });
            setStatus(serviciosAdminStatus, `Servicio "${nameInput.value.trim()}" actualizado.`, 'success');
            await loadServiciosAdmin();
          } catch (err) {
            handleAuthError(err, serviciosAdminStatus);
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-danger-sm';
        delBtn.textContent = 'Eliminar';
        delBtn.addEventListener('click', async () => {
          if (!window.confirm(`¿Eliminar el servicio "${s.nombre}"?`)) return;
          try {
            await api.adminRequest(`/api/admin/servicios/${s.id}`, authToken, { method: 'DELETE' });
            setStatus(serviciosAdminStatus, `Servicio "${s.nombre}" eliminado.`, 'success');
            await loadServiciosAdmin();
          } catch (err) {
            handleAuthError(err, serviciosAdminStatus);
          }
        });

        actionsDiv.append(saveBtn, delBtn);
        footerRow.append(createLabeledField('Cambiar imagen', imgUploadInput), activeLabel, actionsDiv);

        card.append(topRow, descRow, footerRow);
        serviciosAdminList.appendChild(card);
      });

      if (prevManualServicio && [...manualServicio.options].some((o) => o.value === prevManualServicio)) {
        manualServicio.value = prevManualServicio;
      }
    } catch (err) {
      handleAuthError(err, serviciosAdminStatus);
    }
  }

  async function loadBarberosAdmin() {
    try {
      const res = await api.adminRequest('/api/admin/barberos', authToken);
      const barberos = res.data || [];

      const prevFiltro = filtroBarbero.value;
      const prevHoyFiltro = hoyFiltroBarbero.value;
      const prevManualBarbero = manualBarbero.value;

      filtroBarbero.replaceChildren(new Option('Todos los talentos', ''));
      hoyFiltroBarbero.replaceChildren(new Option('Todos los talentos', ''));
      bloqueoBarbero.replaceChildren(new Option('Todo el estudio (cierre general)', ''));
      manualBarbero.replaceChildren(new Option('Asignación automática', ''));
      barberosAdminList.replaceChildren();

      barberos.forEach((b) => {
        if (b.especialidad) {
          especialidadesSet.add(b.especialidad.trim());
        }

        filtroBarbero.appendChild(new Option(b.nombre, String(b.id)));
        hoyFiltroBarbero.appendChild(new Option(b.nombre, String(b.id)));
        if (b.activo) {
          bloqueoBarbero.appendChild(new Option(b.nombre, String(b.id)));
          manualBarbero.appendChild(new Option(b.nombre, String(b.id)));
        }

        const card = document.createElement('div');
        card.className = 'barbero-edit-card';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'inline-input';
        nameInput.value = b.nombre;

        const espInput = document.createElement('input');
        espInput.type = 'text';
        espInput.className = 'inline-input';
        espInput.value = b.especialidad;

        const actions = document.createElement('div');
        actions.className = 'barbero-edit-actions';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn-sm btn-sm--gold';
        saveBtn.textContent = 'Guardar';
        saveBtn.addEventListener('click', async () => {
          try {
            await api.adminRequest(`/api/admin/barberos/${b.id}`, authToken, {
              method: 'PATCH',
              body: JSON.stringify({
                nombre: nameInput.value.trim(),
                especialidad: espInput.value.trim(),
                activo: Boolean(b.activo),
              }),
            });
            setStatus(barberosListStatus, `Barbero "${nameInput.value.trim()}" actualizado.`, 'success');
            await loadBarberosAdmin();
          } catch (err) {
            handleAuthError(err, barberosListStatus);
          }
        });

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn-sm';
        toggleBtn.textContent = b.activo ? 'Desactivar' : 'Activar';
        toggleBtn.addEventListener('click', async () => {
          try {
            await api.adminRequest(`/api/admin/barberos/${b.id}`, authToken, {
              method: 'PATCH',
              body: JSON.stringify({
                nombre: nameInput.value.trim(),
                especialidad: espInput.value.trim(),
                activo: !b.activo,
              }),
            });
            await loadBarberosAdmin();
          } catch (err) {
            handleAuthError(err, barberosListStatus);
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-danger-sm';
        delBtn.textContent = 'Eliminar';
        delBtn.addEventListener('click', async () => {
          if (!window.confirm(`¿Eliminar al barbero "${b.nombre}"?`)) return;
          try {
            await api.adminRequest(`/api/admin/barberos/${b.id}`, authToken, { method: 'DELETE' });
            setStatus(barberosListStatus, `Barbero "${b.nombre}" eliminado.`, 'success');
            await loadBarberosAdmin();
          } catch (err) {
            handleAuthError(err, barberosListStatus);
          }
        });

        actions.append(saveBtn, toggleBtn, delBtn);
        card.append(
          createLabeledField('Nombre', nameInput),
          createLabeledField('Especialidad', espInput),
          actions
        );
        barberosAdminList.appendChild(card);
      });

      renderEspecialidadesChips();
      if (prevFiltro) filtroBarbero.value = prevFiltro;
      if (prevHoyFiltro) hoyFiltroBarbero.value = prevHoyFiltro;
      if (prevManualBarbero) manualBarbero.value = prevManualBarbero;
    } catch (err) {
      handleAuthError(err, barberoStatus);
    }
  }

  async function loadTestimoniosAdmin() {
    try {
      const res = await api.adminRequest('/api/admin/testimonios', authToken);
      const list = res.data || [];
      testimoniosAdminList.replaceChildren();

      list.forEach((t) => {
        const item = document.createElement('div');
        item.className = 'admin-list-item';

        const leftWrap = document.createElement('div');
        leftWrap.style.display = 'flex';
        leftWrap.style.alignItems = 'center';
        leftWrap.style.gap = '0.85rem';

        const thumb = document.createElement('img');
        thumb.className = 'thumb-square';
        thumb.src = t.foto_url || 'img/testimonio-pedro.jpg';
        thumb.alt = t.cliente_nombre;

        const info = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = `${t.cliente_nombre}, ${t.edad} años`;
        const sub = document.createElement('div');
        sub.style.color = 'var(--text-muted)';
        sub.style.fontSize = '0.84rem';
        sub.textContent = `“${t.comentario}”`;
        info.append(title, sub);

        leftWrap.append(thumb, info);

        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '0.5rem';

        const visBtn = document.createElement('button');
        visBtn.type = 'button';
        visBtn.className = 'btn-sm';
        visBtn.textContent = t.visible ? 'Ocultar' : 'Mostrar';
        visBtn.addEventListener('click', async () => {
          try {
            await api.adminRequest(`/api/admin/testimonios/${t.id}`, authToken, {
              method: 'PATCH',
              body: JSON.stringify({ visible: !t.visible }),
            });
            await loadTestimoniosAdmin();
          } catch (err) {
            handleAuthError(err, testimonioStatus);
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-danger-sm';
        delBtn.textContent = 'Eliminar';
        delBtn.addEventListener('click', async () => {
          try {
            await api.adminRequest(`/api/admin/testimonios/${t.id}`, authToken, { method: 'DELETE' });
            await loadTestimoniosAdmin();
          } catch (err) {
            handleAuthError(err, testimonioStatus);
          }
        });

        actions.append(visBtn, delBtn);
        item.append(leftWrap, actions);
        testimoniosAdminList.appendChild(item);
      });
    } catch (err) {
      handleAuthError(err, testimonioStatus);
    }
  }

  async function loadUsuariosAdmin() {
    try {
      const res = await api.adminRequest('/api/admin/usuarios', authToken);
      const admins = res.data || [];
      usuariosAdminList.replaceChildren();

      admins.forEach((a) => {
        const item = document.createElement('div');
        item.className = 'admin-list-item';
        const info = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = `${a.nombre} (@${a.usuario})`;
        const sub = document.createElement('div');
        sub.style.color = 'var(--text-muted)';
        sub.style.fontSize = '0.82rem';
        sub.textContent = a.activo ? 'Cuenta activa' : 'Cuenta inactiva';
        info.append(title, sub);
        item.appendChild(info);
        usuariosAdminList.appendChild(item);
      });
    } catch (err) {
      handleAuthError(err, nuevoAdminStatus);
    }
  }

  async function refreshManualSlots() {
    if (!manualServicio.value && manualServicio.options.length > 0) {
      manualServicio.selectedIndex = 0;
    }
    if (!manualFecha.value) {
      manualFecha.value = getNextBusinessDateString();
    }

    const prevHora = manualHora.value;
    manualHora.disabled = true;
    manualHora.replaceChildren(new Option('Consultando horarios...', ''));

    if (!manualServicio.value || !manualFecha.value) {
      manualHora.replaceChildren(new Option('Selecciona servicio y fecha', ''));
      return;
    }

    try {
      const res = await api.getDisponibilidad({
        fecha: manualFecha.value,
        servicioId: manualServicio.value,
        barberoId: manualBarbero.value,
      });
      const data = res.data;
      const slots = data?.slots || [];

      if (data?.cerrado || !slots.length) {
        manualHora.replaceChildren(new Option('Sin horarios disponibles', ''));
        setStatus(manualCitaStatus, data?.motivo || 'No hay turnos libres en esa fecha.', 'warning');
        return;
      }

      manualHora.replaceChildren(new Option('Elige una hora...', ''));
      let prevHoraDisponible = false;
      slots.forEach((s) => {
        manualHora.appendChild(new Option(`${s.hora} (${s.cupos_disponibles} cupos)`, s.hora));
        if (s.hora === prevHora) {
          prevHoraDisponible = true;
        }
      });

      if (prevHora && prevHoraDisponible) {
        manualHora.value = prevHora;
      }
      manualHora.disabled = false;

      if (prevHora && !prevHoraDisponible) {
        setStatus(
          manualCitaStatus,
          `El horario ${prevHora} ya no está disponible para ese barbero; elige otro.`,
          'warning'
        );
      } else {
        setStatus(manualCitaStatus, `${slots.length} horarios disponibles.`, 'success');
      }
    } catch (err) {
      manualHora.replaceChildren(new Option('Error al cargar horarios', ''));
      setStatus(manualCitaStatus, err.message, 'error');
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginSubmitBtn.disabled = true;
    setStatus(loginStatus, 'Validando credenciales...', '');
    try {
      const res = await api.adminLogin({
        usuario: document.getElementById('login-usuario').value.trim(),
        password: document.getElementById('login-password').value,
      });
      authToken = res.data.token;
      localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
      loginForm.reset();
      setStatus(loginStatus, '');
      await showDashboard(res.data.admin);
    } catch (err) {
      setStatus(loginStatus, err.message, 'error');
    } finally {
      loginSubmitBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener('click', () => showLogin());

  btnFiltrar.addEventListener('click', loadCitasGenerales);
  filtroFecha.addEventListener('change', loadCitasGenerales);
  filtroEstado.addEventListener('change', loadCitasGenerales);
  filtroBarbero.addEventListener('change', loadCitasGenerales);
  btnVerTodas.addEventListener('click', () => {
    filtroFecha.value = '';
    filtroEstado.value = '';
    filtroBarbero.value = '';
    loadCitasGenerales();
  });

  hoyFiltroBarbero.addEventListener('change', loadCitasHoy);
  btnHoyRefrescar.addEventListener('click', loadCitasHoy);

  async function openNuevaCitaModal(defaultDate = null) {
    manualFecha.value = defaultDate || getNextBusinessDateString();
    if (!manualServicio.value && manualServicio.options.length > 0) {
      manualServicio.selectedIndex = 0;
    }
    nuevaCitaModal.hidden = false;
    document.body.style.overflow = 'hidden';
    await refreshManualSlots();
  }

  function closeNuevaCitaModal() {
    nuevaCitaModal.hidden = true;
    document.body.style.overflow = '';
  }

  btnOpenNuevaCita.addEventListener('click', () => openNuevaCitaModal());
  btnHoyNuevaCita.addEventListener('click', () => openNuevaCitaModal(getTodayDateString()));
  btnCerrarNuevaCita.addEventListener('click', closeNuevaCitaModal);
  btnCancelarNuevaCita?.addEventListener('click', closeNuevaCitaModal);
  nuevaCitaModal.addEventListener('click', (e) => {
    if (e.target === nuevaCitaModal) closeNuevaCitaModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !nuevaCitaModal.hidden) closeNuevaCitaModal();
  });

  manualServicio.addEventListener('change', refreshManualSlots);
  manualFecha.addEventListener('change', refreshManualSlots);
  manualBarbero.addEventListener('change', refreshManualSlots);

  nuevaCitaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!manualServicio.value || !manualHora.value) {
      setStatus(manualCitaStatus, 'Selecciona un servicio y una hora disponible.', 'error');
      return;
    }
    setStatus(manualCitaStatus, 'Registrando cita...', '');
    try {
      await api.crearCita({
        servicio_id: Number(manualServicio.value),
        barbero_id: manualBarbero.value ? Number(manualBarbero.value) : null,
        fecha: manualFecha.value,
        hora_inicio: manualHora.value,
        cliente_nombre: document.getElementById('manual-nombre').value.trim(),
        cliente_telefono: document.getElementById('manual-telefono').value.trim(),
      });
      nuevaCitaForm.reset();
      manualFecha.value = getNextBusinessDateString();
      closeNuevaCitaModal();
      setStatus(citasStatus, 'Cita manual registrada correctamente.', 'success');
      setStatus(citasHoyStatus, 'Cita manual registrada correctamente.', 'success');
      await refreshBothCitasViews();
    } catch (err) {
      setStatus(manualCitaStatus, err.message, 'error');
    }
  });

  bloqueoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(bloqueoStatus, 'Guardando bloqueo...', '');
    try {
      await api.adminRequest('/api/admin/bloqueos', authToken, {
        method: 'POST',
        body: JSON.stringify({
          barbero_id: bloqueoBarbero.value ? Number(bloqueoBarbero.value) : null,
          fecha: bloqueoFecha.value,
          hora_inicio: bloqueoInicio.value,
          hora_fin: bloqueoFin.value,
          motivo: bloqueoMotivo.value.trim(),
        }),
      });
      bloqueoMotivo.value = '';
      setStatus(bloqueoStatus, 'Bloqueo guardado correctamente.', 'success');
      await loadBloqueos();
    } catch (err) {
      handleAuthError(err, bloqueoStatus);
    }
  });

  servicioCreateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(nuevoServicioStatus, 'Guardando servicio...', '');
    try {
      let imagenUrl = 'img/servicio-corte.jpg';
      const file = nuevoServicioImgInput.files?.[0];
      if (file) {
        setStatus(nuevoServicioStatus, 'Subiendo imagen...', '');
        const upRes = await api.adminUploadImage(file, authToken);
        imagenUrl = upRes.data.url;
      }

      await api.adminRequest('/api/admin/servicios', authToken, {
        method: 'POST',
        body: JSON.stringify({
          nombre: document.getElementById('nuevo-servicio-nombre').value.trim(),
          duracion_min: Number(document.getElementById('nuevo-servicio-duracion').value),
          precio: Number(document.getElementById('nuevo-servicio-precio').value),
          descripcion_corta: document.getElementById('nuevo-servicio-corta').value.trim(),
          descripcion_detalle: document.getElementById('nuevo-servicio-detalle').value.trim(),
          imagen_url: imagenUrl,
        }),
      });

      servicioCreateForm.reset();
      nuevoServicioPreview.src = 'img/servicio-corte.jpg';
      setStatus(nuevoServicioStatus, 'Servicio agregado correctamente y ya visible en la web.', 'success');
      await loadServiciosAdmin();
    } catch (err) {
      handleAuthError(err, nuevoServicioStatus);
    }
  });

  barberoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(barberoStatus, 'Guardando barbero...', '');
    try {
      const esp = barberoEspecialidadInput.value.trim();
      await api.adminRequest('/api/admin/barberos', authToken, {
        method: 'POST',
        body: JSON.stringify({
          nombre: document.getElementById('barbero-nombre').value.trim(),
          especialidad: esp,
        }),
      });
      especialidadesSet.add(esp);
      barberoForm.reset();
      setStatus(barberoStatus, 'Barbero agregado.', 'success');
      await loadBarberosAdmin();
    } catch (err) {
      handleAuthError(err, barberoStatus);
    }
  });

  testimonioForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(testimonioStatus, 'Publicando testimonio...', '');
    try {
      let fotoUrl = 'img/testimonio-pedro.jpg';
      const file = testimonioImgInput.files?.[0];
      if (file) {
        setStatus(testimonioStatus, 'Subiendo foto del cliente...', '');
        const upRes = await api.adminUploadImage(file, authToken);
        fotoUrl = upRes.data.url;
      }

      await api.adminRequest('/api/admin/testimonios', authToken, {
        method: 'POST',
        body: JSON.stringify({
          cliente_nombre: document.getElementById('testimonio-nombre').value.trim(),
          edad: Number(document.getElementById('testimonio-edad').value),
          comentario: document.getElementById('testimonio-comentario').value.trim(),
          foto_url: fotoUrl,
        }),
      });
      testimonioForm.reset();
      testimonioPreview.src = 'img/testimonio-pedro.jpg';
      setStatus(testimonioStatus, 'Testimonio publicado.', 'success');
      await loadTestimoniosAdmin();
    } catch (err) {
      handleAuthError(err, testimonioStatus);
    }
  });

  nuevoAdminForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(nuevoAdminStatus, 'Creando administrador...', '');
    try {
      await api.adminRequest('/api/admin/usuarios', authToken, {
        method: 'POST',
        body: JSON.stringify({
          nombre: document.getElementById('new-admin-nombre').value.trim(),
          usuario: document.getElementById('new-admin-usuario').value.trim(),
          password: document.getElementById('new-admin-password').value,
        }),
      });
      nuevoAdminForm.reset();
      setStatus(nuevoAdminStatus, 'Administrador creado con éxito.', 'success');
      await loadUsuariosAdmin();
    } catch (err) {
      handleAuthError(err, nuevoAdminStatus);
    }
  });

  passwordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus(passwordStatus, 'Actualizando contraseña...', '');
    try {
      await api.adminRequest('/api/admin/usuarios/password', authToken, {
        method: 'PATCH',
        body: JSON.stringify({
          password_actual: document.getElementById('pwd-actual').value,
          password_nueva: document.getElementById('pwd-nueva').value,
        }),
      });
      passwordForm.reset();
      setStatus(passwordStatus, 'Contraseña actualizada.', 'success');
    } catch (err) {
      handleAuthError(err, passwordStatus);
    }
  });

  if (authToken) {
    api
      .adminRequest('/api/admin/me', authToken)
      .then((res) => showDashboard(res.data))
      .catch(() => showLogin());
  } else {
    showLogin();
  }
});
