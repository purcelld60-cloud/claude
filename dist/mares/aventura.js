'use strict';
const atores=iniciarLote(6500),alvoCam=new T.Vector3(),vetorTela=new T.Vector3();
let alcance=15;
function dimensionar(){
 const proporcao=innerWidth/innerHeight;
 const h=max(8.25,7.5/proporcao)*(zoom?.64:1),w=h*proporcao;
 alcance=Math.ceil((w+h*1.58)*.71+3.4);
 Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});cam.updateProjectionMatrix();
 render.setPixelRatio(min(1.5,devicePixelRatio,1600/max(innerWidth,innerHeight)));render.setSize(innerWidth,innerHeight)
}
function anel(a,r,tom,y,t,n=24){
 for(let j=0;j<n;j++){
  const f=t+j*PI*2/n;
  cubo(a.x+r*sin(f),y,a.z+r*cos(f),4.36*r/n,.054,.074,tom,14,0,f)
 }
}
function besouro(b,t,tam){
 local(b.x,.4+sin(t*5+b.id)*.065,b.z,0,b.ang,0,()=>{
  cubo(0,0,0,.83,.53,.92,0x352740,9);cubo(0,.24,-.07,.75,.25,.77,0xa94035,9);
  for(const d of [-1,1]){
   cubo(.21*d,.12,.48,.21,.12,.09,0xffd242,14);
   cubo(.29*d,.04,.64,.09,.16,.33,ouro,9,0,-d*.35);
   for(let i=-1;i<2;i++)cubo(.46*d,-.18,.29*i,.36,.12,.108,0x412136,9,0,sin(t*9+i)*.48,-d*.68)
  }
 },tam)
}
function desenhar(t){
 const luzes=[],diaAtual=limita(.24+.97*sin((hora()-6)*PI/12),0,1),nado=molhado()&&!s.barco;
 alvoCam.set(s.x,s.y,s.z);cam.position.copy(alvoCam).add(vetorTela.set(20,25.6,20));cam.lookAt(s.x,s.y+.6,s.z);if(gestos.abalo)cam.translateX(.56*sin(138*t)*gestos.abalo);cam.updateMatrixWorld();
 vizinhanca(alcance);
 function luz(x,y,z,cor,raio=1.8){
  luzes.push({x,y,z,cor,d:hypot(s.x-x,s.z-z)});brilhar(x,y,z,raio,cor,.63)
 }
 preencher(atores,()=>{
  for(const l of locais){
   if(dist(s,l)>alcance)continue;
   const {x,z,tipo}=l,y=cel(x,z).y;
   if(tipo==='npc'){
    pessoa(l.id,x,y,z,dist(l,s)<3?atan2(s.x-x,s.z-z):.61,t);
    if(!s.feito[l.i?l.i+1:l.id-3]){
     const h=y+2.72+.13*sin(3*t+x);
     cubo(x,h,z,.21,.32,.21,0xffda42,14,0,t,.78);brilhar(x,h,z,.84,ouro,.5)
    }
   }
   if(tipo==='poste'||tipo==='braseiro'){
    const h=y+(tipo==='poste'?1.74:.32);
    local(x,h,z,0,0,0,()=>chama(0,0,0,t+x),tipo==='poste'?1:1.86);luz(x,h+.15,z,0xff972f)
   }
   if(tipo==='memoria')luz(x,y+2,z,copas[l.i][3],2.8);
   if(tipo==='farol')luz(x,y+8,z-1,0xffdc89,5);
   if(tipo==='runa'&&s.runas[l.id]||tipo==='altar'||tipo==='cristal'&&cel(x,z).obj)luz(x,y+1,z,tipo==='altar'?ouro:0x66faff)
  }
  for(const k in s.edicoes)if(k.startsWith(s.sub+':')&&s.edicoes[k]==='tocha'){
   const [x,z]=k.slice(2).split(',').map(Number);if(hypot(x-s.x,z-s.z)>alcance)continue;
   const y=cel(x,z).y+1.75;chama(x,y,z,t);luz(x,y,z,0xff9d32)
  }
  gatoDaOficina(t);
  for(const p of peixes)if(dist(s,p)<alcance&&!(s.pescados[p.id]>s.tempo))peixe3d(p.x,-.22+.16*sin(t*3+p.id),p.z,p.ang,t);
  for(const b of bichos)if(dist(s,b)<alcance){
   if(b.boss)luz(b.x,2.1,b.z+.8,0xffad54,.8);
   if(b.noturno)sombraDoCacau(b,t);
   else if(!b.boss||!localAtual())besouro(b,t,b.boss?2.45:1);
   else pessoa(7+localAtual(),b.x,0,b.z,b.ang,t,b.passo,.72,b.rec>1.35?.65:0,['','machado','martelo','cristal','espada'][localAtual()],1.47);
   if(b.hit>0)brilhar(b.x,1,b.z,2,0xff4a23,1);
   if(!b.boss&&b.hp<b.max)cubo(b.x,b.noturno?cel(b.x,b.z).y+2.24:1.16,b.z,b.hp/b.max,.071,.074,brasa,14,0,.785)
  }
  for(const r of riscos){
   const chao=cel(r.x,r.z).y;anel(r,r.r,brasa,chao+.09,t*1.4);
   if(r.t<0){brilhar(r.x,.6,r.z,3.5,0xff4133,.74);anel(r,r.r*.68,0xffb344,.54,t)}
   else anel(r,r.r*(1-r.t),0xff9945,chao+.08,-t)
  }
  detalhes(t,luz);
  for(const p of partes){
   const d=p.tipo==='vapor'?.082+(1-p.t)*.136:p.tipo==='poeira'?.067:.093;
   cubo(p.x,p.y,p.z,d,p.tipo==='metal'?.193:d,d*.72,p.tom,['vapor','poeira','folha','madeira'].includes(p.tipo)?8:14,t*5,t*3)
  }
  if(s.barco)barquinho(s.x,-.1+sin(t*3)*.05,s.z,s.ang,t);
  if(molhado())anel(s,s.barco?1.56:.78+.06*cos(t*6),0xbefbf3,-.13,t*.28,14);
  const g=gestos,of=g.oficio,etapa=of?faseForja(of.f):-1;
  let item=ataque?ataque.item:forja>0?'martelo':golpe>0?arma:plano?({bloco:'pedra',ponte:'madeira',tocha:'tocha',agua:'agua'})[plano]||'martelo':s.item;
  if(item==='espada'&&!ataque&&!golpe&&!g.espada)item='';
  if(of?.metal)item=etapa<4?'tenaz':etapa<7?'martelo':etapa===7?'tenaz':of.k==='espada'?'espada':'picareta';
  if(!ataque&&!of){
   if(g.acao?.tipo==='comer')item='lanche';
   if(g.acao?.tipo==='pescar')item='vara';
   if(g.acao?.tipo==='regar')item='agua'
  }
  const golpeAtual=of?.metal?pulsoMartelo(of.f):forja>0?abs(sin(forja*7)):golpe>0?sin(PI*golpe/.33):0;
  if(item==='tocha')luz(s.x,s.y+1.62,s.z,0xff9729);
  if(imune>.01&&s.pv<maxPV())brilhar(s.x,s.y+1,s.z,2,0xff8561,.41);
  preencher(visor.heroi,()=>pessoa(s.hero,s.x,s.y+(molhado()?.064*sin(t*5):0)-g.nado*.38,s.z,g.rumo,t,passo,s.barco?0:g.vel,golpeAtual,nado&&!golpeAtual?'':item,1,max(0,esquiva/.39),s.colete,nado,ataque,g),true);
  if(ataque&&!ataque.recurso&&ataque.f>.32&&ataque.f<.66){
   const {tipo,f,ang}=ataque,progresso=(f-.32)/.34;
   local(s.x,s.y,s.z,0,ang,0,()=>{
    for(let j=0;j<12;j++){
     const p=limita(progresso-.021*j,0,1),a=(p-.46)*2.55;
     const x=tipo===0?sin(a)*1.94:0;
     const z=tipo===0?cos(a)*1.94:tipo===1?.98+p*1.89:1.91*cos(a-.12);
     const y=ataque.diagonal?1.96-1.42*p:tipo===2?1.41-1.21*sin(a):1.18-.28*p;
     cubo(x,y,z,.11-j*.006,.084,.13,tipo===2?0xffab40:0x90f5ff,14)
    }
   })
  }
  if(plano){
   const a=naFrente(),c=valido(a)?0x4dffbd:0xff4330,r=plano==='abrigo'?1.5:.5,h=a.agua?0:a.y+.08;
   for(const d of [-1,1]){
    cubo(a.x+d*r,h,a.z,.084,.09,2*r,c,14);cubo(a.x,h,a.z+d*r,2*r,.09,.084,c,14)
   }
   brilhar(a.x,h+.28,a.z,1.4,c,.61)
  }
  if(s.sub&&!luzes.some(l=>l.d<3))luz(s.x,s.y+2.5,s.z,0x8db5ff,.01);
  if(!s.sub)for(let j=0;j<30;j++){
   const x=floor(s.x/12)*12+ruido(j,3)*30-9+cos(j+t*.61),z=floor(s.z/12)*12+ruido(j,5)*30-9+sin(j+t*.83);
   const y=1.3+sin(t+j)*.69;
   if(dist(s,{x,z})<10&&!cel(x,z).agua){
    cubo(x,y,z,.052,.055,.08,0xffe774,14,t,j);
    if(diaAtual<.42)brilhar(x,y,z,.7,0xffcc43,.52)
   }
  }
 },true);
 ambiente(t,diaAtual,s.sub,alvoCam,luzes);visor.mostrar();letras()
}
const faiscas=()=>s.selos.filter(i=>i>0&&i<4).length;
function objetivo(){
 let dest,txt;
 if(s.sub){
  const runa=locais.find(a=>a.tipo==='runa'&&!s.runas[a.id]);
  const voltar=s.selos.includes(localAtual())&&(s.sub!==5||s.fim);
  dest=chefao||runa||locais.find(l=>l.tipo===(voltar?'saida':'altar'));
  txt=chefao?'Vença o guardião':voltar?'Volte à superfície':runa?runa.nome:'Alcance o altar'
 }else if(!s.feito[0]){dest=locais[0];txt='Fale com Seu Edilson'}
 else{
  const i=[1,2,3,4].find(i=>!s.selos.includes(i))||4;
  dest=locais.find(l=>l.i===i&&['arco','farol'].includes(l.tipo));
  txt=s.fim?'Explore as cinco ilhas':(localAtual()===i?'Entre no arco':'Viaje até '+ilhas[i]);
  if(i===4&&localAtual()===4)txt='Entre no farol'
 }
 return {dest,txt}
}
function radar(dest){
 const c=$('radar').getContext('2d');
 c.fillStyle=s.sub?'#191d30':'#217e92';c.fillRect(0,0,250,250);c.save();c.translate(125,125);c.rotate(PI/4);c.scale(7,7);c.translate(-s.x,-s.z);
 for(let x=round(s.x)-18;x<=round(s.x)+18;x++)for(let z=round(s.z)-18;z<=round(s.z)+18;z++){
  const a=terreno(x,z);if(a.agua||a.parede)continue;
  c.fillStyle=a.obj==='arvore'?'#32735a':a.tipo==='trilha'?'#ffda89':a.tipo==='areia'?'#f2c988':s.sub?'#777090':'#84b570';
  c.fillRect(x-.5,z-.5,1.12,1.12);
  if(interacoes.includes(a.obj)){c.fillStyle='#17283e';c.fillRect(x-.8,z-.8,1.6,1.6);c.fillStyle=a.obj==='npc'?'#fff3cb':'#66ece5';c.fillRect(x-.5,z-.5,1,1)}
 }
 for(const b of bichos){c.fillStyle='#ff6351';c.fillRect(b.x-.7,b.z-.7,1.4,1.4)}
 c.translate(s.x,s.z);
 if(dest){
  c.save();c.rotate(-atan2(dest.x-s.x,dest.z-s.z));c.translate(0,min(15,dist(dest,s)));c.rotate(.78);
  c.fillStyle='#513522';c.fillRect(-1.48,-1.48,2.96,2.96);c.fillStyle='#ffcd41';c.fillRect(-1,-1,2,2);c.restore()
 }
 c.rotate(-s.ang);c.fillStyle='white';c.strokeStyle='#152736';c.lineWidth=.5;
 c.beginPath();c.moveTo(0,1.75);c.lineTo(-1.28,-1.28);c.lineTo(0,-.79);c.lineTo(1.28,-1.28);c.closePath();c.fill();c.stroke();c.restore()
}
function retrato(){
 const c=$('rosto').getContext('2d');c.clearRect(0,0,144,144);
 function b(x,y,w,h,tom){c.fillStyle=tom;c.fillRect(x,y,w,h)}
 const camisa=['#d14432','#26a293','#7454bd'][s.hero],pele=['#dd915a','#aaa3b7','#eda358'][s.hero];
 b(24,99,96,48,'#233247');b(32,103,80,31,camisa);b(63,119,18,14,'#ffc753');
 b(31,38,82,72,'#39242b');b(36,55,72,51,pele);b(40,62,63,37,s.hero===1?'#d6ced4':'#ffbd75');
 for(const d of [-1,1]){
  b(63+d*20,68,18,16,'#fff4db');b(66+d*18,67,12,17,'#261c28');b(67+d*18,68,5,5,'white');b(60+d*20,60,23,5,'#412933')
 }
 b(63,94,18,4,'#8f3f38');
 if(!s.hero){
  b(8,40,128,15,'#ac5c28');b(8,36,128,12,'#ffda7a');b(33,12,78,27,'#ffcd67');b(40,6,64,8,'#ffe496');b(32,27,80,10,camisa);
  b(91,25,13,13,'#ffb743');b(95,28,7,7,'#21878a')
 }else if(s.hero===1){
  for(const x of [13,96]){b(x,24,35,32,pele);b(x+7,29,21,20,'#e48c87')}b(63,84,18,10,'#39242b');b(67,98,10,8,'white')
 }else{b(22,36,100,16,camisa);b(35,16,74,22,camisa);b(50,4,44,16,camisa);b(23,42,98,6,'#ffba47');b(62,79,37,12,pele)}
}
function hud(){
 const {dest,txt}=objetivo();radar(dest);
 $('nome').textContent=herois[s.hero];$('nivel').textContent=['Palha','Ferro','Aço','Cristal','Maré'][min(s.colete,4)];$('vida').style.width=100*s.pv/maxPV()+'%';
 $('pv').textContent=s.pv+' / '+maxPV();$('mana').style.width=s.pm+'%';
 $('hora').textContent=(hora()<6||hora()>18?'☾  ':'☀  ')+[floor(hora()),floor(hora()*60)%60].map(v=>String(v).padStart(2,'0')).join(':');
 $('capitulo').textContent=s.sub?ilhas[localAtual()]:s.fim?'Maré de Cacau':s.feito[0]?'Faíscas  '+faiscas()+'/3':'A maré de cacau';
 $('objetivo').textContent=gestos.oficio?.metal?etapas[faseForja(gestos.oficio.f)]:gestos.rebater?'Contra-ataque  ·  J':txt;
 const a=proximo=contexto();$('acao').hidden=!a;
 if(a)$('acao').innerHTML='<span class="e">E　</span>'+legenda(a);
 $('chefe').hidden=!chefao;document.body.classList.toggle('duelo',!!chefao);
 if(chefao){$('chefe').firstChild.textContent=chefes[localAtual()]+(innerWidth<541?'  ·  Você '+s.pv+' PV':'');$('chefe').querySelector('span span').style.width=100*chefao.hp/chefao.max+'%'}
 $('magia').disabled=magia>0||s.pm<24;$('rolar').disabled=folego>0||molhado();$('obra').classList.toggle('ativo',!!plano);
 $('balde').hidden=!s.balde;
 $('etiqueta').style.display='none'
}

function trocar(i){s.hero=i;retrato();fechar();aviso(herois[i])}
function turma(){
 painel('Turma de Itabuna','<p>Melhore a espada, o colete e as ferramentas na forja. O equipamento acompanha a turma. Use K para a magia.</p>',
 herois.map((n,i)=>[n+'  ·  '+['Peidão sísmico','Drible de esgoto e imunidade','Pão podre e cura'][i],()=>trocar(i)]))
}
function mapa(){
 const op=ilhas.map((n,i)=>[(s.selos.includes(i)?'✓  ':'')+n+'  ·  '+(!s.portos.includes(i)?'Viaje pelo mar':'Voltar à vila'),()=>viajar(i),s.portos.includes(i)&&!chefao]);
 if(s.sub)op.unshift(['Sair da mina',()=>viajar(localAtual(),false,true),!chefao]);
 painel('Carta das ilhas','<em>'+ilhas[localAtual()]+'  ·  Dia '+dia()+'  ·  Mundo '+s.seed+'</em><p>O leste fica abaixo e à direita na tela. Siga a estrada de areia até a praia. Use E para navegar e E perto de outra margem para descer. O losango amarelo mostra o objetivo.</p><p>Depois do desembarque, a guilda libera a viagem rápida. Cada ilha esconde um monumento em uma clareira ao norte ou ao sul. Descobertas  ·  '+ilhas.filter((_,i)=>s.achados['ilha'+i]).length+'/5.</p>',op)
}
function diario(){
 painel('Maré de Cacau','<p>Na festa de Itabuna, Seu Edilson ligou o carro ao farol. Reeis puxou a alavanca de pausa e o mar virou cacau.</p><em>'+objetivo().txt+'</em><p>Recupere as três faíscas em qualquer ordem. Entre nos arcos de pedra a leste das vilas e encontre os guardiões.</p>'+
 [1,2,3,4].map(i=>'<p class="cartao">'+(s.selos.includes(i)?'✓ ':'◇ ')+chefes[i]+' · '+ilhas[i]+'</p>').join('')+
 (s.fim?'<em>'+s.fim+'</em>':''),[['Ver carta das ilhas',mapa],['Turma de Itabuna',turma],['Como jogar',ajuda]])
}
function ajuda(){
 painel('Guia da guilda','<p><strong>Andar</strong>　WASD, setas ou analógico. Segure Shift ou empurre até a borda para correr. Entre no mar para nadar. Toque no chão para caminhar.</p><p><strong>Interagir</strong>　E ou botão central. A placa junto à casa azul recebe pedidos da guilda. Use a bancada de madeira para forjar.</p><p><strong>Atacar</strong>　Segure J ou a espada para lutar, derrubar árvores, minerar ou pescar perto dos cardumes. K ativa a magia, espaço esquiva e H come bolo.</p><p><strong>Guarda</strong>　F bloqueia. Ao aparar no instante certo, use J para contra-atacar. Segure e solte R para um ataque pesado. X saca ou guarda a espada e C examina a lâmina.</p><p><strong>Construir</strong>　B ou martelo. Aponte o herói e confirme com E ou toque num bloco próximo. B encerra. Use V com o balde na praia e de novo perto da grama.</p><p><strong>Explorar</strong>　M abre o mapa, I abre a mochila, Z muda a câmera. Use o retrato ou 1, 2 e 3 para trocar de herói.</p>',[['Voltar ao jogo',fechar]])
}
function pausa(){
 salvar();
 painel('Maré de Cacau','<em>Itabuna  ·  Mundo '+s.seed+'</em><p>'+(erroSave?'Armazenamento indisponível neste navegador.':'O progresso fica neste navegador. Cada semente tem seu próprio salvamento. Digite o número de um mundo anterior para voltar.')+'</p><input id="semente" type="number" aria-label="Semente do mundo" min="1" max="99999999" value="'+s.seed+'">',
 [['Continuar',fechar],['Como jogar',ajuda],[s.mudo?'Ativar efeitos sonoros':'Silenciar efeitos',()=>{s.mudo=!s.mudo;salvar();pausa()}],['Sortear semente',()=>{$('semente').value=1+floor(Math.random()*99999998)}],['Abrir mundo da semente',()=>{
  const n=Number($('semente').value);if(n>0&&n<1e8&&Number.isInteger(n)){fechar();carregar(n)}else $('semente').reportValidity()
 }]])
}
function rolar(){if(folego<=0&&!molhado()&&forja<=0){ataque=null;gestos.carga=gestos.guarda=0;esquiva=.39;folego=1.08}}
function aproximar(){zoom=!zoom;dimensionar()}
function soltar(){
 gestos.carga=gestos.guarda=0;tecla={};joy={x:0,y:0};pressionado=false;alvoToque=null;$('direcional').firstChild.style.transform=''
}
const comandos={r:carregarGolpe,f:proteger,c:examinar,x:guardar,e:()=>agir(),k:feitico,' ':rolar,h:recuperar,m:mapa,i:mochila,b:construir,v:regar,z:aproximar,1:()=>trocar(0),2:()=>trocar(1),3:()=>trocar(2),escape:pausa};
addEventListener('keydown',e=>{
 if($('painel').open||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();
 tecla[k]=true;if(!e.repeat){if(k==='j')atacar();else comandos[k]?.()}
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();delete tecla[k];if(k==='r')soltarGolpe()});
addEventListener('resize',dimensionar);addEventListener('pagehide',salvar);addEventListener('blur',soltar);
$('painel').oncancel=salvar;
$('acao').onclick=()=>agir();$('missao').onclick=diario;$('bussola').onclick=mapa;$('perfil').onclick=turma;
const icones={
 guarda:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM12 3V21M4 9H20',
 forte:'M13 2L5 13H11L8 22L20 9H14L17 2Z',
 mapa:'M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21Z M9 3V18M15 6V21',
 bolsa:'M8 7V5Q8 1 12 2Q16 1 16 5V7M4 19V11Q4 6 9 6H15Q20 6 20 11V19Q20 22 17 22H7Q4 22 4 19ZM4 13H20M10 13V16H14V13',
 lupa:'M16 16L22 22M18 10A8 8 0 1 0 2 10A8 8 0 1 0 18 10M6 10H14M10 6V14',
 pausa:'M6 4H9V20H6ZM15 4H18V20H15Z',
 obra:'M3 20L12 10L15 13L6 22ZM7 5Q13 0 19 7L17 9L21 12L18 15L11 8L7 9Z',
 balde:'M4 9H20L18 21H6ZM6 9V7A6 6 0 1 1 18 7V9M5 15H19',
 bolo:'M4 10L11 5L21 10V20H4ZM4 10H21M4 15H21M12 5V2',
 rolar:'M19 6A9 9 0 1 0 20 16M20 2V8H14M16 12L10 8V16Z',
 magia:'M12 1L15 9L22 12L15 15L12 23L9 15L2 12L9 9ZM19 2V6M17 4H21',
 golpe:'M7 14L17 3L22 2L21 7L10 17ZM4 12L12 20M8 16L3 21M2 20L4 22'
};
for(const [id,k,n] of [['mapa','m'],['bolsa','i'],['lupa','z'],['pausa','escape'],['bolo','h','Comer bolo'],['obra','b','Construir'],['balde','v','Usar balde'],['guarda','f','Bloquear'],['forte','r','Carregar golpe'],['rolar',' ','Esquivar'],['magia','k','Magia'],['golpe','j','Atacar ou coletar']]){
 const a=$(id)||document.createElement('button');
 if(n){a.id=id;a.title=n;$(['rolar','magia','golpe'].includes(id)?'luta':'atalhos').append(a)}
 a.setAttribute('aria-label',a.title);
 a.innerHTML='<svg viewBox="0 0 24 24" stroke="'+(id==='magia'?'#72f5ff':'#ffde99')+'" stroke-width="1.7" fill="#ffdc981c" stroke-linecap="round" stroke-linejoin="round"><path d="'+icones[id]+'"/></svg>'+(n?'<kbd>'+(k===' '?'Espaço':k.toUpperCase())+'</kbd>':'');
 if(k==='j'){
  a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);pressionado=true;atacar()};
  a.onlostpointercapture=()=>pressionado=false;a.onclick=e=>{if(!e.detail)atacar()}
 }else if(k==='r'){a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);carregarGolpe()};a.onpointerup=soltarGolpe;a.onpointercancel=()=>gestos.carga=0}else a.onclick=comandos[k]
}
const pad=$('direcional');
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return;
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=max(36,hypot(x,y));
 joy={x:x/d,y:y/d};pad.firstChild.style.transform='translate('+joy.x*33+'px,'+joy.y*33+'px)'
};
pad.onlostpointercapture=()=>{joy={x:0,y:0};pad.firstChild.style.transform=''};
tela.onpointerdown=e=>{
 const ray=new T.Raycaster(),p=new T.Vector3();
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-s.y),p);
 const a=cel(p.x,p.z);
 if(plano){const frente=naFrente();return colocar(frente.camadas&&dist(a,frente)<frente.camadas*.97?frente:a)}
 if(dist(s,a)<2.36){
  if(interacoes.includes(a.obj))return agir(a);
  if(recursos.includes(a.obj))return atacar(a)
 }
 alvoToque=a
};
let antes=performance.now();
function frame(agora){
 const dt=min(.15,max(0,(agora-antes)*.001));antes=agora;
 if(!$('painel').open&&!document.hidden){
  for(let resto=dt;resto>0;resto-=.03)atualizar(min(.03,resto));
  desenhar(s.tempo);
  if(s.tempo>=tempoHUD){hud();tempoHUD=s.tempo+.1}
 }
 requestAnimationFrame(frame)
}
carregar();frame(performance.now());
