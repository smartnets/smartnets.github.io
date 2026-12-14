/* SmartNets prototype: renders every page from window.SN (assets/data.js).
   One script for both designs; the theme only changes the home page layout and the CSS. */
(() => {
  'use strict';
  const S = window.SN;
  const PAGE = document.body.dataset.page || 'home';
  const THEME = document.documentElement.dataset.theme || 'clean';
  const Q = new URLSearchParams(location.search);
  const app = document.getElementById('app');

  // ---------- helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const by = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const AREA = by(S.areas), PERSON = by(S.people), PUB = by(S.pubs);
  const CURRENT = S.people.filter((p) => p.group !== 'alumni');
  const ALUMNI = S.people.filter((p) => p.group === 'alumni');
  const GROUPS = [['faculty', 'Faculty'], ['postdoc', 'Postdoctoral researchers'], ['phd', 'PhD students']];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthYear = (d) => { const [y, m] = String(d).split('-'); return m ? `${MONTHS[+m - 1]} ${y}` : y; };
  const longDate = (d) => { const [y, m, day] = String(d).split('-'); return `${MONTHS[+m - 1]} ${+day}, ${y}`; };
  const initials = (n) => n.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('');
  const pad = (n) => String(n).padStart(2, '0');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;
  const pubsOf = (pid) => S.pubs.filter((b) => b.members.includes(pid));
  const pubsIn = (aid) => S.pubs.filter((b) => b.areas.includes(aid));
  const peopleIn = (aid) => CURRENT.filter((p) => p.areas.includes(aid));
  const firstSentences = (html, max) => {
    const t = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max); return cut.slice(0, cut.lastIndexOf(' ')) + '…';
  };

  const svg = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    ext: svg('<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    cap: svg('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>'),
    github: svg('<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'),
    linkedin: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>'),
    chev: svg('<path d="m6 9 6 6 6-6"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    cite: svg('<path d="M7 7h10M7 11h10M7 15h6"/><rect x="3" y="3" width="18" height="18" rx="3"/>'),
    sync: svg('<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    doc: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    medal: svg('<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 21l5-3 5 3-1.5-7"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    case: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'),
    flag: svg('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 20a6 6 0 0 0-3-5.2"/>'),
    lab: svg('<path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5"/>'),
  };
  const NT = { paper: ['Paper', 'doc', 'Papers'], award: ['Award', 'medal', 'Awards'], talk: ['Talk', 'mic', 'Talks'], internship: ['Internship', 'case', 'Internships'],
    milestone: ['Milestone', 'flag', 'Milestones'], service: ['Service', 'users', 'Service'], lab: ['Lab', 'lab', 'Lab'] };
  const nbadge = (t, iconOnly) => `<span class="nbadge nbadge--${t}${iconOnly ? ' nbadge--icon' : ''}"${iconOnly ? ` title="${NT[t][0]}"` : ''}>${I[NT[t][1]]}${iconOnly ? '' : NT[t][0]}</span>`;
  const newsWhen = (n) => n.when || monthYear(n.date);
  // Home pages: the latest hand-written item of each type, so news doesn't just repeat the publication list.
  // Home pages: hand-written items of different kinds, preferring different people and the past year,
  // so the news doesn't just repeat the publication list or one person.
  const highlights = (k) => {
    const pool = S.news.filter((n) => !n.auto);
    const yearAgo = String(Number((pool[0] || {}).date?.slice(0, 4)) - 1) + (pool[0] || {}).date?.slice(4);
    const pick = [], types = new Set(), who = new Set();
    const take = (n) => { pick.push(n); types.add(n.type); n.people.forEach((x) => who.add(x)); };
    for (const n of pool) if (pick.length < k && n.date >= yearAgo && !types.has(n.type) && !n.people.some((x) => who.has(x))) take(n);
    for (const n of pool) if (pick.length < k && !pick.includes(n) && !types.has(n.type)) take(n);
    return pick.sort((x, y) => (x.date < y.date ? 1 : -1));
  };

  const avatar = (p, cls = '') => p.photo
    ? `<img class="avatar ${cls}" src="${esc(p.photo)}" alt="" loading="lazy">`
    : `<span class="avatar avatar--ini ${cls}" aria-hidden="true">${esc(initials(p.name))}</span>`;

  const areaChip = (aid) => AREA[aid] ? `<a class="chip" href="area.html?id=${aid}">${esc(AREA[aid].title)}</a>` : '';

  // ---------- authors & publications ----------
  const memberOf = (author) => {
    const a = author.toLowerCase();
    return S.people.find((p) => (p.match || []).some((k) => a.includes(k)));
  };
  const shortName = (name) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length < 2) return name;
    const last = parts.pop();
    const ini = parts.map((w) => w.replace(/\./g, '')).filter(Boolean)
      .map((w) => w.split('-').map((x) => x[0].toUpperCase() + '.').join('-')).join(' ');
    return `${ini} ${last}`;
  };
  const authorList = (b) => b.authors.map((a) => {
    const m = memberOf(a);
    return m ? `<a class="author author--lab" href="person.html?id=${m.id}">${esc(shortName(a))}</a>` : `<span class="author">${esc(shortName(a))}</span>`;
  }).join(', ');
  const TYPE = { conference: 'Conference', journal: 'Journal', preprint: 'Preprint' };

  const bibtex = (b) => {
    const last = (b.authors[0] || 'anon').split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
    const word = (b.title.split(/\s+/).find((w) => w.replace(/[^A-Za-z]/g, '').length > 3) || 'paper').toLowerCase().replace(/[^a-z]/g, '');
    const kind = b.type === 'journal' ? 'article' : b.type === 'preprint' ? 'misc' : 'inproceedings';
    const where = b.type === 'journal' ? ['journal', b.venue] : b.type === 'preprint' ? ['howpublished', b.arxiv ? `arXiv preprint arXiv:${b.arxiv}` : 'arXiv preprint'] : ['booktitle', b.venue];
    const f = [['title', b.title], ['author', b.authors.join(' and ')], where, ['year', b.year]];
    if (b.doi) f.push(['doi', b.doi]);
    if (b.url) f.push(['url', b.url]);
    return `@${kind}{${last}${b.year}${word},\n${f.map(([k, v]) => `  ${k} = {${v}}`).join(',\n')}\n}`;
  };

  // Show the first n items and fold the rest behind a button (lists only fold when that hides more than two items).
  const collapsible = (items, n, noun, total = items.length) => items.length <= n + 2 ? items.join('') : `${items.slice(0, n).join('')}
    <div class="more-items" hidden>${items.slice(n).join('')}</div>
    <button class="show-more" type="button" aria-expanded="false" data-all="Show all ${total} ${noun}">${I.chev}<span>Show all ${total} ${noun}</span></button>`;

  const pubItem = (b, opts = {}) => `
    <article class="pub" data-pub="${b.id}">
      <div class="pub__meta">
        <span class="venue-chip venue-chip--${b.type}">${esc(b.short)} ${b.year || ''}</span>
        ${opts.compact ? '' : `<span class="pub__type">${TYPE[b.type]}</span>`}
      </div>
      <div class="pub__main">
        <h3 class="pub__title">${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.title)}</a>` : esc(b.title)}</h3>
        <p class="pub__authors">${authorList(b)}</p>
        ${opts.compact ? '' : `<p class="pub__venue">${esc(b.venue)}</p>`}
        ${opts.compact ? '' : `<div class="pub__actions">
          ${b.url ? `<a class="pub__btn" href="${esc(b.url)}" target="_blank" rel="noopener">Paper ${I.ext}</a>` : ''}
          <button class="pub__btn" type="button" data-cite="${b.id}" aria-expanded="false">${I.cite} Cite</button>
          ${b.areas.map(areaChip).join('')}
        </div>
        <div class="pub__bib" hidden></div>`}
      </div>
      ${!opts.compact && b.fig ? `<a class="pub__fig" href="${esc(b.url || b.fig)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${esc(b.fig)}" alt="" loading="lazy"></a>` : ''}
    </article>`;

  // ---------- chrome: header, footer, theme switch ----------
  const NAV = [['research', 'Research', 'research.html'], ['people', 'People', 'people.html'], ['publications', 'Publications', 'publications.html'], ['news', 'News', 'news.html'], ['projects', 'Projects', 'projects.html']];
  const ACTIVE = { area: 'research', person: 'people' }[PAGE] || PAGE;
  const header = () => `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="index.html" aria-label="SmartNets Lab home">
          <span class="brand-yale"><img src="assets/img/yale-logo.png" alt="Yale"></span>
          <span class="brand-name">SmartNets<span class="brand-dot">.</span><span class="brand-sub">Lab</span></span>
        </a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">${I.menu}</button>
        <nav id="site-nav" class="site-nav" aria-label="Main">
          ${NAV.map(([k, t, h]) => `<a href="${h}"${ACTIVE === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
          <a class="nav-cta" href="join.html"${ACTIVE === 'join' ? ' aria-current="page"' : ''}>Join us</a>
        </nav>
      </div>
    </header>`;

  const footer = () => `
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <img src="assets/img/yale-logo.png" alt="Yale University">
          <div>
            <strong>${esc(S.lab.name)}</strong>
            <span>${esc(S.lab.dept)} · ${esc(S.lab.inst)}</span>
            <span>${esc(S.lab.city)}</span>
          </div>
        </div>
        <nav class="footer-nav" aria-label="Footer">
          ${NAV.map(([, t, h]) => `<a href="${h}">${t}</a>`).join('')}<a href="join.html">Join us</a>
        </nav>
        <p class="footer-note">${I.sync} Publications sync weekly from ${esc(S.lab.source)} · last update ${longDate(S.lab.synced)}</p>
        <p class="footer-credit">Campus photos via Wikimedia Commons: <a href="https://commons.wikimedia.org/wiki/File:Cross_Campus_Highsmith.jpg" target="_blank" rel="noopener">Cross Campus</a> by Carol M. Highsmith (public domain) · <a href="https://commons.wikimedia.org/wiki/File:Old_Campus_Courtyard_and_Durfee_Hall,_Yale_University,_New_Haven,_2007.jpg" target="_blank" rel="noopener">Old Campus</a> by DimiTalen (CC0)</p>
      </div>
    </footer>`;

  const themeSwitch = () => {
    const link = (t) => { const u = new URLSearchParams(location.search); u.set('theme', t); return `${location.pathname.split('/').pop() || 'index.html'}?${u}`; };
    return `<div class="theme-switch" role="group" aria-label="Choose a design">
      <span>Design</span>
      <a href="${link('clean')}"${THEME === 'clean' ? ' aria-current="true"' : ''}>A · Clean</a>
      <a href="${link('bento')}"${THEME === 'bento' ? ' aria-current="true"' : ''}>C · Bento</a>
    </div>`;
  };

  const pageHead = (eyebrow, title, lede, extra = '') => `
    <section class="page-head"><div class="container">
      <div class="panel panel--head">
        ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
        <h1 class="page-title">${title}</h1>
        ${lede ? `<p class="lede">${lede}</p>` : ''}
        ${extra}
      </div>
    </div></section>`;

  const sectionHead = (title, link, linkText) => `
    <div class="section-head"><h2 class="section-title">${title}</h2>${link ? `<a class="more" href="${link}">${linkText} ${I.arrow}</a>` : ''}</div>`;

  const agencyShort = (a) => ({ 'Army Research Office': 'ARO', 'ARO DURIP': 'ARO', 'Office of Naval Research': 'ONR', 'Naval Research Laboratory': 'NRL', 'Department of Energy': 'DOE' }[a] || a);
  const AGENCIES = [...new Set(S.projects.map((p) => agencyShort(p.agency)))];
  const latestPapers = (n) => S.pubs.filter((b) => b.type !== 'preprint').slice(0, n);
  const featuredPool = S.pubs.filter((b) => b.type !== 'preprint' && b.members.some((m) => m !== 'tassiulas' && PERSON[m] && PERSON[m].group !== 'alumni'));
  const featured = featuredPool.slice(0, 6).find((b) => b.fig) || featuredPool[0] || S.pubs[0];
  // picture for a news item: its own image or paper figure, else a photo of the first person in it
  const newsPic = (n) => {
    if (n.img) return { src: n.img, kind: n.imgKind };
    const ppl = n.people.map((id) => PERSON[id]).filter(Boolean).sort((x, y) => !!y.photo - !!x.photo);
    return ppl.length ? { kind: 'people', people: ppl, type: n.type } : null;
  };
  const picBox = (pic, cls) => !pic ? ''
    : pic.kind === 'people' ? `<span class="${cls} ${cls}--people nb--${pic.type}">${pic.people.slice(0, 3).map((p) => avatar(p, 'avatar--pic')).join('')}</span>`
    : `<span class="${cls} ${cls}--${pic.kind}"><img src="${esc(pic.src)}" alt="" loading="lazy"></span>`;

  const personCard = (p) => `
    <a class="person-card" href="person.html?id=${p.id}" data-areas="${p.areas.join(' ')}">
      ${avatar(p, 'avatar--card')}
      <span class="person-card__name">${esc(p.name)}</span>
      <span class="person-card__role">${esc(p.role)}</span>
    </a>`;

  const newsItem = (n) => `
    <article class="news-item" data-type="${n.type}" data-auto="${n.auto}">
      <div class="news-item__side"><time datetime="${n.date}">${esc(newsWhen(n))}</time>${nbadge(n.type)}</div>
      <div class="news-item__body">
        <h3 class="news-item__title">${n.link && !n.auto ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.title)}</a>` : esc(n.title)}</h3>
        ${n.text ? `<p class="news-item__text">${n.auto && n.link ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.text)}</a>` : esc(n.text)}</p>` : ''}
        ${n.people.length ? `<div class="news-item__people">${n.people.map((id) => PERSON[id]).filter(Boolean).map((p) => `<a href="person.html?id=${p.id}">${avatar(p, 'avatar--xxs')}<span>${esc(p.name)}</span></a>`).join('')}</div>` : ''}
        ${n.auto ? `<p class="news-item__auto">${I.sync} Added automatically from publications</p>` : ''}
      </div>
      ${n.img ? picBox({ src: n.img, kind: n.imgKind }, 'news-item__img') : ''}
    </article>`;
  const newsCard = (n) => `<a class="news-card" href="news.html">${picBox(newsPic(n), 'news-card__img')}<span class="news-card__body"><span class="news-card__top">${nbadge(n.type)}<time>${esc(newsWhen(n))}</time></span><strong>${esc(n.title)}</strong>${n.text ? `<span class="news-card__text">${esc(n.text)}</span>` : ''}</span></a>`;

  const networkArt = () => `
    <svg class="net-art" viewBox="0 0 420 380" aria-hidden="true">
      <g class="net-art__edges"><line x1="60" y1="90" x2="190" y2="60"/><line x1="190" y1="60" x2="330" y2="110"/><line x1="60" y1="90" x2="120" y2="220"/><line x1="190" y1="60" x2="220" y2="190"/><line x1="330" y1="110" x2="220" y2="190"/><line x1="120" y1="220" x2="220" y2="190"/><line x1="220" y1="190" x2="360" y2="260"/><line x1="120" y1="220" x2="180" y2="320"/><line x1="180" y1="320" x2="300" y2="330"/><line x1="300" y1="330" x2="360" y2="260"/><line x1="330" y1="110" x2="360" y2="260"/></g>
      <polyline class="net-art__path" points="60,90 190,60 220,190 360,260 300,330"/>
      <g class="net-art__hollow"><circle cx="60" cy="90" r="10"/><circle cx="330" cy="110" r="9"/><circle cx="120" cy="220" r="9"/><circle cx="180" cy="320" r="8"/></g>
      <g class="net-art__solid"><circle cx="190" cy="60" r="12"/><circle cx="220" cy="190" r="18"/><circle cx="360" cy="260" r="12"/><circle cx="300" cy="330" r="10"/></g>
      <circle class="net-art__pulse" cx="220" cy="190" r="36"/><circle class="net-art__pulse net-art__pulse--2" cx="220" cy="190" r="58"/>
    </svg>`;

  // ---------- pages ----------
  const homeClean = () => `
    <section class="hero"><div class="container hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">Yale University · Electrical Engineering</p>
        <h1 class="hero-title">${esc(S.lab.tagline)}</h1>
        <p class="lede">${esc(S.lab.intro)}</p>
        <div class="btn-row"><a class="btn btn--primary" href="research.html">Explore our research</a><a class="btn" href="publications.html">Latest publications</a></div>
      </div>
      <div class="hero-art">${networkArt()}</div>
    </div></section>

    <section class="section section--tight"><div class="container">
      <div class="news-strip">
        ${highlights(3).map(newsCard).join('')}
      </div>
    </div></section>

    <section class="section section--alt"><div class="container">
      ${sectionHead('Research areas', 'research.html', 'All research')}
      <div class="card-grid">
        ${S.areas.map((a, i) => `<a class="area-card" href="area.html?id=${a.id}"><span class="area-card__img"><img src="${a.img}" alt="" loading="lazy"></span><span class="area-card__n">${pad(i + 1)}</span><span class="area-card__title">${esc(a.title)}</span><span class="area-card__text">${esc(a.short)}</span><span class="area-card__meta">${plural(pubsIn(a.id).length, 'paper')} ${I.arrow}</span></a>`).join('')}
      </div>
    </div></section>

    <section class="section"><div class="container">
      ${sectionHead('People', 'people.html', 'Team &amp; alumni')}
      <div class="people-grid">${CURRENT.map(personCard).join('')}</div>
    </div></section>

    <section class="section section--alt"><div class="container">
      ${sectionHead('Recent publications', 'publications.html', 'All publications')}
      <div class="pub-list">${latestPapers(5).map((b) => pubItem(b)).join('')}</div>
    </div></section>

    <section class="section"><div class="container">
      <div class="support-band">
        <p class="eyebrow">Supported by</p>
        <div class="agency-row">${AGENCIES.map((a) => `<span class="agency">${esc(a)}</span>`).join('')}</div>
        <a class="more" href="projects.html">Projects &amp; funding ${I.arrow}</a>
      </div>
    </div></section>

    <section class="section section--cta"><div class="container cta-inner">
      <div><h2 class="section-title">Join SmartNets</h2><p class="lede">We are always interested in hearing from prospective PhD students, postdocs and collaborators.</p></div>
      <a class="btn btn--primary btn--light" href="join.html">How to get involved</a>
    </div></section>`;

  const homeBento = () => {
    const spans = [2, 1, 1, 2, 1, 1];
    const tones = ['dark', 'white', 'tint', 'tint', 'white', 'dark'];
    return `
    <section class="section"><div class="container">
      <div class="bento">
        <div class="tile tile--hero">
          <p class="eyebrow">SmartNets Lab at Yale</p>
          <h1 class="hero-title">Smarter networks.<br>Networked intelligence.</h1>
          <p class="lede">${esc(S.lab.intro)}</p>
          <div class="btn-row"><a class="btn btn--primary" href="research.html">Explore research</a><a class="btn" href="people.html">Meet the team</a></div>
        </div>
        <div class="tile tile--yale">
          <img src="assets/img/yale-logo.png" alt="Yale University">
          <span>${esc(S.lab.dept)}<br>${esc(S.lab.inst)}</span>
        </div>
        <a class="tile tile--hot" href="${esc(featured.url)}" target="_blank" rel="noopener">
          <span class="tile__kicker">New paper · ${esc(featured.short)} ${featured.year}</span>
          <span class="tile__big">${esc(featured.title)}</span>
          ${featured.fig ? `<span class="tile__fig"><img src="${esc(featured.fig)}" alt=""></span>` : ''}
          <span class="tile__foot">Read paper ${I.arrow}</span>
        </a>
        ${S.areas.map((a, i) => `<a class="tile tile--area tile--${tones[i]} span-${spans[i]}" href="area.html?id=${a.id}">
          <span class="tile__media"><img src="${a.img}" alt="" loading="lazy"></span>
          <span class="tile__copy"><span class="tile__kicker">Research · ${pad(i + 1)}</span><span class="tile__title">${esc(a.title)}</span><span class="tile__text">${esc(a.short)}</span></span>
        </a>`).join('')}
        <div class="tile tile--white span-4">
          ${sectionHead('People', 'people.html', 'Team &amp; alumni')}
          <div class="people-row">${CURRENT.map((p) => `<a class="people-row__item" href="person.html?id=${p.id}">${avatar(p, 'avatar--round')}<strong>${esc(p.name)}</strong><span>${esc(p.role.replace('John C. Malone ', '').replace(' of Electrical Engineering', ''))}</span></a>`).join('')}</div>
        </div>
        <div class="tile tile--white span-3">
          ${sectionHead('Recent publications', 'publications.html', 'All')}
          <div class="pub-list">${latestPapers(4).map((b) => pubItem(b, { compact: true })).join('')}</div>
        </div>
        <a class="tile tile--ink" href="join.html">
          <span class="tile__kicker">Join us</span>
          <span class="tile__big">Prospective PhD students, postdocs and collaborators</span>
          <span class="tile__foot">How to get involved ${I.arrow}</span>
        </a>
        <div class="tile tile--white span-2">
          ${sectionHead('News', 'news.html', 'All news')}
          <div class="news-mini">${highlights(4).map((n) => `<a href="news.html">${picBox(newsPic(n), 'news-mini__img') || nbadge(n.type, true)}<span class="news-mini__body"><strong>${esc(n.title)}</strong><time>${NT[n.type][0]} · ${esc(newsWhen(n))}</time></span></a>`).join('')}</div>
        </div>
        <a class="tile tile--tint span-2" href="projects.html">
          <span class="tile__kicker">Supported by</span>
          <span class="agency-row">${AGENCIES.map((a) => `<span class="agency">${esc(a)}</span>`).join('')}</span>
          <span class="tile__foot">Projects &amp; funding ${I.arrow}</span>
        </a>
      </div>
    </div></section>`;
  };

  const research = () => pageHead('Research', 'What we work on', esc(S.lab.more)) + `
    <section class="section"><div class="container">
      <div class="area-list">
        ${S.areas.map((a, i) => {
          const ppl = peopleIn(a.id);
          return `<a class="area-row" href="area.html?id=${a.id}">
            <span class="area-row__img"><img src="${a.img}" alt="" loading="lazy"></span>
            <span class="area-row__body">
              <span class="area-card__n">${pad(i + 1)}</span>
              <span class="area-row__title">${esc(a.title)}</span>
              <span class="area-row__text">${esc(a.short)}</span>
              <span class="area-row__meta">
                <span class="avatar-stack">${ppl.slice(0, 5).map((p) => avatar(p, 'avatar--xs')).join('')}</span>
                <span>${plural(ppl.length, 'person', 'people')} · ${plural(pubsIn(a.id).length, 'paper')}</span>
              </span>
              <span class="more">Read more ${I.arrow}</span>
            </span>
          </a>`;
        }).join('')}
      </div>
    </div></section>`;

  const area = () => {
    const a = AREA[Q.get('id')] || S.areas[0];
    document.title = `${a.title} · SmartNets Lab`;
    const papers = pubsIn(a.id), ppl = peopleIn(a.id), idx = S.areas.indexOf(a);
    const media = a.media ? (a.media.type === 'video'
      ? `<figure class="media"><video controls preload="none" poster="${a.media.poster}"><source src="${a.media.src}" type="video/mp4"></video><figcaption>${esc(a.media.caption)}</figcaption></figure>`
      : `<figure class="media"><img src="${a.media.src}" alt="${esc(a.media.caption)}"><figcaption>${esc(a.media.caption)}</figcaption></figure>`) : '';
    return pageHead(`<a href="research.html">Research</a> / ${pad(idx + 1)}`, esc(a.title), esc(a.subtitle || a.short)) + `
    <section class="section"><div class="container split">
      <div class="split__main"><article class="panel prose">
        <img class="prose__hero" src="${a.img}" alt="">
        ${a.body.map((s) => `${s.h ? `<h2>${esc(s.h)}</h2>` : ''}${s.html}`).join('')}
        ${media}
        ${a.selected.length ? `<h2>Selected publications</h2><ul class="selected">${a.selected.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
      </article></div>
      <aside class="split__side">
        <div class="panel side-block">
          <h2 class="side-title">People</h2>
          <ul class="mini-people">${ppl.map((p) => `<li><a href="person.html?id=${p.id}">${avatar(p, 'avatar--sm')}<span><strong>${esc(p.name)}</strong><small>${esc(p.role)}</small></span></a></li>`).join('') || '<li class="muted">No members tagged yet.</li>'}</ul>
        </div>
        <div class="panel side-block">
          <h2 class="side-title">Latest papers</h2>
          <div class="pub-list pub-list--compact">${papers.slice(0, 5).map((b) => pubItem(b, { compact: true })).join('') || '<p class="muted">No tagged papers yet.</p>'}</div>
          ${papers.length ? `<a class="more" href="publications.html?area=${a.id}">All ${papers.length} papers in this area ${I.arrow}</a>` : ''}
        </div>
        <div class="panel side-block">
          <h2 class="side-title">Other areas</h2>
          <div class="chip-wrap">${S.areas.filter((x) => x !== a).map((x) => areaChip(x.id)).join('')}</div>
        </div>
      </aside>
    </div></section>`;
  };

  const people = () => {
    const pi = S.people.find((p) => p.group === 'faculty');
    return pageHead('People', 'The team', 'Faculty, postdocs and PhD students working on networks, learning and quantum systems.', `
      <div class="filter-chips" role="group" aria-label="Filter by research area">
        <button type="button" class="fchip" data-area="" aria-pressed="true">Everyone</button>
        ${S.areas.map((a) => `<button type="button" class="fchip" data-area="${a.id}" aria-pressed="false">${esc(a.title)}</button>`).join('')}
      </div>`) + `
    <section class="section"><div class="container">
      <div class="panel pi-card">
        ${avatar(pi, 'avatar--pi')}
        <div class="pi-card__body">
          <p class="eyebrow">Principal investigator</p>
          <h2 class="pi-card__name">${esc(pi.name)}</h2>
          <p class="pi-card__role">${esc(pi.role)}</p>
          <p>${esc(firstSentences(pi.bio, 420))}</p>
          <a class="more" href="person.html?id=${pi.id}">Full profile ${I.arrow}</a>
        </div>
      </div>
      ${GROUPS.filter(([g]) => g !== 'faculty').map(([g, label]) => `
        <div class="panel people-group" data-group="${g}">
          <h2 class="section-title section-title--sm">${label}</h2>
          <div class="people-grid">${CURRENT.filter((p) => p.group === g).map(personCard).join('')}</div>
        </div>`).join('')}
      <p class="empty-filter muted" hidden>No current members are tagged with this area yet.</p>
      <div class="panel people-group">
        <h2 class="section-title section-title--sm">Alumni</h2>
        <div class="alumni-grid">${ALUMNI.map((p) => `<a class="alum" href="person.html?id=${p.id}">${avatar(p, 'avatar--sm')}<span><strong>${esc(p.name)}</strong><small>${esc(p.role)}</small></span></a>`).join('')}</div>
        <details class="earlier">
          <summary>Earlier PhD graduates advised by Prof. Tassiulas (${S.earlierPhD.length})</summary>
          <ul>${S.earlierPhD.map((t) => `<li>${t}</li>`).join('')}</ul>
        </details>
      </div>
    </div></section>`;
  };

  const person = () => {
    const p = PERSON[Q.get('id')] || S.people[0];
    document.title = `${p.name} · SmartNets Lab`;
    const papers = pubsOf(p.id);
    const coauthors = {};
    papers.forEach((b) => b.members.forEach((m) => { if (m !== p.id) coauthors[m] = (coauthors[m] || 0) + 1; }));
    const co = Object.entries(coauthors).sort((x, y) => y[1] - x[1]).map(([m]) => PERSON[m]).filter(Boolean).slice(0, 8);
    const links = [
      p.email && `<span class="icon-link">${I.mail}<span>${esc(p.email)}</span></span>`,
      p.scholar && `<a class="icon-link" href="${esc(p.scholar)}" target="_blank" rel="noopener">${I.cap}<span>Google Scholar</span></a>`,
      p.github && `<a class="icon-link" href="${esc(p.github)}" target="_blank" rel="noopener">${I.github}<span>GitHub</span></a>`,
      p.website && `<a class="icon-link" href="${esc(p.website)}" target="_blank" rel="noopener">${I.globe}<span>Website</span></a>`,
      p.linkedin && `<a class="icon-link" href="${esc(p.linkedin)}" target="_blank" rel="noopener">${I.linkedin}<span>LinkedIn</span></a>`,
    ].filter(Boolean).join('');
    const facts = p.interests ? `<div class="facts">
      <div><h3 class="facts__title">Research interests</h3><ul class="facts__list">${p.interests.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h3 class="facts__title">Notable contributions</h3><ul class="facts__list">${p.contributions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>` : '';
    const AG = [['honor', 'Honors'], ['paper', 'Best paper awards'], ['service', 'Editorial and advisory service'], ['early', 'Early career']];
    const awardRow = (x) => `<div class="award"><span class="award__year">${x.year || ''}</span><span class="award__text">${x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.text)}</a>` : esc(x.text)}</span></div>`;
    const honors = p.awards ? `<div class="panel">
      ${sectionHead(`Honors &amp; awards <span class="count">${p.awards.length}</span>`, '', '')}
      <div class="award-list">${collapsible(AG.flatMap(([g, label]) => { const xs = p.awards.filter((x) => x.group === g); return xs.length ? [`<h3 class="sub-title">${label}</h3>`, ...xs.map(awardRow)] : []; }), 8, 'honors and awards', p.awards.length)}</div>
    </div>` : '';
    const chip = (x) => `<a class="person-chip" href="person.html?id=${x.id}">${avatar(x, 'avatar--xxs')}<span>${esc(x.name)}</span></a>`;
    const advisedRow = (d) => `<div class="advised"><span class="advised__year">${d.year}</span><div class="advised__body"><strong>${esc(d.name)}</strong><span class="advised__title">${esc(d.title)}</span><span class="advised__meta">${esc(d.univ)}${d.note ? ` · ${esc(d.note)}` : ''}</span>${d.then ? `<span class="advised__then">Then: ${esc(d.then)}</span>` : ''}</div></div>`;
    const advising = p.advised ? `<div class="panel" id="advising">
      ${sectionHead('Advising', '', '')}
      <h3 class="sub-title">Current PhD students</h3>
      <div class="chip-row">${CURRENT.filter((x) => x.group === 'phd').map(chip).join('')}</div>
      <h3 class="sub-title">PhD dissertations supervised <span class="count">${p.advised.length}</span></h3>
      <div class="advised-list">${collapsible(p.advised.map(advisedRow), 5, 'dissertations')}</div>
      <h3 class="sub-title">Postdoctoral associates</h3>
      <div class="chip-row">${CURRENT.filter((x) => x.group === 'postdoc').map(chip).join('')}${ALUMNI.filter((x) => /postdoc/i.test(x.role)).map(chip).join('')}${p.postdocs.map((n) => `<span class="person-chip person-chip--plain">${esc(n)}</span>`).join('')}</div>
      <p class="fine-print">Positions after graduation are as listed on the previous lab website and may be out of date.</p>
    </div>` : '';
    const selected = p.selected ? `<div class="panel">
      ${sectionHead('Selected earlier publications', '', '')}
      <ol class="classic-list">${p.selected.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    </div>` : '';
    return `
    <section class="page-head"><div class="container">
      <div class="panel panel--head profile-head">
        ${avatar(p, 'avatar--profile')}
        <div class="profile-head__body">
          <p class="eyebrow"><a href="people.html">People</a> / ${p.group === 'alumni' ? 'Alumni' : (GROUPS.find(([g]) => g === p.group) || [, ''])[1]}</p>
          <h1 class="page-title">${esc(p.name)}</h1>
          <p class="lede">${esc(p.role)}</p>
          ${links ? `<div class="icon-links">${links}</div>` : ''}
          ${p.areas.length ? `<div class="chip-wrap">${p.areas.map(areaChip).join('')}</div>` : ''}
        </div>
      </div>
    </div></section>
    <section class="section"><div class="container split">
      <div class="split__main">
        <div class="panel prose">
          <h2>About</h2>
          ${p.bio || `<p class="muted">No bio yet. In the new site each person is one short Markdown file, so adding a bio, photo or links is a small edit (or a web form).</p>`}
          ${facts}
        </div>
        ${honors}
        ${advising}
        ${S.news.some((n) => n.people.includes(p.id)) ? `<div class="panel">
          ${sectionHead('News', 'news.html', 'All lab news')}
          <div class="news-list">${collapsible(S.news.filter((n) => n.people.includes(p.id)).map(newsItem), 4, 'news items')}</div>
        </div>` : ''}
        <div class="panel">
          ${sectionHead(`Publications <span class="count">${papers.length}</span>`, papers.length ? `publications.html?member=${p.id}` : '', 'Filter in publications')}
          <div class="pub-list">${collapsible(papers.map((b) => pubItem(b)), 6, 'publications') || '<p class="muted">No publications matched yet. They appear here automatically once the weekly sync finds this person as an author.</p>'}</div>
        </div>
        ${selected}
      </div>
      <aside class="split__side">
        <div class="panel side-block">
          <h2 class="side-title">Lab co-authors</h2>
          <ul class="mini-people">${co.map((c) => `<li><a href="person.html?id=${c.id}">${avatar(c, 'avatar--sm')}<span><strong>${esc(c.name)}</strong><small>${coauthors[c.id]} joint paper${coauthors[c.id] > 1 ? 's' : ''}</small></span></a></li>`).join('') || '<li class="muted">None yet.</li>'}</ul>
        </div>
      </aside>
    </div></section>`;
  };

  const publications = () => {
    const years = [...new Set(S.pubs.map((b) => b.year))].filter(Boolean).sort((a, b) => b - a);
    const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
    const withPapers = (list) => list.filter((p) => pubsOf(p.id).length);
    return pageHead('Publications', 'Publications', `${S.pubs.length} papers since ${years[years.length - 1]}, kept up to date automatically.`,
      `<p class="sync-badge">${I.sync} Synced from ${esc(S.lab.source)} · ${longDate(S.lab.synced)}</p>`) + `
    <section class="section"><div class="container">
      <div class="panel">
        <form class="filters" role="search" onsubmit="return false">
          <label class="search">${I.search}<span class="sr-only">Search publications</span><input id="f-q" type="search" placeholder="Search titles, authors, venues…" autocomplete="off"></label>
          <label class="select"><span>Year</span><select id="f-year">${opt('', 'All years')}${years.map((y) => opt(y, y)).join('')}</select></label>
          <label class="select"><span>Area</span><select id="f-area">${opt('', 'All areas')}${S.areas.map((a) => opt(a.id, a.title)).join('')}</select></label>
          <label class="select"><span>Person</span><select id="f-member">${opt('', 'Everyone')}
            <optgroup label="Current members">${withPapers(CURRENT).map((p) => opt(p.id, p.name)).join('')}</optgroup>
            <optgroup label="Alumni">${withPapers(ALUMNI).map((p) => opt(p.id, p.name)).join('')}</optgroup></select></label>
          <div class="seg" role="group" aria-label="Type">
            ${[['', 'All'], ['conference', 'Conference'], ['journal', 'Journal'], ['preprint', 'Preprint']].map(([v, t]) => `<button type="button" data-type="${v}" aria-pressed="false">${t}</button>`).join('')}
          </div>
        </form>
        <div class="result-bar"><span id="f-count" aria-live="polite"></span><button type="button" class="linkish" id="f-clear">Clear filters</button></div>
        <div id="f-results"></div>
      </div>
    </div></section>`;
  };

  const news = () => {
    const years = [...new Set(S.news.map((n) => n.date.slice(0, 4)))];
    const count = (t) => S.news.filter((n) => n.type === t).length;
    const types = Object.keys(NT).filter(count);
    return pageHead('News', 'News', 'Accepted papers, awards, talks, internships and other milestones from the lab.', `
      <div class="filter-chips news-filters" role="group" aria-label="Filter news by type">
        <button type="button" class="fchip" data-ntype="" aria-pressed="true">All <span class="n">${S.news.length}</span></button>
        ${types.map((t) => `<button type="button" class="fchip" data-ntype="${t}" aria-pressed="false">${I[NT[t][1]]} ${NT[t][2]} <span class="n">${count(t)}</span></button>`).join('')}
      </div>`) + `
    <section class="section"><div class="container">
      <div class="panel">
        <div class="news-toolbar">
          <p class="callout">${I.info} <span>Most news is written by hand, one short file per item in <code>content/news/</code> (or the web editor); drafts from members' homepages arrive as a pull request. Papers with a lab student or postdoc are also announced automatically, unless an item already covers them.</span></p>
          <label class="toggle"><input type="checkbox" id="n-auto" checked> Show automatic paper news</label>
        </div>
        ${years.map((y) => `<section class="news-year" data-year="${y}"><h2 class="year-head">${y}</h2><div class="news-list">${S.news.filter((n) => n.date.startsWith(y)).map(newsItem).join('')}</div></section>`).join('')}
        <p class="empty muted" id="n-empty" hidden>No news of this type yet.</p>
      </div>
    </div></section>`;
  };

  const projects = () => {
    const active = S.projects.filter((p) => p.end >= 2026), past = S.projects.filter((p) => p.end < 2026);
    const card = (p) => `<article class="project">
      <span class="agency">${esc(agencyShort(p.agency))}</span>
      <h3>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)} ${I.ext}</a>` : esc(p.title)}</h3>
      <p class="muted">${esc(p.agency)}${p.start ? ` · ${p.start}–${p.end}` : ''}</p>
    </article>`;
    return pageHead('Projects', 'Projects &amp; funding', 'Our research is supported by federal agencies and research laboratories.') + `
    <section class="section"><div class="container">
      <div class="panel">
        <h2 class="section-title section-title--sm">Active</h2>
        <div class="project-grid">${active.map(card).join('')}</div>
      </div>
      <div class="panel">
        <h2 class="section-title section-title--sm">Completed</h2>
        <div class="project-grid">${past.map(card).join('')}</div>
      </div>
    </div></section>`;
  };

  const join = () => {
    const pi = S.people.find((p) => p.group === 'faculty');
    const block = (t, body) => `<div class="panel join-block"><h2 class="section-title section-title--sm">${t}</h2>${body}</div>`;
    return pageHead('Join us', 'Work with us', 'We welcome curious people who want to build the networks and learning systems of the next decade.') + `
    <div class="container"><figure class="wide-photo"><img src="assets/img/campus/old-campus.jpg" alt="Old Campus courtyard at Yale"><figcaption>Old Campus, Yale University, New Haven.</figcaption></figure></div>
    <section class="section"><div class="container split">
      <div class="split__main">
        ${block('Prospective PhD students', `<p>PhD students join through the Yale Electrical Engineering PhD program. If your interests match ours, mention SmartNets and the research areas you are excited about in your application.</p><p class="placeholder">[Add: whether the lab is recruiting this cycle, and anything applicants should include]</p>`)}
        ${block('Postdoctoral researchers', `<p class="placeholder">[Add: open postdoc positions, or how to inquire about one]</p>`)}
        ${block('Yale undergraduate and master’s students', `<p class="placeholder">[Add: research projects, independent study, and how to reach out]</p>`)}
        ${block('Visitors and collaborators', `<p>We collaborate with academic and industry partners across networking, machine learning and quantum systems. See our <a href="research.html">research areas</a> and <a href="projects.html">projects</a>.</p>`)}
      </div>
      <aside class="split__side">
        <div class="panel side-block">
          <h2 class="side-title">Contact</h2>
          <ul class="mini-people"><li><a href="person.html?id=${pi.id}">${avatar(pi, 'avatar--sm')}<span><strong>${esc(pi.name)}</strong><small>${esc(pi.email)}</small></span></a></li></ul>
          <p class="muted">${esc(S.lab.dept)}<br>${esc(S.lab.inst)}<br>${esc(S.lab.city)}</p>
        </div>
      </aside>
    </div></section>`;
  };

  const PAGES = { home: THEME === 'bento' ? homeBento : homeClean, research, area, people, person, publications, news, projects, join };
  app.innerHTML = header() + `<main id="main" class="main">${(PAGES[PAGE] || homeClean)()}</main>` + footer() + themeSwitch();

  // ---------- behaviour ----------
  const toggle = app.querySelector('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  });

  // Cite buttons (any page with full publication entries)
  app.addEventListener('click', (e) => {
    const more = e.target.closest('.show-more');
    if (!more) return;
    const box = more.previousElementSibling, open = box.hidden;
    box.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    more.querySelector('span').textContent = open ? 'Show fewer' : more.dataset.all;
    const panel = more.closest('.panel');
    if (!open && panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' });
  });
  app.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-cite]');
    if (btn) {
      const box = btn.closest('.pub').querySelector('.pub__bib');
      const open = box.hidden;
      if (open && !box.innerHTML) {
        box.innerHTML = `<pre>${esc(bibtex(PUB[btn.dataset.cite]))}</pre><button type="button" class="pub__btn" data-copy>Copy BibTeX</button>`;
      }
      box.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      return;
    }
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      const text = copy.previousElementSibling.textContent;
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
      catch { const r = document.createRange(); r.selectNodeContents(copy.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected: press Cmd+C'; }
      setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 1800);
    }
  });

  // People: filter by research area
  if (PAGE === 'people') {
    const chips = [...app.querySelectorAll('.fchip')];
    chips.forEach((c) => c.addEventListener('click', () => {
      const aid = c.dataset.area;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      let shown = 0;
      app.querySelectorAll('.people-group[data-group]').forEach((g) => {
        let n = 0;
        g.querySelectorAll('.person-card').forEach((card) => {
          const ok = !aid || card.dataset.areas.split(' ').includes(aid);
          card.hidden = !ok; if (ok) n++;
        });
        g.hidden = n === 0; shown += n;
      });
      app.querySelector('.empty-filter').hidden = shown > 0;
    }));
  }

  // News: filter by type and hide automatic items, synced to the URL
  if (PAGE === 'news') {
    const chips = [...app.querySelectorAll('[data-ntype]')], auto = document.getElementById('n-auto');
    let type = Q.get('type') || '';
    if (!NT[type]) type = '';
    auto.checked = Q.get('auto') !== 'off';
    const apply = () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.ntype === type)));
      let total = 0;
      app.querySelectorAll('.news-year').forEach((sec) => {
        let n = 0;
        sec.querySelectorAll('.news-item').forEach((it) => {
          const ok = (!type || it.dataset.type === type) && (auto.checked || it.dataset.auto !== 'true');
          it.hidden = !ok; if (ok) n++;
        });
        sec.hidden = n === 0; total += n;
      });
      document.getElementById('n-empty').hidden = total > 0;
      const u = new URLSearchParams(location.search);
      type ? u.set('type', type) : u.delete('type');
      auto.checked ? u.delete('auto') : u.set('auto', 'off');
      history.replaceState(null, '', `${location.pathname}${u.toString() ? '?' + u : ''}`);
    };
    chips.forEach((c) => c.addEventListener('click', () => { type = c.dataset.ntype; apply(); }));
    auto.addEventListener('change', apply);
    apply();
  }

  // Publications: live filtering, synced to the URL
  if (PAGE === 'publications') {
    const st = { q: Q.get('q') || '', year: Q.get('year') || '', area: Q.get('area') || '', member: Q.get('member') || '', type: Q.get('type') || '' };
    const $ = (id) => document.getElementById(id);
    const els = { q: $('f-q'), year: $('f-year'), area: $('f-area'), member: $('f-member') };
    const segs = [...app.querySelectorAll('.seg button')];
    const sync = () => {
      Object.entries(els).forEach(([k, el]) => { el.value = st[k]; });
      segs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === st.type)));
    };
    const render = () => {
      const q = st.q.trim().toLowerCase();
      const list = S.pubs.filter((b) =>
        (!st.year || String(b.year) === st.year) && (!st.area || b.areas.includes(st.area)) &&
        (!st.member || b.members.includes(st.member)) && (!st.type || b.type === st.type) &&
        (!q || `${b.title} ${b.authors.join(' ')} ${b.venue} ${b.short}`.toLowerCase().includes(q)));
      const years = [...new Set(list.map((b) => b.year))];
      $('f-results').innerHTML = years.map((y) => {
        const items = list.filter((b) => b.year === y);
        return `<h2 class="year-head">${y || 'Undated'} <span class="count">${items.length}</span></h2><div class="pub-list">${items.map((b) => pubItem(b)).join('')}</div>`;
      }).join('') || '<p class="empty muted">No publications match these filters.</p>';
      $('f-count').textContent = `Showing ${list.length} of ${S.pubs.length} publications`;
      const active = Object.values(st).some(Boolean);
      $('f-clear').hidden = !active;
      const u = new URLSearchParams(location.search);
      Object.entries(st).forEach(([k, v]) => (v ? u.set(k, v) : u.delete(k)));
      history.replaceState(null, '', `${location.pathname}${u.toString() ? '?' + u : ''}`);
    };
    els.q.addEventListener('input', () => { st.q = els.q.value; render(); });
    ['year', 'area', 'member'].forEach((k) => els[k].addEventListener('change', () => { st[k] = els[k].value; render(); }));
    segs.forEach((b) => b.addEventListener('click', () => { st.type = b.dataset.type; sync(); render(); }));
    $('f-clear').addEventListener('click', () => { Object.keys(st).forEach((k) => { st[k] = ''; }); sync(); render(); });
    sync(); render();
  }
})();
