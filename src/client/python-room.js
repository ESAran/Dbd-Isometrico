'use strict';
// This file is injected only by servidor.py. Invited devices need no runtime.
let simulation=null, ownerKey=null;
async function exchange(path,payload){
  const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload),signal:AbortSignal.timeout(4000)});
  if(!res.ok)throw Object.assign(Error('Sala indisponível'),{status:res.status});
  return res.json();
}
function release(path,key){
  if(key)navigator.sendBeacon(path,new Blob([JSON.stringify({key})],{type:'application/json'}));
}
function stopSimulation(){
  simulation?.terminate();
  simulation=null;
  release('/stop',ownerKey);
  ownerKey=null;
}
window.addEventListener('pagehide',stopSimulation);
async function startSimulation(){
  if(simulation || !['localhost','127.0.0.1'].includes(location.hostname))return;
  let info;
  try{info=await exchange('/host',{})}
  catch(e){if(e.status===409)return;throw e}
  ownerKey=info.key;
  simulation=new Worker('/src/server/worker.js');
  simulation.onmessage=simulation.onerror=stopSimulation;
  simulation.postMessage(info);
}

window.PythonRoom=class {
  constructor(){
    this.readyState=0;
    this.bufferedAmount=0;
    this.pending=[];
    this.onHide=()=>release('/leave',this.key);
    window.addEventListener('pagehide',this.onHide);
    this.poll();
  }
  send(raw){
    const m=JSON.parse(raw);
    if(m.type==='leave'){
      if(this.key)navigator.sendBeacon('/play',new Blob(
        [JSON.stringify({key:this.key,messages:[m]})],{type:'application/json'}));
      return;
    }
    const prev=this.pending.at(-1);
    if(m.type==='input'&&prev?.type==='input'){
      m.use ||= prev.use;
      this.pending.pop();
    }
    this.pending.push(m);
  }
  close(code=1000,reason=''){
    if(this.readyState===3)return;
    this.readyState=3;
    window.removeEventListener('pagehide',this.onHide);
    release('/leave',this.key);
    this.onclose?.({code,reason});
  }
  async poll(){
    try{
      await startSimulation();
      if(this.readyState===3)return;
      this.readyState=1;
      this.onopen();
      let ping;
      while(this.readyState===1){
        const start=performance.now();
        const data=await exchange('/play',{key:this.key,messages:this.pending.splice(0,16),ping});
        if(this.readyState!==1)return;
        ping=Math.round(performance.now()-start);
        if(data.close)return this.close(data.close.code,data.close.reason);
        this.key=data.key;
        for(const m of data.messages)this.onmessage({data:JSON.stringify(m)});
        await new Promise(resolve=>setTimeout(resolve,Math.max(0,30-ping)));
      }
    }catch(e){
      if(e.status===503)return this.close(4001,'O anfitrião precisa entrar pelo localhost primeiro.');
      if(e.status===429)return this.close(4001,'Sala cheia. Tente novamente em instantes.');
      this.close(1006);
    }
  }
};

