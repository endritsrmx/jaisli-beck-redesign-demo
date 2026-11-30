// Eine Quelle für Liste, Karte, Formular und Schema (JSON-LD).
// Quelle: Live-Website jaisli-beck.ch, Stand 30. November 2026. Texte lektoriert, Sinn unverändert.

export const site = {
  name: 'Jaisli-Beck AG',
  short: 'Jaisli-Beck',
  claim: 'Für feinsten Genuss',
  slogan: 'Bäcker mit Herz – seit 1961',
  founded: '1961-03-01',
  base: 'https://endritsrmx.github.io/jaisli-beck-redesign-demo/',
  email: 'mail@jaisli-beck.ch',
  phone: '062 836 10 31',
  phoneIntl: '+41628361031',
  fax: '062 836 10 39',
  street: 'Oberdorfstrasse 9',
  zip: '5033',
  city: 'Buchs',
  region: 'AG',
  jobsContact: { name: 'Marc Jaisli', email: 'marc.jaisli@jaisli-beck.ch' },
  social: {
    facebook: 'https://www.facebook.com/Jaisli.Beck/',
    instagram: 'https://www.instagram.com/jaisli.beck/',
    youtube: 'https://www.youtube.com/channel/UCvzTedB4saC5aqh5OO1G8Zg',
  },
  orderCutoff: '17:00',
};

// Öffnungszeiten: [Mo..Sa]; Sonntag geschlossen (laut Website keine Sonntagszeiten angegeben).
const wk = (mo, sa) => ({ mofr: mo, sa });

export const filialen = [
  {
    id: 'buchs-keiserpark', nr: 1, name: 'Buchs Keiserpark', kurz: 'Buchs',
    street: 'Mitteldorfstrasse 96', zip: '5033', city: 'Buchs',
    phone: '062 836 10 36', fax: '062 836 10 37',
    hours: wk(['06:00', '18:30'], ['06:00', '15:00']),
    lat: 47.3905, lng: 8.0795, order: true,
  },
  {
    id: 'graben-aarau', nr: 2, name: 'Graben Aarau', kurz: 'Aarau',
    street: 'Graben 18', zip: '5000', city: 'Aarau',
    phone: '062 836 10 35',
    hours: wk(['07:00', '18:30'], ['07:00', '17:00']),
    lat: 47.3925, lng: 8.0447, order: true,
  },
  {
    id: 'z-hunzi', nr: 3, name: 'z’Hunzi', kurz: 'Hunzenschwil',
    street: 'Hauptstrasse 26', zip: '5502', city: 'Hunzenschwil',
    phone: '062 836 10 30',
    hours: wk(['06:00', '18:30'], ['06:00', '15:00']),
    lat: 47.3847, lng: 8.1215, order: true,
  },
  {
    id: 'z-muhe', nr: 4, name: 'z’Muhe', kurz: 'Muhen',
    street: 'Hauptstrasse 51', zip: '5037', city: 'Muhen',
    phone: '062 823 13 30',
    hours: wk(['06:15', '18:30'], ['06:15', '15:00']),
    lat: 47.3370, lng: 8.0560, order: true,
  },
  {
    id: 'z-deischbere', nr: 5, name: 'z’Deischbere', kurz: 'Densbüren',
    street: 'Hauptstrasse 8', zip: '5026', city: 'Densbüren',
    phone: '062 823 13 32',
    hours: wk(['05:30', '18:30'], ['05:30', '15:00']),
    lat: 47.4540, lng: 8.0530, order: true,
  },
];

export const hinweise = [
  {
    id: 'city-maert',
    titel: 'City-Märt Aarau geschlossen',
    text: 'Unsere Filiale im City-Märt in Aarau ist seit dem 12. Juni 2026 geschlossen. Sie finden uns zwei Minuten zu Fuss entfernt am Graben 18.',
    link: { href: 'filialen/#graben-aarau', label: 'Zur Filiale Graben' },
  },
];

export const kategorien = [
  { id: 'brot', name: 'Brot', intro: 'Lange Teigruhe, eigener Sauerteig, Mehl aus der Region und Frischmilch aus Buchs.', bild: 'jaisli-sauer' },
  { id: 'snacks', name: 'Snacks', intro: 'Für den Znüni, den Mittag und unterwegs – frisch belegt und gebacken.', bild: 'doppelbroetli-sandwich' },
  { id: 'suesses', name: 'Süsses aus der Konditorei', intro: 'Gipfel, Berliner und Gebäck nach Hausrezept.', bild: 'diverse-berliner' },
];

export const produkte = [
  // BROT
  { slug: '1961-brot', kat: 'brot', name: '1961 Brot', teigruhe: 'über 30 h', bild: '1961-brot',
    text: ['Ein knuspriges, bekömmliches Roggen-Weizen-Sauerteigbrot – wie anno dazumal. Dafür braucht es drei Generationen Erfahrung, unseren eigenen Sauerteig, Mehl aus der Region und eine Teigruhe von über 30 Stunden.', 'Lassen Sie sich überraschen.'] },
  { slug: 'jaisli-hus-brot', alt: ['jaisli-brot'], kat: 'brot', name: 'Jaisli Hus Brot', teigruhe: '48 h', bild: 'jaisli-hus-brot',
    text: ['Brot nach alter Handwerkskunst mit nur fünf Zutaten: Mehl, Wasser, Hefe, Salz – und viel Zeit, sehr viel Zeit.'] },
  { slug: 'jaisli-sauer', kat: 'brot', name: 'Jaisli-Sauer', teigruhe: '20 h + Vorteig 6 h', bild: 'jaisli-sauer',
    text: ['Ein bekömmliches Sauerteigbrot – nicht zu sauer, nicht zu mild, eben genau richtig.', 'Wir verwenden ausschliesslich selbst gezüchtete und gepflegte Sauerteigkulturen, kein Pulver aus der Industrie. Das zeigt sich auch in der langen Haltbarkeit.'] },
  { slug: 'reback-brot', kat: 'brot', name: 'ReBack Brot', teigruhe: '30 h', bild: 'reback-brot', reback: true,
    text: ['Wir vom Jaisli-Beck stellen uns gegen Foodwaste. Für das ReBack Brot werden unsere Leader-Brote – Jaisli-Sauer, Frischmilch-, Halbweiss- und Ruchbrot – im Ofen getrocknet, gemahlen und zusammen mit Frischmilch und eigenen Sauerteigkulturen eingeweicht. Danach ruht der Teig 30 Stunden, damit sich der Geschmack entwickeln kann.', 'Das ReBack Brot lässt sich auch nach vier Tagen noch gut geniessen. Die Milch stammt vom Gysi-Hof in Buchs. Im Laden erkennen Sie die Brote am Label «Jaisli ReBACK».'] },
  { slug: 'frischmilchbrot', alt: ['frischmilch-zopf'], kat: 'brot', name: 'Frischmilchbrot', teigruhe: '20 h + Vorteig 6 h', bild: 'frischmilchbrot',
    text: ['Für seine Meisterprüfung entwickelte Marc Jaisli ein Brot mit 100 % Buchser Frischmilch. Die Idee: «Milch von der Kuh direkt in die Knetmaschine».', 'Aus dem Frischmilchbrot sind später der Frischmilchbutterzopf und der Frischmilchtraum entstanden.'] },
  { slug: 'frischmilchbutterzopf', kat: 'brot', name: 'Frischmilchbutterzopf', teigruhe: '20 h + Vorteig 24 h', bild: 'frischmilchbutterzopf',
    text: ['100 % Buchser Frischmilch, Butter aus dem Emmental und Weissmehl – dazu viel Handwerk, Zeit und Liebe.', 'Dank langer Frischhaltung und vollem Geschmack ein Muss für das Sonntagsfrühstück.'] },
  { slug: 'frischmilchtraum', kat: 'brot', name: 'Frischmilchtraum', teigruhe: '20 h + Vorteig 6 h', bild: 'frischmilchtraum',
    text: ['Aussen Brot, innen Zopf. Auch hier gilt unser Credo: 100 % Buchser Frischmilch – die Verbindung von Zopf, Brot und Frischmilch.'] },
  { slug: 'pfoenderli-halbweiss', kat: 'brot', name: 'Pfönderli Halbweiss', teigruhe: '20 h', bild: 'pfoenderli-halbweiss',
    text: ['Der Klassiker in jeder Bäckerei – natürlich auch bei uns. Unser Pfönderli Halbweiss überzeugt mit langer Frischhaltung und seiner klassischen Form, passend zu fast allem.'] },
  { slug: 'pfoenderli-ruch', kat: 'brot', name: 'Pfönderli Ruch', teigruhe: '20 h', bild: 'pfoenderli-ruch',
    text: ['Der Klassiker in jeder Bäckerei – natürlich auch bei uns. Unser Pfönderli Ruch überzeugt mit langer Frischhaltung und seiner klassischen Form, passend zu fast allem.'] },
  { slug: 'st-galler-halbweiss', kat: 'brot', name: 'St. Galler Halbweiss', teigruhe: '20 h', bild: 'st-galler-halbweiss',
    text: ['Seit Jahren beliebt: der Klassiker mit feiner, kompakter Porung und langer Frischhaltung.'] },
  { slug: 'st-galler-ruch', kat: 'brot', name: 'St. Galler Ruch', teigruhe: '20 h', bild: 'st-galler-ruch',
    text: ['Seit Jahren beliebt: der Klassiker mit feiner, kompakter Porung und langer Frischhaltung.'] },
  { slug: 'urdinkel-choerndlibrot', kat: 'brot', name: 'UrDinkel Chörndlibrot', bild: 'urdinkel-choerndlibrot',
    text: ['Unser erstes UrDinkel-Produkt und heute ein Jaisli-Klassiker: kompakt, leicht süsslich im Geschmack, lange frisch und bekömmlich.'] },
  { slug: 'speckzoepfe', kat: 'brot', name: 'Speckzöpfe', bild: 'speckzoepfe',
    text: ['Unverwechselbar – mit viel geräuchertem Speck von unserer Hausmetzgerei, der Metzgerei Berchtold in Muhen.', 'Rund 40 cm lang und etwa 1 kg schwer: Der Speckzopf darf an Ihrem Apéro nicht fehlen.'] },
  { slug: 'landanzeigerbrot', kat: 'brot', name: 'Landanzeigerbrot', bild: 'landanzeigerbrot', bildHinweis: 'Werbesujet von jaisli-beck.ch',
    text: ['[[PRODUKTTEXT – auf der bisherigen Website leer, durch Jaisli-Beck zu ergänzen]]'] },
  // SNACKS
  { slug: 'doppelbroetli-sandwich', kat: 'snacks', name: 'Doppelbrötli-Sandwich', bild: 'doppelbroetli-sandwich',
    text: ['Unverwechselbar und nur beim Jaisli-Beck: unsere Doppelbrötli-Sandwiches – «normal», mit Chörndli oder mit UrDinkel.'] },
  { slug: 'thonmousse-sandwich', kat: 'snacks', name: 'Thonmousse-Sandwich', bild: 'thonmousse-sandwich',
    text: ['Wer kennt sie nicht? Unsere Thon-Sandwiches sind bis über die Landesgrenzen bekannt – erhältlich im Laugen-Fischbrötli und im Doppelbrötli.'] },
  { slug: 'chaeswoerschtli-hotdog', alt: ['chaeswoeschtli-hotdog'], kat: 'snacks', name: 'Chäswörschtli-Hotdog', bild: 'chaeswoerschtli-hotdog',
    text: ['Ein feines Schweinswürstli mit Käse im Laugenbrötli, überbacken mit Käse und Barbecuesauce. En Guete!'] },
  { slug: 'jaisli-burger', alt: ['jaisli-burger-2'], kat: 'snacks', name: 'Jaisli Burger', bild: 'jaisli-burger',
    text: ['Seit Jahren ein Klassiker vom Jaisli-Beck: Schweizer Rindfleisch mit Tomatensauce und Käse, umhüllt von Blätterteig – mit knusprigem Smiley.'] },
  { slug: 'chaesschnitte', kat: 'snacks', name: 'Chässchnitte', bild: 'chaesschnitte',
    text: ['Chüschtig, aromatisch, eifach guet – mit Chäs usem Ämmital.', 'Abgeleitet von der originalen Militär-Chässchnitte aus dem Armeekochbuch.'] },
  { slug: 'pizzaschnitte', kat: 'snacks', name: 'Pizzaschnitte', bild: 'pizzaschnitte',
    text: ['Weil unsere Chässchnitten so beliebt sind, haben wir nachgezogen: die Pizzaschnitte. Chüschtig, aromatisch, eifach guet!'] },
  { slug: 'schnitzelbrot', kat: 'snacks', name: 'Schnitzelbrot', bild: 'schnitzelbrot',
    text: ['Saftig und beliebt: Pariser Brötli mit Tartarsauce und Pouletschnitzel.'] },
  { slug: 'panini', kat: 'snacks', name: 'Panini', bild: 'panini',
    text: ['Der Klassiker – am besten warm geniessen. Helles Paninibrötli mit Basilikumpesto, Rohschinken und Mozzarella.', 'Auch als Hawaii mit Schinken, Ananas und Käse erhältlich.'] },
  { slug: 'waehen', kat: 'snacks', name: 'Wähen', bild: 'waehen',
    text: ['Alle unsere Wäheli – ob süss oder salzig – backen wir mit UrDinkel und ohne Weizen.'] },
  // SÜSSES
  { slug: 'diverse-berliner', kat: 'suesses', name: 'Berliner', bild: 'diverse-berliner',
    text: ['Täglich frisch gebacken in den Sorten Himbeer-Johannisbeer, Schoggi, Apfel-Nuss, Aprikose und Vanille.'] },
  { slug: 'nussgipfel', kat: 'suesses', name: 'Nussgipfel', bild: 'nussgipfel',
    text: ['Hausgemachte Nussmasse in Blätterteig. Der Bäckerklassiker – einfach, aber gut.'] },
  { slug: 'mandelgipfel', kat: 'suesses', name: 'Mandelgipfel', bild: 'mandelgipfel',
    text: ['Hausgemachte Mandelmasse in Blätterteig, garniert mit Mandelstreuseln.'] },
  { slug: 'aprikosen-jalousien', kat: 'suesses', name: 'Aprikosen-Jalousien', bild: 'aprikosen-jalousien',
    text: ['Blätterteig mit Vanillecreme und Aprikosen, vollendet mit Staubzucker.'] },
  { slug: 'apfelstrudel', kat: 'suesses', name: 'Apfelstrudel', bild: 'apfelstrudel',
    text: ['Hausgemachte Apfelmasse in Blätterteig.'] },
  { slug: 'halbmoend', kat: 'suesses', name: 'Halbmönd', bild: 'halbmoend',
    text: ['Wer kennt sie nicht? Unsere sehr gefragte Alternative zu klassischen Studentenschnitten.'] },
  { slug: 'quarkini', kat: 'suesses', name: 'Quarkini', bild: 'quarkini',
    text: ['Fein ausgebackene Quarkmasse mit Zimt und Zucker – seit Jahren eines der beliebtesten Süssgebäcke unserer Kundschaft.'] },
  { slug: 'herznascherli', kat: 'suesses', name: 'Herznascherli', bild: 'herznascherli',
    text: ['Feinstes Mandelgebäck in verschiedenen Aromen – ideal für zwischendurch.'] },
  { slug: 'magenbrot', kat: 'suesses', name: 'Magenbrot', bild: 'magenbrot',
    text: ['Wie an der Chilbi darf auch bei uns das Magenbrot nicht fehlen: Lebkuchengebäck mit Schokoladenzuckerguss nach Hausrezept.', 'Als Mitbringsel oder zum direkten Geniessen – en Guete!'] },
];

export const kundenkarte = {
  stufen: [
    { laden: 50, bonus: '2.50', pct: 5 },
    { laden: 100, bonus: '6.00', pct: 6 },
    { laden: 200, bonus: '16.00', pct: 8 },
    { laden: 300, bonus: '30.00', pct: 10 },
  ],
  start: '5.–',
};
