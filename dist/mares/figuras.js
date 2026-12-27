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
function pessoa(id,x,y,z,rumo,t,passo=0,vel=0,golpe=0,item='',tam=1,rolar=0,level=0,nado=false,ataque=null){
 const b=cubo,rat=id===1,pai=id===3,corpo=tintas[id],pele=rat?0xa8a0ae:id===2?0xe6ab69:id===5?0x9e5436:0xc37a50;
 const cabelo=pai?0x48342b:id===2?0xb85e2f:id===6?0xc7793b:id===7?0x482133:0x35222b;
 const bal=sin(passo)*vel,resp=sin(t*3+id)*.018,pulo=abs(bal)*.086;
 // Separar preparação, impacto e recuperação permite acertar o contato sem travar a passada.
 const f=ataque?.f||0,tipo=ataque?.tipo;
 const curva=(a,b)=>{const p=limita((f-a)/(b-a),0,1);return p*p*(3-2*p)};
 const prepara=curva(0,.3)-curva(.3,.51),estende=curva(.25,.52)-curva(.6,1);
 const torcer=tipo===0?prepara*.92-estende*.78:tipo===1?prepara*.56-estende*.38:0;
 const inclinar=tipo===2?-.34*prepara+.62*estende:estende*.28-prepara*.11;
 const avancar=estende*(tipo===1?.48:.18);
 local(x+sin(rumo)*avancar,y+pulo+.9+sin(rolar*PI)*.31-estende*.11,z+cos(rumo)*avancar,rolar*PI*2,rumo,0,()=>{
  for(const d of [-1,1]){
   local(.136*d,-.32,-d*estende*.11,bal*d*.85+estende*d*.36,0,0,()=>{
    b(0,-.15,0,.226,.34,.245,0x253649,8);
    b(0,-.39,.035,.251,.28,.344,couro,5);
    b(0,-.5,.041,.268,.071,.354,escuro);b(0,-.291,.04,.263,.058,.34,0xba6c3b,6);
    b(.1*d,-.34,.194,.09,.085,.043,ouro,9)
   })
  }
  local(0,-.03+resp,0,(nado?.83:vel*.15)+golpe*.19+inclinar,-golpe*.27+torcer,bal*.05-prepara*.06,()=>{
   if(id<3||id>7){
    function pano(j){
     const ondula=sin(t*4.6-.65*j+passo*.15);
     local(.009*ondula,-(j?.145:0),0,j?.052*ondula+.035:.24+vel*.64+.095*ondula,.025*sin(j+t*3),.017*ondula,()=>{
      b(0,-.07,0,.6+j*.025,.158,.044,corpo,8);
      for(const d of [-1,1])b((.268+j*.012)*d,-.07,-.025,.034,.162,.02,ouro);
      if(j===5)b(0,-.13,-.028,.726,.046,.014,ouro);
      if(j===2||j===3)b(0,-.07,-.031,.12,.13,.01,0xffda79,0,0,0,.78);
      if(j<5)pano(j+1)
     })
    }
    local(0,.25,-.215,0,0,0,()=>pano(0))
   }
   b(0,-.04,0,.54,.65,.392,corpo,8);b(0,.047,.162,.43,.38,.13,level?0x538698:0x34495c,9);
   for(let i=0;i<3;i++)b(0,.12-i*.11,.228,.43-i*.03,.076,.03,level?aco:0x536673,9);
   b(0,-.231,0,.589,.123,.445,couro,5);b(0,-.23,.242,.152,.112,.035,ouro,9);b(.229,-.222,.215,.17,.19,.13,0xaa6231,8);
   b(0,.227,0,.63,.126,.452,corpo,8);b(0,.207,.252,.125,.125,.062,ouro,9,0,0,.785);
   for(const d of [-1,1]){
    const mao=d===-1,segura=mao&&item;
    const levantar=tipo===2?2.13*prepara+.21*estende:tipo===1?.13*prepara+.99*estende:.68*prepara+.65*estende;
    const giro=tipo===0?-prepara*.68+estende*.87:tipo===1?.35*estende:0;
    local(.384*d,.167,0,segura?-.86-golpe*1.25-levantar:nado?-1.36+d*sin(t*6)*1.15:-bal*d*.74-estende*.81,mao?-golpe*.31+giro:0,nado?d*(.52+.31*cos(t*6)):d*.098,()=>{
     b(0,-.18,0,.219,.45,.23,corpo,8);
     b(0,-.008,0,.29,.172,.32,level?aco:0x535e70,9);
     b(0,.06,0,.235,.076,.29,ouro,9);
     b(0,-.35,0,.248,.183,.264,couro,5);b(0,-.3,0,.257,.054,.273,ouro);
     b(0,-.492,0,.21,.16,.216,pele);
     if(segura){
      const estabilizar=item==='balde'||item==='agua'||item==='tocha';
      const pulso=.86+golpe*2.16+levantar+(tipo===2?estende*1.6+prepara*.23:estende*1.3+prepara*.79);
      local(0,-.51,.03,pulso-(estabilizar?vel*.15:0),0,tipo===0?-prepara*.6+estende*.6:0,()=>ferramenta(item,t,golpe))
     }
    })
   }
   local(0,.655,.022,-.115+sin(t*2.4)*.025-inclinar*.45-(nado?.81:0),bal*.085-torcer*.68+.08*sin(t*1.15+id),0,()=>{
    b(0,0,0,.67,.65,.626,pele);
    b(0,.083,-.186,.714,.58,.37,cabelo,5);
    b(0,.249,0,.73,.238,.7,cabelo,5);
    for(const d of [-1,1]){
     b(.329*d,.047,-.045,.103,.423,.39,cabelo,5);b(.35*d,-.04,.081,.093,.15,.139,pele);
     b(.136*d,.096,.324,.159,.046,.049,cabelo,0,0,0,d*.1);
     const parpado=(t+id*.13)%3.9<.126;
     b(.146*d,-.007,.32,.126,parpado?.024:.13,.047,0xfff2d5);
     b(.133*d,-.008,.351,.079,parpado?.024:.139,.02,0x2d1921);
     if(!parpado)b(.12*d,.029,.366,.03,.039,.014,0xfffbdb);
     if(rat){b(.34*d,.28,0,.31,.349,.15,0x89859a);b(.34*d,.28,.083,.207,.233,.04,0xff958f)}
     if(id===7)b(.338*d,-.185,-.1,.13,.58,.32,cabelo,5);
     if(id===0||pai)b(.107*d,-.161,.338,.194,.067,.087,cabelo,0,0,0,-d*.13)
    }
    b(0,-.089,.344,id===2?.234:.105,.097,id===2?.232:.118,rat?escuro:0xb36b48);
    b(0,-.214,.321,.112,.026,.035,0x732d28);
    if(id===0||pai){
     local(0,.287,-.025,-.146,.04,-.058,()=>{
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
   })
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
  g.t=0;g.ang=atan2(g.x-s.x,g.z-s.z)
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
