(function () {
  var CFG = { "apiKey": "AIzaSyAJyaTHgVzF2etBOpsnaen2hOLacaxGgnw", "authDomain": "qamarreads-novels.firebaseapp.com", "projectId": "qamarreads-novels", "storageBucket": "qamarreads-novels.firebasestorage.app", "messagingSenderId": "124145396175", "appId": "1:124145396175:web:c7d091423f90fffbe48aba" };
  var AR = document.documentElement.lang === 'ar';
  var T = AR ? {
    busy: 'جارٍ الاتصال بجوجل…',
    closed: 'أُغلقت نافذة جوجل قبل إكمال الدخول. جرّب مرة أخرى.',
    blocked: 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة ثم جرّب مرة أخرى.',
    err: 'تعذّر تسجيل الدخول. حاول مرة أخرى.'
  } : {
    busy: 'Connecting to Google…',
    closed: 'The Google window closed before sign-in finished. Try again.',
    blocked: 'The browser blocked the Google window. Allow pop-ups and try again.',
    err: 'Sign-in did not go through. Try again.'
  };
  var next = AR ? '/ar/profile/' : '/profile/';
  var btn = document.getElementById('sg-google'), msg = document.getElementById('sg-msg');
  if (!btn) return;
  var G = '/assets/vendor/', fb = null;
  function say(t) { if (!msg) return; if (t) { msg.textContent = t; msg.hidden = false; } else { msg.hidden = true; } }
  function mkAuth(a, app) {
    try { return a.initializeAuth(app, { persistence: [a.indexedDBLocalPersistence, a.browserLocalPersistence, a.browserSessionPersistence], popupRedirectResolver: a.browserPopupRedirectResolver }); } catch (e) { return a.getAuth(app); }
  }
  function load() {
    if (fb) return fb;
    fb = Promise.all([import(G + 'firebase-app.js'), import(G + 'firebase-auth.js')]).then(function (m) {
      var app;
      try { app = m[0].getApp(); } catch (e) { app = m[0].initializeApp(CFG); }
      var auth = mkAuth(m[1], app);
      m[1].getRedirectResult(auth).catch(function () {});
      m[1].onAuthStateChanged(auth, function (u) { if (u) location.replace(next); });
      return { a: m[1], auth: auth };
    });
    return fb;
  }
  function provider(s) { var p = new s.a.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; }
  function errText(e) {
    var c = (e && e.code) || '';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' || c === 'auth/user-cancelled') return T.closed;
    if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') return T.blocked;
    return T.err;
  }
  btn.onclick = function () {
    btn.disabled = true;
    say(T.busy);
    load().then(function (s) {
      return s.a.signInWithPopup(s.auth, provider(s)).catch(function (e) {
        var c = (e && e.code) || '';
        if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') return s.a.signInWithRedirect(s.auth, provider(s));
        throw e;
      });
    }).then(function () { location.replace(next); }).catch(function (e) {
      btn.disabled = false;
      say(errText(e));
    });
  };
  load().catch(function () { btn.disabled = false; say(T.err); });
})();
