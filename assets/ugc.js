/* Reader-submitted stories: write, community index, read, manage. No accounts: a per-story edit code. */
(function () {
  var CFG = {"apiKey": "AIzaSyAJyaTHgVzF2etBOpsnaen2hOLacaxGgnw", "authDomain": "qamarreads-novels.firebaseapp.com", "projectId": "qamarreads-novels", "storageBucket": "qamarreads-novels.firebasestorage.app", "messagingSenderId": "124145396175", "appId": "1:124145396175:web:c7d091423f90fffbe48aba"};
  var root = document.getElementById('ugc'); if (!root) return;
  var mode = root.getAttribute('data-mode');
  /* opened from the Android app: dark theme, no site header, a back bar */
  try { if (new URLSearchParams(location.search).get('app') === '1') sessionStorage.setItem('nn-inapp', '1'); } catch (e) {}
  var inApp = false; try { inApp = sessionStorage.getItem('nn-inapp') === '1'; } catch (e) {}
  if (inApp) {
    document.documentElement.setAttribute('data-theme', 'dark');
    var st = document.createElement('style'); st.textContent = '.head,.foot,.xband,.wband,.xm-btn,.xm-ov,.xsnow,.mfx{display:none!important}body{padding-top:56px;background:#1e1e1e!important}.ug-appbar{position:fixed;top:0;inset-inline:0;height:56px;background:#1e1e1e;border-bottom:1px solid #2c2c2c;display:flex;align-items:center;gap:8px;padding:0 10px;z-index:50;color:#eee;font:600 17px system-ui,Roboto,Tahoma,sans-serif}.ug-appbar a{display:flex;align-items:center;gap:8px;color:#eee;text-decoration:none;min-height:44px}.ug-appbar svg{width:24px;height:24px;fill:currentColor}.main{padding:14px!important}';
    document.head.appendChild(st);
    var ab = document.createElement('div'); ab.className = 'ug-appbar';
    ab.innerHTML = '<a href="/app/"><svg viewBox="0 0 24 24"><path d="M8.6 4.6 7.2 6l6 6-6 6 1.4 1.4L16 12z"/></svg><span>عش الروايات</span></a>';
    document.body.insertBefore(ab, document.body.firstChild);
  }
  var GENRES = ['رومانسية', 'حب حلو', 'دراما', 'عائلة', 'غموض', 'مغامرة', 'خيال', 'خيال علمي', 'تاريخ', 'كوميديا', 'أخرى'];
  var fb = null;
  function load() {
    if (fb) return fb;
    fb = Promise.all([import('/assets/vendor/firebase-app.js'), import('/assets/vendor/firebase-firestore.js'), import('/assets/vendor/firebase-auth.js')]).then(function (m) {
      var app; try { app = m[0].getApp(); } catch (e) { app = m[0].initializeApp(CFG); }
      var auth = null; try { auth = m[2].getAuth(app); } catch (e) {}
      return { f: m[1], db: m[1].getFirestore(app), a: m[2], auth: auth };
    });
    return fb;
  }
  function $(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function rid(n) { var a = new Uint8Array(n), s = '', i, A = 'abcdefghjkmnpqrstuvwxyz23456789'; crypto.getRandomValues(a); for (i = 0; i < n; i++) s += A[a[i] % A.length]; return s; }
  function newCode() { var a = new Uint8Array(10), s = '', i, A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; crypto.getRandomValues(a); for (i = 0; i < 10; i++) { s += A[a[i] % A.length]; if (i === 4) s += '-'; } return s; }
  function normCode(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 10 ? c.slice(0, 5) + '-' + c.slice(5) : c; }
  function qs(k) { return new URLSearchParams(location.search).get(k) || ''; }
  function mine() { try { return JSON.parse(localStorage.getItem('nn-ugc') || '{}'); } catch (e) { return {}; } }
  function loadW(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function saveW(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function escH(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function downloadStory(sid, st) {
    load().then(function (s) {
      var jobs = []; for (var i = 1; i <= (st.n || 0); i++) jobs.push(s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid, 'ch', String(i))));
      return Promise.all(jobs).then(function (rs) {
        var body = rs.map(function (r, k) {
          if (!r.exists()) return '';
          var c = r.data();
          return '<h2>' + escH(c.title || ('الفصل ' + (k + 1))) + '</h2>' + String(c.text || '').split(/\n+/).map(function (x) { return '<p>' + escH(x) + '</p>'; }).join('');
        }).join('');
        var html = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>' + escH(st.title) + '</title><style>body{background:#141414;color:#eee;font:18px/1.9 system-ui,"Segoe UI",Tahoma,sans-serif;max-width:680px;margin:0 auto;padding:24px}h1{font-size:26px}h2{margin-top:28px;color:#ffb37a}p{margin:0 0 14px}</style><h1>' + escH(st.title) + '</h1><p style="color:#9a9a9a">بقلم ' + escH(st.author || 'إدوارد') + '</p>' + body + '</html>';
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
        a.download = String(st.title || 'story').replace(/[\\/:*?"<>|]/g, ' ') + '.html';
        document.body.appendChild(a); a.click(); a.remove();
      });
    });
  }
  function remember(sid, code, title, n) { var m = mine(); m[sid] = { c: code, t: title, n: n || 0 }; try { localStorage.setItem('nn-ugc', JSON.stringify(m)); } catch (e) {} }
  var COVERS = {};
  function setN(sid, n) { var m = mine(); if (m[sid]) { m[sid].n = n; try { localStorage.setItem('nn-ugc', JSON.stringify(m)); } catch (e) {} } }
  function msg(box, text, bad) { box.textContent = text; box.className = 'ug-msg' + (bad ? ' bad' : ' ok'); box.hidden = !text; }
  function paras(host, text) { String(text).split(/\n+/).forEach(function (p) { p = p.trim(); if (p) host.appendChild($('p', '', p)); }); }
  function words(t) { return (String(t).trim().match(/\S+/g) || []).length; }
  function cover(st, id, big) {
    var c = $('div', 'ug-cover' + (big ? ' big' : ''));
    var img = st.cover || COVERS[id] || '';
    if (img) {
      c.className += ' ug-covimg';
      var im = document.createElement('img'); im.src = img; im.alt = ''; c.appendChild(im);
      return c;
    }
    var h = 0, i; for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    var P = [['#7a2e5c', '#c4577f'], ['#2e4a7a', '#5b86c4'], ['#2f5a3d', '#6aa57e'], ['#7a4a2e', '#c48a57'], ['#4a2e7a', '#8b66c4'], ['#7a2e3a', '#c4575f']][h % 6];
    c.style.background = 'linear-gradient(155deg,' + P[0] + ',' + P[1] + ')';
    c.appendChild($('div', 'ug-cover-t', st.title)); c.appendChild($('div', 'ug-cover-a', st.author)); return c;
  }
  function field(label, el, hint) { var w = $('label', 'ug-f'); w.appendChild($('span', 'ug-l', label)); w.appendChild(el); if (hint) w.appendChild($('span', 'ug-h', hint)); return w; }
  function input(max, ph) { var i = $('input', 'ug-i'); i.type = 'text'; i.maxLength = max; if (ph) i.placeholder = ph; return i; }
  function area(max, rows) { var t = $('textarea', 'ug-i ug-t'); t.maxLength = max; t.rows = rows; return t; }
  function genreSel(v) { var s = $('select', 'ug-i'); GENRES.forEach(function (g) { var o = $('option', '', g); o.value = g; s.appendChild(o); }); if (v) s.value = v; return s; }
  function err(e) { var c = e && e.code || ''; if (/permission/.test(c)) return 'تعذر الحفظ. تأكد أن الكود صحيح وأن النص ليس طويلاً جداً أو قصيراً جداً.'; return 'تعذر الاتصال. حاول مرة أخرى بعد قليل.'; }

  /* --- cover image: shrunk on the phone, then kept inside the story document --- */
  var COVER_MAX = 720, COVER_CAP = 90000;
  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onerror = function () { cb(null); };
    fr.onload = function () {
      var img = new Image();
      img.onerror = function () { cb(null); };
      img.onload = function () {
        var w = img.width, h = img.height;
        if (!w || !h) return cb(null);
        function enc(sc) {
          var cw = Math.max(1, Math.round(w * sc)), chh = Math.max(1, Math.round(h * sc));
          var c = document.createElement('canvas'); c.width = cw; c.height = chh;
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cw, chh); x.drawImage(img, 0, 0, cw, chh);
          var q = 0.8, d = c.toDataURL('image/jpeg', q);
          while (d.length > COVER_CAP && q > 0.45) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
          if (d.length > COVER_CAP && sc > 0.3) return enc(sc * 0.78);
          return d.length > COVER_CAP ? null : d;
        }
        cb(enc(Math.min(1, COVER_MAX / Math.max(w, h))));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function coverPick(onPick) {
    var w = $('div', 'ug-pick');
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.className = 'ug-file';
    var pv = $('div', 'ug-pv'); pv.hidden = true;
    var stt = $('span', 'ug-h', 'صورة الغلاف مطلوبة. تُضغط تلقائياً لتناسب الهاتف.');
    var b1 = $('button', 'btn ug-btn ug-sm', 'التقط صورة'); b1.type = 'button';
    var b2 = $('button', 'btn ug-btn ug-sm ghost', 'اختر من المعرض'); b2.type = 'button';
    var row = $('div', 'ug-row'); row.appendChild(b1); row.appendChild(b2);
    w.appendChild(pv); w.appendChild(row); w.appendChild(stt); w.appendChild(inp);
    function go(cam) { if (cam) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture'); inp.click(); }
    b1.addEventListener('click', function () { go(1); });
    b2.addEventListener('click', function () { go(0); });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      stt.textContent = 'جارٍ تجهيز الصورة...';
      shrink(f, function (d) {
        if (!d) { stt.textContent = 'تعذر تجهيز هذه الصورة. جرّب صورة أخرى.'; onPick(''); return; }
        pv.hidden = false; pv.textContent = '';
        var im = document.createElement('img'); im.src = d; im.alt = ''; pv.appendChild(im);
        stt.textContent = 'صورة الغلاف جاهزة.';
        onPick(d);
      });
    });
    return w;
  }

  /* ticket + batch helpers: a ticket is proof of the edit code, created in the same batch as the write */
  function proofBatch(s, sid, code) {
    var b = s.f.writeBatch(s.db), tid = rid(20);
    b.set(s.f.doc(s.db, 'ugc_tickets', tid), { sid: sid, code: code });
    return { b: b, t: tid };
  }

  /* ---------------- WRITE ---------------- */
  function write() {
    root.appendChild($('h1', 'pt', 'رواياتي'));
    root.appendChild($('p', 'lead', 'انشر روايتك على عش الروايات مجاناً وبدون حساب: اسم الرواية، صورة الغلاف، ونبذة. تُنشر فوراً، وتضيف الفصول بعد ذلك متى شئت.'));
    root.appendChild($('p', 'ug-note', 'نرجو أن تكون القصة مناسبة للعائلة: بدون ألفاظ نابية أو مشاهد صريحة، وأن تكون من تأليفك. لنا الحق في إخفاء أي قصة مخالفة.'));
    var f = $('form', 'ug-form'); f.noValidate = true;
    var title = input(100), author = input(60), genre = genreSel(), desc = area(1200, 4), coverImg = '';
    f.appendChild(field('اسم الرواية', title));
    f.appendChild(field('اسم الكاتب', author, 'الاسم الذي سيظهر تحت عنوان الرواية.'));
    f.appendChild(field('النوع', genre));
    f.appendChild(field('صورة الغلاف', coverPick(function (d) { coverImg = d; })));
    f.appendChild(field('نبذة عن الرواية', desc, 'سطران أو ثلاثة تشجّع القارئ على البدء.'));
    var m = $('div', 'ug-msg'); m.hidden = true; f.appendChild(m);
    var btn = $('button', 'btn ug-btn', 'إنشاء ونشر'); btn.type = 'submit'; f.appendChild(btn);
    var host = $('div', 'ug-host'); root.appendChild(host); host.appendChild(f);
    /* publishing requires an account */
    load().then(function (s) {
      var u = s.auth && s.auth.currentUser;
      if (u) return;
      f.hidden = true;
      var g = $('div', 'ug-gate');
      g.appendChild($('p', 'lead', 'نشر الروايات يتطلب تسجيل الدخول بحسابك. سجّل الدخول ثم عُد إلى هذه الصفحة.'));
      var a = $('a', 'btn ug-btn', 'تسجيل الدخول'); a.href = '/ar/signin/'; g.appendChild(a);
      host.insertBefore(g, f);
    }).catch(function () {});

    root.appendChild($('h2', 'ug-h2', 'رواياتي'));
    var mineBox = $('div', 'ug-mine2');
    root.appendChild($('p', 'ug-h', 'تظهر هنا رواياتك على هذا الجهاز. اضغط رواية لإضافة فصل جديد أو تعديل بياناتها.'));
    root.appendChild(mineBox);
    paintMine();

    function paintMine() {
      var mm = mine(), ids = Object.keys(mm);
      mineBox.textContent = '';
      if (!ids.length) { mineBox.appendChild($('p', 'acct-note', 'لم تنشر رواية بعد. املأ النموذج أعلاه.')); return; }
      ids.forEach(function (id) {
        var x = mm[id] || {};
        var c = $('a', 'ug-card'); c.href = '/ar/my/?id=' + id;
        c.appendChild(cover({ title: x.t || 'روايتي', author: '', cover: COVERS[id] || '' }, id));
        var bd = $('div', 'ug-cb');
        bd.appendChild($('div', 'ug-ct', x.t || 'روايتي'));
        bd.appendChild($('div', 'ug-cm', 'روايتي · ' + (x.n || 0) + ' فصل'));
        bd.appendChild($('p', 'ug-cd', 'اضغط لإضافة فصل جديد أو تعديل بيانات الرواية.'));
        c.appendChild(bd); mineBox.appendChild(c);
      });
      load().then(function (s) {
        return Promise.all(ids.map(function (id) {
          return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', id)).then(function (sn) { return sn.exists() ? { id: id, d: sn.data() } : null; }).catch(function () { return null; });
        }));
      }).then(function (rs) {
        var ch = false;
        rs.forEach(function (r) {
          if (!r || !r.d) return;
          var all = mine(), cur = all[r.id]; if (!cur) return;
          if (cur.t !== r.d.title || (cur.n || 0) !== (r.d.n || 0)) { cur.t = r.d.title; cur.n = r.d.n || 0; try { localStorage.setItem('nn-ugc', JSON.stringify(all)); } catch (e) {} ch = true; }
          if (r.d.cover) COVERS[r.id] = r.d.cover;
        });
        if (ch) paintMine();
      }).catch(function () {});
    }

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var T = title.value.trim(), A = author.value.trim(), D = desc.value.trim();
      if (T.length < 2) return msg(m, 'اكتب اسم الرواية.', 1);
      if (!A) return msg(m, 'اكتب اسم الكاتب.', 1);
      if (!coverImg) return msg(m, 'أضف صورة الغلاف.', 1);
      if (D.length < 10) return msg(m, 'اكتب نبذة قصيرة عن الرواية (10 أحرف على الأقل).', 1);
      btn.disabled = true; msg(m, 'جارٍ النشر...');
      var sid = rid(20), code = newCode(), now = Date.now();
      load().then(function (s) {
        var u = s.auth && s.auth.currentUser;
        if (!u) { btn.disabled = false; msg(m, 'نشر الرواية يتطلب تسجيل الدخول.', 1); throw { code: 'noauth' }; }
        var b = s.f.writeBatch(s.db);
        b.set(s.f.doc(s.db, 'ugc_stories', sid), { title: T, author: A, genre: genre.value, desc: D, cover: coverImg, status: 'live', ts: now, n: 0, owner: u.uid, ownerEmail: u.email || '' });
        b.set(s.f.doc(s.db, 'ugc_keys', sid), { code: code });
        return b.commit().then(function () { return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid)); });
      }).then(function (snap) {
        remember(sid, code, T, 0); COVERS[sid] = coverImg;
        done(sid, code, T, snap.exists() ? snap.data().status : 'live');
      }).catch(function (x) { btn.disabled = false; msg(m, err(x), 1); });
    });
    function done(sid, code, T, st) {
      root.textContent = '';
      root.appendChild($('h1', 'pt', st === 'pending' ? 'تم استلام روايتك' : 'تم نشر روايتك'));
      if (st === 'pending') root.appendChild($('p', 'lead', 'ستظهر الرواية للقرّاء بعد مراجعتها.'));
      else root.appendChild($('p', 'lead', 'روايتك منشورة الآن. الخطوة التالية: أضف الفصل الأول.'));
      var box = $('div', 'ug-code');
      box.appendChild($('div', 'ug-cl', 'كود التعديل الخاص بروايتك'));
      var cv = $('div', 'ug-cv', code); cv.dir = 'ltr'; box.appendChild(cv);
      var cp = $('button', 'btn ug-btn ug-sm', 'نسخ الكود'); cp.type = 'button';
      cp.addEventListener('click', function () { try { navigator.clipboard.writeText(code).then(function () { cp.textContent = 'تم النسخ'; }); } catch (e) {} });
      box.appendChild(cp);
      box.appendChild($('p', 'ug-warn', 'احفظ هذا الكود الآن. يظهر مرة واحدة فقط، ولا يمكن استرجاعه إن ضاع. بدونه لا تستطيع تعديل الرواية أو إضافة فصول. تم حفظه أيضاً على هذا الجهاز.'));
      root.appendChild(box);
      var a1 = $('a', 'btn ug-btn', 'أضف الفصل الأول'); a1.href = '/ar/my/?id=' + sid;
      var a2 = $('a', 'btn ug-btn ghost', 'افتح روايتك'); a2.href = '/ar/s/?id=' + sid;
      var a3 = $('a', 'btn ug-btn ghost', 'رواياتي'); a3.href = '/ar/write/';
      var row = $('div', 'ug-row'); row.appendChild(a1); row.appendChild(a2); row.appendChild(a3); root.appendChild(row);
    }
  }

  /* ---------------- COMMUNITY INDEX ---------------- */
  function community() {
    var top = $('div', 'ug-top');
    top.appendChild($('h1', 'pt', 'قصص القرّاء'));
    var w = $('a', 'btn ug-btn', 'اكتب قصتك'); w.href = '/ar/write/'; top.appendChild(w);
    root.appendChild(top);
    root.appendChild($('p', 'lead', 'قصص كتبها قرّاء عش الروايات. لقصصنا الأصلية ارجع إلى الصفحة الرئيسية.'));
    var m = mine(), ids = Object.keys(m);
    if (ids.length) {
      var mb = $('div', 'ug-mine'); mb.appendChild($('div', 'ug-cl', 'قصصي على هذا الجهاز'));
      ids.forEach(function (id) { var a = $('a', 'ug-chip', m[id].t || 'قصتي'); a.href = '/ar/my/?id=' + id; mb.appendChild(a); });
      root.appendChild(mb);
    }
    var list = $('div', 'ug-list'); list.appendChild($('p', 'acct-note', 'جارٍ التحميل...')); root.appendChild(list);
    load().then(function (s) {
      return s.f.getDocs(s.f.query(s.f.collection(s.db, 'ugc_stories'), s.f.where('status', '==', 'live')));
    }).then(function (qs_) {
      var a = []; qs_.forEach(function (d) { var x = d.data(); x.id = d.id; a.push(x); });
      a.sort(function (p, q) { return (q.ts || 0) - (p.ts || 0); });
      list.textContent = '';
      if (!a.length) { list.appendChild($('p', 'acct-note', 'لا توجد قصص بعد. كن أول من ينشر قصته!')); return; }
      a.forEach(function (x) {
        var c = $('a', 'card'); c.href = '/ar/s/?id=' + x.id;
        var cv = $('div', 'cover');
        var im = document.createElement('img'); im.src = x.cover || ''; im.alt = 'غلاف ' + x.title; im.loading = 'lazy'; im.width = 400; im.height = 600; cv.appendChild(im);
        c.appendChild(cv);
        c.appendChild($('div', 'card-t', x.title));
        var gg = (x.genres && x.genres.length ? x.genres : [x.genre]).filter(Boolean).join(' · ');
        c.appendChild($('div', 'card-m', gg + ' · ' + (x.n || 0) + ' ' + ((x.n || 0) === 1 ? 'فصل' : 'فصول')));
        list.appendChild(c);
      });
    }).catch(function () { list.textContent = ''; list.appendChild($('p', 'acct-note', 'تعذر تحميل القصص. حاول لاحقاً.')); });
  }

  function sc(v, l) { var d = $('div'); var b = document.createElement('b'); b.textContent = v; var sp = document.createElement('span'); sp.textContent = l; d.appendChild(b); d.appendChild(sp); return d; }
  /* ---------------- READ ---------------- */
  function read() {
    var sid = qs('id'), cn = parseInt(qs('c'), 10) || 0;
    if (!sid) { root.appendChild($('p', 'lead', 'القصة غير موجودة.')); return; }
    root.appendChild($('p', 'acct-note', 'جارٍ التحميل...'));
    load().then(function (s) {
      return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid)).then(function (sn) {
        if (!sn.exists()) throw 0;
        var st = sn.data();
        if ((st.visibility === 'private' && !mine()[sid]) || (st.status !== 'live' && !(st.status === 'hidden' && mine()[sid]))) { root.textContent = ''; root.appendChild($('p', 'lead', st.status === 'pending' ? 'هذه القصة قيد المراجعة وستظهر قريباً.' : 'هذه القصة غير متاحة حالياً.')); return; }
        document.title = st.title + ' | عش الروايات';
        root.textContent = '';
        if (!cn) {
          var cr = $('nav', 'crumbs');
          var c1 = $('a', null, 'الرئيسية'); c1.href = '/ar/'; cr.appendChild(c1);
          cr.appendChild(document.createTextNode(' / ' + st.title));
          root.appendChild(cr);
          var book = $('div', 'book');
          var cv = $('div', 'cover lg');
          var cim = document.createElement('img'); cim.src = st.cover || ''; cim.alt = 'غلاف ' + st.title; cim.width = 400; cim.height = 600; cv.appendChild(cim);
          book.appendChild(cv);
          var col = $('div');
          col.appendChild($('h1', 'bt', st.title));
          col.appendChild($('div', 'row-m', 'بقلم ' + st.author));
          var sg = $('div', 'stats');
          sg.appendChild(sc((st.n || 0), 'الفصول'));
          sg.appendChild(sc(st.genre, 'النوع'));
          sg.appendChild(sc('منشورة', 'الحالة'));
          col.appendChild(sg);
          var tg = $('div', 'tags');
          tg.appendChild($('span', 'tag', st.genre));
          col.appendChild(tg);
          col.appendChild($('p', 'blurb', st.desc));
          if ((st.n || 0) > 0) {
            var go = $('a', 'go', 'ابدأ القراءة'); go.href = '/ar/s/?id=' + sid + '&c=1';
            var favL = loadW('nn-app-fav-ar', []), lovL = loadW('nn-app-love-ar', []);
            var row = $('div', 'rbt'); row.appendChild(go);
            var bf = $('button', favL.indexOf(sid) > -1 ? 'on' : null, favL.indexOf(sid) > -1 ? 'في المفضلة' : 'أضف إلى المفضلة');
            bf.type = 'button';
            bf.onclick = function () { var f = loadW('nn-app-fav-ar', []), i = f.indexOf(sid); if (i > -1) f.splice(i, 1); else f.push(sid); saveW('nn-app-fav-ar', f); read(); };
            var ba = $('button', null, 'إضافة لقائمة'); ba.type = 'button';
            ba.onclick = function () {
              var L = loadW('nn-app-lists-ar', {}), names = Object.keys(L);
              var n = prompt('اختاري قائمة (اكتبي اسمًا جديدًا لإنشائها):' + (names.length ? '\n' + names.join(' / ') : ''), names[0] || 'اسم القائمة الجديدة');
              if (!n) return; n = n.trim(); if (!n) return;
              L[n] = L[n] || []; if (L[n].indexOf(sid) < 0) L[n].push(sid);
              saveW('nn-app-lists-ar', L); alert('تم الحفظ');
            };
            row.appendChild(bf); row.appendChild(ba); col.appendChild(row);
            var dlrow = $('div', 'rdlw'); var bd = $('button', 'rdlbig', 'تحميل للقراءة بدون إنترنت'); bd.type = 'button';
            bd.onclick = function () { bd.disabled = true; bd.textContent = 'جارٍ التحميل'; downloadStory(sid, st).then(function () { bd.disabled = false; bd.textContent = 'تحميل للقراءة بدون إنترنت'; }, function () { bd.disabled = false; bd.textContent = 'تحميل'; alert('تعذر التحميل. حاول مرة أخرى.'); }); };
            dlrow.appendChild(bd);
            var dln = $('span', 'rdlnote', 'تُحفظ الرواية على جهازك وتقرأيها بدون اتصال.'); dlrow.appendChild(dln);
            col.appendChild(dlrow);
          }
          else col.appendChild($('p', 'lead', 'لم يُضف أي فصل بعد. عُد قريباً.'));
          book.appendChild(col); root.appendChild(book);
          root.appendChild($('h2', null, 'الفصول'));
          var chw = $('div', 'chapters'); root.appendChild(chw);
          var jobs = []; for (var i = 1; i <= (st.n || 0); i++) jobs.push(s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid, 'ch', String(i))));
          return Promise.all(jobs).then(function (rs) {
            rs.forEach(function (r, k) {
              if (!r.exists()) return;
              var a = $('a', 'chap'); a.href = '/ar/s/?id=' + sid + '&c=' + (k + 1);
              a.appendChild($('span', 'cn', String(k + 1)));
              a.appendChild($('span', 'ct', r.data().title));
              a.appendChild($('span', 'cg', 'اقرأ'));
              chw.appendChild(a);
            });
          });
        }
        var head = $('div', 'ug-head');
        var hb = $('div', 'ug-hb');
        hb.appendChild($('h1', 'pt', st.title));
        hb.appendChild($('div', 'ug-cm', 'بقلم ' + st.author + ' · ' + st.genre));
        head.appendChild(hb); root.appendChild(head);
        return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid, 'ch', String(cn))).then(function (r) {
          if (!r.exists()) { root.appendChild($('p', 'lead', 'هذا الفصل غير موجود.')); return; }
          var d = r.data(); document.title = d.title + ' - ' + st.title + ' | عش الروايات';
          root.appendChild($('div', 'ug-cn', 'الفصل ' + cn + ' من ' + st.n));
          root.appendChild($('h2', 'ug-chn', d.title));
          var body = $('div', 'ug-body'); paras(body, d.text); root.appendChild(body);
          var nav = $('div', 'ug-nav');
          if (cn < st.n) { var nx = $('a', 'btn ug-btn', 'الفصل التالي'); nx.href = '/ar/s/?id=' + sid + '&c=' + (cn + 1); nav.appendChild(nx); }
          var ix = $('a', 'btn ug-btn ghost', 'كل الفصول'); ix.href = '/ar/s/?id=' + sid; nav.appendChild(ix);
          if (cn > 1) { var pv = $('a', 'btn ug-btn ghost', 'الفصل السابق'); pv.href = '/ar/s/?id=' + sid + '&c=' + (cn - 1); nav.appendChild(pv); }
          root.appendChild(nav);
        });
      }).then(function () {
        var rp = $('button', 'ug-report', 'الإبلاغ عن هذه القصة'); rp.type = 'button';
        rp.addEventListener('click', function () {
          rp.disabled = true;
          s.f.setDoc(s.f.doc(s.db, 'ugc_reports', rid(20)), { sid: sid, c: cn, ts: Date.now(), why: 'report' }).then(function () { rp.textContent = 'شكراً، وصل بلاغك.'; }).catch(function () { rp.textContent = 'تعذر الإرسال.'; });
        });
        root.appendChild(rp);
      });
    }).catch(function () { root.textContent = ''; root.appendChild($('p', 'lead', 'تعذر فتح القصة. قد يكون الرابط غير صحيح.')); });
  }

  /* ---------------- MANAGE ---------------- */
  function manage() {
    var sid = qs('id'), saved = mine()[sid];
    root.appendChild($('h1', 'pt', 'إدارة قصتي'));
    if (!sid) { root.appendChild($('p', 'lead', 'افتح هذه الصفحة من رابط قصتك.')); return; }
    var box = $('div', 'ug-auth'), ci = input(20, 'XXXXX-XXXXX'); ci.dir = 'ltr'; ci.autocapitalize = 'characters'; ci.autocomplete = 'off';
    if (saved) ci.value = saved.c;
    box.appendChild(field('كود التعديل', ci, 'الكود الذي ظهر لك عند نشر القصة.'));
    var bm = $('div', 'ug-msg'); bm.hidden = true;
    var bb = $('button', 'btn ug-btn', 'دخول'); bb.type = 'button';
    box.appendChild(bm); box.appendChild(bb); root.appendChild(box);
    var panel = $('div', 'ug-panel'); root.appendChild(panel);
    var S = null, CODE = '', ST = null;
    bb.addEventListener('click', function () {
      var code = normCode(ci.value); if (code.length < 8) return msg(bm, 'اكتب الكود كاملاً.', 1);
      bb.disabled = true; msg(bm, 'جارٍ التحقق...');
      load().then(function (s) {
        S = s;
        return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid)).then(function (sn) {
          if (!sn.exists()) throw { code: 'nf' };
          ST = sn.data();
          return s.f.setDoc(s.f.doc(s.db, 'ugc_tickets', rid(20)), { sid: sid, code: code });
        });
      }).then(function () { CODE = code; remember(sid, code, ST.title); box.hidden = true; draw(); })
        .catch(function (e) { bb.disabled = false; msg(bm, e && e.code === 'nf' ? 'القصة غير موجودة.' : (/permission/.test(e && e.code || '') ? 'الكود غير صحيح.' : 'تعذر الاتصال. حاول مرة أخرى.'), 1); });
    });
    if (saved) bb.click();

    function draw() {
      panel.textContent = '';
      var h = $('div', 'ug-head'); h.appendChild($('h2', 'ug-h2', ST.title));
      var vw = $('a', 'ug-chip', 'افتح صفحة القراءة'); vw.href = '/ar/s/?id=' + sid; h.appendChild(vw);
      if (ST.status === 'pending') h.appendChild($('div', 'ug-note', 'القصة قيد المراجعة ولن يراها القرّاء حتى تتم الموافقة.'));
      panel.appendChild(h);
      /* chapters */
      var lst = $('div', 'ug-toc'); lst.appendChild($('h2', 'ug-h2', 'الفصول (' + ST.n + ')'));
      for (var i = 1; i <= ST.n; i++) (function (k) {
        var r = $('div', 'ug-tr2'); r.appendChild($('span', '', 'الفصل ' + k));
        var eb = $('button', 'ug-chip', 'تعديل'); eb.type = 'button'; eb.addEventListener('click', function () { chapterForm(k); });
        r.appendChild(eb); lst.appendChild(r);
      })(i);
      var ab = $('button', 'btn ug-btn', 'أضف فصلاً جديداً'); ab.type = 'button'; ab.addEventListener('click', function () { chapterForm(ST.n + 1); });
      lst.appendChild(ab); panel.appendChild(lst);
      /* story details */
      var det = $('form', 'ug-form'); det.noValidate = true; det.appendChild($('h2', 'ug-h2', 'بيانات القصة'));
      var t = input(100), a = input(60), g = genreSel(ST.genre), d = area(1200, 4);
      var cvImg = ST.cover || COVERS[sid] || '';
      t.value = ST.title; a.value = ST.author; d.value = ST.desc;
      det.appendChild(field('عنوان القصة', t)); det.appendChild(field('اسم الكاتب', a)); det.appendChild(field('النوع', g));
      det.appendChild(field('صورة الغلاف', coverPick(function (x) { cvImg = x; }), 'اختر صورة جديدة لتبديل الغلاف.'));
      det.appendChild(field('نبذة', d));
      var dm = $('div', 'ug-msg'); dm.hidden = true; det.appendChild(dm);
      var sb = $('button', 'btn ug-btn', 'حفظ البيانات'); sb.type = 'submit'; det.appendChild(sb);
      var hide = ST.status === 'pending' ? null : $('button', 'ug-report', ST.status === 'hidden' ? 'إظهار القصة للقرّاء' : 'إخفاء القصة عن القرّاء'); if (hide) hide.type = 'button';
      det.addEventListener('submit', function (e) {
        e.preventDefault(); if (t.value.trim().length < 2 || !a.value.trim() || d.value.trim().length < 10) return msg(dm, 'أكمل كل الحقول.', 1);
        var nd = { title: t.value.trim(), author: a.value.trim(), genre: g.value, desc: d.value.trim(), status: ST.status, n: ST.n };
        if (cvImg) nd.cover = cvImg;
        saveStory(nd, dm, sb);
      });
      if (hide) { hide.addEventListener('click', function () { saveStory({ title: ST.title, author: ST.author, genre: ST.genre, desc: ST.desc, status: ST.status === 'hidden' ? 'live' : 'hidden', n: ST.n }, dm, sb); }); det.appendChild(hide); }
      panel.appendChild(det);
      panel.appendChild($('div', 'ug-chform'));
    }
    function saveStory(nd, m, btn) {
      btn.disabled = true; msg(m, 'جارٍ الحفظ...');
      var p = proofBatch(S, sid, CODE); nd.ts = ST.ts; nd.t = p.t;
      p.b.update(S.f.doc(S.db, 'ugc_stories', sid), nd);
      p.b.commit().then(function () { delete nd.t; if (nd.cover) COVERS[sid] = nd.cover; ST = nd; ST.ts = nd.ts; draw(); var mm = panel.querySelector('.ug-msg'); if (mm) msg(mm, 'تم الحفظ.'); }).catch(function (e) { btn.disabled = false; msg(m, err(e), 1); });
    }
    function chapterForm(k) {
      var host = panel.querySelector('.ug-chform'); host.textContent = '';
      var isNew = k > ST.n, f = $('form', 'ug-form'); f.noValidate = true;
      f.appendChild($('h2', 'ug-h2', isNew ? 'فصل جديد (' + k + ')' : 'تعديل الفصل ' + k));
      var ct = input(150), cx = area(40000, 16), cnt = $('span', 'ug-h', '0 كلمة');
      var cn = input(6); cn.type = 'number'; cn.min = 1; cn.max = 500; cn.value = k; cn.dir = 'ltr';
      cx.addEventListener('input', function () { cnt.textContent = words(cx.value) + ' كلمة'; });
      f.appendChild(field('عنوان الفصل', ct));
      f.appendChild(field('رقم الفصل', cn, 'مملوء بالرقم التالي. غيّره لإضافة فصل في المنتصف أو لسد فجوة.'));
      var w = field('نص الفصل', cx); w.appendChild(cnt); f.appendChild(w);
      var m = $('div', 'ug-msg'); m.hidden = true; f.appendChild(m);
      var sb = $('button', 'btn ug-btn', isNew ? 'انشر الفصل' : 'احفظ التعديل'); sb.type = 'submit'; f.appendChild(sb);
      host.appendChild(f); f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!isNew) { ct.disabled = cx.disabled = cn.disabled = sb.disabled = true; S.f.getDoc(S.f.doc(S.db, 'ugc_stories', sid, 'ch', String(k))).then(function (r) { var d = r.data(); ct.value = d.title; cx.value = d.text; cnt.textContent = words(d.text) + ' كلمة'; ct.disabled = cx.disabled = sb.disabled = false; }); }
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var C = ct.value.trim(), X = cx.value.trim(), K = parseInt(cn.value, 10) || k;
        if (!C) return msg(m, 'اكتب عنوان الفصل.', 1);
        if (!(K >= 1 && K <= 500)) return msg(m, 'رقم الفصل غير صحيح.', 1);
        if (X.length < 200) return msg(m, 'نص الفصل قصير جداً. اكتب 200 حرف على الأقل.', 1);
        sb.disabled = true; msg(m, 'جارٍ الحفظ...');
        var p = proofBatch(S, sid, CODE), now = Date.now();
        var cref = S.f.doc(S.db, 'ugc_stories', sid, 'ch', String(K));
        if (isNew) {
          p.b.set(cref, { title: C, text: X, no: K, ts: now, t: p.t });
          p.b.update(S.f.doc(S.db, 'ugc_stories', sid), { title: ST.title, author: ST.author, genre: ST.genre, desc: ST.desc, status: ST.status, ts: ST.ts, n: Math.max(ST.n, K), t: p.t });
        } else p.b.set(cref, { title: C, text: X, no: K, ts: now, t: p.t });
        p.b.commit().then(function () { if (isNew) ST.n = Math.max(ST.n, K); draw(); var mm = panel.querySelector('.ug-msg'); if (mm) msg(mm, isNew ? 'تم نشر الفصل.' : 'تم حفظ التعديل.'); }).catch(function (e) { sb.disabled = false; msg(m, err(e), 1); });
      });
    }
  }

  /* ---------------- MODERATE (private takedown page) ---------------- */
  function moderate() {
    var k = (location.hash || '').replace(/^#k=/, '') || (function () { try { return localStorage.getItem('nn-mod') || ''; } catch (e) { return ''; } })();
    root.appendChild($('h1', 'pt', 'إدارة القصص'));
    root.appendChild($('p', 'lead', 'كل القصص المنشورة. اضغط «إزالة» لإخفاء أي قصة فوراً عن الموقع.'));
    if (!k) { root.appendChild($('p', 'ug-msg bad', 'افتح الرابط الخاص بك كاملاً.')); return; }
    try { localStorage.setItem('nn-mod', k); history.replaceState(null, '', location.pathname); } catch (e) {}
    var list = $('div', 'ug-list'); list.appendChild($('p', 'acct-note', 'جارٍ التحميل...')); root.appendChild(list);
    function setStatus(S, x, to, btn, card) {
      btn.disabled = true;
      var b = S.f.writeBatch(S.db), tid = rid(20);
      b.set(S.f.doc(S.db, 'ugc_tickets', tid), { sid: '__admin', code: k });
      b.update(S.f.doc(S.db, 'ugc_stories', x.id), { status: to, t: tid });
      b.commit().then(function () {
        card.classList.toggle('ug-gone', to === 'removed');
        btn.textContent = to === 'removed' ? 'تمت الإزالة. تراجع' : 'إزالة القصة'; btn.className = 'btn ug-btn ' + (to === 'removed' ? 'ghost' : 'ug-danger');
        btn.onclick = function () { setStatus(S, x, to === 'removed' ? 'live' : 'removed', btn, card); }; btn.disabled = false;
      }).catch(function () { btn.disabled = false; btn.textContent = 'تعذر التنفيذ. تأكد من الرابط'; });
    }
    load().then(function (S) {
      return S.f.getDocs(S.f.query(S.f.collection(S.db, 'ugc_stories'), S.f.where('status', '==', 'live'))).then(function (qs_) {
        var a = []; qs_.forEach(function (d) { var x = d.data(); x.id = d.id; a.push(x); });
        a.sort(function (p, q) { return (q.ts || 0) - (p.ts || 0); });
        list.textContent = '';
        if (!a.length) { list.appendChild($('p', 'acct-note', 'لا توجد قصص منشورة بعد.')); return; }
        a.forEach(function (x) {
          var c = $('div', 'ug-card ug-mod'); c.appendChild(cover(x, x.id));
          var bd = $('div', 'ug-cb'); bd.appendChild($('div', 'ug-ct', x.title)); bd.appendChild($('div', 'ug-cm', 'بقلم ' + x.author + ' · ' + x.genre + ' · ' + x.n + ' فصل'));
          bd.appendChild($('p', 'ug-cd', x.desc));
          var row = $('div', 'ug-row');
          var rd = $('a', 'btn ug-btn ghost', 'اقرأ'); rd.href = '/ar/s/?id=' + x.id + '&c=1'; rd.target = '_blank';
          var rm = $('button', 'btn ug-btn ug-danger', 'إزالة القصة'); rm.type = 'button'; rm.onclick = function () { setStatus(S, x, 'removed', rm, c); };
          row.appendChild(rd); row.appendChild(rm); bd.appendChild(row); c.appendChild(bd); list.appendChild(c);
        });
      });
    }).catch(function () { list.textContent = ''; list.appendChild($('p', 'acct-note', 'تعذر التحميل.')); });
  }

  ({ write: write, community: community, read: read, manage: manage, moderate: moderate })[mode]();
})();
