// Exportiert die Intro-Animation Bild für Bild (30 fps) und setzt sie mit ffmpeg zu MP4/WebM zusammen.
import { chromium } from 'playwright'; import fs from 'fs'; import { execSync } from 'child_process';
const OUT='/home/claude/site/assets/video'; fs.mkdirSync(OUT,{recursive:true});
const formats=[{w:1080,h:1350,name:'jaisli-beck-intro-1080x1350'},{w:1920,h:1080,name:'jaisli-beck-intro-1920x1080'}];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for (const f of formats){
  const dir=`/tmp/frames-${f.name}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir);
  const p=await b.newPage({viewport:{width:f.w,height:f.h},deviceScaleFactor:1});
  await p.goto('http://localhost:8766/jaisli-beck-redesign-demo/?capture=1',{waitUntil:'networkidle'});
  await p.waitForFunction(()=>window.__jbIntro);
  await p.addStyleTag({content:'#intro-skip{display:none!important}'});
  const end=4.2, fps=30; let i=0;
  for(let t=0;t<=end+1e-6;t+=1/fps){ await p.evaluate(t=>window.__jbIntro.seek(t),t); await p.screenshot({path:`${dir}/f${String(i++).padStart(4,'0')}.png`}); }
  for(let k=0;k<30;k++) fs.copyFileSync(`${dir}/f${String(i-1).padStart(4,'0')}.png`,`${dir}/f${String(i++).padStart(4,'0')}.png`);
  execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/f%04d.png -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart ${OUT}/${f.name}.mp4`);
  execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/f%04d.png -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -deadline good -cpu-used 4 -pix_fmt yuv420p ${OUT}/${f.name}.webm`);
  // Standbilder für die Präsentation
  for (const [t,n] of [[0.55,'1-teig'],[1.6,'2-einschnitt'],[2.6,'3-herz'],[4.15,'4-marke']]) { await p.evaluate(t=>window.__jbIntro.seek(t),t); await p.screenshot({path:`${OUT}/still-${f.w}x${f.h}-${n}.png`}); }
  await p.close(); console.log(f.name, i, 'frames');
}
await b.close();
