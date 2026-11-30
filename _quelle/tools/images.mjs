import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const RAW='/home/claude/work/raw', OUT='/home/claude/site/assets/img';
fs.mkdirSync(OUT+'/produkte',{recursive:true});
const trimDark=['jaisli-burger','quarkini','reback-brot','landanzeigerbrot'];
const meta={};
for (const f of fs.readdirSync(RAW)) {
  const name=f.replace('.png',''); let img=sharp(path.join(RAW,f));
  if (trimDark.includes(name)) img=sharp(await img.trim({background:'#000000',threshold:40}).toBuffer());
  const buf=await img.toBuffer(); const m=await sharp(buf).metadata();
  const dir = ['team-ueber-uns','hintergrund-dsc7950'].includes(name)? OUT : OUT+'/produkte';
  const widths=[480,960,1400].filter(w=>w<=m.width); if(!widths.includes(m.width)&&m.width<1400) widths.push(m.width);
  for (const w of widths){
    const r=sharp(buf).resize({width:w});
    await r.clone().avif({quality:50,effort:6}).toFile(`${dir}/${name}-${w}.avif`);
    await r.clone().webp({quality:72}).toFile(`${dir}/${name}-${w}.webp`);
    if (w===Math.min(960,m.width)||w===960) await r.clone().jpeg({quality:78,mozjpeg:true}).toFile(`${dir}/${name}-${w}.jpg`);
  }
  meta[name]={w:m.width,h:m.height,widths};
}
fs.writeFileSync('/home/claude/work/imgmeta.json',JSON.stringify(meta,null,1));
// logo
const L='/home/claude/paket/logo/jaisli-beck-logo.png'; const LO='/home/claude/site/assets/logo';
fs.mkdirSync(LO,{recursive:true});
for (const w of [300,600,900]) { await sharp(L).resize({width:w}).png({compressionLevel:9,palette:false}).toFile(`${LO}/jaisli-beck-logo-${w}.png`); await sharp(L).resize({width:w}).webp({quality:90,alphaQuality:100}).toFile(`${LO}/jaisli-beck-logo-${w}.webp`);}
fs.copyFileSync(L, `${LO}/jaisli-beck-logo-original-2953x715.png`);
const S='/home/claude/paket/logo/abgeleitet/jaisli-beck-siegel-60-jahre-ausschnitt.png';
for (const w of [160,320]) await sharp(S).resize({width:w}).webp({quality:90}).toFile(`${LO}/siegel-60-jahre-${w}.webp`);
await sharp(S).resize({width:320}).png().toFile(`${LO}/siegel-60-jahre-320.png`);
console.log(JSON.stringify(meta).slice(0,300));
