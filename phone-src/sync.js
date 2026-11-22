/* ================= Sync with the presentation screen (Firebase when online) ================= */
const SYNC = (function(){
  let room = null, online = false;
  const C = window.GTT_CONFIG;
  try {
    if (C && C.FIREBASE && window.firebase) {
      if (!firebase.apps.length) firebase.initializeApp(C.FIREBASE);
      const db = firebase.database();
      room = db.ref('rooms/' + C.ROOM);
      db.ref('.info/connected').on('value', s => { online = !!s.val(); });
    }
  } catch (e) { room = null; }
  const id = 'g' + guest;
  return {
    join(){ try { if (room) room.child('people/' + id).update({ name:'Guest ' + guest, app:2, t: firebase.database.ServerValue.TIMESTAMP }); } catch (e) {} },
    submit(e){
      const entry = { no:e.no, name:e.name, cfg:e.cfg, guest:'Guest ' + guest, lang:LANG, t:Date.now() };
      try { if (room) room.child('works').push(entry); } catch (err) {}
      try { if (window.parent !== window) window.parent.postMessage({ gttWork: entry }, '*'); } catch (err) {}
    },
    get live(){ return !!room && online; }
  };
})();
window.onDIYSubmit = e => SYNC.submit(e);
