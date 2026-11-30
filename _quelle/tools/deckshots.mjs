import { chromium } from 'playwright'; import fs from 'fs';
const B='http://localhost:8766/jaisli-beck-redesign-demo/'; const OUT='/home/claude/work/deck'; fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const shots=[['home-desktop','',1440,900,2,0],['home-mobile','',390,844,3,0],['sortiment-desktop','sortiment/',1440,900,2,820],['filialen-desktop','filialen/',1440,900,2,430],['bestellen-mobile','bestellen/',390,844,3,380],['produkt-desktop','sortiment/frischmilchbutterzopf/',1440,900,2,0],['filialen-mobile','filialen/',390,844,3,560],['home-desktop-familie','',1440,900,2,3690]];
for (const [n,p,w,h,dpr,y] of shots){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,locale:'de-CH',timezoneId:'Europe/Zurich'});
  await ctx.addInitScript(()=>{ try{sessionStorage.setItem('jb-intro','1')}catch(e){} });
  const pg=await ctx.newPage(); await pg.goto(B+p,{waitUntil:'networkidle'}); await pg.waitForTimeout(1200);
  await pg.evaluate(()=>document.querySelectorAll('.fade-in').forEach(e=>e.classList.add('is-in')));
  if(y) await pg.evaluate(y=>window.scrollTo(0,y),y); await pg.waitForTimeout(500);
  await pg.screenshot({path:`${OUT}/${n}.png`}); await ctx.close();
}
await b.close(); console.log('ok');
