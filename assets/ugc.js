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
    fb = Promise.all([import('/assets/vendor/firebase-app.js'), import('/assets/vendor/firebase-firestore.js')]).then(function (m) {
      return { f: m[1], db: m[1].getFirestore(m[0].initializeApp(CFG, 'ugc')) };
    });
    return fb;
  }
  function $(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function rid(n) { var a = new Uint8Array(n), s = '', i, A = 'abcdefghjkmnpqrstuvwxyz23456789'; crypto.getRandomValues(a); for (i = 0; i < n; i++) s += A[a[i] % A.length]; return s; }
  function newCode() { var a = new Uint8Array(10), s = '', i, A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; crypto.getRandomValues(a); for (i = 0; i < 10; i++) { s += A[a[i] % A.length]; if (i === 4) s += '-'; } return s; }
  function normCode(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 10 ? c.slice(0, 5) + '-' + c.slice(5) : c; }
  function qs(k) { return new URLSearchParams(location.search).get(k) || ''; }
  function mine() { try { return JSON.parse(localStorage.getItem('nn-ugc') || '{}'); } catch (e) { return {}; } }
  function remember(sid, code, title) { var m = mine(); m[sid] = { c: code, t: title }; try { localStorage.setItem('nn-ugc', JSON.stringify(m)); } catch (e) {} }
  function msg(box, text, bad) { box.textContent = text; box.className = 'ug-msg' + (bad ? ' bad' : ' ok'); box.hidden = !text; }
  function paras(host, text) { String(text).split(/\n+/).forEach(function (p) { p = p.trim(); if (p) host.appendChild($('p', '', p)); }); }
  function words(t) { return (String(t).trim().match(/\S+/g) || []).length; }
  function cover(st, id, big) {
    var h = 0, i; for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    var P = [['#7a2e5c', '#c4577f'], ['#2e4a7a', '#5b86c4'], ['#2f5a3d', '#6aa57e'], ['#7a4a2e', '#c48a57'], ['#4a2e7a', '#8b66c4'], ['#7a2e3a', '#c4575f']][h % 6];
    var c = $('div', 'ug-cover' + (big ? ' big' : '')); c.style.background = 'linear-gradient(155deg,' + P[0] + ',' + P[1] + ')';
    c.appendChild($('div', 'ug-cover-t', st.title)); c.appendChild($('div', 'ug-cover-a', st.author)); return c;
  }
  function field(label, el, hint) { var w = $('label', 'ug-f'); w.appendChild($('span', 'ug-l', label)); w.appendChild(el); if (hint) w.appendChild($('span', 'ug-h', hint)); return w; }
  function input(max, ph) { var i = $('input', 'ug-i'); i.type = 'text'; i.maxLength = max; if (ph) i.placeholder = ph; return i; }
  function area(max, rows) { var t = $('textarea', 'ug-i ug-t'); t.maxLength = max; t.rows = rows; return t; }
  function genreSel(v) { var s = $('select', 'ug-i'); GENRES.forEach(function (g) { var o = $('option', '', g); o.value = g; s.appendChild(o); }); if (v) s.value = v; return s; }
  function err(e) { var c = e && e.code || ''; if (/permission/.test(c)) return 'تعذر الحفظ. تأكد أن الكود صحيح وأن النص ليس طويلاً جداً أو قصيراً جداً.'; return 'تعذر الاتصال. حاول مرة أخرى بعد قليل.'; }

  /* ticket + batch helpers: a ticket is proof of the edit code, created in the same batch as the write */
  function proofBatch(s, sid, code) {
    var b = s.f.writeBatch(s.db), tid = rid(20);
    b.set(s.f.doc(s.db, 'ugc_tickets', tid), { sid: sid, code: code });
    return { b: b, t: tid };
  }

  /* ---------------- WRITE ---------------- */
  function write() {
    root.appendChild($('h1', 'pt', 'اكتب قصتك وانشرها'));
    root.appendChild($('p', 'lead', 'أي شخص يستطيع نشر قصته هنا مجاناً بدون حساب. تُنشر القصة فوراً، وتحصل على كود خاص بك لتعديلها وإضافة فصول جديدة لاحقاً.'));
    var rules = $('p', 'ug-note', 'نرجو أن تكون القصة مناسبة للعائلة: بدون ألفاظ نابية أو مشاهد صريحة، وأن تكون من تأليفك. لنا الحق في إخفاء أي قصة مخالفة.');
    root.appendChild(rules);
    var f = $('form', 'ug-form'); f.noValidate = true;
    var title = input(100), author = input(60), genre = genreSel(), desc = area(1200, 4), ct = input(150), ctx = area(40000, 14);
    var cnt = $('span', 'ug-h', '0 كلمة');
    ctx.addEventListener('input', function () { cnt.textContent = words(ctx.value) + ' كلمة'; });
    f.appendChild(field('عنوان القصة', title));
    f.appendChild(field('اسم الكاتب', author, 'الاسم الذي سيظهر تحت عنوان القصة.'));
    f.appendChild(field('النوع', genre));
    f.appendChild(field('نبذة عن القصة', desc, 'سطران أو ثلاثة تشجّع القارئ على البدء.'));
    f.appendChild($('h2', 'ug-h2', 'الفصل الأول'));
    f.appendChild(field('عنوان الفصل', ct));
    var w = field('نص الفصل', ctx); w.appendChild(cnt); f.appendChild(w);
    var m = $('div', 'ug-msg'); m.hidden = true; f.appendChild(m);
    var btn = $('button', 'btn ug-btn', 'انشر القصة'); btn.type = 'submit'; f.appendChild(btn);
    root.appendChild(f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var T = title.value.trim(), A = author.value.trim(), D = desc.value.trim(), C = ct.value.trim(), X = ctx.value.trim();
      if (T.length < 2) return msg(m, 'اكتب عنوان القصة.', 1);
      if (!A) return msg(m, 'اكتب اسم الكاتب.', 1);
      if (D.length < 10) return msg(m, 'اكتب نبذة قصيرة عن القصة (10 أحرف على الأقل).', 1);
      if (!C) return msg(m, 'اكتب عنوان الفصل الأول.', 1);
      if (X.length < 200) return msg(m, 'نص الفصل قصير جداً. اكتب 200 حرف على الأقل.', 1);
      btn.disabled = true; msg(m, 'جارٍ النشر...');
      var sid = rid(20), code = newCode(), now = Date.now();
      load().then(function (s) {
        var b = s.f.writeBatch(s.db);
        b.set(s.f.doc(s.db, 'ugc_stories', sid), { title: T, author: A, genre: genre.value, desc: D, status: 'live', ts: now, n: 1 });
        b.set(s.f.doc(s.db, 'ugc_keys', sid), { code: code });
        b.set(s.f.doc(s.db, 'ugc_stories', sid, 'ch', '1'), { title: C, text: X, no: 1, ts: now });
        return b.commit().then(function () { return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid)); });
      }).then(function (snap) {
        remember(sid, code, T);
        done(sid, code, T, snap.exists() ? snap.data().status : 'live');
      }).catch(function (x) { btn.disabled = false; msg(m, err(x), 1); });
    });
    function done(sid, code, T, st) {
      root.textContent = '';
      root.appendChild($('h1', 'pt', st === 'pending' ? 'تم استلام قصتك' : 'تم نشر قصتك'));
      if (st === 'pending') root.appendChild($('p', 'lead', 'ستظهر القصة للقرّاء بعد مراجعتها.'));
      var box = $('div', 'ug-code');
      box.appendChild($('div', 'ug-cl', 'كود التعديل الخاص بقصتك'));
      var cv = $('div', 'ug-cv', code); cv.dir = 'ltr'; box.appendChild(cv);
      var cp = $('button', 'btn ug-btn ug-sm', 'نسخ الكود'); cp.type = 'button';
      cp.addEventListener('click', function () { try { navigator.clipboard.writeText(code).then(function () { cp.textContent = 'تم النسخ'; }); } catch (e) {} });
      box.appendChild(cp);
      box.appendChild($('p', 'ug-warn', 'احفظ هذا الكود الآن. يظهر مرة واحدة فقط، ولا يمكن استرجاعه إن ضاع. بدونه لا تستطيع تعديل القصة أو إضافة فصول. تم حفظه أيضاً على هذا الجهاز.'));
      root.appendChild(box);
      var a1 = $('a', 'btn ug-btn', 'افتح قصتي'); a1.href = '/ar/s/?id=' + sid;
      var a2 = $('a', 'btn ug-btn ghost', 'أضف فصلاً جديداً'); a2.href = '/ar/my/?id=' + sid;
      var row = $('div', 'ug-row'); row.appendChild(a1); row.appendChild(a2); root.appendChild(row);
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
        var c = $('a', 'ug-card'); c.href = '/ar/s/?id=' + x.id;
        c.appendChild(cover(x, x.id));
        var bd = $('div', 'ug-cb');
        bd.appendChild($('div', 'ug-ct', x.title));
        bd.appendChild($('div', 'ug-cm', 'بقلم ' + x.author));
        var tg = $('div', 'ug-tags'); tg.appendChild($('span', 'ug-tag', x.genre)); tg.appendChild($('span', 'ug-tag', x.n + ' ' + (x.n > 10 ? 'فصلاً' : (x.n === 1 ? 'فصل' : 'فصول')))); bd.appendChild(tg);
        bd.appendChild($('p', 'ug-cd', x.desc.length > 130 ? x.desc.slice(0, 130).replace(/\s+\S*$/, '') + '…' : x.desc));
        c.appendChild(bd);
        list.appendChild(c);
      });
    }).catch(function () { list.textContent = ''; list.appendChild($('p', 'acct-note', 'تعذر تحميل القصص. حاول لاحقاً.')); });
  }

  /* ---------------- READ ---------------- */
  function read() {
    var sid = qs('id'), cn = parseInt(qs('c'), 10) || 0;
    if (!sid) { root.appendChild($('p', 'lead', 'القصة غير موجودة.')); return; }
    root.appendChild($('p', 'acct-note', 'جارٍ التحميل...'));
    load().then(function (s) {
      return s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid)).then(function (sn) {
        if (!sn.exists()) throw 0;
        var st = sn.data();
        if (st.status !== 'live' && !(st.status === 'hidden' && mine()[sid])) { root.textContent = ''; root.appendChild($('p', 'lead', st.status === 'pending' ? 'هذه القصة قيد المراجعة وستظهر قريباً.' : 'هذه القصة غير متاحة حالياً.')); return; }
        document.title = st.title + ' | عش الروايات';
        root.textContent = '';
        var head = $('div', 'ug-head' + (cn ? '' : ' ug-hero'));
        if (!cn) head.appendChild(cover(st, sid, true));
        var hb = $('div', 'ug-hb');
        hb.appendChild($('div', 'ug-badge', 'قصة من القرّاء'));
        hb.appendChild($('h1', 'pt', st.title));
        hb.appendChild($('div', 'ug-cm', 'بقلم ' + st.author + ' · ' + st.genre));
        head.appendChild(hb); root.appendChild(head);
        if (!cn) {
          root.appendChild($('p', 'ug-desc', st.desc));
          var go = $('a', 'btn ug-btn', 'ابدأ القراءة'); go.href = '/ar/s/?id=' + sid + '&c=1'; root.appendChild(go);
          var toc = $('div', 'ug-toc'); toc.appendChild($('h2', 'ug-h2', 'الفصول (' + st.n + ')')); root.appendChild(toc);
          var jobs = []; for (var i = 1; i <= st.n; i++) jobs.push(s.f.getDoc(s.f.doc(s.db, 'ugc_stories', sid, 'ch', String(i))));
          return Promise.all(jobs).then(function (rs) {
            rs.forEach(function (r, k) { if (!r.exists()) return; var a = $('a', 'ug-tr', (k + 1) + '. ' + r.data().title); a.href = '/ar/s/?id=' + sid + '&c=' + (k + 1); toc.appendChild(a); });
          });
        }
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
      t.value = ST.title; a.value = ST.author; d.value = ST.desc;
      det.appendChild(field('عنوان القصة', t)); det.appendChild(field('اسم الكاتب', a)); det.appendChild(field('النوع', g)); det.appendChild(field('نبذة', d));
      var dm = $('div', 'ug-msg'); dm.hidden = true; det.appendChild(dm);
      var sb = $('button', 'btn ug-btn', 'حفظ البيانات'); sb.type = 'submit'; det.appendChild(sb);
      var hide = ST.status === 'pending' ? null : $('button', 'ug-report', ST.status === 'hidden' ? 'إظهار القصة للقرّاء' : 'إخفاء القصة عن القرّاء'); if (hide) hide.type = 'button';
      det.addEventListener('submit', function (e) {
        e.preventDefault(); if (t.value.trim().length < 2 || !a.value.trim() || d.value.trim().length < 10) return msg(dm, 'أكمل كل الحقول.', 1);
        saveStory({ title: t.value.trim(), author: a.value.trim(), genre: g.value, desc: d.value.trim(), status: ST.status, n: ST.n }, dm, sb);
      });
      if (hide) { hide.addEventListener('click', function () { saveStory({ title: ST.title, author: ST.author, genre: ST.genre, desc: ST.desc, status: ST.status === 'hidden' ? 'live' : 'hidden', n: ST.n }, dm, sb); }); det.appendChild(hide); }
      panel.appendChild(det);
      panel.appendChild($('div', 'ug-chform'));
    }
    function saveStory(nd, m, btn) {
      btn.disabled = true; msg(m, 'جارٍ الحفظ...');
      var p = proofBatch(S, sid, CODE); nd.ts = ST.ts; nd.t = p.t;
      p.b.update(S.f.doc(S.db, 'ugc_stories', sid), nd);
      p.b.commit().then(function () { delete nd.t; ST = nd; ST.ts = nd.ts; draw(); var mm = panel.querySelector('.ug-msg'); if (mm) msg(mm, 'تم الحفظ.'); }).catch(function (e) { btn.disabled = false; msg(m, err(e), 1); });
    }
    function chapterForm(k) {
      var host = panel.querySelector('.ug-chform'); host.textContent = '';
      var isNew = k > ST.n, f = $('form', 'ug-form'); f.noValidate = true;
      f.appendChild($('h2', 'ug-h2', isNew ? 'فصل جديد (' + k + ')' : 'تعديل الفصل ' + k));
      var ct = input(150), cx = area(40000, 16), cnt = $('span', 'ug-h', '0 كلمة');
      cx.addEventListener('input', function () { cnt.textContent = words(cx.value) + ' كلمة'; });
      f.appendChild(field('عنوان الفصل', ct)); var w = field('نص الفصل', cx); w.appendChild(cnt); f.appendChild(w);
      var m = $('div', 'ug-msg'); m.hidden = true; f.appendChild(m);
      var sb = $('button', 'btn ug-btn', isNew ? 'انشر الفصل' : 'احفظ التعديل'); sb.type = 'submit'; f.appendChild(sb);
      host.appendChild(f); f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!isNew) { ct.disabled = cx.disabled = sb.disabled = true; S.f.getDoc(S.f.doc(S.db, 'ugc_stories', sid, 'ch', String(k))).then(function (r) { var d = r.data(); ct.value = d.title; cx.value = d.text; cnt.textContent = words(d.text) + ' كلمة'; ct.disabled = cx.disabled = sb.disabled = false; }); }
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var C = ct.value.trim(), X = cx.value.trim();
        if (!C) return msg(m, 'اكتب عنوان الفصل.', 1);
        if (X.length < 200) return msg(m, 'نص الفصل قصير جداً. اكتب 200 حرف على الأقل.', 1);
        sb.disabled = true; msg(m, 'جارٍ الحفظ...');
        var p = proofBatch(S, sid, CODE), now = Date.now();
        var cref = S.f.doc(S.db, 'ugc_stories', sid, 'ch', String(k));
        if (isNew) {
          p.b.set(cref, { title: C, text: X, no: k, ts: now, t: p.t });
          p.b.update(S.f.doc(S.db, 'ugc_stories', sid), { title: ST.title, author: ST.author, genre: ST.genre, desc: ST.desc, status: ST.status, ts: ST.ts, n: k, t: p.t });
        } else p.b.set(cref, { title: C, text: X, no: k, ts: now, t: p.t });
        p.b.commit().then(function () { if (isNew) ST.n = k; draw(); var mm = panel.querySelector('.ug-msg'); if (mm) msg(mm, isNew ? 'تم نشر الفصل.' : 'تم حفظ التعديل.'); }).catch(function (e) { sb.disabled = false; msg(m, err(e), 1); });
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
