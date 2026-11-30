# Quellcode der Demo

`src/data.mjs` ist die einzige Datenquelle (Filialen, Öffnungszeiten, Produkte, Kundenkarte). `src/build.mjs` erzeugt daraus alle Seiten.

```bash
npm install
node tools/assets.mjs   # Vendor-Skripte, Icons, Minifizieren
node src/build.mjs      # Seiten erzeugen (Pfade im Skript anpassen)
node tools/video.mjs    # Intro als MP4/WebM exportieren (Playwright + ffmpeg)
```

Die Pfade in den Skripten zeigen auf die Arbeitsumgebung von endrIT (`/home/claude/...`) und sind vor dem Einsatz anzupassen.
