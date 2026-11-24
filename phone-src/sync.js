/* ================= Sync with the presentation screen (Firebase when online) ================= */
function resetLocal(){ localStorage.removeItem('gtt-works'); try { localStorage.removeItem('gtt-aim'); AIM = { ...AIM_DEF }; aiPrefOpen = false; if (page === 'menu') { if (oCatOn === 'ai') oCatOn = CATS[0].id; renderApp(); } } catch (e) {} try { if (page === 'diyName') { renderApp(); applyLangButtons(); } } catch (e) {} }
addEventListener('message', e => { if (e.data && e.data.gttReset) resetLocal(); });
const SYNC = (function(){
  let room = null, online = false, watching = false; const watchers = [], DATA = {};
  const C = window.GTT_CONFIG;
  try {
    if (C && C.FIREBASE && window.firebase) {
      if (!firebase.apps.length) firebase.initializeApp(C.FIREBASE);
      const db = firebase.database();
      room = db.ref('rooms/' + C.ROOM);
      db.ref('.info/connected').on('value', s => { online = !!s.val(); });
      /* the presenter's Reset also resets every phone's daily submission count */
      room.child('resetAt').on('value', s => { const v = String(s.val() || ''); const seen = localStorage.getItem('gtt-resetAt');
        if (v && seen !== null && seen !== v) resetLocal(); localStorage.setItem('gtt-resetAt', v); });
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
    nut(d){
      try { if (room) room.child('people/' + id).update({ name:'Guest ' + guest, app:2, nut:d, t: firebase.database.ServerValue.TIMESTAMP }); } catch (e) {}
      try { if (window.parent !== window) window.parent.postMessage({ gttNut: { id, name:'Guest ' + guest, nut:d } }, '*'); } catch (e) {}
    },
    order(o){ try { if (room) room.child('people/' + id + '/orders').push(o); } catch (e) {} },
    /* manager mode: follow every phone in the room */
    watch(cb){ if (!room) return; watchers.push(cb); if (watching) return; watching = true;
      const fire = () => watchers.forEach(f => { try { f(); } catch (e) {} });
      try { room.child('people').on('value', s => { DATA.people = s.val() || {}; fire(); });
        room.child('works').limitToLast(80).on('value', s => { DATA.works = Object.values(s.val() || {}); fire(); }); } catch (e) {} },
    get data(){ return DATA; },
    get live(){ return !!room && online; }
  };
})();
window.onDIYSubmit = e => SYNC.submit(e);
