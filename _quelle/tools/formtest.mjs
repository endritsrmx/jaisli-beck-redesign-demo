import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await b.newPage({locale:'de-CH',timezoneId:'Europe/Zurich'}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/jaisli-beck-redesign-demo/bestellen/?filiale=z-muhe&produkt=Frischmilchbutterzopf');
await p.click('button[type=submit]'); console.log('leer:', await p.textContent('.form__status'));
console.log('vorbelegt:', await p.inputValue('#b-filiale'), JSON.stringify(await p.inputValue('#b-text')));
const min=await p.getAttribute('#b-datum','min'); console.log('min', min, await p.textContent('#next-pickup'));
await p.fill('#b-vorname','Anna'); await p.fill('#b-nachname','Muster'); await p.fill('#b-email','anna@example.ch'); await p.fill('#b-tel','079 123 45 67');
// Sonntag suchen
let d=new Date(min+'T12:00'); while(d.getDay()!==0) d.setDate(d.getDate()+1);
const iso=x=>x.toISOString().slice(0,10);
await p.fill('#b-datum',iso(d)); await p.dispatchEvent('#b-datum','change'); console.log('Sonntag Zeit-Optionen:', await p.textContent('#b-zeit'));
await p.click('button[type=submit]'); console.log('Sonntag-Fehler:', await p.textContent('#b-datum ~ .field__error'));
d.setDate(d.getDate()+6); await p.fill('#b-datum',iso(d)); await p.dispatchEvent('#b-datum','change');
const opts=await p.$$eval('#b-zeit option',o=>o.map(x=>x.value)); console.log('Samstag Muhen Zeiten', opts[1], opts[opts.length-1]);
await p.selectOption('#b-zeit',opts[3]); await p.check('input[name=verbindlich]'); await p.check('input[name=datenschutz]');
await p.click('button[type=submit]'); await p.waitForTimeout(300);
console.log('danke sichtbar:', await p.isVisible('#bestellform-danke'), (await p.textContent('[data-summary]')).slice(0,160));
console.log('errors', errs); await b.close();
