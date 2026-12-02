(function () {
  function render(){
    const trips=TrackStorage.read('trips');
    const km=trips.reduce((sum,t)=>sum+(Number(t.km)||0),0);
    const minutes=trips.length?Math.round(trips.reduce((sum,t)=>sum+(Number(t.minutes)||0),0)/trips.length):0;
    const modes={};
    trips.forEach(t => {
      const mode = t.mode || 'Unbekannt';
      modes[mode] = (modes[mode] || 0) + 1;
    });
    document.getElementById('statistics').innerHTML=`<div class="page-heading"><div><h2>Mobilitätsstatistik</h2><p>${trips.some(t=>t.demo)?'Beispieldaten für die Präsentation · keine echten Nutzerdaten.':'Nur tatsächlich gespeicherte Fahrten werden ausgewertet.'}</p></div><button class="secondary-button" id="add-trip">Fahrt erfassen</button></div>
      <div class="grid grid-4"><article class="card"><span class="metric-label">Dokumentierte Fahrten</span><strong class="metric-value">${trips.length}</strong></article><article class="card"><span class="metric-label">Zurückgelegte Kilometer</span><strong class="metric-value">${km.toFixed(1)} km</strong></article><article class="card"><span class="metric-label">CO₂-Einsparung*</span><strong class="metric-value">${(km*.12).toFixed(1)} kg</strong></article><article class="card"><span class="metric-label">Ø Fahrtdauer</span><strong class="metric-value">${minutes} min</strong></article></div>
      <div class="grid grid-2" style="margin-top:16px"><article class="card"><div class="card-head"><h3>Häufigste Verkehrsmittel</h3></div>${trips.length?Object.entries(modes).map(([mode,count])=>`<div class="stat-row"><span>${TrackApp.escapeHTML(mode)}</span><div class="bar"><i style="width:${count/trips.length*100}%"></i></div><strong>${count}</strong></div>`).join(''):'<div class="empty-state"><p>Noch keine Fahrten dokumentiert.</p></div>'}</article><article class="card"><div class="card-head"><h3>Wöchentliche Übersicht</h3></div><div class="demo-chart">${[1,2,3,4,5,6,7].map((_,i)=>{const h=trips.filter(t=>t.weekDay===i+1).length*28+8;return `<span><i style="height:${trips.length?Math.min(h,130):8}px"></i><small>${['Mo','Di','Mi','Do','Fr','Sa','So'][i]}</small></span>`}).join('')}</div></article></div>
      <p class="metric-detail" style="margin-top:12px">* Die CO₂-Einsparung wird pauschal mit 0,12 kg pro Kilometer gegenüber einer Autofahrt geschätzt und ist keine Echtmessung.</p>`;
    document.getElementById('add-trip').onclick=openTripForm;
  }
  function openTripForm(){
    TrackApp.modal(`<div class="page-heading"><div><h2>Fahrt erfassen</h2><p>Nur eigene Angaben werden gespeichert.</p></div></div><form id="trip-form" class="form-grid"><div class="field"><label>Datum</label><input id="trip-date" type="date" required value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label>Kilometer</label><input id="trip-km" type="number" min="0" max="1000" step=".1" required></div><div class="field"><label>Fahrtdauer in Minuten</label><input id="trip-minutes" type="number" min="1" max="1440" required></div><div class="field"><label>Verkehrsmittel</label><select id="trip-mode"><option>Bus</option><option>Zug</option><option>Bus + Zug</option><option>Zu Fuß</option></select></div><div class="field full"><button class="primary-button" type="submit">Fahrt speichern</button></div></form>`);
    document.getElementById('trip-form').onsubmit=e=>{e.preventDefault();const trips=TrackStorage.read('trips');const date=new Date(document.getElementById('trip-date').value);trips.push({id:crypto.randomUUID(),km:Number(document.getElementById('trip-km').value),minutes:Number(document.getElementById('trip-minutes').value),mode:document.getElementById('trip-mode').value,weekDay:(date.getDay()+6)%7+1,date:date.toISOString()});TrackStorage.write('trips',trips);TrackApp.closeModal();render();TrackApp.toast('Fahrt gespeichert')};
  }
  window.addEventListener('trackcard:navigate',e=>{if(e.detail.view==='statistics')render()});
})();
