import fs from 'node:fs';
import path from 'node:path';

const SITE = (process.env.SITE_URL || 'https://example.invalid').replace(/\/$/, '');
const OUT = 'dist';
const DATA = JSON.parse(fs.readFileSync('data/site.json', 'utf8'));
const ARGENRE = JSON.parse(fs.readFileSync('data/genre-ar.json', 'utf8'));
const arSlug = (g) => ARGENRE[g] || slug(g);
const HEAD_EN = fs.readFileSync('templates/frag_head_en.txt', 'utf8');
const FOOT_EN = fs.readFileSync('templates/frag_foot_en.txt', 'utf8');
const HEAD_AR = fs.readFileSync('templates/frag_head_ar.txt', 'utf8');
const FOOT_AR = fs.readFileSync('templates/frag_foot_ar.txt', 'utf8');
const WEEKLY = new Set(['the-watch-that-stopped-in-1925', 'lantern-keepers-daughter', 'last-train-alder-creek', 'starlight-courier', 'heir-of-the-ember-crown', 'clockmakers-apprentice', 'saffron-road', 'the-island-that-was-not-on-the-map', 'the-dragon-oath-of-emberhollow', 'beneath-the-glass-city', 'ghosts-of-harrow-manor', 'the-corner-pharmacy', 'the-arabic-teacher', 'the-route-van']);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (g) => String(g).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const coverOf = (s) => (s.cover || '/assets/covers/ember.jpg') + '?v=2';
const thumbOf = (s) => coverOf(s).replace('/assets/covers/', '/assets/thumbs/');
const genreLabel = (s) => (s.tags && s.tags[0]) || s.genre;
const arGenreLabel = (s) => (s.tags && s.tags[0]) || s.genre;

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('static', OUT, { recursive: true });

function write(p, html) {
  const f = path.join(OUT, p);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

function head({ title, desc, url, image, ld, type = 'website', alt, lang = 'en', mood }) {
  const img = SITE + (image || '/assets/covers/ember.jpg');
  const altTags = alt
    ? (lang === 'en'
      ? `<link rel="alternate" hreflang="en" href="${SITE}${url}"><link rel="alternate" hreflang="ar" href="${SITE}${alt}"><link rel="alternate" hreflang="x-default" href="${SITE}${url}">`
      : `<link rel="alternate" hreflang="en" href="${SITE}${alt}"><link rel="alternate" hreflang="ar" href="${SITE}${url}">`)
    : '';
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
${altTags}
<meta property="og:site_name" content="Novel Nest"><meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${url}"><meta property="og:image" content="${img}">
${lang === 'ar' ? '<meta property="og:locale" content="ar_AR">' : ''}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#7a2e5c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css?v=32"><link rel="stylesheet" href="/assets/dark.css?v=6"><script>(function(){var d=new Date();if(d.getFullYear()===2026&&d.getMonth()===11&&d.getDate()<=25)document.documentElement.classList.add("xmas")})()</script><link rel="stylesheet" href="/assets/xmas.css?v=6"><script src="/assets/xmas.js?v=4" defer></script><script>try{if(localStorage.getItem('nn-theme')==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}</script><link rel="preconnect" href="https://firestore.googleapis.com"><link rel="preconnect" href="https://identitytoolkit.googleapis.com"><link rel="preconnect" href="https://securetoken.googleapis.com"><link rel="preconnect" href="https://accounts.google.com"><script src="/assets/nav.js?v=5" defer></script><script src="/assets/account.js?v=9" defer></script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
${mood ? '<script src="/assets/mood.js?v=1" defer></script>' : ''}</head><body${mood ? ` data-mood="${mood}"` : ''}>
${lang === 'ar' ? HEAD_AR : HEAD_EN}
`;
}
const tail = (lang) => `${lang === 'ar' ? FOOT_AR : FOOT_EN}
<script src="/nnstat.js" defer></script><script data-goatcounter="https://novelnest-reads.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></body></html>`;

const card = (s) => `<a class="card" href="/book/${s.id}/"><div class="cover"><img src="${coverOf(s)}" alt="Cover of ${esc(s.en.title)}" loading="lazy" width="400" height="600"><div class="shade"></div><div class="ctitle">${esc(s.en.title)}</div></div><div class="card-t">${esc(s.en.title)}</div><div class="card-m">${esc(genreLabel(s))} · ${s.en.chapters.length} chapters</div></a>`;
const arCard = (s) => `<a class="card" href="/ar/book/${s.id}/"><div class="cover"><img src="${coverOf(s)}" alt="غلاف ${esc(s.ar.title)}" loading="lazy" width="400" height="600"><div class="shade"></div><div class="ctitle">${esc(s.ar.title)}</div></div><div class="card-t">${esc(s.ar.title)}</div><div class="card-m">${esc(arGenreLabel(s))} · ${s.ar.chapters.length} فصل</div></a>`;

// ---------- EN ----------
const EN = DATA.filter((s) => s.en && s.en.chapters.length);
const AR = DATA.filter((s) => s.ar && s.ar.chapters.length);
const genres = [...new Set(EN.map(genreLabel))].sort();
const arGenres = [...new Set(AR.map(arGenreLabel))].sort();

for (const s of EN) {
  const chs = s.en.chapters;
  const others = EN.filter((x) => x.id !== s.id && genreLabel(x) === genreLabel(s)).concat(EN.filter((x) => x.id !== s.id && genreLabel(x) !== genreLabel(s))).slice(0, 5);
  const more = EN.filter((x) => x.id !== s.id && genreLabel(x) === genreLabel(s)).slice(0, 3);
  const alt = (s.ar && s.ar.chapters.length) ? `/ar/book/${s.id}/` : undefined;
  write(`book/${s.id}/index.html`, head({
    title: `${s.en.title} by ${'Edward'}: Read Free Online | Novel Nest`,
    desc: s.en.blurb.slice(0, 155).replace(/\s+\S*$/, '') + '...',
    url: `/book/${s.id}/`, image: coverOf(s), type: 'book', alt, mood: slug(genreLabel(s)),
    ld: { '@context': 'https://schema.org', '@type': 'Book', name: s.en.title, author: { '@type': 'Person', name: 'Edward' }, genre: genreLabel(s), description: s.en.blurb, image: SITE + coverOf(s), inLanguage: 'en', url: `${SITE}/book/${s.id}/`, numberOfPages: chs.length, isAccessibleForFree: true },
  }) + `<main class="main"><nav class="crumbs"><a href="/">Home</a> / <a href="/genre/${slug(genreLabel(s))}/">${esc(genreLabel(s))}</a> / ${esc(s.en.title)}</nav>
<div class="book"><div class="cover lg"><img src="${coverOf(s)}" alt="Cover of ${esc(s.en.title)}" width="400" height="600"><div class="shade"></div><div class="ctitle">${esc(s.en.title)}</div></div>
<div><h1 class="bt">${esc(s.en.title)}</h1><div class="row-m">by Edward</div>
<div class="stats"><div><b id="st-r">New</b><span>Rating</span></div><div><b id="st-v">&ndash;</b><span>Views</span></div><div><b>${chs.length}</b><span>Chapters</span></div><div><b>${esc(s.en.status || 'Ongoing')}</b><span>Status</span></div></div>
<div class="tags">${[...new Set([genreLabel(s), ...(s.tags || [])])].map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
<a class="btn start" href="/read/${s.id}/1/">Read chapter 1</a>
<p class="blurb">${esc(s.en.blurb)}</p></div></div>
<h2>Chapters</h2><div class="chapters">${chs.map((c, i) => `<a class="chap" href="/read/${s.id}/${i + 1}/"><span class="cn">${i + 1}</span><span class="ct">${esc(c.title)}</span><span class="cg">Read</span></a>`).join('')}</div>
<h2>You may also like</h2><div class="strip">${others.map(card).join('')}</div></main>` + tail('en'));

  chs.forEach((c, i) => {
    const n = i + 1, last = n === chs.length;
    const note = last ? ((s.en.status === 'Completed') ? 'The end.' : (WEEKLY.has(s.id) ? 'To be continued. Next chapter Sunday.' : 'More chapters coming soon.')) : 'End of chapter';
    write(`read/${s.id}/${n}/index.html`, head({
      title: `${s.en.title} Chapter ${n}: ${c.title} | Novel Nest`,
      desc: c.text.slice(0, 2).join(' ').slice(0, 150).replace(/\s+\S*$/, '') + '...',
      url: `/read/${s.id}/${n}/`, image: coverOf(s), type: 'article',
      alt: (s.ar && s.ar.chapters[n - 1]) ? `/ar/read/${s.id}/${n}/` : undefined,
      ld: { '@context': 'https://schema.org', '@type': 'Chapter', name: `Chapter ${n}: ${c.title}`, position: n, isPartOf: { '@type': 'Book', name: s.en.title, author: { '@type': 'Person', name: 'Edward' }, url: `${SITE}/book/${s.id}/` }, inLanguage: 'en', isAccessibleForFree: true },
    }) + `<main class="main"><div class="reader" id="reader"><div class="tools"><a class="back" href="/book/${s.id}/">${esc(s.en.title)}</a><div class="tb"><button type="button" id="sm" aria-label="Smaller text">A-</button><button type="button" id="lg" aria-label="Larger text">A+</button><button type="button" id="dk">Dark</button></div></div>
<article class="article" id="art"><div class="kicker">Chapter ${n} of ${chs.length}</div><h1 class="ch">${esc(c.title)}</h1>${c.text.map((p) => `<p>${esc(p)}</p>`).join('')}<div class="end">${note}</div></article>
<div class="pager">${n > 1 ? `<a class="btn ghost dkc" href="/read/${s.id}/${n - 1}/">Previous</a>` : '<span></span>'}${!last ? `<a class="btn" href="/read/${s.id}/${n + 1}/">Next chapter</a>` : `<a class="btn" href="/book/${s.id}/">Back to story page</a>`}</div></div>
${more.length ? `<section class="more"><h2>More ${esc(genreLabel(s))} novels</h2><div class="strip">${more.map(card).join('')}</div></section>` : ''}
<script src="/assets/reader.js?v=3" defer></script></main>` + tail('en'));
  });
}

for (const g of genres) {
  const list = EN.filter((s) => genreLabel(s) === g);
  write(`genre/${slug(g)}/index.html`, head({
    title: `${g} Novels: Read Free Online | Novel Nest`, desc: `${list.length} free ${g} stories to read online, new chapters every week.`,
    url: `/genre/${slug(g)}/`, image: coverOf(list[0]),
    alt: arGenres.some((x) => arSlug(x) === slug(g)) ? `/ar/genre/${slug(g)}/` : undefined,
  }) + `<main class="main"><h1 class="pt">${esc(g)} novels</h1><p class="lead">${list.length} free stories to read online.</p><div class="grid">${list.map((s) => `<a class="row" href="/book/${s.id}/"><div class="cover sm"><img src="${coverOf(s)}" alt="Cover of ${esc(s.en.title)}" loading="lazy" width="400" height="600"><div class="shade"></div></div><div class="row-b"><div class="row-t">${esc(s.en.title)}</div><div class="row-m">by Edward · ${esc(g)} · ${esc(s.en.status || 'Ongoing')} · ${s.en.chapters.length} chapters</div><p class="row-p">${esc(s.en.blurb.slice(0, 150))}</p></div></a>`).join('')}</div></main>` + tail('en'));
}

// all-stories (EN)
{
  const opts = genres.map((g) => `<option>${esc(g)}</option>`).join('');
  write('all-stories/index.html', head({ title: 'Book List | Novel Nest', desc: 'Every Novel Nest novel in one list.', url: '/all-stories/', image: coverOf(EN[0]) }) +
    `<main class="main"><h1 class="pt">Book List</h1><p class="lead">${EN.length} novels in one list. Scroll to browse them all.</p>
<div class="bl-bar"><input type="search" id="bk-q" placeholder="Search by title" aria-label="Search by title" autocomplete="off"><select id="bk-g" aria-label="genre"><option value="">All genres</option>${opts}</select></div>
<div class="grid">${EN.map((s) => `<a class="row" href="/book/${s.id}/"><div class="cover sm"><img src="${coverOf(s)}" alt="Cover of ${esc(s.en.title)}" loading="lazy" width="400" height="600"><div class="shade"></div></div><div class="row-b"><div class="row-t">${esc(s.en.title)}</div><div class="row-m">by Edward · ${esc(genreLabel(s))} · ${esc(s.en.status || 'Ongoing')} · ${s.en.chapters.length} chapters</div><p class="row-p">${esc(s.en.blurb.slice(0, 150))}</p></div></a>`).join('')}</div>
<script src="/assets/books-list.js" defer></script></main>` + tail('en'));
}

// ---------- AR ----------
for (const s of AR) {
  const chs = s.ar.chapters;
  const alt = s.en ? `/book/${s.id}/` : undefined;
  const others = AR.filter((x) => x.id !== s.id).slice(0, 5);
  const arMore = AR.filter((x) => x.id !== s.id && arGenreLabel(x) === arGenreLabel(s)).concat(AR.filter((x) => x.id !== s.id && arGenreLabel(x) !== arGenreLabel(s))).slice(0, 3);
  write(`ar/book/${s.id}/index.html`, head({
    title: `${s.ar.title} — إدوارد: اقرأ مجاناً | عش الروايات`,
    desc: s.ar.blurb.slice(0, 155), url: `/ar/book/${s.id}/`, image: coverOf(s), type: 'book', alt, lang: 'ar', mood: slug(arGenreLabel(s)),
    ld: { '@context': 'https://schema.org', '@type': 'Book', name: s.ar.title, author: { '@type': 'Person', name: 'Edward' }, genre: arGenreLabel(s), description: s.ar.blurb, image: SITE + coverOf(s), inLanguage: 'ar', url: `${SITE}/ar/book/${s.id}/`, numberOfPages: chs.length, isAccessibleForFree: true },
  }) + `<main class="main"><nav class="crumbs"><a href="/ar/">الرئيسية</a> / <a href="/ar/genre/${arSlug(arGenreLabel(s))}/">${esc(arGenreLabel(s))}</a> / ${esc(s.ar.title)}</nav>
<div class="book"><div class="cover lg"><img src="${coverOf(s)}" alt="غلاف ${esc(s.ar.title)}" width="400" height="600"><div class="shade"></div><div class="ctitle">${esc(s.ar.title)}</div></div>
<div><h1 class="bt">${esc(s.ar.title)}</h1><div class="row-m">بقلم إدوارد</div>
<div class="stats"><div><b id="st-r">جديد</b><span>التقييم</span></div><div><b id="st-v">&ndash;</b><span>مشاهدة</span></div><div><b>${chs.length}</b><span>الفصول</span></div><div><b>${esc(s.ar.status || 'مستمرة')}</b><span>الحالة</span></div></div>
<div class="tags">${[...new Set([arGenreLabel(s), ...(s.tags || [])])].map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
<a class="btn start" href="/ar/read/${s.id}/1/">اقرأ الفصل الأول</a>
<p class="blurb">${esc(s.ar.blurb)}</p></div></div>
<h2>الفصول</h2><div class="chapters">${chs.map((c, i) => `<a class="chap" href="/ar/read/${s.id}/${i + 1}/"><span class="cn">${i + 1}</span><span class="ct">${esc(c.title)}</span><span class="cg">اقرأ</span></a>`).join('')}</div>
${others.length ? `<h2>روايات أخرى</h2><div class="strip">${others.map(arCard).join('')}</div>` : ''}</main>` + tail('ar'));

  chs.forEach((c, i) => {
    const n = i + 1, last = n === chs.length;
    const note = last ? ((s.ar.status === 'مكتملة') ? 'النهاية.' : (WEEKLY.has(s.id) ? 'يتبع... الفصل القادم يوم الخميس.' : 'يتبع...')) : 'نهاية الفصل';
    write(`ar/read/${s.id}/${n}/index.html`, head({
      title: `${s.ar.title} — الفصل ${n}: ${c.title} | عش الروايات`,
      desc: c.text.slice(0, 2).join(' ').slice(0, 150), url: `/ar/read/${s.id}/${n}/`, image: coverOf(s), type: 'article',
      alt: (s.en && s.en.chapters[n - 1]) ? `/read/${s.id}/${n}/` : undefined, lang: 'ar',
      ld: { '@context': 'https://schema.org', '@type': 'Chapter', name: `الفصل ${n}: ${c.title}`, position: n, isPartOf: { '@type': 'Book', name: s.ar.title, author: { '@type': 'Person', name: 'Edward' }, url: `${SITE}/ar/book/${s.id}/` }, inLanguage: 'ar', isAccessibleForFree: true },
    }) + `<main class="main"><div class="reader" id="reader"><div class="tools"><a class="back" href="/ar/book/${s.id}/">${esc(s.ar.title)}</a><div class="tb"><button type="button" id="sm" aria-label="خط أصغر">A-</button><button type="button" id="lg" aria-label="خط أكبر">A+</button><button type="button" id="dk">ليلي</button></div></div>
<article class="article" id="art"><div class="kicker">الفصل ${n} من ${chs.length}</div><h1 class="ch">${esc(c.title)}</h1>${c.text.map((p) => `<p>${esc(p)}</p>`).join('')}<div class="end">${note}</div></article>
<div class="pager">${n > 1 ? `<a class="btn ghost dkc" href="/ar/read/${s.id}/${n - 1}/">السابق</a>` : '<span></span>'}${!last ? `<a class="btn" href="/ar/read/${s.id}/${n + 1}/">الفصل التالي</a>` : `<a class="btn" href="/ar/book/${s.id}/">صفحة الرواية</a>`}</div></div>
${arMore.length ? `<section class="more"><h2>روايات أخرى</h2><div class="strip">${arMore.map(arCard).join('')}</div></section>` : ''}
<script src="/assets/reader.js?v=3" defer></script></main>` + tail('ar'));
  });
}

for (const g of arGenres) {
  const list = AR.filter((s) => arGenreLabel(s) === g);
  write(`ar/genre/${arSlug(g)}/index.html`, head({
    title: `${g} — روايات مجانية | عش الروايات`, desc: `${list.length} رواية ${g} مجانية.`,
    url: `/ar/genre/${arSlug(g)}/`, image: coverOf(list[0]), lang: 'ar',
    alt: genres.some((x) => slug(x) === slug(g)) ? `/genre/${slug(g)}/` : undefined,
  }) + `<main class="main"><h1 class="pt">روايات ${esc(g)}</h1><p class="lead">${list.length} رواية مجانية.</p><div class="grid">${list.map((s) => `<a class="row" href="/ar/book/${s.id}/"><div class="cover sm"><img src="${coverOf(s)}" alt="غلاف ${esc(s.ar.title)}" loading="lazy" width="400" height="600"><div class="shade"></div></div><div class="row-b"><div class="row-t">${esc(s.ar.title)}</div><div class="row-m">بقلم إدوارد · ${esc(g)} · ${s.ar.chapters.length} فصل</div><p class="row-p">${esc(s.ar.blurb.slice(0, 150))}</p></div></a>`).join('')}</div></main>` + tail('ar'));
}

// all-stories (AR)
{
  write('ar/all-stories/index.html', head({ title: 'قائمة الروايات | عش الروايات', desc: 'كل روايات عش الروايات في قائمة واحدة.', url: '/ar/all-stories/', image: coverOf(AR[0]), lang: 'ar' }) +
    `<main class="main"><h1 class="pt">قائمة الروايات</h1><p class="lead">${AR.length} رواية في قائمة واحدة.</p>
<div class="grid">${AR.map((s) => `<a class="row" href="/ar/book/${s.id}/"><div class="cover sm"><img src="${coverOf(s)}" alt="غلاف ${esc(s.ar.title)}" loading="lazy" width="400" height="600"><div class="shade"></div></div><div class="row-b"><div class="row-t">${esc(s.ar.title)}</div><div class="row-m">بقلم إدوارد · ${esc(arGenreLabel(s))} · ${s.ar.chapters.length} فصل</div><p class="row-p">${esc(s.ar.blurb.slice(0, 150))}</p></div></a>`).join('')}</div></main>` + tail('ar'));
}

// ---------- indexes ----------
const stories = {};
for (const s of DATA) stories[s.id] = { t: (s.en && s.en.title) || (s.ar && s.ar.title), ta: (s.ar && s.ar.title) || '', c: coverOf(s), n: (s.en && s.en.chapters.length) || (s.ar && s.ar.chapters.length) || 0, ao: !s.en, g: genreLabel(s), v: 0 };
const catEn = EN.map((s) => ({ i: s.id, h: `/book/${s.id}/`, th: thumbOf(s), t: s.en.title, g: genreLabel(s), b: s.en.blurb.slice(0, 110) + '…', n: s.en.chapters.length, c: s.en.chapters.slice(-3).reverse().map((c, i) => [s.en.chapters.length - i, c.title]), s: s.en.status || 'Ongoing', k: (s.en.status === 'Completed' ? 'done' : 'on'), l: 'English', v: 0 }));
const catAr = AR.map((s) => ({ i: s.id, h: `/ar/book/${s.id}/`, th: thumbOf(s), t: s.ar.title, g: arGenreLabel(s), b: s.ar.blurb.slice(0, 110) + '…', n: s.ar.chapters.length, c: s.ar.chapters.slice(-3).reverse().map((c, i) => [s.ar.chapters.length - i, c.title]), s: s.ar.status || 'مستمرة', k: (s.ar.status === 'مكتملة' ? 'done' : 'on'), l: s.en ? 'عربية' : 'عربية أصلية', v: 0 }));

// ---------- sitemap ----------
const urls = ['/', '/books/', '/all-stories/', '/download/', '/about/', '/privacy/', '/terms/', '/contact/',
  ...genres.map((g) => `/genre/${slug(g)}/`),
  ...EN.flatMap((s) => [`/book/${s.id}/`, ...s.en.chapters.map((_, i) => `/read/${s.id}/${i + 1}/`)]),
  '/ar/', '/ar/books/', '/ar/all-stories/', '/ar/download/', '/ar/write/',
  ...arGenres.map((g) => `/ar/genre/${arSlug(g)}/`),
  ...AR.flatMap((s) => [`/ar/book/${s.id}/`, ...s.ar.chapters.map((_, i) => `/ar/read/${s.id}/${i + 1}/`)]),
  '/stats/'];
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;

// ---------- home pages: featured + newest list generated from data ----------
const LATEST = (() => { try { return JSON.parse(fs.readFileSync('data/latest.json', 'utf8')); } catch { return { en: [], ar: [] }; } })();

function fillHome(file, lang, pool, key) {
  const f = path.join(OUT, file);
  let h = fs.readFileSync(f, 'utf8');
  const prefix = lang === 'ar' ? '/ar' : '';
  const byId = new Map(pool.map((s) => [s.id, s]));
  const existing = [...h.matchAll(/<a class="rs[^"]*" href="[^"]*\/book\/([a-z0-9-]+)\/"/g)].map((m) => m[1]);
  const extra = new Map();
  for (const m of h.matchAll(/<a class="rs[^"]*"[^>]*>/g)) {
    const idm = m[0].match(/\/book\/([a-z0-9-]+)\//);
    if (!idm) continue;
    const keep = [...m[0].matchAll(/ (data-[a-z]+)="[^"]*"/g)]
      .filter(([whole, k]) => !['data-t', 'data-b', 'data-img', 'data-read', 'data-book'].includes(k))
      .map(([whole]) => whole).join('');
    if (keep) extra.set(idm[1], keep);
  }
  const order = [...new Set([...(LATEST[key] || []), ...existing])].filter((id) => byId.has(id));
  for (const id of byId.keys()) { if (order.length >= 12) break; if (!order.includes(id)) order.push(id); }
  const items = order.slice(0, 12).map((id) => byId.get(id));
  if (!items.length) return;

  const title = (s) => (lang === 'ar' ? s.ar.title : s.en.title);
  const blurb = (s) => {
    const t = (lang === 'ar' ? s.ar.blurb : s.en.blurb) || '';
    return t.length > 150 ? t.slice(0, 150).replace(/\s+\S*$/, '') + '…' : t;
  };
  const hero = items[0];
  const heroTxt = `<div class="rhero-txt" id="rtxt"><div class="eyb">${lang === 'ar' ? 'رواية مميزة' : 'Featured novel'}</div>`
    + `<h1>${esc(title(hero))}</h1><p>${esc(blurb(hero))}</p>`
    + `<div class="rbtns"><a class="btn dk" href="${prefix}/read/${hero.id}/1/">${lang === 'ar' ? 'اقرأ' : 'Read'}</a>`
    + `<a class="scrl" href="#mood" aria-label="${lang === 'ar' ? 'مرر للأسفل' : 'Scroll to explore'}"><span>&#8595;</span>${lang === 'ar' ? 'اكتشف المزيد' : 'Scroll to explore'}</a></div></div>`;
  const heroImg = `<a class="rhero-img" href="${prefix}/book/${hero.id}/"><img src="${coverOf(hero)}" alt="${esc(title(hero))}" width="400" height="600"><span class="ped"></span></a>`;
  const side = `<div class="rside" id="rside">` + items.map((s, i) =>
    `<a class="rs${i === 0 ? ' on' : ''}" href="${prefix}/book/${s.id}/" data-t="${esc(title(s))}" data-b="${esc(blurb(s))}" data-img="${coverOf(s)}" data-read="${prefix}/read/${s.id}/1/"${extra.get(s.id) || ''} data-book="${prefix}/book/${s.id}/"><img src="${coverOf(s)}" alt="" width="44" height="44" decoding="async"><span>${esc(title(s))}</span></a>`).join('') + `</div>`;

  const a = h.indexOf('<div class="rhero-txt" id="rtxt">');
  const b = h.indexOf('<a class="rhero-img"', a);
  const c = h.indexOf('<div class="rside"', b);
  const d = h.indexOf('</div>', c);
  if (a < 0 || b < 0 || c < 0 || d < 0) { console.warn('home markers not found in ' + file); return; }
  h = h.slice(0, a) + heroTxt + ' ' + heroImg + ' ' + side + h.slice(d + 6);
  fs.writeFileSync(f, h);
  console.log(`home ${file}: hero ${hero.id}, ${items.length} items in the newest list`);
}

fillHome('index.html', 'en', EN, 'en');
fillHome('ar/index.html', 'ar', AR, 'ar');

// ---------- write ----------
write('sitemap.xml', sitemap);
write('assets/stories.json', JSON.stringify(stories));
write('assets/catalog-en.json', JSON.stringify(catEn));
write('assets/catalog-ar.json', JSON.stringify(catAr));
let pages = 0;
(function count(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) count(p); else if (f === 'index.html') pages++; } })(OUT);
console.log(`pages: ${pages}, stories: ${DATA.length} (en ${EN.length}, ar ${AR.length}), sitemap urls: ${new Set(urls).size}, site: ${SITE}`);
