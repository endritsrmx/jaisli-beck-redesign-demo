window.JB_FILIALEN=[{"id":"buchs-keiserpark","nr":1,"name":"Buchs Keiserpark","kurz":"Buchs","street":"Mitteldorfstrasse 96","zip":"5033","city":"Buchs","phone":"062 836 10 36","fax":"062 836 10 37","hours":{"mofr":["06:00","18:30"],"sa":["06:00","15:00"]},"lat":47.3905,"lng":8.0795,"order":true},{"id":"graben-aarau","nr":2,"name":"Graben Aarau","kurz":"Aarau","street":"Graben 18","zip":"5000","city":"Aarau","phone":"062 836 10 35","hours":{"mofr":["07:00","18:30"],"sa":["07:00","17:00"]},"lat":47.3925,"lng":8.0447,"order":true},{"id":"z-hunzi","nr":3,"name":"z’Hunzi","kurz":"Hunzenschwil","street":"Hauptstrasse 26","zip":"5502","city":"Hunzenschwil","phone":"062 836 10 30","hours":{"mofr":["06:00","18:30"],"sa":["06:00","15:00"]},"lat":47.3847,"lng":8.1215,"order":true},{"id":"z-muhe","nr":4,"name":"z’Muhe","kurz":"Muhen","street":"Hauptstrasse 51","zip":"5037","city":"Muhen","phone":"062 823 13 30","hours":{"mofr":["06:15","18:30"],"sa":["06:15","15:00"]},"lat":47.337,"lng":8.056,"order":true},{"id":"z-deischbere","nr":5,"name":"z’Deischbere","kurz":"Densbüren","street":"Hauptstrasse 8","zip":"5026","city":"Densbüren","phone":"062 823 13 32","hours":{"mofr":["05:30","18:30"],"sa":["05:30","15:00"]},"lat":47.454,"lng":8.053,"order":true}];
/* Jaisli-Beck – Interaktionen (ohne Abhängigkeiten). FILIALEN wird beim Build eingesetzt. */
(function () {
  'use strict';
  var F = window.JB_FILIALEN || [];
  var CUTOFF = 17; // Bestellschluss 17:00 Uhr am Vortag
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---- Zeit in Zürich (unabhängig von der Geräte-Zeitzone) ----
  function zurichNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return new Date(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute);
    } catch (e) { return new Date(); }
  }
  var toMin = function (t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; };
  function hoursFor(f, d) { var w = d.getDay(); if (w === 0) return null; return w === 6 ? f.hours.sa : f.hours.mofr; }

  // ---- Menü ----
  var menuBtn = $('.hd__menu'), nav = $('#hauptnav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { menuBtn.click(); menuBtn.focus(); }
    });
  }

  // ---- Status «Jetzt geöffnet» ----
  function statusOf(f) {
    var now = zurichNow(), h = hoursFor(f, now), m = now.getHours() * 60 + now.getMinutes();
    if (h && m >= toMin(h[0]) && m < toMin(h[1])) return { open: true, text: 'Jetzt geöffnet · bis ' + h[1] };
    // nächste Öffnung
    for (var i = 0; i < 8; i++) {
      var d = new Date(now); d.setDate(d.getDate() + i); var hh = hoursFor(f, d);
      if (!hh) continue;
      if (i === 0 && m >= toMin(hh[0])) continue;
      var tag = i === 0 ? 'heute' : i === 1 ? 'morgen' : TAGE[d.getDay()];
      return { open: false, text: 'Geschlossen · öffnet ' + tag + ' ' + hh[0] };
    }
    return { open: false, text: 'Geschlossen' };
  }
  function paintStatus() {
    F.forEach(function (f) {
      var s = statusOf(f);
      $$('[data-status="' + f.id + '"]').forEach(function (el) {
        el.textContent = s.text; el.classList.toggle('status--offen', s.open); el.classList.toggle('status--zu', !s.open);
      });
    });
  }
  paintStatus(); setInterval(paintStatus, 60000);

  // ---- Einblenden ----
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.fade-in').forEach(function (el) { io.observe(el); });
  } else { $$('.fade-in').forEach(function (el) { el.classList.add('is-in'); }); }

  // ---- Filialfinder ----
  var finder = $('#finder');
  if (finder) {
    var q = $('#finder-q'), onlyOpen = $('#finder-open'), count = $('#finder-count'), items = $$('.fil', finder), pins = $$('.plan__pin', finder);
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ''); };
    function filter() {
      var term = norm(q.value.trim()), n = 0;
      items.forEach(function (li) {
        var f = F.filter(function (x) { return x.id === li.dataset.id; })[0];
        var ok = (!term || norm(li.dataset.search).indexOf(term) > -1) && (!onlyOpen.checked || statusOf(f).open);
        li.hidden = !ok; if (ok) n++;
        var pin = $('[data-pin="' + li.dataset.id + '"]', finder); if (pin) pin.style.opacity = ok ? 1 : .25;
      });
      count.textContent = n === 1 ? '1 Filiale' : n + ' Filialen';
    }
    q.addEventListener('input', filter); onlyOpen.addEventListener('change', filter);
    function activate(id, scroll) {
      items.forEach(function (li) { li.classList.toggle('is-active', li.dataset.id === id); });
      pins.forEach(function (p) { p.classList.toggle('is-active', p.dataset.pin === id); });
      var li = $('#' + id); if (li && scroll) { li.hidden = false; li.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      if (mapFrame) mapFrame.src = mapUrl(id);
    }
    pins.forEach(function (p) {
      p.addEventListener('click', function () { finder.dataset.view = 'liste'; syncView(); activate(p.dataset.pin, true); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.dispatchEvent(new Event('click')); } });
    });
    items.forEach(function (li) { li.addEventListener('mouseenter', function () { pins.forEach(function (p) { p.classList.toggle('is-active', p.dataset.pin === li.dataset.id); }); }); });
    // Ansicht Liste/Karte (mobil)
    var vbtns = $$('.finder__viewtoggle button', finder);
    function syncView() { vbtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === finder.dataset.view)); }); }
    vbtns.forEach(function (b) { b.addEventListener('click', function () { finder.dataset.view = b.dataset.view; syncView(); }); });
    // Standort: nur lokal im Browser, keine Übermittlung
    var geoBtn = $('#finder-geo'), hint = $('#finder-geo-hint');
    geoBtn.addEventListener('click', function () {
      if (!navigator.geolocation) { hint.hidden = false; hint.textContent = 'Ihr Browser unterstützt die Standortabfrage nicht.'; return; }
      hint.hidden = false; hint.textContent = 'Standort wird ermittelt … (bleibt in Ihrem Browser)';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var la = pos.coords.latitude, lo = pos.coords.longitude, R = 6371, rad = Math.PI / 180;
        var list = items.map(function (li) {
          var dLa = (li.dataset.lat - la) * rad, dLo = (li.dataset.lng - lo) * rad;
          var a = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(la * rad) * Math.cos(li.dataset.lat * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
          var km = 2 * R * Math.asin(Math.sqrt(a)); $('[data-dist]', li).textContent = 'ca. ' + km.toFixed(1).replace('.', ',') + ' km Luftlinie'; return { li: li, km: km };
        }).sort(function (x, y) { return x.km - y.km; });
        var ol = $('#finder-list'); list.forEach(function (x) { ol.appendChild(x.li); });
        hint.textContent = 'Sortiert nach Entfernung. Nächste Filiale: ' + $('h3', list[0].li).textContent + '.';
        activate(list[0].li.dataset.id, true);
      }, function () { hint.textContent = 'Der Standort konnte nicht ermittelt werden. Bitte geben Sie einen Ort ein.'; }, { timeout: 8000, maximumAge: 600000 });
    });
    // Google Maps erst nach Klick
    var mapFrame = null;
    function mapUrl(id) {
      var f = F.filter(function (x) { return x.id === id; })[0] || F[0];
      return 'https://maps.google.com/maps?q=' + encodeURIComponent('Jaisli-Beck ' + f.street + ', ' + f.zip + ' ' + f.city) + '&z=14&output=embed';
    }
    $('#map-load').addEventListener('click', function () {
      var plan = $('#plan'); mapFrame = document.createElement('iframe');
      mapFrame.className = 'mapframe'; mapFrame.title = 'Google Maps: Jaisli-Beck Filiale'; mapFrame.loading = 'lazy';
      mapFrame.referrerPolicy = 'no-referrer-when-downgrade';
      var active = $('.fil.is-active', finder); mapFrame.src = mapUrl(active ? active.dataset.id : F[0].id);
      plan.innerHTML = ''; plan.appendChild(mapFrame);
      $('#mapconsent').innerHTML = '<p>Google Maps ist geladen. Wählen Sie eine Filiale in der Liste, um sie auf der Karte zu zeigen.</p>';
      items.forEach(function (li) { li.addEventListener('click', function (e) { if (!e.target.closest('a')) activate(li.dataset.id, false); }); });
    });
    if (location.hash) { var id = location.hash.slice(1); if ($('#' + id) && $('#' + id).classList.contains('fil')) activate(id, false); }
  }

  // ---- Formulare ----
  function fmtDate(d) { return TAGE[d.getDay()] + ', ' + d.getDate() + '. ' + MONATE[d.getMonth()] + ' ' + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function earliestPickup() {
    var now = zurichNow(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    d.setDate(d.getDate() + (now.getHours() >= CUTOFF ? 2 : 1));
    while (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d;
  }

  function fieldOf(el) { return el.closest('.field') || el.closest('fieldset'); }
  function setErr(el, bad) { var f = fieldOf(el); if (!f) return; f.classList.toggle('has-error', bad); el.setAttribute('aria-invalid', bad ? 'true' : 'false'); var e = f.querySelector('.field__error'); if (e) { if (!e.id) e.id = (el.id || el.name) + '-err'; if (bad) el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '').replace(e.id, '') + ' ' + e.id).trim()); } }

  var bf = $('#bestellform');
  if (bf) {
    var sel = $('#b-filiale', bf), dat = $('#b-datum', bf), zeit = $('#b-zeit', bf), txt = $('#b-text', bf), cnt = $('#b-text-count');
    var early = earliestPickup(); dat.min = iso(early);
    var max = new Date(early); max.setDate(max.getDate() + 60); dat.max = iso(max);
    $('#next-pickup').textContent = 'Wenn Sie jetzt bestellen, können Sie frühestens am ' + fmtDate(early) + ' abholen.';
    var params = new URLSearchParams(location.search);
    if (params.get('filiale')) sel.value = params.get('filiale');
    if (params.get('produkt')) { txt.value = '1 × ' + params.get('produkt') + '\n'; }
    function fillTimes() {
      var f = F.filter(function (x) { return x.id === sel.value; })[0];
      zeit.innerHTML = '';
      if (!f || !dat.value) { zeit.disabled = true; zeit.add(new Option('Zuerst Filiale und Datum wählen', '')); return; }
      var d = new Date(dat.value + 'T12:00'); var h = hoursFor(f, d);
      if (!h) { zeit.disabled = true; zeit.add(new Option('Sonntag geschlossen – anderes Datum wählen', '')); return; }
      zeit.disabled = false; zeit.add(new Option('Bitte Zeit wählen …', ''));
      for (var m = Math.ceil(toMin(h[0]) / 30) * 30; m <= toMin(h[1]) - 30; m += 30) {
        var t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
        zeit.add(new Option('ca. ' + t + ' Uhr', t));
      }
    }
    sel.addEventListener('change', fillTimes); dat.addEventListener('change', fillTimes); fillTimes();
    var upd = function () { cnt.textContent = txt.value.length; }; txt.addEventListener('input', upd); upd();
  }

  function validateDate(el) {
    if (!el.value) return false;
    var d = new Date(el.value + 'T12:00'); if (isNaN(d)) return false;
    if (d.getDay() === 0) { el.closest('.field').querySelector('.field__error').textContent = 'Sonntags sind unsere Filialen geschlossen. Bitte wählen Sie Montag bis Samstag.'; return false; }
    var e = earliestPickup();
    if (d < e) { el.closest('.field').querySelector('.field__error').textContent = 'Bestellschluss ist ' + CUTOFF + ':00 Uhr am Vortag. Frühestes Abholdatum: ' + fmtDate(e) + '.'; return false; }
    if (el.max && el.value > el.max) { el.closest('.field').querySelector('.field__error').textContent = 'Bitte wählen Sie ein Datum innerhalb der nächsten 60 Tage.'; return false; }
    return true;
  }

  $$('form[data-form]').forEach(function (form) {
    var status = $('.form__status', form), danke = $('#' + form.id + '-danke');
    function check(el) {
      var bad = false;
      if (el.type === 'date') bad = !validateDate(el);
      else if (el.type === 'radio') bad = el.required && !$$('input[name="' + el.name + '"]', form).some(function (r) { return r.checked; });
      else bad = !el.checkValidity() || (el.required && !el.value.trim() && el.type !== 'checkbox');
      setErr(el, bad); return !bad;
    }
    $$('input, select, textarea', form).forEach(function (el) {
      if (el.name === 'firma_hp') return;
      el.addEventListener('blur', function () { if (el.value || fieldOf(el).classList.contains('has-error')) check(el); });
      el.addEventListener('change', function () { if (fieldOf(el) && fieldOf(el).classList.contains('has-error')) check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.firma_hp && form.firma_hp.value) return; // Honeypot
      var fields = $$('input, select, textarea', form).filter(function (el) { return el.name !== 'firma_hp' && (el.required || el.type === 'date') && !el.disabled || (el.id === 'b-zeit'); });
      var bad = fields.filter(function (el) { return !check(el); });
      if (bad.length) {
        status.className = 'form__status is-error';
        status.innerHTML = '<strong>Bitte prüfen Sie ' + (bad.length === 1 ? 'ein Feld' : bad.length + ' Felder') + '.</strong> Die markierten Angaben fehlen oder sind ungültig.';
        bad[0].focus(); return;
      }
      status.className = 'form__status'; status.textContent = '';
      if (form.dataset.echt) { form.submit(); return; } // WordPress: echter Versand an admin-post.php
      var sum = danke && $('[data-summary]', danke);
      if (sum) {
        var fd = new FormData(form), filiale = F.filter(function (x) { return x.id === fd.get('filiale'); })[0];
        var rows = [['Name', [fd.get('anrede'), fd.get('vorname'), fd.get('nachname')].filter(Boolean).join(' ')], ['Abholort', filiale ? filiale.name + ', ' + filiale.street + ', ' + filiale.city : ''], ['Abholung', fmtDate(new Date(fd.get('datum') + 'T12:00')) + ', ca. ' + fd.get('zeit') + ' Uhr'], ['Bestellung', fd.get('bestellung')]];
        sum.innerHTML = rows.map(function (r) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; return dt.outerHTML + dd.outerHTML; }).join('');
      }
      form.hidden = true; danke.classList.add('is-visible'); danke.focus();
    });
  });
})();
