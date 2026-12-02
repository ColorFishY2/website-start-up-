(function () {
  let favoriteRoutes = TrackStorage.read('routes');
  function render() {
    document.getElementById('routes').innerHTML = `
      <div class="page-heading"><div><h2>Routenplaner</h2><p>Öffentliche Verbindungen über transport.rest suchen.</p></div></div>
      <article class="card"><form id="route-form" class="form-grid">
        <div class="field"><label for="route-from">Startpunkt</label><input id="route-from" list="route-from-list" value="Itzehoe" required><datalist id="route-from-list"></datalist></div>
        <div class="field"><label for="route-to">Ziel</label><input id="route-to" list="route-to-list" value="Itzehoe Bahnhof" required><datalist id="route-to-list"></datalist></div>
        <div class="field"><label for="route-time">Abfahrtszeit</label><input id="route-time" type="datetime-local"></div>
        <div class="field" style="justify-content:flex-end"><button class="primary-button" type="submit">Verbindungen suchen</button></div>
      </form><p id="route-status" class="metric-detail" style="margin-top:14px"></p></article>
      <div id="route-results" style="margin-top:16px"></div>
      <div id="route-favorites" style="margin-top:16px"></div>`;
    const now = new Date(); now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
    document.getElementById('route-time').value=now.toISOString().slice(0,16);
    ['route-from','route-to'].forEach(id=>document.getElementById(id).addEventListener('input',async e=>{
      if(e.target.value.length<3)return;
      try{const data=await TrackAPI.locations(e.target.value);const list=document.getElementById(id+'-list');list.innerHTML=data.map(x=>`<option value="${TrackApp.escapeHTML(x.name)}"></option>`).join('')}catch(_){}
    }));
    document.getElementById('route-form').onsubmit=search;
    renderFavorites();
  }
  async function search(event){
    event?.preventDefault();
    const from=document.getElementById('route-from').value.trim(),to=document.getElementById('route-to').value.trim(),time=document.getElementById('route-time').value;
    const status=document.getElementById('route-status'),results=document.getElementById('route-results');
    status.textContent='Verbindungen werden gesucht …';results.innerHTML='';
    try{
      const [fromLocations,toLocations]=await Promise.all([TrackAPI.locations(from),TrackAPI.locations(to)]);
      if(!fromLocations.length||!toLocations.length)throw new Error('Start oder Ziel wurde nicht gefunden.');
      const data=await TrackAPI.journeys(fromLocations[0].id,toLocations[0].id,time?new Date(time).toISOString():null);
      status.textContent=`${data.journeys?.length||0} Verbindungen gefunden`;
      results.innerHTML=`<div class="grid">${(data.journeys||[]).map((j,i)=>{
        const legs=j.legs||[],start=legs[0]?.plannedDeparture||j.departure,first=legs[0],last=legs.at(-1);
        const end=last?.plannedArrival||j.arrival,duration=j.duration?Math.round(j.duration/60000):null;
        return `<article class="card route-result"><div class="card-head"><h3>${TrackApp.formatTime(new Date(start))} – ${TrackApp.formatTime(new Date(end))}</h3><span class="badge">${duration?duration+' Min.':'Live-Dauer'}</span></div>
          <p>${legs.map(l=>`${TrackApp.escapeHTML(l.line?.name||l.mode||'Fußweg')}`).join(' → ')}</p><div class="status-row"><span class="metric-detail">${Math.max(legs.length-1,0)} Umstieg(e) · ${TrackApp.escapeHTML(first?.origin?.name||from)} → ${TrackApp.escapeHTML(last?.destination?.name||to)}</span><button class="secondary-button" data-route="${i}">Favorit speichern</button></div></article>`;
      }).join('')}</div>`;
      document.querySelectorAll('[data-route]').forEach(button=>button.onclick=()=>{
        const j=(data.journeys||[])[Number(button.dataset.route)];
        if(!favoriteRoutes.some(r=>r.id===j.id)){favoriteRoutes.push({id:j.id||crypto.randomUUID(),from,to,time:startValue(j),journey:j});TrackStorage.write('routes',favoriteRoutes);renderFavorites();TrackApp.toast('Route als Favorit gespeichert');}
        else TrackApp.toast('Diese Route ist bereits gespeichert');
      });
    }catch(error){status.textContent='Live-Verbindungen nicht erreichbar · Beispiele werden angezeigt';status.style.color='var(--muted)';results.innerHTML=`<div class="grid grid-2"><article class="card route-result"><div class="card-head"><h3>07:28 – 08:02</h3><span class="badge">DEMO</span></div><p>Bus 5900 → Zu Fuß → Zug 980</p><div class="status-row"><span class="metric-detail">1 Umstieg · 34 Minuten</span><button class="secondary-button" data-demo-route="5900">Als Favorit speichern</button></div></article><article class="card route-result"><div class="card-head"><h3>07:42 – 08:16</h3><span class="badge">DEMO</span></div><p>Bus 5901 → Zu Fuß</p><div class="status-row"><span class="metric-detail">0 Umstiege · 34 Minuten</span><button class="secondary-button" data-demo-route="5901">Als Favorit speichern</button></div></article></div>`;
      document.querySelectorAll('[data-demo-route]').forEach(button=>button.onclick=()=>{if(!favoriteRoutes.some(r=>r.id==='demo-'+button.dataset.demoRoute)){favoriteRoutes.push({id:'demo-'+button.dataset.demoRoute,from,to,time:new Date().toISOString(),demo:true});TrackStorage.write('routes',favoriteRoutes);renderFavorites();TrackApp.toast('Demo-Route gespeichert')}else TrackApp.toast('Diese Demo-Route ist bereits gespeichert')});
    }
  }
  function startValue(j){return j.departure||j.legs?.[0]?.plannedDeparture||'';}
  function renderFavorites(){
    favoriteRoutes=TrackStorage.read('routes');
    const el=document.getElementById('route-favorites');if(!el)return;
    el.innerHTML=`<article class="card"><div class="card-head"><h3>Gespeicherte Favoriten</h3><span class="badge">${favoriteRoutes.some(r=>r.demo)?'DEMO-DATEN':'LOKAL'}</span></div>${favoriteRoutes.length?favoriteRoutes.map(r=>`<div class="list-row"><div><strong>${TrackApp.escapeHTML(r.from)} → ${TrackApp.escapeHTML(r.to)}</strong><p class="metric-detail">${r.demo?'Beispielroute · ':''}${TrackApp.escapeHTML(r.time?TrackApp.formatTime(new Date(r.time)):'Ohne Uhrzeit')}</p></div><button class="icon-button" data-remove-route="${TrackApp.escapeHTML(r.id)}" aria-label="Favorit löschen">${TrackApp.icon('trash')}</button></div>`).join(''):'<div class="empty-state"><p>Noch keine Favoriten gespeichert.</p></div>'}</article>`;
    document.querySelectorAll('[data-remove-route]').forEach(b=>b.onclick=()=>{favoriteRoutes=favoriteRoutes.filter(r=>r.id!==b.dataset.removeRoute);TrackStorage.write('routes',favoriteRoutes);renderFavorites();TrackApp.toast('Favorit gelöscht')});
  }
  window.addEventListener('trackcard:navigate',e=>{if(e.detail.view==='routes')render()});
})();
