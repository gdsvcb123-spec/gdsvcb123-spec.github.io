(function () {
  var CFG = {"apiKey": "AIzaSyAJyaTHgVzF2etBOpsnaen2hOLacaxGgnw", "authDomain": "qamarreads-novels.firebaseapp.com", "projectId": "qamarreads-novels", "storageBucket": "qamarreads-novels.firebasestorage.app", "messagingSenderId": "124145396175", "appId": "1:124145396175:web:c7d091423f90fffbe48aba"};
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? {
    signin: 'تسجيل الدخول', signout: 'تسجيل الخروج', lib: 'مكتبتي', prof: 'ملفي الشخصي', lastread: 'آخر رواية قرأتها', favs: 'رواياتي المفضلة', hist: 'آخر الفصول التي قرأتها', nohist: 'لم تقرأ أي فصل بعد.', loginprof: 'سجّل الدخول لعرض ملفك الشخصي.', continue_: 'تابع القراءة', add: 'أضف إلى مكتبتي', inlib: 'في مكتبتي ✓', cont: 'تابع القراءة من الفصل ',
    needlogin: 'سجّل الدخول بحساب جوجل لحفظ الروايات ومتابعة تقدمك والتعليق.', comments: 'التعليقات', ph: 'اكتب تعليقك...', post: 'نشر', del: 'حذف', none: 'كن أول من يعلّق.',
    libhead: 'مكتبتي', empty: 'مكتبتك فارغة. افتح رواية واضغط «أضف إلى مكتبتي».', ch: 'الفصل ', read: 'اقرأ', remove: 'إزالة', anon: 'قارئ', err: 'تعذر الاتصال. حاول لاحقاً.', loginlib: 'سجّل الدخول لعرض مكتبتك.'
  } : {
    signin: 'Sign in', signout: 'Sign out', lib: 'My Library', prof: 'My Profile', lastread: 'Last novel you read', favs: 'Favorite novels', hist: 'Recently read chapters', nohist: 'No chapters read yet.', loginprof: 'Sign in to see your profile.', continue_: 'Continue reading', add: 'Add to library', inlib: 'In your library ✓', cont: 'Continue from chapter ',
    needlogin: 'Sign in with Google to save stories, track your progress and comment.', comments: 'Comments', ph: 'Write a comment...', post: 'Post', del: 'Delete', none: 'Be the first to comment.',
    libhead: 'My Library', empty: 'Your library is empty. Open a story and tap "Add to library".', ch: 'Chapter ', read: 'Read', remove: 'Remove', anon: 'Reader', err: 'Could not connect. Try again later.', loginlib: 'Sign in to see your library.'
  };
  var base = AR ? '/ar' : '';
  var p = location.pathname;
  var mRead = p.match(/^\/(?:ar\/)?read\/([^/]+)\/(\d+)\/$/), mBook = p.match(/^\/(?:ar\/)?book\/([^/]+)\/$/), isLib = /^\/(?:ar\/)?library\/$/.test(p), isProf = /^\/(?:ar\/)?profile\/$/.test(p);
  var G = '/assets/vendor/';
  var fb = null, user = null, box = null;
  function cacheUser(u) { try { if (u) { localStorage.setItem('nn_user', JSON.stringify({ n: u.displayName || '', p: u.photoURL || '' })); } else { localStorage.removeItem('nn_user'); } } catch (e) {} }
  function cachedUser() { try { var c = JSON.parse(localStorage.getItem('nn_user') || 'null'); return c && c.n ? { displayName: c.n, photoURL: c.p, __cached: true } : null; } catch (e) { return null; } }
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
      var app = m[0].initializeApp(CFG);
      var o = { a: m[1], f: m[2], auth: mkAuth(m[1], app), db: m[2].getFirestore(app) }; m[1].getRedirectResult(o.auth).catch(function () {}); return o;
    });
    return fb;
  }
  function signIn() {
    return load().then(function (s) { return doSignIn(s); }).catch(function (e) { window.__authErr = e && (e.code || e.message); if (box) box.title = String(window.__authErr); });
  }
  function header() {
    var nav = document.querySelector('.head .nr')||document.querySelector('.head nav'); if (!nav) return;
    user = cachedUser();
    box = el('span', 'acct'); nav.appendChild(box); draw();
  }
  function draw() {
    if (!box) return; box.textContent = '';
    if (!user) { var b = el('a', 'acct-btn', T.signin); b.href = base + '/signin/'; box.appendChild(b); return; }
    var d = el('details', 'acct-menu'), sm = el('summary', 'acct-sum');
    if (user.photoURL) { var im = el('img', 'acct-av'); im.src = user.photoURL; im.alt = ''; im.referrerPolicy = 'no-referrer'; sm.appendChild(im); } else { sm.appendChild(el('span', 'acct-av acct-ini', (user.displayName || '?').charAt(0).toUpperCase())); }
    sm.appendChild(el('span', 'acct-name', (user.displayName || T.anon).split(' ')[0]));
    d.appendChild(sm);
    var m = el('div', 'acct-pop');
    var a1 = el('a', null, T.prof); a1.href = base + '/profile/'; m.appendChild(a1);
    var a2 = el('a', null, T.lib); a2.href = base + '/library/'; m.appendChild(a2);
    var o = el('button', null, T.signout); o.type = 'button'; o.onclick = function () { load().then(function (s) { s.a.signOut(s.auth); }); }; m.appendChild(o);
    d.appendChild(m); box.appendChild(d);
  }
  function id() { return (mRead || mBook)[1]; }

  var statsDone = false;
  function fmtN(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : String(n); }
  function realViews() {
    var el1 = document.getElementById('st-v'); if (!el1) return;
    var paths = ['/book/' + id() + '/', '/ar/book/' + id() + '/', '/read/' + id() + '/1/', '/ar/read/' + id() + '/1/'];
    Promise.all(paths.map(function (pp) {
      return fetch('https://novelnest-reads.goatcounter.com/counter/' + encodeURIComponent(pp) + '.json').then(function (r) { return r.ok ? r.json() : { count: '0' }; }).then(function (j) { return parseInt(String(j.count || '0').replace(/[^0-9]/g, ''), 10) || 0; }).catch(function () { return null; });
    })).then(function (r) { if (r.every(function (x) { return x === null; })) return; el1.textContent = fmtN(r.reduce(function (t, x) { return t + (x || 0); }, 0)); });
  }
  function ratingBox(s) {
    var stEl = document.getElementById('st-r'), anchor = document.querySelector('.stats'); if (!stEl || !anchor) return;
    var box2 = document.getElementById('rate-row'); if (!box2) { box2 = el('div', 'rate-row'); box2.id = 'rate-row'; anchor.parentNode.insertBefore(box2, anchor.nextSibling); }
    var tx = AR ? { rate: 'قيّم هذه الرواية', yours: 'تقييمك', need: 'سجّل الدخول بحساب جوجل لتقييم الرواية.', err: 'تعذر حفظ التقييم. حاول لاحقاً.', votes: 'تقييم' } : { rate: 'Rate this story', yours: 'Your rating', need: 'Sign in with Google to rate this story.', err: 'Could not save your rating. Try again later.', votes: 'ratings' };
    function load2() {
      s.f.getDocs(s.f.query(s.f.collection(s.db, 'ratings'), s.f.where('storyId', '==', id()))).then(function (q) {
        var sum = 0, n = 0, mine = 0; q.forEach(function (d) { var v = d.data(); if (v.v >= 1 && v.v <= 5) { sum += v.v; n++; if (user && v.uid === user.uid) mine = v.v; } });
        stEl.textContent = n ? (sum / n).toFixed(1) + ' (' + n + ')' : (AR ? 'جديد' : 'New');
        draw2(mine);
      }).catch(function () { draw2(0); });
    }
    function draw2(mine) {
      box2.textContent = '';
      if (!user) { box2.appendChild(el('span', 'acct-note', tx.need)); return; }
      box2.appendChild(el('span', 'rate-l', mine ? tx.yours : tx.rate));
      for (var i = 1; i <= 5; i++) (function (i) {
        var b = el('button', 'star' + (i <= mine ? ' on' : ''), '\u2605'); b.type = 'button'; b.setAttribute('aria-label', i + '/5');
        b.onclick = function () {
          s.f.setDoc(s.f.doc(s.db, 'ratings', id() + '__' + user.uid), { storyId: id(), uid: user.uid, v: i, ts: Date.now() }).then(load2).catch(function () { alert(tx.err); });
        };
        box2.appendChild(b);
      })(i);
    }
    load2();
  }
  function bookPage(s) {
    ratingBox(s); if (!statsDone) { statsDone = true; realViews(); }
    var a = document.querySelector('a.btn[href*="/read/"]'); if (!a) return;
    var w = el('div', 'acct-row'); a.parentNode.insertBefore(w, a.nextSibling);
    function render(inLib, prog) {
      w.textContent = '';
      if (!user) { w.appendChild(el('span', 'acct-note', T.needlogin)); return; }
      var b = el('button', 'btn ghost acct-add', inLib ? T.inlib : T.add); b.type = 'button';
      b.onclick = function () {
        var ref = s.f.doc(s.db, 'users', user.uid, 'library', id());
        (inLib ? s.f.deleteDoc(ref) : s.f.setDoc(ref, { id: id(), lang: AR ? 'ar' : 'en', ts: Date.now() })).then(function () { refresh(); });
      };
      w.appendChild(b);
      if (prog) { var c = el('a', 'btn acct-cont', T.cont + prog.chapter); c.href = base + '/read/' + id() + '/' + prog.chapter + '/'; w.appendChild(c); }
    }
    function refresh() {
      if (!user) return render(false, null);
      Promise.all([s.f.getDoc(s.f.doc(s.db, 'users', user.uid, 'library', id())), s.f.getDoc(s.f.doc(s.db, 'users', user.uid, 'progress', id()))]).then(function (r) {
        render(r[0].exists(), r[1].exists() ? r[1].data() : null);
      }).catch(function () { render(false, null); });
    }
    refresh(); s._refresh = refresh;
  }
  function readPage(s) {
    var n = parseInt(mRead[2], 10);
    if (user) s.f.setDoc(s.f.doc(s.db, 'users', user.uid, 'progress', id()), { id: id(), chapter: n, lang: AR ? 'ar' : 'en', ts: Date.now() }).catch(function () {});
    if (user) s.f.setDoc(s.f.doc(s.db, 'users', user.uid, 'history', id() + '_' + n), { id: id(), chapter: n, lang: AR ? 'ar' : 'en', ts: Date.now() }).catch(function () {});
    var host = document.querySelector('.reader'); if (!host || document.getElementById('cmts')) { return; }
    var sec = el('section', 'cmts'); sec.id = 'cmts'; sec.appendChild(el('h2', null, T.comments));
    var form = el('div', 'cmt-form'), list = el('div', 'cmt-list');
    sec.appendChild(form); sec.appendChild(list); host.parentNode.insertBefore(sec, host.nextSibling);
    var key = id() + '/' + n;
    function drawForm() {
      form.textContent = '';
      if (!user) { form.appendChild(el('p', 'acct-note', T.needlogin)); var b = el('button', 'btn', T.signin); b.type = 'button'; b.onclick = signIn; form.appendChild(b); return; }
      var ta = el('textarea'); ta.maxLength = 1000; ta.rows = 3; ta.placeholder = T.ph; form.appendChild(ta);
      var pb = el('button', 'btn', T.post); pb.type = 'button';
      pb.onclick = function () {
        var t = ta.value.trim(); if (!t) return; pb.disabled = true;
        (function () { var bt = s.f.writeBatch(s.db); bt.set(s.f.doc(s.f.collection(s.db, 'comments')), { storyId: key, uid: user.uid, name: ((user.displayName && user.displayName.indexOf('@') < 0) ? user.displayName : T.anon).slice(0, 60), text: t.slice(0, 1000), ts: Date.now() }); bt.set(s.f.doc(s.db, 'users', user.uid, 'meta', 'rl'), { last: s.f.serverTimestamp() }); return bt.commit(); })().then(function () { ta.value = ''; pb.disabled = false; loadC(); }).catch(function () { pb.disabled = false; alert(T.err); });
      };
      form.appendChild(pb);
    }
    function loadC() {
      s.f.getDocs(s.f.query(s.f.collection(s.db, 'comments'), s.f.where('storyId', '==', key))).then(function (q) {
        var rows = []; q.forEach(function (d) { var v = d.data(); v._id = d.id; rows.push(v); });
        rows.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
        list.textContent = '';
        if (!rows.length) { list.appendChild(el('p', 'acct-note', T.none)); return; }
        rows.slice(0, 100).forEach(function (v) {
          var c = el('div', 'cmt'); var h = el('div', 'cmt-h'); h.appendChild(el('strong', null, v.name || T.anon));
          h.appendChild(el('span', 'cmt-d', new Date(v.ts || 0).toLocaleDateString(AR ? 'ar' : 'en')));
          if (user && v.uid === user.uid) { var x = el('button', 'cmt-x', T.del); x.type = 'button'; x.onclick = function () { s.f.deleteDoc(s.f.doc(s.db, 'comments', v._id)).then(loadC); }; h.appendChild(x); }
          c.appendChild(h); c.appendChild(el('p', null, v.text)); list.appendChild(c);
        });
      }).catch(function () { list.textContent = ''; list.appendChild(el('p', 'acct-note', T.err)); });
    }
    s._form = drawForm; drawForm(); loadC();
  }
  function libPage(s) {
    var host = document.getElementById('lib'); if (!host) return;
    host.textContent = '';
    if (!user) { host.appendChild(el('p', 'acct-note', T.loginlib)); var b = el('button', 'btn', T.signin); b.type = 'button'; b.onclick = signIn; host.appendChild(b); return; }
    Promise.all([fetch('/assets/stories.json').then(function (r) { return r.json(); }), s.f.getDocs(s.f.collection(s.db, 'users', user.uid, 'library')), s.f.getDocs(s.f.collection(s.db, 'users', user.uid, 'progress'))]).then(function (r) {
      var meta = r[0], prog = {}; r[2].forEach(function (d) { prog[d.id] = d.data(); });
      var items = []; r[1].forEach(function (d) { items.push(d.data()); });
      items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      host.textContent = '';
      if (!items.length) { host.appendChild(el('p', 'acct-note', T.empty)); return; }
      var grid = el('div', 'lib-grid');
      items.forEach(function (it) {
        var m = meta[it.id]; if (!m) return;
        var pr = prog[it.id], ch = pr ? pr.chapter : 1;
        var arOK = AR && m.ta;
        var c = el('div', 'lib-card'); var im = el('img'); im.src = m.c; im.alt = ''; im.loading = 'lazy'; c.appendChild(im);
        var body = el('div', 'lib-b'); body.appendChild(el('div', 'lib-t', arOK ? m.ta : m.t));
        body.appendChild(el('div', 'lib-p', T.ch + ch + ' / ' + m.n));
        var go = el('a', 'btn', T.read); go.href = (arOK ? '/ar' : '') + '/read/' + it.id + '/' + ch + '/'; body.appendChild(go);
        var rm = el('button', 'cmt-x', T.remove); rm.type = 'button'; rm.onclick = function () { s.f.deleteDoc(s.f.doc(s.db, 'users', user.uid, 'library', it.id)).then(function () { libPage(s); }); }; body.appendChild(rm);
        c.appendChild(body); grid.appendChild(c);
      });
      host.appendChild(grid);
    }).catch(function () { host.textContent = ''; host.appendChild(el('p', 'acct-note', T.err)); });
  }
  function profPage(s) {
    var host = document.getElementById('profile'); if (!host) return;
    host.textContent = '';
    if (!user) { host.appendChild(el('p', 'acct-note', T.loginprof)); var b = el('button', 'btn', T.signin); b.type = 'button'; b.onclick = signIn; host.appendChild(b); return; }
    var top = el('div', 'prof-top');
    if (user.photoURL) { var im = el('img', 'prof-av'); im.src = user.photoURL; im.alt = ''; im.referrerPolicy = 'no-referrer'; top.appendChild(im); }
    var nm = el('div'); nm.appendChild(el('h1', null, user.displayName || T.anon)); nm.appendChild(el('div', 'acct-note', user.email || '')); top.appendChild(nm); host.appendChild(top);
    Promise.all([fetch('/assets/stories.json').then(function (r) { return r.json(); }), s.f.getDocs(s.f.collection(s.db, 'users', user.uid, 'library')), s.f.getDocs(s.f.collection(s.db, 'users', user.uid, 'history')), s.f.getDocs(s.f.collection(s.db, 'users', user.uid, 'progress'))]).then(function (r) {
      var meta = r[0], favs = [], hist = [], prog = [];
      r[1].forEach(function (d) { favs.push(d.data()); }); r[2].forEach(function (d) { hist.push(d.data()); }); r[3].forEach(function (d) { prog.push(d.data()); });
      favs.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      hist.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      prog.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      function title(id) { var m = meta[id]; if (!m) return null; return (AR && m.ta) ? m.ta : m.t; }
      function link(id, ch) { var m = meta[id]; return ((AR && m && m.ta) ? '/ar' : '') + '/read/' + id + '/' + ch + '/'; }
      var last = prog.filter(function (x) { return meta[x.id]; })[0];
      host.appendChild(el('h2', null, T.lastread));
      if (last) {
        var c = el('div', 'lib-card prof-last'); var im2 = el('img'); im2.src = meta[last.id].c; im2.alt = ''; c.appendChild(im2);
        var b2 = el('div', 'lib-b'); b2.appendChild(el('div', 'lib-t', title(last.id))); b2.appendChild(el('div', 'lib-p', T.ch + last.chapter + ' / ' + meta[last.id].n));
        var go = el('a', 'btn', T.continue_); go.href = link(last.id, last.chapter); b2.appendChild(go); c.appendChild(b2); host.appendChild(c);
      } else host.appendChild(el('p', 'acct-note', T.nohist));
      host.appendChild(el('h2', null, T.favs));
      if (!favs.length) host.appendChild(el('p', 'acct-note', T.empty)); else {
        var grid = el('div', 'lib-grid');
        favs.forEach(function (f) { var m = meta[f.id]; if (!m) return; var pr = prog.filter(function (x) { return x.id === f.id; })[0]; var ch = pr ? pr.chapter : 1;
          var c = el('a', 'lib-card'); c.href = link(f.id, ch); var im3 = el('img'); im3.src = m.c; im3.alt = ''; im3.loading = 'lazy'; c.appendChild(im3);
          var bb = el('div', 'lib-b'); bb.appendChild(el('div', 'lib-t', title(f.id))); bb.appendChild(el('div', 'lib-p', T.ch + ch + ' / ' + m.n)); c.appendChild(bb); grid.appendChild(c); });
        host.appendChild(grid);
      }
      host.appendChild(el('h2', null, T.hist));
      var shown = hist.filter(function (h) { return meta[h.id]; }).slice(0, 20);
      if (!shown.length) host.appendChild(el('p', 'acct-note', T.nohist)); else {
        var ul = el('div', 'hist-list');
        shown.forEach(function (h) { var a = el('a', 'hist-row'); a.href = link(h.id, h.chapter); a.appendChild(el('span', 'hist-t', title(h.id))); a.appendChild(el('span', 'hist-c', T.ch + h.chapter)); a.appendChild(el('span', 'hist-d', new Date(h.ts || 0).toLocaleDateString(AR ? 'ar' : 'en'))); ul.appendChild(a); });
        host.appendChild(ul);
      }
    }).catch(function () { host.appendChild(el('p', 'acct-note', T.err)); });
  }
  function start() {
    header();
    load().then(function (s) {
      s.a.onAuthStateChanged(s.auth, function (u) {try{window.nnFirstSignin&&window.nnFirstSignin(u)}catch(e){}
        user = u; cacheUser(u); draw();
        if (mBook) { var w = document.querySelector('.acct-row'); if (w) w.remove(); bookPage(s); }
        if (mRead) readPage(s);
        if (mRead && s._form) s._form();
        if (isLib) libPage(s);
        if (isProf) profPage(s);
      });
    }).catch(function () {});
  }
  function startAll() { if (mBook && !statsDone) { statsDone = true; realViews(); } start(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startAll); else startAll();
})();
