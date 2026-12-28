'use strict';
const emEnsaio=typeof location!=='undefined'&&new URLSearchParams(location.search).get('ensaio')==='1';
const prefixo='mare-blocos-v1-',hora=()=>s.tempo/15%24,dia=()=>1+floor(s.tempo/360);
const maxPV=()=>120+15*s.colete;
let plano='',forja=0,mesa=null,recarga=0,golpe=0,imune=0,esquiva=0,folego=0,magia=0;
let sequencia=0,ataque=null,ultimoCorte=-3;
let arma='',passo=0,vel=0,alvoToque=null,partes=[],riscos=[],proximo,ultimaGravacao=0,tempoHUD=0;
let tecla={},joy={x:0,y:0},pressionado=false,zoom=false,cronometros={},erroSave=false;
const molhado=()=>!s.sub&&cel(s.x,s.z).agua;
const recursos=['arvore','pedra','ferro','cristal'];
const interacoes=['memoria','bancada','mesa','npc','guilda','arco','farol','tenda','bau','saida','runa','altar','carro','braseiro','abrigo','placa'];
function aviso(texto,id='aviso',ms=2250){
 clearTimeout(cronometros[id]);$(id).textContent=texto;cronometros[id]=setTimeout(()=>$(id).textContent='',ms)
}
function salvar(){
 if(emEnsaio)return;
 try{localStorage.setItem(prefixo+s.seed,JSON.stringify(s));localStorage.setItem(prefixo+'ativo',s.seed)}
 catch{if(!erroSave)aviso('Não foi possível salvar neste navegador');erroSave=true}
}
function carregar(seed){
 let dados;
 if(!emEnsaio)try{
  seed=seed||Number(localStorage.getItem(prefixo+'ativo'))||1978;
  dados=JSON.parse(localStorage.getItem(prefixo+seed))
 }catch{}
 s=dados||{seed:seed||1978,x:0,z:0,ang:.78,sub:0,barco:false,tempo:152,pv:120,pm:100,hero:0,
  bolsa:{madeira:3,ferro:0,pedra:3,cristal:0,bolo:2,moeda:0,tocha:3,peixe:0,cacau:0},
  item:'espada',espada:0,picareta:0,colete:0,balde:0,cheio:false,edicoes:{},feito:{},stats:{vitorias:0,obras:0},
  achados:{},runas:{},selos:[],portos:[0],tarefas:{},mudas:{},pescados:{},fim:''};
 s.pilhas??={};s.oficios??={};s.cores??={};
 // O XP antigo permanece como histórico. Somente o equipamento altera vida e dano.
 s.pv=min(s.pv,maxPV());carregarCena();salvar()
}
function carregarCena(){
 soltar();ataque=null;ultimoCorte=-3;plano='';alvoToque=null;proximo=null;partes=[];riscos=[];
 recarga=golpe=magia=forja=esquiva=folego=vel=0;imune=.85;ultimaGravacao=tempoHUD=0;
 resetarGestos();gato=null;gerar();gestos.proxima=0;gestos.submerso=molhado();moverGato(0);s.y=altura();aviso(s.sub?'Galerias  •  '+ilhas[localAtual()]:ilhas[localAtual()],'area');
 dimensionar();retrato()
}
function viajar(i,sub=false,saida=false){
 s.sub=sub?i+1:0;s.x=sub?0:i*passoIlha+(saida?9:0);s.z=0;s.barco=false;s.ang=sub?PI/2:.78;
 fechar();carregarCena()
}
function maisPerto(lista,r,de=s){
 let melhor;
 for(const a of lista){const d=dist(a,de);if(d<=r){r=d;melhor=a}}
 return melhor
}
function vizinho(cond,r){
 const q=Math.ceil(r),arr=[];
 for(let x=round(s.x)-q;x<=round(s.x)+q;x++)for(let z=round(s.z)-q;z<=round(s.z)+q;z++){
  const a=terreno(x,z);if(dist(s,a)<=r&&cond(a))arr.push(a)
 }
 return maisPerto(arr,r)
}
function ocupado(x,z,obra=false){
 const a=cel(x,z);
 if(a.parede||a.camadas>1||['arvore','pedra','cristal','ferro','bancada','mesa','tenda','guilda','carro','casa','abrigo','bau','farol'].includes(a.obj))return true;
 if(s.sub)return false;
 const u=x-passoIlha*regioes(x);
 if(abs(u+5)<1.7&&abs(z+3)<1.31||abs(u-3)<1.42&&abs(z+5)<.85||abs(x+4)<.96&&abs(z-3)<1.4||x>4*passoIlha+9.2&&x<4*passoIlha+12.8&&abs(z+1)<1.57)return true;
 for(let i=round(x)-1;i<=round(x)+1;i++)for(let j=round(z)-1;j<=round(z)+1;j++){
  if(s.edicoes[idCasa(i,j)]==='abrigo'&&(obra||abs(i-x)<1.28&&abs(j-z)<1.06))return true
 }
 return false
}
function altura(){return molhado()?(s.barco?.12:-1.09):cel(s.x,s.z).y}
function encarar(a){s.ang=atan2(a.x-s.x,a.z-s.z)}
function contexto(){
 if(plano)return {obj:'obra',nome:(plano==='remover'?'':'Colocar ')+plantas[plano][0]};
 if(s.barco){
  const a=vizinho(q=>!q.agua&&!ocupado(q.x,q.z),2.28);
  if(a)return {obj:'descer',nome:'Desembarcar',a};
  return {obj:'nadar',nome:'Mergulhar'}
 }
 if(molhado())return {obj:'veleiro',nome:'Abrir veleiro',a:s};
 const a=vizinho(q=>interacoes.includes(q.obj),2.36);
 if(a&&!(a.obj==='altar'&&chefao))return a;
 if(!s.sub){
  const agua=vizinho(q=>q.agua,2.2);if(agua)return {obj:'veleiro',nome:'Abrir veleiro',a:agua}
 }
}
function legenda(a){
 return a.nome||a.local?.nome||({mesa:'Bancada',abrigo:'Descansar no chalé'})[a.obj]
}
function agir(a=contexto()){
 if(!a||gestos.carga||forja>0||ataque||$('painel').open)return;
 const i=localAtual(),l=a.local;
 if(plano)return colocar(naFrente());
 if(l)encarar(a);
 switch(a.obj){
  case 'npc':return conversa(l);
  case 'memoria':{
   const texto=['Uma correia de motor cheira a cacau. O farol ainda pisca no ritmo do carro.','No verso de uma folha, o desenho de três amigos de mãos dadas.','Alguém queimou uma fornada inteira de biscoitos ensaiando o toque do trio.','Uma chinela flutua na fonte. A fumaça desenha o rosto de Reeis.','Os dois ponteiros pararam no último minuto da festa.'][i];
   const novo=!s.achados['ilha'+i];
   if(novo){s.achados['ilha'+i]=true;ganha({cristal:2,moeda:15});salvar()}
   return painel(l.nome,'<p>'+texto+'</p><em>'+(novo?'2 cristais  ·  15 moedas':'Local descoberto')+'</em>')
  }
  case 'carro':return painel('Carro a gás','<p>“Gasolina? Não! Gás!” O motor de Seu Edilson ainda está ligado ao farol. No porta-luvas há uma garrafa de água com gás.</p>',s.achados.carro?[]:[['Pegar a garrafa  ·  +1 bolo',()=>{s.achados.carro=true;gesto('beber',1.26);somCurto('abrir');s.bolsa.bolo++;s.pm=100;fechar()}]]);
  case 'tenda':return feira();
  case 'bancada':case 'mesa':return oficina(a);
  case 'guilda':return guilda();
  case 'placa':return mapa();
  case 'abrigo':case 'braseiro':
   gesto('sono',1.44);balao(s,'ZZZ…','#b1e7ff',2.38);s.tempo+=((30-hora())%24||24)*15;s.pv=maxPV();s.pm=100;aviso('Amanheceu  ·  Dia '+dia());break;
  case 'nadar':s.barco=false;break;
  case 'veleiro':case 'descer':
   s.barco=a.obj==='veleiro';s.x=a.a.x;s.z=a.a.z;s.y=altura();alvoToque=null;
   aviso(s.barco?'Navegue com WASD  ·  J pesca perto dos peixes':ilhas[localAtual()]);break;
  case 'arco':case 'farol':
   if(i===4&&faiscas()<3)return painel('Faltam faíscas','<p>Vença Marcos, o Gigante e Dedé para abrir a porta do farol.</p>',[['Ver ilhas',mapa]]);
   return painel(legenda(a),i===4?'<p>As três faíscas se encaixam no motor. Acenda as runas de Da Roça, Menezes e Nikolas nas galerias. Troque de herói pelo retrato.</p>':'<p>O caminho central leva ao guardião. Galerias laterais escondem minério, cristais e baús.</p>',[['Entrar',()=>viajar(i,true)],['Preparar a turma',turma]]);
  case 'saida':return viajar(i,false,true);
  case 'bau':
   if(cel(a.x,a.z).obj!=='bau')return;
   gesto('bau',1.24,a);gestos.bau={x:a.x,z:a.z,y:a.y,t:0};somCurto('madeira');ganha({bolo:2,moeda:10,ferro:1});editar(a.x,a.z,'');aviso('Baú  ·  2 bolos, 10 moedas e ferro');break;
  case 'runa':
   if(l.id!==s.hero)return painel(l.nome,'<p>Esta runa responde a '+herois[l.id]+'.</p>',[['Trocar de herói',turma]]);
   s.runas[l.id]=true;particulas(a,0x4beedd);aviso('Runa acesa  ·  '+Object.keys(s.runas).length+'/3');break;
  case 'altar':
   if(chefao)return;
   if(i===4&&Object.keys(s.runas).length<3)return aviso('Acenda as três runas do farol');
   if(s.selos.includes(i)){
    if(i===4&&!s.fim)return painel('A alavanca','O motor espera sua decisão.',escolhas());
    return viajar(i,false,true)
   }
   return painel(chefes[i],'<p>'+['Cuidado com as pinças do besouro. Saia da área marcada antes da mordida.','Desvie das colunas de tinta de Marcos.','O Gigante pisa no compasso da caldeira. Saia do círculo de fogo.','Dedé espalha nuvens de fumaça. O chão fica perigoso por alguns segundos.','Reeis segura a hélice com um braço só. Desvie das arrancadas.'][i]+'</p><em>Segure J para atacar. Use K para magia e H para comer.</em>',[['Enfrentar',()=>{fechar();inimigo(47,0,99,true)}]])
 }
 salvar()
}
function inimigo(x,z,id,boss){
 const hp=boss?(duelo[localAtual()]?.[2]||190):40+s.sub*8;
 const a={x,z,id,boss,hp,max:hp,rec:.86,ang:-1.9,hit:0,passo:0,preparo:0,impacto:0,recuo:null};
 bichos.push(a);if(boss)chefao=a
}
// O deslocamento do recuo é integrado pela curva, independente da taxa de quadros.
function desequilibrar(b,forca,duracao){
 const ang=dist(b,s)>.01?atan2(b.x-s.x,b.z-s.z):s.ang;
 b.recuo={ang,forca:forca*(b.boss?.28:1),duracao,t:0};
 b.hit=.17
}
function ferir(a,n,golpeAtual=null,primeiro=true){
 if(a.hp<=0)return;
 const forte=golpeAtual?golpeAtual.tipo===2||golpeAtual.contra:n>=45;
 const h=a.boss?1.18:a.noturno?1.04:.65;
 a.hp-=n;
 if(primeiro){
  const abalo=gestos.abalo;
  impacto(a,'golpe',forte?'TUM!':'POW!',h);
  gestos.abalo=max(abalo,forte?.14:0)
 }else salpico(a,'golpe',6,h);
 if(forte)salpico(a,'poeira',5,.06);
 desequilibrar(a,forte?.43+.28*(golpeAtual?.carga||0):.19,forte?.29:.14);
 // Uma pancada pesada interrompe a preparação das criaturas pequenas.
 if(forte&&!a.boss){
  a.preparo=0;
  riscos=riscos.filter(r=>r.origem!==a||r.t<=0)
 }
 if(a.hp>0)return;
 s.stats.vitorias++;ganha({moeda:a.boss?40:3});
 if(!a.boss)return;
 const i=localAtual();chefao=null;riscos=[];s.selos.push(i);ganha({cristal:2,bolo:3});salvar();
 painel(chefes[i],'<p>“'+(duelo[i]?.[4]||'O besouro abandona o veio de cobre.')+'”</p><em>'+(i>0&&i<4?'Faíscas  ·  '+faiscas()+'/3':'Guardião vencido')+'  ·  2 cristais e 3 bolos</em>',i===4?escolhas():[['Voltar à superfície',()=>viajar(i,false,true)],['Explorar a mina',fechar]])
}
function animar(item){arma=item;golpe=.33;recarga=.36}
// Um ataque é resolvido só ao cruzar o instante de contato, mesmo com quadros lentos.
function avancarGolpe(dt){
 if(!ataque)return;
 const a=ataque;
 a.f+=dt/a.duracao;
 if(!a.voou&&a.f>=.31&&!a.recurso){a.voou=true;somCurto('vento')}
 if(!a.aplicado&&a.f>=.48){
  a.aplicado=true;
  if(a.recurso){
   const bloco=cel(a.recurso.x,a.recurso.z);
   if(bloco===a.recurso&&dist(s,bloco)<2.65)extrair(bloco);
  }else{
   let acertos=0;
   for(const b of bichos){
    if(b.hp<=0)continue;
    const d=dist(s,b),frente=((b.x-s.x)*sin(a.ang)+(b.z-s.z)*cos(a.ang))/max(.001,d);
    if(d<[2.87,3.48,3.08][a.tipo]&&(frente>[.12,.74,.48][a.tipo]||d<.9)){
     const danoBase=(20+7*s.espada)*[1,1.18,1.84][a.tipo];
     ferir(b,round(danoBase*(1+(a.carga||0)*.92)*(a.contra?1.7:1)),a,acertos===0);
     acertos++
    }
   }
   if(!acertos)balao(s,'SWOOSH!','#d1f6ff',2.28)
  }
 }
 if(a.f>=1)ataque=null
}
function atacar(alvo){
 if(forja>0||esquiva>0||gestos.carga||ataque||recarga>0)return;
 if(gestos.guarda&&!gestos.rebater)return;
 gestos.olhar=0;gestos.guarda=0;
 if(molhado()){
  const peixe=maisPerto(peixes.filter(p=>!(s.pescados[p.id]>s.tempo)),3.35);
  if(gestos.acao?.tipo==='pescar')return;
  animar('vara');gesto('pescar',.91,peixe?{...peixe}:null);somCurto('vento');
  if(peixe){encarar(peixe);s.pescados[peixe.id]=s.tempo+55;s.bolsa.peixe++;aviso('Pescou!  ·  '+s.bolsa.peixe+' na mochila')}
  else aviso('Aproxime-se de um peixe');
  return
 }
 const inim=maisPerto(bichos.filter(b=>b.hp>0),2.85);
 const a=inim?null:alvo||vizinho(q=>recursos.includes(q.obj),2.36);
 if(inim||a)encarar(inim||a);
 sequencia=!a&&s.tempo-ultimoCorte<1.26?(sequencia+1)%3:0;
 ultimoCorte=a?-3:s.tempo;
 const tipo=a?2:sequencia;
 const contra=gestos.rebater>0&&!a;
 const dura=a?.52:contra?.37:[.5,.47,.68][tipo];
 recarga=dura;
 if(!a){sacada();gestos.rebater=0}else gestos.minerar++;
 ataque={tipo,contra,diagonal:contra||a?.obj==='arvore',variacao:gestos.minerar%2,ang:s.ang,duracao:recarga,f:0,recurso:a,item:a?a.obj==='arvore'?'machado':'picareta':'espada'}
}
function extrair(a){
 const arv=a.obj==='arvore',tipo=arv?'madeira':a.obj==='ferro'?'metal':a.obj;
 a.abalado=s.tempo;
 a.total=arv||a.obj==='ferro'?3:2;
 a.hp=(a.hp??a.total)-1-s.picareta;
 impacto(a,tipo,a.hp<=0?'CRACK!':tipo==='metal'?'CLANG!':'',arv?1.07:.58);
 if(!arv){
  salpico(a,'poeira',6,.61);
  if(a.hp<=0&&++gestos.poeira%5===0)gestos.espirrar=.52
 }
 if(a.hp>0)return;
 const itens=arv?{madeira:3,cacau:1}:{[a.obj]:a.obj==='cristal'?1:2};
 ganha(itens);editar(a.x,a.z,'');aviso('+ '+custos(itens));salvar()
}
function feitico(){
 if(gestos.guarda||gestos.carga||magia>0||forja>0||s.pm<24||ataque||esquiva>0)return;
 s.pm-=24;magia=2.3;animar('espada');
 const tom=[0xffdb70,0x48efcf,0xb9fd69][s.hero],alvo=maisPerto(bichos.filter(b=>b.hp>0),6);
 if(alvo)encarar(alvo);
 if(s.hero===2)s.pv=min(maxPV(),s.pv+25);
 if(s.hero===1)imune=1.2;
 for(let j=0;j<36;j++){
  const a=j*PI/18;partes.push({x:s.x,y:s.y+.58,z:s.z,vx:sin(a)*8,vz:cos(a)*8,vy:1,t:.67,tom})
 }
 let acertos=0;
 for(const b of bichos)if(b.hp>0&&dist(b,s)<6){
  ferir(b,[58,71,41][s.hero]+s.espada*5,null,acertos===0);
  acertos++
 }
}
function dano(n,origem=null){
 if(imune>0||esquiva>0||$('painel').open)return;
 n=defender(n);
 if(!n){
  imune=.45;
  if(origem&&dist(s,origem)<3.2){
   encarar(origem);desequilibrar(origem,.46,.45);
   origem.impacto=0;
   salpico(origem,'metal',5,origem.boss?1.25:.79)
  }
  return
 }
 gestos.ferido=n>=17?.6:.28;gestos.carga=0;
 if(!gestos.guarda){gestos.abalo=n>=17?.145:.07;somCurto('golpe')}
 imune=.9;s.pv-=max(2,n-3*s.colete);
 if(!gestos.guarda)salpico(s,'brasa',10,.86);
 if(s.pv<=0){s.pv=maxPV();s.pm=100;viajar(localAtual());aviso('Resgatado pela guilda  ·  Mochila intacta')}
}
function deslocarInimigo(b,ang,passada){
 const x=b.x+sin(ang)*passada,z=b.z+cos(ang)*passada;
 const antesX=b.x,antesZ=b.z;
 if(!ocupado(x,b.z)&&!cel(x,b.z).agua)b.x=x;
 if(!ocupado(b.x,z)&&!cel(b.x,z).agua)b.z=z;
 b.passo+=hypot(b.x-antesX,b.z-antesZ)*5
}
function combater(dt){
 const i=localAtual();
 for(const b of bichos){
  if(b.hp<=0)continue;
  b.hit-=dt;b.rec-=dt;b.preparo=0;b.impacto=max(0,b.impacto-dt*4);
  if(b.recuo){
   const q=b.recuo,antes=q.t;
   q.t=min(1,q.t+dt/q.duracao);
   const impulso=q.forca*((1-antes)**3-(1-q.t)**3);
   deslocarInimigo(b,q.ang,impulso);
   b.ang=q.ang+PI+.32*sin(q.t*PI*2)*(1-q.t);
   if(q.t===1)b.recuo=null;
   continue
  }
  const d=dist(b,s);
  if(d>7&&!b.boss)continue;
  const avisoGolpe=riscos.find(r=>r.origem===b&&r.central&&r.t>0);
  if(avisoGolpe)continue;
  // Manter as silhuetas legíveis e permitir uma pausa de recuperação.
  const espaco=b.boss?1.93:1.25;
  if(b.boss&&d<espaco)deslocarInimigo(b,d>.01?atan2(b.x-s.x,b.z-s.z):PI,(espaco-d)*min(1,dt*11));
  if(b.impacto>0)continue;
  b.ang=atan2(s.x-b.x,s.z-b.z);
  if(b.rec<=0&&d<(b.boss?5:1.55)){
   b.rec=b.boss?2.5:2;
   const r=b.boss?[1.95,1.18,2.76,1.85,2.1][i]:1.36;
   const lados=b.boss&&i===1?1:0;
   for(let j=-lados;j<=lados;j++)
    riscos.push({x:s.x,z:s.z+2.3*j,r,t:b.boss?1:.68,dano:b.boss?18+i*3:10+i,dura:b.boss&&i===3?2:.1,origem:b,central:j===0})
  }else if(d>espaco)deslocarInimigo(b,b.ang,min(d-espaco,dt*(b.boss?1.72:1.31)))
 }
 for(const r of riscos){
  const b=r.origem,antes=r.t;
  if(b.hp<=0)continue;
  r.t-=dt;
  // O alvo fica fixo no chão. Só o círculo central conduz o corpo do atacante.
  if(r.central&&antes>0){
   const duracao=b.boss?1:.68;
   const f=1-max(0,r.t)/duracao,ant=1-antes/duracao;
   const arrancada=b.boss&&i===4;
   const inicio=arrancada?.68:.76;
   b.preparo=rampa(0,inicio,f)*(1-rampa(inicio,1,f));
   if(!b.recuo||arrancada&&f>=inicio){
    b.ang=atan2(r.x-b.x,r.z-b.z);
    const volta=.2*(rampa(0,.56,f)-rampa(0,.56,ant));
    const impulso=(arrancada?5:.54)*(rampa(inicio,1,f)-rampa(inicio,1,ant));
    const passoLivre=max(0,dist(b,r)-(b.boss?1.65:.86));
    deslocarInimigo(b,b.ang,min(passoLivre,impulso)-volta)
   }
   if(r.t<=0){
    b.impacto=1;
    salpico(r,b.boss&&i===2?'brasa':'poeira',b.boss?10:4,.08);
    if(dist(s,r)>=r.r)somCurto(b.boss?'pedra':'vento')
   }
  }
  if(r.t<=0&&dist(s,r)<r.r)dano(r.dano,antes>0?b:null)
 }
 riscos=riscos.filter(r=>r.origem.hp>0&&r.t>-r.dura);bichos=bichos.filter(b=>b.hp>0)
}

function atualizar(dt){
 const partida={x:s.x,z:s.z};
 s.tempo+=dt;recarga-=dt;magia-=dt;imune-=dt;golpe-=dt;esquiva-=dt;folego-=dt;forja-=dt;
 s.pm=min(100,s.pm+dt*5);
 const dir=(a,b)=>tecla[a]||tecla[b]?1:0;
 let x=joy.x+dir('d','arrowright')-dir('a','arrowleft'),z=joy.y+dir('s','arrowdown')-dir('w','arrowup');
 const correndo=tecla.shift||hypot(joy.x,joy.y)>.87;
 if(x||z)alvoToque=null;
 if(alvoToque){
  const a=alvoToque;
  if(dist(s,a)<(a.obj?1.91:.3)){
   alvoToque=null;
   if(interacoes.includes(a.obj))agir(a);
   else if(recursos.includes(a.obj))atacar(a)
  }else{x=a.x-s.x;z=a.z-s.z}
 }else [x,z]=[(x+z)*.7071,(z-x)*.7071];
 if($('painel').open)return;
 vel=0;
 if((x||z||esquiva>0)&&forja<=0){
  if(esquiva<=0)s.ang=atan2(x,z);
  vel=correndo?1:.67;
  const v=(esquiva>0?9:s.barco?9:molhado()?3:s.hero===1?6.8:5.8)*vel*dt*(ataque?.36:gestos.guarda||gestos.carga?.41:1);
  function livre(x,z){return abs(x-2*passoIlha)<2*passoIlha+43&&abs(z)<45&&!ocupado(x,z)&&(!s.barco||cel(x,z).agua)}
  const u=s.x+sin(s.ang)*v,w=s.z+cos(s.ang)*v;
  if(livre(u,s.z))s.x=u;if(livre(s.x,w))s.z=w;

 }
 if(molhado()){plano=''}else if(!s.sub&&!s.portos.includes(localAtual())){
  s.portos.push(localAtual());aviso(ilhas[localAtual()],'area');salvar()
 }
 s.y=mix(s.y,altura(),min(1,dt*13));
 atualizarGestos(dt,dist(s,partida));avancarGolpe(dt);if(pressionado||tecla.j)atacar();
 moverGato(dt);
 if(s.sub)combater(dt);
 else{
  vigilia(dt);
  for(const p of peixes){
   const a=p.id+s.tempo*.84;p.ang=-a;
   const x=p.baseX+1.16*cos(a),z=p.baseZ+1.16*sin(a);
   if(cel(x,z).agua){p.x=x;p.z=z}
  }
  for(const k in s.mudas)if(s.mudas[k]<=s.tempo){
   const [u,w]=k.slice(2).split(',').map(Number);
   if(dist(s,{x:u,z:w})<1)continue;
   editar(u,w,'arvore');delete s.mudas[k]
  }
 }
 for(const p of partes){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=(p.tipo==='vapor'?.16:6)*dt;p.t-=dt}
 partes=partes.filter(p=>p.t>0);
 if(s.tempo-ultimaGravacao>4){salvar();ultimaGravacao=s.tempo}
}
function particulas(a,tom){
 for(let j=0;j<13;j++)partes.push({x:a.x,y:cel(a.x,a.z).y+.7,z:a.z,vx:2*sin(j*5),vy:1+j%3,vz:2*cos(j*5),tom,t:.49})
}
