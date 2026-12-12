/* Novel Nest first-party daily counters.
   No cookies, no identifiers, no third party: one increment per event into
   nn_stats/<YYYY-MM-DD> in the site's own Firestore project. */
(function () {
  var KEY = 'AIzaSyAJyaTHgVzF2etBOpsnaen2hOLacaxGgnw';
  var URL = 'https://firestore.googleapis.com/v1/projects/qamarreads-novels/databases/(default)/documents:commit?key=' + KEY;
  var DOC = 'projects/qamarreads-novels/databases/(default)/documents/nn_stats/';
  function day() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function send(f, n) {
    try {
      if (!navigator.onLine) return;
      var body = { writes: [{ transform: { document: DOC + day(), fieldTransforms: [{ fieldPath: f, increment: { integerValue: String(n || 1) } }] } }] };
      fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  var SURL = 'projects/qamarreads-novels/databases/(default)/documents/nn_story/';
  function hit(sid, ch) {
    try {
      if (!navigator.onLine || !sid) return;
      var w;
      if (ch) w = { transform: { document: SURL + sid + '/ch/' + ch, fieldTransforms: [{ fieldPath: 'v', increment: { integerValue: '1' } }] } };
      else w = { transform: { document: SURL + sid, fieldTransforms: [{ fieldPath: 'o', increment: { integerValue: '1' } }] } };
      fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [w] }), keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  /* A first-time sign-in: Firebase sets creationTime and lastSignInTime to the same moment when
     the account is created by this sign-in. Returning readers never match, so they are not
     counted again. Counted once per account per browser session; never throws, never blocks. */
  function firstSignin(u) {
    try {
      if (!u || !u.metadata) return false;
      var c = u.metadata.creationTime, l = u.metadata.lastSignInTime;
      if (!c || !l) return false;
      var d = Math.abs(new Date(c).getTime() - new Date(l).getTime());
      if (!(d >= 0 && d < 60000)) return false;
      try {
        var k = 'nn-su-' + (u.uid || '');
        if (sessionStorage.getItem(k)) return false;
        sessionStorage.setItem(k, '1');
      } catch (e) {}
      send('su', 1);
      return true;
    } catch (e) { return false; }
  }
  window.nnFirstSignin = firstSignin;
  window.nnHit = hit;
  window.nnStat = send;
  window.nnDay = day;
  try {
    if (!/\/admin\//.test(location.pathname) && !window.NNSTAT_OFF) {
      send('pv', 1);
      var k = 'nn-uv-' + day();
      if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); send('uv', 1); }
    }
  } catch (e) {}
})();
