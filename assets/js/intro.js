/* Intro «Beck mit Herz» – aus Brot wird ein Herz, aus dem Herz wird die Marke.
   GSAP 3 + MorphSVGPlugin + DrawSVGPlugin (seit GSAP 3.13 kostenlos, Standard-Lizenz von GSAP).
   Modi (gesetzt im <head>): full | short (2. Besuch in der Session) | reduced (prefers-reduced-motion) | capture (Videoexport) */
(function () {
  'use strict';
  var html = document.documentElement, mode = html.dataset.intro || 'full';
  var intro = document.getElementById('intro');
  if (!intro) return;
  var stage = document.getElementById('intro-stage');
  var svg = document.getElementById('intro-logo');
  var hdLogo = document.getElementById('hd-logo');
  var main = document.getElementById('inhalt') || document.getElementById('content') || document.querySelector('main');
  if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  var panels = intro.querySelectorAll('.intro__panel');
  var seit = intro.querySelector('.intro__seit');
  var done = false;

  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('jb-intro', '1'); } catch (e) {}
    html.classList.remove('intro-play');
    intro.parentNode && intro.parentNode.removeChild(intro);
    document.querySelectorAll('.hero-stagger, #hero-media').forEach(function (el) { el.style.cssText = ''; });
    if (main && mode !== 'capture') main.focus({ preventScroll: true });
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Tab') return; skip(); }
  var tl = null;
  function skip() { if (mode === 'capture') return; if (tl) tl.progress(1); finish(); }

  if (!window.gsap || !svg || !stage) { finish(); return; }
  var gsap = window.gsap;
  if (window.MorphSVGPlugin) gsap.registerPlugin(window.MorphSVGPlugin);
  if (window.DrawSVGPlugin) gsap.registerPlugin(window.DrawSVGPlugin);

  document.getElementById('intro-skip').addEventListener('click', skip);
  intro.addEventListener('pointerdown', function (e) { if (!e.target.closest('#intro-skip')) skip(); });
  document.addEventListener('keydown', onKey);

  var q = function (id) { return document.getElementById(id); };
  var art = q('intro-art'), bread = q('intro-bread'), crumb = q('intro-crumb'), cut = q('intro-cut'), flour = q('intro-flour');
  var heartFill = q('intro-heartfill'), fillRect = q('fill-rect');
  var gJ = q('lg-jaisli'), gB = q('lg-beck'), gC = q('lg-claim'), gH = q('lg-heart');
  gJ.setAttribute('clip-path', 'url(#clip-jaisli)');
  gB.setAttribute('clip-path', 'url(#clip-beck)');
  gC.setAttribute('clip-path', 'url(#clip-claim)');
  gsap.set(gH, { opacity: 0 });

  // Geometrie
  var vw = window.innerWidth, vh = window.innerHeight;
  var w = stage.offsetWidth, h = stage.offsetHeight, u = w / 2953;
  gsap.set(stage, { x: -w / 2, y: -h / 2 });
  var flipTarget = function () {
    var r = hdLogo.getBoundingClientRect();
    return { x: r.left - vw / 2, y: r.top - vh / 2, scale: r.width / w };
  };

  // Kurzversion / reduzierte Bewegung: nur Logo-Fade
  if (mode === 'short' || mode === 'reduced') {
    var ft = flipTarget();
    gsap.set(art, { opacity: 0 }); gsap.set(gH, { opacity: 1 });
    [gJ, gB, gC].forEach(function (g) { g.removeAttribute('clip-path'); });
    gsap.set(stage, { x: ft.x, y: ft.y, scale: ft.scale, opacity: 1 });
    var dur = mode === 'reduced' ? 0.4 : 0.6;
    gsap.to(panels, { opacity: 0, duration: dur, ease: 'power1.out' });
    gsap.to(stage, { opacity: 1, duration: dur, onComplete: finish });
    return;
  }

  // Volle Version
  var s0 = Math.min((Math.min(vw, vh) * 0.34) / u / 217, (vw * 0.72) / u / 344);
  gsap.set(art, { svgOrigin: '768 120', x: 1476.5 - 768, y: 358 - 120, scale: s0 });
  gsap.set([bread, crumb, cut], { drawSVG: '0%' });
  gsap.set(heartFill, { opacity: 1 });
  gsap.set('.hero-stagger', { opacity: 0, y: 16 });
  gsap.set('#hero-media', { scale: 1.06, transformOrigin: '60% 50%' });

  tl = gsap.timeline({ paused: mode === 'capture', onComplete: finish, defaults: { ease: 'power2.out' } });

  // 1 · Teig: Linienzeichnung
  tl.to(bread, { drawSVG: '100%', duration: 0.85, ease: 'power1.inOut' }, 0.1)
    .to(crumb, { drawSVG: '100%', duration: 0.45, ease: 'power1.inOut' }, 0.5);

  // 2 · Einschnitt, Aufgehen, Mehlstaub
  tl.to(cut, { drawSVG: '100%', duration: 0.35, ease: 'power2.out' }, 1.0)
    .to(art, { scale: s0 * 1.06, duration: 0.65, ease: 'power3.out' }, 1.25)
    .set(flour, { opacity: 1 }, 1.3)
    .fromTo(flour.querySelectorAll('circle'), { opacity: 0, y: 0 }, {
      opacity: function (i) { return 0.35 + (i % 4) * 0.12; }, y: function (i) { return -18 - (i % 5) * 9; },
      x: function (i) { return ((i % 2) ? 1 : -1) * (6 + (i % 3) * 5); }, duration: 0.7, stagger: 0.012, ease: 'power1.out',
    }, 1.3)
    .to(flour.querySelectorAll('circle'), { opacity: 0, y: '-=14', duration: 0.5, ease: 'power1.in' }, 1.95);

  // 3 · Herz: Morph, Füllung von unten, ein Puls
  tl.to([cut, crumb], { opacity: 0, duration: 0.3 }, 2.0)
    .to(bread, { morphSVG: { shape: '#intro-heart-target', shapeIndex: 'auto' }, duration: 0.6, ease: 'power2.inOut' }, 2.0)
    .to(art, { scale: s0, duration: 0.6, ease: 'power2.inOut' }, 2.0)
    .to(fillRect, { attr: { y: -12 }, duration: 0.42, ease: 'power1.inOut' }, 2.4)
    .to(bread, { opacity: 0, duration: 0.15 }, 2.78)
    .to(art, { scale: s0 * 1.07, duration: 0.1, ease: 'power2.out' }, 2.86)
    .to(art, { scale: s0, duration: 0.14, ease: 'power2.inOut' }, 2.96);

  // 4 · Marke: Herz an seinen Platz, Zeilen-Reveal, Claim
  tl.to(art, { x: 0, y: 0, scale: 1, duration: 0.72, ease: 'power3.inOut' }, 3.1)
    .fromTo('#rv-jaisli', { attr: { y: 740 } }, { attr: { y: -20 }, duration: 0.5, ease: 'power3.out' }, 3.35)
    .fromTo(gJ, { y: 40 }, { y: 0, duration: 0.5, ease: 'power3.out' }, 3.35)
    .fromTo('#rv-beck', { attr: { y: 740 } }, { attr: { y: -20 }, duration: 0.5, ease: 'power3.out' }, 3.55)
    .fromTo(gB, { y: 40 }, { y: 0, duration: 0.5, ease: 'power3.out' }, 3.55)
    .fromTo('#rv-claim', { attr: { y: 740 } }, { attr: { y: 590 }, duration: 0.4, ease: 'power2.out' }, 3.85)
    .fromTo(seit, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 }, 3.95);

  // 5 · Übergang: Logo fliegt in die Kopfzeile (FLIP), Ofentor öffnet sich, Hero setzt ein
  tl.to(seit, { opacity: 0, duration: 0.15 }, 4.2)
    .to(stage, {
      x: function () { return flipTarget().x; }, y: function () { return flipTarget().y; }, scale: function () { return flipTarget().scale; },
      duration: 0.62, ease: 'power3.inOut',
    }, 4.2)
    .fromTo(panels[0], { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'power3.inOut' }, 4.38)
    .fromTo(panels[1], { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.6, ease: 'power3.inOut' }, 4.38)
    .to('#hero-media', { scale: 1, duration: 0.8, ease: 'power2.out' }, 4.2)
    .to('.hero-stagger', { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' }, 4.4);

  // Für den Videoexport (Playwright): window.__jbIntro.seek(sekunden)
  if (mode === 'capture') {
    window.__jbIntro = { duration: tl.duration(), seek: function (t) { tl.seek(t, false); } };
  }
})();
