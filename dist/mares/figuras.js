'use strict';
const ouro=0xffbb49,couro=0x6e3529,ferro=0x40556b,aco=0xb4d7dd,escuro=0x251c29,brasa=0xff4c27;
const herois=['Da Roça','Menezes','Nikolas Batata'];
const tintas=[0xbf2f2a,0x168576,0x583fa4,0x337b94,0x6a9e32,0x2e80b3,0xcc4936,0x9a417c,0x5045a3,0xde5619,0x497096,0x2c506b];
function ferramenta(tipo,t,acao){
 const b=cubo;
 if(tipo==='balde'||tipo==='agua'){
  b(0,-.24,0,.42,.32,.42,couro,6);
  for(const y of [-.12,-.36])b(0,y,0,.45,.055,.45,ferro,9);
  for(const d of [-1,1])b(.2*d,-.015,0,.04,.2,.05,aco,9);
  b(0,.07,0,.45,.055,.05,ferro);
  if(tipo==='agua')b(0,-.08,0,.37,.04,.38,0x33cbed,12,sin(t*4)*.09);
 }else if(tipo==='tocha'){
  b(0,.08,0,.085,.56,.085,couro,5);b(0,.32,0,.15,.16,.15,ferro);
  chama(0,.44,0,t)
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
   b(0,.84,0,.049,1.29,.063,couro,5);b(.084,.16,0,.146,.158,.141,aco,9)
  }else if(tipo==='lanche'){
   b(0,.16,0,.28,.23,.28,0xa55326,6);b(0,.31,0,.31,.066,.31,0xffdda7,8)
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
// Pivôs no quadril, nos ombros e no pescoço. Os elos da capa herdam a rotação do elo anterior.
function pessoa(id,x,y,z,rumo,t,passo=0,vel=0,golpe=0,item='',tam=1,rolar=0,level=0,nado=false,ataque=null,g=null){
 const b=cubo,rat=id===1,pai=id===3,corpo=tintas[id],pele=rat?0xa8a0ae:id===2?0xe6ab69:id===5?0x9e5436:0xc37a50;
 const cabelo=pai?0x48342b:id===2?0xb85e2f:id===6?0xc7793b:id===7?0x482133:0x35222b;
 const corrida=rampa(.65,1,vel),agua=g?g.nado:nado?1:0;
 const pressa=id===1?1.18:id===2?.9:1,cansaco=g?.ofegante||0;
 const bal=sin(passo)*vel,resp=sin(t*(3+cansaco*2)*pressa+id)*(.017+.014*cansaco);
 const pulo=(1-agua)*(.047+corrida*.084)*bal*bal;
 const dor=g?sin(g.ferido*PI/.61):0,guarda=g?.guarda||0,carga=min(1,(g?.carga||0)/.92);
 const virar=g?.virar||0,inspecao=g?sin(PI*g.olhar/1.75):0;
 const acao=g?.acao,arco=acao?sin(PI*acao.t/acao.duracao):0;
 const emMao=g?rampa(0,1,g.espada):1,of=g?.oficio,etapa=of?faseForja(of.f):-1;
 const alimenta=acao?.tipo==='comer'?arco:0,entrega=acao?.tipo==='receber'?arco:0;
 const pesca=acao?.tipo==='pescar'?arco:0;
 const madeira=ataque?.recurso?.obj==='arvore';
 const trabalho=of?.metal?(etapa===1?.25:etapa===7?.44:etapa===9?0:.16):0;
 // Separar preparação, impacto e recuperação permite acertar o contato sem travar a passada.
 const f=ataque?.f||0,tipo=ataque?.tipo;
 const curva=(a,b)=>{const p=limita((f-a)/(b-a),0,1);return p*p*(3-2*p)};
 const empunhar=ataque?.carga||0;
 const prepara=carga+empunhar*(1-curva(0,.32))+curva(0,.31)-curva(.31,.5);
 const estende=curva(.31,.48)-curva(.58,1);
 const recuo=curva(.48,.53)-curva(.53,.69);
 const lateral=tipo===0||madeira;
 const diagonal=ataque?.diagonal?1:0,variar=ataque?.variacao?1:-1;
 const espirro=acao?.tipo==='espirro'?sin(PI*arco)*arco:0;
 const sono=acao?.tipo==='sono'?arco:0;
 const peso=ataque?.recurso?.obj==='ferro'||ataque?.carga?1.24:1;
 const torcer=lateral?prepara*(.95+variar*.12)-estende*.78:tipo===1?prepara*.56-estende*.38:prepara*variar*.13;
 const inclinar=(tipo===2&&!madeira||carga?-.31*prepara+.55*estende:estende*.25-prepara*.11)-recuo*.16*peso+trabalho-dor*.31+espirro*.49+sono*.36;
 const avancar=estende*(tipo===1?.4:.16)-dor*.11;
 local(x+sin(rumo)*avancar,y+pulo+1.22+sin(rolar*PI)*.29-estende*.12-guarda*.095-.17*carga,z+cos(rumo)*avancar,rolar*PI*2+agua*(.31+vel*.87),rumo,0,()=>{
  // Apoio, impulso e retorno de cada perna em fases opostas.
  for(const d of [-1,1]){
   const dobrar=max(0,cos(passo)*d)*vel;
   const joelho=.04+dobrar*(.52+corrida*.59)+guarda*.52+estende*.27+.46*carga;
   const coxa=bal*d*(.83+corrida*.12)-dobrar*.61+estende*d*.37-(guarda+carga)*.24;
   local(.144*d,-.406,-d*estende*.108,coxa*(1-agua)+sin(t*8.5)*d*.28*agua,0,d*guarda*.17,()=>{
    b(0,-.184,0,.272,.42,.282,0x253649,8);
    b(.132*d,-.17,0,.024,.33,.059,corpo,8);
    local(0,-.366,0,joelho*(1-agua)+agua*.23,0,0,()=>{
     b(0,-.17,0,.27,.39,.289,couro,5);
     b(0,-.037,0,.284,.094,.304,level?aco:0xab6038,6);
     b(0,-.323,.039,.278,.146,.376,couro,5);
     b(0,-.411,.039,.282,.057,.381,escuro);
     b(.09*d,-.131,.149,.075,.065,.03,ouro,9)
    })
   })
  }
  local(0,-.022+resp,0,(vel*.18+golpe*.25+inclinar+guarda*.09+inspecao*.1)*(1-agua),
   -golpe*.25+torcer+.12*bal+virar*.25,bal*.05-prepara*.07-virar*.16-dor*.19,()=>{
   if(id<3||id>7){
    function pano(j){
     const ondula=sin(t*4.6-.65*j+passo*.15);
     local(.009*ondula,-(j?.145:0),0,j?.052*ondula+.035:.26+vel*.82+.095*ondula+.21*estende,virar*(j?.035:.41)+.025*sin(j+t*3),.029*ondula,()=>{
      b(0,-.07,0,.6+j*.025,.158,.044,corpo,8);
      for(const d of [-1,1])b((.268+j*.012)*d,-.07,-.025,.034,.162,.02,ouro);
      if(j===5)b(0,-.13,-.028,.726,.046,.014,ouro);
      if(j===2||j===3)b(0,-.07,-.031,.12,.13,.01,0xffda79,0,0,0,.78);
      if(j<5)pano(j+1)
     })
    }
    local(0,.33,-.202,0,0,0,()=>pano(0))
   }
   b(0,0,0,.554,.83,.315,corpo,8);
   b(0,-.36,0,.568,.12,.353,0x362540,8);
   b(0,.332,0,.589,.127,.36,corpo,8);
   if(g){
    local(-.305,-.247,-.146,-.68,0,-.27,()=>{
     b(0,-.388,0,.165,.87,.136,couro,5);
     for(const y of [0,-.71])b(0,y,0,.176,.078,.15,ouro,9);
     if(emMao<.22)b(0,.12,0,.079,.246,.081,ouro,9)
    })
   }
   b(0,.047,.162,.43,.38,.13,level?0x538698:0x34495c,9);
   for(let i=0;i<3;i++)b(0,.12-i*.11,.228,.43-i*.03,.076,.03,level?aco:0x536673,9);
   b(0,-.231,0,.589,.123,.445,couro,5);b(0,-.23,.242,.152,.112,.035,ouro,9);b(.229,-.222,.215,.17,.19,.13,0xaa6231,8);
   b(0,.227,0,.63,.126,.452,corpo,8);b(0,.207,.252,.125,.125,.062,ouro,9,0,0,.785);
   for(const d of [-1,1]){
    const mao=d===-1,segura=mao&&item;
    const armaLonga=ataque?.recurso||ataque?.carga||carga;
    const ergue=(tipo===2&&!madeira||carga)?1.86*prepara+.11*estende:tipo===1?.13*prepara+.99*estende:.68*prepara+.65*estende;
    const giro=lateral?-prepara*.7+estende*.88:tipo===1?.35*estende:0;
    const duas=armaLonga?limita(prepara+estende,0,1):0;
    const baixar=of?.metal&&etapa===7?.2:0;
    const aceno=entrega*.96+pesca*(1.4+cos(t*7)*.51);
    const livre=-bal*d*.97+.2*corrida-estende*.42-dor*.52-aceno;
    const sacar=item==='espada'&&!ataque&&!golpe?(1-emMao):0;
    const martelo=of?.metal&&etapa>=4&&etapa<=6;
    const batida=martelo?-1.84+golpe*1.52:golpe*(-1.43);
    const segurar=-.53-ergue+batida-.18*bal-.42*inspecao-.37*guarda+.61*sacar-.41*alimenta+baixar
     -.45*diagonal*prepara-.28*recuo+.15*variar*prepara-.52*pesca;
    const braco=agua>0.2&&!segura?-1.14+d*sin(t*6)*1.78:segura?segurar:mix(livre,segurar-.16,duas);
    const dobra=segura?-.36-inspecao*.53-alimenta*1.45-guarda*.49+estende*.31:
     -(.06+.64*corrida+.17*max(0,bal*d)+.42*duas+.39*guarda);
    const lado=d*(.076+agua*.45+dor*.35)+(mao?(.38*duas-.09):(-.71*duas-.31*guarda));
    local(d*.418,.276,0,braco,mao?giro+guarda*.66+inspecao*.53:-duas*.36,lado,()=>{
     b(0,-.129,0,.264,.455,.273,corpo,8);
     b(0,.049,0,.295,.184,.327,level?aco:0x44526e,9);
     b(0,-.037,0,.288,.046,.323,ouro,9);
     local(0,-.325,0,dobra,0,0,()=>{
      b(0,-.126,0,.25,.291,.267,couro,5);b(0,-.106,0,.261,.045,.274,ouro,9);
      b(0,-.325,0,.239,.175,.242,pele);
      if(segura){
       const firme=item==='balde'||item==='agua'||item==='tocha';
       const pulso=-braco-dobra-(firme?vel*.15:0)+(martelo?(-.82+2.76*golpe):golpe*.91)+estende*(tipo===2?1.61:1.28)+prepara*.39-.42*diagonal*prepara+.33*diagonal*estende;
       const giroMao=guarda*.98+inspecao*.67+(lateral?-prepara*.65+estende*.49:0);
       local(0,-.327,.062,pulso,0,giroMao,()=>ferramenta(item,t,golpe),sacar?max(.08,1-sacar):1)
      }
     })
    })
   }
   local(0,.701,.022,-.082+sin(t*2.4)*.025-inclinar*.51-agua*(.27+.73*vel)+inspecao*.32+dor*.18,
    bal*.062-torcer*.73+.074*sin(t*1.15+id)+virar*.47,-.11*inspecao,()=>{
    b(0,0,0,.67,.65,.626,pele);
    b(0,.083,-.186,.714,.58,.37,cabelo,5);
    b(0,.249,0,.73,.238,.7,cabelo,5);
    for(const d of [-1,1]){
     b(.329*d,.047,-.045,.103,.423,.39,cabelo,5);b(.35*d,-.04,.081,.093,.15,.139,pele);
     b(.136*d,.096+dor*.067-.031*prepara,.324,.159,.046,.049,cabelo,0,0,0,d*(.1+.31*prepara-.46*dor));
     const parpado=(t+id*.13)%3.9<.126||dor>.53||sono>.36||espirro>.32;
     b(.146*d,-.007,.32,.126,parpado?.024:.13,.047,0xfff2d5);
     b(.133*d,-.008,.351,.079,parpado?.024:.139,.02,0x2d1921);
     if(!parpado)b(.12*d,.029,.366,.03,.039,.014,0xfffbdb);
     if(rat){b(.34*d,.28,0,.31,.349,.15,0x89859a);b(.34*d,.28,.083,.207,.233,.04,0xff958f)}
     if(id===7)b(.338*d,-.185,-.1,.13,.58,.32,cabelo,5);
     if(id===0||pai)b(.107*d,-.161,.338,.194,.067,.087,cabelo,0,0,0,-d*.13)
    }
    b(0,-.089,.344,id===2?.234:.105,.097,id===2?.232:.118,rat?escuro:0xb36b48);
    b(0,-.214,.321,.112+(g?.humor>.3?.085:0),.026+.059*dor+.027*prepara,.035,0x732d28);
    if(cansaco>.58||carga>.81)b(.296,.019-.18*((t*2)%1),.33,.062,.101,.052,0x7cdafa,12);
    if(id===0||pai){
     local(0,.287,-.025,-.146+.06*bal,.04,-.058+virar*.06,()=>{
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
   },.858)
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
function peixe3d(x,y,z,a,t){
 local(x,y,z,0,a,.12*sin(t*7),()=>{
  cubo(0,0,0,.23,.25,.53,0xff9532,12);cubo(0,0,.073,.24,.255,.08,0xfff2af);
  cubo(.07*sin(t*13),0,-.327,.07,.27,.18,0xf04e14,0,0,.7*sin(t*13));
  for(const d of [-1,1])cubo(.12*d,.05,.164,.04,.06,.045,escuro)
 })
}

// O gato da oficina reconhece a aproximação e só volta a se assustar depois de descansar.
let gato=null;
function moverGato(dt){
 if(s.sub)return;
 const i=localAtual(),c=centro(i);
 if(!gato||gato.i!==i)gato={x:c.x-.2,z:2.12,ang:1.9,i,t:-1,passo:0,corre:0};
 const g=gato,d=dist(g,s);
 if(g.t<0&&d<2.85&&(esquiva>0||vel>.9)){
  g.t=0;balao(g,'!','#ffeb83',1.68);g.ang=atan2(g.x-s.x,g.z-s.z)
 }
 if(g.t>=0)g.t+=dt;
 const volta=g.t>3;
 if(volta)g.ang=atan2(c.x-.2-g.x,2.12-g.z);
 if(volta&&hypot(g.x-c.x+.2,g.z-2.12)<.2)g.t=-1;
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
