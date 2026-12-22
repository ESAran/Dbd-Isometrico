'use strict';
// The host tab runs the same game and lobby as the optional Node server.
importScripts('/src/game/game.js', '/src/server/room.js');

self.onmessage = async ({data:{key,links}}) => {
  const peers=new Map();
  const room=createRoom(self.gameEngine,links,()=>crypto.randomUUID(),
    limit=>Math.floor(Math.random()*limit));
  let out=[];
  function peer(id){
    if(!peers.has(id)){
      peers.set(id,{
        readyState:1, bufferedAmount:0,
        send(raw){ out.push({key:id,data:JSON.parse(raw)}) },
        close(code=1000,reason=''){
          this.readyState=3;
          out.push({key:id,close:{code,reason}});
        }
      });
    }
    return peers.get(id);
  }
  setInterval(room.refresh,3000);
  try{
    while(true){
      const batch=out;
      out=[];
      const res=await fetch('/host',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({key,out:batch}),signal:AbortSignal.timeout(4000)});
      if(!res.ok)throw Error('Servidor indisponível');
      const {events}=await res.json();
      for(const event of events){
        if(event.closed){
          const s=peers.get(event.key);
          if(s)room.closed(s);
          peers.delete(event.key);
          continue;
        }
        const s=peer(event.key);
        if(Number.isFinite(event.ping))s.ping=event.ping;
        for(const m of event.messages){
          if(s.readyState===1)room.messageFrom(s,JSON.stringify(m));
        }
      }
      await new Promise(resolve=>setTimeout(resolve,12));
    }
  }catch{
    self.postMessage('offline');
    self.close();
  }
};

