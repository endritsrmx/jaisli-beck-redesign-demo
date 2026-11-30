// Statischer Seitengenerator für die Jaisli-Beck-Demo.
// node src/build.mjs  →  schreibt nach ../site
import fs from 'fs';
import path from 'path';
import { site, filialen, hinweise, kategorien, produkte, kundenkarte } from './data.mjs';

const OUT = '/home/claude/site';
const imgMeta = JSON.parse(fs.readFileSync('/home/claude/work/imgmeta.json', 'utf8'));
const logoParts = fs.readFileSync('/home/claude/work/logo-parts.svg', 'utf8');
const heartRed = fs.readFileSync('/home/claude/work/heart-red.txt', 'utf8');
const heartDark = fs.readFileSync('/home/claude/work/heart-dark.txt', 'utf8');
const heartOuter = heartDark.split(/(?=M)/)[0].trim();
const BUILD_DATE = '2026-11-30';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ph = (s) => s.replace(/\[\[(.+?)\]\]/g, '<span class="placeholder">[[$1]]</span>');

const heartIcon = `<svg viewBox="644 8 256 198" aria-hidden="true" focusable="false"><path fill="currentColor" d="${heartRed}"/></svg>`;
const orn = `<div class="orn" aria-hidden="true">${heartIcon}</div>`;

// ---------- Bilder ----------
function pic(name, { root, alt, sizes = '100vw', cls = '', eager = false, dir = 'produkte' }) {
  const m = imgMeta[name];
  if (!m) throw new Error('Bild fehlt: ' + name);
  const base = `${root}assets/img/${dir ? dir + '/' : ''}${name}`;
  const ws = m.widths;
  const set = (ext) => ws.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
  const fallbackW = ws.includes(960) ? 960 : ws[ws.length - 1];
  const h = Math.round((m.h / m.w) * fallbackW);
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${base}-${fallbackW}.jpg" width="${fallbackW}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}

// ---------- Öffnungszeiten ----------
const hoursText = (f) => [`Mo–Fr ${f.hours.mofr[0]}–${f.hours.mofr[1]}`, `Sa ${f.hours.sa[0]}–${f.hours.sa[1]}`];
const telHref = (p) => 'tel:+41' + p.replace(/\s/g, '').replace(/^0/, '');

// ---------- Navigation ----------
const NAV = [
  { href: 'sortiment/', label: 'Sortiment', key: 'sortiment' },
  { href: 'geschaeftskunden/', label: 'Geschäftskunden', key: 'geschaeftskunden' },
  { href: 'ueber-uns/', label: 'Über uns', key: 'ueber-uns' },
  { href: 'kundenkarte/', label: 'Kundenkarte', key: 'kundenkarte' },
  { href: 'kontakt/', label: 'Kontakt', key: 'kontakt' },
];

function header(root, active) {
  return `<a class="skip" href="#inhalt">Direkt zum Inhalt</a>
<header class="hd">
  <div class="wrap hd__top">
    <a class="hd__logo" href="${root}" aria-label="Jaisli-Beck – zur Startseite"><picture><source type="image/webp" srcset="${root}assets/logo/jaisli-beck-logo-300.webp 300w, ${root}assets/logo/jaisli-beck-logo-600.webp 600w" sizes="232px"><img id="hd-logo" src="${root}assets/logo/jaisli-beck-logo-600.png" width="232" height="56" alt="Jaisli-Beck – für feinsten Genuss"></picture></a>
    <p class="hd__prompt">Frisch für morgen?<span>Vorbestellen bis ${site.orderCutoff} Uhr am Vortag</span></p>
    <nav class="hd__actions" aria-label="Schnellzugriff">
      <a class="btn btn--rot" href="${root}bestellen/"${active === 'bestellen' ? ' aria-current="page"' : ''}>Vorbestellen</a>
      <a class="btn" href="${root}filialen/"${active === 'filialen' ? ' aria-current="page"' : ''}>Filialen</a>
      <a class="btn" href="${telHref(site.phone)}">${site.phone}</a>
    </nav>
    <button class="hd__menu" type="button" aria-expanded="false" aria-controls="hauptnav"><span class="hd__menu-icon" aria-hidden="true"></span><span class="hd__menu-label">Menü</span></button>
  </div>
  <nav class="hd__nav" id="hauptnav" aria-label="Hauptnavigation">
    <ul>
      ${NAV.map((n) => `<li><a href="${root}${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('\n      ')}
      <li class="nav-extra"><a href="${root}filialen/">Filialen &amp; Öffnungszeiten</a></li>
      <li class="nav-extra"><a href="${telHref(site.phone)}">Anrufen: ${site.phone}</a></li>
    </ul>
  </nav>
</header>`;
}

function footer(root) {
  return `<footer class="ft on-dark">
  <div class="wrap">
    <div class="ft__grid">
      <div class="ft__brand">
        <a class="ft__logo" href="${root}" aria-label="Jaisli-Beck – zur Startseite"><img src="${root}assets/logo/jaisli-beck-logo-600.png" width="200" height="48" alt="Jaisli-Beck – für feinsten Genuss" loading="lazy"></a>
        <p class="ft__claim">${site.slogan}</p>
        <img class="ft__siegel" src="${root}assets/logo/siegel-60-jahre-160.webp" width="84" height="84" alt="Jubiläums-Siegel «Beck mit Herz – 1961 – 60 Jahre»" loading="lazy">
      </div>
      <div>
        <h2>Produktion &amp; Büro</h2>
        <address>${site.name}<br>${site.street}<br>${site.zip} ${site.city}<br><br>
        Telefon <a href="${telHref(site.phone)}">${site.phone}</a><br>
        <a href="mailto:${site.email}">${site.email}</a></address>
      </div>
      <div>
        <h2>Filialen</h2>
        <ul>${filialen.map((f) => `<li><a href="${root}filialen/#${f.id}">${f.name}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2>Service</h2>
        <ul>
          <li><a href="${root}bestellen/">Vorbestellen</a></li>
          <li><a href="${root}geschaeftskunden/">Apéro &amp; Geschäftskunden</a></li>
          <li><a href="${root}kundenkarte/">Kundenkarte</a></li>
          <li><a href="${root}kontakt/#stellen">Offene Stellen</a></li>
          <li><a href="${root}kontakt/">Kontakt</a></li>
        </ul>
      </div>
    </div>
    <div class="ft__bottom">
      <span>© ${new Date(BUILD_DATE).getFullYear()} ${site.name}</span>
      <ul>
        <li><a href="${site.social.facebook}" rel="noopener">Facebook</a></li>
        <li><a href="${site.social.instagram}" rel="noopener">Instagram</a></li>
        <li><a href="${site.social.youtube}" rel="noopener">YouTube</a></li>
      </ul>
      <ul>
        <li><a href="${root}impressum/">Impressum</a></li>
        <li><a href="${root}datenschutz/">Datenschutz</a></li>
      </ul>
    </div>
  </div>
</footer>`;
}

// ---------- JSON-LD ----------
function orgSchema() {
  const spec = (f) => [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: f.hours.mofr[0], closes: f.hours.mofr[1] },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: f.hours.sa[0], closes: f.hours.sa[1] },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://www.jaisli-beck.ch/#org',
    name: site.name,
    alternateName: site.short,
    slogan: site.slogan,
    foundingDate: site.founded,
    url: 'https://www.jaisli-beck.ch/',
    logo: site.base + 'assets/logo/jaisli-beck-logo-900.png',
    email: site.email,
    telephone: site.phoneIntl,
    faxNumber: '+41628361039',
    address: { '@type': 'PostalAddress', streetAddress: site.street, postalCode: site.zip, addressLocality: site.city, addressRegion: site.region, addressCountry: 'CH' },
    sameAs: Object.values(site.social),
    subOrganization: filialen.map((f) => ({
      '@type': 'Bakery',
      '@id': `https://www.jaisli-beck.ch/filialen/#${f.id}`,
      name: `Jaisli-Beck ${f.name}`,
      telephone: telHref(f.phone).replace('tel:', ''),
      address: { '@type': 'PostalAddress', streetAddress: f.street, postalCode: f.zip, addressLocality: f.city, addressRegion: 'AG', addressCountry: 'CH' },
      geo: { '@type': 'GeoCoordinates', latitude: f.lat, longitude: f.lng },
      openingHoursSpecification: spec(f),
      parentOrganization: { '@id': 'https://www.jaisli-beck.ch/#org' },
    })),
  };
}

// ---------- Seitengerüst ----------
function page({ file, title, desc, active = '', body, root, schema = [], ogImage = 'assets/img/produkte/1961-brot-1294.jpg', intro = false, bodyClass = '', preload = '' }) {
  const canonical = site.base + file.replace(/index\.html$/, '');
  const fullTitle = title ? `${title} – Jaisli-Beck` : 'Jaisli-Beck – Bäcker mit Herz seit 1961 | Buchs, Aarau, Hunzenschwil, Muhen, Densbüren';
  const ld = [orgSchema(), ...schema].map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n');
  const introHead = intro ? `<script>(function(){try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches,q=location.search,f=/[?&]intro=1/.test(q),c=/[?&]capture=1/.test(q),s=sessionStorage.getItem('jb-intro');document.documentElement.classList.add('intro-play');document.documentElement.dataset.intro=c?'capture':(r?'reduced':((s&&!f)?'short':'full'));}catch(e){}})();</script>` : '';
  const html = `<!doctype html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self'; frame-src https://www.google.com https://maps.google.com; connect-src 'self'; base-uri 'self'; form-action 'self'">
<meta name="theme-color" content="#DB2920">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_CH">
<meta property="og:site_name" content="Jaisli-Beck">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.base}${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${root}assets/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${root}assets/icons/apple-touch-icon.png">
<link rel="preload" href="${root}assets/fonts/source-serif-4-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/barlow-semi-condensed-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload}<link rel="stylesheet" href="${root}assets/css/jaisli.min.css">
${introHead}
<script>document.documentElement.classList.add('js')</script>
${ld}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${intro ? introMarkup() : ''}
${header(root, active)}
<main id="inhalt" tabindex="-1">
${body}
</main>
${footer(root)}
${intro ? `<script src="${root}assets/js/vendor/gsap.min.js" defer></script>\n<script src="${root}assets/js/vendor/MorphSVGPlugin.min.js" defer></script>\n<script src="${root}assets/js/vendor/DrawSVGPlugin.min.js" defer></script>\n<script src="${root}assets/js/intro.min.js" defer></script>` : ''}
<script src="${root}assets/js/site.min.js" defer></script>
</body>
</html>`;
  const dest = path.join(OUT, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
  pages.push(file);
}
const pages = [];

// ---------- Intro-Markup ----------
function introMarkup() {
  // Brot (Linienzeichnung) und Schnitt sind im Koordinatensystem der Wortmarke gezeichnet,
  // zentriert auf das Herz (768/108). So landet das Herz am Ende exakt an seiner Logo-Position.
  const bread = 'M600,140 C596,90 650,46 735,40 C780,36 830,38 872,52 C922,68 948,104 944,146 C940,184 900,206 830,212 C780,216 720,216 672,210 C626,203 603,180 600,140 Z';
  const crumb = 'M630,182 C690,196 840,198 912,180';
  const cut = 'M648,112 C700,92 790,84 892,104';
  const flour = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2; const r = 150 + (i % 5) * 18;
    return `<circle cx="${(768 + Math.cos(a) * r * 1.2).toFixed(1)}" cy="${(120 + Math.sin(a) * r * .55).toFixed(1)}" r="${(2.2 + (i % 3)).toFixed(1)}"/>`;
  }).join('');
  const logo = logoParts.replace('<svg ', '<svg id="intro-logo" ').replace('</svg>', '');
  return `<div class="intro" id="intro">
  <div class="intro__panel intro__panel--top" aria-hidden="true"></div>
  <div class="intro__panel intro__panel--bottom" aria-hidden="true"></div>
  <div class="intro__stage" id="intro-stage" aria-hidden="true">
    ${logo}
    <defs>
      <clipPath id="clip-fill"><rect id="fill-rect" x="600" y="230" width="340" height="240"/></clipPath>
      <clipPath id="clip-jaisli"><rect id="rv-jaisli" x="-20" y="740" width="1740" height="760"/></clipPath>
      <clipPath id="clip-beck"><rect id="rv-beck" x="1540" y="740" width="1440" height="760"/></clipPath>
      <clipPath id="clip-claim"><rect id="rv-claim" x="1700" y="740" width="1280" height="140"/></clipPath>
    </defs>
    <g id="intro-art">
      <g class="intro__flour" id="intro-flour" opacity="0">${flour}</g>
      <path id="intro-bread" d="${bread}" fill="none" stroke="#131515" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path id="intro-crumb" d="${crumb}" fill="none" stroke="#131515" stroke-width="5" stroke-linecap="round"/>
      <path id="intro-cut" d="${cut}" fill="none" stroke="#DB2920" stroke-width="9" stroke-linecap="round"/>
      <path id="intro-heart-target" d="${heartOuter}" fill="none" stroke="none"/>
      <g id="intro-heartfill" clip-path="url(#clip-fill)">
        <path fill="#131515" fill-rule="evenodd" d="${heartDark}"/>
        <path fill="#DB2920" fill-rule="evenodd" d="${heartRed}"/>
      </g>
    </g>
    </svg>
    <p class="intro__seit">seit 1961</p>
  </div>
  <button class="btn btn--klein intro__skip" type="button" id="intro-skip">Überspringen</button>
</div>`;
}

// ---------- Bausteine ----------
const bestellCta = (root) => `<section class="sec sec--dunkel on-dark" aria-labelledby="bestellen-h">
  <div class="wrap">
    <div class="sec__head">
      <p class="eyebrow">Vorbestellen &amp; abholen</p>
      <h2 id="bestellen-h">Morgen frisch, heute bestellt.</h2>
      <p>Sie bestellen online, wir backen und legen bereit. Abgerechnet wird in der Filiale – zu den gewohnten Ladenpreisen.</p>
    </div>
    <ol class="schritte">
      <li><span class="nr">1</span><h3>Bis ${site.orderCutoff} Uhr bestellen</h3><p>Bestellungen für den Folgetag nehmen wir bis ${site.orderCutoff} Uhr am Vortag entgegen.</p></li>
      <li><span class="nr">2</span><h3>Filiale wählen</h3><p>Buchs, Aarau, Hunzenschwil, Muhen oder Densbüren – während der Öffnungszeiten.</p></li>
      <li><span class="nr">3</span><h3>Abholen &amp; bezahlen</h3><p>Sie bezahlen bei der Abholung zu den Ladenpreisen – auch mit Ihrer Jaisli-Kundenkarte.</p></li>
    </ol>
    <p style="margin-top:40px"><a class="btn btn--rot" href="${root}bestellen/">Jetzt vorbestellen</a></p>
  </div>
</section>`;

function filialMini(root) {
  return `<ul class="filial-liste">${filialen.map((f) => `<li class="filial-mini" data-filiale="${f.id}">
    <span class="status" data-status="${f.id}">Öffnungszeiten</span>
    <h3><a href="${root}filialen/#${f.id}">${f.name}</a></h3>
    <p>${f.street}, ${f.zip} ${f.city}</p>
    <p>${hoursText(f).join('<br>')}</p>
  </li>`).join('')}</ul>`;
}

// ================= STARTSEITE =================
{
  const root = './';
  const h = hinweise[0];
  const body = `
<div class="notice" role="region" aria-label="Aktueller Hinweis">
  <div class="wrap"><span class="notice__tag caps">Hinweis</span><p><strong>${h.titel}.</strong> ${h.text} <a href="${root}${h.link.href}">${h.link.label}</a></p></div>
</div>
<section class="hero on-dark" aria-labelledby="hero-h">
  <div class="hero__media" id="hero-media">${pic('1961-brot', { root, alt: 'Drei Laibe 1961 Brot mit eingestäubter Jahreszahl 1961', eager: true, sizes: '(max-width: 760px) 100vw, 70vw' })}</div>
  <div class="wrap hero__inner">
    <p class="eyebrow hero-stagger">Familienbäckerei in dritter Generation</p>
    <h1 id="hero-h" class="hero-stagger">Bäcker mit Herz – <em>seit 1961.</em></h1>
    <p class="hero__lead hero-stagger">Aus Buchs für die Region Aarau: Brot mit langer Teigruhe, eigenem Sauerteig und Frischmilch vom Bauernhof nebenan.</p>
    <div class="hero__ctas hero-stagger">
      <a class="btn btn--rot" href="${root}bestellen/">Vorbestellen</a>
      <a class="btn btn--hell" href="${root}sortiment/">Sortiment entdecken</a>
    </div>
    <p class="hero__note hero-stagger"><span>5 Filialen</span><span>Mo–Sa geöffnet</span><span>Bestellen bis ${site.orderCutoff} Uhr</span></p>
  </div>
</section>

<section class="sec" aria-labelledby="manifest-h">
  <div class="wrap manifest fade-in">
    ${orn}
    <h2 id="manifest-h" class="sr-only">Unser Handwerk</h2>
    <blockquote><p>Feinster Genuss beginnt mit Leidenschaft. Wir verbinden traditionelles Handwerk mit <em>regionalen Zutaten</em> und nachhaltigem Denken.</p></blockquote>
    <cite class="caps" style="font-size:.84rem">Familie Jaisli und das Jaisli-Team</cite>
    <div class="fakten">
      <div><strong>1961</strong><span>gegründet in Buchs AG</span></div>
      <div><strong>bis 48 h</strong><span>Teigruhe</span></div>
      <div><strong>100 %</strong><span>Buchser Frischmilch</span></div>
    </div>
  </div>
</section>

<section class="sec sec--papier" aria-labelledby="sortiment-h">
  <div class="wrap">
    <div class="sec__head">
      <p class="eyebrow">Unser Sortiment</p>
      <h2 id="sortiment-h">Jeden Tag frisch aus der Backstube in Buchs.</h2>
    </div>
    <div class="kapitel">
      ${kategorien.map((k, i) => `<a class="kapitel__item fade-in" href="${root}sortiment/#${k.id}">${pic(k.bild, { root, alt: '', sizes: i === 0 ? '(max-width: 860px) 100vw, 56vw' : '(max-width: 860px) 100vw, 44vw' })}<div class="kapitel__text"><h3>${k.name}</h3><p>${k.intro}</p><span class="caps">${produkte.filter((p) => p.kat === k.id).length} Produkte ansehen</span></div></a>`).join('\n      ')}
    </div>
    <p style="margin-top:36px"><a class="link-pfeil" href="${root}geschaeftskunden/">Apéro, Znüni &amp; Geschäftskunden</a></p>
  </div>
</section>

${bestellCta(root)}

<section class="sec" aria-labelledby="filialen-h">
  <div class="wrap">
    <div class="sec__head">
      <p class="eyebrow">Filialen</p>
      <h2 id="filialen-h">Fünfmal in der Region Aarau.</h2>
      <p>Von Densbüren bis Hunzenschwil – Montag bis Samstag für Sie da.</p>
    </div>
    ${filialMini(root)}
    <p style="margin-top:32px"><a class="btn" href="${root}filialen/">Alle Filialen &amp; Karte</a></p>
  </div>
</section>

<section class="sec sec--papier" aria-labelledby="familie-h">
  <div class="wrap split">
    <figure class="figur fade-in">${pic('team-ueber-uns', { root, dir: '', alt: 'Familie Jaisli und Team hinter der Ladentheke einer Jaisli-Beck-Filiale', sizes: '(max-width: 860px) 100vw, 50vw' })}<figcaption>Im Laden – Foto: Jaisli-Beck AG</figcaption></figure>
    <div class="tafel fade-in">
      <p class="eyebrow">Über uns</p>
      <h2 id="familie-h">Drei Generationen, ein Handwerk.</h2>
      <p>1961 gründeten Hansueli und Erika Jaisli in Buchs eine kleine Familienbäckerei. Heute führt Marc Jaisli den Betrieb in dritter Generation – gemeinsam mit Sandra Meier-Jaisli sowie Heidi und Beat Jaisli.</p>
      <p>Wir verzichten auf künstliche Aromastoffe und Fertigprodukte, lassen unsere Teige lange ruhen und stellen uns mit dem ReBack Brot gegen Foodwaste.</p>
      <p><a class="link-pfeil" href="${root}ueber-uns/">Unsere Geschichte</a></p>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="karte-h">
  <div class="wrap split">
    <div>
      <p class="eyebrow">Kundenkarte</p>
      <h2 id="karte-h">Aufladen und bis zu 10 % Mehrwert erhalten.</h2>
      <p style="color:var(--jb-text-2)">Mit der Jaisli-Kundenkarte bezahlen Sie bargeldlos in allen Filialen. Jede Aufladung belohnen wir mit einem Mehrwert.</p>
      <p><a class="btn" href="${root}kundenkarte/">Kundenkarte bestellen</a></p>
    </div>
    <table class="mehrwert">
      <caption>Mehrwert pro Aufladung</caption>
      <thead><tr><th scope="col">Aufladung</th><th scope="col">Mehrwert</th><th scope="col">Bonus</th></tr></thead>
      <tbody>${kundenkarte.stufen.map((s) => `<tr><th scope="row">Fr. ${s.laden}.–</th><td>Fr. ${s.bonus}</td><td>${s.pct} %</td></tr>`).join('')}</tbody>
    </table>
  </div>
</section>`;
  page({ file: 'index.html', preload: `<link rel="preload" as="image" type="image/avif" imagesrcset="${root}assets/img/produkte/1961-brot-480.avif 480w, ${root}assets/img/produkte/1961-brot-960.avif 960w, ${root}assets/img/produkte/1961-brot-1294.avif 1294w" imagesizes="(max-width: 760px) 100vw, 70vw" fetchpriority="high">\n`, title: '', desc: 'Familienbäckerei Jaisli-Beck in Buchs AG, seit 1961: Brot, Snacks und Konditorei aus eigener Backstube. Fünf Filialen in der Region Aarau. Bis 17:00 Uhr für den Folgetag vorbestellen.', body, root, intro: true, bodyClass: 'home' });
}

// ================= SORTIMENT =================
{
  const root = '../';
  const body = `
<div class="pagehead">
  <div class="wrap">
    <p class="eyebrow">Sortiment</p>
    <h1>Brot, Snacks und Süsses aus eigener Backstube.</h1>
    <p class="lead">Eine Auswahl unserer beliebtesten Produkte. In den Filialen finden Sie täglich noch mehr – fragen Sie unser Verkaufsteam.</p>
  </div>
</div>
<div class="wrap">
  <nav class="katnav" aria-label="Kategorien">${kategorien.map((k) => `<a href="#${k.id}">${k.name}</a>`).join('')}<a href="../geschaeftskunden/">Apéro &amp; Geschäftskunden</a></nav>
  ${kategorien.map((k) => `<section class="kat" id="${k.id}" aria-labelledby="h-${k.id}">
    <div class="kat__head"><h2 id="h-${k.id}">${k.name}</h2><p>${k.intro}</p></div>
    <ul class="prod-grid">
      ${produkte.filter((p) => p.kat === k.id).map((p) => `<li class="prod"><a href="${p.slug}/">
        <div class="prod__bild">${pic(p.bild, { root, alt: '', sizes: '(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 300px' })}</div>
        <h3>${p.name}</h3>
        <p>${ph(p.text[0]).replace(/<[^>]+>/g, '').slice(0, 96).replace(/\s+\S*$/, '')} …</p>
        ${p.teigruhe ? `<span class="tag caps">Teigruhe ${p.teigruhe}</span>` : ''}${p.reback ? ' <span class="tag tag--rot caps">Gegen Foodwaste</span>' : ''}
      </a></li>`).join('\n      ')}
    </ul>
  </section>`).join('\n  ')}
</div>
${bestellCta(root)}`;
  page({ file: 'sortiment/index.html', title: 'Sortiment', desc: 'Brot, Snacks und Süsses aus der Konditorei: das Sortiment von Jaisli-Beck mit langer Teigruhe, eigenem Sauerteig und Buchser Frischmilch.', active: 'sortiment', body, root });

  // Produktseiten
  for (const p of produkte) {
    const r2 = '../../';
    const k = kategorien.find((x) => x.id === p.kat);
    const others = produkte.filter((x) => x.kat === p.kat && x.slug !== p.slug).slice(0, 4);
    const body2 = `
<div class="wrap">
  <nav class="crumbs" aria-label="Brotkrümelnavigation"><ol><li><a href="${r2}">Startseite</a></li><li><a href="${r2}sortiment/">Sortiment</a></li><li><a href="${r2}sortiment/#${k.id}">${k.name}</a></li><li aria-current="page">${p.name}</li></ol></nav>
  <article class="pdetail" style="padding-bottom:clamp(56px,8vw,112px)">
    <figure class="figur pdetail__bild">${pic(p.bild, { root: r2, alt: `${p.name} von Jaisli-Beck`, eager: true, sizes: '(max-width: 860px) 100vw, 55vw' })}${p.bildHinweis ? `<figcaption>${p.bildHinweis}</figcaption>` : ''}</figure>
    <div class="pdetail__info">
      <p class="eyebrow">${k.name}</p>
      <h1>${p.name}</h1>
      ${p.text.map((t) => `<p>${ph(t)}</p>`).join('')}
      <dl class="pdetail__fakten">
        ${p.teigruhe ? `<dt>Teigruhe</dt><dd>${p.teigruhe}</dd>` : ''}
        <dt>Erhältlich</dt><dd>In unseren Filialen, solange Vorrat – sicher mit Vorbestellung.</dd>
        <dt>Preis</dt><dd>Ladenpreis in der Filiale</dd>
      </dl>
      <p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--rot" href="${r2}bestellen/?produkt=${encodeURIComponent(p.name)}">${p.name} vorbestellen</a><a class="btn" href="${r2}filialen/">Filiale finden</a></p>
    </div>
  </article>
</div>
<section class="sec sec--papier" aria-labelledby="mehr-h">
  <div class="wrap">
    <div class="kat__head"><h2 id="mehr-h">Mehr ${k.name === 'Süsses aus der Konditorei' ? 'aus der Konditorei' : k.name}</h2><p><a class="link-pfeil" href="${r2}sortiment/#${k.id}">Alle anzeigen</a></p></div>
    <ul class="prod-grid">${others.map((o) => `<li class="prod"><a href="../${o.slug}/"><div class="prod__bild">${pic(o.bild, { root: r2, alt: '', sizes: '(max-width: 560px) 100vw, 300px' })}</div><h3>${o.name}</h3></a></li>`).join('')}</ul>
  </div>
</section>`;
    const plain = p.text.join(' ').replace(/\[\[.+?\]\]/g, '').trim();
    page({
      file: `sortiment/${p.slug}/index.html`, title: p.name, active: 'sortiment', root: r2, body: body2,
      desc: (plain ? plain.slice(0, 150).replace(/\s+\S*$/, '') + ' …' : `${p.name} von Jaisli-Beck, Familienbäckerei seit 1961.`),
      ogImage: `assets/img/produkte/${p.bild}-${imgMeta[p.bild].widths.includes(960) ? 960 : imgMeta[p.bild].w}.jpg`,
      schema: [{ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: plain || undefined, brand: { '@type': 'Brand', name: 'Jaisli-Beck' }, category: k.name, image: `${site.base}assets/img/produkte/${p.bild}-${imgMeta[p.bild].widths.includes(960) ? 960 : imgMeta[p.bild].w}.jpg` }],
    });
  }
}

// ================= GESCHÄFTSKUNDEN =================
{
  const root = '../';
  const body = `
<div class="pagehead pagehead--papier">
  <div class="wrap split">
    <div>
      <p class="eyebrow">Geschäftskunden &amp; Apéro</p>
      <h1>Für Firmen, Events, Restaurants und Hotels.</h1>
      <p class="lead">Wir beliefern Sie im Grossraum Aarau von Montag bis Samstag ab 06:00 Uhr – nachhaltig und aus der Region.</p>
      <p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--rot" href="#apero">Apéro- &amp; Znüni-Sortiment</a><a class="btn" href="${telHref(site.phone)}">${site.phone}</a></p>
    </div>
    <figure class="figur">${pic('speckzoepfe', { root, alt: 'Speckzopf auf einem Holzbrett', eager: true, sizes: '(max-width: 860px) 100vw, 50vw' })}<figcaption>Speckzopf, rund 40 cm – Klassiker am Apéro</figcaption></figure>
  </div>
</div>
<section class="sec" aria-labelledby="gk-h">
  <div class="wrap split split--top">
    <div class="prose">
      <h2 id="gk-h" style="margin-top:0">Persönlich beraten, flexibel gebacken.</h2>
      <p>Wir kennen die Abläufe in Gastronomie und Hotellerie. Statt Standardprodukten erhalten Sie, was zu Ihrem Betrieb und Anlass passt – unkompliziert beraten und betreut.</p>
      <ul>
        <li>Lieferung Montag bis Samstag ab 06:00 Uhr im Grossraum Aarau</li>
        <li>Brot, Gipfeli und Kleingebäck für Gastronomie und Hotellerie</li>
        <li>Apéro- und Znüni-Platten für Firmen und Anlässe</li>
        <li>Regionale Zutaten, keine Fertigprodukte</li>
      </ul>
    </div>
    <div class="tafel" id="apero">
      <p class="eyebrow">Apéro &amp; Znüni</p>
      <h2 style="font-size:clamp(1.6rem,2.6vw,2.1rem)">Unser Sortiment zum Durchblättern</h2>
      <p>Das aktuelle Apéro- und Znüni-Sortiment als PDF (Stand Februar 2025, ca. 3,8 MB).</p>
      <p><a class="btn" href="https://www.jaisli-beck.ch/wp-content/uploads/2025/02/Apero-und-Znueni-Sortiment-Jaisli-Beck-AG-02-bearb.pdf" rel="noopener">PDF öffnen</a></p>
      <p class="demo-hinweis">Im neuen System liegt das PDF in der Mediathek und kann vom Team selbst ersetzt werden – ohne Blätter-Plugin. ${ph('[[Empfehlung: PDF vor dem Upload komprimieren, Ziel &lt; 1 MB]]')}</p>
      <hr style="border:0;border-top:1px solid var(--jb-linie);margin:24px 0">
      <h3>Offerte anfragen</h3>
      <address style="font-style:normal">${site.name}, ${site.street}, ${site.zip} ${site.city}<br>Telefon <a href="${telHref(site.phone)}">${site.phone}</a> · Fax ${site.fax}<br><a href="mailto:${site.email}?subject=Anfrage%20Gesch%C3%A4ftskunden">${site.email}</a></address>
    </div>
  </div>
</section>`;
  page({ file: 'geschaeftskunden/index.html', title: 'Geschäftskunden & Apéro', desc: 'Jaisli-Beck beliefert Firmen, Events, Restaurants und Hotels im Grossraum Aarau, Montag bis Samstag ab 06:00 Uhr. Apéro- und Znüni-Sortiment als PDF.', active: 'geschaeftskunden', body, root });
}

// ================= FILIALEN =================
{
  const root = '../';
  // Projektion für den schematischen Plan
  const minLng = 8.0, maxLng = 8.165, minLat = 47.315, maxLat = 47.475;
  const W = 640, H = 640, k = W / (maxLng - minLng);
  const pt = (f) => ({ x: (f.lng - minLng) * k, y: (maxLat - f.lat) * k * 1.48 });
  const planH = (maxLat - minLat) * k * 1.48;
  const pins = filialen.map((f) => { const p = pt(f); const above = f.id === 'buchs-keiserpark'; return `<g class="plan__pin" data-pin="${f.id}" tabindex="0" role="button" aria-label="${f.nr} ${f.kurz} – ${f.name}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><circle r="24"/><text>${f.nr}</text><text class="lbl" x="${above ? 0 : 34}" y="${above ? -42 : 0}" style="text-anchor:${above ? 'middle' : 'start'}">${f.kurz}</text></g>`; }).join('');
  const grid = Array.from({ length: 13 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="${planH.toFixed(0)}"/><line x1="0" y1="${i * 80}" x2="${W}" y2="${i * 80}"/>`).join('');
  const prod = pt({ lat: 47.3935, lng: 8.0822 });
  const body = `
<div class="pagehead">
  <div class="wrap">
    <p class="eyebrow">Filialen &amp; Öffnungszeiten</p>
    <h1>Fünfmal in der Region Aarau.</h1>
    <p class="lead">Montag bis Samstag geöffnet. Bestellungen holen Sie in der Filiale Ihrer Wahl ab.</p>
  </div>
</div>
<section class="sec" style="padding-top:48px" aria-label="Filialfinder">
  <div class="wrap">
    <div class="regel" style="margin-bottom:28px"><p><strong>City-Märt Aarau:</strong> seit dem 12. Juni 2026 geschlossen. Sie finden uns zwei Minuten zu Fuss entfernt am <a href="#graben-aarau">Graben 18</a>.</p></div>
    <div class="finder" id="finder" data-view="liste">
      <div class="finder__panel">
        <form class="finder__search" role="search" onsubmit="return false">
          <label for="finder-q">Ort, PLZ oder Filiale</label>
          <div class="finder__row">
            <input type="search" id="finder-q" placeholder="z. B. Aarau oder 5037" autocomplete="off">
            <button class="btn btn--klein" type="button" id="finder-geo">Meinen Standort verwenden</button>
          </div>
          <div class="finder__row">
            <label class="check" style="grid-template-columns:26px auto;align-items:center;font-family:var(--jb-serif);text-transform:none;letter-spacing:0;font-weight:400;font-size:1rem"><input type="checkbox" id="finder-open"> Jetzt geöffnet</label>
            <div class="finder__toggles finder__viewtoggle" role="group" aria-label="Ansicht">
              <button type="button" data-view="liste" aria-pressed="true">Liste</button>
              <button type="button" data-view="karte" aria-pressed="false">Karte</button>
            </div>
          </div>
          <p class="field__hint" id="finder-geo-hint" hidden></p>
        </form>
        <h2 class="sr-only">Liste der Filialen</h2>
        <p class="finder__count" id="finder-count" aria-live="polite">${filialen.length} Filialen</p>
        <ol class="finder__list" id="finder-list">
          ${filialen.map((f) => `<li class="fil" id="${f.id}" data-id="${f.id}" data-search="${esc((f.name + ' ' + f.city + ' ' + f.zip + ' ' + f.street + ' ' + f.kurz).toLowerCase())}" data-lat="${f.lat}" data-lng="${f.lng}">
            <span class="fil__nr" aria-hidden="true">${f.nr}</span>
            <div>
              <span class="status" data-status="${f.id}">Öffnungszeiten</span>
              <h3>${f.name}</h3>
              <address>${f.street}<br>${f.zip} ${f.city}</address>
              <span class="fil__dist" data-dist></span>
              <dl class="fil__zeiten"><dt>Mo–Fr</dt><dd>${f.hours.mofr[0]}–${f.hours.mofr[1]} Uhr</dd><dt>Sa</dt><dd>${f.hours.sa[0]}–${f.hours.sa[1]} Uhr</dd><dt>So</dt><dd>geschlossen</dd></dl>
              <p style="margin:0 0 .8em">Telefon <a href="${telHref(f.phone)}">${f.phone}</a>${f.fax ? ` · Fax ${f.fax}` : ''}</p>
              <div class="fil__actions">
                <a class="btn btn--rot btn--klein" href="../bestellen/?filiale=${f.id}">Hier abholen</a>
                <a class="btn btn--klein" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`Jaisli-Beck ${f.street} ${f.zip} ${f.city}`)}" rel="noopener">Route<span class="sr-only"> zu ${f.name} (Google Maps, neues Fenster)</span></a>
              </div>
            </div>
          </li>`).join('\n          ')}
        </ol>
      </div>
      <div class="finder__map">
        <div class="plan" id="plan">
          <svg viewBox="-40 -30 ${W + 80} ${(planH + 60).toFixed(0)}" role="group" aria-label="Schematische Übersicht der Filialen">
            <g stroke="rgba(19,21,21,.08)" stroke-width="1">${grid}</g>
            <g aria-hidden="true" transform="translate(${W - 20} 0)"><path d="M0,-18 L7,4 L0,0 L-7,4 Z" fill="#131515"/><text y="22" style="font-family:var(--jb-caps);font-size:13px;font-weight:600;text-anchor:middle;fill:#131515">N</text></g>
            ${pins}
          </svg>
          <p class="plan__note">Schematische Übersicht, nicht massstabsgetreu.</p>
        </div>
        <div class="mapconsent" id="mapconsent">
          <p>Für eine interaktive Karte laden wir Google Maps. Dabei werden Daten an Google (USA) übermittelt. <a href="../datenschutz/#karten">Mehr erfahren</a></p>
          <button class="btn btn--klein" type="button" id="map-load">Google Maps laden</button>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="sec sec--papier" aria-labelledby="buero-h">
  <div class="wrap split">
    <div><p class="eyebrow">Produktion &amp; Büro</p><h2 id="buero-h">Backstube Buchs</h2></div>
    <address style="font-style:normal;font-size:1.15rem">${site.name}<br>${site.street}, ${site.zip} ${site.city}<br>Telefon <a href="${telHref(site.phone)}">${site.phone}</a> · Fax ${site.fax}<br><a href="mailto:${site.email}">${site.email}</a></address>
  </div>
</section>`;
  page({ file: 'filialen/index.html', title: 'Filialen & Öffnungszeiten', desc: 'Jaisli-Beck Filialen in Buchs (Keiserpark), Aarau (Graben), Hunzenschwil, Muhen und Densbüren: Adressen, Telefon und Öffnungszeiten.', active: 'filialen', body, root });
}

// ================= BESTELLEN =================
{
  const root = '../';
  const body = `
<div class="pagehead pagehead--papier">
  <div class="wrap">
    <p class="eyebrow">Vorbestellen &amp; reservieren</p>
    <h1>Heute bestellen, morgen abholen.</h1>
    <p class="lead">Bestellen Sie Brot, Zopf, Snacks oder Gebäck für die Abholung in einer unserer Filialen. Bezahlt wird bei der Abholung zu den Ladenpreisen.</p>
  </div>
</div>
<section class="sec" style="padding-top:56px">
  <div class="wrap split split--top split--form">
    <div>
      <div class="regel" style="margin-bottom:28px">
        <p><strong>Bestellschluss: ${site.orderCutoff} Uhr am Vortag.</strong> <span id="next-pickup">Bestellungen für den Folgetag nehmen wir bis ${site.orderCutoff} Uhr am Vortag entgegen.</span></p>
      </div>
      <form class="form" id="bestellform" novalidate data-form="bestellung" action="#" method="post">
        <div class="form__status" role="alert" tabindex="-1"></div>
        <fieldset class="field"><legend>Anrede <span class="opt">(optional)</span></legend>
          <div class="radios"><label><input type="radio" name="anrede" value="Frau"> Frau</label><label><input type="radio" name="anrede" value="Herr"> Herr</label></div>
        </fieldset>
        <div class="form__row">
          <div class="field"><label for="b-vorname">Vorname <span class="req" aria-hidden="true">*</span></label><input type="text" id="b-vorname" name="vorname" autocomplete="given-name" required maxlength="50"><p class="field__error" id="b-vorname-e">Bitte geben Sie Ihren Vornamen ein.</p></div>
          <div class="field"><label for="b-nachname">Nachname <span class="req" aria-hidden="true">*</span></label><input type="text" id="b-nachname" name="nachname" autocomplete="family-name" required maxlength="50"><p class="field__error" id="b-nachname-e">Bitte geben Sie Ihren Nachnamen ein.</p></div>
        </div>
        <div class="form__row">
          <div class="field"><label for="b-email">E-Mail <span class="req" aria-hidden="true">*</span></label><input type="email" id="b-email" name="email" autocomplete="email" required><p class="field__error" id="b-email-e">Bitte geben Sie eine gültige E-Mail-Adresse ein.</p></div>
          <div class="field"><label for="b-tel">Telefon <span class="req" aria-hidden="true">*</span></label><input type="tel" id="b-tel" name="telefon" autocomplete="tel" required inputmode="tel" placeholder="079 123 45 67" pattern="[0-9+ ()]{9,20}"><p class="field__error" id="b-tel-e">Bitte geben Sie eine Telefonnummer ein, unter der wir Sie erreichen.</p></div>
        </div>
        <div class="field"><label for="b-filiale">Abholort <span class="req" aria-hidden="true">*</span></label>
          <select id="b-filiale" name="filiale" required><option value="">Bitte Filiale wählen …</option>${filialen.filter((f) => f.order).map((f) => `<option value="${f.id}">${f.name} – ${f.street}, ${f.city}</option>`).join('')}</select>
          <p class="field__error" id="b-filiale-e">Bitte wählen Sie eine Filiale.</p></div>
        <div class="form__row">
          <div class="field"><label for="b-datum">Abholdatum <span class="req" aria-hidden="true">*</span></label><input type="date" id="b-datum" name="datum" required aria-describedby="b-datum-h"><p class="field__hint" id="b-datum-h">Montag bis Samstag. Sonntags sind unsere Filialen geschlossen.</p><p class="field__error" id="b-datum-e">Bitte wählen Sie ein gültiges Abholdatum.</p></div>
          <div class="field"><label for="b-zeit">Ungefähre Abholzeit <span class="req" aria-hidden="true">*</span></label><select id="b-zeit" name="zeit" required disabled><option value="">Zuerst Filiale und Datum wählen</option></select><p class="field__error" id="b-zeit-e">Bitte wählen Sie eine Abholzeit innerhalb der Öffnungszeiten.</p></div>
        </div>
        <div class="field"><label for="b-text">Ihre Bestellung <span class="req" aria-hidden="true">*</span></label><textarea id="b-text" name="bestellung" required maxlength="500" aria-describedby="b-text-h" placeholder="z. B. 2 × Frischmilchbutterzopf, 1 × Jaisli-Sauer, 6 × Nussgipfel"></textarea><p class="field__hint" id="b-text-h"><span id="b-text-count">0</span> von 500 Zeichen. Für grössere Mengen und Apéros rufen Sie uns bitte an: <a href="${telHref(site.phone)}">${site.phone}</a>.</p><p class="field__error" id="b-text-e">Bitte notieren Sie Ihre Bestellung.</p></div>
        <div class="field"><label class="check"><input type="checkbox" name="verbindlich" required> <span>Ich bestelle verbindlich. Die Produkte werden zu den geltenden Ladenpreisen verrechnet und in der gewählten Filiale während der Öffnungszeiten abgeholt. Nicht abgeholte Bestellungen können verrechnet werden; Änderungen und Stornierungen nur nach Absprache. <span class="req" aria-hidden="true">*</span></span></label><p class="field__error">Bitte bestätigen Sie die verbindliche Bestellung.</p></div>
        <div class="field"><label class="check"><input type="checkbox" name="datenschutz" required> <span>Ich habe die <a href="../datenschutz/">Datenschutzerklärung</a> gelesen. Meine Angaben werden zur Bearbeitung und Abwicklung der Bestellung verwendet. <span class="req" aria-hidden="true">*</span></span></label><p class="field__error">Bitte bestätigen Sie die Datenschutzerklärung.</p></div>
        <div class="hp" aria-hidden="true"><label>Firma (bitte leer lassen)<input type="text" name="firma_hp" tabindex="-1" autocomplete="off"></label></div>
        <p><button class="btn btn--rot" type="submit">Bestellung senden</button></p>
        <p class="demo-hinweis">Demo: Das Formular prüft Ihre Eingaben, sendet aber nichts. Im Livebetrieb geht die Bestellung per E-Mail an ${site.email}.</p>
      </form>
      <div class="danke" id="bestellform-danke" tabindex="-1" role="status">
        <p class="eyebrow">Vielen Dank</p>
        <h2>Ihre Bestellung ist bei uns.</h2>
        <p>Sie erhalten eine Bestätigung per E-Mail. Bei Fragen melden wir uns telefonisch.</p>
        <dl class="zusammenfassung" data-summary></dl>
        <p class="demo-hinweis">Demo: Es wurde nichts versendet.</p>
      </div>
    </div>
    <aside class="tafel" aria-labelledby="gut-h">
      <h2 id="gut-h" style="font-size:1.6rem">Gut zu wissen</h2>
      <ul class="prose" style="padding-left:1.1em;margin:0">
        <li>Bestellungen für den Folgetag bis ${site.orderCutoff} Uhr am Vortag.</li>
        <li>Bezahlung bei der Abholung, auch mit der <a href="../kundenkarte/">Jaisli-Kundenkarte</a>.</li>
        <li>Apéro und grössere Mengen: <a href="../geschaeftskunden/">Geschäftskunden</a> oder Telefon ${site.phone}.</li>
        <li>Sonntags geschlossen.</li>
      </ul>
      <hr style="border:0;border-top:1px solid var(--jb-linie);margin:22px 0">
      <h3 style="font-size:1.2rem">Öffnungszeiten</h3>
      <dl class="fil__zeiten">${filialen.map((f) => `<dt style="grid-column:1/-1;margin-top:8px">${f.name}</dt><dd style="grid-column:1/-1">${hoursText(f).join(' · ')}</dd>`).join('')}</dl>
    </aside>
  </div>
</section>`;
  page({ file: 'bestellen/index.html', title: 'Vorbestellen & abholen', desc: 'Bei Jaisli-Beck online vorbestellen und in der Filiale abholen. Bestellungen für den Folgetag bis 17:00 Uhr am Vortag, Bezahlung zu Ladenpreisen.', active: 'bestellen', body, root });
}

// ================= KUNDENKARTE =================
{
  const root = '../';
  const body = `
<div class="pagehead pagehead--papier">
  <div class="wrap split">
    <div>
      <p class="eyebrow">Kundenkarte &amp; Memberclub</p>
      <h1>Bargeldlos bezahlen, bei jeder Aufladung profitieren.</h1>
      <p class="lead">Mit der Kundenkarte bezahlen Sie einfach, schnell, bargeldlos und sicher. Aufladen können Sie sie in jeder Jaisli-Beck-Filiale.</p>
    </div>
    <div class="karte" aria-hidden="true"><span class="karte__logo"><img src="${root}assets/logo/jaisli-beck-logo-600.png" width="180" height="44" alt=""></span><span class="karte__claim">Kundenkarte</span></div>
  </div>
</div>
<section class="sec">
  <div class="wrap split split--top">
    <div>
      <h2>Ihr Mehrwert</h2>
      <p style="color:var(--jb-text-2)">Jede Aufladung Ihres Guthabens belohnen wir mit einem Mehrwert.</p>
      <table class="mehrwert">
        <caption>Mehrwert pro Aufladung</caption>
        <thead><tr><th scope="col">Aufladung</th><th scope="col">Sie erhalten</th><th scope="col">Bonus</th></tr></thead>
        <tbody>${kundenkarte.stufen.map((s) => `<tr><th scope="row">Fr. ${s.laden}.–</th><td>Fr. ${s.bonus}</td><td>${s.pct} %</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="tafel">
      <p class="eyebrow">Jaisli-Memberclub</p>
      <h2 style="font-size:clamp(1.6rem,2.6vw,2.1rem)">Bonuspunkte sammeln</h2>
      <p>Zeigen Sie beim Einkauf Ihre Kundenkarte: Pro eingekauftem Franken (ohne Getränke und Zigaretten) erhalten Sie 5 Bonuspunkte. 100 Bonuspunkte entsprechen Fr. 1.– (5 %).</p>
      <p>Auf Wunsch erhalten Sie 4- bis 6-mal pro Jahr Sonderangebote und saisonale Informationen per E-Mail.</p>
    </div>
  </div>
</section>
<section class="sec sec--papier" aria-labelledby="kk-form-h">
  <div class="wrap wrap--narrow">
    <p class="eyebrow">So funktioniert’s</p>
    <h2 id="kk-form-h">Kundenkarte bestellen</h2>
    <p>Füllen Sie den Talon aus: Ihre persönliche Kundenkarte erhalten Sie innert 10 Tagen per Post. Als Willkommensgeschenk schreiben wir Ihnen ein Startguthaben von Fr. ${kundenkarte.start} gut. Versand nur innerhalb der Schweiz.</p>
    <form class="form" id="kartenform" novalidate data-form="kundenkarte" action="#" method="post" style="margin-top:32px">
      <div class="form__status" role="alert" tabindex="-1"></div>
      <fieldset class="field"><legend>Anrede <span class="req" aria-hidden="true">*</span></legend>
        <div class="radios"><label><input type="radio" name="anrede" value="Frau" required> Frau</label><label><input type="radio" name="anrede" value="Herr"> Herr</label></div>
        <p class="field__error">Bitte wählen Sie eine Anrede.</p>
      </fieldset>
      <div class="form__row">
        <div class="field"><label for="k-vorname">Vorname <span class="req" aria-hidden="true">*</span></label><input type="text" id="k-vorname" name="vorname" autocomplete="given-name" required maxlength="50"><p class="field__error">Bitte geben Sie Ihren Vornamen ein.</p></div>
        <div class="field"><label for="k-nachname">Nachname <span class="req" aria-hidden="true">*</span></label><input type="text" id="k-nachname" name="nachname" autocomplete="family-name" required maxlength="50"><p class="field__error">Bitte geben Sie Ihren Nachnamen ein.</p></div>
      </div>
      <div class="field"><label for="k-strasse">Strasse und Nr. <span class="req" aria-hidden="true">*</span></label><input type="text" id="k-strasse" name="strasse" autocomplete="street-address" required><p class="field__error">Bitte geben Sie Ihre Strasse ein.</p></div>
      <div class="form__row form__row--3">
        <div class="field"><label for="k-plz">PLZ <span class="req" aria-hidden="true">*</span></label><input type="text" id="k-plz" name="plz" autocomplete="postal-code" inputmode="numeric" required pattern="[1-9][0-9]{3}" maxlength="4"><p class="field__error">Vierstellige Schweizer PLZ.</p></div>
        <div class="field" style="grid-column:span 2"><label for="k-ort">Ort <span class="req" aria-hidden="true">*</span></label><input type="text" id="k-ort" name="ort" autocomplete="address-level2" required><p class="field__error">Bitte geben Sie Ihren Ort ein.</p></div>
      </div>
      <div class="form__row">
        <div class="field"><label for="k-tel">Telefon <span class="req" aria-hidden="true">*</span></label><input type="tel" id="k-tel" name="telefon" autocomplete="tel" required pattern="[0-9+ ()]{9,20}"><p class="field__error">Bitte geben Sie eine Telefonnummer ein.</p></div>
        <div class="field"><label for="k-email">E-Mail <span class="req" aria-hidden="true">*</span></label><input type="email" id="k-email" name="email" autocomplete="email" required><p class="field__error">Bitte geben Sie eine gültige E-Mail-Adresse ein.</p></div>
      </div>
      <div class="field"><label class="check"><input type="checkbox" name="memberclub"> <span>Ja, ich möchte im Jaisli-Memberclub 4- bis 6-mal pro Jahr Angebote und saisonale Informationen per E-Mail erhalten. Abmeldung jederzeit möglich. <span class="opt">(optional)</span></span></label></div>
      <div class="field"><label class="check"><input type="checkbox" name="datenschutz" required> <span>Ich habe die <a href="../datenschutz/">Datenschutzerklärung</a> gelesen. Meine Daten werden vertraulich behandelt und nicht an Dritte weitergegeben. <span class="req" aria-hidden="true">*</span></span></label><p class="field__error">Bitte bestätigen Sie die Datenschutzerklärung.</p></div>
      <div class="hp" aria-hidden="true"><label>Firma (bitte leer lassen)<input type="text" name="firma_hp" tabindex="-1" autocomplete="off"></label></div>
      <p><button class="btn btn--rot" type="submit">Kundenkarte bestellen</button></p>
      <p class="demo-hinweis">Demo: Es wird nichts versendet.</p>
    </form>
    <div class="danke" id="kartenform-danke" tabindex="-1" role="status"><p class="eyebrow">Vielen Dank</p><h2>Willkommen im Jaisli-Memberclub.</h2><p>Ihre Kundenkarte ist unterwegs und kommt innert 10 Tagen per Post. Familie Jaisli und Team freuen sich auf Ihren Besuch.</p><p class="demo-hinweis">Demo: Es wurde nichts versendet.</p></div>
  </div>
</section>`;
  page({ file: 'kundenkarte/index.html', title: 'Kundenkarte & Memberclub', desc: 'Mit der Jaisli-Kundenkarte bargeldlos bezahlen und bei jeder Aufladung bis 10 % Mehrwert erhalten. Jetzt bestellen – inklusive Fr. 5.– Startguthaben.', active: 'kundenkarte', body, root });
}

// ================= ÜBER UNS =================
{
  const root = '../';
  const body = `
<div class="pagehead">
  <div class="wrap">
    <p class="eyebrow">Über uns</p>
    <h1>Drei Generationen Leidenschaft für gutes Handwerk.</h1>
    <p class="lead">Jaisli-Beck ist ein traditionsreicher Familienbetrieb mit Wurzeln in Buchs AG – und bis heute ein Ort, an dem von Hand gebacken wird.</p>
  </div>
</div>
<figure class="figur" style="margin:0">${pic('team-ueber-uns', { root, dir: '', alt: 'Familie Jaisli und Team in einer Jaisli-Beck-Filiale', eager: true, sizes: '100vw' })}<figcaption class="wrap">Im Laden – Foto: Jaisli-Beck AG</figcaption></figure>
<section class="sec" aria-labelledby="chronik-h">
  <div class="wrap">
    <h2 id="chronik-h" class="sr-only">Unsere Geschichte</h2>
    <ol class="chronik">
      <li><span class="jahr">1961</span><div><h3>Eine kleine Familienbäckerei in Buchs</h3><p>Am 1. März 1961 gründen Hansueli und Erika Jaisli in Buchs AG ihre Bäckerei.</p></div></li>
      <li><span class="jahr">Heute</span><div><h3>Die dritte Generation</h3><p>Marc Jaisli führt das Familienunternehmen gemeinsam mit Sandra Meier-Jaisli sowie den Senior-Unternehmern Heidi und Beat Jaisli. So verbinden wir langjährige Erfahrung mit neuen Perspektiven – und bleiben unseren Werten treu.</p></div></li>
      <li><span class="jahr">5</span><div><h3>Filialen in der Grossregion Aarau</h3><p>Persönliche Beratung, herzlicher Service und echte Kundennähe stehen seit jeher im Mittelpunkt. Beste Qualität entsteht dort, wo handwerkliches Können, Leidenschaft und Menschlichkeit zusammenkommen.</p></div></li>
    </ol>
  </div>
</section>
<section class="sec sec--papier" aria-labelledby="phil-h">
  <div class="wrap split split--top">
    <div class="tafel">
      ${orn}
      <h2 id="phil-h" style="text-align:center">Unsere Philosophie</h2>
      <p>Wir möchten Ihnen höchste Qualität bieten. Darum ist bei uns alles von Herzen handgemacht: keine künstlichen Aromastoffe, keine Fertigprodukte.</p>
      <p>Wir lassen unsere Teige lange ruhen und geben ihnen Zeit, sich richtig zu entfalten – für feinsten Genuss. Rohstoffe kaufen wir wenn immer möglich bei Schweizer und lokalen Lieferanten. Die Frischmilch zum Beispiel stammt von einem Bauernbetrieb in Buchs.</p>
    </div>
    <div class="prose">
      <p class="eyebrow" id="reback">Nachhaltigkeit</p>
      <h2 style="margin-top:0">Jaisli ReBACK® – gegen Foodwaste</h2>
      <p>Wir stellen uns gegen Foodwaste. Für das ReBack Brot führen wir unsere Leader-Produkte – Jaisli-Sauer, Frischmilch-, Halbweiss- und Ruchbrot – zurück in den Herstellungsprozess. Nachhaltiges Handeln mit regionalen Produkten ist für unseren Familienbetrieb zentral.</p>
      <p><a class="link-pfeil" href="../sortiment/reback-brot/">Zum ReBack Brot</a></p>
      <h2>Soziales Engagement</h2>
      <p>Wir unterstützen die Tafelorganisation «Tischlein deck dich», die Lebensmittel an armutsbetroffene Menschen verteilt, und fördern regelmässig lokale Vereine und Institutionen.</p>
      <p>Als Arbeitgeber setzen wir auf eine faire, nachhaltige und moderne Personalpolitik – denn nur zusammen sind wir stark.</p>
      <p><a class="link-pfeil" href="../kontakt/#stellen">Offene Stellen</a></p>
    </div>
  </div>
</section>
<section class="sec" aria-labelledby="wichtig-h">
  <div class="wrap manifest">
    ${orn}
    <h2 id="wichtig-h" class="sr-only">Das Wichtigste</h2>
    <blockquote><p>Das Wichtigste sind Sie. Schauen Sie bald wieder vorbei – <em>wir sehen uns im Jaisli-Beck!</em></p></blockquote>
    <cite class="caps" style="font-size:.84rem">Ihre Familie Jaisli und das Jaisli-Team</cite>
  </div>
</section>`;
  page({ file: 'ueber-uns/index.html', title: 'Über uns', desc: 'Jaisli-Beck: Familienbäckerei in dritter Generation seit 1961 in Buchs AG. Handwerk ohne Fertigprodukte, regionale Zutaten, ReBack Brot gegen Foodwaste.', active: 'ueber-uns', body, root });
}

// ================= KONTAKT =================
{
  const root = '../';
  const body = `
<div class="pagehead">
  <div class="wrap">
    <p class="eyebrow">Kontakt</p>
    <h1>Ihre Meinung ist uns wichtig.</h1>
    <p class="lead">Lob, Anregungen oder Fragen – schreiben Sie uns oder rufen Sie an. Für Bestellungen nutzen Sie bitte das <a href="../bestellen/">Bestellformular</a>.</p>
  </div>
</div>
<section class="sec" style="padding-top:56px">
  <div class="wrap split split--top split--form">
    <div>
      <form class="form" id="kontaktform" novalidate data-form="kontakt" action="#" method="post">
        <div class="form__status" role="alert" tabindex="-1"></div>
        <fieldset class="field"><legend>Anrede <span class="opt">(optional)</span></legend><div class="radios"><label><input type="radio" name="anrede" value="Frau"> Frau</label><label><input type="radio" name="anrede" value="Herr"> Herr</label></div></fieldset>
        <div class="form__row">
          <div class="field"><label for="c-vorname">Vorname <span class="req" aria-hidden="true">*</span></label><input type="text" id="c-vorname" name="vorname" autocomplete="given-name" required><p class="field__error">Bitte geben Sie Ihren Vornamen ein.</p></div>
          <div class="field"><label for="c-nachname">Nachname <span class="req" aria-hidden="true">*</span></label><input type="text" id="c-nachname" name="nachname" autocomplete="family-name" required><p class="field__error">Bitte geben Sie Ihren Nachnamen ein.</p></div>
        </div>
        <div class="form__row">
          <div class="field"><label for="c-email">E-Mail <span class="req" aria-hidden="true">*</span></label><input type="email" id="c-email" name="email" autocomplete="email" required><p class="field__error">Bitte geben Sie eine gültige E-Mail-Adresse ein.</p></div>
          <div class="field"><label for="c-tel">Telefon <span class="opt">(optional)</span></label><input type="tel" id="c-tel" name="telefon" autocomplete="tel"></div>
        </div>
        <div class="field"><label for="c-text">Mitteilung <span class="req" aria-hidden="true">*</span></label><textarea id="c-text" name="mitteilung" required maxlength="2000"></textarea><p class="field__error">Bitte schreiben Sie uns eine Mitteilung.</p></div>
        <div class="field"><label class="check"><input type="checkbox" name="datenschutz" required> <span>Ich habe die <a href="../datenschutz/">Datenschutzerklärung</a> gelesen. <span class="req" aria-hidden="true">*</span></span></label><p class="field__error">Bitte bestätigen Sie die Datenschutzerklärung.</p></div>
        <div class="hp" aria-hidden="true"><label>Firma (bitte leer lassen)<input type="text" name="firma_hp" tabindex="-1" autocomplete="off"></label></div>
        <p><button class="btn btn--rot" type="submit">Nachricht senden</button></p>
        <p class="demo-hinweis">Demo: Es wird nichts versendet.</p>
      </form>
      <div class="danke" id="kontaktform-danke" tabindex="-1" role="status"><p class="eyebrow">Vielen Dank</p><h2>Ihre Nachricht ist angekommen.</h2><p>Wir melden uns so rasch wie möglich bei Ihnen.</p><p class="demo-hinweis">Demo: Es wurde nichts versendet.</p></div>
    </div>
    <aside>
      <div class="tafel">
        <h2 style="font-size:1.6rem">Produktion &amp; Büro</h2>
        <address style="font-style:normal">${site.name}<br>${site.street}<br>${site.zip} ${site.city}</address>
        <p style="margin-top:1em">Telefon <a href="${telHref(site.phone)}">${site.phone}</a><br>Fax ${site.fax}<br><a href="mailto:${site.email}">${site.email}</a></p>
        <p><a class="link-pfeil" href="../filialen/">Filialen &amp; Öffnungszeiten</a></p>
      </div>
      <div style="margin-top:56px" id="stellen">
        <p class="eyebrow">Offene Stellen</p>
        <h2 style="font-size:clamp(1.6rem,2.6vw,2.1rem)">Arbeiten beim Jaisli-Beck</h2>
        <p>Offene Stellen veröffentlichen wir jeweils auf <a href="${site.social.facebook}" rel="noopener">Facebook</a> und <a href="${site.social.instagram}" rel="noopener">Instagram</a>. Spontanbewerbungen senden Sie gerne an ${site.jobsContact.name}: <a href="mailto:${site.jobsContact.email}">${site.jobsContact.email}</a>.</p>
      </div>
    </aside>
  </div>
</section>`;
  page({ file: 'kontakt/index.html', title: 'Kontakt & offene Stellen', desc: 'Kontakt zu Jaisli-Beck AG, Oberdorfstrasse 9, 5033 Buchs: Telefon 062 836 10 31, mail@jaisli-beck.ch. Offene Stellen und Spontanbewerbung.', active: 'kontakt', body, root });
}

// ================= IMPRESSUM =================
{
  const root = '../';
  const body = `
<div class="pagehead"><div class="wrap"><p class="eyebrow">Rechtliches</p><h1>Impressum</h1></div></div>
<section class="sec" style="padding-top:48px"><div class="wrap prose">
  <h2 style="margin-top:0">Betreiberin der Website</h2>
  <p>${site.name}<br>${site.street}<br>${site.zip} ${site.city}<br>Schweiz</p>
  <p>Telefon ${site.phone}<br>Fax ${site.fax}<br>E-Mail <a href="mailto:${site.email}">${site.email}</a></p>
  <h2>Vertretungsberechtigte Personen</h2>
  <p>${ph('[[VERTRETUNGSBERECHTIGTE PERSONEN gemäss Handelsregister – durch Jaisli-Beck AG zu bestätigen]]')}</p>
  <h2>Handelsregister und Mehrwertsteuer</h2>
  <p>Unternehmens-Identifikationsnummer (UID): ${ph('[[UID / MWST]]')}<br>Handelsregister: ${ph('[[Handelsregisteramt des Kantons Aargau – Eintrag prüfen]]')}</p>
  <h2>Konzept, Gestaltung und Umsetzung</h2>
  <p>endrIT Solutions, Endrit Sermaxhaj</p>
  <h2>Fotos</h2>
  <p>Jaisli-Beck AG. ${ph('[[Fotografen-Nennung, falls gewünscht]]')}</p>
  <h2>Haftung</h2>
  <p>Wir prüfen die Inhalte dieser Website sorgfältig. Für die Richtigkeit, Vollständigkeit und Aktualität übernehmen wir jedoch keine Gewähr. Für Inhalte verlinkter Websites sind ausschliesslich deren Betreiber verantwortlich.</p>
  <p class="demo-hinweis">Entwurf für die Demo – vor dem Livegang durch Jaisli-Beck AG zu prüfen.</p>
</div></section>`;
  page({ file: 'impressum/index.html', title: 'Impressum', desc: 'Impressum der Jaisli-Beck AG, Oberdorfstrasse 9, 5033 Buchs.', body, root });
}

// ================= DATENSCHUTZ =================
{
  const root = '../';
  const body = `
<div class="pagehead"><div class="wrap"><p class="eyebrow">Rechtliches</p><h1>Datenschutzerklärung</h1><p class="lead">Wie wir mit Ihren Personendaten umgehen – nach dem Schweizer Datenschutzgesetz (DSG).</p></div></div>
<section class="sec" style="padding-top:48px"><div class="wrap prose">
  <p class="demo-hinweis">Stand: ${ph('[[DATUM DES LIVEGANGS]]')}. Entwurf von endrIT Solutions – vor dem Livegang durch Jaisli-Beck AG bzw. eine Fachperson zu prüfen.</p>
  <h2>1. Verantwortliche Stelle</h2>
  <p>${site.name}, ${site.street}, ${site.zip} ${site.city}, Schweiz. E-Mail <a href="mailto:${site.email}">${site.email}</a>, Telefon ${site.phone}.</p>
  <p>Ansprechperson für Datenschutzfragen: ${ph('[[DATENSCHUTZKONTAKT – Name und E-Mail]]')}</p>
  <h2>2. Welche Daten wir bearbeiten</h2>
  <h3>Besuch der Website</h3>
  <p>Beim Aufruf der Website speichert unser Hosting-Anbieter technisch notwendige Angaben in Protokolldateien (z. B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser). Diese Daten dienen der Sicherheit und dem stabilen Betrieb und werden nach ${ph('[[AUFBEWAHRUNGSDAUER DER SERVER-LOGS beim Hosting-Anbieter]]')} gelöscht. Hosting: ${ph('[[HOSTING-ANBIETER, z. B. iWay AG, Zürich]]')}.</p>
  <p>Wir setzen keine Analyse- oder Werbe-Cookies ein und verwenden keine Tracking-Dienste. Schriften und Bilder liegen auf unserem eigenen Server.</p>
  <h3>Bestellformular</h3>
  <p>Für Vorbestellungen bearbeiten wir Name, E-Mail, Telefon, Abholort, Abholdatum und -zeit sowie den Inhalt Ihrer Bestellung. Die Angaben werden per E-Mail an uns übermittelt und ausschliesslich zur Abwicklung Ihrer Bestellung verwendet. ${ph('[[AUFBEWAHRUNGSDAUER der Bestell-E-Mails]]')}</p>
  <h3>Kundenkarte und Jaisli-Memberclub</h3>
  <p>Für den Versand der Kundenkarte bearbeiten wir Anrede, Name, Adresse, Telefon und E-Mail. Für den Memberclub erfassen wir Ihre Einkäufe mit der Karte, um Bonuspunkte gutzuschreiben. E-Mails mit Angeboten senden wir nur, wenn Sie dies ausdrücklich wünschen; Sie können sich jederzeit abmelden. ${ph('[[KASSEN- bzw. KUNDENKARTEN-SYSTEM und dessen Anbieter]]')}</p>
  <h3>Kontaktformular und E-Mail</h3>
  <p>Wenn Sie uns schreiben, bearbeiten wir Ihre Angaben, um Ihre Anfrage zu beantworten.</p>
  <h3 id="karten">Karten (Google Maps)</h3>
  <p>Auf der Seite «Filialen» zeigen wir standardmässig eine eigene, schematische Übersicht ohne Drittanbieter. Erst wenn Sie auf «Google Maps laden» klicken, wird eine Karte von Google Ireland Ltd. bzw. Google LLC (USA) geladen. Dabei werden insbesondere Ihre IP-Adresse und Angaben zum Browser an Google übermittelt, auch in die USA. Links «Route» öffnen Google Maps in einem neuen Fenster.</p>
  <h3>Links zu sozialen Netzwerken</h3>
  <p>Facebook, Instagram und YouTube sind nur verlinkt, nicht eingebettet. Erst wenn Sie einen Link anklicken, gelangen Sie auf die Plattform des jeweiligen Anbieters.</p>
  <h2>3. Weitergabe an Dritte</h2>
  <p>Wir geben Ihre Daten nicht zu Werbezwecken weiter. Dienstleister, die uns beim Betrieb der Website und beim E-Mail-Versand unterstützen (Hosting, E-Mail), bearbeiten Daten in unserem Auftrag.</p>
  <h2>4. Ihre Rechte</h2>
  <p>Sie können Auskunft über Ihre Daten verlangen sowie deren Berichtigung oder Löschung beantragen und einer Bearbeitung widersprechen. Wenden Sie sich dazu an ${site.email}. Sie haben zudem das Recht, sich an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) zu wenden.</p>
  <h2>5. Datensicherheit</h2>
  <p>Die Website ist verschlüsselt (HTTPS). Wir treffen angemessene technische und organisatorische Massnahmen zum Schutz Ihrer Daten.</p>
</div></section>`;
  page({ file: 'datenschutz/index.html', title: 'Datenschutzerklärung', desc: 'Datenschutzerklärung der Jaisli-Beck AG nach Schweizer Datenschutzgesetz (DSG).', body, root });
}

// ================= 404 =================
{
  const root = '/jaisli-beck-redesign-demo/';
  const body = `<section class="sec"><div class="wrap manifest">${orn}<h1>Diese Seite ist leider ausverkauft.</h1><p style="color:var(--jb-text-2)">Die Adresse gibt es nicht (mehr). Vielleicht finden Sie hier, was Sie suchen:</p><p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn--rot" href="${root}">Zur Startseite</a><a class="btn" href="${root}sortiment/">Sortiment</a><a class="btn" href="${root}filialen/">Filialen</a></p></div></section>`;
  page({ file: '404.html', title: 'Seite nicht gefunden', desc: 'Seite nicht gefunden.', body, root });
}

// ---------- Weiterleitungen alter URLs (Demo: Meta-Refresh; WordPress: 301 via .htaccess) ----------
const redirects = {
  'bestellungen/': 'bestellen/', 'sortiment-produkte/': 'sortiment/', 'kontaktformular/': 'kontakt/', 'shop/': 'sortiment/',
};
for (const p of produkte) for (const a of [p.slug, ...(p.alt || [])]) redirects[`produkt/${a}/`] = `sortiment/${p.slug}/`;
for (const [from, to] of Object.entries(redirects)) {
  const depth = from.split('/').filter(Boolean).length; const r = '../'.repeat(depth);
  const dest = path.join(OUT, from, 'index.html'); fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, `<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><title>Weiterleitung</title><meta name="robots" content="noindex"><link rel="canonical" href="${site.base}${to}"><meta http-equiv="refresh" content="0; url=${r}${to}"></head><body><p>Diese Seite ist umgezogen: <a href="${r}${to}">${site.base}${to}</a></p></body></html>`);
}
fs.writeFileSync('/home/claude/work/redirects.json', JSON.stringify(redirects, null, 1));

// ---------- Sitemap, robots ----------
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p !== '404.html').map((p) => `<url><loc>${site.base}${p.replace(/index\.html$/, '')}</loc><lastmod>${BUILD_DATE}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.base}sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
// Daten für site.js
fs.writeFileSync(path.join(OUT, 'assets/js/filialen.json'), JSON.stringify(filialen));
console.log('Seiten:', pages.length, 'Weiterleitungen:', Object.keys(redirects).length);
