// Lokaler Testserver ähnlich GitHub Pages: gzip, Cache-Control max-age=600
import http from 'http'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const ROOT='/home/claude/site', PREFIX='/jaisli-beck-redesign-demo';
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain','.mp4':'video/mp4','.webm':'video/webm'};
http.createServer((req,res)=>{
  let u=decodeURIComponent(req.url.split('?')[0]); if(!u.startsWith(PREFIX)){res.writeHead(302,{Location:PREFIX+'/'});return res.end();}
  let f=path.join(ROOT,u.slice(PREFIX.length)); if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html');
  let code=200; if(!fs.existsSync(f)){f=path.join(ROOT,'404.html');code=404;}
  const ext=path.extname(f), type=T[ext]||'application/octet-stream'; let body=fs.readFileSync(f);
  const h={'Content-Type':type,'Cache-Control':'max-age=600'};
  if(/text|javascript|json|svg|xml/.test(type)&&/gzip/.test(req.headers['accept-encoding']||'')){body=zlib.gzipSync(body);h['Content-Encoding']='gzip';}
  res.writeHead(code,h); res.end(body);
}).listen(8766,()=>console.log('8766'));
