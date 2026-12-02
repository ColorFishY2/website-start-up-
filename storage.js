(function () {
  const PREFIX = 'trackcard.';
  const defaults = {
    profile: { name: '', school: 'Deine Schule', preferences: ['bus', 'train'], theme: 'system' },
    cards: [],
    schoolWays: [],
    routes: [],
    stops: [],
    trips: [],
    notifications: [],
    notificationSettings: { browser: false, delays: true, wallet: true }
  };
  function read(key) {
    try { return JSON.parse(localStorage.getItem(PREFIX + key)) ?? structuredClone(defaults[key] ?? null); }
    catch (_) { return structuredClone(defaults[key] ?? null); }
  }
  function write(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  }
  function remove(key) { localStorage.removeItem(PREFIX + key); }
  function clear() {
    Object.keys(localStorage).filter(key => key.startsWith(PREFIX) || key === 'trackcard-demo-tickets' || key === 'teccard-theme').forEach(key => localStorage.removeItem(key));
    localStorage.setItem(PREFIX + 'presentation-seed-disabled', 'true');
  }
  (function migrateLegacyData() {
    if (!localStorage.getItem(PREFIX + 'cards')) {
      try {
        const oldCards = JSON.parse(localStorage.getItem('trackcard-demo-tickets') || '[]');
        if (Array.isArray(oldCards)) {
          const cards = oldCards.map(card => ({
            id: card.id || crypto.randomUUID(),
            type: card.type || 'day',
            name: card.name || 'Demo-Ticket',
            owner: card.name || '',
            school: card.school || '',
            startDate: card.startDate,
            endDate: card.endDate || '',
            active: card.active !== false,
            status: 'active'
          }));
          write('cards', cards);
        }
      } catch (_) {}
    }
  })();
  (function seedPresentationData() {
    if (localStorage.getItem(PREFIX + 'presentation-seed-disabled')) return;
    if (localStorage.getItem(PREFIX + 'seeded-v1')) return;
    const profile = read('profile');
    write('profile', { ...profile, name: profile.name || 'Alex Beispiel', school: profile.school === 'Deine Schule' ? 'Stormarnschule Itzehoe' : profile.school });
    write('cards', [{
      id: 'demo-card-1', type: 'day', name: 'Tagesticket', owner: 'Alex Beispiel',
      school: 'Stormarnschule Itzehoe', startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 1 * 86400000).toISOString().slice(0, 10),
      active: true, status: 'active', demo: true
    }, {
      id: 'demo-card-2', type: 'student', name: 'Schülerticket', owner: 'Alex Beispiel',
      school: 'Stormarnschule Itzehoe', startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      active: false, status: 'active', demo: true
    }]);
    write('schoolWays', [{
      id: 'demo-way-1', name: 'Standardweg zur Schule', start: 'Itzehoe-Moorrege',
      school: 'Stormarnschule Itzehoe', departure: '07:28', standard: true, demo: true
    }, {
      id: 'demo-way-2', name: 'Alternativer Weg', start: 'Itzehoe-Nord',
      school: 'Stormarnschule Itzehoe', departure: '07:42', standard: false, demo: true
    }]);
    write('routes', [{
      id: 'demo-route-1', from: 'Itzehoe-Moorrege', to: 'Stormarnschule Itzehoe',
      time: new Date().toISOString(), demo: true
    }]);
    write('stops', [
      { id: 'de:01061:1', name: 'Itzehoe Bahnhof', demo: true },
      { id: 'de:01061:2', name: 'Itzehoe ZOB', demo: true }
    ]);
    write('trips', [
      { id: 'demo-trip-1', km: 4.8, minutes: 18, mode: 'Bus', weekDay: 1, date: new Date().toISOString(), demo: true },
      { id: 'demo-trip-2', km: 5.2, minutes: 22, mode: 'Bus + Zug', weekDay: 2, date: new Date().toISOString(), demo: true },
      { id: 'demo-trip-3', km: 4.8, minutes: 19, mode: 'Bus', weekDay: 3, date: new Date().toISOString(), demo: true },
      { id: 'demo-trip-4', km: 6.1, minutes: 25, mode: 'Bus + Zug', weekDay: 4, date: new Date().toISOString(), demo: true }
    ]);
    write('notifications', [
      { id: 'demo-notification-1', type: 'DEMO', title: 'Beispielhinweis: Verbindung verspätet', text: 'Linie 5900 könnte laut Beispieldaten 4 Minuten später fahren.' },
      { id: 'demo-notification-2', type: 'DEMO', title: 'Demo-Karte läuft bald ab', text: 'Das Beispiel-Tagesticket endet morgen.' }
    ]);
    localStorage.setItem(PREFIX + 'seeded-v1', 'true');
  })();
  window.TrackStorage = { read, write, remove, clear };
})();
