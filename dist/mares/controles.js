'use strict';
// Preferências por dispositivo. Mundos clássicos mantêm os atalhos anteriores.
const movimentosTeclado={w:'Avançar',a:'Esquerda',s:'Recuar',d:'Direita'};
const acoesTeclado={m:'Mapa',z:'Zoom',escape:'Pausa',r:'Golpe carregado',f:'Bloquear',k:'Magia',c:'Examinar',x:'Guardar'};
const atalhosAtuais={v:'Trocar câmera',...movimentosTeclado,control:'Correr / dash',shift:'Agachar / rolar',' ':'Pular / escalar',e:'Mochila',q:'Soltar item',...acoesTeclado};
const atalhosClassicos={...movimentosTeclado,shift:'Correr',' ':'Rolar',q:'Dash',l:'Saltar',i:'Mochila',j:'Golpear',e:'Interagir',u:'Usar',b:'Construir',v:'Balde',h:'Comer bolo',...acoesTeclado};
const teclasBarra=Array.from({length:9},(_,i)=>String(i+1));
const nomesTeclado={' ':'Espaço',shift:'Shift',control:'Ctrl',escape:'Esc',arrowup:'↑',arrowdown:'↓',arrowright:'→',arrowleft:'←'};
const acoesAtivas=()=>direto()?atalhosAtuais:atalhosClassicos;
const perfilTeclas=()=>direto()?'teclasCampo':'teclas';
const teclaAceita=k=>typeof k==='string'&&(/^[a-z0-9 ]$/.test(k)||Object.hasOwn(nomesTeclado,k));
let atalhos={},inverso={},captura=null;
function lerPreferencia(id){
 try{return JSON.parse(localStorage.getItem(prefixo+id))||{}}catch{return {}}
}
function salvarPreferencia(id,valor){
 if(emEnsaio)return false;
 try{localStorage.setItem(prefixo+id,JSON.stringify(valor));return true}catch{return false}
}
function nomeFisico(k){return atalhos[k]||k}
function nomeTecla(k){const n=nomeFisico(k);return nomesTeclado[n]||n.toUpperCase()}
function teclaReal(e){
 const k=/^Digit[0-9]$/.test(e.code)?e.code.slice(-1):e.key.toLowerCase();
 if(k==='escape')return k;
 return inverso[k]||(k.startsWith('arrow')?k:'')
}
function modificadorPilha(e){return tecla.control||nomeFisico('control')==='control'&&e.ctrlKey}
function rotular(){
 const mapa=lerPreferencia(perfilTeclas());
 const ids=[...Object.keys(acoesAtivas()),...teclasBarra];
 // Um perfil anterior pode já usar V em outro comando.
 if(direto()&&!mapa.v&&Object.values(mapa).includes('v')){
  const reservadas=new Set(ids.map(k=>mapa[k]??k));
  mapa.v=[...'vgnptybhluioabcdefghijklmnopqrstuvwxyz'].find(k=>!reservadas.has(k))
 }
 const usados=ids.map(k=>mapa[k]??k);
 // Ignorar um perfil incompleto com teclas duplicadas ou inválidas.
 const valido=new Set(usados).size===ids.length&&usados.every(teclaAceita)&&ids.every((k,i)=>usados[i]!=='escape'||k==='escape');
 atalhos={};inverso=Object.create(null);
 ids.forEach((k,i)=>{atalhos[k]=valido?usados[i]:k;inverso[atalhos[k]]=k});
 atualizarRotulos()
}
function atualizarRotulos(){
 const ids={pausa:'escape',mapa:'m',lupa:'z',bolsa:direto()?'e':'i'};
 if(!direto())Object.assign(ids,{rolar:' ',dash:'q',pular:'l',magia:'k',golpe:'j',bolo:'h',guarda:'f',forte:'r',obra:'b',balde:'v'});
 for(const [id,k] of Object.entries(ids)){
  const a=$(id),legenda=a.querySelector('kbd');
  a.title=acoesAtivas()[k]+' ('+nomeTecla(k)+')'+(id==='lupa'&&direto()?' · Segure para trocar a câmera ('+nomeTecla('v')+')':'');a.setAttribute('aria-label',a.title);
  if(legenda)legenda.textContent=nomeTecla(k)
 }
 chaveBarra=''
}
function preferencias(){
 captura=null;
 const botao=(k,nome)=>'<button data-atalho="'+k+'">'+nome+'<b>'+nomeTecla(k)+'</b></button>';
 painel('Teclas e atalhos','<section id="teclasCampo"><p id="instrucao" role="status">Escolha um comando e pressione a nova tecla. As alterações são salvas automaticamente.</p>'+
  '<div class="listaTeclas">'+Object.entries(acoesAtivas()).map(([k,n])=>botao(k,n)).join('')+'</div>'+
  '<h3>Barra rápida</h3><div class="listaTeclas">'+teclasBarra.map(k=>botao(k,'Espaço '+k)).join('')+'</div>'+
  '<footer><button id="padraoTeclas">Restaurar padrão</button><button id="voltarTeclas">Voltar</button></footer></section>');
 $('teclasCampo').onclick=e=>{
  const el=e.target.closest('[data-atalho]');if(!el)return;
  captura=el.dataset.atalho;
  for(const b of $('teclasCampo').querySelectorAll('[data-atalho]'))b.classList.toggle('ouvindo',el===b);
  $('instrucao').textContent='Pressione uma tecla. Se já estiver em uso, os comandos trocam de tecla. Esc cancela.'
 };
 $('padraoTeclas').onclick=()=>{
  for(const k in atalhos)atalhos[k]=k;
  gravarAtalhos('Teclas originais restauradas.')
 };
 $('voltarTeclas').onclick=()=>{captura=null;pausa()}
}
function gravarAtalhos(msg){
 inverso=Object.create(null);
 for(const k in atalhos)inverso[atalhos[k]]=k;
 atualizarRotulos();barra();
 if(!salvarPreferencia(perfilTeclas(),atalhos))msg='Não foi possível salvar neste navegador.';
 encerrarCaptura(msg)
}
function encerrarCaptura(msg){
 captura=null;
 for(const b of $('teclasCampo').querySelectorAll('[data-atalho]')){
  b.classList.remove('ouvindo');b.querySelector('b').textContent=nomeTecla(b.dataset.atalho)
 }
 $('instrucao').textContent=msg
}
function ouvirTecla(e){
 if(!captura||!$('teclasCampo')||!$('painel').open)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 const nova=e.key.toLowerCase();
 if(nova==='escape')return encerrarCaptura('Alteração cancelada.');
 if(!teclaAceita(nova)||e.altKey||e.metaKey){
  $('instrucao').textContent='Use uma letra, número, seta, Espaço, Ctrl ou Shift.';return
 }
 const outra=inverso[nova],antiga=atalhos[captura];
 if(outra===captura)return encerrarCaptura('Tecla mantida.');
 if(outra&&antiga==='escape'){
  $('instrucao').textContent='Escolha uma tecla livre para a pausa. Esc fica disponível para sair.';return
 }
 if(outra)atalhos[outra]=antiga;
 atalhos[captura]=nova;
 const nome=k=>acoesAtivas()[k]||'Espaço '+k;
 gravarAtalhos(nome(captura)+' · '+nomeTecla(captura)+(outra&&outra!==captura?'   /   '+nome(outra)+' · '+nomeTecla(outra):''))
}

// O editor usa os controles reais atrás do diálogo transparente. O jogo
// continua pausado. Cada orientação guarda centros em proporção à tela.
const perfilToque=()=>'toque-'+(direto()?'campo':'classico')+(innerWidth>=innerHeight?'-horizontal':'-vertical');
const pecasMoveis=()=>[...document.querySelectorAll('#direcional,nav button,#barra,#luta button,#atalhos button,#perfil,#bussola,#missao')];
let edicao=null;
function moverControle(el,x,y,b=el.getBoundingClientRect()){
 const centro=el.id==='barra'?'calc(-50% + ':'calc(0px + ';
 const dx=limita(x*innerWidth-b.width/2,7,innerWidth-b.width-7)-b.left;
 const dy=limita(y*innerHeight-b.height/2,7,innerHeight-b.height-9-(el.id==='bussola'?39:0))-b.top;
 el.style.translate=centro+dx+'px) '+dy+'px';
 if(el.id==='bussola')$('hora').style.translate=el.style.translate
}
function retanguloControle(a){
 const r=a.getBoundingClientRect();
 if(a.id==='bussola')r.height=$('hora').getBoundingClientRect().bottom-r.top;
 return r
}
function sobrepoe(a,b){
 return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
}
// Um perfil anterior pode ocupar a área das novas teclas. Desviar apenas
// os atalhos sem posição própria, sem regravar as preferências do jogador.
function acomodarAtalhos(lista,pos){
 const ocupados=[],automaticos=[];
 for(const a of lista){
  if(!a.offsetWidth)continue;
  if(a.closest('nav')&&!pos[a.id])automaticos.push(a);
  else ocupados.push(retanguloControle(a))
 }
 for(const a of automaticos){
  const r=retanguloControle(a);
  if(ocupados.some(b=>sobrepoe(r,b))){
   let melhor,distancia=Infinity;
   for(let y=innerHeight-r.height-10;y>=7;y-=r.height+9)
    for(let x=innerWidth-r.width-8;x>=7;x-=r.width+9){
     const d=(x-r.left)**2+(y-r.top)**2;
     if(d>=distancia)continue;
     if(ocupados.some(b=>sobrepoe({left:x-5,right:x+r.width+5,top:y-5,bottom:y+r.height+5},b)))continue;
     melhor=[(x+r.width/2)/innerWidth,(y+r.height/2)/innerHeight];distancia=d
    }
   if(melhor)moverControle(a,...melhor,r)
  }
  ocupados.push(retanguloControle(a))
 }
}
function aplicarPosicoes(){
 const lista=pecasMoveis();
 for(const el of [...lista,$('hora')])el.style.removeProperty('translate');
 if(!porToque.matches)return;
 const pos=edicao?.mapa||lerPreferencia(perfilToque());
 for(const a of lista){
  const alvo=pos[a.id];
  if(a.offsetWidth&&Array.isArray(alvo)&&alvo.length===2&&alvo.every(Number.isFinite))moverControle(a,...alvo)
 }
 if(direto()&&Object.keys(pos).length)acomodarAtalhos(lista,pos)
}
function cancelarAjustes(){
 captura=null;
 if(!edicao)return;
 edicao=null;
 for(const el of pecasMoveis())el.classList.remove('movel','emArraste');
 aplicarPosicoes()
}
function editarPosicoes(){
 soltar();
 const perfil=perfilToque(),mapa={...lerPreferencia(perfil)};
 edicao={perfil,mapa};
 painel('Posição dos botões','<div id="reposicionar"><section><strong id="rumoEdicao" role="status">Arraste os controles</strong>'+
  '<button id="trocarFaixa" aria-label="Mover este painel">↕</button>'+
  '<footer><button id="resetPad">Padrão</button><button id="sairPad">Cancelar</button><button id="salvarPad">Salvar</button></footer></section></div>');
 const tela=$('reposicionar'),lista=pecasMoveis().filter(a=>a.offsetWidth);
 for(const a of lista)a.classList.add('movel');
 for(const b of tela.querySelectorAll('button'))toqueUnico(b);
 let arrasto=null;
 tela.onpointerdown=e=>{
  if(arrasto||e.target!==tela)return;
  const x=e.clientX,y=e.clientY,a=lista.find(el=>{
   const r=retanguloControle(el);return r.left<=x&&x<=r.right&&r.top<=y&&y<=r.bottom
  });
  if(!a)return;
  const r=a.getBoundingClientRect();
  a.style.removeProperty('translate');
  const base=a.getBoundingClientRect();
  arrasto={a,base,id:e.pointerId,dx:r.left+r.width/2-x,dy:r.top+r.height/2-y};
  moverControle(a,(r.x+r.width/2)/innerWidth,(r.y+r.height/2)/innerHeight,base);
  tela.setPointerCapture(e.pointerId);a.classList.add('emArraste');tela.classList.add('arrastando')
 };
 tela.onpointermove=e=>{
  if(e.pointerId!==arrasto?.id)return;
  const {a,dx,dy,base}=arrasto;
  moverControle(a,(e.clientX+dx)/innerWidth,(e.clientY+dy)/innerHeight,base)
 };
 tela.onlostpointercapture=tela.onpointercancel=tela.onpointerup=e=>{
  if(e.pointerId!==arrasto?.id)return;
  const {a}=arrasto;arrasto=null;
  const r=retanguloControle(a);
  const colisao=lista.some(el=>{
   if(el===a)return false;
   const b=retanguloControle(el);
   return sobrepoe(r,b)
  });
  if(e.type==='pointerup'&&!colisao){
   mapa[a.id]=[(r.x+r.width/2)/innerWidth,(r.y+a.getBoundingClientRect().height/2)/innerHeight]
  }
  $('rumoEdicao').textContent=colisao?'Escolha um espaço livre':'Arraste os controles';
  a.classList.remove('emArraste');tela.classList.remove('arrastando');aplicarPosicoes()
 };
 $('trocarFaixa').onclick=()=>tela.classList.toggle('acima');
 $('resetPad').onclick=()=>{for(const k in mapa)delete mapa[k];aplicarPosicoes();$('rumoEdicao').textContent='Posições originais'};
 $('sairPad').onclick=()=>{cancelarAjustes();pausa()};
 $('salvarPad').onclick=()=>{
  if(!salvarPreferencia(perfil,mapa)){$('rumoEdicao').textContent='Não foi possível salvar';return}
  fechar()
 }
}
// O segundo dedo nem sempre gera o clique sintético depois de arrastar.
function toqueUnico(b){
 b.addEventListener('touchend',e=>{
  e.preventDefault();
  const f=e.changedTouches[0];
  if(document.elementFromPoint(f.clientX,f.clientY)?.closest('button')===b)b.click()
 },{passive:false})
}
function iniciarPreferencias(){
 for(const b of document.querySelectorAll('#hud nav button:not(#acaoToque,.manobra),#bolsa'))toqueUnico(b);
 iniciarAcaoPad();
 // Responder no contato mesmo com o outro polegar no joystick.
 for(const [id,acao] of [['puloToque','pular'],['dashToque','dash'],['baixoToque','agachar']]){
  const b=$(id);
  const executar=()=>{
   if(!direto()||$('painel').open||b.disabled)return;
   if(dedoPad!==null)basePad.comando=true;
   ultimoToquePad=null;
   if(acao==='agachar')agacharPad(!agachadoPad);
   else pedir(acao)
  };
  b.onpointerdown=e=>{if(e.button===0){e.preventDefault();executar()}};
  b.onclick=e=>{if(!e.detail)executar()};
  b.oncontextmenu=e=>e.preventDefault()
 }
 addEventListener('keydown',ouvirTecla,true);
 $('painel').addEventListener('close',()=>captura=null);
 const redimensionar=()=>{
  if(edicao){cancelarAjustes();pausa()}
  aplicarPosicoes()
 };
 addEventListener('resize',redimensionar);porToque.addEventListener('change',redimensionar)
}

// Um toque termina em golpe. A pressão longa fixa um único bloco até
// soltar, sair do alcance ou quebrá-lo. Nunca escavar o piso seguinte.
let acaoPad=null;
function soltarAcao(e){
 if(!acaoPad||e&&acaoPad.id!==e.pointerId)return;
 clearTimeout(acaoPad.timer);acaoPad=null;
 $('acaoToque').classList.remove('extraindo');
 $('acaoToque').style.removeProperty('--fratura')
}
function adiantePad(a){
 const d=dist(s,a);
 return d<.85||((a.x-s.x)*sin(s.ang)+(a.z-s.z)*cos(s.ang))>d*.61
}
function golpearPad(){
 if(!direto()||$('painel').open||mov.acao||mov.borda||ataque||recarga>0)return;
 if(emPrimeira()){
  const m=apontado();if(m?.criatura)encarar(m.a);
  return atacar(null,true,m?.criatura?m.a:null)
 }
 const visivel=b=>{
  const y=cel(b.x,b.z).y;
  return adiantePad(b)&&abs(y-s.y)<1.68&&passagemDaMao(b,y+.85)
 };
 const alvo=s.dentro?null:maisPerto(bichos.filter(b=>b.hp>0&&visivel(b)),2.76)||
  (!s.sub&&maisPerto(fauna.filter(visivel),2.7));
 if(alvo)encarar(alvo);
 atacar(null,true,alvo||null)
}
function blocoPad(){
 if(!livreCampo()||molhado())return;
 if(emPrimeira()){
  const m=apontado(),a=m?.a;
  if(!a||m.criatura||dist(s,a)>alcanceExtracao(ferramentaAtual()))return;
  if(a.parede)return faceGaleria();
  if(a.camadas&&m.base<a.y-1.01)return;
  return a.construcao||recursos.includes(a.obj)?a:soloAlvo(a)
 }
 const alcance=alcanceExtracao(ferramentaAtual());
 const perto=a=>adiantePad(a)&&abs(a.y-s.y)<=2.32&&passagemDaMao(a,a.y+.5);
 const alvo=vizinho(a=>(recursos.includes(a.obj)||a.construcao)&&dist(a,s)>.75&&perto(a),alcance);
 if(alvo)return alvo;
 const a=s.dentro?faceGaleria():soloAlvo();
 if(a&&dist(s,a)<=alcance&&perto(a))return a
}
function mostrarAlvoPad(a){
 const h=a.obj==='arvore'?2.5:a.obj==='veio'?2:1;
 bordaMira.visible=true;
 bordaMira.position.set(a.x,a.y+(a.obj==='solo'||a.camadas?-.5:h/2),a.z);
 bordaMira.scale.set(1.012,h+.012,1.012);
 return {a}
}
function minerarPad(){
 const {bloco:a,nivel}=acaoPad;
 if(ataque||recarga>0)return;
 const b=cel(a.x,a.z);
 if(mov.borda||mov.acao||molhado()||!livreCampo()||!adiantePad(a)||
   dist(s,a)>alcanceExtracao(ferramentaAtual())||abs(a.y-s.y)>2.32||
   !passagemDaMao(a,a.y+.5)||b.y!==nivel||b.obj!==acaoPad.obj||b.construcao!==acaoPad.obra||
   b.camadas!==acaoPad.camadas||a.obj==='veio'&&!b.parede)return soltarAcao();
 atacar(a,true)
}
function iniciarAcaoPad(){
 const el=$('acaoToque');
 el.oncontextmenu=e=>e.preventDefault();
 el.onpointerdown=e=>{
  e.preventDefault();
  if(e.button!==0||acaoPad||!direto()||$('painel').open||esperaToque||pressionado)return;
  el.setPointerCapture(e.pointerId);ponteiro.ativo=false;
  acaoPad={id:e.pointerId,timer:setTimeout(()=>{
   const a=blocoPad();
   if(!a){soltarAcao();aviso('Fique de frente para o bloco');return}
   const b=cel(a.x,a.z);
   Object.assign(acaoPad,{bloco:a,nivel:b.y,obj:b.obj,obra:b.construcao,camadas:b.camadas});
   el.classList.add('extraindo');minerarPad()
  },260)}
 };
 el.onpointerup=e=>{
  if(e.pointerId!==acaoPad?.id)return;
  const curto=!acaoPad.bloco;soltarAcao(e);
  if(curto)golpearPad()
 };
 el.onpointercancel=el.onlostpointercapture=soltarAcao;
 addEventListener('resize',()=>soltarAcao())
}
