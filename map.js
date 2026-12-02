(function () {
  let map,liveLayer,demoLayer,demoFrame,demoMode=false,liveVehicles=[],timer,renderList;
  function init(){
    if(map){
      map.remove();
      map=null;
      liveLayer=null;
      demoLayer=null;
    }
    map=L.map('bus-map',{zoomControl:false}).setView([53.9228,9.5155],13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
    L.control.zoom({position:'bottomright'}).addTo(map);
    liveLayer=L.layerGroup().addTo(map);demoLayer=L.layerGroup();
  }
  function render(){
    demoMode=false;
    document.getElementById('live').innerHTML=`<div class="page-heading"><div><h2>Live-Verkehr · Itzehoe</h2><p id="live-last">Noch nicht aktualisiert</p></div><div><button class="secondary-button" id="live-refresh">${TrackApp.icon('refresh')} Aktualisieren</button><button class="secondary-button" id="live-expand">Vollbild</button></div></div>
      <article class="card map-card"><div class="map-toolbar"><div class="mode-filters"><button class="secondary-button active" data-mode="bus">Busse</button><button class="secondary-button active" data-mode="train">Züge</button></div><div><button class="secondary-button" id="demo-toggle">Demo-Routen anzeigen</button><button class="secondary-button" id="locate-map">Mein Standort</button></div></div>
      <div class="live-layout"><aside id="live-list" class="live-list"><p class="metric-detail">Echtzeitfahrzeuge werden geladen …</p></aside><div id="bus-map" class="live-map"></div></div><p id="live-status" class="metric-detail"></p></article>`;
    init();
    document.getElementById('live-refresh').onclick=fetchLive;
    document.getElementById('locate-map').onclick=locate;
    document.getElementById('live-expand').onclick=()=>document.querySelector('.map-card').classList.toggle('expanded');
    document.getElementById('demo-toggle').onclick=toggleDemo;
    document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{b.classList.toggle('active');renderVehicles()});
    map.invalidateSize();
    requestAnimationFrame(() => map.invalidateSize({pan:false}));
    setTimeout(() => map.invalidateSize({pan:false}), 300);
    fetchLive();
  }
  async function fetchLive(){
    if(demoMode)return;
    const status=document.getElementById('live-status');status.textContent='Lade Echtzeitdaten …';
    document.getElementById('live').classList.add('loading');
    try{
      const data=await TrackAPI.vehicles(map.getBounds());
      liveVehicles=(data.radar||data||[]).filter(v=>v.location&&v.line);
      if(!liveVehicles.length){
        document.getElementById('live-status').textContent='Keine echten Fahrzeuge gemeldet · Demo-Routen werden angezeigt';
        toggleDemo();
        return;
      }
      document.getElementById('live-last').textContent='Letzte erfolgreiche Aktualisierung: '+new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date());
      status.textContent=`${liveVehicles.length} Fahrzeuge gemeldet`;
      renderVehicles();
    }catch(error){status.textContent='Live-Daten konnten nicht geladen werden · Demo-Routen werden angezeigt';if(!demoMode)toggleDemo()}
    finally{document.getElementById('live').classList.remove('loading')}
  }
  function modeFor(v){const mode=v.line?.mode||'';return mode.includes('train')||mode.includes('suburban')?'train':'bus'}
  function renderVehicles(){
    liveLayer.clearLayers();const allowed=new Set([...document.querySelectorAll('[data-mode].active')].map(b=>b.dataset.mode));
    const visible=liveVehicles.filter(v=>allowed.has(modeFor(v)));
    visible.forEach(v=>{
      const mode=modeFor(v),label=v.line?.name||'Fahrt',destination=v.direction||'Richtung nicht angegeben';
      const icon=L.divIcon({className:'vehicle-marker',html:`<span class="vehicle-icon ${mode}">${mode==='train'?'<svg><use href="assets/icons.svg#train"/></svg>':'<svg><use href="assets/icons.svg#bus"/></svg>'}<b>${TrackApp.escapeHTML(label)}</b></span>`,iconSize:[64,38],iconAnchor:[32,19]});
      L.marker([v.location.latitude,v.location.longitude],{icon,title:`${label} – ${destination}`}).bindPopup(`<strong>${TrackApp.escapeHTML(label)}</strong><br>${TrackApp.escapeHTML(destination)}<br>Modus: ${mode==='train'?'Zug':'Bus'}`).addTo(liveLayer);
    });
    document.getElementById('live-list').innerHTML=visible.length?visible.slice(0,20).map((v,i)=>`<button class="live-list-item" data-live-index="${i}"><span class="vehicle-type">${modeFor(v)==='train'?'Zug':'Bus'}</span><strong>${TrackApp.escapeHTML(v.line?.name||'Fahrt')}</strong><span>${TrackApp.escapeHTML(v.direction||'Keine Richtung')}</span></button>`).join(''):'<p class="metric-detail">Keine Fahrzeuge für die aktuellen Filter gemeldet.</p>';
    document.querySelectorAll('[data-live-index]').forEach(b=>b.onclick=()=>{const v=visible[Number(b.dataset.liveIndex)];if(v)map.setView([v.location.latitude,v.location.longitude],15)});
  }
  function toggleDemo(){
    demoMode=!demoMode;
    document.getElementById('demo-toggle').textContent=demoMode?'Echtzeitdaten anzeigen':'Demo-Routen anzeigen';
    if(demoMode){
      liveLayer.remove();demoLayer.clearLayers();
      const routes=[[[53.925,9.512],[53.918,9.529],[53.906,9.522]],[[53.928,9.492],[53.921,9.515],[53.930,9.539]]];
      routes.forEach((points,i)=>{const line=L.polyline(points,{color:i?'#687f99':'#7f9f3e'}).addTo(demoLayer);const marker=L.circleMarker(points[0],{radius:7,color:'#fff',weight:2,fillColor:i?'#687f99':'#7f9f3e',fillOpacity:1}).bindPopup(`<strong>DEMO-Linie ${i+1}</strong><br>Künstliche Route · keine Echtzeitdaten`).addTo(demoLayer);});
      demoLayer.addTo(map);document.getElementById('live-list').innerHTML='<button class="live-list-item"><span class="vehicle-type">DEMO</span><strong>Demo-Linie 1</strong><span>Künstliche Route</span></button><button class="live-list-item"><span class="vehicle-type">DEMO</span><strong>Demo-Linie 2</strong><span>Künstliche Route</span></button>';document.getElementById('live-status').textContent='Demo-Modus · echte Daten sind getrennt deaktiviert';
    }else{demoLayer.remove();liveLayer.addTo(map);fetchLive()}
  }
  function locate(){
    if(!navigator.geolocation){TrackApp.toast('Standortfunktion wird nicht unterstützt','error');return}
    navigator.geolocation.getCurrentPosition(p=>map.setView([p.coords.latitude,p.coords.longitude],14),()=>TrackApp.toast('Standort konnte nicht bestimmt werden','error'),{timeout:10000});
  }
  window.addEventListener('trackcard:navigate',e=>{
    clearInterval(timer);
    if(e.detail.view==='live'){
      render();
      timer=setInterval(()=>{if(!demoMode)fetchLive()},30000);
    }
  });
})();
