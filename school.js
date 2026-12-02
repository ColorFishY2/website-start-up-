(function () {
  function render(){
    const ways=TrackStorage.read('schoolWays');
    document.getElementById('school').innerHTML=`<div class="page-heading"><div><h2>Mein Schulweg</h2><p>Mehrere Wege lokal speichern und einen Standard festlegen.</p></div><button class="primary-button" id="add-way">+ Schulweg hinzufügen</button></div>
      ${ways.length?`<div class="grid grid-2">${ways.map(w=>`<article class="card"><div class="card-head"><h3>${TrackApp.escapeHTML(w.name)}</h3>${w.standard?'<span class="badge">STANDARD</span>':''}</div><p><strong>${TrackApp.escapeHTML(w.start)}</strong> → <strong>${TrackApp.escapeHTML(w.school)}</strong></p><p class="metric-detail">Bevorzugte Abfahrt: ${TrackApp.escapeHTML(w.departure||'—')}</p><div class="card-actions"><button class="secondary-button" data-standard="${TrackApp.escapeHTML(w.id)}">Als Standard</button><button class="icon-button" data-delete-way="${TrackApp.escapeHTML(w.id)}" aria-label="Schulweg löschen">${TrackApp.icon('trash')}</button></div></article>`).join('')}</div>`:'<div class="card empty-state">'+TrackApp.icon('school')+'<h3>Noch kein Schulweg gespeichert</h3><p>Lege deinen ersten Weg fest.</p></div>'}`;
    document.getElementById('add-way').onclick=openForm;
    document.querySelectorAll('[data-delete-way]').forEach(b=>b.onclick=()=>{TrackStorage.write('schoolWays',ways.filter(w=>w.id!==b.dataset.deleteWay));render();TrackApp.toast('Schulweg gelöscht')});
    document.querySelectorAll('[data-standard]').forEach(b=>b.onclick=()=>{const updated=ways.map(w=>({...w,standard:w.id===b.dataset.standard}));TrackStorage.write('schoolWays',updated);render();TrackApp.toast('Standard-Schulweg festgelegt')});
  }
  function openForm(){
    const profile=TrackStorage.read('profile');
    TrackApp.modal(`<div class="page-heading"><div><h2>Schulweg hinzufügen</h2><p>Die Angaben werden nur lokal gespeichert.</p></div></div><form id="way-form" class="form-grid"><div class="field"><label>Bezeichnung</label><input id="way-name" required maxlength="50" placeholder="z. B. Morgens über die Haltestelle"></div><div class="field"><label>Startpunkt</label><input id="way-start" required maxlength="80" placeholder="Adresse oder Haltestelle"></div><div class="field"><label>Ziel / Schule</label><input id="way-school" required maxlength="80" value="${TrackApp.escapeHTML(profile.school||'')}"></div><div class="field"><label>Abfahrtszeit</label><input id="way-departure" type="time" required value="07:30"></div><div class="field full"><button class="primary-button" type="submit">Schulweg speichern</button></div></form>`);
    document.getElementById('way-form').onsubmit=e=>{
      e.preventDefault();const ways=TrackStorage.read('schoolWays');
      const standard = ways.length === 0;
      ways.push({id:crypto.randomUUID(),name:document.getElementById('way-name').value.trim(),start:document.getElementById('way-start').value.trim(),school:document.getElementById('way-school').value.trim(),departure:document.getElementById('way-departure').value,standard});
      TrackStorage.write('schoolWays',ways);TrackApp.closeModal();render();TrackApp.toast('Schulweg gespeichert');
    };
  }
  window.addEventListener('trackcard:navigate',e=>{if(e.detail.view==='school')render()});
})();
