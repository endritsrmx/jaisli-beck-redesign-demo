import { chromium } from 'playwright';
const [,, w='1440', h='900', out='/home/claude/work/fr', times='0.5,1.2,1.7,2.3,2.7,3.3,3.8,4.1,4.5,4.9'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h }, locale: 'de-CH' });
const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
await p.goto('http://localhost:8765/jaisli-beck-redesign-demo/?capture=1', { waitUntil: 'networkidle' });
await p.waitForFunction(() => window.__jbIntro);
for (const t of times.split(',')) { await p.evaluate((t) => window.__jbIntro.seek(+t), t); await p.waitForTimeout(80); await p.screenshot({ path: `${out}-${t}.png` }); }
console.log('dur', await p.evaluate(()=>window.__jbIntro.duration), errs);
await b.close();
