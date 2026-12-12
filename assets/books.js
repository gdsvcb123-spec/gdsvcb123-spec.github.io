(function () {
  var CFG = {"apiKey": "AIzaSyAJyaTHgVzF2etBOpsnaen2hOLacaxGgnw", "authDomain": "qamarreads-novels.firebaseapp.com", "projectId": "qamarreads-novels", "storageBucket": "qamarreads-novels.firebasestorage.app", "messagingSenderId": "124145396175", "appId": "1:124145396175:web:c7d091423f90fffbe48aba"};
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? {
    coins: 'عملات', earn: 'اكسب عملات', signin: 'سجّل الدخول', needsign: 'سجّل الدخول بحساب جوجل لتكسب العملات وتفتح الكتب.', unlock: 'افتح الكتاب', cancel: 'إلغاء', have: 'رصيدك', need: 'تحتاج إلى', more: 'عملة إضافية', locked: 'كتاب مقفل', open: 'اقرأ', unlocked: 'مفتوح', pages: 'صفحات', ofp: 'من', end: 'النهاية', start: 'ابدأ القراءة', close: 'إغلاق', prev: 'السابق', next: 'التالي', unlockq: 'هل تريد فتح هذا الكتاب؟', err: 'تعذر الاتصال. حاول لاحقاً.', errnet: 'تعذر الوصول إلى الخادم. تحقق من اتصالك وحاول مجدداً.', tasks: 'المهام والعملات', claim: 'استلم', done: 'تم', tbal: 'رصيدك الحالي', virt: 'العملات افتراضية داخل الموقع فقط، ولا علاقة لها بالمال الحقيقي.', tshop: 'اذهب إلى الكتب',
    t_signin: ['أول تسجيل دخول', 'سجّل الدخول إلى حسابك'], t_read5: ['اقرأ 5 روايات', 'افتح فصلاً من 5 روايات مختلفة'], t_read15: ['اقرأ 15 رواية', 'افتح فصلاً من 15 رواية مختلفة'], t_ch10: ['اقرأ 10 فصول', 'اقرأ 10 فصول في المجموع'], t_lib3: ['أضف 3 روايات إلى مكتبتك', 'احفظ 3 روايات'], t_cmt: ['اكتب تعليقاً', 'شارك رأيك في رواية']
  } : {
    coins: 'coins', earn: 'Earn coins', signin: 'Sign in', needsign: 'Sign in with Google to earn coins and unlock books.', unlock: 'Unlock book', cancel: 'Cancel', have: 'You have', need: 'You need', more: 'more coins', locked: 'Locked book', open: 'Read', unlocked: 'Unlocked', pages: 'pages', ofp: 'of', end: 'The End', start: 'Start reading', close: 'Close', prev: 'Previous', next: 'Next', unlockq: 'Unlock this book?', err: 'Could not connect. Try again later.', errnet: 'Could not reach the server. Check your connection and try again.', tasks: 'Tasks and coins', claim: 'Claim', done: 'Done', tbal: 'Your balance', virt: 'Coins are a virtual in-site currency only. They have nothing to do with real money.', tshop: 'Go to the books',
    t_signin: ['First sign-in', 'Sign in to your account'], t_read5: ['Read 5 novels', 'Open a chapter of 5 different novels'], t_read15: ['Read 15 novels', 'Open a chapter of 15 different novels'], t_ch10: ['Read 10 chapters', 'Read 10 chapters in total'], t_lib3: ['Save 3 novels', 'Add 3 novels to your library'], t_cmt: ['Write a comment', 'Share your thoughts on a novel']
  };
  var TASKS = [['signin', 20], ['read5', 100], ['ch10', 40], ['lib3', 30], ['cmt', 20], ['read15', 250]];
  var base = AR ? '/ar' : '';
  var G = '/assets/vendor/';
  var shelf = document.getElementById('books'), card = document.getElementById('coins-card');
  if (!shelf && !card) return;
  var fb = null, user = null, W = { coins: 0, claimed: [], unlocked: [] }, data = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function mkAuth(a, app) {
    try { return a.initializeAuth(app, { persistence: [a.indexedDBLocalPersistence, a.browserLocalPersistence, a.browserSessionPersistence], popupRedirectResolver: a.browserPopupRedirectResolver }); } catch (e) { return a.getAuth(app); }
  }
  var GIS = null;
  function loadGis() {
    if (GIS) return GIS;
    GIS = new Promise(function (res, rej) { var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = function () { res(window.google); }; sc.onerror = rej; document.head.appendChild(sc); });
    return GIS;
  }
  function viaFirebase(s) {
    var pr = new s.a.GoogleAuthProvider(); pr.setCustomParameters({ prompt: 'select_account' });
    return s.a.signInWithPopup(s.auth, pr).catch(function (e) {
      var c = e && e.code;
      if (c === 'auth/popup-blocked' || c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' || c === 'auth/operation-not-supported-in-this-environment') { return s.a.signInWithRedirect(s.auth, pr); }
      throw e;
    });
  }
  function doSignIn(s) {
    return loadGis().catch(function () {}).then(function () { return doSignIn2(s); });
  }
  function doSignIn2(s) {
    if (!(window.google && window.google.accounts && window.google.accounts.oauth2)) return viaFirebase(s);
    return new Promise(function (res, rej) {
      var tc = window.google.accounts.oauth2.initTokenClient({
        client_id: '124145396175-nuf1p306g6e83fip00e4f1jevapusirm.apps.googleusercontent.com', scope: 'openid email profile', prompt: 'select_account',
        callback: function (r) {
          if (!r || !r.access_token) { viaFirebase(s).then(res, rej); return; }
          s.a.signInWithCredential(s.auth, s.a.GoogleAuthProvider.credential(null, r.access_token)).then(res, function () { viaFirebase(s).then(res, rej); });
        },
        error_callback: function () { viaFirebase(s).then(res, rej); }
      });
      tc.requestAccessToken();
    });
  }
  function load() {
    if (fb) return fb;
    fb = Promise.all([import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')]).then(function (m) {
      var app;
      try { app = m[0].getApp(); } catch (e) { app = m[0].initializeApp(CFG); }
      var o = { a: m[1], f: m[2], auth: mkAuth(m[1], app), db: m[2].getFirestore(app) }; m[1].getRedirectResult(o.auth).catch(function () {}); return o;
    });
    return fb;
  }
  function werr(e) { var c = e && (e.code || e.message) || ''; console.warn('wallet error:', c, e); return (c === 'permission-denied' ? T.err + ' (sign-in expired; sign in again)' : T.errnet) + ' [' + c + ']'; }
  function retry(fn) { return fn().catch(function (e) { var c = e && e.code; if (c === 'unavailable' || c === 'deadline-exceeded' || c === 'resource-exhausted' || c === 'aborted') { return new Promise(function (r) { setTimeout(r, 2000); }).then(fn); } throw e; }); }
  function wref(s) { return s.f.doc(s.db, 'users', user.uid, 'wallet', 'main'); }
  function readWallet(s) {
    return s.f.getDoc(wref(s)).then(function (d) { var v = d.exists() ? d.data() : {}; W = { coins: v.coins || 0, claimed: v.claimed || [], unlocked: v.unlocked || [] }; });
  }
  function signIn() { load().then(function (s) { return doSignIn(s); }).catch(function () {}); }
  var COIN = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f0c04f" stroke="#a8761c" stroke-width="1.5"/><circle cx="10" cy="10" r="5.6" fill="none" stroke="#a8761c" stroke-width="1.2"/></svg>';
  function ico(svg, cls) { var s = el('span', cls); s.innerHTML = svg; return s; }
  function coverEl(b) {
    var d = '/assets/books/' + b.dir + '/', full = !!b.coverImg, c = el('div', 'bcv th-' + (b.theme || 'green') + (full ? ' has-full' : '')); c.setAttribute('aria-hidden', 'true');
    if (full) { var fi = el('img', 'bcv-full'); fi.src = d + b.coverImg; fi.alt = ''; fi.loading = 'lazy'; c.appendChild(fi); }
    var fr = el('div', 'bcv-fr'); c.appendChild(fr);
    c.appendChild(el('div', 'bcv-au', AR ? b.aua : b.au));
    c.appendChild(el('div', 'bcv-ti', title(b)));
    if (!full) {
      var o = el('div', 'bcv-orn', '\u2766'); c.appendChild(o);
      var im = el('img', 'bcv-cp'); im.src = d + 'couple.webp'; im.alt = ''; im.loading = 'lazy'; c.appendChild(im);
      var rs = el('img', 'bcv-rs'); rs.src = d + 'roses.webp'; rs.alt = ''; rs.loading = 'lazy'; c.appendChild(rs);
    }
    c.appendChild(el('div', 'bcv-sp')); c.appendChild(el('div', 'bcv-pg'));
    return c;
  }
  function title(b) { return AR && b.ta ? b.ta : b.t; }
  function balChip() { var c = el('div', 'bk-bal'); c.appendChild(ico(COIN, 'cn')); c.appendChild(el('b', null, String(W.coins))); c.appendChild(el('span', null, ' ' + T.coins)); return c; }

  /* ---------- shelf ---------- */
  function drawShelf() {
    if (!shelf || !data) return; shelf.textContent = '';
    var grid = el('div', 'bk-grid');
    data.books.forEach(function (b) {
      var c = el('button', 'bk un'); c.type = 'button'; c.setAttribute('aria-label', title(b));
      var cv = el('div', 'bk-cv'); cv.appendChild(coverEl(b));
      c.appendChild(cv); c.appendChild(el('div', 'bk-t', title(b)));
      c.appendChild(el('div', 'bk-s', b.pages.length + ' ' + T.pages));
      c.onclick = function () { openBook(b); };
      grid.appendChild(c);
    });
    shelf.appendChild(grid);
  }
  function modal(cls) {
    var o = el('div', 'bk-ov'); var m = el('div', cls || 'bk-md'); o.appendChild(m);
    o.onclick = function (e) { if (e.target === o) o.remove(); };
    document.body.appendChild(o); return { o: o, m: m };
  }
  /* ---------- reader ---------- */
  function openBook(b) {
    var N = b.pages.length, total = N + 2, k = 'bkpg2-' + b.id, cur = 0;
    try { cur = Math.min(total - 1, Math.max(0, parseInt(localStorage.getItem(k) || '0', 10) || 0)); } catch (e) {}
    var d = modal('bk-rd'); var root = d.m; d.o.onclick = null; document.body.classList.add('bk-lock');
    var top = el('div', 'rd-top'); var x = el('button', 'rd-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', T.close); top.appendChild(x); top.appendChild(el('div', 'rd-ti', title(b))); var cnt = el('div', 'rd-ct'); top.appendChild(cnt); root.appendChild(top);
    var stage = el('div', 'rd-stage'); var pv = el('button', 'rd-ar pv', '\u2039'); pv.type = 'button'; pv.setAttribute('aria-label', T.prev);
    var nx = el('button', 'rd-ar nx', '\u203a'); nx.type = 'button'; nx.setAttribute('aria-label', T.next);
    var book = el('div', 'rd-book'); stage.appendChild(pv); stage.appendChild(book); stage.appendChild(nx); root.appendChild(stage);
    var dir = '/assets/books/' + b.dir + '/';
    function cut(name, cls) { var m = el('img', 'cut ' + cls); m.src = dir + name + '.webp'; m.alt = ''; return m; }
    function fill() {
      book.textContent = '';
      var L = el('div', 'pgL'), R = el('div', 'pgR');
      if (cur === 0) {
        R.classList.add('covr'); var cw = el('div', 'cvw'); cw.appendChild(coverEl(b)); R.appendChild(cw);
        L.appendChild(el('div', 'eyb2', AR ? b.aua : b.au)); L.appendChild(el('h2', null, title(b))); L.appendChild(el('p', 'bl', AR ? b.da : b.de)); L.appendChild(el('div', 'hint', T.start + ' ' + (AR ? '\u2190' : '\u2192')));
      } else if (cur === total - 1) {
        R.classList.add('covr'); var cw2 = el('div', 'cvw'); cw2.appendChild(coverEl(b)); R.appendChild(cw2);
        L.appendChild(el('div', 'orn', '\u2766')); L.appendChild(el('h2', 'endt', T.end)); var bk = el('a', 'btn dk', T.tshop); bk.href = '#'; bk.onclick = function (e) { e.preventDefault(); close(); }; L.appendChild(bk);
      } else {
        var pg = b.pages[cur - 1];
        if (pg.s) {
          var sp = el('div', 'pgsp');
          var sim = el('img'); sim.src = dir + (AR && pg.sa ? 'ar-' : '') + pg.s + '.webp'; sim.alt = (AR ? pg.ta : pg.t).join(' '); sp.appendChild(sim);
          if (AR && pg.sa) { sp.appendChild(el('div', 'vh', pg.ta.join(' '))); }
          else if (AR) { sp.appendChild(el('div', 'pgsp-cap', pg.ta.join(' '))); }
          else { var vh = el('div', 'vh', pg.t.join(' ')); sp.appendChild(vh); }
          sp.appendChild(el('div', 'pn', String(pg.n)));
          book.appendChild(sp);
          if (cur < N && b.pages[cur] && b.pages[cur].s) { var pre2 = new Image(); pre2.src = dir + (AR && b.pages[cur].sa ? 'ar-' : '') + b.pages[cur].s + '.webp'; }
          cnt.textContent = (cur + 1) + ' ' + T.ofp + ' ' + total;
          pv.disabled = cur === 0; nx.disabled = cur === total - 1;
          try { localStorage.setItem(k, String(cur)); } catch (e) {}
          return;
        }
        var hd = AR ? pg.ha : pg.h;
        var wc = (AR ? pg.ta : pg.t).join(' ').split(/\s+/).length; var box = el('div', 'ptx' + (wc > 265 ? ' xs' : wc > 225 ? ' sm' : ''));
        if (hd) { box.appendChild(el('div', 'chn', hd)); }
        (AR ? pg.ta : pg.t).forEach(function (p, i) { var pe = el('p', 'pt' + (i === 0 && hd && p.length > 220 ? ' dc' : ''), p); box.appendChild(pe); });
        L.appendChild(box); L.appendChild(el('div', 'pn', String(pg.n)));
        L.appendChild(cut(pg.p, 'prop'));
        var fr = el('div', 'scene'); var im = el('img'); im.src = dir + 'p' + pg.n + '.webp'; im.alt = ''; im.width = 900; im.height = 675; fr.appendChild(im); R.appendChild(fr);
        if (pg.f) R.appendChild(cut(pg.f, 'fig'));
        if (cur < N) { var pre = new Image(); pre.src = dir + 'p' + (pg.n + 1) + '.webp'; }
      }
      book.appendChild(L); book.appendChild(R);
      cnt.textContent = (cur + 1) + ' ' + T.ofp + ' ' + total;
      pv.disabled = cur === 0; nx.disabled = cur === total - 1;
      try { localStorage.setItem(k, String(cur)); } catch (e) {}
    }
    var busy = false;
    function go(dir) {
      var n = cur + dir; if (busy || n < 0 || n > total - 1) return; busy = true;
      var fwd = dir > 0; var rtlFwd = AR ? !fwd : fwd;
      book.className = 'rd-book ' + (rtlFwd ? 'out-f' : 'out-b');
      setTimeout(function () { cur = n; fill(); book.className = 'rd-book ' + (rtlFwd ? 'in-f' : 'in-b'); setTimeout(function () { book.className = 'rd-book'; busy = false; }, 230); }, 200);
    }
    function close() { document.removeEventListener('keydown', key); document.body.classList.remove('bk-lock'); d.o.remove(); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(AR ? -1 : 1); else if (e.key === 'ArrowLeft') go(AR ? 1 : -1); }
    x.onclick = close; pv.onclick = function () { go(-1); }; nx.onclick = function () { go(1); }; document.addEventListener('keydown', key);
    var sx = null; stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) go((dx < 0) !== AR ? 1 : -1); }, { passive: true });
    fill();
  }

  /* ---------- tasks (profile) ---------- */
  function drawTasks(s, prog) {
    if (!card) return; card.textContent = '';
    card.appendChild(el('h2', null, T.tasks)); card.id = 'tasks';
    if (!user) { card.appendChild(el('p', 'acct-note', T.needsign)); var b = el('button', 'btn dk', T.signin); b.type = 'button'; b.onclick = signIn; card.appendChild(b); return; }
    var top = el('div', 'tk-top'); top.appendChild(balChip()); var go = el('a', 'btn ol', T.tshop); go.href = base + '/books/'; top.appendChild(go); card.appendChild(top);
    var list = el('div', 'tk-list');
    TASKS.forEach(function (t) {
      var id = t[0], reward = t[1], need = { signin: 1, read5: 5, read15: 15, ch10: 10, lib3: 3, cmt: 1 }[id], have = Math.min(need, prog[id] || 0), claimed = W.claimed.indexOf(id) > -1;
      var row = el('div', 'tk' + (claimed ? ' dn' : '')); var info = el('div', 'tk-i'); info.appendChild(el('b', null, T['t_' + id][0])); info.appendChild(el('span', null, T['t_' + id][1] + (need > 1 ? ' (' + have + '/' + need + ')' : ''))); row.appendChild(info);
      var rw = el('div', 'tk-r'); rw.appendChild(ico(COIN, 'cn')); rw.appendChild(el('b', null, '+' + reward)); row.appendChild(rw);
      var bt = el('button', 'btn ' + (claimed ? 'ol' : 'dk'), claimed ? T.done : T.claim); bt.type = 'button'; bt.disabled = claimed || have < need;
      bt.onclick = function () { bt.disabled = true; bt.textContent = '...'; retry(function () { return readWallet(s); }).then(function () { if (W.claimed.indexOf(id) > -1) return; return retry(function () { return s.f.setDoc(wref(s), { coins: s.f.increment(reward), claimed: s.f.arrayUnion(id) }, { merge: true }); }); }).then(function () { return readWallet(s); }).then(function () { drawTasks(s, prog); }).catch(function (e) { bt.disabled = false; bt.textContent = T.claim; alert(werr(e)); }); };
      row.appendChild(bt); list.appendChild(row);
    });
    card.appendChild(list); card.appendChild(el('p', 'acct-note', T.virt));
  }
  function progress(s) {
    var u = user.uid, C = function (n) { return s.f.getDocs(s.f.collection(s.db, 'users', u, n)); };
    return Promise.all([C('history'), C('library'), s.f.getDocs(s.f.query(s.f.collection(s.db, 'comments'), s.f.where('uid', '==', u)))]).then(function (r) {
      var ids = {}, n = 0; r[0].forEach(function (d) { n++; var v = d.data(); if (v.id) ids[v.id] = 1; });
      return { signin: 1, read5: Object.keys(ids).length, read15: Object.keys(ids).length, ch10: n, lib3: r[1].size, cmt: r[2].size };
    });
  }

  function start() {
    if (shelf) shelf.appendChild(el('p', 'acct-note', '...'));
    fetch('/assets/books.json').then(function (r) { return r.json(); }).then(function (j) { data = j; drawShelf(); });
    load().then(function (s) {
      s.a.onAuthStateChanged(s.auth, function (u) {try{window.nnFirstSignin&&window.nnFirstSignin(u)}catch(e){}
        user = u; W = { coins: 0, claimed: [], unlocked: [] };
        if (!u) { drawShelf(); drawTasks(s, {}); return; }
        readWallet(s).catch(function () {}).then(function () {
          drawShelf();
          if (card) progress(s).then(function (p) { drawTasks(s, p); }).catch(function () { drawTasks(s, {}); });
        });
      });
    }).catch(function () { if (shelf) { shelf.textContent = ''; shelf.appendChild(el('p', 'acct-note', T.err)); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
