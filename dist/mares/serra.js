'use strict';
const ilhas=['Porto do Cacau','Mata do Lápis','Caldeira do Topete','Serra da Fumaça','Farol da Maré'];
const chefes=['Besouro de cobre','Marcos • Traço vivo','Gigante • Pé de brasa','Dedé • Fumacinha','Reeis • Braço da maré'];
const paleta=[0x89cd52,0x49be79,0xde893c,0x6ab3b4,0xb7d570];
const copas=[[0x12644a,0x229751,0x78c631,0xb6e642],[0x135751,0x167669,0x32b06e,0x80d545],[0x79263b,0xc74925,0xeb7428,0xffac35],[0x1f4057,0x206375,0x41999a,0x9ac8ba],[0x633a6a,0xa54e83,0xe66890,0xffa695]];
const passoIlha=76;
const memoria=['Engenho de Edilson','Tinteiro de Jorge','Fornalha de Fred','Fonte de Paulinha','Relógio de Reeis'];
const regioes=x=>limita(round(x/passoIlha),0,4),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const chave=(x,z)=>round(x)+','+round(z),idCasa=(x,z)=>s.sub+':'+chave(x,z);
let revisaoTerreno=0;
let s,cache=new Map(),setores=new Map(),salas=[],pisoMina=new Set(),locais=[],bichos=[],peixes=[],fogos=[],chefao=null;
const localAtual=()=>s.sub?s.sub-1:regioes(s.x);
const centro=i=>({x:i*passoIlha,z:0});
function estrutura(x,z,tipo,nome,i=0,id=0){locais.push({x,z,tipo,nome,i,id})}
let lagoas=[];
function gerar(){
 revisaoTerreno++;
 for(const m of setores.values())limpar(m);
 lagoas=[];setores.clear();cache.clear();locais=[];bichos=[];peixes=[];pisoMina.clear();salas=[];chefao=null;
 const alea=(i,j)=>ruido(i,j,s.seed+s.sub*111);
 if(!s.sub){
  for(let i=0;i<5;i++){
   const x=i*passoIlha;
   estrutura(x-2,0,'npc',['Seu Edilson','Jorge','Fred','Tia Paulinha','Seu Edilson'][i],i,[3,5,6,7,3][i]);
   estrutura(x-5,-3,'casa','Casa da guilda',i);
   estrutura(x-3,-2,'guilda','Guilda dos Cacaueiros',i);
   estrutura(x+2,-2,'bancada','Bancada',i);
   estrutura(x+3,-5,'tenda','Feira',i);
   estrutura(x+11,0,i===4?'farol':'arco',i===4?'Entrar no farol':i?'Arco • '+chefes[i]:'Mina do Porto',i);
   if(!i){estrutura(3,2,'npc','Lucas Sapo',0,4);estrutura(-4,3,'carro','Carro a gás')}
   estrutura(x,3,'braseiro','Descansar na fogueira',i);
   estrutura(x+6,1,'placa','Cais a leste',i);
   for(const [u,v] of [[-2,-3],[2,4],[9,-2],[9,2],[-9,1]])estrutura(x+u,v,'poste','Lampião',i);
   // Clareira de exploração longe da vila, sempre dentro da ilha.
   const sentido=alea(i,36)>.5?1:-1;
   estrutura(x+floor(alea(i,75)*25)-12,sentido*(15+floor(alea(i,79)*6)),'memoria',memoria[i],i);
   if(s.geracao===2){
    // A lagoa e o monumento ficam de lados opostos da estrada.
    const p={x:x+round(alea(i,119)*16-8),z:-sentido*(14+round(alea(i,120)*4)),
     raio:3+alea(i,121)*3,fase:alea(i,122)*6.28};
    lagoas[i]=p;
    for(let j=0;j<3;j++)peixes.push({x:p.x+j-1,z:p.z,baseX:p.x+j-1,baseZ:p.z,id:200+i*3+j,ang:j})
   }
   for(let j=0;j<24;j++){
    const a=j*PI/12,r=31+alea(i,j)*3;
    let fx=x+r*cos(a),fz=(r+4)*sin(a);
    if(terreno(round(fx),round(fz)).agua)peixes.push({x:fx,z:fz,baseX:fx,baseZ:fz,id:i*24+j,ang:a})
   }
  }
 }else{
  const i=s.sub-1;
  function abrir(x,z,w,d){for(let u=x-w;u<=x+w;u++)for(let v=z-d;v<=z+d;v++)pisoMina.add(chave(u,v))}
  function ligar(a,b){
   const x=round(mix(a.x,b.x,.32+alea(b.x,31)*.35));
   abrir(floor((x+a.x)/2),a.z,Math.ceil(abs(x-a.x)/2),1);
   abrir(x,floor((a.z+b.z)/2),1,Math.ceil(abs(b.z-a.z)/2));
   abrir(floor((x+b.x)/2),b.z,Math.ceil(abs(b.x-x)/2),1)
  }
  for(let j=0;j<5;j++){
   const a={x:j*11,z:j&&j<4?floor(alea(j,17)*15)-7:0};
   const r=j===4?7:3+floor(2*alea(j,3));abrir(a.x,a.z,r,r);
   if(j)ligar(salas[j-1],a);
   salas.push(a);
   for(const d of [-1,1])estrutura(a.x-2,a.z+d*(r-1),'poste','Chama de cobre',i);
   if(j<4){
    const lado=alea(j,16)>.5?1:-1;
    abrir(a.x,a.z+lado*5,1,5);abrir(a.x,a.z+lado*10,3,3);
    estrutura(a.x,a.z+lado*11,'bau','Baú da mina',i,j);
    for(let k=-2;k<=2;k+=2)estrutura(a.x+k,a.z+lado*9,k?'ferro':'cristal',k?'Minério de ferro':'Cristal de maré',i);
    if(j)for(let n=0;n<2;n++)inimigo(a.x+1+n,a.z-1+n*2,j*3+n,false)
   }
  }
  estrutura(-1,0,'saida','Voltar à superfície',i);
  if(i===4)for(let j=0;j<3;j++)estrutura(salas[j+1].x,salas[j+1].z,'runa','Runa de '+herois[j],i,j);
  estrutura(44,0,'altar',i===4?'Alavanca da maré':'Coração do arco',i);
 }
 cache.clear()
}
function terreno(x,z){
 const k=chave(x,z);
 if(cache.has(k))return cache.get(k);
 const a={x,z,i:s.sub?s.sub-1:regioes(x),y:0,tipo:'grama',obj:'',agua:false};
 const n=(m=0)=>ruido(x,z,s.seed+m*401+s.sub);
 if(s.sub){
  a.parede=!pisoMina.has(k);a.tipo='piso';a.y=a.parede?2+n()*.64:0;
  if(a.parede){
   a.borda=false;
   for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(pisoMina.has(chave(x+u,z+v)))a.borda=true
  }
 }else{
  const i=a.i,u=x-i*passoIlha,f=s.seed%113;
  const lago=lagoas[i];
  const margem=lago?hypot(x-lago.x,(z-lago.z)*1.18)+.56*sin(x*.81+z*.46+lago.fase)-lago.raio:Infinity;
  const recorte=lago?min(1,max(0,(abs(z)-8)/10))*(sin(u*.28+lago.fase)*2.6+sin(z*.61+f)*1.4):0;
  const rad=recorte+hypot(u,z*.87)+1.32*sin(z*.43+f+i*2)+.84*cos(u*.57+f)+.44*sin((x+z)*.86+f);
  const praia=rad>25.6||margem<1.36;
  const trilha=abs(z)<1.42||abs(u)<1.15&&abs(z)<9;
  const m=locais.find(l=>l.tipo==='memoria'&&l.i===i);
  const clareira=m&&hypot(m.x-x,m.z-z)<4.25;
  const vila=clareira||abs(u)<7&&abs(z)<7||abs(z)<3&&abs(u-11)<3;
  const relevo=sin(x*.26+f)*.85+cos(z*.23+i)*.79+sin(z*.42+x*.23+f*.37)*.3;
  if(lago&&margem<0&&!vila&&!trilha){a.agua=true;a.tipo='agua';a.y=-.54}
  else if(rad>28.3&&!clareira){a.tipo='agua';a.agua=true;a.y=rad<30?-.47:-1.1}
  else{
   a.tipo=praia?'areia':trilha?'trilha':'grama';
   a.y=praia?.02:vila||trilha?.42:.42+.43*max(0,min(floor(1.5+relevo*2.2),floor((25.7-rad)*.58)));
   if(!trilha&&!praia&&!vila){
    const mata=cos(z*.28+f)+sin(x*.25+f)>.01;
    // Distribuição estável entre setores. Só um tronco por vizinhança imediata.
    const tronco=n(2);
    let abre=tronco<(mata?.36:.022)&&abs(z)>2;
    for(let u=-1;abre&&u<=1;u++)for(let v=-1;v<=1;v++)
     if(ruido(x+u,z+v,s.seed+802)<tronco)abre=false;
    if(abre)a.obj='arvore';
    else if(n(6)<(mata?.056:.019))a.obj=n(12)<.21?'ferro':'pedra'
   }
   if(!praia&&[[-5,1],[5,-3],[-1,-6],[-6,4],[0,9],[9,6],[-7,-4]].some(([cx,cz])=>cx===u&&cz===z))a.obj='arvore';
   if((u===4||u===5)&&z===3)a.obj='pedra'
  }
 }
 const l=locais.find(b=>b.x===x&&b.z===z);
 if(l){a.obj=l.tipo;a.local=l}
 const mudanca=s.edicoes[idCasa(x,z)];
 if(mudanca!==undefined){
  a.obj=mudanca;
  if(mudanca==='ponte'){a.y=.11;a.agua=false}
 }
 if(a.obj==='bloco'){a.camadas=s.pilhas[idCasa(x,z)]||1;a.y+=.72*a.camadas}
 cache.set(k,a);return a
}
const cel=(x,z)=>terreno(round(x),round(z));
function editar(x,z,tipo){
 revisaoTerreno++;
 s.edicoes[idCasa(x,z)]=tipo;cache.delete(chave(x,z));
 const k=chave(floor(x/8),floor(z/8));
 if(setores.has(k)){limpar(setores.get(k));setores.delete(k)}
}
// Copa arredondada, mata com cipós, labaredas, patamares da serra e leque do farol.
const portes=[
 {altura:4.1,raio:1.07,largura:1.48,espessura:.94,ponta:.88},
 {altura:5.1,raio:1.21,largura:1.48,espessura:1.13,ponta:1.08},
 {altura:4.3,raio:.87,largura:1.13,espessura:1.46,ponta:1.68},
 {altura:4.9,raio:1.14,largura:1.66,espessura:.57,ponta:1.5},
 {altura:4.4,raio:1.4,largura:1.48,espessura:.72,ponta:.57}
];
function arvore(a){
 const {x,z,i}=a,n=ruido(x,z,s.seed),p=portes[i],folha=copas[i],b=cubo;
 // Cacaueiros jovens na frente da praça, inclusive os de (0,9) e (9,6).
 // Mantêm tronco, frutos, colisão e ponto de contato do machado.
 const u=x-i*passoIlha,jovem=z>=3&&z<=12&&u>=-1&&u<=13&&abs(u-z)<=9;
 const h=jovem?2.15+n*.16-min(.51,max(0,a.y-.85)*.48):p.altura+n*1.97;
 b(0,h*.5,0,.438,h,.445,0x79422a,5);
 b(0,.37,0,.59,.93,.59,0x814632,5);
 for(let j=0;j<4;j++){
  const r=ruido(x,z,s.seed+143+j);
  const raio=jovem?.42:p.raio*(.84+r*.3),larg=jovem?.62:p.largura*(1.1-r*.21);
  const esp=jovem?.38:p.espessura*(.84+r*.32);
  const y=h-(jovem?.48:1.85)+j*(jovem?.06:i===3?.44:.26);
  const subida=jovem?.36:.57+r*.44;
  local(0,0,0,0,j*PI/2+n*PI,0,()=>{
   b(.29,.14,0,.55,.2,.16,0x67382b,5,0,0,-.45);
   // A bifurcação acompanha a altura e o alcance de cada galho.
   b(raio/2,y+subida/2,0,.175,hypot(raio,subida),.18,0x754330,5,0,0,-atan2(raio,subida));
   const v=y+subida;
   if(!jovem)b(raio*.76,v-.18,.22,.135,.73,.13,0x854827,5,.84);
   b(raio,v+.34*esp,0,larg,esp,larg*.89,folha[j%2],7,0,0,0,.08);
   b(raio*.96,v+.99*esp,.06,larg*.78,esp*.48,larg*.72,folha[2],7,0,0,0,.11);
   if(!jovem){
    b(raio+larg*.43,v+.53*esp,-.22,larg*.48,esp*.57,.67,folha[1+j%2],7,0,0,0,.13);
    if((i===1&&j%2===0)||(i===0&&j===0)){
     const queda=.85+r*1.24;
     b(raio+.29,v-queda*.46,.46,.13,queda,.13,folha[0],7,0,0,.06,.15)
    }
   }
   b(.31,jovem?1+.13*j:1.15+j*.31,0,.23,.49,.21,j%2?0xe77c25:0xffbe33,13,0,0,-.35)
  })
 }
 const w=jovem?.83:i===2?1.43:1.94,topo=jovem?.38:p.ponta;
 b(0,h+.16*topo,0,w,topo*1.23,w,folha[1],7,0,0,0,.08);
 b(.03,h+.91*topo,0,w*.83,topo*.58,w*.8,folha[2],7,0,0,0,.13);
 b(-.08,h+1.3*topo,0,w*.57,topo*.27,w*.53,folha[3],7,0,0,0,.16)
}
function casinha(pequena=false){
 const b=cubo,r=pequena?1.1:1.65;
 b(0,.14,0,r*2+.3,.33,r*1.7,0x6f747d,11);
 b(0,1.28,0,r*2,2.03,r*1.54,0xffd49c,11);
 for(const d of [-1,1]){
  for(const k of [-1,1])b(r*d,1.34,k*r*.77,.19,2.32,.19,couro,5);
  b(d*r,1.34,0,.13,.98,1.1,couro,6);b(d*(r+.057),1.34,0,.09,.76,.91,0xffb849,14);
  b(d*(r+.138),1.34,0,.065,.07,1,couro);b(d*(r+.138),1.34,0,.065,.85,.076,couro);
  for(let i=0;i<6;i++){
   const x=(r+.35)*(1-i/6);
   b(d*x,2.39+i*.221,0,(r+.38)/6+.11,.287,r*1.84+.46, i%2?0x176c82:0x258791,10);
   for(const k of [-1,1])b(d*x,2.39+i*.221,k*(r*.92+.25),.44,.29,.16,0xe69240,6)
  }
  b(d*.73,1.06,r*.81,.139,1.74,.168,couro,5)
 }
 b(0,3.69,0,.45,.22,r*2+.54,0xffb146,10);
 b(0,1.09,r*.8,1.29,1.74,.17,0x95402b,6);b(.39,1,r*.8+.133,.119,.119,.1,ouro);
 b(0,1.52,r*.8+.12,.48,.48,.053,0xffc856,14,0,0,.78);
 b(.8,3.34,-.63,.57,1.53,.58,0x985242,11);b(.8,4.12,-.63,.72,.18,.7,0x563635,4)
}
function marco(a){
 const b=cubo,o=a.obj,j=a.i;
 if(o==='arvore')arvore(a);
 if(o==='casa'||o==='abrigo')casinha(o==='abrigo');
 if(o==='memoria'){
  const corLuz=[0xffcd56,0x66f19b,0xff542d,0x5fedff,0xff8dd1][j];
  for(let k=0;k<8;k++){
   const a=k*PI/4,raio=2.58,h=k%2?.43:1.53;
   local(sin(a)*raio,0,cos(a)*raio,0,a,0,()=>{
    b(0,h/2,0,.6,h,.64,0x657180,11);
    b(0,h,0,.73,.14,.73,ouro,9);b(0,h+.16,0,.39,.24,.39,corLuz,14)
   })
  }
  b(0,.19,0,1.68,.38,1.68,0x4c566b,11);b(0,.52,0,1.23,.29,1.23,ouro,9);
  if(j===0||j===4)for(let k=0;k<12;k++){
   const a=k*PI/6;
   b(sin(a)*.95,1.75+cos(a)*.95,0,.51,.24,.23,k%3?couro:corLuz,6,0,0,-a)
  }
  if(j===3)b(0,.63,0,1.8,.18,1.8,corLuz,12);
  for(let k=-1;k<=1;k++)b(k*.4,1.01+(k?0:.38),0,.39,k?.85:1.59,.39,corLuz,14,0,.7,-k*.38)
 }
 if(o==='carro'){
  b(0,.48,0,1.53,.62,2.72,0xc03524,9);b(0,1,-.26,1.4,.68,1.46,0x2e6073,9);
  b(0,1.4,-.26,1.55,.15,1.57,0xe7512c,9);
  for(const d of [-1,1]){
   for(const v of [-1,1])b(d*.75,.34,.86*v,.26,.62,.61,escuro,4);
   b(.49*d,.61,1.36,.27,.25,.1,0xffce7a,14);b(.68*d,1,.41,.09,.76,.09,brasa)
  }
  b(0,.29,1.44,1.59,.15,.18,aco,9)
 }
 if(o==='tenda'){
  for(const d of [-1,1])for(const v of [-1,1])b(1.1*d,1,.63*v,.13,2,.14,couro,5);
  for(let i=-3;i<=3;i++)b(i*.41,2,0,.41,.18,2.14,i%2?0xd83236:0xffedbf,8,.17);
  b(0,.45,0,2.53,.85,1.33,0xad5e32,6);
  for(let i=-3;i<=3;i++)b(i*.32,.99,0,.26,.28,.62,i%2?0xf59c36:0x80b93c,7)
 }
 if(o==='bancada'||o==='mesa'||o==='guilda'||o==='placa'){
  const tab=o==='guilda'||o==='placa';
  for(const d of [-1,1])b(d*.55,.43,0,.15,.85,tab?.16:.62,couro,5);
  if(tab){
   b(0,1.03,0,1.62,.97,.15,0x80462b,6);b(0,1.59,0,1.74,.15,.4,0x236579,10);
   for(let u=-1;u<=1;u++)b(.424*u,1.08,.104,.34,.57,.04,0xffe4aa,8,0,0,u*.13)
  }else{
   b(0,.86,0,1.6,.18,.97,0xbc7138,6);b(.4,1.08,0,.47,.24,.5,ferro,9);
   b(.4,1.24,0,.73,.12,.55,aco,9);b(-.42,1,.1,.4,.102,.31,ouro)
  }
 }
 if(['arco','saida','farol'].includes(o)){
  if(o==='farol'){
   for(let i=0;i<6;i++)b(0,.7+i*1.16,-1,3.45-i*.32,1.17,3.5-i*.32,i%2?0xc74a38:0xffebc5,11);
   b(0,7.21,-1,2.74,.36,2.74,ferro,9);b(0,8,-1,1.54,1.51,1.5,0xffdd84,14);b(0,8.96,-1,2.5,.48,2.5,brasa,10)
  }
  for(const d of [-1,1]){
   for(let k=0;k<5;k++)b(0,k*.55+.29,d*1.4,.79,.54,k%2?.68:.85,k%2?0x77728a:0x595978,11);
   b(0,2.82,d*1.25,.94,.25,1,ouro,9)
  }
  b(0,3.17,0,1,.52,3.83,0x40475d,11);
  b(0,3.29,0,1.09,.7,.72,copas[j][3],14,.79);
  b(0,.12,0,1.25,.22,3.6,0x696073,11)
 }
 if(o==='ferro'||o==='pedra'||o==='cristal'){
  b(0,.27,0,.79,.64,.83,0x667285,4);
  for(let k=0;k<6;k++){
   const ang=k*1.047;
   b(.32*cos(ang),.56,.31*sin(ang),.23,k%2?.51:.79,.24,o==='ferro'?0xce8752:o==='cristal'?0x5eeeec:0x8b939b,o==='cristal'?14:9,.47*sin(ang),0,-.43*cos(ang))
  }
 }
 if(o==='poste'||o==='tocha'){
  b(0,.76,0,.113,1.59,.126,couro,5);b(0,1.54,0,.34,.25,.35,ferro,9);b(0,1.61,0,.38,.06,.39,ouro,9)
 }
 if(o==='braseiro')for(let j=0;j<8;j++)b(.46*sin(j*.785),.14,.46*cos(j*.785),.38,.28,.36,0x735545,4);
 if(o==='bau')desenharBau(0);
 if(o==='runa'||o==='altar'){
  b(0,.16,0,1.29,.32,1.29,ferro,11);
  b(0,.46,0,.65,.29,.68,ouro,9);b(0,.94,0,.48,.51,.46,o==='altar'?0xffbb4e:[0xff6548,0x35e9c2,0xbb68ff][a.local.id],14,.79,.1,.79)
 }
 if(o==='agua')b(0,.05,0,1,.11,1,0x24bedc,12)
}
const campos=[
 [0x448c39,0xb7d94b,0xff634c,0xffce3b],
 [0x17694d,0x7bcc5a,0xf597df,0xfff2cf],
 [0x9a482b,0xffb43d,0xff4533,0xffeb85],
 [0x276c71,0x8bd4be,0x92dcff,0xe5d5ff],
 [0x537541,0xd6e872,0xff6790,0xfff4de]
];
const encostas=[0x756055,0x58595a,0x653b42,0x516074,0x886865];
function relva(a,n){
 const {x,z,y,i}=a,c=campos[i],r=ruido(x,z,s.seed+603);
 const u=x+.48*(r-.5),v=z+.23*cos(x+z),h=.19+.21*r;
 for(const d of [-1,1]){
  cubo(u+d*.067,y+h*.41,v+d*.052,.083,h,.13,d<0?c[0]:c[1],7,0,r,-d*.56,.053)
 }
 if(n<.114){
  const flor=c[2+(sin(x*.71)+cos(z*.46)>0?1:0)];
  cubo(u,y+h*.5,v,.048,h,.048,c[0],7,0,0,0,.06);
  cubo(u,y+h,v,.29,.104,.18,flor,7,0,r,0,.074);
  cubo(u,y+h,v,.17,.102,.29,flor,7,0,r,0,.074);
  cubo(u,y+h+.061,v,.112,.077,.112,0xffe077,7,0,r,0,.074)
 }
}
function caminho(a,n){
 const {x,y,z,i}=a,u=x-i*passoIlha;
 // Filetes de areia e pedrinhas seguindo as margens da encruzilhada.
 const lateral=abs(z)>1,beira=lateral?u:z;
 if(beira&&n<.52){
  const dx=lateral?beira*.37:0,dz=lateral?0:beira*.37;
  cubo(x+dx,y+.005,z+dz,.58+n*.6,.016,.22,0xe8b977,3,0,lateral?PI/2:0);
  cubo(x+dx*.6,y+.028,z+dz*.6,.17,.067,.12,0xad7649,4,0,n*6)
 }else if(n<.31){
  for(let k=0;k<3;k++)cubo(x+.24*cos(k*2.3+x),y+.015,z+.31*sin(k*2.3+z),.1+.052*k,.023,.099,k===2?0xf6ce8c:0xb77f49,3,0,k*.2)
 }
}
function desenharCelula(a){
 const {x,z,y,i,tipo,obj}=a;
 if(a.parede&&!a.borda)return;
 const n=ruido(x,z,s.seed),b=cubo;
 if(a.agua){
  b(x,y-.15,z,1.001,.3,1.001,y>-.6?0xb9c994:0x157986,3);
  if(n<.14)b(x,y+.08,z,.24,.29,.23,0xe58060,7)
  return
 }
 const tom=tipo==='piso'?0x524a66:tipo==='areia'?0xffdc9e:tipo==='trilha'?0xd7a566:paleta[i];
 const variacao=cor.set(tom).multiplyScalar(.91+n*.15).getHex();
 if(a.parede){
  b(x,y*.5-.18,z,1,y+.36,1,n<.5?0x514764:0x403957,11);
  if(n<.14)b(x,y,z,.8,.26,.81,0x624b70,4);return
 }
 const baseY=y-(a.camadas||0)*.72;
 b(x,baseY-.12,z,1.001,.24,1.001,variacao,tipo==='piso'?15:tipo==='grama'?1:3);
 if(!s.sub){
  b(x,baseY*.5-.66,z,1,baseY+.86,1,i===2?0x943e36:0x98573b,2);
  if(baseY>.82)b(x,(baseY-1.84)/2,z,1.004,baseY+.58,1.004,encostas[i],4)
 }
 if(obj==='ponte')b(x,y-.07,z,1,.21,1,0xc98046,6);
 if(obj==='bloco')for(let k=0;k<a.camadas;k++){
  const p=acabamentos[s.cores[idCasa(x,z)]?.[a.camadas-1-k]]||acabamentos[0];
  b(x,y-.36-k*.72,z,1,.72,1,p[1],p[2])
 }
 if(obj)local(x,y,z,0,0,0,()=>marco(a));
 else if(tipo==='grama'&&n<.24+.17*sin(x*.69+z*.52))relva(a,n);
 else if(tipo==='trilha')caminho(a,n);
 else if(n<.19)b(x+.23,y+.018,z,.19,.057,.14,0xbd9263,4)
}
function vizinhanca(raio){
 const x0=floor((s.x-raio)/8),x1=floor((s.x+raio)/8),z0=floor((s.z-raio)/8),z1=floor((s.z+raio)/8);
 for(const [k,m] of setores)if(m.u<x0||m.u>x1||m.v<z0||m.v>z1){limpar(m);setores.delete(k)}
 for(let u=x0;u<=x1;u++)for(let v=z0;v<=z1;v++){
  const k=chave(u,v);if(setores.has(k))continue;
  const m=iniciarLote(4608);m.u=u;m.v=v;m.frustumCulled=true;setores.set(k,m);
  preencher(m,()=>{for(let x=u*8;x<u*8+8;x++)for(let z=v*8;z<v*8+8;z++)desenharCelula(terreno(x,z))})
 }
}
