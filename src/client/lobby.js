'use strict';
const el=id=>document.getElementById(id);
const overlay=el('overlay');
const localServer=location.protocol==='http:' && ['/', '/sala','/index.html'].includes(location.pathname);
let socket, roomState, links=[], selectedLink=0, spectating=false, watching=0;
let nickname=sessionStorage.getItem('apelido')||'';
const slotName=i=>i?'Sobrevivente '+i:'Assassino';
const sendRoom=(type,extra={})=>{
  if(socket?.readyState===1)socket.send(JSON.stringify({type,...extra}));
};
function show(html){
  releaseControls();
  overlay.hidden=false;
  overlay.innerHTML='<section class="panel"><div class="eyebrow">PÁTIO DA FUNDIÇÃO &nbsp; / &nbsp; 08</div>'+html+
    '<p role="status" id="notice"></p></section>';
}
function menu(){
  show(`<h1>DBD Isométrico</h1><p>Uma caçada para até cinco jogadores</p>
    <label>Apelido<input id="nick" maxlength="18" placeholder="Seu nome"></label>
    <div class="choices"><button class="primary" id="lan">Multiplayer local</button>
    <button id="solo">Jogar sozinho</button><button id="practice">Treinamento</button></div>
    <details><summary>Como jogar</summary><p>Repare os geradores e escape por um dos portões. Como assassino, capture os sobreviventes e leve-os aos ganchos.</p>
    <p>WASD ou setas para andar, Shift para correr, mouse para olhar, Espaço para agir. No celular, leve o joystick esquerdo à borda para correr e use o direito para olhar.</p></details>
    <button id="preferences">Configurações</button>`);
  el('nick').value=nickname;
  el('nick').onchange=saveNick;
  el('preferences').onclick=()=>{
    show('<h2>Configurações</h2><div class="choices"><button id="audioPref"></button><button id="padPref"></button><button id="return">Voltar</button></div>');
    const refresh=()=>{
      el('audioPref').textContent=soundButton.textContent;
      el('padPref').textContent='Controles de toque · '+(document.body.classList.contains('touch')?'ligados':'desligados');
    };
    refresh();
    el('audioPref').onclick=()=>{soundButton.click();refresh()};
    el('padPref').onclick=()=>{el('touch').click();refresh()};
    el('return').onclick=menu;
  };
  el('solo').onclick=()=>{overlay.hidden=true;prepareCanvas();startButton.click()};
  el('practice').onclick=()=>{overlay.hidden=true;resetRound();prepareCanvas()};
  if(location.pathname==='/sala')el('lan').textContent='Entrar na sala';
  el('lan').onclick=()=>{
    if(!localServer){el('notice').textContent='Execute python servidor.py na pasta do jogo e abra o endereço mostrado no terminal.';return}
    saveNick();
    startAudio();
    network=true;
    connectRoom();
  };
}
function saveNick(){
  nickname=el('nick').value.trim();
  sessionStorage.setItem('apelido',nickname);
}
function exitRoom(){
  if(window.PythonRoom && ownerKey && !confirm('Sair desta aba encerra a sala Python para todos. Continuar?'))return;
  network=false;
  sendRoom('leave');
  socket?.close();
  sessionStorage.removeItem('vaga');
  location.replace(location.pathname==='/'||location.pathname==='/sala'?'/':location.href);
}
function connectRoom(){
  show('<h2>Conectando…</h2><button id="exit">Voltar ao menu</button>');
  el('exit').onclick=exitRoom;
  const s=socket=window.PythonRoom ? new PythonRoom() : new WebSocket('ws://'+location.host+'/play');
  s.onopen=()=>sendRoom('join',{key:sessionStorage.getItem('vaga'),name:nickname,mobile:navigator.maxTouchPoints>0});
  s.onclose=e=>{
    if(!network||s!==socket)return;
    releaseControls();
    round.active=false;
    updateAudio();
    show('<h2 id="reason"></h2><button id="exit">Voltar ao menu</button>');
    el('exit').onclick=exitRoom;
    el('reason').textContent=e.code===4001?e.reason:'Reconectando…';
    if(e.code!==4001)setTimeout(()=>{if(network)connectRoom()},1200);
  };
  s.onmessage=e=>{
    const data=JSON.parse(e.data);
    if(data.type==='welcome'){
      links=data.links;
      sessionStorage.setItem('vaga',data.key);
      roomState=null;
    }
    if(data.type==='error'&&el('notice'))el('notice').textContent=data.message;
    if(data.type==='room'){
      const old=roomState;
      roomState=data;
      if(data.phase==='lobby'){
        round.active=false;updateAudio();
        if(old?.phase!=='lobby'||old.host!==data.host)buildLobby();
        refreshLobby();
      } else if(data.phase==='results'){
        round.active=false;updateAudio(); results(data);
      } else if(old?.gameId!==data.gameId||old.phase!=='play'){
        configure(data.options,data.slots);
        characters.forEach((c,i)=>c.name=data.names[i]);
        commands.length=0;watching=0;spectating=false;
        overlay.hidden=true;
        document.querySelector('.perspectives').hidden=true;
        el('start').hidden=el('reset').hidden=true;
        el('room').hidden=false;
        prepareCanvas();
      }
      el('back').textContent=data.host?'Lobby':'Sair';
    }
    if(data.type==='frame')playFrame(data);
  };
}
function buildLobby(){
  show(`<h2>Sala local</h2><div class="split"><div>
    <div id="seats"></div>
    <p id="help"></p><div class="row"><button id="ready">Estou pronto</button>
    <button id="launch" class="primary">Iniciar partida</button></div>
    <details><summary>Alterar apelido</summary><div class="row"><input maxlength="18" id="nick"><button id="rename">Salvar</button></div></details>
    <details><summary>Configurações da partida</summary><div id="settings"></div>
    <button id="restore">Restaurar padrões</button></details>
    </div><aside><strong>Convide pelo Wi-Fi</strong><p>Escaneie na mesma rede</p>
    ${window.PythonRoom && ownerKey?'<p>Esta aba mantém a sala ativa. Deixe-a aberta durante a partida.</p>':''}
    <img id="qr"  alt="QR Code da sala"><select id="addresses" aria-label="Endereço da sala"></select>
    <button id="copy">Copiar endereço</button></aside></div><button id="exit">Sair da sala</button>`);
  el('nick').value=nickname;
  el('rename').onclick=()=>{saveNick();sendRoom('name',{name:nickname})};
  el('addresses').replaceChildren(...links.map(url=>new Option(url,url)));
  selectedLink=Math.min(selectedLink,links.length-1);
  el('addresses').selectedIndex=selectedLink;
  el('addresses').onchange=()=>{
    selectedLink=el('addresses').selectedIndex;
    if(window.PythonRoom){
      const code=qrcode(0,'M');
      code.addData(links[selectedLink]);
      code.make();
      el('qr').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(code.createSvgTag(5,20));
    }else el('qr').src='/qr/'+selectedLink;
  };
  el('addresses').onchange();
  el('copy').onclick=async()=>{
    const url=links[selectedLink];
    try{await navigator.clipboard.writeText(url)}
    catch{
      const tmp=document.createElement('input');tmp.value=url;overlay.append(tmp);tmp.select();
      if(!document.execCommand('copy'))prompt('Endereço da sala',url);
      tmp.remove();
    }
    el('notice').textContent='Endereço para convite · '+url;
  };
  el('exit').onclick=exitRoom;
  el('ready').onclick=()=>sendRoom('ready');
  el('launch').onclick=()=>sendRoom('start');
  el('restore').onclick=()=>sendRoom('reset');
  for(const key of Object.keys(defaults)){
    const rule=rules[key],label=document.createElement('label'),input=document.createElement('input');
    label.textContent=rule?.[0]||({fill:'Preencher vagas com bots',random:'Sortear assassino',rotate:'Alternar assassino na revanche'})[key];
    input.type=rule?'number':'checkbox';
    if(rule)Object.assign(input,{min:rule[2],max:rule[3],step:rule[4]});
    input.id='opt-'+key;
    input.onchange=()=>sendRoom('setting',{key,value:rule?input.valueAsNumber:input.checked});
    label.append(input);el('settings').append(label);
  }
}
function refreshLobby(){
  const {roster,me,options,host}=roomState;
  const mine=roster.find(p=>p.slot===me);
  const ready=roster.every(p=>p.connected&&p.ready);
  el('help').textContent=roster.filter(p=>p.ready).length+'/'+roster.length+' prontos · '+(host?'Você é o líder':'Aguarde o líder');
  el('ready').textContent=mine.ready?'Cancelar pronto':'Estou pronto';
  el('launch').hidden=el('restore').hidden=!host;
  el('launch').disabled=!ready;
  for(const key in options){
    const input=el('opt-'+key);
    input.disabled=!host;
    if(document.activeElement!==input)input[rules[key]?'value':'checked']=options[key];
  }
  el('seats').replaceChildren();
  for(let i=0;i<=options.size;i++){
    const p=roster.find(a=>a.slot===i), row=document.createElement('button');
    row.className='seat '+(i?'':'hunter ')+(i===me?'mine':'');
    row.disabled=!!p;
    row.innerHTML='<strong></strong><span></span><small></small>';
    row.children[0].textContent=slotName(i);
    row.children[1].textContent=p?(p.host?'★ ':'')+p.name+(i===me?' (você)':''):options.fill?'Bot':'Livre';
    row.children[2].textContent=p?(p.connected?(p.mobile?'Celular':'PC')+' · '+(p.ping??'–')+' ms · '+(p.ready?'Pronto':'Aguardando'):'Reconectando'):'Ocupar vaga';
    row.onclick=()=>sendRoom('seat',{slot:i});
    el('seats').append(row);
  }
}
function playFrame({world,ping}){
  const {me,slots,names}=roomState;
  const available=slots.filter(i=>world.actors[i].state==='free');
  spectating=world.actors[me].state==='escaped'&&available.length>0;
  const slot=spectating?available[watching%available.length]:me;
  el('watch').hidden=!spectating||available.length<2;
  el('pads').hidden=spectating;
  el('room').textContent=names[slot]+' · '+(ping??'–')+' ms';
  receive({world,slot});
}
function results({final:w,names,slots,host}){
  const r=w.round,total=slots.reduce((sum,i)=>sum+w.actors[i].workDone,0);
  show(`<h2>Fim de partida</h2><p>${Math.floor(r.time/60)} min ${Math.floor(r.time%60)} s · ${slots.filter(i=>w.actors[i].state==='escaped').length} de ${slots.length} escaparam</p>
    <p id="summary"></p><table><thead><tr><th>Jogador</th><th>Reparos</th><th>Resgates</th><th>Resultado</th></tr></thead><tbody id="stats"></tbody></table>
    <p>Reparos indicam a participação no trabalho total.</p>
    ${host?'<button class="primary" id="again">Revanche</button> <button id="return">Voltar ao lobby</button>':'<p>Aguarde a decisão do líder.</p>'}
    <button id="exit">Sair</button>`);
  el('summary').textContent='Assassino · '+names[0]+' · '+r.captures+' capturas';
  for(const i of slots){
    const a=w.actors[i],tr=el('stats').insertRow();
    for(const v of [names[i],Math.round(100*a.workDone/(total||1))+'%',a.saves,a.state==='escaped'?'Escapou':'Eliminado'])tr.insertCell().textContent=v;
  }
  if(host){
    el('again').onclick=()=>sendRoom('rematch');
    el('return').onclick=()=>sendRoom('lobby');
  }
  el('exit').onclick=exitRoom;
}
el('back').onclick=()=>{
  if(!network){round.active=false;updateAudio();resetRound();menu()}
  else if(roomState.host){if(confirm('Encerrar a partida para todos e voltar ao lobby?'))sendRoom('lobby')}
  else if(confirm('Sair e deixar um bot assumir?'))exitRoom();
};
el('watch').onclick=()=>watching++;
setInterval(()=>{
  if(network&&roomState?.phase==='play'&&overlay.hidden&&!spectating&&socket.bufferedAmount<4096)
    sendRoom('input',{...readInput(),id:roomState.gameId,use:commands.shift()==='use'});
},1000/30);
menu();
if(localServer&&sessionStorage.getItem('vaga')){network=true;connectRoom()}


