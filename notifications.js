(function () {
  function render(){
    const settings=TrackStorage.read('notificationSettings');
    const notifications=TrackStorage.read('notifications');
    document.getElementById('notifications').innerHTML=`<div class="page-heading"><div><h2>Benachrichtigungen</h2><p>Lokale Hinweise werden hier gesammelt.</p></div><button class="secondary-button" id="notification-clear">Alle löschen</button></div>
      <article class="card"><div class="card-head"><h3>Browser-Benachrichtigungen</h3><label class="toggle"><input id="browser-notifications" type="checkbox" ${settings.browser?'checked':''}><span></span></label></div><p class="metric-detail">Optional. Ohne Backend sind zuverlässige Hintergrundbenachrichtigungen nicht möglich.</p></article>
      <div class="card" style="margin-top:16px">${notifications.length?notifications.map(n=>`<div class="notification-row"><span class="badge">${TrackApp.escapeHTML(n.type||'Hinweis')}</span><div><strong>${TrackApp.escapeHTML(n.title)}</strong><p class="metric-detail">${TrackApp.escapeHTML(n.text)}</p></div></div>`).join(''):`<div class="empty-state">${TrackApp.icon('bell')}<p>Keine neuen Benachrichtigungen.</p></div>`}</div>`;
    document.getElementById('notification-clear').onclick=()=>{TrackStorage.write('notifications',[]);render();TrackApp.toast('Benachrichtigungen gelöscht')};
    document.getElementById('browser-notifications').onchange=async e=>{
      if(e.target.checked){
        if(!('Notification' in window)){e.target.checked=false;TrackApp.toast('Browser unterstützt keine Benachrichtigungen','error');return}
        const permission=await Notification.requestPermission();if(permission!=='granted'){e.target.checked=false;TrackApp.toast('Berechtigung wurde nicht erteilt','error');return}
      }
      settings.browser=e.target.checked;TrackStorage.write('notificationSettings',settings);TrackApp.toast(e.target.checked?'Browser-Benachrichtigungen aktiviert':'Browser-Benachrichtigungen deaktiviert');
    };
  }
  window.addEventListener('trackcard:navigate',e=>{if(e.detail.view==='notifications')render()});
})();
