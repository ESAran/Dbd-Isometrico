'use strict';
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const WebSocket=require('../vendor/ws');
const engine=require('../src/game/game');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn, attempts=150){
  for(let i=0;i<attempts;i++){if(fn())return;await wait(25)}
  throw Error('Tempo esgotado em '+fn);
}
const port=18081,origin='http://localhost:'+port;
const server=spawn(process.execPath,[require.resolve('../src/server/servidor.cjs')],{cwd:__dirname,env:{...process.env,PORT:port}});
server.stderr.pipe(process.stderr);
function join(key){
  const s=new WebSocket('ws://localhost:'+port+'/play',{origin});
  s.cmd=(type,data={})=>s.send(JSON.stringify({type,...data}));
  s.on('open',()=>s.cmd('join',{key,name:'Jogador'}));
  s.on('message',raw=>{
    const m=JSON.parse(raw);
    s[m.type]=m;
  });
  s.on('close',code=>s.code=code);
  return s;
}
(async()=>{
  await new Promise(resolve=>server.stdout.once('data',resolve));
  assert.match(await (await fetch(origin+'/qr/0')).text(),/<svg/);
  for(const route of ['/', '/sala']){
    const page=await fetch(origin+route);
    assert.equal(page.status,200);
    const assets=[...(await page.text()).matchAll(/(?:src|href)="([^"]+)"/g)];
    assert.equal(assets.length,5);
    for(const [,file] of assets){
      const response=await fetch(new URL(file,page.url));
      assert.equal(response.status,200,file);
      assert.match(response.headers.get('content-type'),file.endsWith('.js')?/javascript/:/css/);
    }
  }
  assert.equal((await fetch(origin+'/src/server/servidor.cjs')).status,404);
  const group=[];
  for(let i=0;i<5;i++){
    const s=join();group.push(s);await until(()=>s.welcome);
  }
  const [a,b,c,d,k]=group;
  assert.equal(k.room.me,0);
  const sixth=join();
  await until(()=>sixth.code===4001);
  b.cmd('setting',{key:'goal',value:1});
  a.cmd('start');
  await until(()=>a.error);
  assert.equal(b.room.options.goal,5);
  a.cmd('setting',{key:'repair',value:10});
  await until(()=>b.room.options.repair===10);
  group.forEach(s=>s.cmd('ready'));
  await until(()=>a.room.roster.every(p=>p.ready));
  a.cmd('start');
  await until(()=>k.frame);
  const id=k.room.gameId;
  b.cmd('input',{id,use:true});
  c.cmd('input',{id,use:true});
  await until(()=>a.frame.world.gens[4]>0 && a.frame.world.gens[0]>0);
  b.cmd('input',{id,use:true});
  await until(()=>a.frame.world.actors[2].work===-1);
  const value=a.frame.world.gens[4];
  await wait(90);
  assert.equal(a.frame.world.gens[4],value);
  b.close();
  await until(()=>a.room.roster.some(p=>!p.connected));
  const back=join(b.welcome.key);
  await until(()=>back.frame);
  assert.equal(back.room.me,2);
  a.cmd('leave');
  await until(()=>back.room.host);
  back.cmd('lobby');
  await until(()=>k.room.phase==='lobby');
  console.log('OK • QR, 5 jogadores, limite, permissões, reparo, pausa, reconexão e liderança');
  for(const s of [back,c,d])s.cmd('leave');
  await until(()=>k.room.host&&k.room.roster.length===1);
  for(const [key,value] of Object.entries({goal:1,repair:2,gate:1,size:1,rotate:true}))k.cmd('setting',{key,value});
  k.cmd('ready');k.cmd('start');
  await until(()=>k.room.phase==='results',2400);
  assert.equal(k.room.final.round.winner,'survivor');
  k.cmd('rematch');
  await until(()=>k.room.phase==='play'&&k.room.gameId===id+2);
  k.cmd('lobby');
  await until(()=>k.room.phase==='lobby');
  console.log('OK - resultados, revanche e volta ao lobby');
  engine.start({...engine.defaults,goal:1,repair:2,gate:1},[1],[{slot:0}]);
  for(let i=0;i<12000;i++)engine.step(.02,[{slot:0,last:0}]);
  assert.equal(engine.snapshot().round.winner,'survivor');
  engine.start(engine.defaults,[1,2,3,4],[]);
  for(let i=0;i<12000;i++)engine.step(.02,[]);
  assert(engine.snapshot().round.winner);
  console.log('OK • partidas completas com um e quatro sobreviventes');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
