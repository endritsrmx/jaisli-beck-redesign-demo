# Jaisli-Beck – Redesign-Demo

Statische HTML/CSS/JS-Demo des Redesigns für die **Jaisli-Beck AG**, Familienbäckerei seit 1961 in Buchs AG.
Konzept, Gestaltung und Umsetzung: **endrIT Solutions** (Endrit Sermaxhaj). Stand: 30. November 2026.

**Live-Demo:** https://endritsrmx.github.io/jaisli-beck-redesign-demo/

Die Demo zeigt dieselbe Gestaltung wie das WordPress-/Elementor-Paket (Child-Theme «Jaisli Beck» auf Hello Elementor). Sie sendet keine Daten: Formulare prüfen die Eingaben und zeigen einen Danke-Zustand.

---

## Starten

Keine Installation nötig – es sind fertige Dateien.

```bash
# im Ordner über diesem Repository, damit der Pfad /jaisli-beck-redesign-demo/ stimmt
python3 -m http.server 8000
# dann http://localhost:8000/jaisli-beck-redesign-demo/ öffnen
```

Intro-Animation erneut ansehen: `?intro=1` an die Startseite anhängen (sonst läuft sie nur einmal pro Sitzung).

## Seiten

| Pfad | Inhalt |
|---|---|
| `/` | Startseite mit Intro «Beck mit Herz», pflegbarem Hinweis (City-Märt), Sortiment, Bestellweg, Filialen, Familie, Kundenkarte |
| `/sortiment/` + 33 Produktseiten | Katalog in den drei Kategorien Brot, Snacks, Süsses aus der Konditorei |
| `/geschaeftskunden/` | Firmen, Gastronomie, Hotellerie, Apéro- und Znüni-PDF |
| `/filialen/` | Filialfinder: Suche, «Jetzt geöffnet», Standort (bleibt im Browser), schematischer Plan, Google Maps erst nach Klick |
| `/bestellen/` | Vorbestellung mit 17:00-Regel, Sonntag gesperrt, Abholzeiten nach Öffnungszeiten der Filiale |
| `/kundenkarte/` | Kundenkarte, Mehrwert-Tabelle, Memberclub, Bestellformular |
| `/ueber-uns/` | Geschichte, Philosophie, ReBack, Engagement |
| `/kontakt/` | Kontaktformular, offene Stellen, Spontanbewerbung |
| `/impressum/`, `/datenschutz/` | Entwürfe nach Schweizer DSG, offene Angaben als `[[PLATZHALTER]]` |

Alte URLs (`/bestellungen/`, `/sortiment-produkte/`, `/kontaktformular/`, `/shop/`, `/produkt/…`) leiten weiter. Auf GitHub Pages per Meta-Refresh, in WordPress per 301 (siehe WordPress-Paket).

## Technik

- Reines HTML, CSS und JavaScript, ohne Framework. Erzeugt aus einer einzigen Datenquelle (Filialen, Öffnungszeiten, Produkte), die auch Liste, Plan, Formular und JSON-LD speist.
- Schriften lokal: **Source Serif 4** (Text, erzählende Titel) und **Barlow Semi Condensed** (Versalien für Navigation, Buttons, Abschnittstitel). Beide SIL Open Font License, Lizenzen in `assets/fonts/`.
- Bilder: AVIF und WebP mit JPEG-Fallback, 480/960/1400 px, `loading="lazy"`, feste Masse gegen Layout-Verschiebungen.
- Intro: GSAP 3 mit MorphSVG- und DrawSVG-Plugin (seit GSAP 3.13 kostenlos, GSAP-Standardlizenz). Nur `transform`, `opacity`, `clip-path`. «Überspringen», Klick oder Taste bricht ab. Einmal pro Sitzung (`sessionStorage`), danach 0,6-s-Logo-Fade. Bei `prefers-reduced-motion`: 0,4-s-Fade ohne Morph und Partikel.
- Keine Drittanbieter beim Laden: keine Google Fonts, kein Facebook-Feed, keine Tracker, keine Cookies. Google Maps lädt erst nach ausdrücklichem Klick.
- SEO: Titel und Beschreibung pro Seite, Canonical, Open Graph, JSON-LD (Organization mit fünf `Bakery`-Filialen inkl. Öffnungszeiten; `Product` je Produkt), `sitemap.xml`.

## Logo

Die Original-Wortmarke (`assets/logo/jaisli-beck-logo-original-2953x715.png`, 2953 × 715 px, transparent) ist unverändert in den Markenfarben **#DB2920 / #131515 / #FFFFFF** verwendet.
Für die Intro-Animation wird die abgeleitete Potrace-Vektorisierung in vier Gruppen (Herz, «Jaisli», «Beck», Claim) geteilt. Geprüft gegen das PNG: mittlere Farbabweichung 2,1 von 765, 0,49 % der deckenden Pixel weichen sichtbar ab (Kantenglättung). Form und Farben sind nicht verändert.

## Bilder und Rechte

- **Alle Produkt- und Teamfotos stammen von der bestehenden Website jaisli-beck.ch** (Mediathek der Jaisli-Beck AG). Rechte bei der Jaisli-Beck AG bzw. deren Fotografen. Nutzung nur im Rahmen dieses Redesigns.
- **Beispielbilder:** In dieser Demo wird **kein** Beispielbild verwendet. Die CSS-Klasse `.beispielbild` ist vorbereitet und beschriftet jedes Nicht-Kundenfoto dauerhaft sichtbar mit «Beispielbild».
- Hinweis: Das Bild «Landanzeigerbrot» ist ein Werbesujet mit Text und als solches beschriftet. Ein freigestelltes Produktfoto wäre besser.
- Das 60-Jahre-Siegel (Siegel-Rot #E30613) erscheint nur im Footer als sekundäres Zeichen.

## Lizenz

Code der Demo: © 2026 endrIT Solutions, erstellt für die Jaisli-Beck AG.
Inhalte (Texte, Fotos, Logo, Siegel): © Jaisli-Beck AG. Keine Weiterverwendung ohne deren Zustimmung.
Schriften: SIL Open Font License 1.1. GSAP: GSAP Standard License.

## Qualitätscheck (30. November 2026)

Lighthouse 12 (lokal, Chrome headless, gzip wie GitHub Pages). Werte: Performance / Barrierefreiheit / Best Practices / SEO.

| Seite | Desktop | Mobil (390 px) |
|---|---|---|
| Startseite (erster Besuch, mit Intro) | 97–100 / 100 / 100 / 100* | 87–94 / 100 / 100 / 100* |
| Sortiment | 97 / 100 / 100 / 100* | 100 / 100 / 100 / 100* |
| Produktseite (ReBack Brot) | 100 / 100 / 100 / 100* | – |
| Filialen | 100 / 100 / 100 / 100* | 100 / 100 / 100 / 100* |
| Bestellen | 100 / 100 / 100 / 100* | 100 / 100 / 100 / 100* |
| Geschäftskunden, Kundenkarte, Kontakt, Impressum, Datenschutz | 100 / 100 / 100 / 100* | – |
| Über uns | 100 / 100 / 100 / 100* | 92 / 100 / 100 / 100* |

\* SEO lokal 92, weil `robots.txt` bei einer GitHub-Pages-Projektseite nicht im Domain-Stamm liegt. Auf www.jaisli-beck.ch entfällt das.
Startseite mobil: Die tatsächlich gemessene LCP liegt bei rund 0,2 s; die simulierte Drosselung rechnet GSAP (ca. 70 KB) für das Intro mit ein. Beim zweiten Besuch fällt das Intro weg. Gesamtgewicht der Startseite rund 0,6 MB (heute 6,2 MB eigene Dateien).
Funktionstest Bestellformular (Playwright): Pflichtfelder, Vorbelegung aus Produkt-/Filialseite, Sonntag gesperrt, 17:00-Regel, Abholzeiten je Filiale, Danke-Zustand mit Zusammenfassung – bestanden.

- [x] WCAG AA: Kontraste geprüft (Anthrazit auf Weiss 18,3:1, Grau #4A4D4D auf Papier 7,4:1, Weiss auf Rot #DB2920 4,8:1; Rot auf Papier 4,2:1 nur für grosse Ziffern und Dekor), sichtbarer Fokus, Tastaturbedienung inkl. Filialplan, Formularbeschriftungen, Fehlermeldungen pro Feld, Zielgrössen ≥ 44 px.
- [x] nDSG: Impressum und Datenschutzerklärung vorhanden (offene Angaben markiert), keine Tracker, Karte erst nach Einwilligung, Fonts lokal.
- [x] Schweizer Schreibweise, «Sie», keine Tippfehler aus der alten Seite, keine Word-Altlasten, City-Märt-Hinweis: geschlossen seit 12.06.2026.
- [x] Logo unverändert in den Markenfarben.
- [x] Alle Fotos von Jaisli-Beck, kein Beispielbild nötig.
- [x] Mail- und DNS-Hinweis: siehe WordPress-Paket (`MIGRATION.md`).
- [x] Elementor-Kit und Demo nutzen dieselben Tokens, Schriften und Komponenten.

## Intro als Video

`assets/video/`: `jaisli-beck-intro-1080x1350.mp4/.webm` (Instagram/Facebook) und `jaisli-beck-intro-1920x1080.mp4/.webm` (YouTube, Präsentation), je 5,2 s, 30 fps. Erzeugt Bild für Bild aus der Website-Animation (`?capture=1`).
