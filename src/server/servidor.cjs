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

const members=new Map();
const all=()=>Array.from(members.values());
const online=()=>all().filter(c=>c.socket);
const leader=()=>online()[0];
let phase='lobby', options={...engine.defaults}, slots=[], names=[], gameId=0;
function send(s,data){
  if(s?.readyState===1 && s.bufferedAmount<65536) s.send(JSON.stringify(data));
}
function announce(){
  const roster=all().map(c=>({slot:c.slot,name:c.name,mobile:c.mobile,ready:c.ready,host:c===leader(),connected:!!c.socket,ping:c.ping}));
  for(const c of online()) send(c.socket,{type:'room',phase,roster,options,slots,names,gameId,me:c.slot,host:c===leader(),
    final:phase==='results'?engine.snapshot():null});
}
function unready(){ for(const c of all()) c.ready=false }
function lobby(){
  phase='lobby'; slots=[]; names=[]; unready();
  if(!members.size) options={...engine.defaults};
}
function remove(c){
  members.delete(c.key);
  if(!members.size) lobby();
  announce();
}
function disconnect(c,leave=false){
  c.socket=null; c.ready=false;
  if(phase==='play') engine.control(c.slot,false);
  if(leave) return remove(c);
  c.timer=setTimeout(()=>remove(c),30000);
  announce();
}
function freeSlot(){
  return [1,2,3,4,0].find(i=>i<=options.size&&!all().some(c=>c.slot===i));
}
function join(s,m){
  let c=members.get(m.key);
  if(c?.socket) c=null;
  if(!c){
    const slot=freeSlot();
    if(phase!=='lobby'||slot===undefined){
      s.close(4001,phase==='lobby'?'Sala cheia':'Aguarde o retorno ao lobby');return;
    }
    c={key:randomUUID(),slot,ready:false,mobile:!!m.mobile,name:clean(m.name)||'Visitante '+(slot+1)};
    members.set(c.key,c);
  }
  clearTimeout(c.timer);
  Object.assign(c,{socket:s,input:{},last:0,use:false});
  s.member=c;
  if(phase==='play')engine.control(c.slot,true);
  send(s,{type:'welcome',key:c.key,links});
  announce();
}
function clean(value){
  return typeof value==='string'?value.replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,18):'';
}
function begin(rematch){
  const people=all();
  if(!people.length || people.some(c=>!c.socket||(!rematch&&!c.ready))) return 'Todos precisam estar conectados e prontos.';
  if(!options.fill && (people.length<2||(!people.some(c=>!c.slot)&&!options.random&&!rematch))) return 'Escolha um assassino e um sobrevivente ou habilite bots.';
  const old=people.findIndex(c=>!c.slot);
  if((rematch&&options.rotate)||options.random){
    const next=people[rematch&&options.rotate?(old+1)%people.length:randomInt(people.length)];
    if(old>=0) people[old].slot=next.slot;
    next.slot=0;
  }
  if(!options.fill && !people.some(c=>!c.slot))return 'Selecione um assassino.';
  slots=[1,2,3,4].filter(i=>i<=options.size&&(options.fill||people.some(c=>c.slot===i)));
  names=Array.from({length:5},(_,i)=>people.find(c=>c.slot===i)?.name||'Bot '+(i||'assassino'));
  for(const c of people){ c.input={}; c.use=false }
  engine.start(options,slots,people);
  phase='play'; gameId++;
}
function change(c,m){
  if(m.type==='lobby'&&c===leader()){lobby();return}
  if(m.type==='rematch'&&phase==='results'&&c===leader())return begin(true);
  if(phase!=='lobby')return;
  if(m.type==='name') {c.name=clean(m.name)||c.name;c.ready=false}
  if(m.type==='ready')c.ready=!c.ready;
  if(m.type==='seat'){
    if(!Number.isInteger(m.slot)||m.slot<0||m.slot>options.size||all().some(p=>p.slot===m.slot)) return 'Vaga indisponível.';
    c.slot=m.slot;c.ready=false;
  }
  if(c!==leader())return;
  if(m.type==='start')return begin(false);
  if(m.type==='reset'){options={...engine.defaults};unready()}
  if(m.type==='setting' && Object.hasOwn(engine.defaults,m.key)){
    const rule=engine.rules[m.key];
    if(rule ? (!Number.isFinite(m.value)||m.value<rule[2]||m.value>rule[3]||Math.abs(m.value/rule[4]-Math.round(m.value/rule[4]))>1e-6) : typeof m.value!=='boolean') return 'Valor inválido.';
    if(m.key==='size'&&all().some(p=>p.slot>m.value)) return 'Mova os jogadores das vagas finais antes de reduzir.';
    options[m.key]=m.value;unready();
  }
}
ws.on('connection',s=>{
  s.alive=true;
  s.on('error',()=>s.terminate());
  s.on('pong',()=>{s.alive=true;if(s.member)s.member.ping=Date.now()-s.sent});
  s.on('close',()=>{if(s.member)disconnect(s.member)});
  s.on('message',raw=>{
    let m;
    try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m.type!=='string')return;
    const c=s.member;
    if(!c){if(m.type==='join')join(s,m);return}
    if(m.type==='leave'){s.member=null;disconnect(c,true);s.close();return}
    if(m.type==='input'){
      if(phase!=='play'||m.id!==gameId)return;
      const axis=n=>Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
      c.input={horizontal:axis(m.horizontal),vertical:axis(m.vertical),running:!!m.running,
        look:m.look&&{x:axis(m.look.x),y:axis(m.look.y)}};
      c.last=Date.now(); c.use ||= !!m.use; return;
    }
    const message=change(c,m);
    if(message)send(s,{type:'error',message});
    announce();
  });
});
setInterval(()=>{
  for(const s of ws.clients){
    if(!s.alive||!s.member){s.terminate();continue}
    s.alive=false;s.sent=Date.now();s.ping();
  }
  if(phase==='lobby')announce();
},3000);
let last=performance.now(), frame=0;
setInterval(()=>{
  const now=performance.now(), dt=Math.min(.06,(now-last)/1000);
  last=now;
  if(phase!=='play')return;
  engine.step(dt,online());
  if(++frame%2)return;
  const world=engine.snapshot();
  if(world.round.winner){phase='results';announce();return}
  for(const c of online())send(c.socket,{type:'frame',world,ping:c.ping});
},1000/60);
server.listen(port,'0.0.0.0',()=>{
  const url='http://localhost:'+port;
  console.log('Computador',url,'\nConvites',links.join(' ou '),'\nCtrl+C encerra a sala.');
  if(process.argv.includes('--abrir')&&process.platform==='win32'){
    require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true});
  }
});
