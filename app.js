(function () {
  const titles = {
    dashboard: ['Dashboard', 'Dein Schulweg im Überblick'],
    live: ['Live-Karte', 'Aktueller Verkehr in deiner Umgebung'],
    routes: ['Routenplaner', 'Verbindungen für deinen nächsten Weg'],
    school: ['Mein Schulweg', 'Weg und Abfahrt individuell verwalten'],
    stops: ['Haltestellen', 'Abfahrten und Favoriten in deiner Nähe'],
    wallet: ['TrackCard Wallet', 'Digitale Karten lokal verwalten'],
    shop: ['Ticket-Shop', 'Demo-Karten kennenlernen'],
    statistics: ['Statistiken', 'Deine Mobilität in Zahlen'],
    settings: ['Einstellungen', 'Profil und lokale Daten verwalten'],
    notifications: ['Benachrichtigungen', 'Aktuelle Hinweise und Erinnerungen']
  };
  function escapeHTML(value) {
    const node = document.createElement('span');
    node.textContent = String(value ?? '');
    return node.innerHTML;
  }
  function icon(name) { return `<svg aria-hidden="true"><use href="assets/icons.svg#${name}"/></svg>`; }
  function toast(message, type = 'success') {
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    item.textContent = message;
    document.getElementById('toast-region').appendChild(item);
    setTimeout(() => item.remove(), 3800);
  }
  function modal(html) {
    const backdrop = document.getElementById('modal-backdrop');
    document.getElementById('modal').innerHTML = html;
    backdrop.hidden = false;
  }
  function closeModal() { document.getElementById('modal-backdrop').hidden = true; }
  function formatDate(date = new Date()) {
    return new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: '2-digit', month: 'long' }).format(date);
  }
  function formatTime(date) {
    return new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(date);
  }
  function applyTheme(theme) {
    const resolved = theme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
    document.documentElement.dataset.theme = resolved;
    document.querySelector('meta[name="theme-color"]').content = resolved === 'dark' ? '#171d19' : '#f5f4ed';
  }
  function navigate(view) {
    if (!titles[view]) view = 'dashboard';
    document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === view));
    document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    document.getElementById('view-title').textContent = titles[view][0];
    document.getElementById('view-subtitle').textContent = titles[view][1];
    document.title = `TrackCard – ${titles[view][0]}`;
    history.replaceState(null, '', `#${view}`);
    document.getElementById('sidebar').classList.remove('open');
    window.dispatchEvent(new CustomEvent('trackcard:navigate', { detail: { view } }));
  }
  function updateProfile() {
    const profile = TrackStorage.read('profile');
    const name = profile.name?.trim();
    document.getElementById('sidebar-name').textContent = name || 'TrackCard Nutzer';
    document.getElementById('sidebar-avatar').textContent = name ? name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() : 'TC';
  }
  document.getElementById('menu-button').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
  document.getElementById('theme-button').addEventListener('click', () => {
    const profile = TrackStorage.read('profile');
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    profile.theme = next; TrackStorage.write('profile', profile); applyTheme(next);
  });
  document.querySelectorAll('[data-nav]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    navigate(link.dataset.view);
  }));
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.go)));
  document.getElementById('modal-backdrop').addEventListener('click', event => { if (event.target === event.currentTarget) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1)));
  window.TrackApp = { escapeHTML, icon, toast, modal, closeModal, formatDate, formatTime, navigate, applyTheme, updateProfile };
  const profile = TrackStorage.read('profile');
  applyTheme(profile.theme || 'system');
  updateProfile();
  navigate(location.hash.slice(1) || 'dashboard');
})();
