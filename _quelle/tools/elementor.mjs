// Erzeugt Elementor-Vorlagen (JSON) und ein Kit (ZIP) für das Child-Theme «Jaisli Beck».
// Aufbau mit Containern und Standard-Widgets (Überschrift, Text-Editor, Button, Bild, Shortcode),
// damit das Team Texte direkt in Elementor ändern kann. Gestaltung über CSS-Klassen aus jaisli.css.
import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
import { produkte, kategorien, filialen, kundenkarte } from '../src/data.mjs';

const OUT = '/home/claude/wp/elementor';
fs.mkdirSync(OUT + '/vorlagen', { recursive: true });
let n = 0; const id = () => (0x1000000 + (n++ * 7919) % 0xeffffff).toString(16).slice(-7);

// ---------- Bausteine ----------
const con = (cls, elements, extra = {}) => ({ id: id(), elType: 'container', isInner: false, settings: { content_width: 'full', padding: { unit: 'px', top: '0', right: '0', bottom: '0', left: '0', isLinked: true }, css_classes: cls, ...extra }, elements });
const inner = (cls, elements, extra = {}) => ({ ...con(cls, elements, extra), isInner: true });
const w = (widgetType, settings, cls = '') => ({ id: id(), elType: 'widget', widgetType, isInner: false, settings: { ...settings, ...(cls ? { _css_classes: cls } : {}) }, elements: [] });
const eyebrow = (t) => w('text-editor', { editor: `<p class="eyebrow">${t}</p>` });
const h = (t, tag = 'h2', cls = '') => w('heading', { title: t, header_size: tag }, cls);
const txt = (html, cls = '') => w('text-editor', { editor: html }, cls);
const btn = (t, url, rot = false) => w('button', { text: t, link: { url, is_external: '', nofollow: '' } }, rot ? 'jb-btn jb-btn--rot' : 'jb-btn');
const sc = (code) => w('shortcode', { shortcode: code });
const img = (url, alt, cls = '') => w('image', { image: { url, id: '', alt }, image_size: 'large' }, cls);
const wrap = (cls, els) => inner('wrap ' + cls, els);
const sec = (cls, els, label) => con('sec ' + cls, [wrap('', els)], label ? { _title: label } : {});
const pagehead = (eb, title, lead, papier = false) => con('pagehead' + (papier ? ' pagehead--papier' : ''), [wrap('', [eyebrow(eb), h(title, 'h1'), txt(`<p class="lead">${lead}</p>`)])], { _title: 'Seitenkopf' });
const UP = '/wp-content/uploads/jaisli/'; // Bilder werden mit dem Import-Skript dorthin geladen

const vorlage = (title, type, content) => ({ version: '0.4', title, type, content, page_settings: { hide_title: 'yes', template: 'elementor_header_footer' } });
const save = (file, obj) => fs.writeFileSync(path.join(OUT, 'vorlagen', file), JSON.stringify(obj, null, 1));

// ---------- Wiederverwendbare Abschnitte ----------
const bestellCta = () => con('', [sc('[jb_bestell_cta]')], { _title: 'Bestell-CTA (Shortcode)' });
save('abschnitt-bestell-cta.json', vorlage('Abschnitt · Bestell-CTA', 'section', [bestellCta()]));
save('abschnitt-filialkarten.json', vorlage('Abschnitt · Filialkarten', 'section', [sec('', [eyebrow('Filialen'), h('Fünfmal in der Region Aarau.'), txt('<p>Von Densbüren bis Hunzenschwil – Montag bis Samstag für Sie da.</p>'), sc('[jb_filialen]'), btn('Alle Filialen & Karte', '/filialen/')], 'Filialen')]));
const teaser = sec('sec--papier', [eyebrow('Unser Sortiment'), h('Jeden Tag frisch aus der Backstube in Buchs.'),
  w('html', { html: `<div class="kapitel">${kategorien.map((k) => `<a class="kapitel__item" href="/sortiment/#${k.id}"><picture><img src="${UP}${k.bild}.jpg" alt="" loading="lazy"></picture><div class="kapitel__text"><h3>${k.name}</h3><p>${k.intro}</p><span class="caps">Produkte ansehen</span></div></a>`).join('')}</div>` }),
  txt('<p style="margin-top:36px"><a class="link-pfeil" href="/geschaeftskunden/">Apéro, Znüni &amp; Geschäftskunden</a></p>')], 'Sortiment-Teaser');
save('abschnitt-sortiment-teaser.json', vorlage('Abschnitt · Sortiment-Teaser', 'section', [teaser]));

// ---------- Seiten ----------
save('seite-startseite.json', vorlage('Startseite', 'page', [
  con('hero on-dark', [
    inner('hero__media', [img(UP + '1961-brot.jpg', 'Drei Laibe 1961 Brot mit eingestäubter Jahreszahl 1961')], { _element_id: 'hero-media' }),
    wrap('hero__inner', [
      eyebrow('Familienbäckerei in dritter Generation'),
      h('Bäcker mit Herz – <em>seit 1961.</em>', 'h1', 'hero-stagger'),
      txt('<p class="hero__lead">Aus Buchs für die Region Aarau: Brot mit langer Teigruhe, eigenem Sauerteig und Frischmilch vom Bauernhof nebenan.</p>', 'hero-stagger'),
      txt('<div class="hero__ctas"><a class="btn btn--rot" href="/bestellen/">Vorbestellen</a><a class="btn btn--hell" href="/sortiment/">Sortiment entdecken</a></div>', 'hero-stagger'),
      txt('<p class="hero__note"><span>5 Filialen</span><span>Mo–Sa geöffnet</span><span>Bestellen bis 17:00 Uhr</span></p>', 'hero-stagger'),
    ]),
  ], { _title: 'Hero' }),
  sec('', [inner('manifest', [
    w('html', { html: `<div class="orn" aria-hidden="true"><svg viewBox="644 8 256 198"><path fill="currentColor" d="${fs.readFileSync('/home/claude/work/heart-red.txt', 'utf8')}"/></svg></div>` }),
    txt('<blockquote><p>Feinster Genuss beginnt mit Leidenschaft. Wir verbinden traditionelles Handwerk mit <em>regionalen Zutaten</em> und nachhaltigem Denken.</p></blockquote><cite class="caps" style="font-size:.84rem">Familie Jaisli und das Jaisli-Team</cite>'),
    txt('<div class="fakten"><div><strong>1961</strong><span>gegründet in Buchs AG</span></div><div><strong>bis 48 h</strong><span>Teigruhe</span></div><div><strong>100 %</strong><span>Buchser Frischmilch</span></div></div>'),
  ])], 'Manifest'),
  teaser,
  bestellCta(),
  sec('', [eyebrow('Filialen'), h('Fünfmal in der Region Aarau.'), txt('<p>Von Densbüren bis Hunzenschwil – Montag bis Samstag für Sie da.</p>'), sc('[jb_filialen]'), btn('Alle Filialen & Karte', '/filialen/')], 'Filialen'),
  con('sec sec--papier', [inner('wrap split', [
    img(UP + 'team-ueber-uns.jpg', 'Familie Jaisli und Team hinter der Ladentheke einer Jaisli-Beck-Filiale', 'figur'),
    inner('tafel', [eyebrow('Über uns'), h('Drei Generationen, ein Handwerk.'), txt('<p>1961 gründeten Hansueli und Erika Jaisli in Buchs eine kleine Familienbäckerei. Heute führt Marc Jaisli den Betrieb in dritter Generation – gemeinsam mit Sandra Meier-Jaisli sowie Heidi und Beat Jaisli.</p><p>Wir verzichten auf künstliche Aromastoffe und Fertigprodukte, lassen unsere Teige lange ruhen und stellen uns mit dem ReBack Brot gegen Foodwaste.</p><p><a class="link-pfeil" href="/ueber-uns/">Unsere Geschichte</a></p>')]),
  ])], { _title: 'Familie' }),
  con('sec', [inner('wrap split', [
    inner('', [eyebrow('Kundenkarte'), h('Aufladen und bis zu 10 % Mehrwert erhalten.'), txt('<p>Mit der Jaisli-Kundenkarte bezahlen Sie bargeldlos in allen Filialen. Jede Aufladung belohnen wir mit einem Mehrwert.</p>'), btn('Kundenkarte bestellen', '/kundenkarte/')]),
    txt(`<table class="mehrwert"><caption>Mehrwert pro Aufladung</caption><thead><tr><th scope="col">Aufladung</th><th scope="col">Mehrwert</th><th scope="col">Bonus</th></tr></thead><tbody>${kundenkarte.stufen.map((s) => `<tr><th scope="row">Fr. ${s.laden}.–</th><td>Fr. ${s.bonus}</td><td>${s.pct} %</td></tr>`).join('')}</tbody></table>`),
  ])], { _title: 'Kundenkarte' }),
]));

save('seite-filialen.json', vorlage('Filialen & Öffnungszeiten', 'page', [
  pagehead('Filialen & Öffnungszeiten', 'Fünfmal in der Region Aarau.', 'Montag bis Samstag geöffnet. Bestellungen holen Sie in der Filiale Ihrer Wahl ab.'),
  sec('', [txt('<div class="regel"><p><strong>City-Märt Aarau:</strong> seit dem 12. Juni 2026 geschlossen. Sie finden uns zwei Minuten zu Fuss entfernt am <a href="#graben-aarau">Graben 18</a>.</p></div>'), sc('[jb_filialfinder]')], 'Filialfinder'),
]));

save('seite-bestellen.json', vorlage('Vorbestellen & abholen', 'page', [
  pagehead('Vorbestellen & reservieren', 'Heute bestellen, morgen abholen.', 'Bestellen Sie Brot, Zopf, Snacks oder Gebäck für die Abholung in einer unserer Filialen. Bezahlt wird bei der Abholung zu den Ladenpreisen.', true),
  con('sec', [inner('wrap split split--top split--form', [
    sc('[jb_formular typ="bestellung"]'),
    inner('tafel', [h('Gut zu wissen', 'h2'), txt('<ul><li>Bestellungen für den Folgetag bis 17:00 Uhr am Vortag.</li><li>Bezahlung bei der Abholung, auch mit der <a href="/kundenkarte/">Jaisli-Kundenkarte</a>.</li><li>Apéro und grössere Mengen: <a href="/geschaeftskunden/">Geschäftskunden</a> oder Telefon 062 836 10 31.</li><li>Sonntags geschlossen.</li></ul>')]),
  ])], { _title: 'Formular' }),
]));

save('seite-kundenkarte.json', vorlage('Kundenkarte & Memberclub', 'page', [
  pagehead('Kundenkarte & Memberclub', 'Bargeldlos bezahlen, bei jeder Aufladung profitieren.', 'Mit der Kundenkarte bezahlen Sie einfach, schnell, bargeldlos und sicher. Aufladen können Sie sie in jeder Jaisli-Beck-Filiale.', true),
  con('sec', [inner('wrap split split--top', [
    inner('', [h('Ihr Mehrwert'), txt(`<p>Jede Aufladung Ihres Guthabens belohnen wir mit einem Mehrwert.</p><table class="mehrwert"><caption>Mehrwert pro Aufladung</caption><thead><tr><th scope="col">Aufladung</th><th scope="col">Sie erhalten</th><th scope="col">Bonus</th></tr></thead><tbody>${kundenkarte.stufen.map((s) => `<tr><th scope="row">Fr. ${s.laden}.–</th><td>Fr. ${s.bonus}</td><td>${s.pct} %</td></tr>`).join('')}</tbody></table>`)]),
    inner('tafel', [eyebrow('Jaisli-Memberclub'), h('Bonuspunkte sammeln'), txt('<p>Zeigen Sie beim Einkauf Ihre Kundenkarte: Pro eingekauftem Franken (ohne Getränke und Zigaretten) erhalten Sie 5 Bonuspunkte. 100 Bonuspunkte entsprechen Fr. 1.– (5 %).</p><p>Auf Wunsch erhalten Sie 4- bis 6-mal pro Jahr Sonderangebote und saisonale Informationen per E-Mail.</p>')]),
  ])], { _title: 'Mehrwert' }),
  con('sec sec--papier', [inner('wrap wrap--narrow', [eyebrow('So funktioniert’s'), h('Kundenkarte bestellen'), txt(`<p>Füllen Sie den Talon aus: Ihre persönliche Kundenkarte erhalten Sie innert 10 Tagen per Post. Als Willkommensgeschenk schreiben wir Ihnen ein Startguthaben von Fr. ${kundenkarte.start} gut. Versand nur innerhalb der Schweiz.</p>`), sc('[jb_formular typ="kundenkarte"]')])], { _title: 'Formular' }),
]));

save('seite-kontakt.json', vorlage('Kontakt & offene Stellen', 'page', [
  pagehead('Kontakt', 'Ihre Meinung ist uns wichtig.', 'Lob, Anregungen oder Fragen – schreiben Sie uns oder rufen Sie an. Für Bestellungen nutzen Sie bitte das <a href="/bestellen/">Bestellformular</a>.'),
  con('sec', [inner('wrap split split--top', [
    sc('[jb_formular typ="kontakt"]'),
    inner('', [inner('tafel', [h('Produktion & Büro'), txt('<address style="font-style:normal">Jaisli-Beck AG<br>Oberdorfstrasse 9<br>5033 Buchs</address><p>Telefon <a href="tel:+41628361031">062 836 10 31</a><br>Fax 062 836 10 39<br><a href="mailto:mail@jaisli-beck.ch">mail@jaisli-beck.ch</a></p>')]),
      inner('', [eyebrow('Offene Stellen'), h('Arbeiten beim Jaisli-Beck'), txt('<p>Offene Stellen veröffentlichen wir jeweils auf <a href="https://www.facebook.com/Jaisli.Beck/">Facebook</a> und <a href="https://www.instagram.com/jaisli.beck/">Instagram</a>. Spontanbewerbungen senden Sie gerne an Marc Jaisli: <a href="mailto:marc.jaisli@jaisli-beck.ch">marc.jaisli@jaisli-beck.ch</a>.</p>')], { _element_id: 'stellen' })]),
  ])], { _title: 'Kontakt' }),
]));

save('seite-geschaeftskunden.json', vorlage('Geschäftskunden & Apéro', 'page', [
  con('pagehead pagehead--papier', [inner('wrap split', [
    inner('', [eyebrow('Geschäftskunden & Apéro'), h('Für Firmen, Events, Restaurants und Hotels.', 'h1'), txt('<p class="lead">Wir beliefern Sie im Grossraum Aarau von Montag bis Samstag ab 06:00 Uhr – nachhaltig und aus der Region.</p>'), btn('Apéro- & Znüni-Sortiment', '#apero', true)]),
    img(UP + 'speckzoepfe.jpg', 'Speckzopf auf einem Holzbrett', 'figur'),
  ])], { _title: 'Seitenkopf' }),
  con('sec', [inner('wrap split split--top', [
    txt('<h2>Persönlich beraten, flexibel gebacken.</h2><p>Wir kennen die Abläufe in Gastronomie und Hotellerie. Statt Standardprodukten erhalten Sie, was zu Ihrem Betrieb und Anlass passt – unkompliziert beraten und betreut.</p><ul><li>Lieferung Montag bis Samstag ab 06:00 Uhr im Grossraum Aarau</li><li>Brot, Gipfeli und Kleingebäck für Gastronomie und Hotellerie</li><li>Apéro- und Znüni-Platten für Firmen und Anlässe</li><li>Regionale Zutaten, keine Fertigprodukte</li></ul>', 'prose'),
    inner('tafel', [eyebrow('Apéro & Znüni'), h('Unser Sortiment zum Durchblättern'), txt('<p>Das aktuelle Apéro- und Znüni-Sortiment als PDF.</p>'), w('button', { text: 'PDF öffnen', link: { url: '/wp-content/uploads/jaisli/apero-und-znueni-sortiment.pdf', is_external: 'on' } }, 'jb-btn'), txt('<h3>Offerte anfragen</h3><p>Telefon <a href="tel:+41628361031">062 836 10 31</a> · <a href="mailto:mail@jaisli-beck.ch">mail@jaisli-beck.ch</a></p>')], { _element_id: 'apero' }),
  ])], { _title: 'Angebot' }),
]));

save('seite-ueber-uns.json', vorlage('Über uns', 'page', [
  pagehead('Über uns', 'Drei Generationen Leidenschaft für gutes Handwerk.', 'Jaisli-Beck ist ein traditionsreicher Familienbetrieb mit Wurzeln in Buchs AG – und bis heute ein Ort, an dem von Hand gebacken wird.'),
  con('', [img(UP + 'team-ueber-uns.jpg', 'Familie Jaisli und Team in einer Jaisli-Beck-Filiale', 'figur')], { _title: 'Teamfoto' }),
  sec('', [txt('<ol class="chronik"><li><span class="jahr">1961</span><div><h3>Eine kleine Familienbäckerei in Buchs</h3><p>Am 1. März 1961 gründen Hansueli und Erika Jaisli in Buchs AG ihre Bäckerei.</p></div></li><li><span class="jahr">Heute</span><div><h3>Die dritte Generation</h3><p>Marc Jaisli führt das Familienunternehmen gemeinsam mit Sandra Meier-Jaisli sowie den Senior-Unternehmern Heidi und Beat Jaisli.</p></div></li><li><span class="jahr">5</span><div><h3>Filialen in der Grossregion Aarau</h3><p>Persönliche Beratung, herzlicher Service und echte Kundennähe stehen seit jeher im Mittelpunkt.</p></div></li></ol>')], 'Chronik'),
  con('sec sec--papier', [inner('wrap split split--top', [
    inner('tafel', [h('Unsere Philosophie'), txt('<p>Wir möchten Ihnen höchste Qualität bieten. Darum ist bei uns alles von Herzen handgemacht: keine künstlichen Aromastoffe, keine Fertigprodukte.</p><p>Wir lassen unsere Teige lange ruhen und geben ihnen Zeit, sich richtig zu entfalten – für feinsten Genuss. Rohstoffe kaufen wir wenn immer möglich bei Schweizer und lokalen Lieferanten. Die Frischmilch zum Beispiel stammt von einem Bauernbetrieb in Buchs.</p>')]),
    txt('<p class="eyebrow" id="reback">Nachhaltigkeit</p><h2>Jaisli ReBACK® – gegen Foodwaste</h2><p>Wir stellen uns gegen Foodwaste. Für das ReBack Brot führen wir unsere Leader-Produkte – Jaisli-Sauer, Frischmilch-, Halbweiss- und Ruchbrot – zurück in den Herstellungsprozess.</p><h2>Soziales Engagement</h2><p>Wir unterstützen die Tafelorganisation «Tischlein deck dich» und fördern regelmässig lokale Vereine und Institutionen.</p>', 'prose'),
  ])], { _title: 'Philosophie' }),
]));

// Rechtliche Seiten: Inhalte aus der Demo (Text-Editor), Platzhalter bleiben sichtbar
for (const [slug, title] of [['impressum', 'Impressum'], ['datenschutz', 'Datenschutzerklärung']]) {
  const html = fs.readFileSync(`/home/claude/site/${slug}/index.html`, 'utf8');
  const i = html.indexOf('<div class="wrap prose">') + '<div class="wrap prose">'.length; const j = html.indexOf('</div></section>', i);
  const body = html.slice(i, j).replace(/href="\.\.\//g, 'href="/');
  save(`seite-${slug}.json`, vorlage(title, 'page', [pagehead('Rechtliches', title, slug === 'datenschutz' ? 'Wie wir mit Ihren Personendaten umgehen – nach dem Schweizer Datenschutzgesetz (DSG).' : 'Angaben zur Betreiberin dieser Website.'), sec('', [txt(body, 'prose')], title)]));
}

// ---------- Kit (Site Settings) ----------
const kit = {
  title: 'Jaisli-Beck', description: 'Globale Farben und Schriften «Bäcker mit Herz»',
  settings: {
    system_colors: [
      { _id: 'primary', title: 'Jaisli-Rot', color: '#DB2920' },
      { _id: 'secondary', title: 'Anthrazit', color: '#131515' },
      { _id: 'text', title: 'Text', color: '#131515' },
      { _id: 'accent', title: 'Weiss', color: '#FFFFFF' },
    ],
    custom_colors: [
      { _id: 'jbpapier', title: 'Papier (ergänzend)', color: '#F2EEE9' },
      { _id: 'jbtext2', title: 'Text hell (Anthrazit aufgehellt)', color: '#4A4D4D' },
      { _id: 'jbsiegel', title: 'Siegel-Rot – nur 60-Jahre-Siegel', color: '#E30613' },
    ],
    system_typography: [
      { _id: 'primary', title: 'Titel (Serif)', typography_typography: 'custom', typography_font_family: 'Source Serif 4', typography_font_weight: '400' },
      { _id: 'secondary', title: 'Versalien (Navigation, Buttons)', typography_typography: 'custom', typography_font_family: 'Barlow Semi Condensed', typography_font_weight: '600', typography_text_transform: 'uppercase', typography_letter_spacing: { unit: 'em', size: 0.14 } },
      { _id: 'text', title: 'Fliesstext', typography_typography: 'custom', typography_font_family: 'Source Serif 4', typography_font_weight: '400', typography_font_size: { unit: 'rem', size: 1.125 }, typography_line_height: { unit: 'em', size: 1.6 } },
      { _id: 'accent', title: 'Akzent (Versalien klein)', typography_typography: 'custom', typography_font_family: 'Barlow Semi Condensed', typography_font_weight: '600', typography_text_transform: 'uppercase', typography_letter_spacing: { unit: 'em', size: 0.12 } },
    ],
    custom_typography: [],
    default_generic_fonts: 'Georgia, serif',
    body_color: '#131515', body_typography_typography: 'custom', body_typography_font_family: 'Source Serif 4',
    link_normal_color: '#131515', link_hover_color: '#DB2920',
    button_typography_typography: 'custom', button_typography_font_family: 'Barlow Semi Condensed', button_typography_font_weight: '600', button_typography_text_transform: 'uppercase',
    button_text_color: '#131515', button_background_color: 'rgba(0,0,0,0)', button_border_border: 'solid', button_border_width: { unit: 'px', top: '2', right: '2', bottom: '2', left: '2', isLinked: true }, button_border_color: '#131515', button_border_radius: { unit: 'px', top: '0', right: '0', bottom: '0', left: '0', isLinked: true },
    button_hover_text_color: '#FFFFFF', button_hover_background_color: '#131515',
    container_width: { unit: 'px', size: 1240 },
    viewport_md: 768, viewport_lg: 1025,
    site_name: 'Jaisli-Beck', site_description: 'Bäcker mit Herz – seit 1961',
  },
};
const KD = '/tmp/jb-kit'; fs.rmSync(KD, { recursive: true, force: true }); fs.mkdirSync(KD + '/templates', { recursive: true });
fs.writeFileSync(KD + '/site-settings.json', JSON.stringify(kit, null, 1));
const tplFiles = fs.readdirSync(OUT + '/vorlagen').filter((f) => f.startsWith('abschnitt'));
const templates = {}; tplFiles.forEach((f, i) => { const t = JSON.parse(fs.readFileSync(OUT + '/vorlagen/' + f)); const tid = 9001 + i; fs.writeFileSync(`${KD}/templates/${tid}.json`, JSON.stringify(t)); templates[tid] = { title: t.title, doc_type: 'section', thumbnail: false }; });
fs.writeFileSync(KD + '/manifest.json', JSON.stringify({ name: 'jaisli-beck', title: 'Jaisli-Beck Kit', description: 'Globale Farben, Schriften und Abschnitte für jaisli-beck.ch', author: 'endrIT Solutions', version: '1.0', elementor_version: '3.30.0', created: '2026-11-30 12:00:00', thumbnail: false, site: 'https://www.jaisli-beck.ch', 'site-settings': ['global-colors', 'global-typography', 'theme-style-buttons', 'settings-layout', 'settings-site-identity'], templates, content: {}, 'wp-content': {}, plugins: [{ name: 'Elementor', plugin: 'elementor/elementor', pluginUri: 'https://elementor.com/', version: '3.30.0' }] }, null, 1));
fs.writeFileSync(OUT + '/kit-site-settings.json', JSON.stringify(kit, null, 1));
execSync(`cd ${KD} && rm -f ${OUT}/jaisli-beck-elementor-kit.zip && zip -qr ${OUT}/jaisli-beck-elementor-kit.zip .`);
console.log('Vorlagen:', fs.readdirSync(OUT + '/vorlagen').length);
