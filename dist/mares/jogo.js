// Maré de Cacau • aventura independente. Coordenadas em pixels, relógio em segundos.
(() => {
'use strict';
const $=id=>document.getElementById(id), tela=$('vista'), c=tela.getContext('2d');
const {ret,oval,linha,luz,sorte}=Paisagem;
const {sin,cos,hypot,floor,round,abs,min,max}=Math;
const limite=(v,a,b)=>min(b,max(a,v)), dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const chave='da-roca-mares-v1', L=16, PASSO=Ilhas.passo, FIM=Ilhas.fim, ALT=188;
const ilhas=['Porto do Cacau','Mata do Lápis','Caldeira do Topete','Serra da Fumaça','Farol da Maré'];
const tons=['#ffd173','#c48aff','#ff8451','#85ebff','#ff77ac'];
const herois=[
 ['daroca','Da Roça','Bolinha de papel','Peidão sísmico','Explode em volta e rebate projéteis. Lança uma rajada para a frente.','#c6ed69'],
 ['menezes','Menezes','Drible de esgoto','Exército de ratos','Corre mais rápido e invoca cinco ratos que perseguem o inimigo.','#ffd074'],
 ['nikolas','Nikolas','Catarro verde','Pão podre','O nariz aerodinâmico dispara duas gotas. O pão cria uma nuvem que cura e envenena.','#74f4c6']
];
const chefes=[null,
 ['marco','Marcos • Traço vivo',310,'O lápis de Marcos está desenhando sozinho. Saia das colunas de tinta antes que se fechem!','Era um desenho de vocês voltando pra casa. A maré virou o papel do avesso!'],
 ['giant','Gigante • Pé de brasa',465,'O Gigante pisa no compasso da caldeira. Desvie das ondas de fogo e desvie das pedras.','O fundo da ilha tá batendo que nem coração. Tem um fio vermelho indo até o farol.'],
 ['dede','Dedé • Fumacinha',560,'Dedé sumiu na neblina. Procure o brilho azul e corra das nuvens que ficam no chão.','“Seu giló homi!” Aquele menino jurou que dava conta de segurar o mar sozinho.'],
 ['reeisBoss','Reeis • Braço da maré',940,'Reeis segura a hélice do farol com um braço só. Desvie da arrancada e quebre a crosta de cacau antes que a maré o leve.','Eu só queria dar uma pausa no tempo. Se a gente crescesse, ia sobrar quem pra brincar no porto?']
];
const moradores=[
 ['edilson','Seu Edilson',0,23,'Filho, eu liguei o carro no farol pra iluminar a festa. Reeis puxou a alavanca de pausa e o mar virou cacau! Três faíscas do motor voaram pras ilhas a leste.','Segure Shift pra correr. Entrou na água, começa a nadar. Dá pra nadar, construir pontes ou viajar pelo mapa depois de visitar uma ilha.'],
 ['lucas','Lucas Sapo',0,31,'Com o mar assim até dá pra assar bolo. Traz três cacaus e eu divido a receita.','Semente na terra, um pouquinho de paciência e pronto. Cada pé dá dois cacaus.'],
 ['jorge','Jorge',1,17,'Juro pelo trio, eu vi o Reeis lá no farol! O Marcos desenhou uma ponte, mas ela saiu mordendo todo mundo.','O trio não tem castigo, tem PAUSA! Fred lembra a outra metade do nosso toque?'],
 ['fred_conquista','Fred',2,17,'Topete, topete... PÃO DE QUEIJO! Errei de novo. O Gigante pisou aqui e o chão abriu. Procura o baú na mina ao norte.','O toque certo abre a gaveta do Jorge. E se a gente errar, disfarça e pede um lanche.'],
 ['paulinha','Tia Paulinha',3,17,'Meu Reeis ficou no farol. A chinela que mandei buscar ele voltou coberta de cinza! Me arranja três cristais pra tirar esse grude.','Se a fumaça cobrir o caminho, liga uma tocha. Os cristais brilham dentro das pedras.'],
 ['edilson','Seu Edilson',4,17,'O carro me trouxe por cima da serra. Encaixa as três faíscas ali no farol. Quando o motor girar, puxa o Reeis de volta!','Se faltar faísca, confira o mapa. As ilhas do meio têm um arco de pedra do lado nascente.']
];
const novo=()=>({v:1,pet:0,adotados:[],carro:{x:195,y:292,dir:1,vx:0,vy:0,dentro:false},x:320,y:272,h:0,pv:110,pm:70,nivel:1,xp:0,pontos:0,forca:0,vigor:0,foco:0,
 torre:false,runas:[],reliquias:[],mina:false,tempo:0,visitas:[0],selos:[],bau:[],feito:{},fim:'',volta:[320,272],blocos:{},cortes:{},objetos:{},
 bolsa:{prancha:12,madeira:20,pedra:6,terra:0,cristal:0,cacau:1,semente:4,bolo:4,moeda:0,peixe:0,tocha:3,kit:0},
 arma:0,colete:0,feitiço:0,som:true,stats:{arvores:0,golpes:0,vitorias:0,quedas:0,colheitas:0,obras:0,blocos:0}});
let s=novo(),aberto=false,ensaio=null;
const golpes={};
try{const salvo=JSON.parse(localStorage.getItem(chave));if(salvo?.v===1)s=salvo}catch{}
function salvar(){
  if(!aberto)return false;
  try{localStorage.setItem(chave,JSON.stringify(ensaio||s));return true}catch{avisar('Sem espaço para salvar neste navegador.');return false}
}
const vida=()=>110+s.vigor*20+8*(s.nivel-1), mana=()=>70+s.foco*12, meta=()=>60+25*s.nivel;
const hora=()=> (8+s.tempo/15)%24, dia=()=>1+floor((120+s.tempo)/360);
const noite=()=>hora()>=18||hora()<6;
const ilha=x=>limite(floor((x/L+(PASSO-48)/2)/PASSO),0,4);
const TORRE=4*PASSO*L;
const pos=(i,k)=> (i*PASSO+k)*L;
const id=(u,v)=>(s.mina?'m':'')+u+','+v;
// Saves anteriores registravam água ao retirar uma prancha. Na nova ilha
// o fundo mudou, mas qualquer ponte ainda de pé continua com o jogador.
const tipo=(u,v)=>{
  const piso=s.blocos[id(u,v)];
  if(piso==='mar'&&!s.mina&&Ilhas.vizinha(u,v)===Ilhas.soneca)return Ilhas.solo(u,v);
  return piso??Ilhas.solo(u,v,s.mina);
};
const solido=(u,v)=>['muro','pedra','cristal','base'].includes(tipo(u,v));
const ativa=(u,v)=>!s.mina&&!(s.cortes[id(u,v)]>s.tempo);
const abrigo=i=>pos(i,13);
const pessoas=moradores.map(([a,n,i,x],j)=>({a,n,i,j,x:pos(i,x),y:j===1?275:272}));
function itens(){
  return Object.entries(s.objetos).filter(([k])=>k.startsWith('m')===s.mina).map(([k,o])=>{
    const [u,v]=k.replace('m','').split(',').map(Number);
    return {k,o,u,v,x:u*16+8,y:v*16+8};
  });
}
let w,h,cx,cy,t=0,tremer=0,aviso=0,arma=0,magia=0,inv=0,cura=0,canto=0,salvoEm=0,agitar=0;
let p={x:s.x,y:s.y,vx:0,vy:0,dir:1,face:'s',chao:true}, teclas={},toques={},alvo=null,acao=null;
let passada=0,duracaoGolpe=.37;
let prova=null,chefe=null,inimigos=[],tiros=[],efeitos=[],zonas=[],pesca=null,slot=0,passo=0;
const viagem=criarExpedicao({s,p,c,tipo,pode,hora,dia,noite,ganha,xp,avisar,som,salvar,fechar,painel,legenda,virar,faisca,fonteDosEspelhos,praia,
  preparar(){
    chamado=false;destino=null;slot=0;pesca=null;inv=1;soltar();encerrarLuta();
  }
});
const barco=viagem.v;
// Uma construção da vila pode ter mudado para o ponto salvo na versão anterior.
if(!barco.ativo&&!s.mina&&!s.torre&&!s.carro.dentro&&!pode(p.x,p.y)){
  const livre=Veleiro.margem(p,(x,y)=>pode(x,y)&&tipo(floor(x/L),floor(y/L))!=='mar',192);
  if(livre){p.x=s.x=livre.x;p.y=s.y=livre.y}
}
const dialogo=$('janela');
let audio;
function som(f,d=.1,tipo='triangle',fim=f*1.3,vol=.055){
  if(!s.som||!audio)return;
  const o=audio.createOscillator(),a=audio.createGain(),n=audio.currentTime;
  o.type=tipo;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(fim,n+d);
  a.gain.setValueAtTime(vol,n);a.gain.exponentialRampToValueAtTime(.0001,n+d);
  o.connect(a);a.connect(audio.destination);o.start();o.stop(n+d);
}
function ligar(){
  if(!s.som||!window.AudioContext)return;
  if(!audio)audio=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function avisar(txt,d=2.5){$('aviso').textContent=txt;aviso=d}
function faisca(x,y,cor,n=11,vel=65){
  for(let j=0;j<n;j++){
    const a=Math.random()*6.28,v=Math.random()*vel;
    efeitos.push({x,y,cor,vx:cos(a)*v,vy:sin(a)*v-22,d:.3+Math.random()*.4});
  }
}
function texto(x,y,msg,cor='#ffe48a'){efeitos.push({x,y,msg,cor,vx:0,vy:-35,d:.9})}
function ganha(q){
  for(const [k,v] of Object.entries(q))s.bolsa[k]+=v;
  som(650,.18);texto(p.x,p.y-51,Object.entries(q).map(([k,v])=>'+'+v+' '+k).join('  '));
}
function xp(n){
  s.xp+=n;
  while(s.xp>=meta()){
    s.xp-=meta();s.nivel++;s.pontos+=2;s.pv=vida();s.pm=mana();
    avisar('Nível '+s.nivel+'! Distribua 2 pontos no retrato.',4);som(520,.7,'triangle',1400);
    faisca(p.x,p.y-18,'#ffd568',36,110);
  }
}
function centro(o){return {x:o.x,y:o.y-(o.alt||18)}}
function pode(x,y){
  if(chefe)return hypot((x-chefe.base)/223,(y-272)/156)<1;
  if(s.torre)return x>=TORRE+174&&x<=TORRE+636&&y>=97&&y<=414;
  if(x<9||x>FIM*L-9||y< -1024||y>ALT*L-8)return false;
  for(const a of [-6,6])for(const b of [-4,3])if(solido(floor((x+a)/L),floor((y+b)/L)))return false;
  if(!s.mina){
    const k=x%(L*PASSO);
    if(abs(k-208)<46&&y>168&&y<202)return false;
    if(abs(k-400)<24&&y>0&&y<23)return false;
    if(abs(k-560)<49&&y>482&&y<521)return false;
  }
  return true;
}
function transporte(x,y,mina=false){
  viagem.cancelar();s.mina=mina;if(mina){transicaoMina=t;ancora=null}s.torre=false;prova=null;destino=null;chamado=false;s.carro.dentro=false;
  if(!pode(x,y)){s.mina=false;x=pos(ilha(x),20);y=272}
  Object.assign(p,{x,y,vx:0,vy:0});s.x=x;s.y=y;inv=2;chefe=null;tiros=[];zonas=[];inimigos=[];pesca=null;cx=null;
  faisca(x,y-20,'#91ffde',24);salvar();
}
const rumos=['e','se','s','sw','w','nw','n','ne'];
const anguloDoHeroi=()=>rumos.indexOf(p.face)*Math.PI/4;
let ultimaDirecao=-1;
function virar(dx,dy){
  if(dx)p.dir=Math.sign(dx);
  if(dx||dy)p.face=rumos[(round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
}
// O carro persiste no mapa. Mesmo o piloto automático percorre o mar em tempo real.
let destino=null,chamado=false;
function podeDirigir(){return !viagem.emPartida()&&!barco.ativo&&!s.mina&&!s.torre&&!chefe&&!prova}
function carroAcao(){
  const v=s.carro;
  if(!podeDirigir())return avisar('Encontre o carro na superfície, fora de combate.');
  if(v.dentro){
    if(!pode(p.x,p.y)||tipo(floor(p.x/L),floor(p.y/L))==='mar')return avisar('Pouse em solo livre para sair.');
    destino=null;v.dentro=false;v.vx=v.vy=0;
    const dx=[-39,39,-24,24,0].find(d=>pode(p.x+d,p.y)&&tipo(floor((p.x+d)/16),floor(p.y/16))!=='mar');
    p.x+=dx;s.x=p.x;inv=2;som(165,.24);salvar();return;
  }
  if(dist(p,v)>62){
    chamado=!chamado;
    return avisar(chamado?'Seu Edilson está trazendo o carro.':'Chamada cancelada.',3);
  }
  chamado=false;v.dentro=true;v.vx=0;v.vy=0;pesca=null;encerrarLuta();
  p.x=v.x;p.y=v.y;slot=0;som(90,.6,'sawtooth',310,.04);
  avisar('Dirija com as setas ou o direcional. Espaço acelera.',3);salvar();
}
function rota(x,y,nome){
  fechar();
  if(!podeDirigir())return avisar('Volte à superfície para usar o carro.');
  destino={x,y,nome};
  if(!s.carro.dentro){
    if(dist(p,s.carro)<=62)carroAcao();
    else chamado=true;
  }
  avisar(chamado?'Espere o carro chegar. Entre para seguir viagem.':'Rumo a '+nome+' • mova para dirigir manualmente.',3);
}
function dirigir(dt,dx,dy){
  const v=s.carro;
  if(chamado&&!v.dentro){
    const d=dist(p,v);
    if(d<=45){chamado=false;som(620,.18);avisar('Carro pronto! Toque em Entrar no carro.')}
    else{v.dir=Math.sign(p.x-v.x)||v.dir;v.x+=(p.x-v.x)*dt*396/d;v.y+=(p.y-v.y)*dt*396/d}
    return;
  }
  if(dx||dy)destino=null;
  if(destino){
    const d=dist(destino,v);
    if(d<12){avisar(destino.nome+' • Chegamos!');destino=null;v.vx=0;v.vy=0}
    else{dx=(destino.x-v.x)/d;dy=(destino.y-v.y)/d}
  }
  const vel=destino?min(412,dist(destino,v)*5):teclas.jump?385:238;
  const escala=vel/max(1,hypot(dx,dy));
  v.vx+=(dx*escala-v.vx)*min(1,dt*8);v.vy+=(dy*escala-v.vy)*min(1,dt*8);
  if(abs(v.vx)>4)v.dir=Math.sign(v.vx);
  virar(dx,dy);
  p.x=v.x=limite(v.x+dt*v.vx,16,FIM*L-16);p.y=v.y=limite(v.y+dt*v.vy,-1000,ALT*L-16);
  s.x=p.x;s.y=p.y;p.vx=v.vx;p.vy=v.vy;p.correndo=false;p.chao=false;
  p.agua=tipo(floor(p.x/16),floor(p.y/16))==='mar';
  if(hypot(v.vx,v.vy)>32&&Math.random()<dt*22)faisca(v.x-v.dir*28,v.y-3,p.agua?'#befff5':'#ffe3b3',2,27);
}
function desenharCarro(){
  const v=s.carro;
  if(!visivel(v.x))return;
  const ar=chamado||!pode(v.x,v.y)||tipo(floor(v.x/16),floor(v.y/16))==='mar'||v.dentro&&(teclas.jump||destino);
  Natureza.carro(c,v.x,v.y,t,v.dir,ar,noite(),v.vx,v.vy);
  if(!v.dentro&&dist(p,v)<95)legenda(v.x,v.y-69,chamado?'Seu Edilson':'Carro a gás');
}
const especies=['','Cachorro','Gato','Arara','Capivara','Coelho','Saruê','Sirizinho'];
const beneficios=['','Fareja moedas durante as viagens.','Afasta um fruto encantado a cada 9 segundos.','Recupera magia extra durante a corrida.','Recupera vida perto da água.','Acelera o crescimento da horta.','Dobra a recuperação do fôlego do veleiro.','Recolhe 3 madeiras extras ao derrubar uma árvore.'];
const tamanhos=[0,23,21,32,32,17];
const acompanhante={x:s.x,y:s.y,d:1,passo:0,tempo:0};
const fauna=[];
for(let i=0;i<5;i++){
  for(const [j,u,v] of [[1,18,20],[2,26,20],[3,36,20],[4,44,19],[5,12,16],[3,9,9],[5,22,24],[4,5,18]]){
    const x=pos(i,u),y=v*16;
    fauna.push({j,x,y,ox:x,oy:y,passo:x*.054,d:1});
  }
}
for(const a of Ilhas.externas){
  for(let k=0;k<5;k++){
    const x=a.x+cos(1.26*k)*105,y=a.y+sin(1.26*k)*74;
    fauna.push({j:k+1,x,y,ox:x,oy:y,passo:x*.12,d:1});
  }
}
const emSalto=b=>b.j===3||(b.j===2&&t-b.fuga<1.96);
function vidaAnimal(dt){
  if(chefe||s.torre||s.mina)return;
  for(const b of fauna){
    if(abs(b.x-p.x)>560||abs(b.y-p.y)>430)continue;
    const ave=b.j===3;
    const a=t*(ave?.63:.46)+b.passo;
    const raio=ave?88:26;
    const d=dist(p,b);
    let dx=b.ox+sin(a)*raio-b.x,dy=b.oy+cos(a*1.47)*raio*.6-b.y;
    // Um susto por aproximação. O gato primeiro se encolhe, salta e só então dispara.
    if(b.j===2){
      if(!p.correndo)b.alerta=false;
      if(p.correndo&&d<68&&!b.alerta&&!(b.fuga>t-2.4)){
        b.alerta=true;b.fuga=t;b.lado=b.x<p.x?-1:1;
        b.desvio=b.y<p.y?-1:1;
        som(590,.19,'triangle',1340,.02);
      }
      const desde=t-b.fuga;
      if(desde<1.96){
        const correndo=desde>.84&&desde<1.53;
        const vel=desde<.21?0:desde<.73?41:correndo?153:0;
        b.mov=correndo;b.d=b.lado;
        const passo=vel*dt;
        const livre=(x,y)=>pode(x,y)&&tipo(floor(x/L),floor(y/L))!=='mar';
        const x=b.x+b.lado*passo,y=b.y+b.desvio*passo*.20;
        if(livre(x,y)){b.x=x;b.y=y}
        else if(livre(b.x,b.y+b.desvio*passo))b.y+=b.desvio*passo;
        else if(livre(x,b.y))b.x=x;
        else b.lado*=-1;
        continue;
      }
    }
    if(d<28&&b.j>2){dx=2*(b.x-p.x);dy=2*(b.y-p.y)}
    const andou=hypot(dx,dy)>(ave?1:4);
    b.mov=andou;
    if(andou){
      b.d=dx<0?-1:1;
      const nx=b.x+dx*dt*1.55,ny=b.y+dy*dt*1.55;
      if(ave||tipo(floor(nx/L),floor(ny/L))!=='mar'){b.x=nx;b.y=ny}
    }
  }
  if(!s.pet||s.carro.dentro||barco.ativo)return;
  const a=acompanhante,d=dist(a,p);
  if(d>180){a.x=p.x-23;a.y=p.y+10}
  a.mov=d>30;
  if(a.mov){
    a.d=p.x>a.x?1:-1;a.passo+=dt;
    const vel=min(228,(d-26)*6);
    a.x+=(p.x-a.x)*vel*dt/d;a.y+=(p.y-a.y)*vel*dt/d;
  }
  a.tempo+=dt;
  if(s.pet===1&&a.tempo>22&&a.mov){a.tempo=0;ganha({moeda:2})}
  if(s.pet===2&&a.tempo>9&&inimigos.length){
    const b=proximo(a,94);
    if(b){a.tempo=0;ferir(b,32);faisca(b.x,b.y,'#ffdc85')}
  }
  if(s.pet===3&&p.correndo)s.pm=min(mana(),s.pm+dt*6);
  if(s.pet===4&&p.agua)s.pv=min(vida(),s.pv+dt*4);
  if(s.pet===5)for(const o of Object.values(s.objetos))if(o.tipo==='semente'&&s.tempo-o.quando<32)o.quando-=dt;
}
function animal(b,pet=false){
  const j=pet?s.pet:b.j,ave=j===3,a=t*11+b.passo;
  if(pet&&j===7){
    Animacao.sirizinho(c,b.x,b.y,t,b.d,b.mov);
    return;
  }
  if(pet&&j===6){
    Animacao.sarue(c,b,p,t);
    return;
  }
  if(!pet&&j===2&&t-b.fuga<1.96){
    Animacao.susto(c,b,t-b.fuga);
    return;
  }
  const y=b.y-(ave?21+sin(a*.5)*4:b.mov?abs(sin(a))*(j===5?6:2):0);
  oval(c,b.x,b.y,9,2.5,'#0c283d42');
  if(ave||b.mov){
    const tam=[0,32,32,38,40,27][j];
    Arte.animar(c,'pet',j-1,t*(ave?1.65:2.05)+b.passo,b.x,y+tam*(ave?.47:.14),tam,b.d);
  }else Arte.repouso(c,'pets',(j-1)*4,b.x,y,tamanhos[j]*.93,b.d,t+b.passo);
  if(pet&&dist(p,b)>40)legenda(b.x,y-25,'♥','#ffab98',false);
}
function adotar(j){
  const op=[];
  if(s.pet===j)op.push(['Descansar em casa',()=>{s.pet=0;fechar()}]);
  else op.push([s.adotados.includes(j)?'Levar comigo':'Adotar com 1 bolo',()=>{
    if(!s.adotados.includes(j)){s.adotados.push(j);s.bolsa.bolo--}
    s.pet=j;acompanhante.tempo=0;fechar();som(570,.25);avisar(especies[j]+' entrou para a turma!');
  },s.adotados.includes(j)||s.bolsa.bolo>0]);
  op.push(['Voltar',fechar]);
  painel(especies[j],'<p>'+beneficios[j]+'</p>Você pode trocar de companhia pelo botão Pets.',op);
  const cv=document.createElement('canvas');cv.width=260;cv.height=245;cv.style='width:130px;margin:auto';
  if(j===7){
    const ctx=cv.getContext('2d');
    function retrato(agora){
      if(!dialogo.open||!cv.isConnected)return;
      ctx.clearRect(0,0,260,245);
      Animacao.sirizinho(ctx,130,191,agora/1000,1,false,2.12);
      requestAnimationFrame(retrato);
    }
    requestAnimationFrame(retrato);
  }
  else if(j===6)Arte.altura(cv.getContext('2d'),'pets',40,130,231,212);
  else Natureza.item(cv.getContext('2d'),j,130,232,206);
  $('conteudo').querySelector('div').prepend(cv);
}
function pets(){
  painel('Companheiros','<p>Chegue perto de um animal para oferecer um bolo. Você pode levar um amigo por vez. Os companheiros ficam a salvo durante os duelos.</p>',
    especies.slice(1).map((n,i)=>[(s.pet===i+1?'♥ ':'')+n+' • '+(s.adotados.includes(i+1)?beneficios[i+1]:i===5?'Diário de bordo • Luzes do mangue':i===6?'Vença o Rei Bigode na Ilha da Tesoura':'Encontre na natureza'),()=>adotar(i+1),s.adotados.includes(i+1)]));
}
function movimento(dt){
  const dx=analogico?.x??(Number(!!teclas.right)-Number(!!teclas.left)),dy=analogico?.y??(Number(!!teclas.down)-Number(!!teclas.up));

  if(!ensaio&&(chamado||s.carro.dentro))dirigir(dt,dx,dy);
  if(pesca&&(dx||dy)){avisar(pesca.recife?.rede?'Resgate interrompido • volte à boia para tentar de novo.':'Vara guardada.');pesca=null}
  if(!s.mina&&!chefe&&!s.torre&&!prova)viagem.atualizar(dt,dx,dy,teclas,!!pesca?.recife);
  if(!s.carro.dentro&&!barco.ativo){
  const agua=!s.torre&&!chefe&&!s.mina&&tipo(floor(p.x/L),floor(p.y/L))==='mar';
  p.correndo=!!(!agua&&!pesca&&(dx||dy)&&(teclas.correr||teclas.shiftE||teclas.shiftD));
  const ritmo=agua?.69:p.correndo?1.82*(s.reliquias.includes(0)?1.12:1):1;
  const vel=(s.h===1?110:91)*(s.bivoltAte>s.tempo?1.56:1)*ritmo/max(1,hypot(dx,dy));
  if(dx||dy)ultimaDirecao=t;
  if(arma<=0)virar(dx,dy);
  p.vx=dx*vel;p.vy=dy*vel;
  s.pm=min(mana(),s.pm+dt*(10+s.foco));
  const x=p.x+dt*p.vx,y=p.y+dt*p.vy;
  const antesX=p.x,antesY=p.y;
  if(pode(x,p.y))p.x=x;
  if(pode(p.x,y))p.y=y;
  p.agua=!s.torre&&!chefe&&!s.mina&&tipo(floor(p.x/L),floor(p.y/L))==='mar';
  p.chao=!p.agua&&!s.mina&&!s.torre&&!chefe;
  if(p.agua)p.correndo=false;
  const andou=hypot(p.x-antesX,p.y-antesY);
  if(!andou){p.correndo=false;p.vx=p.vy=0}
  passada+=andou/(p.agua?47:p.correndo?51:36);
  if(!s.mina&&!s.torre&&!chefe)Animacao.passo(p,t,passada,tipo(floor(p.x/L),floor(p.y/L)));
  s.x=p.x;s.y=p.y;
  }
  const i=ilha(p.x);
  const externa=!s.torre&&!s.mina&&!chefe&&(p.y<0||p.y>592)&&Ilhas.vizinha(floor(p.x/L),floor(p.y/L));
  if(externa&&!p.agua){
    const a=externa;
    if(a&&a.j<10&&!s.feito['viu'+a.j]){s.feito['viu'+a.j]=true;avisar(a.nome+' • Santuário descoberto');xp(26)}
  }
  if(!s.mina&&!s.torre&&!chefe&&!externa&&!s.visitas.includes(i)&&!p.agua&&floor(p.x/L)%PASSO<48){
    s.visitas.push(i);avisar(ilhas[i]+' • Viagem liberada',3);xp(25);salvar();
  }
  if(prova&&hypot(p.x-pos(prova.i,35),p.y-524)>230){prova=null;inimigos=[];avisar('Prova interrompida.') }

}
function alimentar(){
  if(cura>0)return avisar('Espere '+Math.ceil(cura)+' s');
  if(!s.bolsa.bolo)return avisar('Prepare um bolo na oficina.');
  if(s.pv>=vida())return avisar('Vida cheia');
  s.bolsa.bolo--;const efeito=s.reliquias.includes(4)?85:55;s.pv=min(vida(),s.pv+efeito);cura=5;som(340,.36);faisca(p.x,p.y-30,'#88ffa2');texto(p.x,p.y-45,'+'+efeito+' PV');
}
const todos=()=>chefe?[chefe,...inimigos]:inimigos;
function proximo(o,r=310){
  let a=null;
  for(const b of todos()){
    const d=dist(o,centro(b));
    if(b.pv>0&&d<r){r=d;a=b}
  }
  return a;
}
function tiro(o,v,vel,dano,cor,mal=false,modo='',raio=4){
  const a=Math.atan2(v.y-o.y,v.x-o.x);
  tiros.push({x:o.x,y:o.y,vx:cos(a)*vel,vy:sin(a)*vel,dano,cor,mal,modo,raio,d:modo==='rato'?3:2.2});
}
function danoBase(){return 12+s.forca*3+s.arma*6+2*(s.nivel-1)}
function atacar(mira){
  if(viagem.emPartida())return viagem.chutar();
  if(s.carro.dentro||barco.ativo||viagem.emPartida()||pesca)return;
  if(arma>0)return;
  const tronco=mira?arvorePerto(mira.x,mira.y):arvorePerto(p.x,p.y-28,65);
  const manual=t-ultimaDirecao<.45;
  const ang=anguloDoHeroi();
  const adiante=tronco&&((tronco.x-p.x)*cos(ang)+(tronco.y-p.y)*sin(ang)>0);
  if(tronco&&(mira||(!manual||adiante)&&!proximo(centro(p),155)))return cortar(tronco);
  // O comando do jogador prevalece. Parado, o auxílio volta após soltar o direcional.
  const o=centro(p),a=!manual&&!mira&&proximo(o);
  const v=mira||(a?centro(a):{x:o.x+cos(ang)*210,y:o.y+sin(ang)*210});
  virar(v.x-o.x,v.y-o.y);
  const d=danoBase(),cor=herois[s.h][5];duracaoGolpe=arma=[.32,.23,.38][s.h]*(s.reliquias.includes(2)?.79:1);
  som([490,370,220][s.h],.11,'square',115,.022);s.stats.golpes++;
  if(s.h===2){
    const delta=Math.atan2(v.y-o.y,v.x-o.x);
    for(const j of [-1,1])tiro(o,{x:o.x+cos(delta+j*.036),y:o.y+sin(delta+j*.036)},335,round(d*.72),cor,false,'gota',5);
  }else tiro(o,v,380,s.h?round(d*.75):d,s.h?cor:'#fff7dd',false,s.h?'drible':'papel',5);
}
function magiaAtiva(){
  if(s.carro.dentro||barco.ativo||viagem.emPartida()||pesca)return;
  if(magia>0)return;
  if(s.pm<24){avisar('Recupere 24 PM',.6);return}
  magia=s.reliquias.includes(3)?2.35:3;s.pm-=24;tremer=3;som(145,.46,'sawtooth',44,.04);
  const o=centro(p),d=danoBase()+s.foco*4,a=t-ultimaDirecao>=.45&&proximo(o),cor=herois[s.h][5];
  if(s.feitiço){
    if(s.feitiço===1){
      inv=2.5;texto(p.x,p.y-45,'Escudo da maré','#9efaff');
    }else{
      const ang=a?Math.atan2(a.y-a.alt-o.y,a.x-o.x):anguloDoHeroi();
      for(let j=-2;j<=2;j++)tiro(o,{x:o.x+cos(ang+j*.23),y:o.y+sin(ang+j*.23)},305,round(d*1.8),'#ffae54',false,'fogo',9);
    }
  }else if(!s.h){
    for(const b of todos())if(dist(o,centro(b))<154)ferir(b,d*5);
    if(dialogo.open)return;
    for(const b of tiros)if(b.mal&&dist(o,b)<154){b.mal=false;b.vx*=-1;b.vy*=-1}
    // A onda central mantém o rebatimento. Uma rajada segue a direção escolhida.
    const ang=anguloDoHeroi();
    tiro(o,{x:o.x+cos(ang),y:o.y+sin(ang)},285,d,cor,false,'rajada',9);
    zonas.push({...o,r:154,d:.4,max:.4,cor,modo:'gas'});
    texto(p.x,p.y-46,'PEIDÃO!',cor);
  }else if(s.h===1){
    const ang=anguloDoHeroi();
    for(let j=-2;j<=2;j++)tiro(o,{x:o.x+cos(ang+j*.46),y:o.y+sin(ang+j*.46)},235,d,cor,false,'rato',7);
    texto(p.x,p.y-46,'TEKETEKETEKE!',cor);
  }else{
    zonas.push({...o,r:129,d:3,max:3,cor,modo:'pao',pulso:0});
    texto(p.x,p.y-46,'É AERODINÂMICO!',cor);
  }
  faisca(o.x,o.y,cor,32,145);
}
function encerrarLuta(){chefe=null;tiros=[];zonas=[];inimigos=[]}
function sofrer(n){
  if(inv>0||dialogo.open)return;
  const d=max(1,n-min(9,2*s.colete));s.pv=max(0,s.pv-d);inv=.78;tremer=4;
  texto(p.x,p.y-49,'−'+d,'#ff9582');som(120,.23,'sawtooth',42,.04);
  if(!s.pv){
    if(ensaio)return fimEnsaio('perdeu');
    s.stats.quedas++;s.pv=vida();s.pm=mana();transporte(...s.volta);
    painel('Resgate a gás','Seu Edilson veio voando e te deixou no abrigo. Seus itens estão a salvo. Os chefes já libertados continuam livres.',[['Voltar à aventura',fechar]]);
  }
}
function ferir(b,d){
  if(b.pv<=0)return;
  if(s.reliquias.includes(1)&&Math.random()<.18){d*=2;texto(b.x,b.y-64,'Crítico!')}
  b.pv-=d;b.hit=.13;texto(b.x,b.y-b.alt-15,d,'#fff9bb');faisca(b.x,b.y-b.alt,b.cor,5);
  if(b.pv>0)return;
  if(ensaio&&b===chefe)return fimEnsaio('venceu');
  s.stats.vitorias++;
  if(b===chefe){
    const i=b.i;
    s.selos.push(i);encerrarLuta();if(i===4)transporte(pos(4,39),272);xp(i*50+85);ganha({moeda:15*i,cristal:3,bolo:2});salvar();
    painel(i===4?'A última volta da hélice':'Faísca recuperada • '+s.selos.length+'/3',
      '<small>'+chefes[i][1].split(' •')[0]+'</small><p>“'+chefes[i][4]+'”</p>'+
      (i===4?'Jorge segura a mão de Reeis. Fred estende a outra. Da Roça tem uma última escolha na alavanca.':
      'O arco acende. '+['','Você aprendeu Escudo da Maré.','Você aprendeu Brasa de Cacau.','A fumaça abriu caminho até o farol.'][i]+'<p>+3 cristais, +2 bolos e '+(15*i)+' moedas.</p>'),
      i===4?escolhas():[['Continuar',fechar],['Ver a turma',()=>menu('turma')]]);
  }else{
    ganha({moeda:3,cacau:1,semente:1});xp(17);som(230,.28);
    if(prova&&--prova.restam===0){
      s.feito['guilda'+prova.i]=true;prova=null;s.colete++;ganha({moeda:30});xp(55);
      avisar('Prova concluída! +1 armadura e 30 moedas',4);salvar();
    }
  }
}
// Na fonte, os reflexos lutam com uma cópia da ficha. Mesmo ao recarregar
// no meio da luta, o arquivo salvo continua na praça, com a bolsa original.
function tempoDuelo(n){
  return (n/100).toFixed(2).replace('.',',')+' s';
}
function fonteDosEspelhos(){
  const op=chefes.slice(1).map((dados,k)=>{
    const i=k+1,livre=i===1||s.selos.includes(i);
    const melhor=s.reflexos?.[i];
    return [dados[1].split(' •')[0]+(melhor?' · '+tempoDuelo(melhor):livre?' · Enfrentar':' · Vença na história'),()=>iniciarEnsaio(i),livre];
  });
  const n=Object.keys(s.reflexos||{}).length;
  painel('Fonte dos Espelhos','<small>'+n+'/4 reflexos • melhores tempos</small>'+
    '<p>“Saudações, coadjuvante. Escolha quem vai perder no meu roteiro.” A assinatura é de Nicolas Carvalho. Alguém rabiscou embaixo: “Até a fonte já decorou o discurso.”</p>'+
    '<p>Treine contra Marcos ou repita uma luta vencida. Cada reflexo tem 25% mais vida. Você começa com PV e PM cheios e dois bolos de treino. Sua mochila, seus selos e o final ficam intactos.</p>'+
    (n===4?'<em>O segredo da fonte está no álbum da turma.</em>':'<em>Vença os quatro para descobrir o segredo da fonte.</em>'),op);
}
// Arena opcional. O Rei Bigode não ocupa um selo nem uma vaga na fonte.
const rei=5;
function conviteBigode(){
  const melhor=s.feito.tempoBigode;
  painel('Rei Bigode','<small>Ilha da Tesoura · '+(melhor?'Melhor tempo • '+tempoDuelo(melhor):'Desafio da barbearia')+'</small>'+
    '<p>“Davi, libera um corte de graça aí!”</p><p>“De graça só o cheirinho da loção! Mas, se vencer o rei, leva o aprendiz.”</p>'+
    '<p>Corra para fora das faixas antes que as pinças fechem. Desvie das bolhas ou rebata com a magia de Da Roça. Na segunda fase, os cortes se cruzam.</p>'+
    '<p>Você entra com vida e magia cheias e dois bolos de treino. A mochila fica na ilha.</p>',
    [['Desafiar Rei Bigode',()=>iniciarEnsaio(rei)],['Voltar à praia',fechar]]);
}
function fimBigode(venceu,tempo){
  const primeiro=venceu&&!s.feito.segredo15;
  const recorde=venceu&&(!s.feito.tempoBigode||tempo<s.feito.tempoBigode);
  if(recorde)s.feito.tempoBigode=tempo;
  if(primeiro){
    if(!s.adotados.includes(7))s.adotados.push(7);
    viagem.descobrir(15);
  }
  if(recorde)salvar();
  const op=[['Tentar de novo',()=>iniciarEnsaio(rei)],['Voltar à ilha',fechar]];
  if(venceu)op.unshift(['Ver Sirizinho',()=>adotar(7)]);
  painel(primeiro?'Um corte de graça!':venceu?recorde?'Novo recorde!':'Rei Bigode vencido':'O rei aparou seu chapéu',
    '<small>Rei Bigode · '+tempoDuelo(tempo)+'</small><p>'+
    (primeiro?'O aprendiz largou a cadeira e veio atrás de você! Sirizinho entrou em Pets. Ele recolhe 3 madeiras extras por árvore. Sua companhia atual está a salvo.</p><p>+28 XP · +12 moedas · Novo segredo no álbum.':
     venceu?'Melhor tempo • '+tempoDuelo(s.feito.tempoBigode):'Saia da faixa correndo de lado. Quando as tesouras se cruzarem, procure um espaço entre as duas marcas. Seus itens estão a salvo.')+'</p>',op);
}
function dueloBigode(b,dt){
  b.idade+=dt;b.hit-=dt;b.proximo-=dt;b.dir=p.x>=b.x?1:-1;
  if(!b.fase&&b.pv<=b.total/2){
    b.fase=2;som(128,.5,'triangle',390);faisca(b.x,b.y-30,'#ff94dc',30);
    avisar('Duas pinças • cuidado com o cruzamento!',1.4);
  }
  if(b.linhas){
    if(b.cortando){
      b.cortando-=dt;
      if(b.cortando<=0){b.cortando=0;b.linhas=null}
      return;
    }
    b.mira-=dt;
    if(b.mira>0)return;
    b.cortando=.38;tremer=3;som(820,.15,'triangle',103);
    // O dano ocorre uma vez, na linha marcada sob os pés. A faixa
    // permanece visível durante o recuo para mostrar onde houve o corte.
    if(b.linhas.some(l=>abs((p.x-l.x)*sin(l.ang)-(p.y-l.y)*cos(l.ang))<=l.r))sofrer(b.fase?26:21);
    return;
  }
  const ang=b.idade*(b.fase?1.46:1.03);
  b.x+=limite(b.base+141*cos(ang)-b.x,-dt*122,dt*122);
  b.y+=limite(272+78*sin(ang*1.53)-b.y,-dt*83,dt*83);
  // Passo lateral do caranguejo. Abra espaço para reagir ao leque de bolhas.
  const dx=b.x-p.x,dy=b.y-p.y,d=hypot(dx,dy);
  if(d<115){
    const recuo=min(235*dt,(115-d)*dt*8);
    b.x=limite(b.x+recuo*(d?dx/d:1),b.base-160,b.base+160);
    b.y=limite(b.y+recuo*(d?dy/d:0),181,363);
  }
  if(b.proximo>0)return;
  if(++b.vez%2){
    const a=Math.atan2(p.y-b.y,p.x-b.x);
    b.duracao=b.mira=b.fase?.91:1.15;
    b.linhas=[{x:p.x,y:p.y,ang:a,r:19}];
    if(b.fase)b.linhas.push({x:p.x,y:p.y,ang:a+Math.PI/2,r:18});
    b.proximo=b.duracao+.81;som(225,.28,'triangle',648);
  }else{
    const o=centro(b),ang=Math.atan2(p.y-18-o.y,p.x-o.x);
    const leque=b.fase?3:2;
    for(let j=-leque;j<=leque;j++){
      const a=ang+j*.49;
      tiro(o,{x:o.x+cos(a),y:o.y+sin(a)},b.fase?132:103,11,'#ff7592',true,'bolha',8);
    }
    b.proximo=b.fase?1.1:1.5;som(355,.26,'sine',650);
  }
}
function iniciarEnsaio(i){
  if(ensaio||chefe||prova||barco.ativo||s.carro.dentro||i!==rei&&i!==1&&!s.selos.includes(i))return;
  if(!salvar())return;
  ensaio=s;
  s=JSON.parse(JSON.stringify(ensaio));
  s.bolsa.bolo=2;s.pv=vida();s.pm=mana();
  iniciar(i);
  if(i!==rei)chefe.total=chefe.pv=Math.ceil(chefe.pv*1.25);
  Object.assign(p,{x:chefe.base-86,y:272,vx:0,vy:0,agua:false,face:'e',dir:1});
  limparEfeitosDeTreino();
}
function limparEfeitosDeTreino(){
  efeitos=[];arma=magia=cura=tremer=0;cx=null;ultimaDirecao=-1;
}
function fimEnsaio(resultado){
  const {i,idade}=chefe,tempo=max(1,round(idade*100));
  s=ensaio;ensaio=null;
  encerrarLuta();limparEfeitosDeTreino();soltar();
  Object.assign(p,{x:s.x,y:s.y,vx:0,vy:0,face:'s',chao:true,agua:false});
  inv=1;slot=0;
  if(resultado==='sair'){fechar();return}
  if(i===rei)return fimBigode(resultado==='venceu',tempo);
  const ganhou=resultado==='venceu',melhor=s.reflexos?.[i],recorde=ganhou&&(!melhor||tempo<melhor);
  let segredo=false;
  if(recorde){
    s.reflexos??={};s.reflexos[i]=tempo;
    if(!s.feito.segredo12&&[1,2,3,4].every(j=>s.reflexos[j])){
      segredo=true;viagem.descobrir(12);
    }
    salvar();
  }
  painel(segredo?'AURA SUPREMA!':ganhou?recorde?'Novo recorde!':'Duelo concluído':'O reflexo venceu',
    '<small>'+chefes[i][1]+' · '+tempoDuelo(tempo)+'</small><p>'+
    (segredo?'A fonte se abre. Um trovão! Outro! Atrás da estátua, Nicolas está fazendo o barulho com a boca. “Afirmativo. Os efeitos especiais também são de minha autoria.”</p><p>+12 moedas · +28 XP · Novo segredo no álbum.':
    ganhou?'Melhor tempo na fonte • '+tempoDuelo(s.reflexos[i]):'A água se acalma e você volta à praça com seus itens.')+'</p>',
    [['Tentar de novo',()=>iniciarEnsaio(i)],['Escolher reflexo',fonteDosEspelhos],['Voltar à ilha',fechar]]);
}
function iniciar(i){
  aviso=.05;fechar();encerrarLuta();
  const base=i===rei?Ilhas.tesoura.x:pos(i,i===4?25:39),pv=i===rei?470:chefes[i][2];
  chefe={x:base+66,y:272,base,i,pv,total:pv,alt:32,cor:i===rei?'#ff7957':tons[i],hit:0,idade:0,proximo:1.5,vez:0,dir:-1};
  inv=1;som(90,1,'sawtooth',38);slot=0;
}
function perigo(x,y,r,modo,b){
  zonas.push({x,y,r,cor:b.cor,d:modo==='nevoa'?3.6:1.24,max:modo==='nevoa'?3.6:1.24,modo,espera:.93});
}
function batalha(b,dt){
  const i=b.i,furia=b.pv<b.total*.5;
  if(furia&&!b.fase){
    b.fase=2;tremer=6;som(170,.6,'sawtooth',50,.045);
    faisca(b.x,b.y-b.alt,b.cor,40,138);
    avisar(['','A tinta transbordou!','O chão está rachando!','A névoa se fechou!','Pelo trio!'][i],1.2);
  }
  b.idade+=dt;b.hit-=dt;b.proximo-=dt;b.gesto=(b.gesto||0)-dt;
  b.dir=p.x>b.x?1:-1;
  const a=b.idade,o=centro(b),v=centro(p);
  if(b.corrida>0){
    b.corrida-=dt;b.x+=b.impulso*dt;b.y+=b.impulsoY*dt;faisca(b.x,b.y-6,b.cor,2);
    if(dist(o,v)<35)sofrer(23);
  }else if(b.aviso>0){
    b.aviso-=dt;
    if(b.aviso<=0){b.corrida=.53;som(200,.4,'sawtooth',65)}
  }else{
    const alvoX=limite(p.x+cos(a*.92)*145,b.base-176,b.base+176);
    b.x+=limite(alvoX-b.x,-65,65)*dt;
    b.y+=limite(p.y+sin(a*1.7)*76-b.y,-76,76)*dt;
    const d=dist(o,v);
    if(d<66){
      const f=(66-d)*dt*4/max(d,1);b.x+=(o.x-v.x)*f;b.y+=(o.y-v.y)*f;
    }
  }
  b.x=limite(b.x,b.base-203,b.base+203);b.y=limite(b.y,135,405);
  if(b.proximo<=0){
    b.gesto=.33;b.vez++;b.proximo=(furia?1.45:2.18)-(i===4?.22:0);som(360,.27,'triangle',95);
    if(i===1){
      for(let k=-1;k<=(furia?1:0);k++)perigo(v.x+k*64, v.y,15,'tinta',b);
    }else if(i===2){
      tremer=5;
      for(let j=0;j<10;j++)tiro(o,{x:o.x+cos(j*.628+a),y:o.y+sin(j*.628+a)},125,15,b.cor,true,'onda',10);
      perigo(v.x,v.y,25,'pedra',b);
    }else if(i===3){
      perigo(v.x,v.y,35,'nevoa',b);
      if(b.vez%2===0){faisca(b.x,b.y-28,b.cor,25);b.x=b.base+sin(a)*104}
    }else if(b.vez%2===1){
      b.aviso=.72;
      b.impulsoY=limite((p.y-b.y)*2.55,-520,520);
      b.impulso=limite((p.x-b.x)*2.55,-580,580);
    }
    if(i===3||b.vez%2===0||furia){
      const ang=Math.atan2(v.y-o.y,v.x-o.x),n=furia?2:1;
      for(let j=-n;j<=n;j++){
        const u=ang+j*.31;
        tiro(o,{x:o.x+cos(u),y:o.y+sin(u)},i===4?158:112,9+i,b.cor,true,'eco',5);
      }
    }
  }
}
function simular(dt){
  if(s.carro.dentro||barco.ativo||viagem.emPartida()||pesca)return;
  if(!chefe&&!prova&&!s.torre&&!s.mina&&viagem.emRefugio()){
    if(inimigos.length)inimigos.length=0;
    agitar=2;
  }
  if(chefe?.i===rei)dueloBigode(chefe,dt);
  else if(chefe)batalha(chefe,dt);
  if(dialogo.open)return;
  agitar-=dt;
  if(!s.torre&&!chefe&&!prova&&agitar<0){
    agitar=noite()?4:6;
    const u=floor(p.x/L)%PASSO,i=ilha(p.x);
    if((s.mina||u>=32||p.y>350||p.y<146||i>0&&u<11||noite()&&u>24)&&inimigos.length<(noite()?4:2)){
      const x=limite(p.x+(Math.random()<.5?-1:1)*195,10,FIM*L-10);
      inimigos.push({x,y:p.y-46,alt:8,vel:38+i*6,pv:32+i*10,cor:tons[i],hit:0,idade:0});
    }
  }
  for(const b of inimigos){
    b.idade+=dt;b.hit-=dt;
    const a=Math.atan2(p.y-12-b.y,p.x-b.x);
    b.x+=cos(a)*b.vel*dt;b.y+=(sin(a)*b.vel+sin(b.idade*4)*34)*dt;
    if(dist(centro(b),centro(p))<21)sofrer(noite()?13:8);
  }
  inimigos=inimigos.filter(b=>b.pv>0&&dist(p,b)<520);
  for(const b of tiros){
    if(b.modo==='rato'){
      const a=proximo(b,500);
      if(a){
        const ang=Math.atan2(a.y-a.alt-b.y,a.x-b.x);
        b.vx+=dt*10*(cos(ang)*270-b.vx);b.vy+=dt*10*(sin(ang)*270-b.vy);
      }
    }
    b.d-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.mal){
      if(abs(p.x-b.x)<8+b.raio&&abs(p.y-18-b.y)<17+b.raio){sofrer(b.dano);b.d=0}
    }else{
      for(const a of todos()){
        if(a.pv>0&&dist(b,centro(a))<(a===chefe?26:11)+b.raio){ferir(a,b.dano);b.d=0;break}
      }
    }
    if(dialogo.open)return;
  }
  tiros=tiros.filter(b=>b.d>0);
  for(const z of zonas){
    z.d-=dt;
    if(z.modo==='pao'){
      z.pulso-=dt;
      if(z.pulso<=0){
        z.pulso=.48;
        if(dist(z,centro(p))<z.r)s.pv=min(vida(),s.pv+4);
        for(const a of todos())if(dist(z,centro(a))<z.r)ferir(a,danoBase()+s.foco*3);
      }
    }else if(z.espera>0)z.espera-=dt;
    else if(z.espera<=0&&(z.modo!=='tinta'?dist(z,centro(p))<z.r+6:abs(z.x-p.x)<z.r+5))sofrer(15);
    if(dialogo.open)return;
  }
  zonas=zonas.filter(z=>z.d>0);
}
const ferramentas=['Ataque','Picareta','Ponte','Muro','Tocha','Plantar','Bolo'];
const materiais=['','','prancha','pedra','tocha','semente','bolo'];
function selecionar(j){
  if(barco.ativo||viagem.emPartida()||pesca)return;
  if(j===6)return alimentar();
  slot=j;
  avisar(['Ataque • toque no alvo ou segure J','Minere blocos ou acerte o tronco três vezes','Toque para colocar uma ponte de madeira','Toque para erguer um bloco de pedra','Toque para instalar a tocha','Toque na terra para plantar cacau'][j],1.8);
}
function protegido(u,v){
  const k=u%PASSO;
  return s.mina||hypot(u-Ilhas.soneca.u,v-Ilhas.soneca.v)<10||hypot(u-Ilhas.tesoura.u,v-Ilhas.tesoura.v)<9||hypot(u-Ilhas.estaleiro.u,v-Ilhas.estaleiro.v)<7||hypot(u-Ilhas.borrifo.u,v-Ilhas.borrifo.v)<6||hypot(u-Ilhas.espelho.u,v-Ilhas.espelho.v)<9||hypot(u-Ilhas.sinos.u,v-Ilhas.sinos.v)<8||hypot(u-Ilhas.pipa.u,v-Ilhas.pipa.v)<7||hypot((u-Ilhas.folego.u)/14,(v-Ilhas.folego.v)/12)<1||
    hypot(u-Ilhas.mangue.u,v-Ilhas.mangue.v)<8||hypot(u-Ilhas.moinho.u,v-Ilhas.moinho.v)<8||hypot(u-Ilhas.confeitaria.u,v-Ilhas.confeitaria.v)<5||v< -64||v>=ALT||u<0||u>=FIM||
    (v>=14&&v<=18&&((k>=12&&k<=23)||(k>=37&&k<=41)||k===31))||
    (abs(k-25)<3&&v>=-2&&v<=4)||(abs(k-35)<5&&v>=30&&v<=34)||
    (abs(k-17)<3&&v>=29&&v<=32)||(abs(k-(floor(u/PASSO)===4?29:35))<3&&v>=7&&v<=10);
}
function construir(x,y){
  if(s.torre||chefe||prova||s.carro.dentro||barco.ativo||viagem.emPartida())return avisar('Construção indisponível durante o desafio.');
  let u=floor(x/L),v=floor(y/L);

  const k=id(u,v),a=tipo(u,v),o=s.objetos[k],m=materiais[slot];
  if(dist(centro(p),{x,y})>116)return avisar('Chegue mais perto.',1);
  if(slot===1){
    if(o){
      if(o.tipo==='cabana')return avisar('Este abrigo é permanente.');
      ganha(o.tipo==='tocha'?{tocha:1}:{semente:1});delete s.objetos[k];
    }else if(arvorePerto(x,y)){
      return cortar(arvorePerto(x,y));
    }else if(!['pedra','cristal','muro','ponte','terra'].includes(a))return avisar('Procure uma rocha, árvore ou terra.',1);
    else if(!s.mina&&protegido(u,v)&&!(a==='ponte'&&Ilhas.vizinha(u,v)===Ilhas.soneca))return avisar('Alicerce protegido.',1);
    else if(a){
      const material=({ponte:'prancha',muro:'pedra'})[a]||a;
      ganha({[material]:1});s.blocos[k]=s.mina?'caverna':a==='ponte'||a==='muro'?Ilhas.solo(u,v):'estrada';s.stats.blocos++;xp(a==='cristal'?7:1);
    }else return;
  }else{
    if(!s.bolsa[m])return avisar('Falta '+m+'. Abra a bancada na mochila.');
    if(solido(u,v)||o||protegido(u,v)||a==='ponte'||slot===2&&a!=='mar'||slot!==2&&a==='mar')return avisar('Escolha um espaço livre.',1);
    if(slot===5&&a!=='terra')return avisar('Plante sobre a terra.');
    if(slot===3&&abs(u*16+8-p.x)<16&&abs(v*16+8-p.y)<14)return avisar('Saia do caminho do muro.');
    if(slot<4)s.blocos[k]=slot===2?'ponte':'muro';
    else s.objetos[k]={tipo:m,quando:s.tempo};
    s.bolsa[m]--;s.stats.obras++;if(s.stats.obras%5===0)xp(5);
  }
  if(!s.mina)viagem.trapiches.revisar();
  faisca(x,y,'#ffcc89');som(105);salvar();
}
// O diário também oferece a vara quando o veleiro está junto à margem.
function praia(){
  if(p.agua||barco.ativo||s.carro.dentro||s.torre||s.mina||prova||chefe||viagem.emPartida()||pesca)return;
  const local=Pescaria.orla(floor(p.x/L),floor(p.y/L),tipo);
  if(!local)return;
  const {dx,dy,n}=local;
  return ()=>{
    soltar();pesca=Pescaria.iniciar(p,dx,dy,noite());
    pesca.alcance=min(54,n*L);
    pesca.papel=viagem.papel();som(200);virar(dx,dy);slot=0;avisar('',0);
  };
}
function contexto(){
  if(chefe||prova)return null;
  if(s.carro.dentro)return [destino?'Assumir volante':'Sair do carro',()=>destino?destino=null:carroAcao()];
  if(pesca)return [{mira:pesca.pressao!=null&&pesca.seg>=.24?'Solte para lançar':'Lançar no verde',isca:'Agitar',fisgada:'Segure ou solte • puxar'}[pesca.fase],()=>{
    Pescaria.acao(pesca);som(pesca.fase==='fisgada'?530:260,.1);
  }];
  const op=[];
  function opcao(x,y,n,f,r=48){const d=dist({x,y},p);if(d<r)op.push([n,f,d+(n.startsWith('Adotar')?32:n==='Colher cacau'?-25:0)])}
  const i=ilha(p.x);
  if(s.torre){
    opcao(TORRE+404,409,'Sair do farol',()=>transporte(pos(4,39),272),46);
    Lendas.runas.forEach(([x,y],j)=>{
      if(!s.runas.includes(j))opcao(TORRE+x,y,'Runa • '+herois[j][1],()=>{
        if(j!==s.h)return avisar('Troque para '+herois[j][1]+' no retrato.');
        s.runas.push(j);som(330+j*150,.65);faisca(p.x,p.y,herois[j][5],36,127);
        avisar(s.runas.length===3?'O motor despertou! Volte ao centro.':'Runa acesa • '+s.runas.length+'/3');salvar();
      },41);
    });
    if(s.runas.length===3)opcao(TORRE+404,242,'Libertar Reeis',()=>arco(4),66);
    return op.sort((a,b)=>a[2]-b[2])[0];
  }
  if(s.mina){
    opcao(pos(i,25),124,'Sair da mina',()=>transporte(pos(i,25),47),39);
    if(!s.bau.includes(i))opcao(pos(i,17),424,'Abrir baú',()=>{
      s.bau.push(i);ganha({cristal:5,moeda:20,bolo:3});xp(55);salvar();
    },44);
    return op.sort((a,b)=>a[2]-b[2])[0];
  }
  const recife=viagem.pesqueiro();
  if(recife)return [recife.rede?'Soltar rede':'Pescar a bordo',()=>{
    soltar();barco.vx=barco.vy=p.vx=p.vy=0;
    pesca=Pescaria.iniciar(p,recife.x<p.x?-1:1,0,noite(),recife);
    pesca.golfinho=viagem.comGolfinho();
    som(200);avisar('',0);
  },recife.rede?null:'vara'];
  if(!barco.ativo&&!p.agua&&dist(p,Ilhas.tesoura)<94)return ['Desafiar o rei',conviteBigode];
  const nav=viagem.contexto();
  if(nav)return nav;
  for(const b of fauna)if(!s.adotados.includes(b.j))opcao(b.x,b.y,'Adotar • '+especies[b.j],()=>adotar(b.j),b.j===3?55:36);
  opcao(s.carro.x,s.carro.y,'Entrar no carro',carroAcao,62);
  for(const a of Ilhas.ilhotas)opcao(a.x,a.y,a.nome,()=>santuario(a),56);
  opcao(pos(i,i===4?29:35),145,'Feira',oficina,44);
  opcao(pos(i,17),503,Lendas.memoria[i][0],()=>monumento(i),42);
  if(i===4)opcao(pos(i,39),192,'Entrar no farol',()=>arco(4),44);
  opcao(pos(i,25),24,'Entrar na mina',()=>transporte(pos(i,25),129,true),40);
  opcao(pos(i,35),524,'Guilda',()=>guilda(i),42);
  for(const n of pessoas)opcao(n.x,n.y,n.n,()=>conversa(n),58);
  if(i>0)opcao(pos(i,39),272,'Arco de pedra',()=>arco(i),67);
  opcao(abrigo(i),210,'Descansar',()=>descanso(abrigo(i),216),39);
  const margem=praia();
  if(margem)op.push(['Pescar',margem,15,'vara']);
  for(const {k,o,x,y} of itens()){
    if(o.tipo==='semente'&&s.tempo-o.quando>=32)opcao(x,y,'Colher cacau',()=>{
      delete s.objetos[k];ganha({cacau:2,semente:2});s.stats.colheitas++;xp(9);
    },40);
    if(o.tipo==='cabana')opcao(x,y,'Descansar',()=>descanso(x,y),40);
  }
  return op.sort((a,b)=>a[2]-b[2])[0];
}
function descanso(x,y){
  painel('Rede de descanso','Recupere vida e magia. Este será o novo ponto de resgate.',[
    ...[['Amanhecer',7],['Anoitecer',19]].map(([n,h])=>[n,()=>{
      s.tempo+=((h-hora()+24)%24||24)*15;s.volta=[x,y];s.pv=vida();s.pm=mana();transporte(x,y);fechar();
    }])]);
}
// Conversas e menus pausam o relógio do mundo.
let analogico=null;
function zerarManete(){
  analogico=null;$('manete').style.transform='';
}
function soltar(){if(pesca)delete pesca.pressao;teclas={};toques={};alvo=null;zerarManete()}
function fechar(){soltar();dialogo.close();salvar()}
function painel(titulo,html,botoes=[]){
  soltar();
  const conteudo=$('conteudo');
  conteudo.innerHTML='<button class="fechar" aria-label="Fechar">×</button><h2>'+titulo+'</h2><div>'+html+'</div>';
  conteudo.querySelector('button').onclick=fechar;
  for(const [nome,fn,ativo=true] of botoes){
    const b=document.createElement('button');
    b.textContent=nome;b.disabled=!ativo;b.onclick=fn;
    conteudo.appendChild(b);
  }
  if(!dialogo.open)dialogo.showModal();
  dialogo.scrollTop=0;
}
function conversa(n){
  const j=n.j,b=s.bolsa,op=[],feito=s.feito[j];
  let fala=moradores[j][feito?5:4];
  const concluir=(texto,itens)=>{
    s.feito[j]=true;xp(42);ganha(itens);salvar();
    painel(n.n, '<p>“'+texto+'”</p><em>'+Object.entries(itens).map(([k,v])=>'+'+v+' '+k).join(' · ')+'</em>',[['Até já!',fechar]]);
  };
  if(!feito){
    if(j===0)op.push(['Vou buscar as faíscas',()=>concluir('Leva o tanque reserva. Meu carro está na frente da oficina. Pode dirigir ou ir a pé até o cais à direita pra pegar o veleiro. Procura Jorge na segunda ilha!',{bolo:2,madeira:10})]);
    if(j===1)op.push(['Entregar 3 cacaus • '+b.cacau+'/3',()=>{b.cacau-=3;concluir('O segredo é assar com um tiquinho de gás. Agora tu pode fazer bolo na mochila!',{bolo:5,moeda:12})},b.cacau>=3]);
    if(j===2)op.push(['Aprender o toque secreto',()=>concluir('Topete, topete... BISCOITO! Vai testar o Fred lá na Caldeira. E cuidado com os desenhos do Marcos!',{cristal:2})]);
    if(j===3){
      for(const r of ['Pão de queijo','Biscoito','Bolinho de chuva'])op.push(['Topete, topete... '+r+'!',()=>{
        if(r==='Biscoito')concluir('Agora sim, meu rei! Toma a reserva de emergência do Jorge.',{moeda:35,bolo:3});
        else painel('Fred','“Ô memória ruim a nossa. Vai perguntar ao Jorge!”',[['Tentar de novo',()=>conversa(n)]]);
      }]);
    }
    if(j===4)op.push(['Entregar 3 cristais • '+b.cristal+'/3',()=>{
      b.cristal-=3;s.colete++;concluir('A chinela voltou a voar! Costurei a sola no seu colete. Agora ele segura até pedrada.',{bolo:2,moeda:18});
    },b.cristal>=3]);
    if(j===5)op.push(['Conferir o motor',()=>concluir('Quem tem amigo tem tudo. Até motor de reserva!',{bolo:3,cristal:2})]);
  }
  if(s.fim&&feito)fala=['Agora o carro pega de primeira. De segunda a sexta!','Vai um pedaço de bolo?','Juro pelo trio, essa festa vai entrar pra história!','BISCOITO! Viu como eu sei?','Mandei o Reeis voltar antes do jantar.','O farol acendeu até lá em Itabuna.'][j];
  if(j===1||j===0)op.push(['Abrir oficina',()=>menu('oficina')]);
  op.push(['Até já!',fechar]);
  painel(n.n,'<small>'+ilhas[n.i]+'</small><p>“'+fala+'”</p>',op);
  const cv=document.createElement('canvas');cv.width=222;cv.height=270;
  cv.style='width:74px;height:90px;float:left;margin:0 16px 5px 0;background:#224659;border-radius:6px';
  Armaduras.vestir(cv.getContext('2d'),traje(n),111,256,0,'s',false,0,1,3.55);
  $('conteudo').querySelector('div').prepend(cv);
}
function monumento(i){
  const [n,historia,item,vantagem]=Lendas.memoria[i],ja=s.reliquias.includes(i);
  painel(n,'<small>Memória de Itabuna</small><p>'+historia+'</p><em>'+item+'</em> · '+vantagem,
    ja?[['Voltar',fechar]]:[['Pegar relíquia',()=>{s.reliquias.push(i);xp(37);som(440,.6);fechar();avisar(item+' • '+vantagem,4)}]]);
}
function arco(i){
  if(s.selos.includes(4)&&!s.fim&&i===4)return painel('A alavanca','O motor espera sua decisão.',escolhas());
  if(s.selos.includes(i))return painel(ilhas[i],'As águas aqui voltaram a correr. O arco brilha em paz.',[['Ver mapa',()=>menu('mapa')]]);
  if(i===4&&s.selos.length<3)return painel('Faltam faíscas','Recupere uma faísca em cada arco das três ilhas do meio.',[['Ver mapa',()=>menu('mapa')]]);
  if(i===4&&!s.torre)return painel('O relógio da maré','<p>As três faíscas se encaixam no carro. A torre abre uma passagem. Acenda cada runa com o herói indicado e volte ao centro do salão.</p>Use o retrato ou as teclas 1, 2 e 3 para trocar de classe.',[
    ['Entrar no farol',()=>{transporte(TORRE+404,294);s.torre=true;fechar()}]]);
  painel(chefes[i][1],'<small>Duelo • '+chefes[i][2]+' PV</small><p>'+chefes[i][3]+'</p>Segure Atacar para mirar automaticamente. Magia consome 24 PM. Use bolo para se curar.',[['Enfrentar',()=>iniciar(i)],['Preparar a turma',()=>menu('turma')]]);
}
function escolhas(){
  return ['Soltar a maré','Ligar o farol ao carro'].map((a,i)=>[a,()=>{
    s.fim=i?'O farol viajante':'O dia em que o mar voltou';
    s.tempo+=(24+17.3-hora())%24*15;salvar();som(380,1,'triangle',1140);
    painel(s.fim,'<small>Maré de Cacau • Final '+(i+1)+'/2</small><p>'+
      (i?'Seu Edilson adapta a hélice ao carro. Toda noite, o farol voa sobre as ilhas. Tia Paulinha tem certeza de que é a primeira vez que um filho volta pra casa de farol.':
      'O cacau se dissolve em mil peixinhos de luz. Lucas salva a última colher pra cobertura do bolo. Na areia molhada, Reeis aperta o braço de Jorge.')+
      '</p><p>“Topete, topete...” Fred respira fundo. “BISCOITO!” Da Roça dá um peidão que apaga as velas da festa inteira. Pela primeira vez, ninguém pede pausa.</p><em>'+s.stats.vitorias+' vitórias · '+s.stats.obras+' construções · Dia '+dia()+'</em>',
      [['Continuar explorando',fechar],['Ver estatísticas',()=>menu('turma')]]);
  }]);
}
const desafios=[
  ['madeira',15,'Torneio de biscoito','O toque secreto de Jorge e Fred ecoa no cais. A nova ponte aguenta até o Gigante.'],
  ['cristal',4,'Tinta indelével','A ponta do lápis de Marcos finalmente desenhou uma saída.'],
  ['peixe',2,'Moqueca lendária','Lucas prometeu usar outra panela para o bolo.'],
  ['semente',8,'Horta do Dedé','É jiló mesmo. Dedé jurou que era chocolate.'],
  ['pedra',12,'O relógio quebrado','O carro a gás volta a marcar as horas.'],
  ['cacau',5,'Cobertura perfeita','Lucas cobriu o bolo com tanto cacau que a maré quase voltou.'],
  ['bolo',3,'Banquete dos ratos','Menezes convocou uma seleção inteira para a ceia.'],
  ['terra',7,'Campo de batatas','Nikolas plantou a primeira batata aerodinâmica do mundo.'],
  ['tocha',5,'Chinela perdida','O caminho iluminado trouxe a chinela de Paulinha de volta.'],
  ['cristal',7,'Pacto do trio','Reeis, Da Roça e Jorge deixam as marcas das mãos no jardim.']
];
function santuario(a){
  const [k,n,titulo,historia]=desafios[a.j],feito=s.feito['santuario'+a.j];
  painel(titulo,'<small>'+a.nome+'</small><p>'+(feito?historia:'Restaure este santuário e receba um ponto de atributo, 35 moedas e um atalho permanente pelo mapa.')+'</p>',
    feito?[['Continuar',fechar]]:[['Oferecer '+n+' '+k+' • tenho '+s.bolsa[k],()=>{
      s.bolsa[k]-=n;s.feito['santuario'+a.j]=true;s.pontos++;ganha({moeda:35});xp(75);salvar();santuario(a);
    },s.bolsa[k]>=n],['Voltar',fechar]]);
}
function desenharIlhotas(lista){
  for(const a of Ilhas.ilhotas){
    if(!visivel(a.x,421)||abs(p.y-a.y)>h+220)continue;
    const j=a.j,liberto=s.feito['santuario'+j];
    lista.push([a.y,()=>{
      Mundo.rosa(c,a.x,a.y,.62);
      objeto([6,4,3,2,5,8,7,3,6,4][j],a.x,a.y-8,111);
      luz(c,a.x,a.y-36,43,liberto?'#67fdda8c':'#ffd75b9f');
      legenda(a.x,a.y-114,(liberto?'✓ ':'')+a.nome);
    }]);
    for(let k=0;k<3;k++){
      const x=a.x-96+96*k,y=a.y+75;
      lista.push([y,()=>Natureza.lampiao(c,x,y,t)]);
    }
  }
}
function objetivo(){
  if(chefe?.i===rei)return (chefe.mira>0?'Esquive! ':chefe.fase?'Pinças duplas • ':'Duelo • ')+tempoDuelo(floor(chefe.idade*100));
  if(ensaio)return 'Reflexo • '+tempoDuelo(floor(chefe.idade*100));
  if(chefe)return chefe.fase?'Fúria • fase 2':'Duelo • fase 1';
  if(s.carro.dentro)return destino?'➤ '+destino.nome+' · '+Math.ceil(dist(destino,p)/8)+' m':'Carro a gás • '+round(hypot(p.vx,p.vy)*.36)+' km/h';
  if(prova)return 'Guilda • '+prova.restam+' frutos restantes';
  if(s.torre)return s.runas.length===3?'Liberte Reeis no centro':'Acenda as runas • '+s.runas.length+'/3';
  if(s.mina)return 'Mina • '+(s.bau.includes(ilha(p.x))?'Saída no centro':'Baú a sudoeste');
  if(!viagem.treinando()&&s.bivoltAte>s.tempo)return 'Bivolt • '+Math.ceil(s.bivoltAte-s.tempo)+' s';
  const rumo=viagem.objetivo();if(rumo)return rumo;
  if(p.y<0||p.y>592)return Ilhas.vizinha(floor(p.x/L),floor(p.y/L))?.nome||(p.agua?'Alto-mar':ilhas[ilha(p.x)]);
  if(s.fim)return 'Mundo livre • '+ilhas[ilha(p.x)];
  if(s.selos.includes(4))return 'Decida o destino do farol';
  if(!s.feito[0]&&ilha(p.x)===0)return 'Fale com Seu Edilson';
  const i=[1,2,3,4].find(i=>!s.selos.includes(i));
  return (p.x<pos(i,39)?'→ ':'← ')+(i===4?'Salve Reeis':ilhas[i]+' · '+s.selos.length+'/3');
}
function trocar(j){
  if(prova||viagem.treinando()){fechar();return avisar('Termine a prova para trocar de classe.')}
  s.h=j;faisca(p.x,p.y-22,herois[j][5],20);som(380,.25);fechar();
}
// A bancada só desconta os materiais quando a receita é confirmada.
const insumos={m:'madeira',p:'pedra',c:'cristal',t:'terra',a:'cacau',s:'semente'};
const formulas=[
  ['Bastão de luz × 4','... .c. .m.',{tocha:4}],
  ['Machado de pedra','pp. pm. .m.',null,'machado'],
  ['Armadura de cristal','c.c ppp p.p',null,'armadura'],
  ['Espada de cristal','.c. .c. .m.',null,'espada'],
  ['Bolo de cacau × 3','aaa sss ...',{bolo:3}],
  ['Pedra × 6','ttt ttt ttt',{pedra:6}],
  ['Prancha de ponte × 8','... mmm p.p',{prancha:8}],
  ['Sementes × 6','... .a. ...',{semente:6}],
  ['Kit de cabana','mmm pcp p.p',{kit:1}],
].map(([nome,f,produto,unico])=>({nome,grade:f.replaceAll(' ',''),produto,unico}));
function banco(){
  if(ensaio)return;
  const b=s.bolsa;
  let grade=Array(9).fill('.'),selecao='m';
  painel('Bancada','<p>Escolha um material e toque nos espaços. Toque outra vez para remover. Uma receita também preenche a grade.</p>'+
    '<div id="materiais"></div><div class="bancada"><div id="grade"></div><div id="saida"><em></em><p></p><button>Fabricar</button></div></div><div id="formulas"></div>',
    [['Voltar à mochila',oficina]]);
  function botao(el,nome,fn){
    const btn=document.createElement('button');btn.textContent=nome;btn.onclick=fn;$(el).appendChild(btn);return btn;
  }
  function desenhar(){
    for(const k of ['materiais','grade','formulas'])$(k).replaceChildren();
    const receita=formulas.find(f=>f.grade===grade.join(''));
    const custo={},faltam=[];
    for(const a of grade)if(a!=='.')custo[a]=(custo[a]||0)+1;
    for(const [k,n] of Object.entries(insumos)){
      const btn=botao('materiais',n+' '+b[n],()=>{selecao=k;desenhar()});
      btn.classList.toggle('selecionado',k===selecao);
      if(custo[k]>b[n])faltam.push((custo[k]-b[n])+' '+n);
    }
    for(let j=0;j<9;j++){
      const k=grade[j];
      const btn=botao('grade',insumos[k]||'+',()=>{grade[j]=k===selecao?'.':selecao;desenhar()});
      btn.setAttribute('aria-label','Casa '+(j+1)+' '+(insumos[k]||'vazia'));
      if(k!=='.')btn.dataset.material=k;
    }
    const feita=receita?.unico&&s.feito[receita.unico];
    $('saida').querySelector('em').textContent=receita?.nome||'Sem receita';
    $('saida').querySelector('p').textContent=feita?'Já equipado':faltam.length?'Falta '+faltam.join(', '):'';
    const criar=$('saida').querySelector('button');
    criar.disabled=!receita||!!faltam.length||!!feita;
    criar.onclick=()=>{
      for(const [k,n] of Object.entries(custo))b[insumos[k]]-=n;
      if(receita.produto)ganha(receita.produto);
      else{
        s.feito[receita.unico]=true;
        if(receita.unico==='armadura')s.colete+=2;
        if(receita.unico==='espada')s.arma+=2;
      }
      s.stats.obras++;som(690,.36);xp(12);salvar();desenhar();
      $('saida').querySelector('p').textContent='Fabricado!';
    };
    botao('formulas','Limpar',()=>{grade.fill('.');desenhar()});
    for(const f of formulas)botao('formulas',f.nome,()=>{grade=[...f.grade];desenhar()});
  }
  desenhar();
}
function arvorePerto(x,y,raio=50){
  if(s.mina||s.torre||chefe||prova||barco.ativo)return;
  const i=ilha(x);let alvo;
  for(const [k,v,regiao] of Ilhas.bosques){
    const u=(regiao??i)*PASSO+k,ax=u*16+8,ay=v*16+8;
    if(!ativa(u,v)||Ilhas.solo(u,v)==='mar')continue;
    const d=hypot(x-ax,y-ay+28);
    if(d<raio&&hypot(p.x-ax,p.y-ay)<109){raio=d;alvo={u,v,x:ax,y:ay,regiao,k}}
  }
  return alvo;
}
function cortar(a){
  if(arma>.04)return;
  const k=id(a.u,a.v),dano=s.feito.machado?2:1;
  const n=(golpes[k]?.n||0)+dano;
  virar(a.x-p.x,a.y-p.y);duracaoGolpe=arma=.37;tremer=1.7;s.stats.golpes++;
  faisca(a.x,a.y-19,'#ffb452',12,85);som(115,.21,'triangle',48,.15);
  if(n>=3){
    const i=a.regiao??ilha(a.x),u=a.k??a.u%PASSO,palma=(u+a.v)%3===0||u<7||u>=40;
    const tronco=palma&&i<2||i===0&&(u+a.v)%2;
    if(a.v<0&&Ilhas.vizinha(a.u,a.v)===Ilhas.mangue)Animacao.derrubar(a,t,'pets',44,96,a.x<p.x?-1:1);
    else Animacao.derrubar(a,t,tronco?'porto':'mata',tronco?(palma?0:1):[0,1,2,0,3][i],palma?79:74+17*sorte(a.u+a.v),a.x<p.x?-1:1);
    s.cortes[k]=s.tempo+120;delete golpes[k];s.stats.arvores++;
    faisca(a.x,a.y-52,'#aeec4f',38,127);ganha({madeira:s.pet===7?13:10,cacau:1,semente:2});
    if(s.pet===7)texto(a.x,a.y-37,'+3 • Sirizinho','#ffdf8e');
    xp(8);salvar();
  }else{golpes[k]={n,t};texto(a.x,a.y-46,n+'/3','#fff6a5')}
}
function oficina(){
  const b=s.bolsa,op=[['Abrir bancada 3 × 3',banco]];
  function receita(nome,custo,fn,pode=true){
    const ok=Object.keys(custo).every(k=>b[k]>=custo[k]);
    op.push([nome+'   ·   '+Object.entries(custo).map(([k,v])=>v+' '+k).join(' + '),()=>{
      for(const [k,v] of Object.entries(custo))b[k]-=v;
      fn();som(680);salvar();oficina();
    },ok&&pode]);
  }
  receita('Assar 2 bolos'+(s.feito[1]?'':' • fale com Lucas'),{cacau:2},()=>b.bolo+=2,s.feito[1]);
  if(s.feito.segredo4)receita('Assar 5 bolos de sapo',{cacau:1,cristal:1},()=>b.bolo+=5);
  receita('Comprar bolo',{moeda:6},()=>b.bolo++);
  receita('Trocar peixe por 2 bolos',{peixe:1},()=>b.bolo+=2);
  receita('Fazer 4 tochas',{madeira:2,cristal:1},()=>b.tocha+=4);
  receita('Compactar 3 pedras',{terra:6},()=>b.pedra+=3);
  if(s.arma<4)receita('Afiar ataque +6',{madeira:4,cristal:2+2*s.arma},()=>s.arma++);
  if(s.colete<4)receita('Reforçar colete +2',{pedra:5,moeda:10+s.colete*8},()=>s.colete++);
  const u=floor(p.x/L),v=floor(p.y/L),k=id(u,v);
  const cabe=p.chao&&!chefe&&!protegido(u,v)&&!s.objetos[k]&&u%PASSO>=4&&u%PASSO<=44&&abs(u%PASSO-14)>7&&abs(u%PASSO-39)>5;
  if(b.kit)receita('Usar kit de cabana',{kit:1},()=>{s.objetos[k]={tipo:'cabana'};s.stats.obras++},cabe);
  receita('Montar abrigo aqui',{madeira:12,pedra:4},()=>{s.objetos[k]={tipo:'cabana'};s.stats.obras++},cabe);
  painel('Mochila e oficina','<small>'+b.moeda+' moedas · Arma '+s.arma+' · Colete '+s.colete+'</small><p>'+
    Object.entries(b).filter(([k])=>k!=='moeda').map(([k,v])=>'<em>'+v+'</em> '+k).join(' · ')+
    '</p>Para erguer um abrigo, fique no chão longe das casas e dos arcos. Use a picareta nos troncos e na terra.',op);
}
function mostrarClasses(){
  const cards=document.createElement('div');
  cards.className='classes';
  const botoes=[...$('conteudo').querySelectorAll(':scope > button:not(.fechar)')].slice(0,3);
  const desenhos=botoes.map((b,j)=>{
    const nome=['Da Roça','Menezes','Nikolas'][j];
    b.className=s.h===j?'escolhido':'';
    b.setAttribute('aria-pressed',String(j===s.h));
    b.innerHTML='<canvas width="300" height="270"></canvas><b>'+nome+'</b><span>'+Armaduras.classes[j]+'</span><em>'+herois[j][3]+'</em>';
    cards.appendChild(b);
    return b.firstChild.getContext('2d');
  });
  $('conteudo').querySelector('h2').after(cards);
  const inicio=performance.now();
  function pose(agora){
    if(!dialogo.open||!cards.isConnected)return;
    const segundos=(agora-inicio)/1000;
    desenhos.forEach((a,j)=>{
      a.clearRect(0,0,300,270);
      oval(a,150,245,69,12,'#0c1a3788');
      const volta=segundos%12;
      const dir=['s','se','e','ne','n','nw','w','sw'][max(0,floor((volta-2)/1.25))];
      Armaduras.vestir(a,j,150,246,segundos,dir,volta>=2,volta<2?max(0,sin(segundos*4-2)):0,s.colete,3.04);
    });
    requestAnimationFrame(pose);
  }
  requestAnimationFrame(pose);
}
function menu(m){
  if(ensaio){
    if(m==='turma')return painel('Trocar de herói','Escolha quem assume o duelo.',herois.map((a,i)=>[a[1],()=>trocar(i)]));
    return painel('Pausa no duelo','<p>O cronômetro está parado. Sair ou recarregar encerra o treino e devolve você à ilha.</p>',[
      ['Continuar',fechar],['Sair do treino',()=>fimEnsaio('sair')]]);
  }
  if(m==='turma'){
    const op=herois.map((h,j)=>[h[1],()=>trocar(j)]);
    const lista=[['forca','Força','+3 de dano'],['vigor','Vigor','+20 PV'],['foco','Foco','+12 PM e magia']];
    for(const [k,n,d] of lista)op.push([n+' '+s[k]+'   ·   '+d,()=>{
      s.pontos--;s[k]++;if(k==='vigor')s.pv+=20;if(k==='foco')s.pm+=12;menu(m);
    },s.pontos>0]);
    for(const [j,n] of ['Poder do personagem','Escudo da Maré • 2,5 s','Brasa de Cacau • leque de fogo'].entries()){
      op.push([(s.feitiço===j?'★ ':'')+n,()=>{s.feitiço=j;menu(m)},!j||s.selos.includes(j)]);
    }
    const st=s.stats;
    painel('A turma • Nv. '+s.nivel,'<small>'+s.xp+'/'+meta()+' XP · '+s.pontos+' pontos livres</small><p>'+Armaduras.classes[s.h]+' • '+herois[s.h][2]+'. '+herois[s.h][4]+'</p><p>Ataque '+danoBase()+' · Defesa '+min(9,s.colete*2)+' · '+st.vitorias+' vitórias · '+st.quedas+' resgates · '+st.arvores+' árvores · '+st.colheitas+' colheitas · '+st.blocos+' blocos extraídos · '+st.obras+' obras</p>',op);
    mostrarClasses();
  }else if(m==='oficina')oficina();
  else if(m==='diario'){
    painel('Maré de Cacau','<small>'+objetivo()+'</small><p>Reeis tentou parar o tempo na festa de Itabuna. O motor do carro a gás se partiu. Encontre as três faíscas nos arcos do leste, em qualquer ordem, e liberte Reeis no farol.</p><p>'+
      ilhas.slice(1).map((n,j)=>(s.selos.includes(j+1)?'✓ ':'◇ ')+n+' — '+chefes[j+1][1].split(' •')[0]).join('<br>')+'</p><hr><small>Pedidos da turma</small><p>'+
      ['Ouça o plano de Seu Edilson','Leve 3 cacaus ao Lucas no porto','Aprenda o toque com Jorge','Acerte o toque do Fred','Leve 3 cristais à Tia Paulinha','Ajude seu pai a conferir o farol'].map((n,i)=>(s.feito[i]?'✓ ':'◇ ')+n).join('<br>')+'</p><em>'+s.bau.length+'/5 baús · '+s.reliquias.length+'/5 relíquias · '+guildas.filter((_,i)=>s.feito['guilda'+i]).length+'/5 guildas '+(s.fim?'· '+s.fim:'')+'</em>',[['Ver mapa',()=>menu('mapa')],['Como jogar',()=>menu('pausa')]]);
  }else if(m==='mapa'){
    painel('Carta das ilhas','<small>'+ilhas[ilha(p.x)]+' · Dia '+dia()+'</small><p>Toque em um símbolo para marcar o destino. As três arraias ao sul da Serra da Fumaça marcam as redes. A tartaruga abre a travessia dos corais e a coruja indica a Ilha da Soneca. A tesoura indica a ilha do Rei Bigode. O leme marca o Estaleiro, o cristal indica a Fonte dos Espelhos e a baleia marca o Borrifo. No veleiro, siga a linha pontilhada até a praia. A pé, escolha uma vila conhecida para viajar de carro.</p>',
      ilhas.map((n,i)=>[(s.visitas.includes(i)?'Dirigir  ·  ':'Explorar  ·  ')+n+(s.selos.includes(i)?' ✓':''),()=>{
        rota(pos(i,20),308,n);
      },s.visitas.includes(i)&&podeDirigir()]));
    const cv=document.createElement('canvas');cv.width=1100;cv.height=605;cv.style='width:100%;border-radius:14px;border:1px solid #d7bc76';
    const a=cv.getContext('2d'),escala=1000/(FIM*L),origemY=160;
    a.save();a.translate(50,origemY);a.scale(escala,escala);
    Ilhas.mar(a,-50/escala,-origemY/escala,cv.width/escala,cv.height/escala,t);
    if(barco.ativo)Veleiro.trilha(a,p,viagem.rotaMar(),t,escala);
    viagem.pontes.mapa(a,escala);
    a.restore();
    const {o,q}=Paisagem.pincel(a);
    a.textAlign='center';a.font='bold 22px Space';
    const pontos=[];
    for(let i=0;i<5;i++){
      const x=50+pos(i,23)*escala,y=origemY+272*escala;
      const btn=$('conteudo').querySelectorAll(':scope > button:not(.fechar)')[i];
      pontos.push({x,y,btn});
      a.save();a.strokeStyle='#fff5d8bd';a.lineWidth=2;a.setLineDash([6,8]);
      for(const z of [Ilhas.ilhotas[i],Ilhas.ilhotas[i+5]]){
        a.beginPath();a.moveTo(x,y);a.lineTo(50+z.x*escala,origemY+z.y*escala);a.stroke();
      }
      a.restore();
      Arte.altura(a,'porto',i===4?5:4,x,y+7,72);
      o(x,y+21,18,17,s.visitas.includes(i)?'#153857':'#485768','#fcd580',2);
      a.fillStyle='#ffefa9';a.fillText(s.selos.includes(i)?'✓':String(i+1),x,y+29);
    }
    for(const z of Ilhas.ilhotas){
      const x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,13,13,'#173651','#ffd695',2);a.fillStyle=s.feito['santuario'+z.j]?'#69ffff':'#ffdb80';
      a.fillText(s.feito['santuario'+z.j]?'✓':'✦',x,y+8);
    }
    for(const z of Ilhas.sul){
      const x=50+z.x*escala,y=origemY+z.y*escala;
      Arte.por(a,'destinos',z.i,x,y+7,72);
      o(x,y+23,14,14,'#134864','#ffd594',2);
      a.fillStyle='#ffe584';a.fillText(s.feito['lembranca'+z.i]?'✓':'S',x,y+30);
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.moinho,x=50+z.x*escala,y=origemY+z.y*escala;
      Arte.altura(a,'pets',32,x,y+22,61);
      Arte.por(a,'pets',33,x,y+4,50);
      pontos.push({x,y,destino:z});
      if(s.feito.segredo6)Arte.por(a,'pets',35,x+19,y+4,28);
    }
    {
      const z=Ilhas.mangue,x=50+z.x*escala,y=origemY+z.y*escala;
      Arte.por(a,'pets',50,x,y+27,61);
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.folego,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#123c4c','#ffd071',2);
      a.save();a.translate(x,y);a.scale(.65,.65);Natureza.insignia(a);a.restore();
      if(s.feito.segredo9){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.pipa,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#123c4c','#ffdc7d',2);
      Veleiro.carpa(a,x+6,y,.61,1,t,true);
      if(s.feito.segredo10){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.sinos,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,22,22,'#123c4c','#ffdc7d',2);
      a.save();a.font='bold 31px sans-serif';a.fillStyle='#85ffdd';a.fillText('♪',x,y+10);a.restore();
      if(s.feito.segredo11){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.tesoura,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#142047','#ffdb82',2);
      Mundo.tesoura(a,x,y+2,.29,.49);
      if(s.feito.segredo15){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.estaleiro,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#142047','#ffdb82',2);
      a.save();a.translate(x,y);
      for(let j=0;j<8;j++){a.rotate(Math.PI/4);q('M0 0V18',null,'#ffd780',3)}
      o(0,0,12,12,null,'#ffd780',3);o(0,0,5,5,'#55ede6','#142047',2);
      a.restore();
      if(s.feito.segredo14){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.borrifo,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#142047','#ffdb82',2);
      Animacao.jubarte(a,x,y+2,.21,1,45);
      if(s.feito.segredo13){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    {
      const z=Ilhas.espelho,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#142047','#ffdb82',2);
      a.save();a.translate(x,y);q('M0 -19L12 0 0 19 -12 0Z','#5ee9ff','#ffec9c',2);
      q('M0 -17L-10 0 0 4Z','#fffef0');a.restore();
      if(s.feito.segredo12){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+21)}
      pontos.push({x,y,destino:z});
    }
    const podeConsultar=!(chefe||s.torre||s.mina||prova||s.carro.dentro||viagem.emPartida()||barco.corrida);
    const trapiches=podeConsultar?viagem.trapiches.lista():[];
    {
      const z=Ilhas.soneca,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,25,25,'#31294e','#ffe1a6',2);
      Animacao.coruja(a,x,y+19,t,!!s.feito.segredo20,.43);
      if(s.feito.segredo20){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+18)}
      pontos.push({x,y,destino:z});
    }
    {
      // Símbolo fixo no centro do canal, longe do ícone da arraia de Ametista.
      const z=viagem.tartarugas.centro,x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,24,24,'#0a4852','#b1ffe3',2);
      Animacao.tartaruga(a,x-2,y,t,1,.42,z.i);
      if(s.feito.segredo21){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+18)}
      if(podeConsultar)pontos.push({x,y,abrir:viagem.tartarugas.diario});
    }
    for(const z of Pescaria.baixios){
      const x=50+z.x*escala,y=origemY+z.y*escala;
      o(x,y,23,23,'#102941',z.cor,2);
      const livre=viagem.baixios.livre(z);
      Animacao.arraia(a,x,y+6,.32,z.i,.34,0,livre);
      if(livre){a.fillStyle='#afffdd';a.fillText('✓',x+20,y+18)}
      pontos.push({x,y,destino:z});
    }
    for(const z of [...Pescaria.recifes,Ilhas.confeitaria]){
      const x=50+z.x*escala,y=origemY+z.y*escala,chef=z===Ilhas.confeitaria;
      o(x,y,27,27,'#103556',z.cor||'#ffdb70',2);
      if(chef)Arte.por(a,'oceano',28,x,y+20,46);
      else Pescaria.peixe(a,3+z.i,x,y,.24,51);
      if(s.feito[chef?'segredo4':'recife'+z.i]){a.fillStyle='#afffdd';a.fillText('✓',x+21,y+19)}
      pontos.push({x,y,destino:z});
    }
    a.save();a.translate(50+p.x*escala,origemY+p.y*escala);
    q('M0 0Q-30 -32 -15 -43A20 20 0 1 1 15 -43Q30 -32 0 0Z','#de4649','#fff4be',3);
    o(0,-31,7,7,'#fff1ca');a.restore();
    // Agrupe símbolos que cairiam no mesmo alvo de toque da carta.
    const grupos=[];
    for(const cais of trapiches){
      const x=50+cais.x*escala,y=origemY+cais.y*escala;
      const grupo=grupos.find(g=>hypot(x-g.x,y-g.y)<52);
      if(grupo)grupo.itens.push(cais);
      else grupos.push({x,y,itens:[cais]});
    }
    for(const g of grupos){
      g.ponto={x:g.x,y:g.y,destino:g.itens[0]};
      pontos.push(g.ponto);
    }
    function desenharCais(){
      for(const {x,y,itens,ponto} of grupos){
        const fechado=itens.every(z=>z.fechado),varios=itens.length>1,pendente=itens.some(z=>z.pendente);
        const cor=fechado?'#ff8369':'#ffdd72';
        o(x,y,22,22,fechado?'#3b2134':varios?'#12314c':itens[0].cor,cor,3);
        a.fillStyle='#fffadb';a.fillText(pendente?'…':fechado?'×':varios?'×'+itens.length:itens[0].numero,x,y+7);
        ponto.lista=pendente||fechado||varios||!!barco.marca?.cabo;
      }
    }
    desenharCais();
    viagem.trapiches.observar(trapiches,cv,desenharCais);
    cv.onclick=e=>{
      const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width,y=(e.clientY-r.top)*cv.height/r.height;
      const distancia=z=>hypot(x-z.x,y-z.y);
      const ponto=pontos.filter(z=>distancia(z)<64).sort((a,b)=>distancia(a)-distancia(b))[0];
      if(!ponto)return;
      if(ponto.abrir)return ponto.abrir();
      if(ponto.lista)return viagem.trapiches.rotas();
      if(ponto.destino)return viagem.marcar(ponto.destino);
      if(barco.ativo||ponto.btn.disabled){
        viagem.marcar({x:(ponto.x-50)/escala,y:(ponto.y-origemY)/escala,nome:'Destino'});
      }else ponto.btn.click();
    };
    $('conteudo').querySelector('div').appendChild(cv);
    if(trapiches.length){
      const rotas=document.createElement('button');
      rotas.textContent='Rotas dos trapiches · '+trapiches.length;
      rotas.onclick=viagem.trapiches.rotas;
      cv.before(rotas);rotas.style.margin='0 0 8px';
    }
    const sul=document.createElement('button');
    sul.textContent='⚓ Mar do Sul • diário e eventos';sul.onclick=viagem.bordo;
    sul.disabled=!!(chefe||s.torre||s.mina||prova||s.carro.dentro||viagem.emPartida());
    $('conteudo').querySelector('div').appendChild(sul);
    const info=document.createElement('p');info.textContent='Santuários • Navegue ao norte e ao sul de cada vila. Depois da oferenda, a viagem fica livre.';$('conteudo').appendChild(info);
    for(const a of Ilhas.ilhotas){
      const btn=document.createElement('button');
      btn.textContent=(a.j<5?'↑ ':'↓ ')+a.nome+' • '+ilhas[a.i]+' · '+desafios[a.j][1]+' '+desafios[a.j][0];
      pontos.push({x:50+a.x*escala,y:origemY+a.y*escala,btn});
      btn.disabled=!s.feito['santuario'+a.j]||!podeDirigir();
      btn.onclick=()=>rota(a.x,a.y+28,a.nome);$('conteudo').appendChild(btn);
    }
  }else{
    painel('Maré de Cacau','<small>Da Roça Adventure • Pausa</small><p>WASD, setas ou direcional para andar e dirigir. G chama o carro. Aproxime-se e use E para entrar. Estacione em terra firme. Segure Shift ou Correr em terra. Na água, você nada automaticamente. Espaço acelera o carro ou abre a vela. E interage. J ataca, K lança magia e H usa bolo. Toque no retrato ou use 1, 2 e 3 para trocar de herói.</p><p>Escolha a picareta e toque nos blocos ou troncos próximos. Escolha ponte, muro, tocha ou semente e toque no cenário para construir. Três golpes derrubam uma árvore. O machado da bancada reduz para dois. As árvores voltam em 2 minutos e o cacau cresce em 32 segundos. Na beira da água, escolha Pescar. Lance no verde com E ou pelo botão. Agite a isca e segure para levar a faixa para a direita. Solte para voltar. Há peixes raros à noite.</p><p>Na praia entre no veleiro. B abre o diário de bordo, J freia e Espaço impulsiona a vela. M abre o mapa, Q o diário e I a oficina. O progresso fica salvo neste navegador.</p>',[
      ['Continuar',fechar],...(chefe||prova?[['Recuar para a vila',()=>{transporte(pos(ilha(p.x),20),272);fechar()}]]:[]),['Som • '+(s.som?'ligado':'desligado'),()=>{s.som=!s.som;ligar();menu('pausa')}],
      ['Salvar agora',()=>{if(salvar()){fechar();avisar('Progresso salvo.')}}],
      ['Voltar à capa',()=>{salvar();location.reload()}],
      ['Recomeçar esta aventura',()=>painel('Recomeçar?','Apaga apenas o progresso de Maré de Cacau neste navegador.',[['Cancelar',fechar],['Apagar e recomeçar',()=>{s=novo();if(salvar())location.reload()}]])]
    ]);
  }
}
// Desenho em resolução virtual, preservando as silhuetas da turma original.
let mapaEm=-1;
function radar(){
  if(t<mapaEm)return;
  mapaEm=t+.12;
  const a=$('radar').firstChild.getContext('2d');
  a.save();a.scale(2,2);
  const {q,o,g}=Paisagem.pincel(a);
  const u=ilha(p.x);
  ret(a,0,0,132,132,g(0,132,'#1e697e','#43c1bf'));
  if(s.mina||s.torre||chefe){
    o(66,66,60,60,'#544060','#d7b779');
    for(let k=0;k<3;k++)o(66,66,48-13*k,48-13*k,null,'#dab278',1);
    if(chefe)o(66+(chefe.x-p.x)*.14,66+(chefe.y-p.y)*.14,5,5,'#ff6552','#172736');
    else if(s.torre)for(const [x,y] of Lendas.runas)o(66+(x-404)/3,66+(y-242)/3,4,4,'#ffbb62');
  }else{
    a.save();a.translate(66-p.x*.14,66-p.y*.14);a.scale(.14,.14);
    Ilhas.mar(a,p.x-480,p.y-480,960,960,t);
    if(barco.ativo)Veleiro.trilha(a,p,viagem.rotaMar(),t,.14);
    viagem.pontes.mapa(a,.14);
    a.restore();
    for(const z of Ilhas.externas)o(66+(z.x-p.x)*.14,66+(z.y-p.y)*.14,3,3,'#ffc054','#1e3446');
    const guia=viagem.alvo();
    if(guia){
      const d=min(.14,53/max(1,dist(guia,p)));
      o(66+(guia.x-p.x)*d,66+(guia.y-p.y)*d,5,5,'#ffdc76','#70372d',1.2);
    }
    for(const z of Pescaria.recifes)o(66+(z.x-p.x)*.14,66+(z.y-p.y)*.14,5,5,z.cor,'#124175',1);
    for(const z of Veleiro.portos)o(66+(z.x-p.x)*.14,66+(z.y-p.y)*.14,4,4,'#fff','#124175',1.2);
    for(const [x,y,col] of [[14,14,'#fff5bd'],[25,1.5,'#6cdde7'],[35,32.75,'#ab9fff'],[39,17,'#ff6450'],[17,31.44,'#ffc958']]){
      o(66+(pos(u,x)-p.x)*.14,66+(y*16-p.y)*.14,3.2,3.2,col,'#18344a',1.3);
    }
  }
  a.translate(66,66);a.rotate(['n','ne','e','se','s','sw','w','nw'].indexOf(p.face)*Math.PI/4);
  q('M0 -8L6 6 0 3 -6 6Z','#fffef0','#472334',1.5);a.restore();
}
const icone=Mundo.icone;
for(const b of document.querySelectorAll('nav button'))icone(b.firstChild,b.dataset.menu);
const slots=ferramentas.map((nome,j)=>{
  const b=document.createElement('button');
  b.innerHTML='<canvas></canvas><b></b>';b.title=nome;b.setAttribute('aria-label',nome);
  icone(b.firstChild,j);b.onclick=()=>selecionar(j);$('ferramentas').appendChild(b);return b;
});
let ultimo=-1;
function hud(){
  if(s.h!==ultimo&&Armaduras.pronta()){
    ultimo=s.h;
    const a=$('retrato').firstChild.getContext('2d');a.clearRect(0,0,168,168);
    Armaduras.retrato(a,s.h);
  }
  const escrever=(k,v)=>{if($(k).textContent!==v)$(k).textContent=v};
  const dig=n=>String(floor(n)).padStart(2,'0');
  const nome=herois[s.h][1]+' <span>'+(s.pontos?'✦ ':'')+'Nv.'+s.nivel+'</span>';
  if($('nome').innerHTML!==nome)$('nome').innerHTML=nome;
  escrever('pv',Math.ceil(s.pv)+' / '+vida());escrever('pm',floor(s.pm)+' / '+mana());
  $('vida').style.width=100*s.pv/vida()+'%';$('mana').style.width=100*s.pm/mana()+'%';
  escrever('hora',(noite()?'☾':'☀')+' Dia '+dia()+' · '+dig(hora())+':'+dig((hora()%1)*60));
  $('bicho').hidden=!podeDirigir();escrever('bicho',s.pet?'♥ '+especies[s.pet]:'♡ Pets');
  $('volante').hidden=!podeDirigir();escrever('volante',s.carro.dentro?'Estacionar':chamado?'Cancelar chamada':dist(p,s.carro)<=62?'Entrar no carro':'Chamar carro');
  $('nautica').hidden=!!(chefe||s.mina||s.torre||s.carro.dentro||prova||viagem.emPartida());
  escrever('nautica',barco.ativo?'⚓ Diário':viagem.perto()?'⚓ Cais':'⚓ Veleiro');
  if($('mundo').classList.contains('navegando')!==barco.ativo){
    $('mundo').classList.toggle('navegando',barco.ativo);
    $('leme').hidden=!barco.ativo;
    $('atalhos').textContent=barco.ativo?'WASD · leme　 Espaço · vela　 J · freio　 E · interagir　 B · diário':'WASD · andar　 Shift · correr　 J · atacar　 K · magia　 E · interagir';

    document.querySelector('[data-key=attack]').textContent=barco.ativo?'Freio':'Atacar';
  }
  const botaoRitmo=document.querySelector('[data-key=jump]');
  const rotulo=barco.ativo?'Vela':s.carro.dentro?'Acelerar':p.agua?'Nadando':'Correr';
  if(botaoRitmo.textContent!==rotulo)botaoRitmo.textContent=rotulo;
  botaoRitmo.disabled=!!(p.agua&&!s.carro.dentro&&!barco.ativo);
  if(barco.ativo){
    const vento=Veleiro.setas[Veleiro.direcao(Veleiro.vento(s.tempo))];
    $('leme').firstChild.textContent=pesca?'Ancorado · mova para sair':(barco.carpa?'Pipa ✦ ':barco.embalo?'Pena ✦ ':'Vento ')+vento+'　'+round(hypot(p.vx,p.vy)*.36)+' km/h';
    $('leme').lastChild.hidden=!!pesca;
    $('leme').lastChild.value=barco.folego;
  }
  const textoRumo=pesca?'':objetivo();
  const direcao=Veleiro.setas.indexOf(textoRumo[0]),guia=$('rumo');
  if(direcao>=0){
    if(guia.dataset.seta!==textoRumo[0]){
      guia.dataset.seta=textoRumo[0];
      guia.style.setProperty('--agulha',direcao*45+'deg');
    }
    if(guia.getAttribute('aria-label')!==textoRumo)guia.setAttribute('aria-label',textoRumo);
  }else if(guia.dataset.seta){
    delete guia.dataset.seta;guia.removeAttribute('aria-label');
  }
  if(pesca){
    escrever('rumo',pesca.recife?.rede?'Cubra a pérola • Segure →  Solte ←':pesca.fase==='fisgada'?'Segure →   Solte ←':pesca.fase==='mira'?'Lance na faixa verde':pesca.golfinho?'Golfinho ♪ Agite a isca':'Agite para atrair o peixe');
  }else escrever('rumo',direcao<0?textoRumo:textoRumo.slice(2));
  escrever('moedas','✦ '+s.bolsa.moeda);radar();
  $('chefe').hidden=!chefe;
  $('chefe').classList.toggle('tesoura',chefe?.i===rei);
  if(chefe){
    $('chefe').firstChild.textContent=(chefe.i===rei?'Rei Bigode':chefes[chefe.i][1])+' · '+chefe.pv;
    $('chefe').querySelector('.trilho div').style.width=100*chefe.pv/chefe.total+'%';
  }
  $('mundo').classList.toggle('pescando',!!pesca);
  $('mundo').classList.toggle('ancorado',!!pesca?.recife);
  $('mundo').classList.toggle('treino',viagem.treinando());
  $('mundo').classList.toggle('cancao',!!(podeDirigir()&&viagem.tocando()));
  acao=contexto();$('acao').hidden=!acao;
  if(acao)escrever('acao',(matchMedia('(pointer:coarse)').matches?'':'[E] ')+acao[0]);
  slots.forEach((b,j)=>{
    b.classList.toggle('ativo',j===slot);
    const n=j>=2?String(s.bolsa[materiais[j]]):j===0&&magia>0?Math.ceil(magia)+'s':'';
    if(b.lastChild.textContent!==n)b.lastChild.textContent=n;
  });
}
function legenda(x,y,msg,cor='#ffedb7',fundo=true){
  c.save();c.font='bold 9px Space, sans-serif';c.textAlign='center';x=round(x);y=round(y);
  const w=round(c.measureText(msg).width/2)+4;
  if(fundo)Paisagem.pincel(c).r(x-w-2,y-10,w*2+4,14,6,'#102333eb','#ffda9066',.75);
  c.fillStyle='#121e30';c.fillText(msg,x,y+1);c.fillStyle=cor;c.fillText(msg,x,y);c.restore();
}
function visivel(x,r=90){return x>=cx-r&&x<=cx+w+r}
const traje=n=>[3,4,5,6,7,3][n.j];
const guildas=['O Senhor dos Pastéis','Almas de Torresmo','A Lenda do Chinelo','Portão de Baldinho','Final de Fanta'];
function guilda(i){
  const k='guilda'+i, j=i%3;
  if(s.feito[k])return painel(guildas[i],'O salão exibe o brasão da turma. A forja está à sua disposição.',[['Forjar armadura',oficina]]);
  painel(guildas[i],'<small>Guilda '+(i+1)+' • Prova de classe</small><p>'+[
    'Um pastel para a todos governar. Mas a chapa precisa de gás. O paladino tem de enfrentar a fritura.',
    'A fogueira apagou. O único atalho até a próxima passa pelo esgoto.',
    'Dizem que só o mago do nariz escolhido consegue tirar o chinelo da pedra.',
    'O dado de vinte lados caiu dentro do balde. Só um sopro lendário para botar ele pra fora.',
    'É a última garrafa do reino. Quem vencer a guarda leva a saideira.'
  ][i]+'</p>Elimine seis frutos encantados com '+herois[j][1]+' e ganhe um reforço de armadura e 30 moedas.',[
    ['Aceitar a prova',()=>{
      trocar(j);encerrarLuta();prova={i,restam:6};agitar=99;slot=0;
      for(let a=0;a<6;a++){
        inimigos.push({x:p.x+cos(a*1.047)*124,y:p.y+sin(a*1.047)*104,alt:8,vel:48+i*6,pv:50+i*17,cor:tons[i],hit:0,idade:a});
      }
    }],['Depois',fechar]]);
}
function objeto(j,x,y,w,h=w){
  Arte.por(c,'porto',j,x,y+2,w,1,h);
}
// Os bosques das ilhas externas podem estar fora da câmera da vila.
function bosque(i,lista){
  const {r}=Paisagem.pincel(c);
  for(const [k,v,regiao] of Ilhas.bosques){
    if((regiao??i)!==i)continue;
    const u=i*PASSO+k,ax=u*16+8,ay=v*16+8;
    if(!visivel(ax)||ay<=cy-18||ay>=cy+h+170||Ilhas.solo(u,v)==='mar')continue;
    lista.push([ay,()=>{
      const corte=golpes[id(u,v)],palma=(k+v)%3===0||k<7||k>=40;
      oval(c,ax,ay-1,32,9,'#10233841');
      if(ativa(u,v)){
        c.save();c.translate(ax,ay);
        if(abs(p.x-ax)<47&&p.y<ay&&p.y>ay-100)c.globalAlpha=.38;
        if(corte&&t-corte.t<.3)c.rotate(sin((t-corte.t)*36)*.065);
        const tam=palma?79:74+sorte(u+v)*17;
        const fase=t*.31+ax*.003+ay*.001;
        if(v<0&&Ilhas.vizinha(u,v)===Ilhas.mangue)Natureza.copa(c,'pets',44,0,2,103,(k+v)%2?-1:1,fase);
        else if(palma&&i<2)Natureza.copa(c,'porto',0,0,2,tam,1,fase);
        else if(i===0&&(k+v)%2)Natureza.copa(c,'porto',1,0,2,tam,1,fase);
        else Natureza.copa(c,'mata',[0,1,2,0,3][i],0,1,tam,(k+v)%2?-1:1,fase);
        if(i>0){c.globalCompositeOperation='soft-light';luz(c,0,-tam*.58,tam*.65,tons[i]+'bb')}

        c.restore();
        if(corte){r(ax-13,ay-5,26,4,2,'#252232');r(ax-12,ay-4,24*(1-corte.n/3),2,1,'#ffcf50')}
      }else{Arte.por(c,'mata',10,ax,ay,23)}
    }]);
  }
}
function vilarejo(i,lista){
  const x=abrigo(i),m=pos(i,25),{q,r}=Paisagem.pincel(c);
  const por=(x,y,f)=>{if(visivel(x)&&y>cy-18&&y<cy+h+170)lista.push([y,f])};
  c.save();c.globalAlpha=.69;Mundo.rosa(c,pos(i,22),274,.82);c.restore();
  por(x,207,()=>{
    oval(c,x,205,49,9,'#12263955');objeto(2,x,208,103);
    if(i)Ilhas.cerca(c,x-90,211,4);Ilhas.cerca(c,x+47,211,4);
    c.save();c.translate(x+45,155);
    q('M0 0Q43 39 88 10',null,'#6e3a29',1.2);
    for(let j=1;j<8;j++){
      const k=j/8;c.save();c.translate(88*k,(78-68*k)*k);c.rotate(.5-k+sin(t*3+j)*.1);
      q('M-5 0L0 10 5 0Z',['#ee5545','#ffd04a','#5cc9b3','#ff9547'][j%4],'#864430',.5);c.restore();
    }
    r(87,5,3,60,1,'#7b452b');c.restore();
  });
  por(pos(i,17),503,()=>i?Lendas.marco(c,pos(i,17),503,i,t):objeto(8,pos(i,17),503,86));
  if(i===1&&!s.feito.segredo3)por(pos(i,17),505,()=>{
    if(sin(t*2)>.38)legenda(pos(i,17),472,'67','#fff2a3',false);
  });
  por(m,24,()=>{objeto(7,m,24,93,73);legenda(m,-44,'Mina')});
  por(pos(i,35),524,()=>{objeto(4,pos(i,35),524,116);legenda(pos(i,35),469,'Guilda')});
  por(pos(i,i===4?29:35),145,()=>objeto(3,pos(i,i===4?29:35),145,93,79));

  if(i===4)por(pos(i,39),192,()=>{objeto(5,pos(i,39),192,142,175);luz(c,pos(i,39),56,56,'#ffe766c1')});
  if(i>0)por(pos(i,39),272,()=>{
    const x=pos(i,39);objeto(6,x,272,92);luz(c,x,230,39,tons[i]+'aa');
    c.save();c.translate(x,230+sin(t*2)*3);q('M0 -14L9 0 0 14 -9 0Z',s.selos.includes(i)?'#74ffe0':tons[i],'#643951',1);
    q('M0 -13L0 2 -8 0Z','#fff8bd');c.restore();
  });
  for(let j=0;j<68;j++){
    const u=3+floor(sorte(j*113+7*i)*41),v=-6+floor(sorte(j*37+i)*47);
    const a=pos(i,u),b=v*16;
    if(hypot(u-18,v-20)<2||hypot(u-12,v-16)<2||Ilhas.solo(i*PASSO+u,v)!=='terra'||abs(a-x)<53&&v<15||hypot(u-22,v-17)<5||abs(v-17)<=2||abs(u-25)<=1)continue;
    por(a,b,()=>{
      c.save();c.translate(a,b);
      if(j%4)c.rotate(sin(t*2+u*.4)*.048);
      const especie=[8,5,11,12,4,13,9,14,6,7][(j+i)%10];
      Arte.por(c,'mata',especie,0,0,10+24*sorte(j+61),j%3?-1:1);c.restore();
    });
  }
  por(pos(i,42),244,()=>Ilhas.ponteiro(c,pos(i,42),244));
  for(const [k,v] of [[10,19],[19,15],[26,19],[33,16],[29,25],[38,25],[23,9]]){
    por(pos(i,k),v*16,()=>Natureza.lampiao(c,pos(i,k),v*16,t));
  }
}
// Recorte radial do terreno. Ao descer, a camada de cima perde opacidade perto da equipe.
let transicaoMina=0;
const superficie=document.createElement('canvas');
let ancora=null;
function mostrarSubsolo(){
  const raio=min(w*.55,h*.58),progresso=limite((t-transicaoMina)/.82,0,1);
  const mx=round(cx/56)*56,my=round(cy/56)*56;
  if(!ancora||ancora.x!==mx||ancora.y!==my||ancora.w!==w||ancora.h!==h){
    ancora={x:mx,y:my,w,h};
    superficie.width=(w+120)*1.5;superficie.height=(h+120)*1.5;
    const a=superficie.getContext('2d');
    a.scale(1.5,1.5);a.translate(60-mx,60-my);
    Ilhas.mar(a,mx-60,my-60,w+120,h+120,t);
    const i=ilha(p.x);
    function cima(j,x,y,l){
      Arte.por(a,'porto',j,x,y,l);
    }
    cima(2,abrigo(i),208,103);cima(7,pos(i,25),24,82);cima(4,pos(i,35),524,116);
    for(const [u,v,z] of Ilhas.bosques)if(z===undefined)cima(u%2, pos(i,u)+8,v*16+8,73);
  }
  c.save();
  c.globalAlpha=.8-.69*progresso;
  c.drawImage(superficie,mx-60,my-60,w+120,h+120);c.restore();
  const sombra=c.createRadialGradient(p.x,p.y,4,p.x,p.y,raio*1.32);
  sombra.addColorStop(0,'#0f0d2400');sombra.addColorStop(.65,'#0f0d2420');sombra.addColorStop(1,'#0f0d24db');
  ret(c,cx,cy,w,h,sombra);
  for(let k=0;k<18;k++){
    const x=p.x+sin(t*.5+k*7)*raio,y=p.y+cos(k*9+t*.4)*raio;
    luz(c,x,y,6,'#67ecefa6');
  }
}
function mundo(){
  const i=ilha(p.x),no=limite((.17-sin((hora()-6)*Math.PI/12))*2.6,0,1);
  const lista=[];
  c.save();c.translate(-cx,-cy);
  if(chefe?.i===rei)Mundo.arenaBigode(c,chefe,t,w,h,cx,cy);
  else if(chefe)Mundo.arena(c,chefe.base,chefe.i,t,chefe.cor,w,h,cx,cy);
  else {
  if(!s.torre){
    if(!s.mina)Ilhas.mar(c,cx,cy,w,h,t);else ret(c,cx,cy,w,h,'#161328');
    for(let u=floor(cx/L);u<=floor((cx+w)/L);u++){
      for(let v=floor(cy/L);v<=floor((cy+h)/L)+1;v++){
        const piso=tipo(u,v);
        if(piso==='ponte'&&!s.mina&&viagem.pontes.movel(u,v))continue;
        Ilhas.piso(c,u,v,ilha(u*16),piso,t,s.mina,id(u,v) in s.blocos,tipo);
      }
    }
  }
  if(s.torre){
    ret(c,cx,cy,w,h,'#151126');Lendas.salao(c,TORRE,t,s.runas);
    Lendas.runas.forEach(([x,y],j)=>legenda(x+TORRE,y-24,s.runas.includes(j)?'✓':herois[j][1],herois[j][5]));
    if(!chefe)legenda(TORRE+404,237,s.runas.length===3?'REEIS':'MOTOR');
    legenda(TORRE+404,407,'SAÍDA');
  }else if(!s.mina){
    Animacao.recife(c,cx,cy,w,h,t,tipo,noite());
    Animacao.marcas(c,t);
    desenharIlhotas(lista);viagem.decoracao(lista,cx,cy,w,h,t);
    for(let j=0;j<5;j++){
      if(visivel(pos(j,24),570))vilarejo(j,lista);
      if(visivel(pos(j,40),920))bosque(j,lista);
    }
    Animacao.folhas(c,t);
  }else{
    const m=pos(i,25);
    mostrarSubsolo();objeto(7,m,117,71,61);legenda(m,64,'Saída');
    if(!s.bau.includes(i)){
      const x=pos(i,17);
      luz(c,x,420,54,'#ffc343aa');ret(c,x-11,409,22,15,'#54233a');
      ret(c,x-9,410,18,12,'#ad5631');ret(c,x-11,414,22,3,'#ffcd5e');ret(c,x-2,415,4,5,'#ffe79a');
    }
  }
  if(!s.torre)for(const {o,x,y} of itens()){
    if(!visivel(x))continue;
    if(o.tipo==='cabana')lista.push([y-8,()=>objeto(2,x,y-8,100)]);
    else if(o.tipo==='semente')Natureza.cacaueiro(c,x,y,(s.tempo-o.quando)/32,t);
    else Natureza.lampiao(c,x,y,t);
  }
  if(!s.mina&&!s.torre){
    const sol=sin((hora()-6)*Math.PI/12);
    c.save();c.globalCompositeOperation='soft-light';
    ret(c,cx,cy,w,h,sol>.31?'#ffdb775c':'#fa833983');c.restore();
    const feixe=c.createLinearGradient(cx,cy,cx+w,cy+h);
    for(let k=0;k<=16;k++)feixe.addColorStop(k/16,k%3===1?'#fff5a326':'#ffecad00');
    ret(c,cx,cy,w,h,feixe);
    if(s.fim==='O farol viajante'&&noite())luz(c,s.carro.x,s.carro.y-35,130,'#ffc576b0');
  }
  const esc=s.torre?0:s.mina?.19:no*.63;
  if(!s.torre&&!s.mina){
    for(const b of fauna)if(!emSalto(b)&&visivel(b.x,32)&&abs(b.y-p.y)<h*.8)lista.push([b.y,()=>animal(b)]);
    if(!s.carro.dentro&&!chamado)lista.push([s.carro.y,desenharCarro]);
  }
  for(const [y,f] of lista.sort((a,b)=>a[0]-b[0])){
    c.save();if(p.y<y&&p.y>y-86&&abs(p.x-pos(i,35))<58&&y===524)c.globalAlpha=.48;
    f();c.restore();
  }
  if(esc>0){
    c.save();c.globalAlpha=esc;
    const lua=Ilhas.soneca,naPraca=!s.mina&&!chefe&&dist(p,lua)<840;
    if(naPraca){
      // A luz abre a sombra da noite sem encobrir o desenho da coruja.
      const g=c.createRadialGradient(lua.x,lua.y-35,23,lua.x,lua.y-35,312);
      g.addColorStop(0,'#0b103c33');g.addColorStop(.52,'#0b103cb0');g.addColorStop(1,'#0b103c');
      ret(c,cx,cy,w,h,g);
    }else ret(c,cx,cy,w,h,'#0b103c');
    c.restore();
    luz(c,p.x,p.y-16,120,naPraca?'#ffdf9638':'#ffdf9680');
    for(const {o,x,y} of itens())if(o.tipo==='tocha')luz(c,x,y-28,90,'#ffad45d9');
    if(!s.mina)for(const [k,v] of [[13,13],[10,19],[19,15],[26,18],[33,16],[29,25],[38,25],[23,9]]){
      luz(c,pos(i,k),v*16-30,70,'#ffbb5b99');
    }
  }
  if(!s.torre&&!s.mina&&i>0){
    for(let a=0;a<52;a++){
      const x=cx+(sorte(a*23)*w+t*(12+a%7))%w,y=cy+(sorte(901+a)*h+t*(i===2?-37:15+a%12)+h*1024)%h;
      if(i===1)linha(c,x,y,1,4,'#b5eaf966');
      else ret(c,x+sin(a+t)*4,y,i===4?3:2,2,['','#fff','#ffbd51','#f4fffed9','#ffbdde'][i]);
    }
  }
  if(!s.torre&&!s.mina)for(let j=0;j<34;j++){
    const x=cx+sorte(j+23)*w+sin(t+j)*10,y=cy+sorte(j+56)*h+cos(t*2+j)*9;
    if(no>.4){luz(c,x,y,7,'#ffce5a94');ret(c,x,y,1,2,'#fffeb9')}
    else if(j%4===0){ret(c,x,y,2,3,'#673c39');ret(c,x-2,y+sin(t*15+j)*2,5,2,tons[i])}
  }
  if(!s.torre&&!s.mina){
    for(const b of fauna)if(emSalto(b)&&visivel(b.x,32)&&abs(b.y-p.y)<h*.8)animal(b);
    if(s.pet&&!s.carro.dentro&&!barco.ativo)animal(acompanhante,true);
  }
  if(!s.torre&&!s.mina)for(const n of pessoas)if(visivel(n.x)&&abs(n.y-p.y)<h+90){
    oval(c,n.x,n.y,15,4,'#11243655');
    Armaduras.vestir(c,traje(n),n.x,n.y,t,n.face,n.andando,dist(n,p)<79&&sin(t*2.7+n.j)>.1?1:0,1,.62);
    legenda(n.x,n.y-50,n.n);
    if(!s.feito[n.j]){
      const y=n.y-70+sin(t*3+n.j)*2;
      oval(c,n.x,y,6,7,'#623723');oval(c,n.x,y-1,5,6,'#ffcc62');ret(c,n.x-1,y-5,2,5,'#71372b');ret(c,n.x-1,y+1,2,2,'#71372b');
    }
  }
  }
  for(const z of zonas){
    if(z.espera!==undefined){Mundo.perigo(c,z,t);continue}
    c.save();
    const r=z.r*(z.modo==='gas'?1-z.d/z.max:1);
    c.globalAlpha=.26;oval(c,z.x,z.y,r,max(1,round(r)),z.cor);
    c.globalAlpha=.78;
    for(let j=0;j<62;j++)ret(c,z.x+cos(t+j*.102)*r,z.y+sin(t+j*.102)*r,3,3,z.cor);
    c.restore();
  }
  for(const b of inimigos)Mundo.fruto(c,b,t);
  if(chefe?.i===rei){
    const b=chefe;
    c.save();if(b.hit>0)c.globalAlpha=.81;
    if(b.fase)luz(c,b.x,b.y-35,81,'#fc5199ab');
    Animacao.bigode(c,b.x,b.y,t,.87,b.dir,b.mira>0?1-b.mira/b.duracao:0,b.cortando?1-b.cortando/.38:0,b.fase);
    c.restore();
  }else if(chefe){
    const b=chefe;
    if(b.i===3)for(let j=0;j<8;j++)luz(c,b.x+sin(t+j)*50,b.y-25+cos(t*1.7+j)*42,42,'#baf6ff40');
    luz(c,b.x,b.y-34,72,b.cor+'aa');
    if(b.aviso>0)Mundo.investida(c,b);
    c.save();if(b.hit>0)c.globalAlpha=.91;
    oval(c,b.x,b.y,23,6,'#12163488');
    const golpe=b.corrida>0?3:b.aviso>0?2:b.gesto>0?3:b.proximo<.46?2:0;
    const fase=b.corrida>0?1-b.corrida/.53:b.aviso>0?1-b.aviso/.72:
      b.gesto>0?1-b.gesto/.33:b.proximo<.46?1-b.proximo/.46:t*.85;
    Armaduras.vestir(c,7+b.i,b.x,b.y,t,(b.aviso>0||b.corrida>0?b.impulso<0:p.x<b.x)?'w':'e',true,golpe,3,b.i===2?1.43:1.09,0,max(0,fase));
    c.restore();
  }
  if(!chefe&&!s.torre&&!s.mina&&(s.carro.dentro||chamado))desenharCarro();
  if(!chefe&&!s.mina&&!s.torre&&!prova)viagem.guia(t,!!pesca?.recife);
  if(!s.carro.dentro&&!barco.ativo){
  oval(c,p.x,p.y,10,3,p.agua?'#99e9ea':'#1f172c70');
  if(inv>0)luz(c,p.x,p.y-21,39,'#82edffab');
  if(arma>.015)Animacao.ataque(c,p,1-limite(arma/duracaoGolpe,0,1),s.h===2?'#bbff9b':'#ffda6b',s.h);
  c.save();if(inv>0&&sin(31*t)<0)c.globalAlpha=.6;
  if(p.agua)Animacao.nadar(c,s.h,p,t,passada);
  else{
    if(p.correndo&&!s.mina)oval(c,p.x-p.vx*.065,p.y-1,3+2*sin(t*19),1.4,'#ffe7b678');
    Armaduras.vestir(c,s.h,p.x,p.y,t,p.face,!!(p.vx||p.vy),limite(arma/duracaoGolpe,0,1),s.colete,.62,passada,t,p.correndo);
  }
  c.restore();
  }
  if(pesca?.recife){
    // O pescador se apoia na borda do veleiro e acompanha a boia no balanço das ondas.
    const d=pesca.dx;
    Armaduras.vestir(c,s.h,p.x+16*d,p.y-6+sin(3*t)*2,t,d>0?'e':'w',false,0,s.colete,.42);
  }
  if(pesca)Pescaria.desenhar(c,pesca,t);
  for(const b of tiros){
    if(b.mal&&b.modo==='bolha'){Mundo.bolha(c,b,t);continue}
    if(b.mal&&chefe){Mundo.disparo(c,b,chefe.i,t);continue}
    if(b.modo==='rato'){Mundo.rato(c,b.x,b.y,Math.sign(b.vx),t);continue}
    luz(c,b.x,b.y,b.raio+14,b.cor+'cc');
    if(!b.mal){
      Animacao.impacto(c,b,(t*5)%1,t);
      if(b.modo==='papel')continue;
    }
    linha(c,b.x,b.y,-b.vx*.052,-b.vy*.052,b.cor+'a5',b.raio*1.6);
    oval(c,b.x,b.y,b.raio,b.raio,b.mal?'#63213c':'#142136');
    oval(c,b.x,b.y,b.raio-.9,b.raio-.9,b.cor);
    oval(c,b.x-b.raio*.2,b.y-b.raio*.25,b.raio*.47,b.raio*.4,'#fffbc9');
  }
  for(const e of efeitos){
    if(e.msg)legenda(e.x,e.y,e.msg,e.cor,false);else oval(c,e.x,e.y,1.6,1.4,e.cor);
  }
  if(slot&&alvo&&!barco.ativo){
    c.strokeStyle=dist(alvo,centro(p))<=116?'#fffab7':'#e3684b';
    c.strokeRect(floor(alvo.x/L)*16+.5,floor(alvo.y/L)*16+.5,15,15);
  }
  c.restore();
  if(pesca)Pescaria.regua(c,pesca,t,w,h);
}
let visaoAberta;
function ajustar(){
  const razao=innerWidth/innerHeight;
  visaoAberta=!chefe&&!s.torre&&!s.mina;
  h=visaoAberta?round(limite(860/razao,394,razao<1?836:570)):round(limite(630/razao,300,razao<1?634:420));w=round(h*razao);
  // O cruzamento das duas faixas precisa caber na tela mesmo em retrato.
  if(chefe?.i===rei){h=round(max(h,472/razao,405));w=round(h*razao)}
  const dpr=min(2,devicePixelRatio||1,2150/innerWidth);
  tela.width=round(innerWidth*dpr);tela.height=round(innerHeight*dpr);
  c.setTransform(tela.width/w,0,0,tela.height/h,0,0);c.imageSmoothingEnabled=true;cx=null;
}
const controles={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ShiftLeft:'shiftE',ShiftRight:'shiftD',KeyW:'up',ArrowUp:'up',ArrowDown:'down',KeyS:'down',KeyJ:'attack',KeyK:'spell'};
function interagir(){contexto()?.[1]()}
// Toque curto abre a mira. Mantendo o primeiro toque, solte para arremessar.
// Apenas o dedo ou a tecla que iniciou o gesto pode concluir o lançamento.
function armarVara(id){
  interagir();
  if(pesca?.fase==='mira')pesca.pressao=id;
}
function soltarVara(id){
  if(pesca?.pressao!==id)return;
  delete pesca.pressao;
  if(!dialogo.open&&pesca.fase==='mira'&&pesca.seg>=.24)interagir();
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||dialogo.open||!aberto)return;
  ligar();
  const k=e.code,cmd=controles[k];
  if(cmd){e.preventDefault();teclas[cmd]=true;return}
  if(e.repeat)return;
  if(k==='KeyE'){
    if(!pesca)armarVara(k);
    else {if(pesca.fase==='fisgada')teclas.linha=true;interagir()}
  }
  if(k==='KeyG')carroAcao();
  if(k==='KeyB'&&!$('nautica').hidden)viagem.bordo();
  if(k==='KeyH')alimentar();
  if(k==='KeyC')banco();
  if(k==='Escape'){e.preventDefault();menu('pausa')}
  if(/^Digit[1-3]$/.test(k))trocar(+k.at(-1)-1);
  const m={KeyM:'mapa',KeyQ:'diario',KeyI:'oficina',KeyP:'turma'}[k];
  if(m)menu(m);
});
addEventListener('keyup',e=>{delete teclas[controles[e.code]];if(e.code==='KeyE'){delete teclas.linha;soltarVara(e.code)}});
addEventListener('pointerdown',ligar);
// O direcional aceita arraste entre os botões e combina dois eixos com um só dedo.
const andar=$('andar');
function manobrar(e){
  if(e.pointerId!==analogico?.id)return;
  const r=andar.getBoundingClientRect();
  const x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
  const m=hypot(x,y),raio=max(m,34);
  analogico.x=m<7?0:x/raio;analogico.y=m<7?0:y/raio;
  $('manete').style.transform='translate('+analogico.x*26+'px,'+analogico.y*26+'px)';
}
andar.onpointerdown=e=>{
  if(analogico)return;
  e.preventDefault();andar.setPointerCapture(e.pointerId);
  analogico={id:e.pointerId};manobrar(e);
};
andar.onpointermove=manobrar;
andar.onlostpointercapture=andar.onpointercancel=e=>{if(e.pointerId===analogico?.id)zerarManete()};
for(const b of document.querySelectorAll('#lutar [data-key]')){
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);const k=b.dataset.key==='jump'&&!barco.ativo&&!s.carro.dentro&&!pesca?'correr':b.dataset.key;toques[e.pointerId]=k;teclas[k]=true;
    if(k==='attack')atacar();if(k==='spell')magiaAtiva();
  };
  b.onlostpointercapture=b.onpointercancel=e=>{delete teclas[toques[e.pointerId]];delete toques[e.pointerId]};
}
for(const b of document.querySelectorAll('[data-menu]'))b.onclick=()=>menu(b.dataset.menu);
$('bicho').onclick=pets;
$('volante').onclick=carroAcao;
$('nautica').onclick=viagem.bordo;
// O clique sintético após uma puxada longa não deve executar a próxima ação contextual.
let acionadoNoToque=false;
$('acao').onclick=e=>{if(!acionadoNoToque||!e.detail)interagir();acionadoNoToque=false};
$('acao').onpointerdown=e=>{
  // O sino usa o instante em que o dedo encosta, inclusive na última batida.
  if(!pesca&&acao?.includes('vara')){
    acionadoNoToque=true;$('acao').setPointerCapture(e.pointerId);armarVara(e.pointerId);return;
  }
  const sino=acao?.[2]==='sino';
  acionadoNoToque=sino||pesca?.fase==='fisgada';
  if(sino)interagir();
  else if(acionadoNoToque){$('acao').setPointerCapture(e.pointerId);teclas.linha=true;Pescaria.acao(pesca)}
};
$('acao').onpointerup=e=>soltarVara(e.pointerId);
$('acao').onpointercancel=$('acao').onlostpointercapture=e=>{
  if(pesca?.pressao===e.pointerId)delete pesca.pressao;
  delete teclas.linha;
};
dialogo.oncancel=soltar;
function mira(e){return {x:e.clientX*w/innerWidth+cx,y:e.clientY*h/innerHeight+cy}}
tela.onpointermove=e=>alvo=mira(e);
tela.onpointerleave=()=>alvo=null;
tela.onpointerdown=e=>{
  alvo=mira(e);
  if(pesca)return interagir();
  if(barco.ativo)return;
  if(podeDirigir()&&(!slot||viagem.tocando())&&!s.carro.dentro&&viagem.toqueMangue(alvo,false))return;
  if(podeDirigir()&&!slot&&!s.carro.dentro&&!s.feito.segredo3&&
     hypot(alvo.x-pos(1,17),alvo.y-465)<48&&hypot(p.x-pos(1,17),p.y-503)<82)return viagem.descobrir(3);
  if(viagem.emPartida())return viagem.chutar();
  const perto=fauna.find(b=>hypot(alvo.x-b.x,alvo.y-b.y+(b.j===3?30:10))<14&&dist(p,b)<70);
  if(perto&&podeDirigir()&&!slot&&!s.carro.dentro)return adotar(perto.j);
  if(!slot&&!s.carro.dentro&&podeDirigir()&&abs(alvo.x-s.carro.x)<35&&abs(alvo.y-s.carro.y+28)<27){
    if(dist(p,s.carro)>62)return avisar('Aproxime-se do carro ou use Chamar carro.');
    return carroAcao();
  }
  if(slot)construir(alvo.x,alvo.y);
  else if(acao&&dist(alvo,centro(p))<70&&!arvorePerto(alvo.x,alvo.y))interagir();
  else atacar(alvo);
};
// Conclua a nota no clique. Assim a soltura do dedo não escolhe a recompensa.
tela.onclick=e=>{
  if(!dialogo.open&&!pesca&&podeDirigir()&&!s.carro.dentro&&(!slot||viagem.tocando()))viagem.toqueMangue(mira(e));
};
tela.oncontextmenu=e=>e.preventDefault();
addEventListener('resize',ajustar);
addEventListener('pagehide',salvar);
addEventListener('blur',()=>{soltar();salvar();if((chefe||prova||pesca||viagem.treinando())&&!dialogo.open)menu('pausa')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&aberto){soltar();salvar();if(!dialogo.open)menu('pausa')}});
function atualizar(dt){
  t+=dt;s.tempo+=dt;arma-=dt;magia-=dt;cura-=dt;inv-=dt;tremer=max(0,tremer-20*dt);
  if(aviso>0&&(aviso-=dt)<=0)$('aviso').textContent='';
  for(const n of pessoas){
    const origem=pos(n.i,moradores[n.j][3]);
    const z=t*.57+n.j,livre=(n.j!==0||s.feito[0])&&dist(n,p)>76;
    n.andando=livre&&abs(cos(z))>.24;
    if(livre)n.x+=limite(origem+sin(z)*18-n.x,-14*dt,14*dt);
    n.face=n.andando?(cos(z)>0?'se':'sw'):'s';
  }
  movimento(dt);vidaAnimal(dt);
  if(teclas.attack)atacar();
  if(dialogo.open)return;
  if(teclas.spell)magiaAtiva();
  if(dialogo.open)return;
  simular(dt);
  if(pesca){
    const resultado=Pescaria.passo(pesca,dt,teclas.linha||teclas.attack||teclas.jump);
    if(resultado==='mordeu'){som(780,.37);avisar('',0)}
    if(resultado==='soltou'){avisar(pesca.recife?.rede?'A rede resistiu. Tente outra vez!':'O peixe escapou.');pesca=null}
    if(resultado==='livre'){
      const a=pesca.recife;pesca=null;viagem.baixios.libertar(a);
    }
    if(resultado==='pegou'){
      const recife=pesca.recife,raro=pesca.preciso&&pesca.noite;
      const captura=pesca,nome=Pescaria.nomes[Pescaria.especie(captura)];
      pesca=null;s.stats.peixes=(s.stats.peixes||0)+1;
      ganha({peixe:1,moeda:raro?18:nome==='Dourado'?8:4});xp(raro?30:14);
      faisca(p.x,p.y-23,recife?.cor||'#7bf7ff',19);avisar(nome+' • '+s.stats.peixes+' capturas');
      viagem.catalogar(captura);
      salvar();
    }
  }
  efeitos=efeitos.filter(e=>{
    e.d-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(!e.msg)e.vy+=160*dt;return e.d>0;
  }).slice(-160);
  if(t>salvoEm){salvar();salvoEm=t+4}
  if(t>canto){
    canto=t+(chefe?.26:.57);passo++;
    const notas=chefe?[147,196,220,294,196,247,220,185]:noite()?[220,330,392,494,440,392,294,330]:[262,330,392,494,440,330,294,392,330,262,294,330,392,523,494,392];
    const f=notas[passo%notas.length];som(f,.54,'sine',f,.026);
    if(passo%4===0)som(f/2,1,'triangle',f/2,.023);
  }
}
function quadro(agora){
  const dt=limite((agora-anterior)/1000,0,.08);anterior=agora;
  if(dialogo.open&&cx!==null){requestAnimationFrame(quadro);return}
  if(!dialogo.open){
    const n=Math.ceil(dt*90);
    for(let j=0;j<n&&!dialogo.open;j++)atualizar(dt/n);
  }
  if(visaoAberta!==(!chefe&&!s.torre&&!s.mina))ajustar();
  let x=chefe?chefe.base-w/2+(p.x-chefe.base)*(w<h?.71:.13):limite(p.x-w*.46,-50,FIM*L-w+50),y=chefe?272-h*.52+(p.y-272)*(w<h?.08:.32):p.y-h*.56;
  if(chefe?.i===rei)x=chefe.base-w/2;
  if(s.torre&&!chefe){
    // A câmera mostra a rosa dos ventos inteira quando há espaço, sem esconder o herói em telas estreitas.
    const margemX=max(0,320-w/2),margemY=max(0,240-h/2);
    const base=TORRE+404-w/2;
    x=limite(p.x-w/2,base-margemX,base+margemX);
    y=limite(p.y-h*.54,262-h/2-margemY,262-h/2+margemY);
  }
  if(cx===null){camX=x;camY=y}
  camX+=(x-camX)*min(1,dt*9);camY+=(y-camY)*min(1,dt*8);
  cx=camX+tremer*sin(t*77);cy=camY+tremer*sin(t*93);
  mundo();hud();requestAnimationFrame(quadro);
}
let camX,camY,anterior=performance.now();
for(let k=0;k<31;k++){
  const el=document.createElement('i');
  el.style.cssText='left:'+sorte(k)*99+'%;top:'+sorte(k*18)*99+'%;animation-delay:-'+sorte(105+k)*6+'s';
  document.querySelector('.brilhos').appendChild(el);
}
if(s.tempo>0)$('jogar').textContent='Continuar aventura';
$('guia').onclick=()=>painel('Maré de Cacau','<p>Um carro a gás. Três amigos. Uma maré que parou o tempo. Explore cinco vilas, dez santuários, cinco ilhas do Mar do Sul e as ilhas do Glacê e da Rajada, liberte os guardiões e descubra o que aconteceu no farol.</p><p>Use o direcional ou WASD. Segure Shift ou Correr para disparar em terra. A natação começa na água. Siga à direita até o cais. Toque em Embarcar e use Vela ou Espaço para acelerar. Abra ⚓ Veleiro ou B para a regata e os eventos. Para ouvir as jubartes, marque O canto das jubartes e segure Freio ou J dentro de cada círculo. A rota pontilhada sugere o caminho, você controla o leme. Na Ilha dos Espelhos, ao norte do Cais de Brasa, a fonte guarda duelos de treino. Em Luzes do mangue, siga os vaga-lumes para encontrar o saruê. Em Orelhas ao vento, procure o chapéu e segure Freio dentro do círculo. Em Aquário da turma, veja onde pescar cada espécie e marque a rota. Na beira da água, segure Pescar ou E e solte para lançar. Ao lado do barco, o diário também oferece a vara. O carro a gás está na frente da oficina. Use G para chamar. Entre e dirija sobre o mar. Toque no retrato para trocar de herói, na mochila para fabricar e no mapa para viajar.</p><p>Mire em oito direções com o direcional ou WASD. Solte para voltar à mira assistida.<br>Atacar ou J • Magia ou K • Interagir ou E</p>',[['Voltar',fechar]]);
$('jogar').onclick=()=>{
  aberto=true;$('capa').hidden=true;$('mundo').hidden=false;anterior=performance.now();
  ajustar();requestAnimationFrame(quadro);
};
})();
