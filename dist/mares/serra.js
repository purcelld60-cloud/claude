'use strict';
const ilhas=['Porto do Cacau','Mata do Lápis','Caldeira do Topete','Serra da Fumaça','Farol da Maré'];
const chefes=['Besouro de cobre','Marcos • Traço vivo','Gigante • Pé de brasa','Dedé • Fumacinha','Reeis • Braço da maré'];
const paleta=[0x89cd52,0x49be79,0xde893c,0x6ab3b4,0xb7d570];
const copas=[[0x12644a,0x229751,0x78c631,0xb6e642],[0x135751,0x167669,0x32b06e,0x80d545],[0x79263b,0xc74925,0xeb7428,0xffac35],[0x1f4057,0x206375,0x41999a,0x9ac8ba],[0x633a6a,0xa54e83,0xe66890,0xffa695]];
const passoIlha=76;
const memoria=['Engenho de Edilson','Tinteiro de Jorge','Fornalha de Fred','Fonte de Paulinha','Relógio de Reeis'];
const regioes=x=>limita(round(x/passoIlha),0,4),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const chave=(x,z)=>round(x)+','+round(z),zona=()=>s.expedicao?'gruta'+s.expedicao.k:s.sub,idCasa=(x,z)=>zona()+':'+chave(x,z);
let revisaoTerreno=0;
let s,cache=new Map(),setores=new Map(),salas=[],pisoMina=new Set(),locais=[],bichos=[],peixes=[],fogos=[],chefao=null;
const localAtual=()=>s.sub?s.sub-1:continental()?regiaoDe(s.x,s.z):regioes(s.x);
const centro=i=>continental()?s.cidades[i]:{x:i*passoIlha,z:0};
function estrutura(x,z,tipo,nome,i=0,id=0){locais.push({x,z,tipo,nome,i,id})}
let lagoas=[];
// Somente os grupos dos setores residentes. A chave original continua
// identificando o peixe que já existia antes de formarmos os cardumes.
const cardumes=new Map();
function gerar(){
 revisaoTerreno++;cardumes.clear();
 for(const m of setores.values())limpar(m);
 lagoas=[];setores.clear();cache.clear();locais=[];bichos=[];peixes=[];pisoMina.clear();salas=[];chefao=null;
 if(!s.sub&&continental()){abrirContinentes();renovarRegiao();return}
 const alea=(i,j)=>ruido(i,j,s.seed+s.sub*111+(s.expedicao?.sal||0));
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
  if(s.expedicao){
   const e=s.expedicao;
   for(let j=1;j<=3;j++){
    const a=salas[j],b=salas[j+1],d=(j%2?1:-1)*(e.tema%2?1:-1);
    const q={x:a.x+6,z:d*(14+floor(alea(j,307)*9))};
    ligar(a,q);ligar(q,b);abrir(q.x,q.z,3+j%2,4);
    estrutura(q.x,q.z,j===2?'runa':'bau',j===2?'Girar o selo':'Arca dos tropeiros',i);
    inimigo(q.x-1,q.z+2,60+j,false)
   }
  }else if(i===4)for(let j=0;j<3;j++)estrutura(salas[j+1].x,salas[j+1].z,'runa','Runa de '+herois[j],i,j);
  estrutura(44,0,'altar',i===4?'Alavanca da maré':'Coração do arco',i);
 }
 cache.clear()
}
function terreno(x,z){
 const k=chave(x,z);
 if(cache.has(k))return cache.get(k);
 const a={x,z,i:s.sub?s.sub-1:continental()?regiaoDe(x,z):regioes(x),y:0,tipo:'grama',obj:'',agua:false};
 const n=(m=0)=>ruido(x,z,s.seed+m*401+s.sub);
 if(s.sub){
  a.parede=!pisoMina.has(k);
  if(!a.parede&&s.expedicao&&abs(z)>6&&x%11!==0&&abs(x%11-6)>1&&campo(x,z,6,303+s.expedicao.sal)>.59)a.fluxo=s.expedicao.tema%3+1;
  a.tipo='piso';a.y=a.parede?2+n()*.64:0;
  if(a.parede){
   a.borda=false;
   for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(pisoMina.has(chave(x+u,z+v)))a.borda=true
  }
 }else if(continental())continente(a);
 else{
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
 const l=continental()&&!s.sub?indiceLocal.get(k):locais.find(b=>b.x===x&&b.z===z);
 if(l){a.obj=l.tipo;a.local=l}
 const mudanca=s.edicoes[idCasa(x,z)];
 if(mudanca!==undefined){
  a.obj=mudanca;
  if(mudanca==='ponte'){a.y=.11;a.agua=false}
 }
 if(a.material&&(mudanca!==undefined||l||a.obj!=='pedra'))delete a.material;
 if(a.obj==='bloco'){a.camadas=s.pilhas[idCasa(x,z)]||1;a.y+=.72*a.camadas}
 if(livreCampo())campoLocal(a);
 cache.set(k,a);return a
}
const cel=(x,z)=>s.dentro?camada(x,z):terreno(round(x),round(z));
function editar(x,z,tipo){
 revisaoTerreno++;
 s.edicoes[idCasa(x,z)]=tipo;cache.delete(chave(x,z));
 retirarSetores(x,z)
}
// Um corte na divisa também expõe o flanco da coluna vizinha.
// Não descartar os dados de jogo nem reconstruir vizinhos diagonais.
function retirarSetores(x,z){
 const u=floor(x/8),v=floor(z/8);
 function retirar(i,j){
  const k=chave(i,j),m=setores.get(k);
  if(m){limpar(m);setores.delete(k)}
 }
 retirar(u,v);
 if(!serrano()||s.sub)return;
 for(const [dx,dz] of viz4){
  const i=floor((x+dx)/8),j=floor((z+dz)/8);
  if(i!==u||j!==v)retirar(i,j)
 }
}
// Copa arredondada, mata com cipós, labaredas, patamares da serra e leque do farol.
const portes=[
 {altura:4.1,raio:1.07,largura:1.48,espessura:.94,ponta:.88},
 {altura:5.1,raio:1.21,largura:1.48,espessura:1.13,ponta:1.08},
 {altura:4.3,raio:.87,largura:1.13,espessura:1.46,ponta:1.68},
 {altura:4.9,raio:1.14,largura:1.66,espessura:.57,ponta:1.5},
 {altura:4.4,raio:1.4,largura:1.48,espessura:.72,ponta:.57}
];
// Uma única árvore em balanço. Conservar a pose de repouso, nunca acumular
// rotações. Usar as mesmas matrizes no desenho da cena e nas sombras.
function moverCopa(restaurar=false){
 const c=gestos.copa;if(!c)return;
 const {m,k,inicio,pose,x,y,z}=c,t=s.tempo-c.t;
 if(setores.get(k)!==m){gestos.copa=null;return}
 const matriz=m.instanceMatrix;
 if(restaurar||t<0||t>=.42){
  matriz.array.set(pose,inicio*16);gestos.copa=null
 }else{
  const angulo=c.forca*sin(t*23)*(1-rampa(0,.42,t));
  const giro=new T.Matrix4().makeRotationAxis(c.eixo,angulo);
  const raiz=new T.Matrix4().makeTranslation(x,y,z).multiply(giro).multiply(temp.makeTranslation(-x,-y,-z));
  for(let j=0;j<pose.length;j+=16)m.setMatrixAt(inicio+j/16,temp.fromArray(pose,j).premultiply(raiz))
 }
 matriz.addUpdateRange?.(inicio*16,pose.length);
 matriz.needsUpdate=true
}
function sacudirCopa(a,g){
 moverCopa(true);
 const {x,y,z}=a,u=floor(x/8),v=floor(z/8),k=chave(u,v),m=setores.get(k);
 if(!m?.faixas)return;
 const i=(x-u*8)*8+z-v*8,fim=m.faixas[i+1],mat=m.instanceMatrix.array;
 // Na coluna da árvore, o terreno precede o primeiro tronco.
 const dados=m.geometry.attributes.dados;
 let inicio=m.faixas[i];
 while(inicio<fim&&dados.getX(inicio)!==5)inicio++;
 if(inicio===fim)return;
 const forte=g.regra?.uso==='machado'&&!g.mao&&g.forca>1;
 if(a.hp>0)gestos.copa={m,k,x,y,z,inicio,t:s.tempo,pose:mat.slice(inicio*16,fim*16),
  eixo:new T.Vector3(cos(g.ang),0,-sin(g.ang)),forca:forte?.053:.027};
 const fontes=[];
 for(let j=inicio;j<fim;j++)if(dados.getX(j)===7)fontes.push(j);
 if(!fontes.length)return;
 const soltas=gestos.folhas,n=round((a.hp<=0?6:forte?4:2)*(s.ajustes?.particulas??1));
 for(let j=0;j<n&&soltas.length<12;j++){
  const r=ruido(x+gestos.minerar,z+j,s.seed),f=fontes[floor(r*fontes.length)%fontes.length];
  m.getColorAt(f,cor);
  soltas.push({x:mat[16*f+12],y:mat[16*f+13]-.32,z:mat[16*f+14],t:s.tempo,ang:r*2*PI,
   tom:cor.getHex(),sub:s.sub,vel:1.8+r*1.4})
 }
 if(forte||a.hp<=0||gestos.minerar%3===1)somCurto('folhagem')
}
function folhasDoCorte(){
 const lista=gestos.folhas;
 for(let i=lista.length-1;i>=0;i--){
  const a=lista[i],t=s.tempo-a.t,f=t*5+a.ang;
  const x=a.x+.47*t+.24*(sin(f)-sin(a.ang)),z=a.z+.38*t*cos(a.ang);
  const y=a.y-t*a.vel+.09*(sin(f*2)-sin(a.ang*2));
  if(t<0||t>=2.7||a.sub!==s.sub||s.dentro||y<=cel(x,z).y){lista.splice(i,1);continue}
  const d=.18*(1-rampa(2,2.7,t))*(emPrimeira()?rampa(.43,1.1,cam.position.distanceTo(vet.set(x,y,z))):1);
  if(d>.005)cubo(x,y,z,d,d*.19,d*.59,a.tom,8,.74*cos(f),f*.62,sin(f))
 }
}

function arvore(a){
 const {x,z}=a,i=a.familia??a.i,n=ruido(x,z,s.seed),p=portes[i],b=cubo;
 const folha=a.bioma===21?[0x477d38,0x6eaa38,0xb5d242,0xdfea6c]:a.bioma===9?[0x195945,0x187556,0x58b441,0x9bce3d]:copas[i];
 // Cacaueiros jovens na frente da praça, inclusive os de (0,9) e (9,6).
 // Mantêm tronco, frutos, colisão e ponto de contato do machado.
 const u=x-i*passoIlha,jovem=!continental()&&z>=3&&z<=12&&u>=-1&&u<=13&&abs(u-z)<=9;
 const h=a.bioma===18?8+2*n:jovem?2.15+n*.16-min(.51,max(0,a.y-.85)*.48):p.altura+n*1.97;
 if(a.bioma!=null&&arvoreEspecial(a,n,h))return;
 b(0,h*.5,0,.438,h,.445,a.bioma===21?0xfff3df:0x79422a,5);
 if(a.bioma===21)for(let q=0;q<7;q++)b(0,.35+q*h/7,0,.448,.086,.452,0x433c43,5);
 if([5,17].includes(a.bioma))for(let q=0;q<5;q++)local(0,0,0,0,q*1.257,0,()=>b(.55,.47,0,.2,1.61,.22,0x513937,5,0,0,.76));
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
   if(!serrano()||[0,2,9,18].includes(a.bioma))b(.31,jovem?1+.13*j:1.15+j*.31,0,.23,.49,.21,j%2?0xe77c25:0xffbe33,13,0,0,-.35)
  })
 }
 const w=jovem?.83:i===2?1.43:1.94,topo=jovem?.38:p.ponta;
 b(0,h+.16*topo,0,w,topo*1.23,w,folha[1],7,0,0,0,.08);
 b(.03,h+.91*topo,0,w*.83,topo*.58,w*.8,folha[2],7,0,0,0,.13);
 b(-.08,h+1.3*topo,0,w*.57,topo*.27,w*.53,folha[3],7,0,0,0,.16)
}
function casinha(pequena=false,estilo=0){
 const telha=[[0x176c82,0x258791],[0x9e3d2c,0xc75b34],[0x42507a,0x5d719b],[0x5f6338,0x83834b]][estilo];
 const b=cubo,r=pequena?1.1:1.65;
 b(0,.14,0,r*2+.3,.33,r*1.7,0x6f747d,11);
 b(0,1.28,0,r*2,2.03,r*1.54,0xffd49c,11);
 for(const d of [-1,1]){
  for(const k of [-1,1])b(r*d,1.34,k*r*.77,.19,2.32,.19,couro,5);
  b(d*r,1.34,0,.13,.98,1.1,couro,6);b(d*(r+.057),1.34,0,.09,.76,.91,0xffb849,14);
  b(d*(r+.138),1.34,0,.065,.07,1,couro);b(d*(r+.138),1.34,0,.065,.85,.076,couro);
  for(let i=0;i<6;i++){
   const x=(r+.35)*(1-i/6);
   b(d*x,2.39+i*.221,0,(r+.38)/6+.11,.287,r*1.84+.46, telha[i%2],10);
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
 if(o==='estacao')modeloPosto(a.local.id);
 if(o==='casa'||o==='abrigo')casinha(o==='abrigo',a.local?.estilo||0);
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
  if(o!=='cristal'){
   b(-.14,.61,-.092,.472,.19,.513,0x808c9d,4);
   b(.21,.18,.16,.493,.368,.633,0x87929d,4);
   if(a.material||s.geracao>=9&&o==='ferro')afloramento(a);
   else if(o==='ferro')for(let j=0;j<3;j++){
    b(.393,.29+j*.113,-.219+j*.091,.041,.105,.164,0xe69055,9);
    b(-.201+.112*j,.711,-.14+.07*(j%2),.109,.031,.128,0xf6ae70,9)
   }
   return
  }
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
// A altura da peça permite que o shader dobre a flor inteira a partir
// de um único pé. As pétalas compartilham a mesma raiz mesmo rotacionadas.
function florDoCampo(h,tom,folha,r){
 const raio=.135+.046*r;
 cubo(0,h*.5,0,.048,h,.047,folha,28,0,0,0,1+h*.5);
 cubo(0,h,0,raio*2,.073,raio*.86,tom,8,0,0,0,1+h);
 cubo(0,h,0,raio*.84,.085,raio*2,tom,8,0,0,0,1+h);
 cubo(0,h+.051,0,.087,.07,.087,r>.46?0xffc42f:0xff9922,13,0,0,0,1+h+.051)
}
function relva(a,n){
 const {x,z,y,i}=a,c=campos[i],r=ruido(x,z,s.seed+603);
 const u=x+.48*(r-.5),v=z+.23*cos(x+z),h=.19+.21*r;
 for(const d of [-1,1]){
  cubo(u+d*.067,y+h*.41,v+d*.052,.083,h,.13,d<0?c[0]:c[1],28,0,r,-d*.56,1+h*.41)
 }
 if(n<.114){
  const flor=c[2+(sin(x*.71)+cos(z*.46)>0?1:0)];
  local(u,y,v,0,r,0,()=>florDoCampo(h,flor,c[0],r))
 }
}
function caminho(a,n){
 const {x,y,z,i}=a,u=x-i*passoIlha;
 if(continental()){if(n<.32)cubo(x+.25*cos(n*71),y+.01,z+.26*sin(n*97),.23,.025,.12,0xc09058,3,0,n*8);return}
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
// A neve se acumula em línguas no lado úmido e deixa lajes à mostra
// nas cristas secas. Usar dados da geografia original, sem consultar
// os vizinhos construídos nem alterar a altura física dos degraus.
function mantoDaSerra(x,z,g){
 const faixa=campo(x+g.y*.21,z,11,986),vento=campo(x,z,4,987);
 const frio=g.y-19-12*g.calor;
 const carga=.57*faixa+.43*vento+.22*(g.umidade-.5)-.14*(g.erosao-.5);
 const neve=g.b===8?carga<.29?0:carga<.48?1:2:frio>-5&&carga>.65?1:0;
 const laje=faixa>.52?0x8794a6:0x797e91;
 return {neve,topo:neve===2?0xe3f4fc:neve===1?0xb3cde1:laje,
  base:neve===2?0x91abc5:neve===1?0x768ba9:0x606a7f,
  fundo:faixa>.52?0x6c7790:0x756f80}
}
// Manchas submersas em coordenadas globais. Os ramos mais altos
// continuam abaixo do vale da onda e as clareiras deixam o fundo à vista.
function jardimMarinho(x,z,fundo,n){
 const altura=-.34-fundo;
 const faixa=campo(x,z,8,743),calor=campo(x,z,86,6);
 if(altura<.22||faixa<.33||n>min(.43,(faixa-.33)*.91))return;
 const giro=ruido(x,z,s.seed+241)*PI;
 const coral=calor>.44&&faixa>.54&&n<.16;
 const tom=coral?(n<.07?0xff9873:0xf0b159):0x238872;
 local(x,fundo,z,0,giro,0,()=>{
  if(coral){
   cubo(0,.044,0,.42,.111,.33,0x6d7581,4);
   for(let j=-1;j<=1;j++){
    const h=min(altura,.28+.14*cos(j*2+giro));
    cubo(j*.122,h*.48,0,.087,h,.093,tom,8,0,0,-j*.17);
    cubo(j*(.122+h*.08),h,0,.096,.05,.099,0xffdb9b,8)
   }
  }else for(let j=-1;j<=1;j++){
   const h=min(altura,.22+.21*(1+sin(giro+j*3))+.25*faixa);
   cubo(j*.127,h*.46,j*.065,.071,h,.119,j?tom:0x54aa64,7,0,0,-j*.27,.036)
  }
 })
}
// O piso original fica embaixo de obras, inclusive escadas e lajes.
// Cobrir até o vizinho mais baixo com uma pequena sobra para a junta.
function pisoNatural(a){
 return a.agua?a.leito??a.y:a.piso??(a.y-(a.camadas||0)*.72)
}
function fundoExposto(x,z,topo){
 let fundo=topo;
 for(const [dx,dz] of viz4)fundo=min(fundo,pisoNatural(terreno(x+dx,z+dz)));
 return fundo-.08
}
function desenharCelula(a){
 const {x,z,y,i,tipo,obj}=a;
 if(a.parede&&!a.borda)return;
 const n=ruido(x,z,s.seed),b=cubo;
 if(a.agua){
  const fundo=a.leito??y,rio=a.bioma===22;
  const espessura=serrano()?max(.3,fundo-fundoExposto(x,z,fundo)):rio?.62:.3;
  b(x,fundo-espessura*.5,z,1.001,espessura,1.001,fundo>-.6?0xb9c994:0x157986,3);
  if(rio){
   const margem=fundo>-.64;
   if(n<.14)b(x,fundo+.058,z,.28,.137,.225,0x778886,4,0,n*36);
   if(serrano()&&n<.18&&campo(x,z,9,543)>.59){
    const giro=n*31;
    local(x,-.192,z,0,giro,0,()=>{
     b(0,0,0,.397,.052,.372,0x63a747,7);
     b(-.074,.003,.147,.198,.049,.193,0x85ba45,7);
     if(n<.06){
      b(0,.079,0,.16,.097,.095,0xffacd3,8);
      b(0,.079,0,.095,.097,.16,0xffacd3,8);
      b(0,.126,0,.059,.032,.061,0xffcc65,8)
     }
    })
   }else if(margem&&n>.74&&campo(x,z,7,612)>.41){
    for(let j=-1;j<=1;j++){
     const h=-fundo+.106+j*.104;
     b(x+.127*j,fundo+h*.48,z+n*.16,.063,h,.063,j?0x62883c:0x88a640,7,0,0,-j*.16,.052)
    }
    b(x,.128,z+n*.16,.086,.167,.086,0xa75a30,13,0,0,0,.055)
   }
   return
  }
  if(direto()&&a.bioma===11){
   jardimMarinho(x,z,fundo,n);
   return
  }
  if(n<.14)b(x,y+.08,z,.24,.29,.23,0xe58060,7);
  if(a.bioma!=null&&n>.925)for(let j=-1;j<=1;j++)b(x+j*.14,y+.19,z,.085,.48+n*j*.13,.08,j?0x288464:0x76ba54,7,0,0,-j*.27,.073)
  return
 }
 const tom=tipo==='piso'?s.expedicao?tonsGruta[s.expedicao.tema]:0x524a66:tipo==='trilha'?0xd7a566:a.bioma!=null?natureza[a.bioma][1]:tipo==='areia'?0xffdc9e:paleta[i];
 const pedra=catalogo[a.rochedo],capa=a.manto;
 const variacao=cor.set(pedra?.cor??capa?.topo??tom).multiplyScalar(.91+n*.15).getHex();
 if(a.parede){
  b(x,y*.5-.18,z,1,y+.36,1,n<.5?0x514764:0x403957,11);
  if(n<.14)b(x,y,z,.8,.26,.81,0x624b70,4);
  if(s.expedicao&&n>.81){
   for(let j=-1;j<=1;j++)b(x+.24*j,y+.38-.21*abs(j),z,.19,.6+n*.45-.4*abs(j),.22,s.expedicao.tema===2?0x82fcfb:0xaa7781,12,0,0,-j*.35)
  }
  return
 }
 const baseY=pisoNatural(a);
 if(a.grota?.aberta){
  // Nos mundos serranos o próprio vizinho já fecha a parede da boca.
  // Fechar o lado de baixo da boca até o menor piso vizinho, inclusive
  // quando o jogador escava uma coluna ao pé de uma falésia.
  let espessura=.92;
  for(const [u,v] of viz4){
   const q=terreno(x+u,z+v),h=q.y-y;
   espessura=max(espessura,y-pisoNatural(q)+.08);
   if(!serrano()&&h>.72&&!q.grota&&!q.rochedo)b(q.x,y+h/2-.11,q.z,1,h,1,0x766770,11)
  }
  b(x,y-espessura/2,z,1,espessura,1,pedra?.cor??0x857b73,pedra?.t??4)
  return
 }
 const talude=serrano()&&!s.sub?baseY-fundoExposto(x,z,baseY):null;
 if(pedra){
  // A mesma coluna preenche o talude. Uma textura de corte por altura
  // evita empilhar cubos em toda a profundidade da montanha.
  b(x,baseY-.25,z,1.001,.5,1.001,variacao,pedra.t);
  const h=talude==null?baseY+.8:talude-.5;
  if(h>.001)b(x,baseY-.5-h/2,z,1,h,1,a.rochedo==='ardosia'?0x566786:0xd9754b,a.rochedo==='ardosia'?27:26)
 }else{
  let topo=tipo==='piso'?15:capa?capa.neve?31:4:serrano()&&a.bioma===7?4:tipo==='grama'?1:3;
  if(tipo==='areia'&&direto()&&!a.construcao&&topo===3){
   // A exposição varia lentamente e atravessa os limites de setor.
   const exposta=campo(x,z,9,1093);
   if(exposta>.33)topo=a.bioma===10||exposta<.48?30:29
  }
  b(x,baseY-.12,z,1.001,.24,1.001,variacao,topo);
  if(talude!=null){
   const terra=min(talude,.63)-.24,rocha=talude-.63;
   if(terra>.001)b(x,baseY-.24-terra/2,z,1,terra,1,capa?.base??(i===2?0x943e36:0x98573b),capa?4:2);
   if(rocha>.001)b(x,baseY-.63-rocha/2,z,1,rocha,1,capa?.fundo??(baseY>6?(baseY>19?0x788096:0x857878):encostas[i]),4)
  }else if(!s.sub){
   b(x,baseY*.5-.66,z,1,baseY+.86,1,capa?.base??(i===2?0x943e36:0x98573b),capa?4:2);
   if(baseY>.82)b(x,(baseY-1.84)/2,z,1.004,baseY+.58,1.004,capa?.fundo??(serrano()&&baseY>6?(baseY>19?0x788096:0x857878):encostas[i]),4)
  }
 }
 if(a.fluxo&&!obj){
  b(x,y,z,1,.055,1,[0,0xff7631,0x299eae,0x5d58ab][a.fluxo],14);
  if(n<.35)b(x,y+.05,z,.51,.07,.12,0xffeeaa,14)
 }
 if(a.riacho&&!a.construcao){
  quedaDagua(a);
  if(s.geracao>=8&&!obj)return
 }
 if(a.construcao)return mostrarObra(a);
 if(a.coleta)local(x,baseY+.122,z,1.38,n*PI,.1,()=>ferramenta(a.coleta,0,0),.93);
 if(obj==='ponte')b(x,y-.07,z,1,.21,1,0xc98046,6);
 if(obj==='bloco')for(let k=0;k<a.camadas;k++){
  const p=acabamentos[s.cores[idCasa(x,z)]?.[a.camadas-1-k]]||acabamentos[0];
  b(x,y-.36-k*.72,z,1,.72,1,p[1],p[2])
 }
 if(obj==='canteiro')return;
 if(obj==='recanto')local(x,y,z,0,0,0,()=>desenharRecanto(a.local));
 else if(obj){
  const filao=a.material&&obj==='pedra';
  const giro=filao?floor(ruido(x,z,s.seed+982)*4)*PI/2:0;
  const escala=filao?.81+.23*ruido(x,z,s.seed+981):1;
  local(x,y,z,0,giro,0,()=>marco(a),escala)
 }
 else if(pedra){
  if(n<.09){
   b(x-.18,y+.043,z,.28,.086,.25,pedra.cor,pedra.t,0,n*23);
   b(x+.08,y+.025,z+.15,.15,.05,.12,pedra.cor,pedra.t)
  }
 }
 else if(a.bioma!=null&&vegetacao(a,n))return;
 else if(tipo==='grama'&&n<.24+.17*sin(x*.69+z*.52))relva(a,n);
 else if(tipo==='trilha')caminho(a,n);
 else if(n<.19)b(x+.23,y+.018,z,.19,.057,.14,0xbd9263,4)
}
// A montagem é síncrona. Compartilhar a reserva só durante a escrita e
// copiar o trecho usado antes de publicar a malha para o renderizador.
const atributoSetor=(n,t)=>new T.InstancedBufferAttribute(new Float32Array(n*t),t);
const rascunhoSetor={matrizes:atributoSetor(4608,16),cores:atributoSetor(4608,3),dados:atributoSetor(4608,2)};
function fixarSetor(m){
 const fixar=a=>new T.InstancedBufferAttribute(a.array.slice(0,m.count*a.itemSize),a.itemSize);
 m.instanceMatrix=fixar(m.instanceMatrix);
 m.instanceColor=fixar(m.instanceColor);
 m.geometry.setAttribute('dados',fixar(m.geometry.attributes.dados))
}
function vizinhanca(raio){
 const x0=floor((s.x-raio)/8),x1=floor((s.x+raio)/8),z0=floor((s.z-raio)/8),z1=floor((s.z+raio)/8);
 for(const [k,m] of setores)if(m.u<x0||m.u>x1||m.v<z0||m.v>z1){limpar(m);setores.delete(k)}
 for(let u=x0;u<=x1;u++)for(let v=z0;v<=z1;v++){
  const k=chave(u,v);if(setores.has(k))continue;
  const m=iniciarLote(0);
  m.instanceMatrix=rascunhoSetor.matrizes;
  m.instanceColor=rascunhoSetor.cores;
  m.geometry.setAttribute('dados',rascunhoSetor.dados);
  m.u=u;m.v=v;m.frustumCulled=true;
  // Intervalos das instâncias por coluna, na mesma ordem do desenho.
  m.faixas=new Uint16Array(65);
  preencher(m,()=>{
   let j=0;
   for(let x=u*8;x<u*8+8;x++)for(let z=v*8;z<v*8+8;z++){
    desenharCelula(terreno(x,z));m.faixas[++j]=m.count
   }
  });
  fixarSetor(m);setores.set(k,m)
 }
}

// Gerador continental v3. As consultas dependem de coordenadas globais, nunca da ordem dos chunks.
const continental=()=>s?.geracao>=3;
const natureza=[
 // nome, cobertura do solo, família da copa, densidade, perigo, recurso local
 ['Planícies',0x96bf58,0,.035,1,'fibra'],['Bosque de carvalhos',0x6aa64e,0,.22,2,'resina'],
 ['Mata fechada',0x468753,1,.51,3,'resina'],['Savana',0xcfb351,2,.056,2,'fibra'],
 ['Deserto',0xeab567,2,0,3,'cobre'],['Brejo',0x598652,1,.11,2,'erva'],
 ['Taiga',0x61978c,3,.29,3,'resina'],['Montanhas',0x93918b,3,.028,3,'ferro'],
 ['Neve',0xd6ebf2,3,.07,4,'cristal'],['Mata tropical',0x63aa45,1,.36,3,'cacau'],
 ['Praia',0xffda8e,0,.039,1,'fibra'],['Oceano',0x28758b,3,0,1,'peixe'],
 ['Campo de flores',0xa6c858,4,.035,1,'erva'],['Bosque encantado',0x63c9a7,4,.25,3,'eter'],
 ['Mata corrompida',0x765787,4,.21,5,'eter'],['Terras vulcânicas',0x85483d,2,.01,5,'basalto'],
 ['Picos de cristal',0x86b6d5,3,.014,4,'cristal'],['Charco maldito',0x61774f,4,.095,4,'erva'],
 ['Gigantes da mata',0x3c8859,1,.24,4,'resina'],['Terras devastadas',0xa58668,2,.012,4,'cobre'],
 ['Vale da neblina',0x72a890,1,.095,2,'erva'],
 ['Bosque de bétulas',0x91bd58,0,.19,2,'resina'],['Rio',0x3db6bf,3,0,1,'peixe']
];
let estradas=new Map(),indiceLocal=new Map(),distritos=new Map(),ultimoSetor='',visitasAtivas=[],fauna=[];
function campo(x,z,escala,sal){
 x/=escala;z/=escala;
 const i=floor(x),j=floor(z),u=rampa(0,1,x-i),v=rampa(0,1,z-j),k=s.seed+sal*947;
 return mix(mix(ruido(i,j,k),ruido(i+1,j,k),u),mix(ruido(i,j+1,k),ruido(i+1,j+1,k),u),v)
}
// Gerador 8. Distância aproximada em blocos à linha de drenagem.
// A curva atravessa os limites dos setores. O gradiente impede que toda
// uma planície de pouco declive seja convertida em água.
function bacia(x,z,terra,umidade,erosao){
 const u=x+17*(campo(x,z,46,841)-.5)+4*(campo(x,z,15,842)-.5);
 const v=z+19*(campo(x,z,51,843)-.5)+5*(campo(x,z,18,844)-.5);
 const nivel=campo(u,v,73,12)-.5;
 if(abs(nivel)>.37)return;
 const gx=campo(u+2,v,73,12)-campo(u-2,v,73,12);
 const gz=campo(u,v+2,73,12)-campo(u,v-2,73,12);
 const d=abs(nivel)/max(.0055,hypot(gx,gz)*.25);
 if(d>38)return;
 const foz=rampa(.47,.34,terra),cheia=campo(u,v,32,845);
 const nascente=rampa(.66,.87,terra)*(1-.64*umidade);
 const largura=1.22+1.86*cheia+1.07*foz+.77*umidade-2.34*nascente;

 // Bancos vegetados entre dois braços apenas onde o leito se alarga.
 const banco=largura>2.7?rampa(2.7,3.68,largura)*rampa(.54,.81,campo(u,v,17,846)):0;
 const margem=d-largura-banco*1.4;
 const ilha=banco>.27?.65+banco*largura*.56-d:-10;
 const seco=max(margem,ilha);
 const fundo=limita(-seco/max(1,largura*.8),0,1);
 const vale=rampa(0,7+18*erosao+5*cheia,max(0,margem));
 return {agua:seco<0,fundo,ilha:ilha>0,margem,vale,umida:rampa(6,0,max(0,margem))}
}
function geografia(x,z,natural=false){
 const n=(e,k)=>campo(x,z,e,k);
 const terra=.64*n(173,1)+.26*n(61,2)+.10*n(19,3);
 const erosao=n(41,4),serra=1-abs(n(68,5)*2-1);
 const calor=.69*n(109,6)+.31*n(37,7),umidade=.75*n(77,8)+.25*n(21,9);
 const magia=n(53,10),mata=n(17,11),rio=abs(n(65,12)-.5);
 const costa=terra-.346;
 const novo=s.geracao>=8;
 const curso=novo&&costa>=0?bacia(x,z,terra,umidade,erosao):null;
 const vale=novo?curso?.agua:rio<.019&&erosao>.43&&terra<.63;
 const pico=serra**3*(1-erosao)*rampa(.02,.2,costa);
 let b=0;
 const largura=.018+.04*n(18,21);
 if(costa<0)b=11;
 else if(vale)b=22;
 else if(novo&&curso?.ilha)b=umidade>.62?5:0;
 else if(novo&&curso?.margem<1.3)b=umidade>.59?5:10;
 else if(costa<largura||!novo&&rio<.035&&erosao>.43&&terra<.63)b=10;
 else if(magia>.81)b=calor>.56?15:umidade>.55?13:16;
 else if(magia<.16)b=umidade>.58?17:calor>.48?19:14;
 else if(calor<.254||pico>.52&&calor<.47)b=8;
 else if(pico>.37)b=7;
 else if(calor<.35)b=6;
 else if(calor<.46&&umidade>.5)b=21;
 else if(calor>.64&&umidade<.395)b=4;
 else if(umidade>.73&&erosao>.52)b=5;
 else if(calor>.62)b=umidade<.5?3:9;
 else if(umidade>.66&&mata>.62)b=18;
 else if(umidade>.57)b=mata>.55?2:1;
 else if(erosao>.75)b=20;
 else if(umidade>.45&&mata>.57)b=12;
 else if(mata>.58)b=1;
 const relevo=.43*floor(1+max(0,costa)*4+pico*15+n(18,13)*1.2+n(9,14)*.53);
 const y=b===11?-.47-1.7*rampa(0,.13,-costa):b===22?-.49-.46*rampa(.019,0,rio):b===10?.08+.43*floor(n(8,15)*2.3)*rampa(.01,.055,costa):b===5||b===17?.24:relevo*rampa(0,.09,costa)*mix(.35,1,rampa(.02,.084,rio)+0);
 const geo={b,y,calor,umidade,erosao,terra,mata};
 if(novo){
  if(curso){
   geo.varzea=curso.umida;
   if(vale)geo.y=-.48-1.14*curso.fundo;
   else if(curso.ilha||curso.margem<1.3){geo.y=curso.ilha?.25:.08;return geo}
  }
  if(b===11){
   geo.y-=3.6*rampa(.055,.27,-costa)*(.45+.55*n(43,847))
  }else if(b===10){
   // Enseadas de dunas baixas alternam com falésias de pedra exposta.
   const paredao=rampa(.49,.78,n(72,848))*rampa(.67,.29,erosao);
   const areia=rampa(.002,.045,costa)*(.38+1.55*n(19,849)*n(8,850));
   geo.y=.08+.25*round(4*(areia+paredao*(5+10*serra)*rampa(0,.017,costa))*(curso?.vale??1));
   if(geo.y>2)geo.b=7;
   return geo
  }
 }
 if(serrano())cordilheira(geo,x,z,rio,costa,natural,curso);
 return geo
}
function distribuirVilas(){
 if(s.geracao>=6)return vilasDoInterior();
 const ponto=(i,j)=>ruido(i,j,s.seed+8729);
 const origem={x:round(ponto(0,3)*220-110),z:round(ponto(0,4)*220-110)};
 // A vila inicial precisa de um interior seco, inclusive em sementes oceânicas.
 for(let j=0;j<100;j++){
  const x=origem.x+round(sin(j*2.4)*j*4),z=origem.z+round(cos(j*2.4)*j*4);
  if(geografia(x,z,true).terra>.44&&[[0,0],[10,0],[-10,0],[0,10],[0,-10]].every(([u,v])=>![11,22].includes(geografia(x+u,z+v,true).b))){Object.assign(origem,{x,z});break}
 }
 const cidades=[origem],giro=ponto(2,3)*2*PI;
 for(let i=1;i<5;i++){
  let melhor,nota=-Infinity;
  for(let j=0;j<32;j++){
   const a=giro+(i-1)*PI/2+(ponto(i,20+j)-.5)*.98,r=82+i*19+ponto(i,62+j)*48;
   const x=origem.x+round(r*sin(a)),z=origem.z+round(r*cos(a)),g=geografia(x,z,true);
   const afinidade=[[0],[1,2,9,13,18],[3,4,15,19],[6,7,8,16,20],[10,12,0]][i].includes(g.b);
   const v=([11,22].includes(g.b)?-10:afinidade?2:0)+ponto(i,j+120);
   if(v>nota){nota=v;melhor={x,z}}
  }
  cidades.push(melhor)
 }
 return cidades
}
function regiaoDe(x,z){
 let perto=Infinity,j=0;
 for(let i=0;i<5;i++){
  const p=s.cidades[i],d=(x-p.x)**2+(z-p.z)**2;
  if(d<perto){perto=d;j=i}
 }
 return j
}
function fazerEstrada(a,b,i){
 const n=Math.ceil(dist(a,b)*1.8),ang=atan2(b.x-a.x,b.z-a.z);
 for(let j=0;j<=n;j++){
  const t=j/n,l=sin(t*PI)*(sin(t*10+s.seed+i)*6+sin(t*21)*1.9);
  const x=round(mix(a.x,b.x,t)+cos(ang)*l),z=round(mix(a.z,b.z,t)-sin(ang)*l);
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
   const k=chave(x+u,z+v),d=u*u+v*v;
   if(d<=5&&(!estradas.has(k)||estradas.get(k).d>d))estradas.set(k,{i,d})
  }
 }
}
function abrirContinentes(){
 s.portais??={};s.descobertas??={};s.cartas??={};s.livros??={};
 estradas.clear();indiceLocal.clear();distritos.clear();ultimoSetor='';visitasAtivas=[];fauna=[];
 for(let i=0;i<5;i++){
  const c=centro(i),{x,z}=c;
  const por=(u,v,t,n,id=0)=>estrutura(x+u,z+v,t,n,i,id);
  por(-2,0,'npc',['Seu Edilson','Jorge','Fred','Tia Paulinha','Seu Edilson'][i],[3,5,6,7,3][i]);
  por(-5,-3,'casa','Casa da guilda');por(-3,-2,'guilda','Guilda dos Cacaueiros');
  por(2,-2,'bancada','Bancada');por(3,-5,'tenda','Feira');
  [[4,-2],[6,-2],[-7,-1],[-7,2],[3,5],[5,5],[-3,5],[-5,5],[2,1]].forEach(([u,v],j)=>por(u,v,'estacao',postos[j+1],j+1));
  por(11,0,i===4?'farol':'arco',i===4?'Entrar no farol':i?'Arco de '+ilhas[i]:'Mina do Porto');
  if(!i){por(3,2,'npc','Lucas Sapo',4);por(-4,3,'carro','Carro a gás')}
  if(s.geracao>=6){
   const estilo=[7,8,6,16].includes(c.b)?2:[4,3,10].includes(c.b)?1:[1,2,9,18].includes(c.b)?3:c.estilo;
   locais.find(l=>l.tipo==='casa'&&l.i===i).estilo=estilo;
   const posicoes=[[-7,6],[7,-6],[-1,-6],[7,6]];
   for(let j=0;j<=c.estilo;j++){
    const [u,v]=posicoes[(j+i)%4];por(u,v,'abrigo','Pouso de '+ilhas[i]);locais.at(-1).estilo=estilo
   }
  }
  por(0,3,'braseiro','Descansar na fogueira');por(6,1,'placa',sobrevivencia()?'Carta da vila':'Marco das estradas');
  for(const [u,v] of [[-2,-3],[2,4],[9,-2],[9,2],[-9,1]])por(u,v,'poste','Lampião');
  const m={x:x+floor(ruido(i,52,s.seed)*17)-8,z:z+(ruido(i,62,s.seed)<.5?-17:17)};
  estrutura(m.x,m.z,'memoria',memoria[i],i);
  if(sobrevivencia())continue;
  fazerEstrada(c,m,i);
  if(i)fazerEstrada(centro(0),c,i)
 }
 for(const l of locais)indiceLocal.set(chave(l.x,l.z),l)
}
const recantos=['Pouso dos tropeiros','Torre partida','Pomar esquecido','Arquivo soterrado','Gruta de cobre','Portal de âmbar','Santuário de chuva','Vigia do brejo'];
function distrito(u,v){
 const k=chave(u,v);
 if(distritos.has(k))return distritos.get(k);
 const n=j=>ruido(u,v,s.seed+6200+j);
 let p=null;
 for(let j=0;j<5&&!p;j++){
  const x=u*48+8+floor(n(2*j)*32),z=v*48+8+floor(n(2*j+1)*32);
  const g=geografia(x,z);
  if(g.b===11||g.b===22||s.cidades.some(c=>dist(c,{x,z})<27))continue;
  let perto=false;
  for(let a=-5;a<=5&&!perto;a++)for(let b=-5;b<=5;b++)if(estradas.has(chave(x+a,z+b))){perto=true;break}
  if(perto)continue;
  if(s.geracao>=8){
   if(s.cidades.some(c=>abs(x-c.x+26)<25&&abs(z-c.z)<17))continue;
   // Não recortar plataformas quadradas na encosta ou sobre a água.
   if(viz4.some(([dx,dz])=>{
    const q=geografia(x+dx*4,z+dz*4);
    return q.b===11||q.b===22||abs(q.y-g.y)>2
   }))continue
  }
  const tipo=g.b===7||g.b===16?4:g.b===13||g.b===14?5:g.b===5||g.b===17?7:floor(n(20)*recantos.length);
  p={x,z,k,tipo,nome:recantos[tipo],b:g.b,y:max(.43,g.y),variante:floor(n(26)*3)}
 }
 if(s.geracao>=10&&p&&[4,6,3].includes(p.tipo))p.eixo=eixoDaGaleria(p);
 distritos.set(k,p);return p
}
function continente(a){
 const {x,z}=a,c=centro(a.i),u=x-c.x,v=z-c.z,r=hypot(u,v),g=geografia(x,z);
 if(s.geracao>=8&&u<-6&&u>-50&&abs(v)<14&&g.b!==11&&g.b!==22){
  // Ombro da encosta contínuo nas duas entradas, inclusive nas praias.
  const peso=rampa(-50,-42,u)*rampa(14,5,abs(v));
  g.y=.25*round(4*mix(g.y,c.y,peso))
 }
 const trilha=estradas.get(chave(x,z)),p=distrito(floor(x/48),floor(z/48));
 const praca=abs(u)<=(s.geracao>=6?9:8)&&abs(v)<=7||abs(u-10)<=4&&abs(v)<=3;
 const marco=r<24&&locais.some(l=>l.tipo==='memoria'&&abs(l.x-x)<4&&abs(l.z-z)<4);
 const raio=p?hypot(x-p.x,z-p.z):Infinity;
 const perto=p&&(s.geracao>=8?raio<=3.65:max(abs(x-p.x),abs(z-p.z))<=4);
 if(s.geracao>=8&&raio<8&&!perto&&![11,22].includes(g.b)){
  g.y=round(4*mix(p.y,g.y,rampa(3.65,7.7,raio)))*.25
 }
 const estrada=trilha&&trilha.d<=2;
 const aberto=praca||marco||trilha||perto;
 if(praca||marco||perto||trilha){
  if(g.b===11||g.b===22||g.b===10)g.b=0;
  g.y=perto?p.y:praca||marco?(c.y??.43):max(.22,min(2.58,g.y))
 }
 if(s.geracao>=9&&!aberto&&g.y>10&&(g.b===7||g.b===8))a.manto=mantoDaSerra(x,z,g);
 if(g.varzea&&!aberto)a.varzea=g.varzea;
 if(serrano()&&g.riacho&&!aberto)a.riacho=true;
 const b=g.b,perfil=natureza[b],n=j=>ruido(x,z,s.seed+j*401);
 a.bioma=b;a.y=b===11?g.y:max(.08,g.y);a.agua=b===11||b===22;a.familia=perfil[2];
 // Antes, o piso seco mínimo de 0,08 cobria a água (-0,22) de todo rio.
 // Guardar a profundidade natural em separado para não deslocar galerias,
 // pilares e obras salvas que tomam a antiga cota da coluna como referência.
 if(b===22)a.leito=g.y;
 a.tipo=a.agua?'agua':praca&&(abs(v)<=1||abs(u)<=1)||estrada?'trilha':[4,10].includes(b)?'areia':'grama';
 if(perto){
  const dx=x-p.x,dz=z-p.z;
  if(!dx&&!dz){
   a.obj='recanto';a.local={...p,indice:p.tipo,tipo:'recanto'}
  }else if(p.tipo===2&&abs(dx)===3&&abs(dz)===2)a.obj='arvore'
 }else if(!aberto&&!a.agua){
  if(s.geracao>=10&&!a.riacho){
   a.rochedo=pedraDoChao(a,g);
   if(a.rochedo)a.tipo='rochedo'
  }
  const tronco=n(2);
  const limiteMata=s.geracao>=8?rampa(56,24,g.y):1;
  let arv=!a.rochedo&&tronco<perfil[3]*limiteMata;
  for(let i=-1;arv&&i<=1;i++)for(let j=-1;j<=1;j++)if(ruido(x+i,z+j,s.seed+802)<tronco)arv=false;
  if(a.riacho)return;
  const veio=s.geracao>=9&&!arv&&(!s.chegada||dist(a,s.chegada)>2.2)&&veioDaSerra(x,z,b,a.y);
  if(veio){a.obj='pedra';a.material=veio}
  else if(arv)a.obj='arvore';
  else if(n(6)<([7,15,16,19].includes(b)?.16:.025)){
   a.obj=b===16||b===13?'cristal':n(12)<.23?'ferro':'pedra';a.veio=perfil[5]
  }
 }
 if(praca&&[[-5,1],[5,-3],[-1,-6],[-6,4],[0,6],[7,-4]].some(([i,j])=>i===u&&j===v))a.obj='arvore';
 if(praca&&(u===4||u===5)&&v===3)a.obj='pedra';
 if(s.geracao>=6&&praca&&a.obj==='arvore'&&locais.some(l=>l.i===a.i&&l.tipo==='abrigo'&&abs(l.x-x)<=2&&abs(l.z-z)<=2))a.obj='';
 if(s.chegada&&dist(a,s.chegada)<1.5){a.obj='';a.agua=false;delete a.riacho}


}
function povoarAgua(a,n,anteriores,lista){
 const {x,z}=a,id=chave(x,z),rio=a.bioma===22;
 const guia=(direto()&&anteriores.get(id))||{x,z,baseX:x,baseZ:z,id,fase:17*n,ang:0,
  cor:rio?1:n<.16?2:0,tamanho:rio?.76+.19*n:.91+.23*n};
 lista.push(guia);
 if(!direto())return;
 guia.banco=null;
 // Somente remansos com espaço para virar e mergulhar. Consultar a
 // geografia além da borda sem depender de outro setor estar carregado.
 if(n>.55||(a.leito??a.y)>-.7)return;
 const grupo=[guia],ang=ruido(x,z,s.seed+721)*PI*2;
 for(let j=0;j<4&&grupo.length<3;j++){
  const rumo=ang+j*PI/2,u=x+sin(rumo)*.88,v=z+cos(rumo)*.88;
  const q=terreno(round(u),round(v));
  if(!q.agua||q.bioma!==a.bioma||(q.leito??q.y)>-.55||!linhaDagua(x,z,u,v))continue;
  const k=id+'~'+j;
  const p=anteriores.get(k)||{x:u,z:v,baseX:x,baseZ:z,id:k,fase:17*n+.68*(j+1),
   ang:guia.ang,cor:guia.cor,tamanho:guia.tamanho*(.76+.15*ruido(x,z,s.seed+722+j))};
  p.banco=id;grupo.push(p);lista.push(p)
 }
 if(grupo.length>1){guia.banco=id;cardumes.set(id,grupo)}
}
function renovarRegiao(){
 const u=floor(s.x/8),v=floor(s.z/8),k=chave(u,v);
 if(k===ultimoSetor)return;
 ultimoSetor=k;
 if(cache.size>24000)for(const [id,a] of cache)if(abs(a.x-s.x)>66||abs(a.z-s.z)>66)cache.delete(id);
 if(distritos.size>64)distritos.clear();
 const anterioresAgua=new Map(peixes.map(p=>[p.id,p]));cardumes.clear();
 const animais=[],anteriores=new Map(fauna.map(a=>[a.k,a]));fauna=[];
 for(let i=u-3;i<=u+3;i++)for(let j=v-3;j<=v+3;j++){
  const n=ruido(i,j,s.seed+521),x=i*8+floor(ruido(i,j,s.seed+67)*8),z=j*8+floor(ruido(i,j,s.seed+78)*8);
  const a=terreno(x,z);
  if(!a.agua&&n<(a.bioma===10?.94:.50)&&!a.obj&&dist(a,centro(a.i))>9){
   const k=chave(x,z),lista=habitats[a.bioma]||['coelho','galinha','porco'];
   const tipo=lista[floor(ruido(i,j,s.seed+117)*lista.length)];
   if(serrano())rebanho(x,z,k,tipo,n,anteriores);
   else if(!(s.cacas[k]>s.tempo))fauna.push(anteriores.get(k)||{x,z,k,tipo,origem:{x,z},ang:n*6,fase:17*n,passo:0,fuga:0})
  }
  if(s.geracao>=6&&a.agua)patoDaMargem(a,n,anteriores);
  if(a.agua&&n<.84)povoarAgua(a,n,anterioresAgua,animais);
 }
 if(serrano())carregarCriacao();
 peixes=animais;visitasAtivas=[];
 for(let i=floor(s.x/48)-1;i<=floor(s.x/48)+1;i++)for(let j=floor(s.z/48)-1;j<=floor(s.z/48)+1;j++){
  const p=distrito(i,j);if(p)visitasAtivas.push(p)
 }
}

function vegetacao(a,n){
 const {bioma:b,x,y,z}=a;
 if(serrano()&&floraDoInterior(a,n))return true;
 if(b===10){
  if(n<.043){
   cubo(x,y+.047,z,.25,.084,.19,0xfba58b,13,0,n*143);
   cubo(x,y+.097,z,.135,.038,.126,0xfff1d0,9)
  }else if(n>.94)cubo(x,y+.08,z,.47,.24,.41,0x8e8374,4,0,n*11);
  else if(n>.89)for(const d of [-1,1])cubo(x+d*.085,y+.17,z,.09,.45,.098,0x879b46,7,0,0,-d*.45,.06);
  return true
 }
 if([7,8,16,19].includes(b)){
  if(n<.14)cubo(x,y+.07,z,.43,.17,.26,b===8?0xf9ffff:0x697381,4,0,n*10);
  return true
 }
 if(b===4&&n<.052){
  cubo(x,y+.52,z,.28,1.1,.28,0x389157,7);
  cubo(x+.2,y+.45,z,.56,.15,.18,0x3f9956,7);
  cubo(x+.39,y+.6,z,.15,.4,.16,0x529d4a,7);
  cubo(x,y+1.11,z,.19,.14,.17,0xff6b50,7);return true
 }
 if(b===15){
  if(n<.29)cubo(x,y+.015,z,.96,.04,.078,0xff5523,14,0,n*11);
  return true
 }
 if(b===12&&n<.68){relva(a,n*.1);return true}
 if([5,17].includes(b)&&n<.4){
  for(let j=0;j<3;j++)cubo(x+j*.1,y+.28,z,.06,.6+j*.08,.075,0x94b353,7,0,0,.18*j,.095);
  return true
 }
 if((b===13||b===14)&&n<.17){
  cubo(x,y+.16,z,.066,.32,.07,0x4d6040,7);cubo(x,y+.34,z,.31,.13,.31,b===13?0x56fff4:0xfd52cb,14);return true
 }
 return false
}
function desenharRecanto(p){
 const b=cubo,cor=[0xdc6339,0x437188,0x679740][p.variante],pedra=0x626782;
 const t=p.indice;
 if(t===0||t===2){
  for(const d of [-1,1]){
   b(1.48*d,1,-.8,.19,2,.2,couro,5);
   b(.83*d,2.32,-.8,2,.2,2.46,cor,8,0,0,-d*.34);
   b(1.5*d,.41,-1,.68,.82,.73,0xb36c38,6)
  }
  b(0,.64,0,1.8,.15,.67,0xd48a4b,6);
  for(let j=-1;j<=1;j++)b(j*.37,.84,0,.26,.3,.27,j?ouro:0xff5842,13);
  return
 }
 for(const d of [-1,1]){
  const h=t===1||t===7?5+p.variante:t===4?3:2+p.variante;
  const dx=d*(t===4?1.17:1.7);
  for(let j=0;j<h+(d>0?1:0);j++){
   b(dx,.36+j*.69,-.85,.77,.69,.76,j%2?pedra:0x807c84,11);
   if(t===1||t===7)b(dx,.36+j*.69,-1.6,.76,.69,.75,0x867163,11)
  }
  b(dx,.32,-.85,1.16,.67,1.16,0x574e65,4);
  if(t===4||t===5)b(d*.83,2.1,-.79,1.45,.47,.8,pedra,11,0,0,-.26*d);
  if(t===3)for(let j=0;j<5;j++)b(d*1.1,.16+j*.23,-.22,.64,.19,.45,j%2?0x567f68:cor,8)
 }
 if(t===4)b(0,.9,-1.14,2.26,1.93,.25,0x201831,4);
 if(t===1||t===7)b(0,1,-1.62,3.4,2,.82,0x75695b,11);
 b(0,.32,0,1.15,.64,.79,pedra,11);b(0,.68,0,1.32,.12,.91,ouro,9);
 if(t===3){b(0,.81,0,.73,.09,.54,0xb33e26,8);b(0,.88,0,.68,.065,.5,0xffdf98,13)}
 else b(0,1.04,0,.43,.43,.43,t===5?0x84fff9:0xffc45a,14,.72,0,.78)
}
function vidaSilvestre(t,luz){
 for(const p of visitasAtivas){
  if(dist(p,s)>alcance)continue;
  if(mov.ritual?.k===p.k)anel(p,1.18*mov.ritual.resta,0x61fff3,p.y+2.1-1.58*mov.ritual.resta,t*3);
  if(p.tipo===5||p.tipo===6)luz(p.x,p.y+1.2,p.z,p.tipo===5?0x5affe0:0xffaf5e);
  if(p.tipo===0||p.tipo===2){
   const u=p.x+1.04+.38*sin(t*.86);
   pessoa(11,u,p.y,p.z+.65,dist(s,p)<4?atan2(s.x-u,s.z-p.z-.65):.64,t,t*2,.13)
  }
 }
 const g=cel(s.x,s.z),b=g.bioma;
 if(b===8&&!serrano()||b===20||b===13||b===15){
  const neve=b===8,cinza=b===15;
  for(let j=0;j<36;j++){
   const x=floor(s.x/8)*8+ruido(j,2,s.seed)*24-8+sin(t*.44+j),z=floor(s.z/8)*8+ruido(j,4,s.seed)*24-8;
   const h=(t*(cinza?.8:1.1)+j*2.13)%5;
   cubo(x,cel(x,z).y+(cinza?h:5-h),z,.052,.046,.056,neve?0xe8faff:cinza?0xff8239:0xb9fff7,14)
  }
 }
 for(const a of fauna)if(dist(a,s)<min(22,alcance))desenharAnimal(a,t)
}
function arvoreEspecial(a,n,h){
 const b=cubo,t=a.bioma;
 if(![3,6,8,10,19].includes(t))return false;
 const praia=t===10,cone=t===6||t===8;
 if(cone)h+=1.6;
 if(praia)h+=.65;
 b(0,h/2,0,.37,h,.37,cone?0x673b32:0x95623d,5);
 if(cone){
  for(let j=0;j<5;j++){
   const r=(3.27+n*.55)*(1-j*.19),y=h-3.25+j*.91;
   b(0,y,0,r,1.1,r,j%2?0x206052:0x2a7656,7,0,0,0,.065);
   if(t===8)b(0,y+.55,0,r+.035,.18,r+.04,0xe4faff,1)
  }
 }else for(let j=0;j<(praia?7:4);j++){
  local(0,h,0,0,n*4+j*(praia?.898:1.571),0,()=>{
   if(praia){
    b(.63,.19,0,1.54,.23,.63,j%2?0x52a83a:0x77bc3a,7,0,0,.18,.14);
    b(1.73,.04,0,1.14,.18,.47,0x3c9947,7,0,0,-.51,.21);
    if(j%2)b(.26,-.32,0,.25,.36,.29,0xb86525,13)
   }else{
    b(.59,-.62,0,.24,1.87,.23,0x704331,5,0,0,-.8);
    if(t===3)b(1.11,j*.14,0,2.27,.67,2.04,j%2?0x748736:0xacc43d,7,0,0,0,.115);
    else b(1.18,.32,0,.17,.73,.16,0x533934,5)
   }
  })
 }
 return true
}

function modeloPosto(id){
 const b=cubo;
 if(id===9)return;
 if(id===1){
  // A boca fica sob a soleira de pedra, com cinta e respiros de ferro.
  b(0,.536,0,1.02,1.05,.96,0x68677a,11);
  b(0,.085,0,1.1,.17,1.02,0x454359,4);
  b(0,.49,.484,.72,.61,.04,0x201628);
  b(0,.52,.51,.57,.31,.04,0x42242a);
  for(const d of [-1,1]){
   b(.383*d,.59,.505,.125,.65,.104,0xa79792,4);
   b(.511*d,.49,0,.028,.27,.49,0x3d3546);
   for(let j=-1;j<=1;j++)b(.534*d,.49,j*.15,.036,.25,.062,0x828092,9)
  }
  b(0,.874,.505,.6,.135,.118,0xb9a491,4);
  b(0,.267,.535,.653,.077,.135,0x907c7b,4);
  b(0,1.01,0,1.07,.095,1.025,0x434051,9);
  b(0,1.133,0,1.11,.17,1.063,0x99919a,4);
  b(0,1.394,-.175,.5,.352,.482,0x9c5940,11);
  b(0,1.62,-.175,.62,.13,.6,0x493d53,4);
  b(0,1.695,-.175,.394,.028,.375,0x241e2a);return
 }
 const c=[0,0,0x8796a9,0x7eeeae,0xa678de,0xf0a05b,0xd14835,0xee678a,0x39cadd][id];
 for(const d of [-1,1])b(.45*d,.4,0,.17,.8,.75,couro,5);
 b(0,.78,0,1.31,.17,.88,0xad673a,6);
 b(0,.6,.366,.77,.26,.053,c,8);b(0,.61,.41,.11,.12,.08,ouro,9);
 if(id===2){b(0,1.02,0,.49,.34,.41,ferro,9);b(0,1.24,0,1.1,.15,.46,aco,9)}
 if(id===3)for(let j=-1;j<2;j++){b(j*.33,1,0,.21,.26,.21,j?c:0xda78eb,12);b(j*.33,1.18,0,.11,.13,.11,ouro)}
 if(id===4||id===8){
  b(0,.96,0,.81,.15,.57,id===4?0x703453:0x486175,8);
  b(0,1.26,0,.3,.3,.31,c,14,.69,.41,.65)
 }
 if(id===5)for(let j=-1;j<=1;j++)b(0,.964,0+j*.26,1.11,.18,.22,c,5);
 if(id===6){b(0,1.02,0,.64,.37,.62,0x445263,9);b(0,1.21,0,.52,.044,.5,c,13)}
 if(id===7)for(let j=-1;j<=1;j++)b(.31*j,1,0,.25,.28,.6,j?c:0xffcc74,8)
}

// Cor, escala, alimento de atração, coleta pacífica e sorteio por recurso.
const bestiario={
 vaca:[0x673e2d,1.18,'fibra','leite',{carne:[2,1],pele:[1,.82]}],
 porco:[0xe99491,.86,'cacau','',{carne:[2,1]}],
 galinha:[0xfbeecf,.65,'fibra','ovo',{carne:[1,1],pena:[2,.8]}],
 ovelha:[0xf7f0dc,1,'fibra','la',{carne:[1,1],la:[1,1]}],
 coelho:[0xb67b4c,.51,'erva','',{carne:[1,1],pele:[1,.45]}],
 cavalo:[0x904c30,1.34,'cacau','',{pele:[1,1]}],
 burro:[0x91857b,1.18,'cacau','',{pele:[1,1]}],
 cabra:[0xd9c2a9,.91,'erva','leite',{carne:[1,1]}],
 lobo:[0x808c98,.82,'carne','',{pele:[1,.6]}],
 raposa:[0xd86e2d,.69,'ovo','',{pele:[1,.65]}],
 tartaruga:[0x638547,.74,'erva','',{erva:[1,1]}],
 caranguejo:[0xe44b27,.61,'peixe','',{carne:[1,1]}],
 veado:[0xb27649,1.13,'erva','',{carne:[2,1],pele:[1,.8]}],
 pato:[0x47876f,.72,'fibra','ovo',{carne:[1,1],pena:[1,1]}],
 javali:[0x764839,.93,'cacau','',{carne:[2,1],pele:[1,.8]}]
};
const habitats={0:['vaca','ovelha','galinha','cavalo'],1:['veado','raposa','porco'],2:['javali','veado'],3:['burro','cavalo'],4:['burro','coelho'],5:['pato','porco'],6:['raposa','lobo'],7:['cabra'],8:['cabra','lobo'],9:['javali','galinha'],10:['caranguejo','tartaruga'],12:['coelho','ovelha'],16:['cabra'],17:['pato'],18:['veado','javali']};
// A altura da ave acompanha a lâmina e não o leito. Na margem, transferir o
// peso das patas para o peito antes de recolher os pés.
const nivelDaAve=a=>a.agua?-.22:a.y;
function passoDoPato(de,para){
 return !para.construcao&&!para.grota?.aberta&&abs(nivelDaAve(de)-nivelDaAve(para))<.64
}
function patoDaMargem(a,n,anteriores){
 if(a.bioma!==22||a.obj||a.construcao||n>.42)return;
 const k='brejo:'+chave(a.x,a.z);
 if(s.cacas[k]>s.tempo)return;
 if(anteriores.has(k)){fauna.push(anteriores.get(k));return}
 // O descanso acontece em terra firme, com acesso direto à água.
 for(const [dx,dz] of viz4){
  const p=terreno(a.x+dx,a.z+dz);
  if(p.agua||p.obj||!passoDoPato(a,p))continue;
  fauna.push({x:a.x,z:a.z,k,grupo:k,tipo:'pato',origem:{x:p.x,z:p.z},ang:atan2(-dx,-dz),
   fase:17*n,passo:0,fuga:0,vida:10,variante:floor(7*n),susto:0,boia:1,apoio:-.22});
  break
 }
}
function animarPato(a,dt){
 const piso=cel(a.x,a.z),naAgua=Number(piso.agua);
 if(naAgua&&a.boia===0&&dist(s,a)<9){
  salpico(a,'agua',5,.05);
  if((mov.mergulhoAve||0)<s.tempo){somCurto('agua');mov.mergulhoAve=s.tempo+.65}
 }
 a.boia=mix(a.boia??naAgua,naAgua,min(1,dt*12));
 if(abs(a.boia-naAgua)<.01)a.boia=naAgua;
 a.apoio=mix(a.apoio??nivelDaAve(piso),nivelDaAve(piso),min(1,dt*20))
}
function olhoPequeno(x,y,z,lado,fechado,longe){
 const b=cubo;
 b(x,y,z,.047,fechado?.019:.091,.077,0x281e29);
 if(!fechado&&!longe)b(x+.024*lado,y+.019,z+.015,.009,.028,.028,0xfff6d5)
}
function aveDaRoca(a,t,tam,jovem,ninho,longe,afeto,cor){
 const b=cubo,pato=a.tipo==='pato',u=t+a.fase,p=a.passo,sono=a.repouso||0;
 const susto=sin(PI*limita((a.susto||0)/.25,0,1)),nado=pato?a.boia||0:0;
 const andar=a.andando?1:0,pressa=rampa(.65,2.6,a.ritmo||0);
 const asa=max(susto,rampa(0,.29,a.fuga||0))*(1-.87*nado);
 const escuta=gestos.escuta.get(a),foco=escuta?.foco||0;
 const atento=!andar&&!sono&&dist(s,a)<4.2;
 const giro=giroDeEscuta(a,escuta,atento?limita(curvaAng(a.ang,atan2(s.x-a.x,s.z-a.z),1)-a.ang,-.55,.55):.14*sin(2*u));
 const bicar=afeto||(1-foco)*(!andar&&!atento&&!sono?rampa(.14,.98,cos(u*7.6))*rampa(-.67,.2,sin(1.9*u)):0);
 const pisca=sono>.7||bicar>.81||u%3.3<.102;
 const pata=sin(p)*andar,portar=sin(ninho*PI)*.18;
 const dorso=pato?.425:.5;
 const flutua=.039*sin(1.9*a.x+t*2)+.023*cos(a.z*3.2-a.x+t*2.4);
 const y=(pato?a.apoio??nivelDaAve(cel(a.x,a.z)):cel(a.x,a.z).y)+nado*flutua+
  tam*(mix(dorso-.17*sono+.058*abs(pata),.133,nado)+.009*cos(u*3.9)+.146*susto+portar);
 const peito=pato?0x975033:cor,pluma=pato?0xb9b9ac:cor;
 const cabeca=pato?a.variante===1?0x785342:0x126859:cor;
 const bico=pato?0xf6b632:0xf58a25;
 local(a.x,y,a.z,.19*bicar-.143*susto+.027*cos(2*u),a.ang,.064*pata+.04*nado*sin(u*3),()=>{
  b(0,0,0,.52,.427,pato?.85:.684,pluma,8);
  b(0,-.033,pato?.32:.256,.492,.398,.264,peito,8);
  b(0,-.194,.034,.458,.104,.606,pato?0xdcd5be:0xffe8b2,8);
  // Leque da cauda e asas giram na base. Fora de alcance, apenas o contorno.
  b(0,.115,-(pato?.42:.338),.321,.21,.315,pato?0x303744:pluma,8,pato?.25:.72+.09*sin(5*u));
  for(const j of [-1,1]){
   const batida=j*(.08+.21*bicar+asa*(.76+.67*sin(26*u)));
   local(j*.257,.15,.087,0,0,batida,()=>{
    b(j*.033,-.119,-.146,.113,.286,pato?.57:.458,pluma,8,.176);
    if(!longe){
     b(j*.047,-.071,-.326,.105,.133,.278,pato?0x374a89:jovem?0xe79b28:0xa74723,8,.14);
     b(j*.046,-.145,-.32,.109,.051,.285,0xfff0d3,8,.14)
    }
   });
   if(longe&&nado>.8)continue;
   const passo=j*pata;
   const l=mix(dorso-.19-.15*sono,.214,nado)-.065*max(0,passo);
   local(j*.136,-.15,0,mix(-.54*passo,.68-.63*passo,nado),0,0,()=>{
    b(0,-l*.5,0,.062,l,.065,bico,8);
    b(0,-l,.051,pato?.143:.109,.051,pato?.218:.164,bico,8,.26*passo)
   })
  }
  const levantar=.116*foco+.025*andar*sin(p*2+.34)+.051*susto-.15*sono;
  const h=(pato?.41:.377)+levantar-(pato?.27:.37)*bicar;
  const frente=(pato?.388:.344)+.143*bicar+.05*pressa;
  b(0,h*.48,frente-.066,.245,h+.083,.245,cabeca,8,-.31);
  if(pato)b(0,.194,frente-.065,.26,.079,.26,0xfff5dd,8);
  local(0,h,frente,.91*bicar+.38*sono-.18*susto,giro,mix(atento?.27*sin(u*3):-.052*pata,.35*(escuta?.lado||1),foco),()=>{
   const w=jovem?.475:.4;
   b(0,0,0,w,.404,.383,cabeca,8);
   if(!pato&&!jovem){
    b(0,.24,-.023,.103,.12,.233,0xc63120,8);
    if(!longe)b(0,.279,.062,.111,.117,.086,0xe54722,8);
    b(0,-.177,.18,.106,.146,.109,0xbf3122,8)
   }
   b(0,-.046,.251,pato?.318:.221,.085,pato?.244:.151,bico,8);
   if(!longe)b(0,-.104-.035*susto-.025*bicar,.251,pato?.29:.187,.04,pato?.22:.134,0xca5920,8);
   for(const j of [-1,1])olhoPequeno(j*(w/2-.012),.04,.167,j,pisca,longe);
   if(a.vinculo&&!longe)b(0,-.212,-.038,.27,.065,.282,jovem?0xffbc46:0x139ba6,8)
  })
 },tam)
}
function coelhoDaRoca(a,t,tam,jovem,ninho,longe,afeto,cor){
 const b=cubo,u=t+a.fase,sono=a.repouso||0;
 const susto=sin(PI*limita((a.susto||0)/.25,0,1));
 const ciclo=(a.passo/(2*PI))%1,salto=a.andando?sin(PI*rampa(.13,.86,ciclo)):0;
 const impulso=a.andando?sin(2*PI*ciclo):0;
 const atento=!a.andando&&dist(s,a)<4;
 const farejo=afeto||(!atento&&!a.andando&&!sono?rampa(-.1,.8,sin(2.1*u)):0);
 const orelhas=.43*salto+.4*sono+.25*farejo;
 const y=cel(a.x,a.z).y+tam*(.37+salto*.32+.19*susto+.19*sin(PI*ninho)-.07*sono);
 local(a.x,y,a.z,-.23*impulso+.1*farejo,a.ang,0,()=>{
  b(0,0,0,.52,.443,.71,cor,8);
  b(0,-.126,.115,.429,.271,.47,0xffeccf,8);
  b(0,.036,-.432,.222,.222,.213,0xfff4dc,8,.32+.22*impulso);
  for(const j of [-1,1]){
   b(j*.193,-.043,-.163,.245,.47,.406,cor,8,.27-.42*impulso);
   b(j*.184,-.3+.051*sono,-.145-.124*impulso,.178,.139,.383,cor,8,-.68*impulso);
   b(j*.131,-.226+.058*sono,.248-.122*impulso,.119,.29,.131,cor,8,.81*impulso);
   if(!longe)b(j*.131,-.316+.058*sono,.303-.122*impulso,.124,.095,.17,0xfff4dc,8,.39*impulso)
  }
  if(a.vinculo)b(0,.133,.268,.437,.11,.212,jovem?0xffbc46:0x139ba6,8);
  local(0,.255-.208*farejo-.116*sono,.368+.084*farejo,.6*farejo-.23*susto,.16*sin(2*u),.065*sin(u*3),()=>{
   const w=jovem?.54:.478;
   b(0,0,0,w,.419,.427,cor,8);
   b(0,-.093,.191,.286,.184,.133,0xffefdc,8);
   b(0,-.033+.012*sin(18*u),.267,.104,.071,.051,0xbc6a62,8);
   for(const j of [-1,1]){
    olhoPequeno(j*(w/2-.012),.034,.189,j,sono>.64||u%3.7<.12,longe);
    local(j*.113,.17,-.061,-.14-orelhas+.13*sin(u*5+j),0,-j*(.16+.19*susto),()=>{
     b(0,.219,0,.128,.503,.144,cor,8);
     if(!longe)b(0,.231,.074,.071,.341,.022,0xe59988,8)
    })
   }
  })
 },tam)
}

// Escuta transitória, sem gravar na criação do jogador nem manter vivos
// os animais de setores descarregados. O sinal nasce de um contato válido.
function avisarFauna(bloco,g){
 if(s.dentro||s.sub)return;
 const forte=!g.mao&&g.forca>1,quebra=bloco.hp<=0;
 const alcance=quebra?7:forte?5.8:3.5;
 for(const a of fauna){
  const d=dist(a,bloco);
  if(d>alcance||dist(s,a)>s.ajustes.raio||a.fuga>0||a.mastiga>s.tempo)continue;
  if(abs(cel(a.x,a.z).y-bloco.y)>2.4)continue;
  if(!formasDaRoca[a.tipo]&&a.tipo!=='galinha'&&a.tipo!=='pato'){
   if(d<3.5&&!a.vinculo&&!gosta(a,s.item))a.fuga=1.34;
   continue
  }
  const anterior=gestos.escuta.get(a);
  const fugir=!a.vinculo&&!filhote(a)&&!gosta(a,s.item)&&d<(quebra?5.7:forte?3.3:1.95);
  if(anterior&&s.tempo<anterior.inicio+1.2&&(!fugir||anterior.fugir))continue;
  const variacao=ruido(round(a.x),round(a.z),s.seed+floor(a.fase));
  // Um segundo ruído mais forte prolonga a pose de escuta, sem baixar
  // a cabeça por um quadro ou reiniciar a preparação indefinidamente.
  if(anterior?.foco>.5&&fugir&&!anterior.fugir){
   anterior.fugir=true;anterior.x=bloco.x;anterior.z=bloco.z;
   anterior.pausa=s.tempo-anterior.inicio+.18+.13*variacao;
   continue
  }
  gestos.escuta.set(a,{x:bloco.x,z:bloco.z,inicio:s.tempo+.023*d+.09*variacao,
   fugir,pausa:fugir?.22+.13*variacao:.61+.28*variacao,lado:variacao<.5?-1:1})
 }
}
function ouvirImpacto(a){
 const q=gestos.escuta.get(a);
 if(!q)return;
 const t=s.tempo-q.inicio;
 if(t<0)return;
 if(t>q.pausa+1.5||a.susto>0||a.mastiga>s.tempo||a.fuga>0&&!q.partiu){
  gestos.escuta.delete(a);return
 }
 q.olhar=atan2(q.x-a.x,q.z-a.z);
 q.foco=rampa(0,.12,t)*(1-rampa(q.pausa-.11,q.pausa+.18,t));
 if(q.fugir&&!q.partiu&&t>=q.pausa){
  if(a.vinculo||gosta(a,s.item)){q.fugir=false;return}
  q.partiu=true;a.fuga=1.18;
  if(dist(s,a)<6&&(mov.vozAnimal||0)<s.tempo){
   somCurto(a.tipo==='burro'?'cavalo':a.tipo);mov.vozAnimal=s.tempo+3.4
  }
 }
 if(q.partiu){
  q.arranque=rampa(q.pausa+.13,q.pausa+.38,t);
  q.virada=t>=q.pausa+.33?0:sin(PI*rampa(q.pausa,q.pausa+.33,t))
 }
 return q
}
function giroDeEscuta(a,q,normal){
 if(!q?.foco)return normal;
 const lado=curvaAng(a.ang,q.olhar,1)-a.ang;
 return mix(normal,limita(lado,-.64,.64),q.foco)
}
// O casco guarda o contato em coordenadas do mundo até tirar o peso.
// Os pontos vivem só durante a simulação próxima. Nunca viajam no save.
function assentarCascos(a,dt){
 const tam=bestiario[a.tipo][1],equino=a.tipo==='cavalo'||a.tipo==='burro';
 const [w,,,,e,p]=formasDaRoca[a.tipo],solo=cel(a.x,a.z).y;
 let q=gestos.cascos.get(a);
 if(!q||s.tempo-q.t>.24||dist(q,a)>1||q.tipo!==a.tipo){
  q={x:a.x,z:a.z,tipo:a.tipo,patas:[],y:solo,rx:0,rz:0};
  gestos.cascos.set(a,q)
 }
 const dx=a.x-q.x,dz=a.z-q.z,v=hypot(dx,dz)/dt;
 const seno=sin(a.ang),cosseno=cos(a.ang);
 const rapido=rampa(.6,2.6,v),raio=tam*(.19+.13*rapido);
 const giro=abs(curvaAng(a.ang,q.ang??a.ang,1)-a.ang)/dt;
 q.ang=a.ang;
 let media=0,frente=0,lado=0,n=0,livres=2;
 for(const ponto of q.patas)if(ponto.f<1)livres--;
 for(const i of [-1,1])for(const j of [-1,1]){
  const repouso=equino?0:a.repouso||0;
  const x=i*(w*.5-p*.59+.035*repouso)*tam,z=j*(e+.16*repouso)*tam;
  const u=a.x+cosseno*x+seno*z,b=a.z-seno*x+cosseno*z;
  // Na borda, limitar só o eixo que atravessa a parede, mesmo quando
  // o centro do animal já chegou a meio bloco da coluna vizinha.
  const avance=min(.094,.21*tam/max(v,.01))/dt;
  let tx=u+dx*avance,tz=b+dz*avance,base=cel(tx,tz);
  if(base.agua||base.grota?.aberta||base.obj||abs(base.y-solo)>.38){
   const cx=round(a.x),cz=round(a.z),r=.5-p*tam*.63;
   if(round(tx)!==cx)tx=cx+limita(tx-cx,-r,r);
   if(round(tz)!==cz)tz=cz+limita(tz-cz,-r,r);
   base=cel(tx,tz)
  }
  let ponto=q.patas[n++];
  if(!ponto){
   ponto={x:u,z:b,h:solo,f:1,ang:a.ang};
   q.patas.push(ponto)
  }
  // Avançar em diagonais no trote, com defasagem na passada e no galope.
  const fase=a.passo+(i<0?PI:0)+(j<0?(equino&&a.fuga>0?1.02:equino&&v>1?PI:2.47):0);
  const ciclo=floor(fase/(2*PI)),erro=hypot(tx-ponto.x,tz-ponto.z);
  if(livres>0&&ponto.f===1&&ponto.ciclo!=null&&
     (erro>raio*(i===j?.88:1.08)||ciclo!==ponto.ciclo&&erro>.08||v<.04&&erro>.1)){
   livres--;
   ponto.deX=ponto.x;ponto.deZ=ponto.z;ponto.deH=ponto.h;
   ponto.f=0;ponto.duracao=mix(mix(.16,.10,rapido),.064,rampa(1,6,giro));
  }
  ponto.ciclo=ciclo;
  const noAr=ponto.f<1;
  if(noAr||q.t==null){
   ponto.f=min(1,ponto.f+dt/(ponto.duracao||1));
   const f=rampa(0,1,ponto.f);
   ponto.x=mix(ponto.deX??tx,tx,f);ponto.z=mix(ponto.deZ??tz,tz,f);
   ponto.h=mix(ponto.deH??base.y,base.y,f);
   ponto.ang=curvaAng(ponto.ang,a.ang,f);
   if(noAr&&ponto.f===1&&v>.22&&a.repouso<.35&&a.susto<=0&&abs(base.y-solo)<=.38){
    contatoCasco(ponto,base,tam,equino,rapido)
   }
  }else ponto.h=cel(ponto.x,ponto.z).y;
  const apoio=limita(ponto.h,solo-.38,solo+.38);
  media+=apoio;frente+=j*apoio;lado+=i*apoio;
  const atual=noAr?cel(ponto.x,ponto.z).y:apoio;
  const piso=abs(atual-solo)<=.38?atual:apoio;
  ponto.y=max(piso,apoio+sin(PI*ponto.f)*(.127+.065*rapido)*tam)
 }
 const suavizar=q.t==null?1:min(1,dt*17);
 q.y=mix(q.y,media*.25,suavizar);
 q.rx=mix(q.rx,limita(-frente/(4*e*tam),-.33,.33),suavizar);
 q.rz=mix(q.rz,limita(lado/(4*(w*.5-p*.59)*tam),-.24,.24),suavizar);
 q.x=a.x;q.z=a.z;q.t=s.tempo
}

// A perna liga a articulação do tronco à face de cima do casco,
// que permanece horizontal mesmo com o peito inclinado na descida.
const encaixePata=new T.Vector3();
function patasNoSolo(a,q,tam,cor,casco,equino){
 const [w,,h,,e,p]=formasDaRoca[a.tipo];
 let n=0;
 for(const i of [-1,1])for(const j of [-1,1]){
  const alvo=q.patas[n++];
  const topo=encaixePata.set(i*(w*.5-p*.59),-h*.5+.112,j*e).applyMatrix4(matriz);
  const dx=(topo.x-alvo.x)/tam,dz=(topo.z-alvo.z)/tam;
  const dy=max(.08,(topo.y-alvo.y)/tam-.065);
  const u=dx*cos(alvo.ang)-dz*sin(alvo.ang),v=dx*sin(alvo.ang)+dz*cos(alvo.ang);
  const altura=hypot(dy,u,v);
  const anterior=matriz;matriz=eixo;
  local(alvo.x,alvo.y,alvo.z,0,alvo.ang,0,()=>{
   cubo(0,.059,0,p+.012,.118,p*1.23,casco,8);
   local(0,.065,0,atan2(v,dy),0,-atan2(u,hypot(v,dy)),()=>{
    cubo(0,altura*.5,0,p,altura,p*1.06,cor,8);
    if(equino)cubo(0,altura*.8,-.018,p*1.32,altura*.48,.233,cor,8,-.09*j);
    if(a.tipo==='vaca'||equino&&i*j===1)cubo(0,altura*.19,0,p+.009,altura*.24,p*1.1,0xfff4db,8)
   })
  },tam);
  matriz=anterior
 }
}
function passosDaFauna(dt){
 if(serrano()&&s.dentro)return;
 if(serrano())espacamentoDaFauna();
 const lideres=new Map();
 for(const a of fauna){
  const d=dist(s,a);if(d>(s.ajustes?.raio??22))continue;
  const t=s.tempo+a.fase,tipo=a.tipo,calmo=tipo==='tartaruga',isca=d<6&&(serrano()?gosta(a,s.item):s.item===bestiario[tipo][2]);
  const grupo=serrano()&&a.grupo,jovem=filhote(a);
  const pais=jovem&&a.pais.map(id=>s.criacao[id]).filter(Boolean);
  const vinculado=a.vinculo&&!isca;
  const guia=vinculado?(a.seguir?s:jovem&&maisPerto(pais,15,a)):grupo&&lideres.get(grupo);
  if(grupo&&!guia)lideres.set(grupo,a);
  const seguir=guia&&dist(a,guia)>(vinculado?jovem?1.35:2.26-.21*a.vinculo:3.25),alarme=grupo&&!a.vinculo&&!isca&&d<(tipo==='coelho'?3.1:1.1);
  a.susto=max(0,(a.susto||0)-dt);
  if(grupo&&a.repouso<.4&&d<5&&(mov.vozAnimal||0)<s.tempo&&(a.fuga>0||sin(t*1.31)>.88)){
   somCurto(tipo);mov.vozAnimal=s.tempo+3.4
  }
  const ameaca=ataque&&(!direto()||!ataque.recurso)&&(!grupo||ataque.f>.47);
  if(d<3.5&&(alarme||ameaca||mov.acao||vel>.89)&&a.fuga<=0){a.fuga=1.34;if(d<2.3)balao({...a,y:cel(a.x,a.z).y},'!', '#ffec85',1.55)}
  a.fuga-=dt;
  const escuta=ouvirImpacto(a),fugiu=a.fuga>0;
  const parou=escuta&&!escuta.partiu&&escuta.foco>.04;
  const recolher=grupo&&!isca&&(hora()<5.7||hora()>18.6||mov.tempoLocal?.chuva>.71);
  if(a.vinculo&&(isca||a.seguir||seguir)){a.origem.x=a.x;a.origem.z=a.z}
  const casa=dist(a,a.origem)>(recolher&&tipo==='pato'&&cel(a.x,a.z).agua?.27:recolher?.57:a.vinculo?2.1:5);
  const dormir=recolher&&!casa&&!fugiu&&!seguir&&!parou;
  const rumo=escuta?.partiu&&fugiu?escuta.olhar+PI+escuta.lado*.24:parou?escuta.olhar:
   seguir&&!fugiu&&!isca&&!casa?atan2(guia.x-a.x,guia.z-a.z):fugiu?atan2(a.x-s.x,a.z-s.z):isca?atan2(s.x-a.x,s.z-a.z):casa?atan2(a.origem.x-a.x,a.origem.z-a.z):t*.47;
  const comendo=a.mastiga>s.tempo||gestos.acao?.tipo==='oferta'&&gestos.acao.alvo===a;
  const olhar=comendo?atan2(s.x-a.x,s.z-a.z):dormir?a.ang:rumo;
  a.ang=curvaAng(a.ang,olhar,min(1,dt*(comendo?14:fugiu?11:4)));
  const v=(a.susto>.1||parou||comendo||a.seguir&&!seguir&&!fugiu&&!isca?0:fugiu?2.87*(escuta?.arranque??1):dormir?0:seguir&&!isca&&!casa?vinculado?min(3.4+.72*a.vinculo,dist(a,guia)*(.86+.12*a.vinculo)):1.2:isca?d<1.36?0:1.37:casa?.87:sin(t*.88)<-.24?0:.58)*(calmo?.39:tipo==='coelho'?1.41:1);
  const separar=serrano()&&!comendo&&!dormir&&!parou;
  const dx=sin(a.ang)*v+(separar?limita(a.dxGrupo||0,-1,1):0);
  const dz=cos(a.ang)*v+(separar?limita(a.dzGrupo||0,-1,1):0);
  const x=a.x+dt*dx,z=a.z+dt*dz;
  const pato=tipo==='pato'&&grupo;
  const livre=(u,w)=>{
   if(ocupado(u,w))return false;
   const para=cel(u,w);
   if(pato)return passoDoPato(cel(a.x,a.z),para);
   return !para.agua&&(!grupo||!para.grota?.aberta&&abs(para.y-cel(a.x,a.z).y)<.64)
  };
  a.andando=(v>0||abs(dx)+abs(dz)>.032)&&livre(x,z)&&(!grupo||round(x)===round(a.x)||round(z)===round(a.z)||livre(x,a.z)&&livre(a.x,z));
  if(grupo){
   a.repouso=mix(a.repouso||0,dormir||!parou&&!a.andando&&!fugiu&&d>3&&cos(t*.46)>.24?1:0,min(1,dt*5));
   if(!a.andando&&v>0)a.ang+=dt*3
  }
  a.ritmo=mix(a.ritmo||0,a.andando?v:0,min(1,dt*9));
  if(a.andando){a.passo+=dt*(hypot(dx,dz)*4+3);a.x=x;a.z=z}
  else if(escuta?.virada)a.passo+=dt*15*escuta.virada
  if(pato)animarPato(a,dt)
  if(grupo&&formasDaRoca[tipo]&&!jovem&&d<12&&dt>0)assentarCascos(a,dt)
 }
}
function desenharAnimal(a,t){
 const k=a.tipo,[base,escala]=bestiario[k],jovem=filhote(a),ninho=jovem?rampa(0,.52,t-a.adulto+360):1;
 const tam=escala*(jovem?.56+.44*rampa(80,360,360+t-a.adulto):1)*(.68+.32*ninho);
 const cor=jovem&&k==='galinha'?0xffd658:a.tinta||base,b=cubo,d=dist(s,a),longe=d>14;
 const afeto=max(0,min(1,(a.mastiga||0)-t)*1.3);
 if(k==='galinha'||k==='pato')return aveDaRoca(a,t,tam,jovem,ninho,longe,afeto,cor);
 if(k==='coelho')return coelhoDaRoca(a,t,tam,jovem,ninho,longe,afeto,cor);
 if(formasDaRoca[k])return animalDeCampo(a,t,tam,jovem,ninho,longe,afeto);
 const casco=k==='tartaruga',siri=k==='caranguejo',cao=k==='lobo'||k==='raposa',chifre=k==='cabra'||k==='veado';
 const baixo=casco||siri,andar=a.andando?sin(a.passo):0,pulo=.043*abs(andar);
 const h=baixo?.22:.58,larg=siri?.85:.62,compr=siri?.52:.94;
 const tom=cor;
 const sono=a.repouso||0,susto=sin(PI*(a.susto||0)/.25);
 const comer=afeto>0?afeto*(.51+.23*cos(t*19)):!a.andando&&d>2?(1-sono)*(.5+.5*sin(t*(2.5)+a.fase)):0;
 const fechar=afeto>.71||sono>.64||susto>.6||(t+a.fase)%3.66<.119;
 local(a.x,cel(a.x,a.z).y+(h+pulo+.21*sin(PI*ninho)+.23*susto-.12*sono)*tam,a.z,.05*andar-.27*susto,a.ang+(siri?PI/2:0),.044*andar,()=>{
  b(0,0,0,larg,baixo?.27:.49,compr,tom,8);
  if(!baixo)b(0,-.18,.018,larg+.01,.11,compr*.81,0xffd3a3,8);
  if(casco)b(0,.155,0,.56,.16,.77,0x395e35,7);
  if(a.vinculo&&!longe){
   const l=.26;
   b(0,l,.36,.54,.097,.33,jovem?0xffbc46:0x139ba6,8);
   for(const u of [-1,1])b(.24*u,l-.08,.48,.086,.112,.087,ouro,9)
  }
  if(!longe&&a.grupo){
   if(a.variante===2)b(.034,.246,-.15,.27,.04,.33,0xffeccf,8)
  }
  if(cao)b(0,.17,-.55,.19,.56,.16,cor,8,-1.12,0,.34*sin(t*6));
  for(const u of [-1,1]){
   for(const v of [-1,1]){
    const l=baixo?.13:h-.14;
    b(u*(baixo?.37:.18),-.14-l*.48,v*.31,baixo?.24:.134,l,baixo?.26:.155,baixo?cor:0x493334,5,andar*u*v*.52)
   }
   if(siri)b(.46*u,.07,.29,.26,.2,.27,cor,8,0,u*.41,u*andar*.6)
  }
  if(longe&&siri)return;
  local(0,siri?.09:casco?0:.29-comer*.31,siri?.18:.425,comer*.94+.39*sono-.27*max(0,a.fuga),.19*sin(t*2+a.fase),0,()=>{
   const rosto=baixo?.28:jovem?.52:.44;
   if(!siri)b(0,0,0,rosto,rosto,rosto,cor,8);
   if(!baixo)b(0,-.06,.25,.27,.17,cao?.34:.2,0x996b50,8);
   for(const u of [-1,1]){
    b(u*rosto*.31,siri?.146:.047,rosto*.508,.069,fechar?.018:a.fuga>0?.11:.083,.03,escuro);
    if(!fechar&&!longe)b(u*rosto*.31-.013,siri?.161:.066,rosto*.508+.016,.022,.025,.008,0xffffff);
    if(!baixo)b(.16*u,.25,0,.103,.161,.104,cor,8,-.26-.39*susto+.13*sin(t*5+a.fase),0,-u*(.22+.46*sono));
    if(chifre)b(.21*u,.33,-.08,.08,chifre?.41:.21,.09,0xefd2a5,0,-.51,0,-u*.53);
    if(k==='javali')b(.135*u,-.047,.31,.05,.165,.07,0xffecbc)
   }
  })
 },tam)
}

// Perfil lateral em unidades de bloco. Origem no chão, +Z aponta para o focinho.
// A linha do lombo permanece livre para arreios. Os apoios giram no ombro/quadril.
const formasDaRoca={
 // largura, profundidade, altura do dorso, apoio, bitola, espessura da perna
 vaca:[.73,1.13,.64,.52,.41,.205],
 ovelha:[.68,.97,.55,.39,.34,.17],
 porco:[.68,1.04,.56,.34,.36,.19],
 cavalo:[.57,1.18,.54,.73,.445,.161],
 burro:[.56,1.11,.51,.67,.41,.158]
};
function animalDeCampo(a,t,tam,jovem,ninho,longe,afeto){
 const k=a.tipo,vaca=k==='vaca',porco=k==='porco',la=k==='ovelha',burro=k==='burro',equino=burro||k==='cavalo';
 const pelada=la&&s.coletas[a.k]>s.tempo;
 const [w,d,h,l,e,p]=formasDaRoca[k],b=cubo,u=t+a.fase,passo=a.passo;
 const tom=a.tinta||bestiario[k][0],pele=la?0xb99173:tom,claro=0xfff4db,escuro=0x281d26;
 const crina=tom===0xb79977?0xffe3a2:tom===0x62413f?0x33232c:0x452732;
 const sono=a.repouso||0,susto=sin(PI*limita((a.susto||0)/.25,0,1));
 const escuta=gestos.escuta.get(a),foco=escuta?.foco||0;
 const correndo=a.fuga>0||a.ritmo>2.45,trote=equino&&!correndo&&a.ritmo>1;
 const virada=escuta?.virada||0;
 const andar=a.andando?1:virada,balanco=andar*sin(passo);
 const f=virada?.4*virada+(escuta.arranque||0)*(1-.4*virada):(correndo?1:trote?.78:.45)*andar;
 const pulso=sin(u*2.9),erguer=.21*sin(PI*ninho)+.145*susto;
 const pasto=afeto>0?afeto*(.42+.12*cos(t*18)):andar||susto||dist(s,a)<2?0:rampa(.05,.82,sin(u*(porco?1.7:.92)))*(1-sono)*(1-foco);
 const mastiga=pasto*(porco?sin(17*t):sin(t*11)),perto=!longe&&dist(s,a)<4.3;
 const alerta=perto&&!andar&&!pasto&&sono<.05;
 const pisca=sono>.7||afeto>.76||foco<.1&&(u%3.87<.126&&susto<.2);
 const giro=giroDeEscuta(a,escuta,alerta?limita(atan2(sin(atan2(s.x-a.x,s.z-a.z)-a.ang),cos(atan2(s.x-a.x,s.z-a.z)-a.ang)),-.39,.39):.1*sin(1.8*u));
 const y=l+h/2+.009*pulso+erguer+f*(.044-.042*cos(2*passo))-(equino?.06:l*.65)*sono;
 const abaixar=pasto+.28*sono-.31*susto-(equino?.16:.25)*foco,casco=porco?0x773f47:0x392932;
 const apoio=gestos.cascos.get(a);
 const pertoDoSolo=apoio&&apoio.t===s.tempo&&apoio.tipo===k&&!susto;
 const chao=pertoDoSolo?apoio.y:cel(a.x,a.z).y;
 local(a.x,chao+y*tam,a.z,.051*balanco+.057*abaixar-.21*susto+(pertoDoSolo?apoio.rx:0),a.ang,.025*balanco+(pertoDoSolo?apoio.rz:0),()=>{
  // Primeiro a pelagem, com manchas em degraus que dobram sobre a espinha.
  b(0,0,0,w,h+.009*pulso,d,pele,8);
  if(vaca){
   const pinta=tom===0xfff1da?0x553135:claro;
   b(0,-h*.39,.05,w+.012,.15,d*.72,pinta,8);
   for(const lado of [-1,1]){
    const z=lado*(a.variante===1?-.23:.19);
    b(lado*w*.5,.14,z,.018,.362,.32,pinta,8);
    b(lado*.272,h*.5,z,.2,.027,.32,pinta,8);
    if(!longe){
     b(lado*w*.5,-.04,z+.119,.019,.16,.14,pinta,8);
     b(lado*w*.5,.024,-z-.08,.018,.143,.18,pinta,8)
    }
   }
   if(!jovem)b(0,-.344,-.27,.32,.154,.272,0xedac95,8)
  }else if(la&&!pelada){
   b(0,.047,0,.816,.704,1.106,tom,8);
   b(0,.065,.48,.73,.6,.274,tom,8);
   if(!longe)for(let i=0;i<3;i++){
    b(0,.358-.04*abs(i-1),.326*(i-1),.736,.156,.338,tom,0);
    for(const v of [-1,1])b(.397*v,-.081+.052*(i%2),.33*(i-1),.071,.34,.333,tom,0)
   }
  }else if(porco){
   b(0,-.185,.04,.689,.225,.804,0xffb5a0,8);
   if(!longe)for(const v of [-1,1])b(.34*v,.085,-.277,.018,.14,.22,0xe17a75,8)
  }else if(equino){
   b(0,-.018,-.392,.621,.548,.419,pele,8);
   b(0,.017,.395,.598,.561,.399,pele,8);
   if(a.variante===2)for(const v of [-1,1])b(v*.31,.079,-.39,.016,.212,.239,claro,8)
  }
  if(pertoDoSolo)patasNoSolo(a,apoio,tam,pele,casco,equino);
  else for(const i of [-1,1])for(const j of [-1,1]){
   const fase=passo+(i<0?PI:0)+(j<0?(equino&&correndo?1.02:trote?PI:2.47):0);
   const dobrar=equino?0:sono;
   const ang=f*(equino?.8:.94)*sin(fase)+j*(.85*dobrar+.4*susto);
   const altura=(l+.112)*(1-.31*dobrar)-f*.085*max(0,cos(fase));
   const x=i*(w*.5-p*.59);
   local(x,-h*.5+.112,j*e,ang,0,0,()=>{
    b(0,-altura*.45,0,p,altura*.9,p*1.06,pele,8);
    if(equino)b(0,-.149,-.018,p*1.32,.391,.233,pele,8,-.09*j);
    if(!longe&&(vaca||equino&&i*j===1))b(0,-altura+.167,0,p+.009,.183,p*1.1,claro,8);
    b(0,-altura+.059,.007,p+.012,.118,p*1.23,casco,8)
   })
  }
  const abano=sin(u*4.5)*(.22+.12*sin(u))+.11*balanco+.29*virada*(escuta?.lado||1);
  local(0,h*.3,-d*.5,.31+f*.6,0,abano,()=>{
   if(porco){
    b(0,0,-.076,.073,.076,.17,pele);
    b(.042,.04,-.15,.064,.125,.056,pele);b(-.007,.078,-.15,.088,.05,.059,pele)
   }else if(la)b(0,-.13,-.071,.21,.288,.194,pelada?pele:tom,8);
   else{
    const r=equino?.156:.057;
    b(0,-.216,-.035,r,.49,r, equino?crina:pele,8);
    b(0,equino?-.567:-.455,-.059,r+.042,equino?.445:.17,r+.052,equino?crina:escuro,8,.09,0,.46*abano)
   }
  });
  // Levar a cabeça ao pasto num arco, mantendo a nuca presa ao tronco.
  const aceno=(porco?.065*mastiga:.024*mastiga)+.042*balanco;
  const torcer=mix(alerta?.116*sin(u*2):.041*balanco,(escuta?.lado||1)*(porco?.24:.14),foco);
  const vivo=jovem?0xffb644:0x179da0;
  function faixa(y,z,larg){
   if(!a.vinculo||longe)return;
   b(0,y,z,larg,.102,.304,vivo,8);
   b(0,y-.064,z+.147,.098,.105,.061,ouro,9)
  }
  function olhos(x,y,z,lateral){
   for(const v of [-1,1])local(v*x,y,z,0,lateral*v,0,()=>{
    const r=pisca?.021:susto>.4?.142:.108+.022*foco;
    if(!pisca&&!longe)b(v*.015,0,0,.128,r,.022,claro);
    b(-v*.01,0,.009,pisca?.106:.082,r,.022,escuro);
    if(!pisca&&!longe)b(-v*.023,.026,.023,.028,.032,.009,0xffffff)
   })
  }
  if(equino){
   local(0,.119,.421,.444+1.13*abaixar+aceno,giro*.63,torcer,()=>{
    b(0,.27,0,.348,.76,.409,pele,8);
    b(0,.303,-.204,.145,.726,.143,crina,8);
    if(!longe)for(let i=0;i<4;i++)b(.029*sin(4*u-i),.083+.153*i,-.281,.111,.17,.126,crina,8,-.21,0,abano*.44);
    faixa(.25,.042,.37);
    local(0,.628,.086,-.04-.68*abaixar+aceno,giro*.37,0,()=>{
     b(0,0,.056,.414,.439,.485,pele,8);
     b(0,-.052,.362,.345,.32,.35,pele,8);
     b(0,-.096+.013*mastiga,.532,.356,.237,.177,0xa87863,8);
     b(0,.222,.038,.163,.109,.422,crina,8);
     if(a.variante!==1)b(0,.111,.412,.089,.021,.264,claro,8);
     olhos(.207,.038,.147,PI/2);
      for(const v of [-1,1]){
       b(.11*v,-.06,.622,.053,.065,.012,escuro);
       b(.142*v,.304,-.043,.096,burro?.34:.203,.126,pele,8,-.13,0,v*(.18*sin(4*u+v)-.19-.45*susto+foco*.17))
      }
    },jovem?1.13:1)
   })
  }else{
   const largura=vaca?.555:porco?.579:.454,alt=porco?.501:vaca?.533:.445;
   const descer=(vaca?.74:.67)*abaixar+aceno;
   local(0,.146,d*.5-.103,descer,giro,torcer,()=>{
    b(0,0,.087,.421,.371,.37,pele,8);
    faixa(-.135,.092,.501);
    local(0,.053-.103*abaixar,.279,-.07*abaixar,0,0,()=>{
     b(0,0,0,largura,alt,.487,pele,8);
     if(la&&!pelada){
      b(0,.173,-.044,.569,.195,.562,tom,8);
      b(0,.107,.201,.255,.092,.119,tom,8)
     }
     if(vaca)b(0,.174,.244,.134,.18,.015,tom===0xfff1da?0x553135:claro,8);
     olhos(largura*.348,.02,.247,0);
     const fuc=la?.229:porco?.294:.434;
     const nariz=porco?0xffaca1:la?0xf8d5ba:0xf5beac;
     local(0,-.12+.014*mastiga,.29,0,0,0,()=>{
      b(0,0,0,fuc,la?.139:.183,.153,nariz,8);
      for(const v of [-1,1])b(v*fuc*.267,.007,.08,la?.033:.053,porco?.078:.046,.013,porco?0x923f46:0x643942);
      if(!longe)b(0,-.079,.007,fuc*.68,.064,.113,pele,8)
     });
     for(const v of [-1,1]){
      const orelha=.13*sin(u*4+v)+.23*susto+foco*(porco?.37:.58);
      local(largura*v*.464,porco?.22:.144,-.056,0,0,v*(orelha+(porco?.84:-.27)),()=>{
       b(v*.085,0,0,.199,.114,.13,pele,8);
       if(!longe)b(v*.103,0,.066,.122,.067,.014,porco?0xae5057:0xea9886)
      });
      if(vaca&&!jovem)b(v*.201,.307,-.108,.081,.147,.091,0xffdc9a,8,-.19,0,-v*.226)
     }
    },jovem?1.133:1)
   })
  }
 },tam)
}

// O campo de densidade é calculado ao montar o setor. Não consultar terreno()
// de vizinhos durante a montagem evita dependência da ordem dos setores.
function floraDoInterior(a,n){
 const {x,z,y,bioma:b}=a;
 if(a.tipo==='trilha'||a.grota?.aberta||a.construcao||a.coleta||b===15)return false;
 const mata=[1,2,6,9,13,14,18,21].includes(b),alagado=b===17||b===5;
 const seco=b===3||b===4||b===19,praia=b===10,serra=[7,8,16].includes(b);
 const umidade=campo(x,z,77,8)*.75+campo(x,z,21,9)*.25;
 const campoFlores=campo(x,z,8,880),mancha=campo(x,z,5,881)*.67+campo(x,z,17,882)*.33;
 // Clareiras com bordas irregulares e vegetação mais alta junto aos cursos d'água.
 const margem=s.geracao>=8?(a.varzea||0)*(.58+.42*umidade):s.geracao>=7?rampa(.06,.018,abs(campo(x,z,65,12)-.5))*umidade:0;
 const clareira=s.geracao>=7?rampa(.26,.46,mancha):1;
 const densidade=margem*.4+clareira*(b===12?.96:serra?.28:seco||praia?.4:mata?.78:.61)*(mancha*1.7+umidade*.39-.32);
 const f=ruido(x,z,s.seed+5229);
 if(n>densidade||b===4&&f<.66||s.geracao>=8&&y>34)return false;
 const h=.19+.29*f+margem*.24+(seco||alagado?.18:0),giro=f*PI;
 const verde=seco?0xb9a246:alagado?0x5a9655:mata?0x32884b:praia?0x87a04c:serra?0x678e67:0x69a339;
 const ponta=seco?0xf1c25e:serra?0xadc28d:mata?0x8cc84d:0xb8d954;
 const flor=campoFlores>(b===12?.36:.67)&&f>.31&&!praia&&!seco;
 a.botanica=flor?'flor':mata&&mancha>.62?'samambaia':alagado?'junco':seco?'palha':'capim';
 local(x+(n-.5)*.47,y,z+(f-.5)*.42,0,giro,0,()=>{
  if(mata&&campoFlores<.34&&umidade>.5){
   a.botanica='fungo';
   for(let i=0;i<2;i++){
    const r=i?.18:.26;
    cubo(.22*i,r*.4,.14*i,.087,r*.86,.088,0xffedc8,8);
    cubo(.22*i,r*.89,.14*i,r,.105,r,b===13?0x63e6e7:i?0xd29345:0xde6048,8)
   }
   return
  }
  if(mata&&mancha>.62&&!flor){
   for(let j=0;j<5;j++)local(0,0,0,0,j*1.257,0,()=>{
    const r=h*(j%2?1:1.34);
    cubo(.143,r*.43,0,.147,r*1.18,.062,j%2?verde:ponta,7,0,0,-.72,.053)
   });
   return
  }
  for(let i=-1;i<=1;i++){
   const alto=h*(i===0?1.17:i<0?.61:.79);
   cubo(i*.106,alto*.46,i*.052,.094,alto,.085,i===1?ponta:verde,28,0,0,-i*.48,1+alto*.46)
  }
  if(flor){
   const cor=b===9?0xff6236:serra?0xc8ddff:[0xffc334,0xff814f,0xfff8eb,0xe699ff][floor(4*campo(x,z,3,888))%4];
   florDoCampo(h*1.23,cor,verde,f)
  }else if(alagado||b===3)cubo(0,h*1.22,0,.086,.21,.095,alagado?0x9c5d38:0xf1cb6e,13,0,0,0,1+h*1.22)
 })
 return true
}
