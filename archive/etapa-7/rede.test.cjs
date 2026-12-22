const assert = require('node:assert/strict');
const {handle,tick} = require('./game.js');
const clients = Array.from({length:5},()=>handle({}));
assert.deepEqual(clients.map(c=>c.slot),[1,2,3,4,0]);
assert.equal(handle({}),null);
function send(n,cmd,input={}) {
  return handle({token:clients[n].token,cmd,input}).world;
}
assert.equal(send(1,'start').round.active,false);
assert.equal(send(0,'start').round.active,true);
send(1,'use');
send(2,'use');
for(let i=0;i<20;i++) tick(.01);
const w=send(0);
assert(w.gens[4]>0 && w.gens[0]>0);
send(1,'use');
send(4,null,{vertical:1,running:true});
tick(.02);
const end=send(3);
assert.equal(w.gens[4],end.gens[4]);
assert(w.gens[0]<end.gens[0]);
assert.notEqual(end.actors[0].x,w.actors[0].x);
assert.equal(send(0,'reset').round.active,false);
assert(send(1).gens.every(v=>v===0));
console.log('OK • 5 vagas, líder, reparos simultâneos, pausa individual, movimento e reinício');
