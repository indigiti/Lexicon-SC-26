import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('release/public');
const prefix='/lexiconschoolgroup/';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.pdf':'application/pdf'};
http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  const rel=decodeURIComponent(url.pathname.slice(prefix.length));
  if(!/^(webhdp|webwag|webkln)(\/|$)/.test(rel)){res.writeHead(404).end();return;}
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)||rel.split('/').some(s=>s.startsWith('.'))){res.writeHead(403).end();return;}
  if(/\/api\/integration-config\.php$/.test(rel)){
   const campus=rel.split('/')[0];
   const config=JSON.parse(fs.readFileSync(path.join(root,campus,'api/integration-defaults.json'),'utf8'));
   res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({revision:0,config,productionScrmApproved:false}));return;
  }
  const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
  if(!fs.existsSync(target)||!fs.statSync(target).isFile()||!mime[path.extname(target)]||target.includes('/api/')){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(target)]});fs.createReadStream(target).pipe(res);
 }catch{res.writeHead(400).end();}
}).listen(8765,'127.0.0.1',()=>console.log('Static campus QA server ready'));
