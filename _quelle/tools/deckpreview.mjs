import { chromium } from 'playwright'; import fs from 'fs';
const D='/home/claude/deckroot/project', W='/home/claude/work/deck/';
const map={'5a9a2d2f3965ac16eee1b0b894b08ed0':'alt-home-desktop.jpg','ca12db8b2276b5ce6a59c207c46a21fb':'home-desktop.jpg','03d9f0561ef24c07c268403c4e6fd690':'home-mobile.jpg','e7b494c01ab65365a8ef784a8e6655a6':'sortiment-desktop.jpg','d55fb43d9a740d41baec00305086a445':'filialen-desktop.jpg','78ad0f60592f95aa0d24e5a0d349bb5e':'filialen-mobile.jpg','d13e8060c4214e7faf0e4940f110fa64':'bestellen-mobile.jpg','52c1c7661f513b15ca4b2c77ff8c64a9':'produkt-desktop.jpg','34cbc2063d553448a4ae93abd8d3c2a0':'still-1920x1080-1-teig.jpg','b0ea7e93b634a009aaba4086e563fe8b':'still-1920x1080-2-einschnitt.jpg','387246079a41d193bd805afc7148ddad':'still-1920x1080-3-herz.jpg','25c42e1fc7d723f381299bf8e624ce5e':'still-1920x1080-4-marke.jpg','e8251f1fb030fce33c1f55f721a2b42e':'/home/claude/site/assets/logo/jaisli-beck-logo-900.png','c2cf7cc2468c03118fb0831be6c48f8c':'/home/claude/site/assets/img/produkte/1961-brot-960.jpg'};
const deck=JSON.parse(fs.readFileSync(D+'/deck.json'));const css=fs.readFileSync(D+'/deck.css','utf8');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1920,height:1080}});
const fonts=`@font-face{font-family:'Source Serif 4';src:url(file:///home/claude/site/assets/fonts/source-serif-4-latin-opsz-normal.woff2)}@font-face{font-family:'Barlow Semi Condensed';font-weight:600;src:url(file:///home/claude/site/assets/fonts/barlow-semi-condensed-latin-600-normal.woff2)}`;
for(const id of deck.order){let h=fs.readFileSync(`${D}/slides/${id}.html`,'utf8').replace(/<aside>[\s\S]*?<\/aside>/,'');
 h=h.replace(/\/_blob\/([0-9a-f]+)/g,(m,x)=>'file://'+(map[x].startsWith('/')?map[x]:W+map[x]));
 fs.writeFileSync('/tmp/s.html',`<html><head><style>${fonts}body{margin:0}section{position:relative;width:1920px;height:1080px;box-sizing:border-box;overflow:hidden}${css}*{animation:none!important}</style></head><body>${h}</body></html>`);
 await p.goto('file:///tmp/s.html');await p.waitForTimeout(250);await p.screenshot({path:`/home/claude/work/dp-${id}.png`});}
await b.close();
