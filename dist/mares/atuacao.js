'use strict';
// O relógio de simulação rege eventos de contato, mesmo quando a renderização perde um quadro.
const rampa=(a,b,x)=>{const p=limita((x-a)/(b-a),0,1);return p*p*(3-2*p)};
const curvaAng=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
const gestos={};
function resetarGestos(){
 Object.assign(gestos,{rumo:s.ang,vel:0,virar:0,nado:0,bracada:0,esteira:0,ondas:[],capim:[{},{}],pulsoPasso:0,pes:null,copa:null,folhas:[],escuta:new WeakMap(),cascos:new WeakMap(),rastros:[],proximoCasco:0,proximoPeixe:0,marca:null,ferido:0,guarda:0,defesa:0,rebater:0,carga:0,
  fase:0,bau:null,pontaVara:null,oficio:null,humor:0,olhar:0,passada:0,espada:0,emPunho:0,ofegante:0,abalo:0,
  poeira:0,espirrar:0,sons:[],pegadas:[],minerar:0,flash:0,frio:0,submerso:!!molhado()&&!s.barco,umida:0,banho:0,ultimoBanho:null,olhos:null,saida:0,mergulho:0,acao:null})
}
function gesto(tipo,duracao,alvo=null){
 gestos.acao={tipo,duracao,t:0,alvo}
}
function sacada(){if(sobrevivencia()){if(ferramentaAtual()?.uso==='espada')gestos.emPunho=Infinity;return}gestos.emPunho=Infinity;empunhar('espada')}
function guardar(){
 if(mov.borda||sobrevivencia()&&ferramentaAtual()?.uso!=="espada")return;
 if(ataque||forja>0||molhado())return;
 if(gestos.emPunho>0)gestos.emPunho=0;else sacada()
}
function examinar(){
 if(mov.borda||sobrevivencia()&&ferramentaAtual()?.uso!=="espada")return;
 if(ataque||forja>0||molhado())return;
 sacada();gestos.olhar=1.75;gesto('inspecao',1.75)
}
function proteger(){
 if(mov.borda||sobrevivencia()&&ferramentaAtual()?.uso!=="espada")return;
 if(ataque||forja>0||molhado()||esquiva>0||gestos.defesa>0)return;
 sacada();gestos.defesa=1.12;gestos.guarda=1;gestos.carga=0;gestos.olhar=0
}
function carregarGolpe(){
 if(mov.borda||sobrevivencia()&&ferramentaAtual()?.uso!=="espada")return;
 if(ataque||recarga>0||forja>0||molhado()||esquiva>0||gestos.guarda||gestos.carga)return;
 sacada();gestos.carga=.001;gestos.olhar=0
}
function soltarGolpe(){
 if(mov.borda||sobrevivencia()&&ferramentaAtual()?.uso!=='espada'){gestos.carga=0;return}
 if(!gestos.carga)return;
 const carga=min(1,gestos.carga/.92);
 gestos.carga=0;
 if(ataque||molhado()||forja>0||esquiva>0||$('painel').open)return;
 ataque={tipo:2,item:sobrevivencia()?s.item:'espada',dano:ferramentaAtual()?.dano,ang:s.ang,duracao:.65+.27*carga,f:0,carga};
 recarga=ataque.duracao;sacada()
}
function defender(n){
 if(gestos.guarda<=0||molhado())return n;
 const perfeito=gestos.defesa>.83;
 if(perfeito)gestos.rebater=.94;
 impacto(s,'metal',perfeito?'CLANG!':'',1.38);
 return perfeito?0:Math.ceil(n*(s.slots[38]?.k==='escudo'?.3:.55))
}
function ajustarContato(a,limite=1.35,dt=.02){
 if(!a||s.barco||molhado()||a.obj==='veio'||a.obj==='solo')return;
 const d=dist(a,s);
 // Só encostar quando o caminho entre os pés e a bancada está livre.
 if(d>limite||limite<1.35&&d<1){
  const passo=limita(d-limite,-3.25*dt,3.25*dt);
  const x=s.x+sin(s.ang)*passo,z=s.z+cos(s.ang)*passo;
  if((!serrano()||passagem(x,z))&&!ocupado(x,z)&&!cel(x,z).agua&&abs(cel(x,z).y-s.y)<.59){s.x=x;s.z=z}
 }
}
const etapas=['Alimentar a fornalha','Aquecer','Pegar com a tenaz','Apoiar na bigorna','Empunhar o martelo',
 'Martelar','Moldar a lâmina','Resfriar','Afiar','Examinar'];
const estacoesForja={fogo:[-.46,-.08,1.27],bigorna:[.4,0,1.30],tina:[1.14,.04,.88]};
const golpesForja=[.49,.58,.67];
// O cavalete acompanha a face da bancada de onde o jogador se aproximou.
// As mãos, o material e as partículas usam o mesmo referencial.
const receitasAnimadas={
 tocha:{tempo:3.15,nome:'Três tochas',passos:['Apoiar a madeira','Serrar os cabos','Acender as tochas']},
 balde:{tempo:2.65,nome:'Balde de rega',passos:['Montar as ripas','Ajustar os aros','Prender a alça']},
 bolo:{tempo:3.4,nome:'Moqueca',passos:['Aquecer a panela','Mexer o caldo','Provar o tempero']}
};
function movimentoBancada(o){
 const f=o.f,ang=o.ang,dx=sin(ang),dz=cos(ang);
 const aproximar=rampa(0,.15,f),soltar=rampa(.78,.98,f),apoio=aproximar-soltar;
 const u=limita((f-.15)/.60,0,1),fase=PI*2*u*o.ciclos;
 const curso=-cos(fase),giro=sin(fase);
 const corte=o.k==='tocha',panela=o.k==='bolo';
 const y=cel(mesa.x,mesa.z).y+1.34;
 const x=mesa.x-.34*dx,z=mesa.z-.34*dz;
 const ponto=(l,h,p)=>[x+dz*l+dx*p,y+h,z-dx*l+dz*p];
 const cabo=corte?ponto(-.216,.403-.066*u+.09*(1-apoio),-.381+.163*curso):
  panela?ponto(-.215+.112*curso,.538+.051*giro-.121*soltar,-.289+.08*giro-.244*soltar):
  ponto(-.32,.49+.24*(1-apoio)-.16*curso,-.23);
 const ponta=corte?ponto(-.216,.328-.122*u+.2*(1-apoio),.14):
  panela?ponto(.164*curso*(1-soltar),.31+.128*soltar,.14*giro-.474*soltar):
  ponto(-.195,.27-.105*rampa(.46,.48,f),0);
 const segunda=corte?ponto(.27,.23,-.04):ponto(.34,panela?.34:.25,-.04);
 return {x,y,z,ang,ponto,cabo,ponta,segunda,apoio,u,curso,giro,corte,panela,soltar}
}
function sonsBancada(o,antes){
 const cruzou=n=>antes<n&&o.f>=n;
 const m=movimentoBancada(o);
 function batida(p,tipo,txt,quantidade,som=tipo){
  const [x,y,z]=p,a={x,z,baseForja:y};
  salpico(a,tipo,quantidade,0);somCurto(som);
  if(txt){
   const [x,,z]=m.ponto(0,0,.52);
   balao({x,z,baseForja:y},txt,'#ffdf84',.36)
  }
 }
 if(m.corte){
  for(let i=0;i<o.ciclos;i++){
   if(cruzou(.15+.60*(i+.26)/o.ciclos))batida(m.ponto(-.216,.226,.025),'serragem',i?'':'RRRÁS!',7,'serra');
   if(cruzou(.15+.60*(i+.79)/o.ciclos))batida(m.ponto(-.216,.226,.025),'serragem','',4,'serra')
  }
  if(cruzou(.76))batida(m.ponta,'madeira','CRACK!',7);
  if(cruzou(.88))batida(m.ponto(0,.58,0),'brasa','',6)
 }else if(m.panela){
  if(cruzou(.1))somCurto('brasa');
  for(const n of [.25,.44,.64,.77])if(cruzou(n))batida(m.ponto(0,.41,0),'vapor',n===.44?'BLUB!':'',3,'caldo');
  if(cruzou(.91)){somCurto('gole');gestos.humor=1.1}
 }else{
  if(cruzou(.13))somCurto('madeira');
  for(let i=0;i<o.ciclos;i++)if(cruzou(.15+.60*(i+.5)/o.ciclos)){
   batida(m.ponta,'metal',i?'':'TIN!',4);gestos.abalo=.042
  }
  if(cruzou(.89))somCurto('encaixe')
 }
}
function desenharBancada(o,t,luz){
 const m=movimentoBancada(o),f=o.f,b=cubo;
 local(m.x,m.y,m.z,0,m.ang,0,()=>{
  // Tampo e dois calços sobre a mesa. A bigorna permanece embaixo.
  b(0,-.036,0,1.31,.07,.92,0xbe743b,6);
  for(const d of [-1,1])b(.43*d,-.23,.24,.12,.32,.24,couro,5);
  if(m.corte){
   const abrir=rampa(.75,.87,f);
   for(let j=-1;j<=1;j++){
    const xx=j*(.25+.058*abrir),zz=j*.28*abrir;
    local(xx,.116+.25*abrir,zz,-1.29*abrir,0,0,()=>{
     b(0,0,0,.243-.13*abrir,.225-.107*abrir,.8,0xb16132,5);
     b(0,0,.4,.22-.13*abrir,.21-.13*abrir,.018,0xffd997,13);
     if(abrir>.1)b(0,0,.26,.163,.17,.16,ferro,9)
    });
    if(f>.88&&o.produto!=='cabo')chama(xx,.756,zz+.11,t+j)
   }
   if(m.u>0&&m.u<1)b(-.125,.23,.01,.02+.032*m.u,.013,.63,escuro);
  }else if(m.panela){
   b(0,.067,0,.61,.13,.6,0x552a28,11);
   for(const d of [-1,1]){
    b(.23*d,.138,0,.09,.085,.46,0xff7921,14);
    b(.357*d,.325,0,.185,.066,.177,ouro,9)
   }
   b(0,.248,0,.62,.219,.62,0x70374a,9);
   b(0,.36,0,.66,.063,.66,0xe09857,9);
   b(0,.396,0,.565,.017,.565,o.posto===3?0x8c47d5:0xff7628,3);
   for(let i=0;i<9;i++){
    const ang=i*2.4+f*11,r=.12+.086*(i%2);
    b(r*sin(ang),.414+.018*sin(t*15+i),r*cos(ang),.071,.045,.088,[0x98e859,0xffefbc,0xf44b26][i%3],8,0,ang)
   }
  }else if(o.produto&&o.produto!=='balde'){
   const tom=coresItem[o.produto];
   for(let i=0;i<4;i++){
    const q=rampa(.07*i,.32+.07*i,f),d=i%2?1:-1;
    if(f<.75)b(d*(.43-.36*q),.093,i<2?.19:-.19,.19,.14,.27,i%2?tom:ouro,9,0,.47*(1-q))
   }
   if(f>.64)local(0,.18+.16*rampa(.75,.95,f),0,.4,f*3,0,()=>pecaDeBolsa(o.produto),max(.001,rampa(.64,.77,f)))
  }else{
   b(0,.05,0,.48,.09,.48,couro,6);
   for(let j=0;j<8;j++){
    const a=j*PI/4,k=rampa(.027*j,.027*j+.135,f);
    b(.236*sin(a),.05+.145*k,.236*cos(a),.201,.29*k+.01,.064,j%2?0xbf703c:0x9a512e,6,0,a);
    for(let i=0;i<2;i++){
     const fixar=rampa(.21+i*.24,.3+i*.24,f);
     if(fixar>0)b(.274*sin(a),.26-i*.145+.14*(1-fixar),.274*cos(a),.235,.052*fixar,.037,aco,9,0,a)
    }
   }
   const alca=rampa(.76,.94,f);
   if(alca>0)local(0,.285,0,1.6*(1-alca),0,0,()=>{
    for(const d of [-1,1])b(.288*d,.14,0,.038,.28,.04,ferro,9);
    b(0,.28,0,.61,.056,.044,aco,9);b(0,.28,0,.25,.075,.08,couro,5)
   })
  }
 });
 if(m.panela||m.corte&&o.produto!=='cabo'&&f>.88)luz(m.x,m.y+(m.panela?.17:.8),m.z,o.posto===3?0xb458ff:0xff872d,m.panela?.78:1.25)
}
function trabalhar(a,k){
 const metal=['espada','colete','picareta'].includes(k),primeira=!s.oficios[k];
 forja=metal?(primeira?6.8:3.25):receitasAnimadas[k].tempo*(primeira?1:.58);
 encarar(a);
 mesa=a;gestos.oficio={k,metal,duracao:forja,f:0,batida:0,ang:s.ang,ciclos:primeira?3:2};s.oficios[k]=true;
 gestos.guarda=gestos.carga=gestos.olhar=0;gestos.acao=null;gestos.emPunho=0;
 etapas[6]=k==='colete'?'Curvar a placa':k==='picareta'?'Moldar as pontas':'Moldar a lâmina';
 etapas[8]=k==='colete'?'Polir e rebitar':'Afiar'
}
function faseForja(f){
 const marcos=[0,.1,.22,.3,.39,.45,.57,.7,.79,.9];
 let i=0;while(i<9&&f>=marcos[i+1])i++;
 return i
}
function postoForja(tipo){
 const [dx,dz,h]=estacoesForja[tipo];
 return {x:mesa.x+dx,z:mesa.z+dz,h,baseForja:cel(mesa.x,mesa.z).y}
}
// Coordenadas locais da peça. O topo da bigorna está a 1,30 do chão em serra.js.
function pecaForja(k,f){
 const [xf,zf,hf]=estacoesForja.fogo,[xb,zb,hb]=estacoesForja.bigorna,[xt,zt,ht]=estacoesForja.tina;
 const entrada=rampa(0,.094,f),apoio=rampa(.238,.33,f);
 const ida=rampa(.7,.734,f),volta=rampa(.774,.806,f),lado=ida-volta;
 const mergulho=rampa(.734,.74,f)+.28*rampa(.74,.753,f)-1.28*rampa(.764,.774,f);
 const forma=golpesForja.reduce((soma,n)=>soma+rampa(n,n+.019,f)/3,0);
 const placa=k==='colete',pico=k==='picareta';
 const largura=mix(.236,placa?.49:pico?.155:.135,forma);
 const comprimento=mix(.32,placa?.55:pico?.63:.73,forma);
 const esp=mix(.144,placa?.066:pico?.109:.072,forma);
 const x=mix(xf,xb,apoio)+(xt-xb)*lado;
 const z=mix(zf,zb,apoio)+(zt-zb)*lado+.56*(1-entrada);
 const h=mix(hf,hb,apoio)+esp/2+.33*(1-entrada)+.39*sin(PI*apoio)
  +.2*sin(PI*lado)-(hb-ht)*mergulho;
 const calor=rampa(.09,.217,f)*(1-.26*forma)*(1-rampa(.74,.767,f));
 const curso=rampa(.806,.875,f),lima=sin(PI*curso);
 const atrito=-.36*cos(4*PI*curso)*comprimento;
 return {x,z,h,esp,forma,largura,comprimento,calor,lima,atrito}
}
function contatoForja(o,f,tipo,txt,q){
 const p=pecaForja(o.k,f);
 const pos=postoForja(tipo==='vapor'?'tina':tipo==='brasa'?'fogo':'bigorna');
 if(tipo==='metal'||tipo==='lima'){
  pos.h=p.h+p.esp/2;
  if(tipo==='lima'){pos.z+=p.atrito;pos.x+=p.largura*.32}
 }
 salpico(pos,tipo,q,pos.h);somCurto(tipo);
 balao(pos,txt,tipo==='vapor'?'#c7faff':'#ffde72',pos.h+.66);
 if(golpesForja.includes(f)){o.batida++;gestos.abalo=.105}
}
function avancarOficio(dt){
 const o=gestos.oficio;if(!o)return;
 const ant=o.f;o.f=limita(1-forja/o.duracao,0,1);
 if(o.f<.32)ajustarContato(mesa,o.metal?1.35:1.16,dt);
 if(o.metal){
  const evento=(f,tipo,txt='',q=5)=>{if(ant<f&&o.f>=f)contatoForja(o,f,tipo,txt,q)};
  evento(.094,'brasa','',9);evento(.182,'brasa');
  evento(.33,'metal','',3);
  golpesForja.forEach((f,i)=>evento(f,'metal',['CLANG!','','TUM!'][i],10+i*2));
  evento(.74,'vapor','TSSS!',15);
  if(ant<.76&&o.f>=.76){
   const tina=postoForja('tina');salpico(tina,'vapor',7,tina.h)
  }
  evento(.827,'lima');evento(.855,'lima')
 }else sonsBancada(o,ant);
 if(forja<=0){
  gestos.oficio=null;gestos.humor=1.2;
  if(o.k==='espada'){sacada();gestos.olhar=1.1}
  balao(s,'✦','#fff0a3',2.47)
 }
}
function pulsoMartelo(f){
 let maior=0;
 for(const n of golpesForja)maior=max(maior,rampa(n-.041,n,f)*(1-rampa(n,n+.047,f)));
 return maior
}
// Fração do lançamento compartilhada entre boia, física e som.
const contatoPesca=.42;
function ondular(a,forca,queda=0){
 const ondas=gestos.ondas;
 if(ondas.length===3)ondas.shift();
 ondas.push({x:a.x,z:a.z,t:s.tempo,forca,queda})
}
// Variar a altura e o alcance com a queda. Os respingos mais altos caem de
// volta ao nível da água. Os passos rasos só levantam gotas pequenas.
function respingar(a,forca){
 const n=partes.length;
 salpico(a,'agua',round(4+12*forca),.03);
 for(let i=n;i<partes.length;i++){
  const p=partes[i],raio=.08+.11*forca;
  p.x+=raio*p.vx;p.z+=raio*p.vz;
  p.vx*=.67+.45*forca;p.vz*=.67+.45*forca;
  p.vy=(.72+.29*((i-n)%4))*(.65+1.64*forca);
  p.t=p.vy/3;p.gota=true
 }
}
function passagemDaAgua(dt,agua,andou){
 const g=gestos;
 g.mergulho=max(0,g.mergulho-dt);
 g.saida=mov.ar||mov.acao||s.barco||ataque?0:max(0,g.saida-dt);
 if(agua!==g.submerso){
  g.submerso=agua;
  if(agua){
   g.guarda=g.carga=g.saida=0;
   const queda=direto()&&mov.ar&&mov.vy<0;
   if(queda){
    g.mergulho=.36;
    const forca=limita(-mov.vy/9,.45,1);
    ondular(s,1+.36*forca,forca);respingar(s,forca);
    somCurto('agua',.86);somCurto('banho',.74*forca);
    balao(s,'SPLASH!','#7cfcff',.65)
   }else if(direto()){
    ondular(s,.78);respingar(s,.31);somCurto('agua',.43)
   }else{ondular(s,1);impacto(s,'agua','SPLASH!',.08)}
  }else if(direto()&&!s.barco&&!s.sub&&!s.dentro&&g.banho>.18&&andou<.4&&dist(g.ultimoBanho,s)<.4){
   g.saida=.42;
   const r=g.ultimoBanho;
   if(cel(r.x,r.z).agua){
    ondular(r,.72);respingar(r,.28);somCurto('bracada',.72)
   }
  }
 }
 if(agua&&direto()){
  const r=g.ultimoBanho??={};
  r.x=s.x;r.z=s.z;
  g.banho=min(1,g.banho+dt);g.umida=min(1,g.umida+dt*3.5)
 }else{
  g.banho=0;
  g.umida=max(0,g.umida-dt*.29)
 }
}
// O mesmo relógio rege a palma, a boca e o instante da transferência.
const primeiraMordida=.40;
function poseRefeicao(a){
 const t=a.t,k=a.refeicao.k,liquido=k==='leite',tigela=['canjica','caldo','ensopado'].includes(k);
 const erguer=rampa(.07,.39,t)-rampa(.65,1.04,t);
 const morder=rampa(.26,primeiraMordida,t)-rampa(primeiraMordida,.49,t);
 const mastigar=rampa(.41,.48,t)*(1-rampa(.7,.86,t))*(.5+.5*cos(34*(t-.48)));
 const sorver=liquido||tigela;
 return {k,erguer,morder,liquido,tigela,sorver,mastigar:sorver?0:mastigar,
  aproximar:erguer-(sorver?0:.24*mastigar),
  tamanho:1-rampa(primeiraMordida,sorver?.85:.71,t)+(a.refeicao.tomou&&s.item===k?rampa(.89,1.04,t):0)}
}
function passoRefeicao(a){
 const r=a.refeicao,{k,i,pilha}=r;
 if(molhado()||ataque||mov.acao||mov.borda||gestos.oficio)return false;
 if(r.tomou)return true;
 if(s.slots[i]!==pilha||pilha.k!==k||!pilha.n)return false;
 if(a.t<primeiraMordida)return true;
 if(s.fome>=100&&s.pv>=maxPV())return false;
 r.tomou=true;
 nutrir(k);barra();
 const pose=poseRefeicao(a);
 somCurto(pose.sorver?'gole':'mordida',.82);
 gestos.humor=.86;
 if(pose.liquido)balao(s,'GLUP!','#91efff',2.45);
 return true
}
function atualizarGestos(dt,andou){
 const g=gestos;
 if(g.espirrar>0){
  g.espirrar-=dt;
  if(g.espirrar<=0&&!ataque&&!chefao&&forja<=0&&!molhado()&&!bichos.some(b=>dist(s,b)<5)){
   gesto('espirro',.61);balao(s,'ATCHIM!','#fbe193',2.52);somCurto('vento');salpico(s,'vapor',4,1.76)
  }
 }
 for(const k of ['ferido','defesa','rebater','olhar','humor','emPunho','abalo','flash','frio'])g[k]=max(0,g[k]-dt);
 if(g.bau){
  const b=g.bau,antes=b.t;b.t+=dt;
  if(antes<.46&&b.t>=.46){
   somCurto('cristal');salpico(b,'metal',8,.71);balao(b,'✦','#ffdf6f',1.36);g.humor=.94
  }
  if(b.t>=1.24)g.bau=null
 }
 if(g.acao){
  const a=g.acao,antes=a.t;a.t+=dt;
  if(a.refeicao&&!passoRefeicao(a))g.acao=null;
  if(a.tipo==='oferta'&&antes<.32&&a.t>=.32)contatoRacao(a);
  if(!a.refeicao&&a.tipo==='beber'&&antes<.56&&a.t>=.56){
   somCurto('gole');balao(s,'GLUP!','#91efff',2.45);g.humor=1
  }
  if(a.tipo==='pescar'&&a.alvo&&antes<a.duracao*contatoPesca&&a.t>=a.duracao*contatoPesca){
   const q=a.alvo;
   if(direto()&&(!(s.barco||tocaAgua())||!molhado()||dist(s,q)>3.7||!aguaDoPeixe(round(q.x),round(q.z))||!passagemDaMao(q,-.24)||!recolherPeixe(q))){
    a.alvo=null
   }else{
    somCurto('agua');salpico(q,'agua',7,.04);ondular(q,1)
   }
  }
  if(a.t>=a.duracao)g.acao=null
 }
 if(g.guarda&&g.defesa<.4)g.guarda=0;
 if(g.carga){g.carga+=dt;if(g.carga>=1.48)soltarGolpe()}
 if(g.guarda||g.carga||ataque?.item==='espada')g.emPunho=Infinity;
 g.espada=limita(g.espada+(g.emPunho>0?5:-3)*dt,0,1);
 const v=andou>.0001&&!s.barco?vel:0;
 g.vel=mix(g.vel,v,1-Math.exp(-dt*13));
 const direcao=ataque?.ang??s.ang;
 g.virar=limita(atan2(sin(direcao-g.rumo),cos(direcao-g.rumo)),-.68,.68);
 g.rumo=curvaAng(g.rumo,direcao,1-Math.exp(-dt*(mov.acao?52:ataque?36:19)));
 g.ofegante=limita(g.ofegante+(v>.9?.09:-.14)*dt,0,1);
 const agua=tocaAgua();
 passagemDaAgua(dt,agua,andou);
 g.nado=mix(g.nado,agua?1:0,1-Math.exp(-dt*(g.saida?16:9)));
 if(direto())acompanharMargem(dt);
 g.esteira=mix(g.esteira,agua||s.barco?vel:0,1-Math.exp(-dt*8));
 if(agua){
  // Um único ciclo para ombros, pernadas e contato alternado das mãos.
  const antes=floor(g.bracada/PI);
  g.bracada+=dt*2.24+andou*1.8;
  if(antes!==floor(g.bracada/PI)&&g.vel>.18&&!ataque&&g.acao?.tipo!=='pescar'){
   const d=antes%2?1:-1,x=sin(g.rumo),z=cos(g.rumo);
   const mao={x:s.x+.57*x+.49*d*z,z:s.z+.57*z-.49*d*x};
   if(cel(mao.x,mao.z).agua){
    salpico(mao,'agua',4,.04);ondular(mao,.76);
    if(direto())somCurto('bracada')
   }
  }
 }
 g.pulsoPasso=(g.pulsoPasso||0)*Math.exp(-dt*23);
 if(!s.barco&&!mov.ar&&!mov.acao&&!mov.borda){
  const antes=floor(passo/PI);
  passo+=andou*(agua?2.46:mix(3.73,2.97,rampa(.67,1,v)));
  if(!agua)apoiarBotas(dt);else g.pes=null;
  if(!agua&&floor(passo/PI)!==antes&&andou>.001){
   const lado=antes%2?1:-1;
   const pe=g.pes?(lado<0?g.pes.esq:g.pes.dir):{x:s.x+.16*lado*cos(g.rumo),z:s.z-.16*lado*sin(g.rumo)};
   const solo=cel(pe.x,pe.z);
   if(!solo.agua&&!solo.grota?.aberta&&abs(solo.y-s.y)<.41){
    const neve=materialDaMarca(solo)==='neve';
    const molha=g.umida>.26&&!neve&&!s.dentro&&!s.sub;
    if(molha&&g.pes){
     respingar(pe,.09*g.umida);somCurto('bracada',.38*g.umida)
    }else if(!molha&&v>.88)salpico(pe,neve?'neve':solo.tipo==='grama'?'folha':'poeira',4,.04);
    marcarSolo(pe.x,pe.z,g.rumo,1);
    if(g.pes){
     g.pulsoPasso=v;
     // Reter o contato, pois a perna já estará adiante na volta da haste.
     const r=g.capim[antes%2];
     r.t=s.tempo;r.x=pe.x;r.z=pe.z;r.dx=sin(g.rumo)*v;r.dz=cos(g.rumo)*v;
     if(solo.botanica&&solo.botanica!=='fungo'&&v>.54&&(mov.relva||0)<s.tempo){
      mov.relva=s.tempo+.53;
      somCurto('folhagem',.48*v);
      if(v<.88)salpico(pe,'folha',2,.085)
     }
     const som=neve?'neve':solo.construcao?'tablado':solo.rochedo||solo.bioma===7?'laje':solo.tipo==='areia'?'areia':'relva';
     somCurto(som,.048+.25*v*v)
    }
   }
  }
 }else g.pes=null;
 if(!s.sub&&(continental()?[6,8,16].includes(cel(s.x,s.z).bioma):localAtual()===3)&&!agua&&!g.frio){salpico(s,'vapor',3,1.76);g.frio=2.3}
 if(ataque?.recurso&&ataque.f<.42)ajustarContato(ataque.recurso,ataque.mao?1.02:1.35,dt);
 avancarOficio(dt);
 for(const lista of [g.rastros,g.pegadas]){
  for(const p of lista)p.vida-=dt;
  while(lista.length&&lista[0].vida<=0)lista.shift()
 }
 for(const p of g.sons)p.t+=dt;
 g.sons=g.sons.filter(a=>a.t<.82)
}
function materialDaMarca(a){
 if(a.agua||a.obj||a.construcao||a.grota?.aberta||a.rochedo||s.dentro||s.sub)return;
 if(a.tipo==='areia')return 'areia';
 if(a.tipo==='trilha')return 'terra';
 if(a.manto?.neve||!a.manto&&a.bioma===8)return 'neve'
}
function marcarSolo(x,z,ang,tam,tipo){
 const base=cel(x,z),material=materialDaMarca(base);
 if(!material)return;
 // Conferir as bordas da sola para não carimbar o ar num degrau.
 const r=.147*tam;
 for(const u of [-r,r])for(const v of [-r,r]){
  const viz=cel(x+u,z+v);
  if(viz.y!==base.y||materialDaMarca(viz)!==material)return
 }
 const lista=tipo?gestos.rastros:gestos.pegadas;
 lista.push({x,z,ang,h:base.y,material,tam,tipo,umida:tipo?0:gestos.umida,vida:tipo?4:5});
 if(lista.length>(tipo?28:18))lista.shift()
}
function contatoCasco(p,solo,tam,equino,rapido){
 if(dist(s,p)>9||solo.agua||solo.grota?.aberta)return;
 marcarSolo(p.x,p.z,p.ang,tam,equino?'ferradura':'fenda');
 if(s.tempo<gestos.proximoCasco||dist(s,p)>6)return;
 gestos.proximoCasco=s.tempo+.135;
 const material=materialDaMarca(solo);
 if(rapido>.55&&material)salpico(p,material==='neve'?'neve':'poeira',2,.035);
 somCurto(equino?'casco':'pata',(.15+.38*rapido)*(1-rampa(2,6,dist(s,p))))
}
function desenharMarcas(lista){
 // Receber a mesma oclusão de contato do piso mesmo no lote de atores.
 const eraMovel=animado;animado=false;
 for(const p of lista){
  const a=cel(p.x,p.z);
  if(a.y!==p.h||materialDaMarca(a)!==p.material)continue;
  const umida=p.umida*rampa(1,4,p.vida);
  const tom=p.material==='neve'?0x829eb7:p.material==='areia'?umida>.6?0x745444:umida>.28?0x976641:0xb88447:umida>.4?0x684639:0xa57049;
  const t=p.tam*rampa(0,1.3,p.vida);
  if(t<.1)continue;
  local(p.x,p.h+.008,p.z,0,p.ang,0,()=>{
   if(!p.tipo){
    cubo(0,0,.045,.14,.012,.124,tom);
    cubo(0,0,-.078,.108,.012,.065,tom)
   }else{
    const cavalo=p.tipo==='ferradura';
    for(const i of [-1,1])cubo(i*(cavalo?.057:.041),0,0,.052,.012,cavalo?.127:.146,tom,0,0,-i*.16);
    if(cavalo)cubo(0,.001,.066,.134,.012,.043,tom)
   }
  },t)
 }
 animado=eraMovel
}
const residuos={
 neve:[0xe7faff,0xc2e4fe],
 serragem:[0xfbb04e,0xffe49a],
 madeira:[0xfdb952,0xcd7437],pedra:[0xa4aabc,0x636f81],metal:[0xffef80,0xff782e],cristal:[0xcaffff,0x5dddea],
 lima:[0xffefb1,0xffb946],brasa:[0xffb139,0xff6426],agua:[0x66fafa,0xb9eaff],vapor:[0xd3edf0,0xc3e3de],folha:[0xabc853,0x618d32],poeira:[0xe5bb86,0xe7cfaa],golpe:[0xff7140,0xffd871]
};
function salpico(a,tipo,q,h){
 q=round(q*(s.ajustes?.particulas??1));
 const z=cel(a.x,a.z),tons=residuos[tipo]||residuos.poeira;
 const altura=a.baseForja??(z.agua?-.22:z.y);
 for(let i=0;i<q&&partes.length<110;i++){
  const ang=i*2.39+s.tempo,v=.47+i%5*.31,vapor=tipo==='vapor';
  partes.push({x:a.x,y:altura+h,z:a.z,vx:sin(ang)*v*(vapor?.24:1),vz:cos(ang)*v*(vapor?.24:1),vy:vapor?.7:1.05+i%4*.51,
   t:vapor?.86:.28+(i%3)*.075,tom:tons[i%2],tipo})
 }
}
function balao(a,txt,cor,h){
 const lista=gestos.sons;
 if(!txt||lista.length>=3||lista.some(b=>b.t<.27||b.txt===txt))return;
 const q=cel(a.x,a.z);
 lista.push({x:a.x,z:a.z,h:(a.baseForja??(q.agua?-.22:q.y))+h,t:0,txt,cor})
}
let audioEfeito=null;
function iniciarSom(){
 if(!window.AudioContext||s?.mudo&&!s.ajustes?.musica)return;
 try{audioEfeito??=new window.AudioContext();if(audioEfeito.state==='suspended')audioEfeito.resume().catch(()=>{})}catch{}
}
addEventListener('pointerdown',iniciarSom);addEventListener('keydown',iniciarSom);
function somCurto(tipo,volume=1){
 const ctx=audioEfeito;
 if(!ctx||ctx.state!=='running'||s.mudo)return;
 const [freq,dur,ruido,misto]=({banho:[82,.34,.72,1.66],areia:[89,.117,.93,1.58],neve:[178,.151,.98,2.1],laje:[156,.083,.53,2.61],tablado:[105,.136,.38,1.64],relva:[76,.097,.83,1.32],
  casco:[136,.093,.41,2.62],pata:[87,.078,.84,1.6],folhagem:[526,.22,.96,1.1],papel:[727,.24,.997,.65],chuva:[193,1.9,1,1],rajada:[104,1.54,.98,1],trovao:[48,1.63,.38,1.55],grilo:[2889,.22,.06,1.14],gota:[744,.16,.03,1.53],vaca:[109,.71,.08,1.54],porco:[154,.29,.47,1.21],ovelha:[317,.47,.16,1.61],
  pato:[364,.26,.34,1.97],galinha:[798,.16,.2,1.23],cavalo:[392,.56,.32,1.95],coelho:[1183,.116,.14,1.33],onda:[90,2.4,1,1],serra:[710,.19,.93,1.48],caldo:[233,.18,.32,1.75],encaixe:[833,.18,.1,2.04],abrir:[1710,.165,.79,2.1],mordida:[194,.18,.89,1.41],gole:[347,.25,.11,1.33],lima:[1320,.126,.83,1.61],metal:[1100,.26,.09,2.64],pedra:[192,.12,.6,1.7],cristal:[1660,.28,.04,1.49],madeira:[117,.14,.26,2.2],
  bracada:[246,.185,.94,1.3],tensao:[132,.18,.68,1.48],corda:[384,.23,.22,2.67],agua:[530,.26,.83,1.3],vapor:[2800,.39,1,1],vento:[210,.16,.96,1],brasa:[133,.19,.67,2],golpe:[91,.17,.41,1.4]})[tipo]||[110,.14,.5,2];
 const n=floor(ctx.sampleRate*dur),buffer=ctx.createBuffer(1,n,ctx.sampleRate),canal=buffer.getChannelData(0);
 const paisagem=['bracada','folhagem','chuva','rajada','grilo','gota'].includes(tipo);
 let som=0;
 for(let j=0;j<n;j++){
  const t=j/n,f=2*PI*freq*t*dur*(tipo==='golpe'?1-t*.38:tipo==='corda'?1-t*.31:tipo==='tensao'?.78+t*.48:tipo==='pato'?1+.09*sin(t*7)-.12*t:crias[tipo]?1+.035*sin(23*t)-.24*t:1);
  som=mix(som,Math.random()*2-1,tipo==='metal'?.95:.35);
  const mordida=tipo==='mordida'?.54+.46*cos(t*32):1;
  canal[j]=mordida*volume*(s.ajustes?.som??1)*(paisagem?.078:.21)*min(1,t*80)*pow(1-t,3)*(ruido*som+(1-ruido)*(.72*sin(f)+.28*sin(f*misto)))
 }
 const src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);src.start()
}
function impacto(a,tipo,txt,h){
 salpico(a,tipo,13,h);somCurto(tipo);balao(a,txt,tipo==='agua'?'#7cfcff':'#ffde72',h+.66);
 if(tipo==='metal'||tipo==='golpe')gestos.abalo=.105
}

function vigilia(dt){
 const perto=dist(s,centro(localAtual()))<10;
 if(hora()>=6&&hora()<19){bichos=[];riscos=[];return}
 if(perto||molhado()){riscos=[];bichos=bichos.filter(b=>dist(b,s)>6);return}
 if(!bichos.length&&(gestos.proxima??0)<s.tempo){
  const perigo=continental()?natureza[cel(s.x,s.z).bioma][4]:2;
  gestos.proxima=s.tempo+18-perigo*2;
  for(let j=0;j<18&&bichos.length<min(3,perigo);j++){
   const a=j*2.4+s.seed,local=cel(s.x+6.4*sin(a),s.z+6.4*cos(a));
   if(local.agua||local.obj||ocupado(local.x,local.z)||dist(local,centro(local.i))<11)continue;
   if(continental()&&vizinhoEmLuz(local))continue;
   inimigo(local.x,local.z,j,false);bichos[bichos.length-1].noturno=true;
   if(bichos.length===1)balao(local,'GRRR…','#acffbc',2.4)
  }
 }
 bichos=bichos.filter(b=>dist(b,s)<17);
 combater(dt)
}
function sombraDoCacau(b,t){
 const y=cel(b.x,b.z).y,armar=b.preparo||0,golpear=b.impacto||0;
 const queda=(1-armar)*(1-golpear)*pow(max(0,cos(t*1.22+b.id)),30);
 local(b.x,y+.85-.26*queda-.1*armar,b.z,.18+queda*.81-.39*armar+.55*golpear,b.ang,.09*sin(b.passo)-.16*armar,()=>{
  cubo(0,.05,0,.65,.79,.46,0x472744,5);
  for(let d of [-1,1]){
   cubo(.159*d,-.55,0,.27,.62,.31,0x23374a,8,sin(b.passo)*d*.67);
   local(.43*d,.14,-.09,.2+sin(t*4+d)*.15-armar*.95+golpear*.19,d*armar*.61,0,()=>{
    cubo(0,0,.36,.217,.27,.85,0x574060,5);
    cubo(0,0,.81,.236,.24,.18,0x7ec07b,7)
   });
   cubo(.16*d,.61,.327,.17,.078+.045*armar,.061,armar>.52?0xffbf59:0x53ff9f,14,0,0,d*(.28+.33*armar));
   cubo(.25*d,1,0,.37,.29,.29,0x4baf79,7,0,0,d*.52)
  }
  cubo(0,.61,0,.71,.63,.65,0x381e3b,5);
  cubo(0,.48,.334,.21,.045,.052,0x69eeb3,14)
 })
}
function efeitoForja(t,luz){
 const o=gestos.oficio;
 if(!o)return;
 const y=cel(mesa.x,mesa.z).y;
 const f=o.f,b=cubo;
 if(!o.metal){
  desenharBancada(o,t,luz);
  return
 }
 const p=pecaForja(o.k,f),[xf,zf,hf]=estacoesForja.fogo,[xt,zt,ht]=estacoesForja.tina;
 const fogo=.38+.62*rampa(.04,.18,f)-.63*rampa(.24,.56,f);
 local(mesa.x,y,mesa.z,0,0,0,()=>{
  // Braseiro aberto, com a peça apoiada diretamente sobre as brasas.
  b(xf,1.09,zf,.64,.28,.66,0x494456,11);
  b(xf,hf-.023,zf,.53,.046,.54,0xff6223,14);
  for(const d of [-1,1]){
   b(xf+d*.295,1.25,zf,.09,.16,.68,ferro,9);
   for(let i=-1;i<=1;i++){
    const altura=fogo*(.22+.071*sin(19*t+i*4+d));
    b(xf+d*.194,hf+altura/2,zf+i*.157,.089,altura,.112,i?0xff8122:0xffe483,14)
   }
  }
  // A água fica inteiramente fora do tampo e a tina tem fundo rebaixado.
  b(xt,.32,zt,.64,.64,1,couro,6);
  b(xt,ht-.12,zt,.56,.24,.92,0x49c9ea,12);
  for(const d of [-1,1]){
   b(xt+d*.3,.77,zt,.04,.31,1,couro,6);
   b(xt,.77,zt+d*.48,.56,.31,.04,couro,6);
   b(xt,.53,zt+d*.502,.65,.062,.015,ferro,9)
  }
  if(f>=.9&&o.k!=='colete')return;
  const {x,h,z,esp,forma,largura:w,comprimento:c,calor,lima,atrito}=p;
  const tom=calor>.8?0xffe27a:calor>.5?0xff9937:calor>.18?0xe54a23:aco;
  const mat=calor>.18?14:9,placa=o.k==='colete',pico=o.k==='picareta';
  const mostra=placa?rampa(.9,.956,f):0;
  local(x,h+.44*mostra,z,-1.1*mostra,mostra*.35,0,()=>{
   b(0,0,0,w,esp,c,tom,mat);
   if(forma>0){
    if(placa){
     for(const d of [-1,1]){
      b(d*w*.47,.025*forma,0,.084*forma,esp,c*.85,tom,mat,0,0,d*.4);
      if(f>.855)for(const j of [-1,1])b(d*w*.32,esp*.56,j*c*.34,.058,.038,.058,ouro,9)
     }
     if(f>.88)b(0,esp*.7,0,.115,.055,.115,0x69eeed,14,0,.78)
    }else if(pico){
     b(0,.012,0,w*1.35,esp*1.25,.131,tom,mat);
     for(const d of [-1,1])b(.044*forma,0,d*c*.51,w*.69,esp*.92,.16*forma,tom,mat,0,d*.68)
    }else{
     b(0,0,-c*.5,.09*forma,esp,.09*forma,tom,mat,0,.785);
     if(f>.875)b(0,0,c*.41,.37,.105,.068,ouro,9)
    }
   }
   if(lima>0){
    b(w*.32,esp*.5+.039,atrito,.374,.078,.087,ferro,9,0,.22);
    b(w*.32+.247,esp*.5+.039,atrito-.055,.144,.092,.099,couro,6,0,.22)
   }
  })
 });
 luz(mesa.x+xf,y+hf+.21,mesa.z+zf,0xff6609,fogo*1.34+sin(t*18)*.09);
 if(p.calor>.18)luz(mesa.x+p.x,y+p.h+.12,mesa.z+p.z,0xff9e32,.82*p.calor+.41*pulsoMartelo(f))
}
function desenharBau(abertura){
 cubo(0,.23,0,1,.46,.66,0xb97533,6);
 cubo(0,.46,0,.89,.035,.52,abertura>.1?ouro:couro,abertura>.1?14:6);
 // Dobradiça traseira. O fecho viaja com a tampa.
 local(0,.46,-.33,-abertura*1.76,0,0,()=>{
  cubo(0,.125,.33,1,.25,.66,0xb97533,6);
  cubo(0,.05,.33,1.05,.09,.71,ouro);
  cubo(0,-.07,.7,.13,.21,.09,ferro)
 })
}
function linhaDePesca(t){
 const a=gestos.acao,p=gestos.pontaVara;
 if(!p||a?.tipo!=='pescar')return;
 const f=a.t/a.duracao,ida=rampa(.06,contatoPesca,f),volta=rampa(.49,.94,f);
 const q=a.alvo||{x:s.x+2*sin(s.ang),z:s.z+2*cos(s.ang)};
 const ponta=entre(p,[q.x,-.17,q.z],ida);
 const destino=emPrimeira()?new T.Vector3(.28,-.44,.94).unproject(cam).toArray():[s.x,s.y+1.15,s.z];
 const fim=entre(ponta,destino,volta);
 fim[1]+=(emPrimeira()?.28:.72)*sin(PI*volta);
 const [x,y,z]=fim.map((v,i)=>v-p[i]),d=hypot(x,y,z);
 if(d>.02)local(...p,-atan2(y,hypot(x,z)),atan2(x,z),0,()=>cubo(0,0,d*.5,.02,.02,d,0xc4f9ff));
 cubo(...fim,.09,.115,.09,brasa,14);
 if(a.alvo&&f<.91&&(!direto()||f>=contatoPesca))peixe3d(...(f<contatoPesca?[q.x,-.23,q.z]:fim),q.ang+.46*sin(PI*volta),t,q)
}
function detalhes(t,luz){
 if(gestos.bau){
  const {x,y,z,t:f}=gestos.bau,angulo=rampa(.19,.49,f)+.09*sin(22*(f-.49))*rampa(.49,.56,f)*(1-rampa(.56,.8,f));
  local(x,y,z,0,0,0,()=>desenharBau(angulo),max(.001,1-rampa(1,1.24,f)));
  if(f>.39&&f<1.18){
   const u=rampa(.39,1.18,f);
   brilhar(x,y+.56,z,1.86,ouro,.9*sin(u*PI));
   cubo(mix(x,s.x,u),y+.64+sin(u*PI)*.98+u*.34,mix(z,s.z,u),.21,.21,.054,ouro,14,0,12*f)
  }
 }
 efeitoForja(t,luz);
 desenharMarcas(gestos.rastros);desenharMarcas(gestos.pegadas);
 for(let x=round(s.x)-3;x<=round(s.x)+3;x++)for(let z=round(s.z)-3;z<=round(s.z)+3;z++){
  const a=cel(x,z);
  if(!a.hp||!a.total||serrano())continue;
  const tronco=a.obj==='arvore',r=tronco?.231:.427;
  for(let j=0;j<(a.total-a.hp)*3;j++){
   const y=a.y+(tronco?1:.48)-j*.052;
   cubo(x+r,y,z+.033*sin(j),.027,.113,.035,0x302339,0,j%2?.72:-.61);
   cubo(x+.033*sin(j),y,z+r,.035,.113,.027,0x302339,0,0,0,j%2?.72:-.61)
  }
 }
}
function letras(){
 const lista=gestos.sons,painel=$('quadrinhos');
 while(painel.childElementCount>lista.length)painel.lastChild.remove();
 lista.forEach((a,j)=>{
  const p=vetorTela.set(a.x,a.h+a.t*1.24,a.z).project(cam);
  const e=painel.children[j]||painel.appendChild(document.createElement('span'));
  e.hidden=p.z>1||p.z< -1;
  e.textContent=a.txt;
  Object.assign(e.style,{color:a.cor,left:(p.x+1)*50+'%',top:(1-p.y)*50+'%',opacity:1-rampa(.48,.82,a.t),
   transform:'translate(-50%,-50%) rotate(-9deg) scale('+(.7+.31*rampa(0,.11,a.t)+.19*sin(a.t*23)*max(0,1-a.t*3))+')'})
 })
}
function vizinhoEmLuz(p){
 for(let x=p.x-4;x<=p.x+4;x++)for(let z=p.z-4;z<=p.z+4;z++){
  if(['poste','tocha','braseiro'].includes(terreno(x,z).obj))return true
 }
 return false
}
