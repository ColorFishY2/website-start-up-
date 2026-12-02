(function () {
  function render(){
    const favorites=TrackStorage.read('stops');
    document.getElementById('stops').innerHTML=`<div class="page-heading"><div><h2>Haltestellen</h2><p>Suche im Raum Itzehoe oder in einer anderen Stadt.</p></div></div>
      <article class="card"><form id="stop-form" class="form-grid"><div class="field full"><label>Haltestelle suchen</label><input id="stop-search" value="Itzehoe" required></div><div class="field full"><button class="primary-button" type="submit">Haltestellen suchen</button></div></form><p id="stop-status" class="metric-detail"></p><div id="stop-results" class="grid grid-2" style="margin-top:14px"></div></article>
      <article class="card" style="margin-top:16px"><div class="card-head"><h3>Favoriten</h3><span class="badge">DEMO-DATEN</span></div><div id="stop-favorites">${favorites.length?favorites.map(s=>`<div class="list-row"><div><strong>${TrackApp.escapeHTML(s.name)}</strong><p class="metric-detail">${s.demo?'Beispielhaltestelle · ':''}${TrackApp.escapeHTML(s.id)}</p></div><button class="icon-button" data-remove-stop="${TrackApp.escapeHTML(s.id)}">${TrackApp.icon('trash')}</button></div>`).join(''):'<p class="metric-detail">Noch keine Haltestellen favorisiert.</p>'}</div></article>`;
    document.getElementById('stop-form').onsubmit=search;
    requestAnimationFrame(()=>search());
  }
  async function search(e){
    e?.preventDefault();const q=document.getElementById('stop-search').value.trim(),status=document.getElementById('stop-status'),results=document.getElementById('stop-results');
    status.textContent='Suche läuft …';
    try{const stops=await TrackAPI.locations(q);status.textContent=`${stops.length} Haltestellen gefunden`;results.innerHTML=stops.filter(s=>s.type==='stop'||s.id).map(s=>`<article class="card stop-card"><div class="card-head"><h3>${TrackApp.escapeHTML(s.name)}</h3><button class="icon-button" data-favorite-stop="${TrackApp.escapeHTML(s.id)}" aria-label="Als Favorit speichern">${TrackApp.icon('pin')}</button></div><p class="metric-detail">Ort: ${TrackApp.escapeHTML(s.location?.address||s.location?.name||'Nicht angegeben')}</p><button class="secondary-button" data-departures="${TrackApp.escapeHTML(s.id)}">Abfahrten anzeigen</button><div class="departures" id="departures-${TrackApp.escapeHTML(s.id)}"></div></article>`).join('');
      document.querySelectorAll('[data-favorite-stop]').forEach(b=>b.onclick=()=>{const s=stops.find(x=>String(x.id)==b.dataset.favoriteStop);if(s){const fav=TrackStorage.read('stops');if(!fav.some(x=>x.id===s.id)){fav.push({id:s.id,name:s.name});TrackStorage.write('stops',fav);render();TrackApp.toast('Haltestelle gespeichert')}}});
      document.querySelectorAll('[data-departures]').forEach(b=>b.onclick=()=>loadDepartures(b.dataset.departures));
    }catch(error){status.textContent='Live-Suche nicht erreichbar · Beispielhaltestellen werden angezeigt';results.innerHTML=`<article class="card stop-card"><div class="card-head"><h3>Itzehoe Bahnhof</h3><span class="badge">DEMO</span></div><p class="metric-detail">Beispielstandort · Live-Daten nicht verfügbar</p><div class="departure-row"><strong>RE</strong><span>Richtung Hamburg</span><b>07:38 <small>pünktlich</small></b></div><div class="departure-row"><strong>5900</strong><span>Richtung ZOB</span><b>07:42 <small>+4 min</small></b></div></article><article class="card stop-card"><div class="card-head"><h3>Itzehoe ZOB</h3><span class="badge">DEMO</span></div><p class="metric-detail">Beispielstandort · Live-Daten nicht verfügbar</p><div class="departure-row"><strong>5901</strong><span>Richtung Moorrege</span><b>07:45 <small>pünktlich</small></b></div><div class="departure-row"><strong>5902</strong><span>Richtung Nord</span><b>07:51 <small>+2 min</small></b></div></article>`}
  }
  async function loadDepartures(id){
    const el=document.getElementById('departures-'+id);if(!el)return;
    el.textContent='Lade Abfahrten …';
    try{const data=await TrackAPI.departures(id);el.innerHTML=(data.departures||[]).slice(0,8).map(d=>`<div class="departure-row"><strong>${TrackApp.escapeHTML(d.line?.name||'Linie')}</strong><span>${TrackApp.escapeHTML(d.direction||'')}</span><b>${TrackApp.formatTime(new Date(d.when||d.plannedWhen||Date.now()))}${d.delay?` <small>+${Math.round(d.delay/60)} min</small>`:''}</b></div>`).join('')||'<p class="metric-detail">Keine Abfahrten gemeldet.</p>'}catch(error){el.textContent='Abfahrten konnten nicht geladen werden.'}
  }
  window.addEventListener('trackcard:navigate',e=>{if(e.detail.view==='stops')render()});
})();
