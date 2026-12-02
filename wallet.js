(function () {
  const catalog = {
    single:{name:'Einzelfahrt',duration:0}, day:{name:'Tagesticket',duration:1}, month:{name:'Monatsticket',duration:30},
    student:{name:'Schülerticket',duration:30}, id:{name:'Demo-Schülerausweis',duration:365}
  };
  function dateValue(date){ return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
  function addDays(value,days){ const d=new Date(value+'T12:00:00'); d.setDate(d.getDate()+days); return dateValue(d); }
  function qr(card){ const value=encodeURIComponent(card.id+' DEMO'); return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${value}`; }
  function render(){
    let cards=TrackStorage.read('cards');
    document.getElementById('wallet').innerHTML=`<div class="page-heading"><div><h2>Dein Wallet</h2><p>Alle Karten bleiben lokal in diesem Browser gespeichert.</p></div><button class="primary-button" id="add-card">+ Karte hinzufügen</button></div>
      ${cards.length?`<div class="grid grid-3">${cards.map(card=>`
      <article class="card wallet-card ${card.status==='archived'?'archived':''}">
        <div class="card-head"><span class="badge ${card.status==='archived'?'danger':''}">${card.status==='archived'?'ARCHIVIERT':'DEMO'}</span><strong>${TrackApp.escapeHTML(catalog[card.type]?.name||card.name||'Karte')}</strong></div>
        <h3>${TrackApp.escapeHTML(card.owner||'Demo-Nutzer')}</h3><p class="metric-detail">${TrackApp.escapeHTML(card.school||'Kein Schuleintrag')}</p>
        <p>Gültig bis <strong>${TrackApp.escapeHTML(card.endDate||'—')}</strong></p>
        <div class="card-actions"><button class="secondary-button" data-edit="${TrackApp.escapeHTML(card.id)}">Bearbeiten</button><button class="secondary-button" data-open="${TrackApp.escapeHTML(card.id)}">Vollbild</button><button class="icon-button" data-delete="${TrackApp.escapeHTML(card.id)}" aria-label="Karte löschen">${TrackApp.icon('trash')}</button></div>
      </article>`).join('')}</div>`:`<div class="card empty-state">${TrackApp.icon('wallet')}<h3>Dein Wallet ist leer</h3><p>Füge eine Demo-Karte hinzu.</p></div>`}`;
    document.getElementById('add-card').onclick=()=>openForm();
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{cards=cards.filter(c=>c.id!==b.dataset.delete);TrackStorage.write('cards',cards);render();TrackApp.toast('Karte gelöscht');});
    document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(cards.find(c=>c.id===b.dataset.edit)));
    document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const c=cards.find(x=>x.id===b.dataset.open);openCard(c)});
  }
  function openCard(card){
    TrackApp.modal(`<div class="card modal-card"><button class="modal-close" id="modal-close" aria-label="Schließen">×</button><span class="badge">DEMO</span><h2>${TrackApp.escapeHTML(catalog[card.type]?.name||card.name)}</h2><h3>${TrackApp.escapeHTML(card.owner||'Demo-Nutzer')}</h3><p>${TrackApp.escapeHTML(card.school||'')}</p><p>Gültig bis ${TrackApp.escapeHTML(card.endDate||'—')}</p><img class="qr" src="${qr(card)}" alt="Demo-QR-Code"><p class="metric-detail">Keine gültige Fahrkarte oder offizieller Ausweis</p></div>`);
    document.getElementById('modal-close').onclick=TrackApp.closeModal;
  }
  function openForm(card){
    const profile=TrackStorage.read('profile');
    const today=dateValue(new Date());
    TrackApp.modal(`<div class="page-heading"><div><h2>${card?'Karte bearbeiten':'Karte hinzufügen'}</h2><p>Alle Karten sind dauerhaft als DEMO gekennzeichnet.</p></div></div><form id="card-form" class="form-grid">
      <div class="field"><label for="card-type">Kartentyp</label><select id="card-type">${Object.entries(catalog).map(([k,v])=>`<option value="${k}" ${card?.type===k?'selected':''}>${v.name}</option>`).join('')}</select></div>
      <div class="field"><label for="card-owner">Name</label><input id="card-owner" required maxlength="60" value="${TrackApp.escapeHTML(card?.owner||profile.name||'')}"></div>
      <div class="field"><label for="card-school">Schule</label><input id="card-school" required maxlength="80" value="${TrackApp.escapeHTML(card?.school||profile.school||'')}"></div>
      <div class="field"><label for="card-start">Gültig ab</label><input id="card-start" type="date" required value="${card?.startDate||today}"></div>
      <div class="field full"><label for="card-active"><input id="card-active" type="checkbox" ${card?.active!==false?'checked':''}> Als aktive Karte hervorheben</label></div>
      <div class="field full"><button class="primary-button" type="submit">${card?'Änderungen speichern':'Demo-Karte erstellen'}</button></div>
    </form><button class="secondary-button" id="card-cancel" style="margin-top:8px">Abbrechen</button>`);
    document.getElementById('card-cancel').onclick=TrackApp.closeModal;
    document.getElementById('card-form').onsubmit=e=>{
      e.preventDefault();let cards=TrackStorage.read('cards');const type=document.getElementById('card-type').value;const start=document.getElementById('card-start').value;
      const item={id:card?.id||crypto.randomUUID(),type,name:catalog[type].name,owner:document.getElementById('card-owner').value.trim(),school:document.getElementById('card-school').value.trim(),startDate:start,endDate:addDays(start,catalog[type].duration),active:document.getElementById('card-active').checked,status:'active'};
      if(item.active) cards.forEach(c=>c.active=false);
      if(card) cards=cards.map(c=>c.id===card.id?item:c); else cards.push(item);
      TrackStorage.write('cards',cards);TrackApp.closeModal();render();TrackApp.toast('Demo-Karte gespeichert');
    };
  }
  window.addEventListener('trackcard:navigate',e=>{if(e.detail.view==='wallet')render();if(e.detail.view==='shop')renderShop();});
  function renderShop(){
    const items=[['single','Einzelfahrt','Flexibel','1,50 €'],['day','Tagesticket','Beliebt','4,90 €'],['month','Monatsticket','30 Tage','29,00 €']];
    document.getElementById('shop').innerHTML=`<div class="page-heading"><div><h2>Ticket-Shop</h2><p>Demonstrationspreise – keine Zahlung oder Bestellung.</p></div></div><div class="grid grid-3">${items.map(([type,name,label,price])=>`<article class="card"><span class="badge">${label}</span><h2>${name}</h2><p class="metric-detail">Demo-Ticket zur Ansicht im Wallet</p><strong class="metric-value">${price}</strong><button class="primary-button" data-shop="${type}">Demo auswählen</button></article>`).join('')}</div>`;
    document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{TrackApp.navigate('wallet');setTimeout(()=>openForm({type:b.dataset.shop,owner:'',school:'',startDate:dateValue(new Date()),active:true}),50)});
  }
  window.TrackWallet={render,openForm};
})();
