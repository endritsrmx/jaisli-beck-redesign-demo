import fs from 'fs'; import sharp from 'sharp';
import { filialen } from '../src/data.mjs';
const S='/home/claude/site/assets';
fs.mkdirSync(S+'/js/vendor',{recursive:true}); fs.mkdirSync(S+'/icons',{recursive:true});
for (const f of ['gsap.min.js','MorphSVGPlugin.min.js','DrawSVGPlugin.min.js']) fs.copyFileSync('node_modules/gsap/dist/'+f, S+'/js/vendor/'+f);
fs.writeFileSync(S+'/js/site.js', 'window.JB_FILIALEN='+JSON.stringify(filialen)+';\n'+fs.readFileSync('src/site.js','utf8'));
fs.copyFileSync('src/intro.js', S+'/js/intro.js');
const red=fs.readFileSync('/home/claude/work/heart-red.txt','utf8'), dark=fs.readFileSync('/home/claude/work/heart-dark.txt','utf8');
const fav=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="616 -18 304 254"><path fill="#131515" fill-rule="evenodd" d="${dark.split(/(?=M)/)[0]}"/><path fill="#DB2920" fill-rule="evenodd" d="${red}"/></svg>`;
fs.writeFileSync(S+'/icons/favicon.svg', fav);
await sharp(Buffer.from(fav)).resize(32,32,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toFile(S+'/icons/favicon-32.png');
const apple=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="560 -76 416 416"><rect x="560" y="-76" width="416" height="416" fill="#fff"/><path fill="#131515" fill-rule="evenodd" d="${dark.split(/(?=M)/)[0]}"/><path fill="#DB2920" fill-rule="evenodd" d="${red}"/></svg>`;
await sharp(Buffer.from(apple)).resize(180,180).png().toFile(S+'/icons/apple-touch-icon.png');
// Lizenzen
fs.mkdirSync(S+'/fonts',{recursive:true});
fs.copyFileSync('node_modules/@fontsource-variable/source-serif-4/LICENSE', S+'/fonts/LICENSE-SourceSerif4-OFL.txt');
fs.copyFileSync('node_modules/@fontsource/barlow-semi-condensed/LICENSE', S+'/fonts/LICENSE-BarlowSemiCondensed-OFL.txt');
console.log('ok');
// Minifizieren
import { buildSync } from 'esbuild';
fs.copyFileSync('src/jaisli.css', S+'/css/jaisli.css');
buildSync({ entryPoints: ['src/jaisli.css'], outfile: S+'/css/jaisli.min.css', minify: true });
buildSync({ entryPoints: [S+'/js/site.js'], outfile: S+'/js/site.min.js', minify: true, allowOverwrite: true, target: 'es2018' });
buildSync({ entryPoints: [S+'/js/intro.js'], outfile: S+'/js/intro.min.js', minify: true, allowOverwrite: true, target: 'es2018' });
console.log('minified');
