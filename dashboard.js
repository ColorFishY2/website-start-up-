(function () {
  function render() {
    const profile = TrackStorage.read('profile');
    const ways = TrackStorage.read('schoolWays');
    const cards = TrackStorage.read('cards');
    const trips = TrackStorage.read('trips');
    const standard = ways.find(way => way.standard) || ways[0];
    const activeCard = cards.find(card => card.active && card.status !== 'archived');
    const now = new Date();
    document.getElementById('dashboard').innerHTML = `
      <div class="hero-card card">
        <div><p class="metric-label">PERSÖNLICHER ÜBERBLICK</p><h2>${profile.name ? `Hallo, ${TrackApp.escapeHTML(profile.name.split(' ')[0])}` : 'Dein Mobilitäts-Dashboard'}</h2><p>${TrackApp.formatDate(now)} · ${TrackApp.formatTime(now)}</p></div>
        <div class="hero-time"><strong>${TrackApp.formatTime(now)}</strong><span>Aktuelle Uhrzeit</span></div>
      </div>
      <div class="grid grid-4" style="margin-top:16px">
        <article class="card"><div class="card-head"><h3>Nächste Verbindung</h3>${TrackApp.icon('clock')}</div><div class="connection-route"><strong>${standard ? TrackApp.escapeHTML(standard.departure || '—') : '—'}</strong><span class="connection-arrow"></span><strong>Live-Suche</strong></div><div class="status-row"><span class="metric-detail">${standard ? TrackApp.escapeHTML(standard.name) : 'Noch kein Schulweg'}</span><button class="text-button" data-go="routes">Routen suchen</button></div></article>
        <article class="card"><div class="card-head"><h3>Aktive Fahrkarte</h3>${TrackApp.icon('ticket')}</div><span class="metric-value">${activeCard ? TrackApp.escapeHTML(activeCard.name) : 'Keine Karte'}</span><span class="metric-detail">${activeCard ? 'Gültig bis ' + TrackApp.escapeHTML(activeCard.endDate) : 'Im Wallet hinzufügen'}</span></article>
        <article class="card"><div class="card-head"><h3>Gespeicherter Schulweg</h3>${TrackApp.icon('school')}</div><span class="metric-value">${ways.length}</span><span class="metric-detail">${standard ? TrackApp.escapeHTML(standard.start + ' → ' + standard.school) : 'Kein Standardweg festgelegt'}</span></article>
        <article class="card"><div class="card-head"><h3>Dokumentierte Fahrten</h3>${TrackApp.icon('chart')}</div><span class="metric-value">${trips.length}</span><span class="metric-detail">Lokale Demo-/Nutzungsdaten</span></article>
      </div>
      <div class="grid grid-2" style="margin-top:16px">
        <article class="card"><div class="card-head"><h3>Schnellzugriff</h3></div><div class="quick-grid">
          <button class="quick-action" data-go="routes">${TrackApp.icon('route')}<span>Neue Route</span></button>
          <button class="quick-action" data-go="live">${TrackApp.icon('track')}<span>Live-Karte</span></button>
          <button class="quick-action" data-go="stops">${TrackApp.icon('pin')}<span>Haltestellen</span></button>
          <button class="quick-action" data-go="wallet">${TrackApp.icon('wallet')}<span>Wallet öffnen</span></button>
        </div></article>
        <article class="card"><div class="card-head"><h3>Mobilitätsübersicht</h3><button class="text-button" data-go="statistics">Details</button></div>
          <div class="grid grid-3"><div><span class="metric-label">Fahrten</span><strong class="metric-value">${trips.length}</strong></div><div><span class="metric-label">Kilometer</span><strong class="metric-value">${trips.reduce((s,t) => s + (Number(t.km)||0), 0).toFixed(1)}</strong></div><div><span class="metric-label">CO₂ gespart</span><strong class="metric-value">${(trips.reduce((s,t) => s + (Number(t.km)||0), 0)*0.12).toFixed(1)} kg</strong></div></div>
        </article>
      </div>`;
    document.querySelectorAll('#dashboard [data-go]').forEach(button => button.addEventListener('click', () => TrackApp.navigate(button.dataset.go)));
  }
  window.addEventListener('trackcard:navigate', event => { if (event.detail.view === 'dashboard') render(); });
  window.TrackDashboard = { render };
})();
