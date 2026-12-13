(function () {
  var CFG = { "apiKey": "AIzaSyAJyaTHgVzF2etBOpsnaen2hOLacaxGgnw", "authDomain": "qamarreads-novels.firebaseapp.com", "projectId": "qamarreads-novels", "storageBucket": "qamarreads-novels.firebasestorage.app", "messagingSenderId": "124145396175", "appId": "1:124145396175:web:c7d091423f90fffbe48aba" };
  var T = window.NN_I18N || {};
  var AR = document.documentElement.lang === 'ar';
  var next = AR ? '/ar/profile/' : '/profile/';
  var G = '/assets/vendor/', fb = null;
  var msg = document.getElementById('sg-msg'), title = document.getElementById('sg-title');
  var btnLogin = document.getElementById('sg-do-login'), btnSignup = document.getElementById('sg-do-signup'), btnReset = document.getElementById('sg-do-reset');

  function say(t, ok) { if (!msg) return; msg.hidden = !t; msg.textContent = t || ''; msg.className = 'sg-msg' + (ok ? ' ok' : ''); }
  function mode(m) {
    document.querySelectorAll('[data-mode]').forEach(function (d) { d.classList.toggle('on', d.getAttribute('data-mode') === m); });
    if (title) title.textContent = m === 'signup' ? T.createTitle : (m === 'reset' ? T.resetTitle : T.title);
    say('');
    var first = document.querySelector('[data-mode="' + m + '"].on input');
    if (first) try { first.focus(); } catch (e) {}
  }
  document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { mode(b.getAttribute('data-go')); }); });
  document.querySelectorAll('[data-eye]').forEach(function (b) {
    b.addEventListener('click', function () { var i = document.getElementById(b.getAttribute('data-eye')); if (!i) return; i.type = i.type === 'password' ? 'text' : 'password'; });
  });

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
      m[1].onAuthStateChanged(auth, function (u) {try{window.nnFirstSignin&&window.nnFirstSignin(u)}catch(e){} if (u) location.replace(next); });
      return { a: m[1], auth: auth };
    });
    return fb;
  }
  function errText(e) {
    var c = (e && e.code) || '';
    if (c === 'auth/invalid-email') return T.errInvalidEmail;
    if (c === 'auth/user-not-found' || c === 'auth/wrong-password' || c === 'auth/invalid-credential' || c === 'auth/invalid-login-credentials') return T.errBadLogin;
    if (c === 'auth/email-already-in-use') return T.errInUse;
    if (c === 'auth/weak-password') return T.errWeak;
    if (c === 'auth/too-many-requests') return T.errMany;
    if (c === 'auth/network-request-failed') return T.errNet;
    if (c === 'auth/operation-not-allowed') return T.errOff;
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return T.errClosed;
    if (c === 'auth/popup-blocked') return T.errBlocked;
    return T.err;
  }
  function busy(b, on) { if (b) b.disabled = !!on; }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }

  function submit(form, btn, run) {
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = val(form.querySelector('input[type=email]').id);
      var pwEl = form.querySelector('input[data-pw]') || form.querySelector('input[type=password]');
      var pw = pwEl ? String(pwEl.value || '') : '';
      if (!email) { say(T.errInvalidEmail); return; }
      if (run !== 'reset' && pw.length < 6) { say(T.errWeak); return; }
      busy(btn, true); say(T.busy);
      load().then(function (s) {
        if (run === 'reset') return s.a.sendPasswordResetEmail(s.auth, email).then(function () { say(T.resetSent, true); });
        if (run === 'signup') return s.a.createUserWithEmailAndPassword(s.auth, email, pw).then(function () { location.replace(next); });
        return s.a.signInWithEmailAndPassword(s.auth, email, pw).then(function () { location.replace(next); });
      }).catch(function (e) { busy(btn, false); say(errText(e)); });
    });
  }
  submit(document.getElementById('sg-login'), btnLogin, 'login');
  submit(document.getElementById('sg-signup'), btnSignup, 'signup');
  submit(document.getElementById('sg-reset'), btnReset, 'reset');

  // Google button: hidden inside an app WebView, where Google blocks its own sign-in.
  var gbtn = document.getElementById('sg-google');
  var ua = navigator.userAgent || '';
  var inWv = /; wv\)/.test(ua) || /Version\/[0-9.]+ Chrome\//.test(ua);
  if (gbtn) {
    if (inWv) {
      var p = document.createElement('p');
      p.className = 'sg-note';
      p.textContent = T.wv || '';
      gbtn.parentNode.insertBefore(p, gbtn);
      var or = gbtn.previousElementSibling;
      if (or && or.className === 'sg-or') or.style.display = 'none';
      gbtn.style.display = 'none';
    } else {
      gbtn.addEventListener('click', function () {
        busy(gbtn, true); say(T.busy);
        load().then(function (s) {
          var pr = new s.a.GoogleAuthProvider(); pr.setCustomParameters({ prompt: 'select_account' });
          return s.a.signInWithPopup(s.auth, pr).catch(function (e) {
            var c = (e && e.code) || '';
            if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') return s.a.signInWithRedirect(s.auth, pr);
            throw e;
          });
        }).then(function () { location.replace(next); }).catch(function (e) { busy(gbtn, false); say(errText(e)); });
      });
    }
  }
  load().catch(function () { say(T.errOff); });
})();
