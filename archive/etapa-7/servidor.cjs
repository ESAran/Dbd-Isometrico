// Uma única sala privada para a rede doméstica. Sem dependências externas.
const http = require('node:http');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const game = require('./game.js');
const port = 8080;
const files = new Map([['/sala',['index.html','text/html']],['/game.js',['game.js','text/javascript']],['/mobile.css',['mobile.css','text/css']]]);
const addresses = Object.values(os.networkInterfaces()).flat()
  .filter(n=>n.family==='IPv4' && !n.internal).map(n=>n.address);
const hosts = new Set(['localhost','127.0.0.1',...addresses].map(ip=>ip+':'+port));
const server = http.createServer(async (req,res)=>{
  const host=req.headers.host;
  const fail=code=>{res.writeHead(code);res.end()};
  if (!hosts.has(host) || (req.headers.origin && req.headers.origin!=='http://'+host)) return fail(403);
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Frame-Options','DENY');
  if (req.method==='GET' && req.url==='/') {res.writeHead(302,{Location:'/sala'});return res.end()}
  if (req.method==='GET' && files.has(req.url)) {
    const [file,type]=files.get(req.url);
    res.setHeader('Content-Type',type+'; charset=utf-8');
    return res.end(fs.readFileSync(path.join(__dirname,file)));
  }
  if (req.method!=='POST'||req.url!=='/tick'||req.headers['content-type']!=='application/json') return fail(404);
  try {
    let body='';
    for await (const chunk of req) {
      body+=chunk;
      if(body.length>2048) return fail(413);
    }
    const result=game.handle(JSON.parse(body));
    if (!result) return fail(409);
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify(result));
  } catch {fail(400)}
});
server.listen(port,'0.0.0.0',()=>{
  console.log('Computador   http://localhost:8080/sala');
  for(const ip of addresses) console.log('Rede local   http://'+ip+':8080/sala');
  console.log('Ctrl+C encerra a sala.');
  let last=performance.now();
  setInterval(()=>{
    const now=performance.now();
    game.tick(Math.min(.06,(now-last)/1000));
    last=now;
  },1000/60);
});
