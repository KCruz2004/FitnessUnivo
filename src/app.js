import { icon } from './icons.js';
import './style.css';

const STORE_USERS = 'fitnessunivo.users.v1';
const STORE_SESSION = 'fitnessunivo.session.v1';
const STORE_MEMBERS = 'fitnessunivo.members.v1';
const STATUSES = ['Prueba', 'Activa', 'Por vencer', 'Vencida', 'Suspendida'];
const PLANS = ['Mensual', 'Trimestral', 'Anual', 'Estudiante', 'Pase diario'];
const GOALS = ['Pérdida de peso', 'Ganar masa muscular', 'Resistencia', 'Salud general', 'Rehabilitación'];
const app = document.querySelector('#app');
let activeUser = null;
let editingId = null;
let filterValue = 'Todos';

const safeRead = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const users = () => safeRead(STORE_USERS, []);
const members = () => safeRead(STORE_MEMBERS, []);
const saveMembers = (data) => localStorage.setItem(STORE_MEMBERS, JSON.stringify(data));
const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase() || '').join('');
const dateText = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString('es-SV', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha';
const money = (value) => value === '' || value == null ? '' : ` · $${Number(value).toFixed(2)}`;
const goalIcons = new Map([
  ['Pérdida de peso', 'monitor_weight'],
  ['Ganar masa muscular', 'fitness_center'],
  ['Resistencia', 'directions_run'],
  ['Salud general', 'self_improvement'],
  ['Rehabilitación', 'sports_gymnastics']
]);
const userMembers = () => members().filter(x => x.owner === activeUser.email);

async function passwordHash(password, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
}

function renderAuth(mode = 'login', message = '') {
  const register = mode === 'register';
  app.innerHTML = `
    <main class="auth-shell">
      <aside class="auth-cover">
        <div class="brand"><span class="brand-mark">${icon('fitness_center')}</span> FitnessUnivo</div>
        <div class="cover-content">
          <h1>Socios<br> en forma<span>.</span></h1>
          <p>Inscribí socios, elegí su plan y revisá qué membresías están activas o por renovar.</p>
        </div>
        <div class="cover-drawing" aria-hidden="true">${icon('exercise')}</div>
      </aside>
      <section class="auth-content" aria-labelledby="auth-title">
        <div class="auth-card">
          <h2 id="auth-title">${register ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
          ${message ? `<p class="notice" role="alert">${esc(message)}</p>` : ''}
          <form id="authForm" class="form-stack">
            ${register ? '<label>Nombre completo<input name="name" autocomplete="name" required maxlength="60" placeholder="Ej. Carlos Rivas"></label>' : ''}
            <label>Correo electrónico<input name="email" type="email" autocomplete="email" required placeholder="correo@ejemplo.com"></label>
            <label>Contraseña<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" minlength="6" required ${register ? 'placeholder="Mínimo 6 caracteres"' : ''}></label>
            ${register ? '<label>Confirmar contraseña<input name="confirm" type="password" autocomplete="new-password" minlength="6" required></label>' : ''}
            <button class="button primary auth-submit" type="submit">${register ? 'Crear cuenta' : 'Entrar'} ${icon('arrow_forward')}</button>
          </form>
          <p class="switch-auth">${register ? '¿Ya tenés cuenta?' : '¿Primera vez en FitnessUnivo?'} <button id="switchAuth" class="text-button">${register ? 'Iniciar sesión' : 'Crear cuenta'}</button></p>
          <p class="privacy-note">Demostración académica. Usá datos ficticios.</p>
        </div>
      </section>
    </main>`;
  document.querySelector('#switchAuth').onclick = () => renderAuth(register ? 'login' : 'register');
  document.querySelector('#authForm').onsubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim().toLowerCase();
    const password = String(form.get('password'));
    if (register) {
      const name = String(form.get('name')).trim();
      if (password !== form.get('confirm')) return renderAuth('register', 'Las contraseñas no coinciden.');
      if (!name) return renderAuth('register', 'Escribe tu nombre.');
      const list = users();
      if (list.some(u => u.email === email)) return renderAuth('register', 'Ya existe una cuenta con ese correo.');
      const salt = crypto.randomUUID();
      const hash = await passwordHash(password, salt);
      list.push({ name, email, salt, passwordHash: hash });
      localStorage.setItem(STORE_USERS, JSON.stringify(list));
      localStorage.setItem(STORE_SESSION, JSON.stringify({ email }));
      activeUser = { name, email };
      renderDashboard();
    } else {
      const user = users().find(u => u.email === email);
      if (!user || user.passwordHash !== await passwordHash(password, user.salt)) return renderAuth('login', 'Correo o contraseña incorrectos.');
      localStorage.setItem(STORE_SESSION, JSON.stringify({ email }));
      activeUser = { name: user.name, email };
      renderDashboard();
    }
  };
}

function renderDashboard() {
  const records = userMembers();
  const visible = filterValue === 'Todos' ? records : records.filter(x => x.status === filterValue);
  const active = records.filter(x => ['Prueba', 'Activa', 'Por vencer'].includes(x.status)).length;
  const renew = records.filter(x => ['Por vencer', 'Vencida'].includes(x.status)).length;
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand"><span class="brand-mark">${icon('fitness_center')}</span> FitnessUnivo</div>
        <div class="profile">
          <span class="profile-name">${esc(activeUser.name)}</span>
          <span class="avatar" aria-hidden="true">${esc(initials(activeUser.name))}</span>
          <button id="logout" class="icon-button" title="Cerrar sesión" aria-label="Cerrar sesión">${icon('logout')}</button>
        </div>
      </div>
    </header>
    <main class="workspace">
      <header class="page-heading">
        <div><p class="today">${new Date().toLocaleDateString('es-SV', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>Membresías del gimnasio</h1></div>
        <button class="button primary" id="newMember">${icon('add')} Nuevo socio</button>
      </header>
      <dl class="stats">
        <div><dt>${icon('groups')} Socios registrados</dt><dd>${records.length}</dd></div>
        <div><dt>${icon('card_membership')} Membresías vigentes</dt><dd>${active}</dd></div>
        <div><dt>${icon('timer')} Por renovar</dt><dd>${renew}</dd></div>
      </dl>
      <section class="records-panel" aria-label="Socios del gimnasio">
        <div class="table-toolbar">
          <p>${visible.length} de ${records.length} socios</p>
          <label class="filter">Estado<select id="statusFilter">${['Todos', ...STATUSES].map(x => `<option ${filterValue === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        </div>
        ${visible.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th scope="col">Socio y plan</th><th scope="col">Objetivo y entrenador</th><th scope="col">Inscripción</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
              <tbody>${visible.sort((a, b) => b.updatedAt - a.updatedAt).map(recordRow).join('')}</tbody>
            </table>
          </div>` : `
          <div class="empty-state">
            <div class="empty-icon">${icon(records.length ? 'filter_alt_off' : 'person')}</div>
            <h2>${records.length ? 'No hay socios con ese estado' : 'Aún no hay socios inscritos'}</h2>
            <p>${records.length ? 'Elegí otro estado para ver más socios.' : 'Los socios que inscribás aparecerán aquí.'}</p>
          </div>`}
      </section>
    </main>
    <div id="modalRoot"></div><div id="toast" class="toast" role="status"></div>`;
  document.querySelector('#logout').onclick = () => { localStorage.removeItem(STORE_SESSION); activeUser = null; filterValue = 'Todos'; renderAuth(); };
  document.querySelector('#newMember').onclick = () => openForm();
  document.querySelector('#statusFilter').onchange = (e) => { filterValue = e.target.value; renderDashboard(); };
  document.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => openForm(button.dataset.edit));
  document.querySelectorAll('[data-delete]').forEach(button => button.onclick = () => deleteRecord(button.dataset.delete));
}

function recordRow(record) {
  const statusClass = {'Prueba':'trial','Activa':'active','Por vencer':'expiring','Vencida':'expired','Suspendida':'paused'}[record.status];
  return `<tr><td><div class="member-cell"><div class="member-icon">${icon(goalIcons.get(record.goal) ?? 'person')}</div><div><b>${esc(record.member)}</b><small>Plan ${esc(record.plan)}${esc(money(record.fee))}</small></div></div></td><td class="goal-cell">${esc(record.goal)}${record.trainer ? `<small>Entrenador: ${esc(record.trainer)}</small>` : ''}</td><td class="date-cell">${dateText(record.date)}</td><td><span class="status ${statusClass}">${esc(record.status)}</span></td><td><div class="row-actions"><button class="icon-button" data-edit="${esc(record.id)}" title="Editar" aria-label="Editar socio">${icon('edit')}</button><button class="icon-button delete-button" data-delete="${esc(record.id)}" title="Eliminar" aria-label="Eliminar socio">${icon('delete')}</button></div></td></tr>`;
}

function openForm(id = null) {
  editingId = id;
  const record = id ? userMembers().find(x => x.id === id) : null;
  const today = new Intl.DateTimeFormat('sv-SE').format(new Date());
  const root = document.querySelector('#modalRoot');
  const opener = document.activeElement;
  const options = (list, current) => list.map(x => `<option ${current === x ? 'selected' : ''}>${x}</option>`).join('');
  root.innerHTML = `
    <dialog class="modal" aria-labelledby="member-title">
      <header class="modal-head">
        <h2 id="member-title">${record ? 'Editar socio' : 'Nuevo socio'}</h2>
        <button id="closeModal" class="icon-button" type="button" title="Cerrar" aria-label="Cerrar">${icon('close')}</button>
      </header>
      <form id="memberForm" class="member-form">
        <fieldset class="form-section">
          <legend>Datos del socio</legend>
          <div class="form-row">
            <label>Nombre del socio<input name="member" required maxlength="70" value="${esc(record?.member || '')}" placeholder="Ej. Carlos Rivas" autofocus></label>
            <label>Fecha de inscripción<input name="date" type="date" required value="${esc(record?.date || today)}"></label>
          </div>
          <div class="form-row">
            <label>Teléfono<input name="phone" type="tel" maxlength="20" value="${esc(record?.phone || '')}" placeholder="Ej. 7000-0000"></label>
            <label>Objetivo de entrenamiento<select name="goal" required>${options(GOALS, record?.goal)}</select></label>
          </div>
        </fieldset>
        <fieldset class="form-section">
          <legend>Membresía y seguimiento</legend>
          <div class="form-row">
            <label>Plan<select name="plan" required>${options(PLANS, record?.plan)}</select></label>
            <label>Estado de la membresía<select name="status">${options(STATUSES, record?.status ?? 'Activa')}</select></label>
          </div>
          <div class="form-row">
            <label>Cuota ($)<input name="fee" type="number" min="0" step="0.01" value="${esc(record?.fee ?? '')}" placeholder="0.00"></label>
            <label>Entrenador asignado<input name="trainer" maxlength="60" value="${esc(record?.trainer || '')}" placeholder="Ej. Laura Gómez"></label>
          </div>
          <label>Notas de progreso<textarea name="notes" rows="2" maxlength="300" placeholder="Rutina, medidas, lesiones o avances">${esc(record?.notes || '')}</textarea></label>
        </fieldset>
        <footer class="modal-actions">
          <button type="button" id="cancelModal" class="button secondary">Cancelar</button>
          <button type="submit" class="button primary">${record ? 'Guardar cambios' : 'Inscribir socio'}</button>
        </footer>
      </form>
    </dialog>`;
  const dialog = root.querySelector('dialog');
  const close = () => {
    dialog.close();
    root.replaceChildren();
    editingId = null;
    opener?.focus();
  };
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  document.querySelector('#closeModal').onclick = close;
  document.querySelector('#cancelModal').onclick = close;
  dialog.showModal();
  document.querySelector('#memberForm').onsubmit = (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const list = members();
    const wasEditing = Boolean(editingId);
    if (editingId) {
      const index = list.findIndex(x => x.id === editingId && x.owner === activeUser.email);
      if (index < 0) return close();
      list[index] = { ...list[index], ...data, updatedAt: Date.now() };
    } else {
      list.push({ id: crypto.randomUUID(), owner: activeUser.email, ...data, createdAt: Date.now(), updatedAt: Date.now() });
    }
    saveMembers(list);
    close();
    renderDashboard();
    showToast(wasEditing ? 'Cambios guardados correctamente.' : 'Socio inscrito correctamente.');
  };
}

function deleteRecord(id) {
  const record = userMembers().find(x => x.id === id);
  if (!record || !confirm(`¿Eliminar al socio “${record.member}”?`)) return;
  saveMembers(members().filter(x => !(x.id === id && x.owner === activeUser.email)));
  renderDashboard();
  showToast('Socio eliminado.');
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 2600);
}

function start() {
  const session = safeRead(STORE_SESSION, null);
  const user = session && users().find(x => x.email === session.email);
  if (user) { activeUser = { name: user.name, email: user.email }; renderDashboard(); }
  else renderAuth();
}

start();
