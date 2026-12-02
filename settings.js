(function () {
  function render() {
    const profile = TrackStorage.read('profile');
    const settings = document.getElementById('settings');
    settings.innerHTML = `
      <div class="page-heading">
        <div><h2>Einstellungen</h2><p>Profil, Darstellung und lokale Daten verwalten.</p></div>
      </div>
      <article class="card">
        <div class="card-head"><h3>Benutzerprofil</h3></div>
        <form id="profile-form" class="form-grid">
          <div class="field"><label for="profile-name">Vor- und Nachname</label><input id="profile-name" maxlength="80" value="${TrackApp.escapeHTML(profile.name || '')}"></div>
          <div class="field"><label for="profile-school">Schule</label><input id="profile-school" maxlength="80" value="${TrackApp.escapeHTML(profile.school || '')}"></div>
          <div class="field full"><label>Bevorzugte Verkehrsmittel</label>
            <div class="checkbox-row">
              <label><input type="checkbox" name="mode" value="bus" ${(profile.preferences || []).includes('bus') ? 'checked' : ''}> Bus</label>
              <label><input type="checkbox" name="mode" value="train" ${(profile.preferences || []).includes('train') ? 'checked' : ''}> Zug</label>
            </div>
          </div>
          <div class="field"><label for="theme-setting">Darstellung</label>
            <select id="theme-setting">
              <option value="system" ${profile.theme === 'system' ? 'selected' : ''}>Systemdesign</option>
              <option value="light" ${profile.theme === 'light' ? 'selected' : ''}>Light Mode</option>
              <option value="dark" ${profile.theme === 'dark' ? 'selected' : ''}>Dark Mode</option>
            </select>
          </div>
          <div class="field" style="justify-content:flex-end"><button class="primary-button" type="submit">Profil speichern</button></div>
        </form>
      </article>
      <article class="card" style="margin-top:16px">
        <div class="card-head"><h3>Lokale Daten</h3></div>
        <p class="metric-detail">Wallet, Schulwege, Fahrten, Favoriten und Einstellungen werden nur in diesem Browser gespeichert.</p>
        <div class="card-actions" style="margin-top:14px">
          <button class="secondary-button" id="export-data">Lokale Daten exportieren</button>
          <button class="danger-button" id="clear-data">Lokale Daten löschen</button>
        </div>
      </article>`;

    document.getElementById('profile-form').addEventListener('submit', event => {
      event.preventDefault();
      const updated = {
        name: document.getElementById('profile-name').value.trim(),
        school: document.getElementById('profile-school').value.trim(),
        preferences: [...document.querySelectorAll('[name="mode"]:checked')].map(input => input.value),
        theme: document.getElementById('theme-setting').value
      };
      TrackStorage.write('profile', updated);
      TrackApp.applyTheme(updated.theme);
      TrackApp.updateProfile();
      TrackApp.toast('Einstellungen gespeichert');
    });

    document.getElementById('export-data').addEventListener('click', exportData);
    document.getElementById('clear-data').addEventListener('click', confirmClear);
  }

  function exportData() {
    const data = {
      profile: TrackStorage.read('profile'),
      cards: TrackStorage.read('cards'),
      schoolWays: TrackStorage.read('schoolWays'),
      routes: TrackStorage.read('routes'),
      stops: TrackStorage.read('stops'),
      trips: TrackStorage.read('trips'),
      notifications: TrackStorage.read('notifications')
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'trackcard-daten.json';
    anchor.click();
    URL.revokeObjectURL(url);
    TrackApp.toast('Daten exportiert');
  }

  function confirmClear() {
    const markup = '<h2>Lokale Daten löschen?</h2>' +
      '<p>Wallet, Schulwege, Fahrten und Einstellungen werden unwiderruflich aus diesem Browser entfernt.</p>' +
      '<div class="card-actions"><button class="danger-button" id="confirm-clear">Alle Daten löschen</button>' +
      '<button class="secondary-button" id="cancel-clear">Abbrechen</button></div>';
    TrackApp.modal(markup);
    document.getElementById('confirm-clear').addEventListener('click', () => {
      TrackStorage.clear();
      location.reload();
    });
    document.getElementById('cancel-clear').addEventListener('click', TrackApp.closeModal);
  }

  window.addEventListener('trackcard:navigate', event => {
    if (event.detail.view === 'settings') render();
  });
})();
