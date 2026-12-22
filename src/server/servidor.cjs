'use strict';
const http=require('node:http'), os=require('node:os'), fs=require('node:fs');
const {randomUUID,randomInt}=require('node:crypto');
const {WebSocketServer}=require('../../vendor/ws');
const qr=require('../../vendor/qr/qrcode');
const engine=require('../game/game');
const port=Number(process.env.PORT||8080);
const addresses=Object.values(os.networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal).map(n=>n.address);
const hosts=new Set(['127.0.0.1','localhost',...addresses].map(ip=>ip+':'+port));
const links=(addresses.length?addresses:['127.0.0.1']).map(ip=>'http://'+ip+':'+port+'/sala');
const root = require('node:path').resolve(__dirname, '../..');
const assets=new Map();
for(const file of [
  'index.html', 'src/game/game.js', 'src/client/lobby.js',
  'src/client/styles/base.css', 'src/client/styles/mobile.css', 'src/client/styles/lobby.css'
]){
  assets.set('/'+file,[file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html',fs.readFileSync(root+'/'+file)]);
}
links.forEach((link,i)=>{
  const code=qr(0,'M');
  code.addData(link); code.make();
  assets.set('/qr/'+i,['image/svg+xml',code.createSvgTag(5,20)]);
});
const server=http.createServer((req,res)=>{
  const path=req.url.split('?')[0];
  const asset=assets.get(['/','/sala'].includes(path)?'/index.html':path);
  if(!hosts.has(req.headers.host)||req.method!=='GET'||!asset){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':asset[0]+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'});
  res.end(asset[1]);
});
const ws=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
server.on('upgrade',(req,socket,head)=>{
  if(req.url!=='/play'||!hosts.has(req.headers.host)||req.headers.origin!=='http://'+req.headers.host||ws.clients.size>=16) return socket.destroy();
  ws.handleUpgrade(req,socket,head,s=>ws.emit('connection',s));
});

const room=require('./room.js')(engine,links,randomUUID,randomInt);
ws.on('connection',s=>{
  s.alive=true;
  s.on('error',()=>s.terminate());
  s.on('pong',()=>{s.alive=true;if(s.member)s.member.ping=Date.now()-s.sent});
  s.on('close',()=>{room.closed(s)});
  s.on('message',raw=>room.messageFrom(s,raw));
});
setInterval(()=>{
  for(const s of ws.clients){
    if(!s.alive||!s.member){s.terminate();continue}
    s.alive=false;s.sent=Date.now();s.ping();
  }
  room.refresh();
},3000);
server.listen(port,'0.0.0.0',()=>{
  const url='http://localhost:'+port;
  console.log('Computador',url,'\nConvites',links.join(' ou '),'\nCtrl+C encerra a sala.');
});
