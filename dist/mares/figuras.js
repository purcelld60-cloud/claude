'use strict';
const ouro=0xffbb49,couro=0x6e3529,ferro=0x40556b,aco=0xb4d7dd,escuro=0x251c29,brasa=0xff4c27;
const herois=['Da Roça','Menezes','Nikolas Batata'];
const tintas=[0xbf2f2a,0x168576,0x583fa4,0x337b94,0x6a9e32,0x2e80b3,0xcc4936,0x9a417c,0x5045a3,0xde5619,0x497096,0x2c506b];
// Eixos da mão de apoio. O desenho e a simulação partilham a pose no instante da soltura.
const giroArqueiro=.86,apoioArco=[.30,.225,.672],puxadaMax=.584,comprimentoSeta=.94;
function gestoArco(f){
 const erguer=rampa(0,.26,f)-rampa(.61,1,f);
 const puxar=rampa(.17,.41,f)-rampa(.48,.54,f);
 const soltar=rampa(.48,.54,f)-rampa(.54,.73,f);
 const vibrar=f>.48?.046*sin((f-.48)*85)*Math.exp(-17*(f-.48)):0;
 const corda=.208+puxar*(puxadaMax-.208)+vibrar;
 return {erguer,puxar,soltar,corda,f}
}
function flecha(){
 // A origem está na ponta. As penas e a haste continuam visíveis em voo.
 cubo(0,0,-.50,.043,.043,.84,0xe1ac5a,5);
 cubo(0,0,-.054,.078,.078,.155,0x83ffec,14,0,0,.785);
 for(const d of [-1,1]){
  cubo(.048*d,0,-.108,.044,.055,.126,aco,9,0,-.51*d);
  cubo(0,.043*d,-.857,.038,.066,.155,0xff5448,8,.25*d)
 }
}
function ferramenta(tipo,t,acao,pose){
 if(typeof registrarPonta==='function')registrarPonta(tipo,t);
 const b=cubo;
 if(metalBruto[tipo]||ligasDaSerra[tipo]&&tipo!=='diamante')return metalNaMao(tipo);
 if(catalogo[tipo])return miniaturaCampo(tipo);
 if(coresItem[tipo]&&!resistencia[tipo]&&!['balde','tocha','madeira','pedra','bolo'].includes(tipo))return pecaDeBolsa(tipo);
 if(tipo==='arco'){
  const {puxar,corda,f}=pose;
  b(0,0,0,.097,.32,.099,couro,5);
  for(const d of [-1,1]){
   const junta=.51-.04*puxar,h=.74-.067*puxar,z=-.205-.08*puxar;
   const haste=(a,u,v,w,l,tom,m)=>b(0,d*(a+v)/2,(u+w)/2,l,hypot(v-a,w-u)+.017,l,tom,m,d*atan2(w-u,v-a));
   haste(.145,0,junta,-.06,.079,0x9f582a,5);
   haste(junta,-.06,h,z,.072,ouro,9);
   haste(h,z,.084*d,-corda,.018,0xffefcb,8);
   b(0,d*.146,0,.105,.062,.11,ouro,9);
   b(0,h*d,z,.088,.084,.085,0x53e6e3,14)
  }
  if(f>0&&f<.48)local(0,.084,comprimentoSeta-corda,0,0,0,flecha,rampa(.02,.17,f))
 }else if(tipo==='balde'||tipo==='agua'){
  b(0,-.24,0,.42,.32,.42,couro,6);
  for(const y of [-.12,-.36])b(0,y,0,.45,.055,.45,ferro,9);
  for(const d of [-1,1])b(.2*d,-.015,0,.04,.2,.05,aco,9);
  b(0,.07,0,.45,.055,.05,ferro);
  if(tipo==='agua')b(0,-.08,0,.37,.04,.38,0x33cbed,12,sin(t*4)*.09);
 }else if(tipo==='tocha'){
  b(0,.08,0,.085,.56,.085,couro,5);b(0,.32,0,.15,.16,.15,ferro);
  chama(0,.44,0,t)
 }else if(tipo==='bolo'||tipo==='lanche'){
  b(0,.101,0,.368,.192,.277,0x723628,8);
  b(0,.104,0,.374,.043,.284,0xf3a955);
  b(0,.207,0,.401,.064,.304,0xffecb4);
  for(const d of [-1,1])b(.096*d,.254,.043*d,.076,.049,.074,0xd9432d);
 }else if(tipo==='madeira'||tipo==='pedra'||tipo==='cristal'){
  b(0,0,.14,.41,.41,.41,tipo==='madeira'?0xac6c37:tipo==='pedra'?0x919ba2:0x33dedf,tipo==='madeira'?5:tipo==='pedra'?4:12)
 }else{
  b(0,.14,0,.085,.69,.085,couro,5);b(0,-.18,0,.12,.09,.12,ouro,9);
  if(tipo==='espada'){
   b(0,.18,0,.41,.085,.11,ouro,9);b(0,.54,0,.15,.7,.078,aco,9);
   b(0,.58,.044,.046,.61,.02,0x44daef,14);b(0,.91,0,.09,.13,.068,aco)
  }else if(tipo==='tenaz'){
   for(const d of [-1,1])b(d*.08,.29,0,.063,.71,.081,aco,9,0,0,d*.15)
  }else if(tipo==='vara'){
   const m=matriz.elements;
   gestos.pontaVara=[0,1,2].map(i=>m[i+12]+m[i+4]*1.48);
   b(0,.84,0,.049,1.29,.063,couro,5);b(.084,.16,0,.146,.158,.141,aco,9)
  }else if(tipo==='machado'){
   b(0,.45,.09,.13,.23,.43,ferro,9);b(0,.46,.29,.16,.32,.09,aco,9);
  }else if(tipo==='martelo'){
   b(0,.45,.04,.23,.22,.48,ferro,9);b(0,.45,.25,.25,.25,.095,ouro)
  }else{
   b(0,.5,0,.12,.12,.62,aco,9);b(0,.48,0,.16,.18,.16,ouro);
   for(const d of [-1,1])b(0,.42,.34*d,.1,.23,.09,aco,9,-d*.62)
  }
 }
}
function chama(x,y,z,t){
 for(let i=0;i<3;i++)cubo(x+.025*sin(t*11+i),y+.08*i,z,.18-i*.047,.22+sin(i+t*15)*.055,.18-i*.05,[0xff5411,0xffad18,0xfff099][i],14,.09,t+i,.2*sin(t*7))
}
// O relógio dos passos cruza um múltiplo de PI a cada pegada. Enquanto
// a sola apoia, seu recuo local compensa o avanço do herói pelo chão.
function pernaEmApoio(fase,ritmo,corrida,altura,d,base,impulso,apoio,alcance){
 const p=(fase+(d<0?1:0))%2;
 const q=max(0,(p-apoio)/(2-apoio));
 // A curva cúbica devolve o pé com a mesma velocidade nas duas pontas.
 const retorno=q*q*(3-2*q);
 const z=(apoio*.5-p+2*retorno)*alcance*ritmo+d*base-impulso;
 const arco=sin(PI*q)**2*ritmo;
 const levantar=arco*(.185+.185*corrida)*(1+.44*cos(PI*q));
 const h=altura-.406-.1165-levantar;
 return -atan2(z,max(.36,h))-.11*arco
}
// Extremidades inferiores dos cubos da sola e das grevas em jazidas.js.
// [ponta, distância ao quadril, meia largura]. A chapa não substitui a sola.
const bordasSola=[[-.143,.8155,.141],[.167,.8155,.141]];
const bordasGreva=[...bordasSola,[-.158,.805,.1425],[.222,.805,.1425],[.244,.7525,.1445]];
// Pé e sola permanecem no mesmo membro rígido. A posição em planta
// compensa o avanço durante o apoio. A perna volta por um arco no ar.
function passoNoSolo(pe,d,fase,ritmo,corrida,botas){
 const p=(fase+(d<0?1:0))%2,apoio=1-.38*corrida;
 const alcance=PI/mix(3.73,2.97,corrida);
 const q=max(0,(p-apoio)/(2-apoio)),curva=q*q*(3-2*q);
 const arco=sin(PI*q)**2*ritmo;
 const frente=(apoio*.5-p+2*curva)*alcance*ritmo;
 const ang=-Math.asin(limita(frente/.8155,-.92,.92))-.18*arco*cos(PI*q);
 const sx=sin(gestos.rumo),sz=cos(gestos.rumo),sa=sin(ang),ca=cos(ang);
 const x=s.x+.14*d*sz,z=s.z-.14*d*sx;
 const piso=cel(s.x,s.z).y;
 let altura=-Infinity;
 // Amostrar as quinas do salto e da ponta. Em desníveis maiores a
 // física de salto e escalada continua sendo a autoridade.
 for(const [ponta,profundidade,largura] of botas?bordasGreva:bordasSola){
  const avanco=ponta*ca-profundidade*sa;
  for(let lado=-largura;lado<=largura;lado+=2*largura){
   const a=cel(x+lado*sz+avanco*sx,z-lado*sx+avanco*sz);
   if(a.agua||a.grota?.aberta||abs(a.y-piso)>degrauLivre)continue;
   altura=max(altura,a.y+ca*profundidade+sa*ponta)
  }
 }
 const centro=.012*ca-.8155*sa;
 pe.x=x+centro*sx;pe.z=z+centro*sz;pe.ang=ang;
 pe.chao=Number.isFinite(altura)?altura:piso+.8155;
 pe.y=pe.chao+arco*(.105+.072*corrida)*(1+.3*cos(PI*q));
 pe.peso=p<=apoio?1:1-rampa(0,.28,min(q,1-q))
}
function apoiarBotas(dt){
 const g=gestos;
 if(!direto()||s.sub||s.dentro||s.barco||g.nado>.012||mov.ar||mov.acao||mov.borda||g.oficio||
    g.acao&&!['receber','comer','beber'].includes(g.acao.tipo)||
    g.ar>.035||g.apoio>.05||g.guarda||g.carga||ataque){
  g.pes=null;return
 }
 const par=g.pes??={esq:{},dir:{},centro:0};
 const corrida=rampa(.67,1,g.vel),ritmo=rampa(0,.67,g.vel),botas=protecaoVestida(41);
 passoNoSolo(par.esq,-1,passo/PI,ritmo,corrida,botas);
 passoNoSolo(par.dir,1,passo/PI,ritmo,corrida,botas);
 const a=par.esq,b=par.dir;
 // A cintura recebe a variação comum. O restante fica sob a túnica
 // para a mudança de apoio não deslocar a câmera, a mira ou a colisão.
 const peso=a.peso+b.peso;
 const apoio=peso>.01?(a.chao*a.peso+b.chao*b.peso)/peso:(a.chao+b.chao)*.5;
 par.centro=mix(par.centro,limita(apoio-s.y-.78,-.12,.15),1-Math.exp(-dt*19));
 par.fase=passo;par.t=s.tempo
}
const entre=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const distancia=(a,b)=>hypot(...a.map((v,i)=>v-b[i]));
const esticar=(a,b,d)=>entre(a,b,d/max(.001,distancia(a,b)));
function bracoComAlvo(destino,corpo,pele,level,lado=-1){
 const ombro=[lado*.418,.276,0];
 const mao=esticar(ombro,destino,limita(distancia(ombro,destino),.17,.71));
 // A palma guia a orientação de uma única manga rígida. A folga fica sob a ombreira.
 function peca(a,b,fn){
  const [x,y,z]=b.map((v,i)=>v-a[i]);
  local(...a,atan2(hypot(x,z),y),atan2(x,z),0,()=>fn(hypot(x,y,z)))
 }
 peca(ombro,mao,d=>{
  const fim=max(.66,d+.107);
  cubo(0,fim/2-.02,0,.278,fim+.04,.278,corpo,8);
  cubo(0,.018,0,.306,.188,.316,level?aco:0x44526e,9);
  cubo(0,fim-.21,0,.283,.104,.283,couro,5);
  cubo(0,fim-.156,0,.288,.035,.288,ouro,9);
  cubo(0,fim-.066,0,.281,.136,.281,pele)
 });
 return {mao,peca}
}
// A mão esquerda sustenta o arco e a outra puxa a corda até o rosto.
// O cotovelo recua depois da soltura enquanto a mão da frente absorve a vibração.
function maosArco(m,corpo,pele,level,t,bal,dash,salto,troca){
 const {erguer,soltar,corda,f}=m;
 const frente=entre([.49,-.255+.07*bal+.13*salto,.31-.38*dash-.09*troca],apoioArco,erguer);
 frente[2]-=.059*soltar;
 const ang=giroArqueiro*erguer,alcance=f>.48?puxadaMax:corda;
 const ombro=[-.418,.276,0],puxada=[frente[0]-alcance*sin(ang),frente[1]+.084,frente[2]-alcance*cos(ang)];
 // Aproximar a empunhadura do peito até as duas mãos alcançarem.
 // Depois de soltar, o cotovelo termina o gesto sem seguir o retorno da corda.
 const segue=rampa(0,.17,f)-rampa(.48,.57,f);
 const excesso=max(0,distancia(ombro,puxada)-.70)*segue;
 if(excesso){
  const ajuste=esticar(puxada,ombro,excesso);
  for(let i=0;i<3;i++){frente[i]+=ajuste[i]-puxada[i];puxada[i]=ajuste[i]}
 }
 const {mao}=bracoComAlvo(frente,corpo,pele,level,1);
 const repouso=[-.47-.12*soltar,-.32+.57*erguer+.04*bal,.14-.22*dash+.21*erguer-.34*soltar];
 bracoComAlvo(entre(repouso,puxada,segue),corpo,pele,level);
 const descanso=1-rampa(0,.17,f)+rampa(.65,1,f);
 local(...mao,-.35*descanso,ang,.49*descanso,()=>ferramenta('arco',t,0,m))
}
// Pivôs no espaço do tórax. O cabo começa na palma mesmo durante o recuo.
function maosBancada(o,corpo,pele,level){
 const m=movimentoBancada(o),e=matriz.elements;
 function relativo([x,y,z]){
  return [0,4,8].map(i=>e[i]*(x-e[12])+e[i+1]*(y-e[13])+e[i+2]*(z-e[14]))
 }
 const solta=m.panela?rampa(0,.12,o.f)-rampa(.94,1,o.f):m.apoio;
 const alvo=entre([-.44,-.28,.24],relativo(m.cabo),solta);
 const {mao,peca}=bracoComAlvo(alvo,corpo,pele,level);
 bracoComAlvo(entre([.45,-.31,.19],relativo(m.segunda),m.apoio),corpo,pele,level,1);
 if(o.f<.046||o.f>(m.panela?.974:.864))return;
 const ponta=relativo(m.ponta);
 if(m.panela){
  const provar=rampa(.755,.89,o.f)-rampa(.94,1,o.f);
  const boca=[0,.565,.391];
  for(let i=0;i<3;i++)ponta[i]=mix(ponta[i],boca[i],provar)
 }
 if(m.corte){
  // Corpo e dentes do serrote avançam juntos, atravessando o veio.
  ponta[1]+=.32*(1-m.apoio);
  const direcao=esticar(mao,ponta,.97);
  peca(mao,direcao,d=>{
   cubo(0,.03,0,.125,.22,.15,0x963e25,5);
   cubo(0,.13,0,.145,.05,.215,ouro,9);
   cubo(0,.55,0,.046,.81,.172,aco,9);
   cubo(0,.54,-.083,.056,.83,.034,0xe4f6ff,9);
   for(let j=0;j<12;j++)cubo(0,.19+j*.063,.096,.034,.044,.05,ferro,9,.68)
  })
 }else if(m.panela){
  peca(mao,ponta,d=>{
   cubo(0,d*.5-.044,0,.059,d+.11,.058,0xb6642d,5);
   cubo(0,d,0,.137,.136,.071,couro,5);
   if(m.soltar>.15)cubo(0,d,.044,.11,.082,.034,0xff9630)
  })
 }else{
  const levantar=(1-m.curso)*.5;
  ponta[1]+=.38*levantar;
  peca(mao,ponta,d=>{
   cubo(0,d*.5-.06,0,.077,d+.12,.078,couro,5);
   cubo(0,d,0,.17,.14,.24,ferro,9);
   cubo(0,d,.112,.179,.147,.046,ouro,9)
  })
 }
}
// Três fragmentos breves no espaço do rosto. Nenhuma entidade de chão.
function migalhas(a,pose){
 const t=a.t-primeiraMordida;
 if(pose.sorver||t<0||t>.32)return;
 const n=round(3*s.ajustes.particulas);
 for(let i=0;i<n;i++){
  const d=.052*(1-rampa(.14,.32,t));
  cubo((i-1)*(.06+.51*t),(.46+.32*i)*t-4.3*t*t,.16*t,d,d*.74,d*.91,
   i===1?0xffd789:coresItem[pose.k],8,t*14,i+t*8)
 }
}
function tomarAgua(f,corpo,pele,level){
 const levantar=rampa(0,.36,f)-rampa(.69,.98,f);
 const inclinar=rampa(.23,.48,f)-rampa(.65,.82,f);
 const {mao}=bracoComAlvo(entre([-.45,-.27,.29],[-.14,.59,.61],levantar),corpo,pele,level);
 local(...mao,-1.74*inclinar,0,-.49*levantar,()=>{
  cubo(0,0,0,.186,.318,.186,0x299bcf,12);
  cubo(0,-.061,0,.198,.069,.198,0x95f4ff,9);
  cubo(0,.168,0,.14,.061,.14,0x74dbff,12);
  cubo(0,.222,0,.085,.076,.085,0x236ca4,9);
  cubo(0,.267,0,.114,.036,.114,0xa9eaff,12)
 })
}
// Alvo no espaço do tórax. A matriz da pilha local é ortonormal para o herói.
function bracoDaForja(o,corpo,pele,level){
 const m=matriz.elements,f=o.f,p=pecaForja(o.k,f);
 const ombro=[-.418,.276,0],martelo=f>=.39&&f<.7,lima=f>=.806;
 const batida=pulsoMartelo(f);
 const dx=mesa.x+p.x+(lima?p.largura*.32+.247:0)-m[12];
 const dy=cel(mesa.x,mesa.z).y+p.h+p.esp*.5+(martelo?.116:lima?.039:0)-m[13];
 const dz=mesa.z+p.z+(lima?p.atrito-.055:0)-m[14];
 const alvo=[0,4,8].map(i=>m[i]*dx+m[i+1]*dy+m[i+2]*dz);
 const segurar=esticar(alvo,ombro,martelo?.46:lima?.02:.48);
 const erguer=1-batida;
 const destino=martelo?entre(segurar,[-.48,.75,.44],erguer):segurar;
 const {mao,peca}=bracoComAlvo(destino,corpo,pele,level);
 if(martelo){
  const topo=entre(alvo,[-.53,1.21,.34],erguer);
  peca(mao,topo,d=>{
   cubo(0,d*.5-.1,0,.095,d+.2,.095,couro,5);
   cubo(0,d,0,.25,.233,.394,ferro,9);
   cubo(0,d,.18,.26,.24,.056,ouro,9)
  })
 }else if(!lima){
  peca(mao,alvo,d=>{
   for(const k of [-1,1])cubo(.055*k,d*.5,0,.048,d+.053,.063,aco,9,0,0,.035*k);
   cubo(0,d*.62,0,.163,.069,.079,ouro,9)
  })
 }
}
function pessoa(id,x,y,z,rumo,t,passo=0,vel=0,golpe=0,item='',tam=1,rolar=0,level=0,nado=false,ataque=null,g=null){
 const elmo=g&&protecaoVestida(39),peito=g&&protecaoVestida(36);
 const calcas=g&&protecaoVestida(40),botas=g&&protecaoVestida(41);
 const b=cubo,rat=id===1,pai=id===3,corpo=tintas[id],pele=rat?0xa8a0ae:id===2?0xe6ab69:id===5?0x9e5436:0xc37a50;
 const cabelo=pai?0x48342b:id===2?0xb85e2f:id===6?0xc7793b:id===7?0x482133:0x35222b;
 const corrida=rampa(.67,1,vel),agua=g?g.nado:nado?1:0;
 const banho=g?.umida||0,saindo=g?.saida||0;
 const piscarAgua=rampa(.12,.29,g?.mergulho||0);
 const retomada=sin(PI*saindo/.42)*(ataque||rolar?0:1);
 const bracada=g?.bracada??t*5,remar=rampa(.06,.77,vel);
 const pressa=id===1?1.18:id===2?.9:1,cansaco=g?.ofegante||0;
 const fase=passo/PI,ritmo=rampa(0,.67,vel);
 const bal=-cos(passo+.26*corrida)*vel,folego=sin(t*(3+cansaco*2)*pressa+id);
 const resp=folego*(.014+.014*cansaco);
 const apoio=1-.38*corrida,alcance=PI/mix(3.73,2.97,corrida);
 const voo=corrida>0?rampa(apoio,1,fase%1):0;
 // A altura no contato respeita o alcance da perna mesmo entre ritmos.
 const contato=.511+sqrt(.689**2-(apoio*.5*alcance)**2);
 const flexao=sin(PI*min(1,(fase%1)/apoio))**2;
 const quadril=contato+mix(.131,-.083,corrida)*flexao+.122*corrida*sin(PI*voo);
 const dor=g?sin(g.ferido*PI/.61):0,guarda=g?.guarda||0,carga=min(1,(g?.carga||0)/.92);
 const virar=g?.virar||0,inspecao=g?sin(PI*g.olhar/1.75):0;
 const acao=g?.acao,arco=acao?sin(PI*acao.t/acao.duracao):0;
 const emMao=g?rampa(0,1,g.espada):1,of=g?.oficio,etapa=of?faseForja(of.f):-1;
 const lanche=acao?.refeicao&&!ataque&&!of&&!rolar?poseRefeicao(acao):null;
 const alimenta=!lanche&&acao?.tipo==='comer'?arco:0,entrega=acao?.tipo==='receber'?arco:0;
 const oferta=acao?.tipo==='oferta'&&!ataque&&!rolar?arco:0;
 const pesca=acao?.tipo==='pescar'?arco:0;
 const beber=!lanche&&acao?.tipo==='beber'&&!ataque&&!of&&!rolar?arco:0;
 const abrir=acao?.tipo==='bau'&&!ataque?arco:0;
 const madeira=ataque?.recurso?.obj==='arvore';
 const tarefa=of&&!of.metal?movimentoBancada(of):null;
 const trabalho=tarefa?tarefa.apoio*(.29+.088*tarefa.curso):of?.metal?(etapa===1?.25:etapa===7?.44:etapa===9?0:.16):0;
 // Separar preparação, impacto e recuperação permite acertar o contato sem travar a passada.
 const f=ataque?.f||0,tipo=ataque?.tipo;
 const curva=(a,b)=>{const p=limita((f-a)/(b-a),0,1);return p*p*(3-2*p)};
 const empunhar=ataque?.carga||0;
 const tiro=item==='arco'?gestoArco(ataque?.item==='arco'?f:0):null;
 const miraArco=tiro?.erguer||0;
 const prepara=tiro?tiro.puxar:carga+empunhar*(1-curva(0,.32))+curva(0,.31)-curva(.31,.5);
 const estende=tiro?0:curva(.31,.48)-curva(.58,1);
 const recuo=curva(.48,.53)-curva(.53,.69);
 const lateral=tipo===0||madeira;
 const diagonal=ataque?.diagonal?1:0,variar=ataque?.variacao?1:-1;
 const sopro=acao?.tipo==='espirro'?acao.t/acao.duracao:0;
 const inspirar=rampa(0,.36,sopro)-rampa(.36,.48,sopro);
 const espirro=rampa(.36,.5,sopro)-rampa(.54,1,sopro);
 const sono=acao?.tipo==='sono'?arco:0;
 const peso=ataque?.recurso?.obj==='ferro'||ataque?.carga?1.24:1;
 const torcer=ataque?.mao?variar*(.43*prepara-.61*estende+.19*recuo):tiro?-giroArqueiro*miraArco:tarefa?tarefa.giro*.166*tarefa.apoio:lateral?prepara*(.95+variar*.12)-estende*.78:tipo===1?prepara*.56-estende*.38:prepara*variar*.13;
 const inclinar=tiro?-.075*tiro.soltar:(tipo===2&&!madeira||carga?-.31*prepara+.55*estende:estende*.25-prepara*.11)-recuo*.16*peso+trabalho-dor*.31+espirro*.59-inspirar*.27+sono*.36;
 const avancar=.09*oferta+estende*(tipo===1?.4:.16)-dor*.11;
 const encolher=rampa(0,.22,rolar)*(1-rampa(.73,1,rolar));
 const dash=g?.impulso||0,salto=g?.ar||0,pouso=g?.apoio||0,banco=g?.curva||0;
 const preparar=(g?.arranque||0)/.127,cair=g?.queda||0;
 const subida=g?.trepa||0,agarra=rampa(0,.19,subida)-rampa(.66,.94,subida);
 const puxa=rampa(.23,.61,subida)-rampa(.65,.97,subida),erro=sin(PI*(g?.frustrado||0)/.41);
 const firmeza=max(guarda,carga,estende,.8*miraArco);
 const marcha=ritmo*(1-.68*firmeza)*(1-encolher)*(1-salto)*(1-dash);
 const pes=g===gestos&&g.pes?.t===s.tempo&&g.pes.fase===passo&&!ataque?g.pes:null;
 const altura=pes?1.184+pes.centro+.057*marcha*flexao+.118*corrida*sin(PI*voo):mix(1.205,quadril,marcha)-.17*preparar-estende*.115-guarda*.085-.132*carga-.072*espirro-.235*pouso-.105*dash;
 const transferir=sin(passo+.47*corrida)*marcha*(1-agua);
 const tronco=(lanche?(lanche.sorver?-.075:.11)*lanche.erguer:0)+.24*retomada+.44*(g?.agachar||0)+.37*oferta+.12*(g?.frente||0)+.36*preparar-.14*cair+.51*puxa+.14*agarra-.21*erro+.42*dash+.13*(g?.subida||0)+.15*(g?.acel||0)+.27*pouso+.34*encolher+vel*(.131+.115*corrida)+.08*cansaco+.025*folego*cansaco+.52*abrir-.1*beber;
 local(x+sin(rumo)*avancar,y+tam*(mix(altura,1.22,agua)+-.103*encolher),z+cos(rumo)*avancar,rolar*PI*2+agua*(.31+vel*.87),rumo,0,()=>{
  for(const d of [-1,1]){
   const pe=pes&&(d<0?pes.esq:pes.dir);
   const perna=pe?pe.ang:pernaEmApoio(fase,marcha,corrida,altura,d,.122*firmeza,avancar*.56,apoio,alcance);
   const angulo=mix(perna-.32*pouso+(.67*d-.16)*salto+(.87*d-.22)*dash,-1.31+d*.22,encolher);
   const eixoPe=pe?limita(pe.y-y-altura,-.635,-.082):-.406;
   // Prolongar apenas o tecido escondido sob o cinto ao descer um degrau.
   const encaixe=pe?max(0,-.374-eixoPe)/cos(perna):0;
   local((.14+.046*firmeza)*d,eixoPe,0,pe?perna:mix(angulo+salto*(corrida*.38*d-.24*cair)+puxa*(d>0?-1.23:.47)+.23*agarra,sin(bracada*2+.63)*d*(.13+.26*remar),agua),0,0,()=>{
    b(0,-.407+encaixe*.5,0,.272,.814+encaixe,.275,0x253649,8);
    b(.133*d,-.193,0,.019,.37,.053,corpo,8);
    b(0,-.657,0,.28,.28,.284,couro,5);
    b(0,-.524,0,.285,.07,.293,level?aco:0xab6038,6);
    b(.074*d,-.567,.145,.075,.065,.03,ouro,9);
    b(0,-.785,.012,.282,.061,.31,escuro);
    if(calcas||botas)grevas(calcas,botas,d)
   })
  }
  local(.052*transferir*(1-miraArco),-.022+resp,0,(tronco*(1-miraArco)+golpe*.25+inclinar+guarda*.09+inspecao*.1)*(1-agua),
   -golpe*.25+torcer+(-.145*bal+virar*.25)*(1-miraArco),(-.26*banco-transferir*.065-prepara*.07-virar*.16-dor*.19)*(1-miraArco)+agua*.18*remar*sin(bracada-.43),()=>{
   if((id<3||id>7)&&(!g||s.slots?.[37])){
    function pano(j){
     const ondula=.74*sin(t*4.6-.65*j)+.36*vel*sin(passo*2-.72*j);
     const p=g?.capa?.[j],anterior=g?.capa?.[j-1];
     local(p?0:.009*ondula,-(j?.145:0),0,p?p.a-(anterior?.a||0):j?.052*ondula+.035:.26+vel*.82+.095*ondula+.21*estende,p?0:virar*(j?.035:.41)+.025*sin(j+t*3),p?p.l-(anterior?.l||0):.029*ondula,()=>{
      // A parte inferior do pano mantém água por mais tempo.
      const k=1-banho*(.09+j*.027);
      const tecido=k===1?corpo:(round((corpo>>16)*k)<<16)|(round((corpo>>8&255)*k)<<8)|round((corpo&255)*k);
      b(0,-.07,0,.6+j*.025,.158,.044,tecido,8);
      for(const d of [-1,1])b((.268+j*.012)*d,-.07,-.025,.034,.162,.02,ouro);
      if(j===(p?6:5))b(0,-.13,-.028,.726,.046,.014,ouro);
      if(j===2||j===3)b(0,-.07,-.031,.12,.13,.01,0xffda79,0,0,0,.78);
      if(j<(p?6:5))pano(j+1)
     })
    }
    local(0,.33,-.202,0,0,0,()=>pano(0))
   }
   b(0,0,0,.554,.83,.277,corpo,8);
   b(0,-.36,0,.568,.12,.353,0x362540,8);
   b(0,.332,0,.589,.127,.36,corpo,8);
   if(g&&(!sobrevivencia()||s.slots.some(o=>classe(o?.k)==='espada'))){
    local(-.305,-.247,-.146,-.68,0,-.27,()=>{
     b(0,-.388,0,.165,.87,.136,couro,5);
     for(const y of [0,-.71])b(0,y,0,.176,.078,.15,ouro,9);
     if(emMao<.22)b(0,.12,0,.079,.246,.081,ouro,9)
    })
   }
   if(peito)couraca(peito);
   else if(!g||s.slots[36]?.k==='colete'){
    b(0,.047,.162,.43,.38,.13,level?0x538698:0x34495c,9);
    for(let i=0;i<3;i++)b(0,.12-i*.11,.228,.43-i*.03,.076,.03,level?aco:0x536673,9)
   }
   b(0,-.231,0,.589,.123,.445,couro,5);b(0,-.23,.242,.152,.112,.035,ouro,9);b(.229,-.222,.215,.17,.19,.13,0xaa6231,8);
   b(0,.227,0,.63,.126,.452,corpo,8);b(0,.207,.252,.125,.125,.062,ouro,9,0,0,.785);
   if(tiro&&!rolar)maosArco(tiro,corpo,pele,level,t,bal,dash,salto,sin(PI*(g?.troca||0)/.18));
   else for(const d of [-1,1]){
    const mao=d===-1,segura=mao&&item&&!tiro;
    if(tarefa){
     if(mao)maosBancada(of,corpo,pele,level);
     continue
    }
    if(mao&&beber){
     tomarAgua(acao.t/acao.duracao,corpo,pele,level);continue
    }
    if(mao&&of?.metal&&etapa<9&&typeof matriz!=='undefined'){
     bracoDaForja(of,corpo,pele,level);continue
    }
    const armaLonga=ataque?.recurso||ataque?.carga||carga;
    const ergue=(tipo===2&&!madeira||carga)?1.86*prepara+.11*estende:tipo===1?.13*prepara+.99*estende:.68*prepara+.65*estende;
    const giro=lateral?-prepara*.7+estende*.88:tipo===1?.35*estende:0;
    const duas=armaLonga?limita(prepara+estende,0,1):0;
    const baixar=of?.metal&&etapa===7?.2:0;
    const aceno=abrir*1.84+entrega*.96+pesca*(1.4+cos(t*7)*.51);
    const livre=-bal*d*(rat?1.06:id===2?.8:.96)+.23*corrida-estende*.42-dor*.52-aceno-.61*espirro-.3*inspirar;
    const sacar=item==='espada'&&!ataque&&!golpe&&!of?(1-emMao):0;
    const martelo=of?.metal&&etapa>=4&&etapa<=6;
    const batida=martelo?-1.84+golpe*1.52:golpe*(-1.43);
    const porte=ataque||golpe?0:({picareta:.29,machado:.19,martelo:.26,tocha:-.24,balde:.39,agua:.39})[item]||0;
    const segurar=porte-.53-ergue+batida-.18*bal-.42*inspecao-.37*guarda+.61*sacar-.41*alimenta+baixar
     -.45*diagonal*prepara-.28*recuo+.15*variar*prepara-.52*pesca;
    const soltar=segura?(lanche&&!s.item?rampa(.71,1.04,acao.t):rampa(.51,1,sacar)*(1-max(guarda,carga))):1;
    const puxada=d*sin(bracada);
    const nadar=mix(-.67+.27*puxada,-1.23-1.51*d*cos(bracada),remar);
    const balanco=mix(mix(livre,segurar-.16,duas),nadar,agua);
    const guardaAlta=!mao&&g&&s.slots[38]?.k==='escudo'?guarda:0;
    const relaxar=mix(segurar,balanco,soltar)+.49*sin(PI*(g?.troca||0)/.18)*(mao?1:0);
    const soco=d===variar?-.36+.58*prepara-1.21*estende+.36*recuo:-.5-.24*prepara+.48*estende;
    const alavanca=ataque?.recurso?({pa:.39*estende-.28*recuo,enxada:.54*estende,martelo:-.56*prepara,espada:-.41*estende,tesoura:-.7*estende})[classe(item)]||0:0;
    const braco=oferta?mix(relaxar,mao?-1.6:.31,oferta):ataque?.mao?soco+(madeira?0:.41*estende):alavanca-2*agarra+.94*puxa-.77*erro+mix((relaxar-.73*guardaAlta)*(1-dash)+dash*(.55-.48*d)+salto*.57*d,-.96,encolher);
    const impulsoMao=-.18-inspecao*.41-alimenta*.92-guarda*.35+estende*.27;
    const abrirOmbro=mix(mix(impulsoMao,-.08-.18*corrida-.21*duas-.29*espirro,soltar),-.63,encolher);
    const lado=(mao?.29:0)*oferta+d*(.076+.31*retomada+.55*cair+.32*salto+agua*(.46+.26*puxada)+dor*.35)+(mao?(.38*duas-.09):(-.71*duas-.31*guarda));
    const apoioBoca=mao&&lanche?lanche.aproximar:0;
    // A borda baixa da tigela e a barra de chocolate pedem mais
    // elevação do ombro. O pulso continua preso à mesma manga rígida.
    const alturaBoca=lanche?.tigela?1.86:lanche?.liquido?1.77:item==='chocolate'?1.81:item==='peixe'?1.75:1.67;
    const elevar=mix(braco+(ataque?.mao?0:abrirOmbro),-alturaBoca,apoioBoca);
    const fechar=mix(ataque?.mao?d*(.14-.46*estende):lado,.67,apoioBoca);
    local(d*.418,.276,0,elevar,ataque?.mao?-torcer:mao?giro+guarda*.66+inspecao*.53:-duas*.36,fechar,()=>{
     b(0,-.275,0,.277,.824,.277,corpo,8);
     b(0,.049,0,.295,.184,.327,level?aco:0x44526e,9);
     b(0,-.037,0,.288,.046,.323,ouro,9);
     if(peito){
      const m=ligasDaSerra[peito.material];
      b(.016*d,-.026,0,.302,.246,.365,m.cor,9);
      b(.016*d,-.127,0,.31,.064,.37,m.sombra,9)
     }
     local(0,-.325,0,0,0,0,()=>{
      b(0,-.126,0,.28,.292,.28,couro,5);b(0,-.106,0,.284,.045,.284,ouro,9);
      b(0,-.325,0,.28,.175,.28,pele);
      if(!mao&&g&&s.slots[38]&&!subida&&!duas&&encolher<.5&&item!=='arco'){
       local(.115,-.31,.115,-braco-abrirOmbro,1.27-guarda,0,()=>{
        b(0,0,0,.53,.67,.102,ferro,9);b(0,0,.055,.436,.56,.042,corpo,8);
        b(0,0,.089,.228,.228,.046,ouro,9,0,0,.785)
       })
      }
      if(segura&&encolher<.55){
       if(lanche){
        // Desfazer a rotação da manga na palma. A borda do prato
        // permanece nivelada até o instante em que o herói sorve.
        const {erguer,tamanho,liquido,tigela}=lanche;
        const inclinar=liquido?-1.17:tigela?-.29:-.14;
        const fino=['cana','milho','trigo'].includes(item);
        const apoio=liquido?.055:tigela?-.021:fino?-.148:item==='torta'||item==='bolo'?-.064:-.10;
        if(tamanho>0)local(0,-.327,.062*(1-erguer),0,0,-fechar,()=>{
         local(0,0,0,-elevar,0,0,()=>{
          local(-.008*erguer,.018*erguer,apoio*erguer,inclinar*erguer,0,0,
           ()=>ferramenta(item,t,0),tamanho*(1-.13*erguer))
         })
        });
        return
       }
       const firme=item==='balde'||item==='agua'||item==='tocha';
       const pulso=pesca?.38+1.41*pesca-braco-abrirOmbro:-braco-abrirOmbro-(firme?tronco:0)+(martelo?(-.82+2.76*golpe):golpe*.91)+estende*(tipo===2?1.61:1.28)+prepara*.39-.42*diagonal*prepara+.33*diagonal*estende;
       const giroMao=guarda*.98+inspecao*.67+(lateral?-prepara*.65+estende*.49:0);
       local(0,-.327,.062,pulso,0,giroMao,()=>ferramenta(item,t,golpe),sacar?max(.08,1-sacar):1)
      }
     })
    })
   }
   if(lanche&&!emPrimeira())local(-.035,.438,.425,0,0,0,()=>migalhas(acao,lanche));
   // O olhar precede a curva. Em repouso, cada morador desvia os olhos
   // em um instante diferente e só depois acompanha com a cabeça.
   const curioso=(1-max(ritmo,guarda,carga,arco,dor))*(of||ataque?0:1);
   const espiar=u=>sin(u)*rampa(.46,.93,abs(sin(u)));
   const relance=t*.93*pressa+id*1.86+x*.03;
   const olhar=limita(virar*1.32+curioso*espiar(relance)-inspecao*.76,-1,1);
   const pisca=(t*pressa+.29*id)%(3.67+.074*id);
   const provar=tarefa?.panela?rampa(.86,.91,of.f)-rampa(.94,1,of.f):0;
   const fecharOlhos=max(lanche?rampa(.34,.42,acao.t)-rampa(.48,.61,acao.t):0,piscarAgua,provar,rampa(.86,.99,beber),rampa(0,.052,pisca)-rampa(.067,.159,pisca),rampa(.26,.56,dor),rampa(.1,.32,sono),espirro);
   const esforco=limita(.48*retomada+.93*agarra+.7*erro+(tarefa?.apoio||0)*.48+prepara*.6+guarda*.66+corrida*.46+golpe*.38,0,1);
   const alegria=rampa(0,.65,g?.humor||0);
   const abertura=(1-fecharOlhos)*(1-.26*esforco-.15*cansaco);
   const saborear=lanche?lanche.erguer*(lanche.sorver?-.103:.21)+.055*lanche.mastigar:0;
   local(0,.701,.022,saborear+(g?.provaY||0)*.46-.082+.21*(g?.frente||0)-.18*agarra+.31*puxa+.25*cair+sin(t*2.4)*.025-inclinar*.51-agua*(.27+.73*vel)+inspecao*.32+dor*.18
    -.7*tronco*(1-agua)-.23*beber-.076*provar+.19*abrir+.35*espirro-.16*inspirar+.42*encolher,
    (lanche?-.19*lanche.erguer:0)+(g?.provaX||0)*.59+bal*.086-torcer*(tiro?.97:.73)+.19*curioso*espiar(relance-.18)+virar*.47,-.11*inspecao+.052*transferir+.09*virar,()=>{
    b(0,0,0,.664,.664,.664,pele);
    b(0,.083,-.186,.714,.58,.37,cabelo,5);
    b(0,.249,0,.73,.238,.7,cabelo,5);
    for(const d of [-1,1]){
     b(.329*d,.047,-.045,.103,.423,.39,cabelo,5);b(.35*d,-.04,.081,.093,.15,.139,pele);
     const sobrancelha=.096+dor*.067-.025*esforco+.037*inspirar+.026*max(0,d*olhar)+alegria*.022;
     b(.136*d,sobrancelha,.324,.159,.046,.049,cabelo,0,0,0,d*(.1+.42*esforco-.46*dor-.24*alegria));
     const pupila=.141*d+.024*olhar;
     const mirar=abertura*(1-(d===1?.87:.14)*miraArco);
     b(.146*d,-.007,.32,.132,.016+.114*mirar,.047,0xfff2d5);
     b(pupila,-.008,.351,.079,.024+.109*mirar,.02,0x2d1921);
     if(mirar>.21)b(pupila-.014*d,-.008+.037*mirar,.366,.03,.039*abertura,.014,0xfffbdb);
     if(rat){b(.34*d,.28,0,.31,.349,.15,0x89859a);b(.34*d,.28,.083,.207,.233,.04,0xff958f)}
     if(id===7)b(.338*d,-.185,-.1,.13,.58,.32,cabelo,5);
     if(id===0||pai)b(.107*d,-.161,.338,.194,.067,.087,cabelo,0,0,0,-d*.13)
    }
    b(0,-.089,.344,id===2?.234:.105,.097,id===2?.232:.118,rat?escuro:0xb36b48);
    const abrirBoca=(lanche?.morder||0)*.072+(lanche?.mastigar||0)*.036+.06*beber+.055*dor+.037*esforco+.064*inspirar+.044*cansaco*(.5+.5*folego)+.048*alimenta*abs(sin(t*11));
    b(0,-.218,.321,.112+.085*alegria,.026+abrirBoca,.035,0x732d28);
    if(cansaco>.58||carga>.81)b(.296,.019-.18*((t*2)%1),.33,.062,.101,.052,0x7cdafa,12);
    if(elmo)capaceteDeMetal(elmo);
    else if(id===0||pai){
     local(0,.287+.021*ritmo*sin(passo*2-.75),-.025,-.146+.06*bal+.16*espirro,.04,-.058+virar*.06+.052*transferir,()=>{
      const palha=pai?0xbd884a:0xffc762;
      b(0,-.043,0,1.09,.091,.97,0xb36a2b,13);b(0,.01,0,1.16,.066,1.02,palha,13);
      b(0,.157,0,.79,.293,.745,palha,13);b(0,.324,0,.65,.076,.625,0xffda87,13);
      b(0,.097,0,.81,.107,.762,corpo,8);
      b(-.28,.107,.39,.129,.117,.04,ouro,9);b(-.28,.107,.421,.07,.07,.02,0x147f8b);
      for(let i=0;i<6;i++)b(.39+.025*i,.13+.045*i,.16,.13,.082,.03,i<3?0x11767d:0x3ddcbe,7,0,0,-.3)
     })
    }else if(id===2||id===10){
     for(let i=0;i<5;i++)b(0,.29+i*.174,-i*.09,.85-i*.15,.2,.82-i*.143,corpo,8,0,0,i*.05);
     b(0,.34,0,.88,.078,.86,ouro)
    }else if(id===6||id===8){
     for(let i=-2;i<3;i++)b(.13*i,.32,.15,.163,.51-abs(i)*.12,.32,cabelo,5,-.36,0,-.12*i)
    }else if(id===4||id===11){
     b(0,.293,0,.78,.25,.76,id===4?0x8bca4a:ferro,8);
     for(const d of [-1,1])b(.235*d,.432,.24,.14,.15,.12,id===4?0xffefae:ouro)
    }
   },.833)
  })
 },tam)
}
function barquinho(x,y,z,ang,t){
 local(x,y,z,sin(2*t)*.034,ang,.035*sin(3*t),()=>{
  cubo(0,0,0,1.44,.42,2.54,couro,6);cubo(0,.2,0,1.55,.11,2.65,0xdd9350,6);
  for(const d of [-1,1]){
   cubo(d*.735,.34,0,.13,.24,2.7,0x166479,6);cubo(d*.746,.49,0,.15,.067,2.71,ouro);
   cubo(d*.4,.31,1.46,.9,.32,.32,couro,6,0,d*.38);
  }
  cubo(0,1.17,-.82,.11,2.47,.11,couro,5);
  for(let j=0;j<7;j++)cubo(-.6+j*.2,1.69,-.85+.19*cos(j*.45)+.06*sin(t*3+j*.5),.21,1.08,.067,j%3?0xffebba:0xc5432c,8);
  cubo(.284,2.48,-.8,.6,.27,.035,0xf43f35,8,0,.24*sin(t*4));
 })
}
// Lombo, faixa e nadadeiras. A captura conserva as cores do peixe
// que estava na água, inclusive durante o giro na ponta da linha.
const escamas=[
 [0xf28a27,0xffefc6,0xd34f28],[0x318a9b,0xaff9e0,0xefab42],[0x9456a7,0xffda85,0xdf5e60]
];
function peixe3d(x,y,z,a,t,p){
 const [tom,faixa,barbatana]=escamas[p?.cor??0];
 const fase=(p?.fase||0)+(p?.batida??t*10),perto=p?.x==null||dist(p,s)<9,agito=(p?.susto||0);
 const curva=p?.curva||0,cauda=sin(fase)*(.46+.29*agito)-.42*curva,b=cubo;
 const rio=p?.cor===1,mancha=p?.cor===2;
 local(x,y,z,.06*cos(fase*.5),a,.09*sin(fase*.5)-.32*curva,()=>{
  b(0,0,.02,.205,.177,.417,tom,8);
  // O leque segue o movimento da base da cauda com pequeno atraso.
  local(0,.003,-.086,0,cauda*.43,0,()=>{
   b(0,0,-.067,.146,.125,.17,barbatana);
   local(0,0,-.126,0,.58*cauda-.19*cos(fase),0,()=>{
    b(0,0,-.07,.054,.154,.155,barbatana);
    if(perto)for(const lado of [-1,1])
     b(0,.077*lado,-.126,.049,.082,rio?.16:.121,faixa,8,lado*.41)
   })
  });
  b(0,.002,.065,.217,.184,.056,faixa);
  if(!perto)return;
  // Listras dorsais legíveis na vista elevada e barriga clara de perfil.
  b(0,.095,-.027,.045,mancha?.115:.071,.143,barbatana,8,.24);
  if(rio){
   b(0,.084,.014,.143,.027,.328,0x18728b);
   b(0,.103,.065,.161,.021,.044,faixa)
  }else if(mancha)b(0,.087,-.092,.137,.025,.071,0x54275b);
  else b(0,.001,-.095,.21,.181,.042,faixa);
  b(0,-.078,.039,.172,.048,.258,faixa);
  b(0,-.031,.23,.109,.042,.041,barbatana);
  for(const d of [-1,1]){
   b(.106*d,.032,.156,.024,.072,.069,0xfff8dc);
   b(.118*d,.038,.164,.016,.051,.044,escuro);
   b(.137*d,-.015,-.023,.08,.037,.14,barbatana,0,d*(.31+.26*agito),d*(.35+.32*cos(fase)));
   if(rio)b(.102*d,.012,-.031,.017,.043,.181,faixa)
  }
 },p?.tamanho??1)
}
function peixeNaAgua(p,t){
 if(!direto())return peixe3d(p.x,-.22+.16*sin(t*3+(p.fase??p.id)),p.z,p.ang,t);
 const a=cel(p.x,p.z);
 if(!a.agua||a.camadas||a.construcao)return;
 const fundo=a.leito??a.y;
 const onda=.045*sin(p.x*1.9+t*2)+.028*cos(p.z*3.2-p.x+t*2.4);
 const h=-.22+onda-.091+.061*sin(t*2.3+p.fase)-.29*(p.susto||0);
 peixe3d(p.x,max(fundo+.125,h),p.z,p.ang,t,p)
}

// O gato da oficina reconhece a aproximação e só volta a se assustar depois de descansar.
let gato=null;
function moverGato(dt){
 if(s.sub)return;
 const i=localAtual(),c=centro(i);
 if(!gato||gato.i!==i)gato={x:c.x-.2,z:c.z+2.12,ang:1.9,i,t:-1,passo:0,corre:0};
 const g=gato,d=dist(g,s);
 if(g.t<0&&d<2.85&&(esquiva>0||vel>.9)){
  g.t=0;balao(g,'!','#ffeb83',1.68);g.ang=atan2(g.x-s.x,g.z-s.z)
 }
 if(g.t>=0)g.t+=dt;
 const volta=g.t>3;
 if(volta)g.ang=atan2(c.x-.2-g.x,c.z+2.12-g.z);
 if(volta&&hypot(g.x-c.x+.2,g.z-c.z-2.12)<.2)g.t=-1;
 g.corre=g.t>.38&&g.t<1.29?1:g.t>3?.38:0;
 if(!g.corre&&d<3&&g.t<0)g.ang=atan2(s.x-g.x,s.z-g.z);
 if(g.corre){
  const v=dt*4.8*g.corre,x=g.x+sin(g.ang)*v,z=g.z+cos(g.ang)*v;g.passo+=v*8;
  if(!ocupado(x,g.z))g.x=x;if(!ocupado(g.x,z))g.z=z;
  if(g.t>7)gato=null
 }
}
function gatoDaOficina(t){
 if(!gato||s.sub||dist(s,gato)>12)return;
 const {x,z,t:f,passo:p,ang,corre:v}=gato;
 const salto=sin(limita((f-.14)/.48,0,1)*PI),agacha=f>=0&&f<.14?sin(f/.14*PI):0;
 const susto=f>=0&&f<1,preto=0x261d2a,meia=0xffe6c3,b=cubo;
 local(x,cel(x,z).y+.38+salto*.94-.16*agacha+.055*v*cos(p),z,-.24*salto,ang,0,()=>{
  b(0,0,0,.39,.35+.02*sin(t*4),.72,preto,8);
  b(0,.035,.27,.41,.34,.12,0xc84522,8);b(0,-.08,.41,.11,.12,.09,ouro,9);
  for(const d of [-1,1])for(const e of [-1,1]){
   local(d*.125,-.08,e*.239,e*(v*cos(p+d*.48)+salto*.76),0,0,()=>{
    b(0,-.09,0,.131,.25,.138,preto);b(0,-.23,.021,.14,.106,.177,meia)
   })
  }
  local(0,.24,.38,susto?-.26:sin(t*3)*.081,.14*sin(t*2),.09*sin(t),()=>{
   b(0,0,0,.49,.4,.4,preto,8);b(0,-.1,.2,.21,.135,.09,meia);b(0,-.062,.252,.085,.057,.034,0xd56568);
   for(const d of [-1,1]){
    const oreja=susto?.95:.18+.15*max(0,cos(t*5+d));
    b(.17*d,.22,0,.132,.22,.16,preto,0,0,0,-oreja*d);
    b(.17*d,.22,.082,.07,.123,.018,0xd5797d,0,0,0,-oreja*d);
    b(.129*d,.028,.21,.09,susto?.126:t%4<.16?.016:.078,.031,0xf0ff79,14);
    b(.132*d,.028,.23,.035,.077,.023,escuro)
   }
  });
  function cauda(j){
   local(0,j?.125:0,j?0:-.34,j?.15:-.97+salto*.65,0,.16*sin(t*3-j*.55),()=>{
    b(0,.062,0,.107,.148,.11,j===5?meia:preto);if(j<5)cauda(j+1)
   })
  }
  cauda(0)
 })
}

function pecaDeBolsa(k){
 const b=cubo,c=coresItem[k],claro=0xffe6a4;
 if(k==='chave'){
  b(0,.04,0,.075,.49,.08,c,9);b(.07,-.18,0,.195,.082,.08,c,9);
  for(const d of [-1,1]){b(.12*d,.29,0,.06,.25,.08,c,9);b(0,.29+d*.12,0,.25,.067,.083,c,9)}
  b(0,.29,0,.103,.103,.103,0x36ebdb,14,.37,0,.78)
 }else if(['lingote','aco','cobre','ferro'].includes(k)){
  b(0,.08,0,.49,.16,.25,c,9);b(0,.18,0,.37,.067,.19,c,9);
  b(-.1,.211,0,.064,.009,.18,claro)
 }else if(k==='cabo'||k==='fibra'||k==='pena'||k==='erva'){
  b(0,.12,0,.084,.65,.085,k==='erva'?0x43823f:c,5);
  for(const d of [-1,1]){
   if(k==='cabo')b(0,.12+.24*d,0,.097,.065,.098,couro,5);
   else b(.066*d,.17+d*.066,0,.113,.37,.08,c,8,0,0,-d*.52)
  }
 }else if(k==='leite'){
  b(0,.08,0,.274,.269,.274,c);
  b(0,.231,0,.216,.041,.216,0xd4e7e5);
  b(0,.273,0,.14,.08,.14,c);
  b(0,.326,0,.185,.04,.185,0x83bacf,9);
  b(0,.348,0,.119,.009,.119,0x46516c);
  b(0,.074,0,.278,.11,.278,0x3b81b1,8);
  for(const d of [-1,1])b(0,.08,d*.141,.09,.068,.012,0xffeba6,0,0,0,.78)
 }else if(k==='garrafa'||k==='elixir'){
  b(0,.09,0,.32,.29,.31,c,12);b(0,.29,0,.142,.13,.142,c,12);
  b(0,.38,0,.19,.063,.19,ouro,9);b(-.09,.15,.16,.05,.107,.032,0xffffff)
 }else if(k==='cacau'){
  b(0,.105,0,.22,.368,.22,0xb54d21,8);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   b(.117*sin(a),.11,.117*cos(a),.084,.312,.05,i%2?0xffbc36:0xea7820,8,0,a)
  }
  b(0,.303,0,.096,.064,.087,0x6a4524,5);
  b(-.078,.31,0,.17,.049,.1,0x70a340,8,0,0,-.33)
 }else if(k==='peixe'){
  peixe3d(0,.09,0,PI/2,0,{cor:1,fase:0,tamanho:.96})
 }else if(['carne','assado','bovina','suina','cordeiro','frango'].includes(k)){
  b(0,.14,0,.36,.26,.24,c,8);b(0,.27,0,.19,.082,.17,c,8);
  b(-.09,-.04,0,.083,.19,.093,claro,0,0,0,-.58);b(-.143,-.119,0,.15,.075,.107,claro)
 }else if(['escudo','colete','capa','bolsao'].includes(k)){
  b(0,.067,0,.55,.52,.13,c,8);b(0,-.22,0,.4,.09,.12,c,8);
  for(const d of [-1,1])b(d*.24,.067,.081,.04,.51,.05,ouro,9);
  if(k==='colete')for(const d of [-1,1])b(d*.24,.33,0,.21,.15,.22,aco,9);
  b(0,.06,.091,.22,.22,.065,ouro,9,0,0,.785)
 }else if(['fragmento','runa','eter','cristal','resina'].includes(k)){
  for(let j=-1;j<=1;j++)b(j*.13,.126,0,.143,j?.31:.54,.156,c,12,0,.62,-.46*j);
  b(0,.21,.107,.057,.16,.031,claro,14)
 }else{
  b(0,.11,0,.32,.3,.23,c,8);b(0,.11,0,.227,.393,.21,c,8);
  b(-.083,.165,.123,.053,.13,.026,claro)
 }
}
