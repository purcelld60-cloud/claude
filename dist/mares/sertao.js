'use strict';
// Mundo 4. Dados e receitas próprios. Os mundos já salvos continuam no gerador anterior.
const sobrevivencia=()=>s?.geracao>=4,livreCampo=()=>sobrevivencia()&&!s.sub;
const catalogo=Object.create(null);
function registrar(k,nome,cor,op={}){
 catalogo[k]={nome,cor,...op};nomes[k]=nome;coresItem[k]=cor;
 if(op.hp)resistencia[k]=op.hp;else rotulo[k]=nome
}
function receitaCampo(k,n,linhas,posto=0,livre=false){
 const itens=linhas.map(l=>l.split(' ').map(m=>m==='.'?'':m)),custo={};
 for(const v of itens.flat())if(v)custo[v]=(custo[v]||0)+1;
 formulas.push({k,n,itens,custo,posto,livre,id:formulas.length,campo:true})
}
const matas=[
 ['Carvalho',0x98552c,0xd59955],['Bétula',0xe3d9bf,0xffe3a3],['Acácia',0x844538,0xe67c45],
 ['Pinheiro',0x533438,0xb17346],['Palmeira',0x986440,0xeabd70],['Mangue',0x632d3b,0xc65949],
 ['Cacaueiro',0x6d392a,0xc18852],['Ipê',0x5b435f,0xc39baa]
];
const especie=a=>({21:1,3:2,4:2,6:3,7:3,8:3,10:4,5:5,17:5,2:6,9:6,18:6,12:7,13:7,14:7})[a.bioma]||0;
for(const [k,n,c] of [
 ['graveto','Graveto',0xad6538],['seixo','Seixo',0x98a3ad],['silex','Sílex',0x595376],['fruta','Caju',0xef7123],
 ['fungo','Cogumelo',0xe14a45],['semente','Semente',0xbed357],['concha','Concha',0xffc1aa],
 ['osso','Osso',0xf6e3b3],['galho','Galho seco',0x826046],['lasca','Lasca de cristal',0x69efff],
 ['carvao','Carvão',0x46424c],['estanho','Estanho',0x99bdcb],['prata','Prata',0xe0eff5],
 ['ouroBruto','Ouro de aluvião',0xffba35],['gema','Gema do farol',0xbf7bff],['ferroBruto','Minério de ferro',0xbd8570],
 ['diamante','Diamante',0x62effc],['liga','Liga de alvorada',0xffffd0],['reliquia','Aço do guardião',0xda91ff],
 ['bovina','Carne bovina',0xb84137],['suina','Carne suína',0xff8f86],['cordeiro','Cordeiro',0xe85256],['frango','Frango',0xffaf83],
 ['flecha','Flecha de osso',0xefdfb8],
 ['bronze','Bronze',0xdd9d55],['barro','Argila queimada',0xbe6041]
])registrar(k,n,c);
Object.assign(nutricao,{fruta:15,fungo:6,bovina:9,suina:8,cordeiro:10,frango:7});
for(const [k,n,c,t,forma] of [
 ['terra','Terra',0x986043,2],['grama','Grama',0x82bd51,1],['areia','Areia',0xeac480,3],
 ['argila','Argila',0xab9094,4],['cascalho','Cascalho',0x929293,4],['folha','Folhas',0x79bc49,7],
 ['rocha','Pedregulho',0x7e889c,4],['vidro','Vidro',0x98edf5,12,'janela'],['tijolo','Tijolos',0xbb5939,11],
 ['tora','Tronco descascado',0xe6b674,5],['degrau','Escada',0xbd7538,6,'escada'],['laje','Laje',0xb5b4ab,4,'laje'],
 ['porteira','Porteira da roça',0xaf592e,6,'porteira'],['cerca','Cerca',0xc28141,5,'cerca'],['porta','Porta',0xb66d39,6,'porta'],['alcapao','Alçapão',0xbd8643,6,'tampa'],
 ['muro','Muro',0x7a7881,11,'muro'],['hulha','Bloco de carvão',0x353441,4],['metal','Bloco de cobre',0xee925b,9],
 ['mosaico','Mosaico do farol',0x2ba4b8,11],['bancada','Bancada',0xb86b31,6,'mesa'],['fornalha','Fornalha',0x616678,11,'forno'],['bauCampo','Baú',0xd58b39,6,'bau']
])registrar(k,n,c,{bloco:true,t,forma});
matas.forEach(([n,c,p],i)=>{
 const k='tronco'+i,m='tabua'+i;
 registrar(k,'Tronco · '+n,c,{bloco:true,t:5});
 registrar(m,'Tábuas · '+n,p,{bloco:true,t:6});
 receitaCampo(m,4,[k]);receitaCampo('madeira',1,[m]);receitaCampo('tora',1,[k+' silex'])
});
const oficinaLivre={
 bancada:[1,'madeira madeira','madeira madeira'],graveto:[4,'madeira/madeira'],tocha:[4,'carvao','graveto'],
 fornalha:[1,'pedra pedra pedra','pedra . pedra','pedra pedra pedra'],bauCampo:[1,'madeira madeira madeira','madeira . madeira','madeira madeira madeira'],
 tijolo:[2,'barro barro'],rocha:[1,'pedra'],cerca:[3,'graveto madeira graveto','graveto madeira graveto'],
 laje:[3,'pedra pedra'],degrau:[4,'madeira .','madeira madeira'],muro:[3,'rocha rocha','rocha rocha'],
 porta:[1,'madeira madeira','madeira graveto','madeira madeira'],alcapao:[1,'graveto graveto','madeira madeira'],
 hulha:[1,'carvao carvao','carvao carvao'],metal:[1,'lingote lingote','lingote lingote'],
 mosaico:[2,'concha argila','argila concha'],arco:[1,'graveto fibra .','graveto . fibra','graveto fibra .'],
 martelo:[1,'pedra pedra','graveto .'],escudo:[1,'madeira ferro madeira','madeira madeira madeira','. madeira .'],
 bronze:[2,'lingote estanho'],fibra:[2,'folha folha']
};
for(const [k,[n,...linhas]] of Object.entries(oficinaLivre))receitaCampo(k,n,linhas.flatMap(l=>l.split('/')),k==='bronze'?2:0);
receitaCampo('graveto',2,['galho']);receitaCampo('silex',1,['seixo seixo']);receitaCampo('tocha',2,['fibra graveto','silex .']);
const patamares=[
 ['madeira','madeira',0xdb9951,36,1,9],['pedra','pedra',0x9098ac,80,1.42,14],
 ['lingote','cobre',0xfe8d4a,102,1.75,16],['ferro','ferro',0xe2eeff,155,2,20],
 ['bronze','bronze',0xe49746,190,2.25,22],['aco','aço',0x90bbe4,256,2.6,25],
 ['cristal','cristal',0x57efdf,310,3.25,30],['gema','gema do farol',0xce84ff,430,3.6,36],
 ['ouroBruto','ouro',0xffcc49,72,3.8,16],['diamante','diamante',0x57eafc,476,4.3,34],
 ['liga','liga de alvorada',0xffe692,540,3.92,40],['reliquia','aço do guardião',0xd697ff,612,4.6,43]
];
for(const [i,[m,n,c,hp,velocidade,dano]] of patamares.entries()){
 for(const [uso,[nome,...molde]] of Object.entries({
  picareta:['Picareta','@ @ @','. graveto .','. graveto .'],machado:['Machado','@ @','@ graveto','. graveto'],
  pa:['Pá','@','graveto','graveto'],espada:['Espada','@','@','graveto'],enxada:['Enxada','@ @','. graveto','. graveto']
 })){
  const k=uso+(i+1);
  const nivel=[1,2,3,4,5,6,7,8,3,9,9,10][i];
  const [potencia,ritmo,ataque]=({picareta:[1,1,.52],machado:[1.1,1.18,.9],pa:[.9,.91,.42],espada:[.7,.79,1],enxada:[.82,.92,.38]})[uso];
  registrar(k,nome+' de '+n,c,{uso,nivel,hp,velocidade,forca:potencia*[2.6,3.68,4.2,5.1,5.6,6.2,7.6,8.9,4.7,10.9,11,13][i],
   intervalo:ritmo*[1,1.05,.93,1.08,1.04,1.15,.87,.84,.76,.96,1.13,.92][i],
   dano:round(dano*ataque)});
  receitaCampo(k,1,molde.map(l=>l.replaceAll('@',m)),i<2?0:2)
 }
}
registrar('tesoura','Tesoura de tosquia',0xd6eaf7,{uso:'tesoura',nivel:1,hp:124,forca:3,velocidade:2,dano:3,intervalo:.73});
receitaCampo('tesoura',1,['. ferro','ferro .']);
receitaCampo('pedra',1,['rocha']);
receitaCampo('liga',2,['aco prata','bronze gema'],2);
receitaCampo('reliquia',2,['liga fragmento','fragmento diamante'],2);
const classe=k=>catalogo[k]?.uso||k;
function ferramentaAtual(){
 const o=s.slots[s.slot];
 if(!o?.hp||catalogo[o.k]?.parte)return null;
 return catalogo[o.k]||{uso:o.k,nivel:4,velocidade:2,dano:20+7*s.espada}
}
function miniaturaCampo(k){
 if(catalogo[k].prato||catalogo[k].hortalica)return safraNaMao(k);
 const {uso,cor:c,t,nivel:i,bloco}=catalogo[k],b=cubo;
 if(catalogo[k].parte)return pecaNaMao(catalogo[k]);
 if(bloco)return local(0,-.14,.09,0,.28,0,()=>pecaCampo(k),.42);
 if(['bovina','suina','cordeiro','frango'].includes(k))return pecaDeBolsa(k);
 if(k==='tesoura'){
  for(const d of [-1,1]){
   b(0,.05,d*.094,.09,.16,.14,0xbf542e,9);
   b(0,.26,-d*.054,.05,.32,.063,c,9,-d*.54)
  }
  return
 }
 if(k==='flecha'){b(0,0,0,.06,.61,.06,couro,5);b(0,.33,0,.12,.17,.12,c,9,0,0,.4);b(0,-.25,0,.13,.15,.04,c);return}
 if(k==='diamante'){
  for(const j of [-1,0,1])b(0,.07+j*.117,0,.35-.14*abs(j),.12,.35-.14*abs(j),j>0?0xdfffff:c,12,0,.78);
  return
 }
 if(uso){
  registrarPonta(uso,s.tempo);
  b(0,.12,0,.087,.67,.084,couro,5);
  const liga=ligasDaSerra[catalogo[k].material]?.detalhe??(i>2?ouro:0x775243);
  if(i>=2){
   b(0,-.108,0,.098,.225,.098,0x613730,5);
   for(let j=0;j<3;j++)b(0,-.2+.084*j,0,.106,.018,.106,liga)
  }
  if(i>=4&&uso==='espada'){
   for(const d of [-1,1])b(.22*d,.24,0,.066,.155,.092,liga,9,0,0,-.48*d);
   b(.058,.535,.031,.036,.54,.026,0xfff1d1,9)
  }
  if(i>=3&&uso==='machado')b(0,.33,.208,.14,.17,.17,c,9,.42);
  if(i>=3&&uso==='picareta')for(const d of [-1,1])b(0,.46,d*.214,.14,.11,.14,c,9,-.34*d);
  b(0,.29,0,.115,.11,.108,liga,9);
  if(uso==='espada'){
   b(0,.2,0,.44,.09,.11,liga,9);b(0,.49,0,.15,.58,.078,c,9);
   b(0,.84,0,.085,.14,.064,c,i>6?14:9)
  }else if(uso==='pa'){
   b(0,.51,0,.31,.32,.088,c,4);b(0,.7,0,.22,.08,.08,c)
  }else if(uso==='machado'){
   b(0,.46,.12,.18,.24,.38,c,9);b(0,.42,.31,.12,.37,.08,c,9)
  }else{
   b(0,.49,.05,.12,.14,.5,c,9);
   for(const d of uso==='picareta'?[-1,1]:[1])b(0,.4,d*.32,.098,.26,.093,c,9,-.66*d)
  }
  if(i>=2)b(0,.18,0,.108,.04,.105,liga);
  if(i>3)for(const d of [-1,1])b(.084*d,.44,0,.054,.11,.11,i>6?0x9affff:liga,i>6?14:9);
  if(i>5)b(0,-.17,0,.14,.12,.14,c,12);
  return
 }
 if(k==='graveto'||k==='galho'||k==='osso'){
  b(0,.04,0,.07,.51,.07,c,5);if(k==='galho')b(.07,.11,0,.047,.25,.06,c,5,0,0,-.73);
  if(k==='osso')for(const d of [-1,1])b(0,.05+d*.22,0,.16,.085,.09,c);return
 }
 if(k==='fruta'){
  // Caju da mata. Castanha curva sob a parte larga e folhas no pedúnculo.
  b(0,.063,0,.298,.124,.237,0xd73c23);
  b(0,.158,0,.262,.084,.205,0xff7428);
  b(0,.228,0,.183,.062,.167,0xffae32);
  for(const d of [-1,1]){
   b(.092*d,.289,0,.159,.046,.092,d>0?0x82b935:0x55852a,8,0,.31*d,.37*d);
   b(-.072,.161,.105*d,.055,.079,.018,0xffdb66)
  }
  b(-.019,-.046,0,.108,.109,.099,0x935135,5,0,0,-.26);
  b(.049,-.074,0,.072,.06,.091,0xb57243,5);
  return
 }
 if(k==='fungo'){
  b(0,.03,0,.09,.22,.1,0xffe7b4);b(0,.15,0,.32,.15,.31,c);b(0,.24,0,.21,.07,.2,c);
  for(const d of [-1,1])b(.051*d,.224,.105*d,.054,.057,.046,0xffecb2);
  return
 }
 for(let d=-1;d<=1;d++)b(.082*d,.09,0,.093,(k==='lasca'?.43:k==='semente'?.12:.22)-abs(d)*.08,k==='silex'?.08:.21,c,k==='lasca'?12:4,0,d*.24,-d*.29)
}

// A coleta de superfície é uma função do habitat e da vizinhança. O save guarda só as remoções.
function achado(a){
 if(a.agua||a.rochedo||s.geracao>=8&&a.riacho||a.obj||a.local||a.construcao||a.grota?.aberta||s.colhidos[chave(a.x,a.z)])return;
 const {x,z,bioma:b}=a,c=centro(a.i);
 if(x===c.x-4&&z===c.z+1)return 'graveto';
 if(x===c.x+3&&z===c.z+3)return 'seixo';
 if(a.tipo==='trilha'||ruido(x,z,s.seed+998)>.127)return;
 const perto=([u,v])=>ruido(x+u,z+v,s.seed+802)<natureza[b][3]||x+u===c.x-5&&z+v===c.z+1;
 const op=b===10?['concha','concha','seixo','silex']:b===4||b===19?['osso','silex','galho']:
 [7,8,15,16].includes(b)?['seixo','silex','lasca','carvao']:
 [[1,0],[-1,0],[0,1],[0,-1]].some(perto)?['graveto','galho','fruta','folha','fungo']:
 ['fibra','semente','seixo','graveto','erva'];
 return op[floor(ruido(x,z,s.seed+987)*op.length)]
}
function coletaPerto(){
 const a=vizinho(a=>a.coleta&&(!serrano()||abs(a.y-s.y)<=1.35),1.65);
 if(a)return {obj:'apanhar',a,nome:'Pegar '+nomes[a.coleta]}
}
function apanhar(a){
 if(a!==cel(a.x,a.z)||!a.coleta||dist(s,a)>1.7||s.dentro||serrano()&&abs(a.y-s.y)>1.35)return;
 const k=a.coleta;encarar(a);gesto('bau',.42,a);somCurto('encaixe');
 s.colhidos[chave(a.x,a.z)]=true;receber(k,1);invalidar(a);
 aviso('+1 '+nomes[k]+(direto()?' · E abre as receitas':' · I abre as receitas'));salvar()
}
function invalidar(a){
 revisaoTerreno++;cache.delete(chave(a.x,a.z));
 retirarSetores(a.x,a.z)
}
function pecaCampo(k,aberta=false){
 const b=cubo,{cor:c,forma,t}=catalogo[k];
 if(k==='grama'){
  b(0,.391,0,1,.782,1,0x986043,2);b(0,.891,0,1,.218,1,c,1);
  for(let i=0;i<4;i++)local(0,0,0,0,i*PI/2,0,()=>{
   for(const x of [-.31,.13])b(x,.754,.496,.122,.112,.017,c,1)
  });
  return
 }
 if(forma==='leito'){
  b(0,.064,0,.75,.13,.99,0x744734,8);b(0,.16,.11,.76,.13,.75,c,8);
  b(0,.19,-.36,.66,.14,.25,0xffeaca,8);
  for(const d of [-1,1])b(.28*d,.23,.12,.046,.015,.74,0xe49f48,8);
  return
 }
 if(forma==='fogo'){
  for(let j=0;j<8;j++)b(.37*cos(j*PI/4),.1,.37*sin(j*PI/4),.24,.19,.22,0x73656a,4,0,j*.5);
  for(const d of [-1,1])b(0,.21,0,.15,.14,.74,0x794026,5,0,.75*d);
  b(0,.27,0,.28,.09,.31,0xff7023,14);return
 }
 if(forma==='porteira'){
  for(const u of [-1,1]){
   b(.46*u,.52,0,.1,1.04,.16,c,5);
   b(.46*u,1.04,0,.13,.1,.19,ouro,9);
   local(.42*u,0,0,0,aberta?u*PI*.5:0,0,()=>{
    for(const y of [.33,.8])b(-.21*u,y,0,.42,.12,.13,0xcf8b4c,6);
    b(-.21*u,.57,0,.1,.54,.09,c,t,0,0,-u*.54);
    b(-.36*u,.8,0,.072,.18,.15,ouro,9)
   })
  }
  return
 }
 if(forma==='mesa')return marco({obj:'bancada'});
 if(forma==='forno')return modeloPosto(1);
 if(forma==='bau')return desenharBau(0);
 if(forma==='escada'){
  b(0,.2,0,1,.4,1,c,t);b(0,.6,-.25,1,.4,.5,c,t)
 }else if(forma==='janela'||forma==='cerca'||forma==='muro'){
  for(const d of [-1,1]){
   b(d*.43,.5,0,.14,1,.16,c,t);
   b(0,.5+d*(forma==='janela'?.44:.23),0,1,.12,.14,c,t)
  }
  if(forma==='muro')b(0,.48,0,1,.94,.42,c,t);
  if(forma==='janela')b(.13,.6,0,.044,.42,.08,0xcbf8ff,12,0,0,-.6)
 }else if(forma==='porta'||forma==='tampa'){
  const h=forma==='porta'?2:1;
  local(-.46,0,0,0,aberta?PI/2:0,0,()=>{
   b(.46,h===2?1:.07,0,.94,h===2?2:.14,h===2?.14:1,c,t);
   b(.76,h===2?1:.17,.1,.12,.11,.14,ouro,9)
  })
 }else{
  const h=forma==='laje'?.48:1;
  b(0,h/2,0,1,h,1,c,t);
  if(k==='mosaico')b(0,1,0,.61,.046,.61,ouro,9,0,.78)
 }
}
const estacoesCampo={fogueira:6,bancada:0,fornalha:1,bauCampo:9};
const chaveObra=(a,d=s.dentro)=> (d?'g':'s')+chave(a.x,a.z);
const idPosto=a=>a.interna?'g'+chave(a.x,a.z):chave(a.x,a.z);
function planejar(k){
 if(molhado()||s.sub)return;
 plano=k;aviso('E coloca · toque no terreno · B encerra')
}
function podeInstalar(a,sobre=false){
 if(serrano()&&!s.dentro&&fauna.some(b=>dist(a,b)<.62))return false;
 if(s.dentro&&plano==='leito')return false;
 if(sobre&&direto()&&livreCampo()&&!s.dentro&&a.obj==='estacao'&&a.construcao){
  return dist(s,a)>=.85&&dist(s,a)<=2.43&&abs(a.y+1-altura())<=1.3&&catalogo[plano]?.bloco&&!catalogo[plano].forma
 }
 if(!livreCampo()||a.local||a.obj||a.agua||abs(a.y-altura())>1.3||dist(s,a)<.85||dist(s,a)>2.43)return false;
 const o=s.obras[chaveObra(a)];
 if(s.dentro&&(!a.interna||a.aberta||o||a.teto-a.y<3.38&&plano!=='tocha'&&!catalogo[plano].forma))return false;
 if(!s.dentro&&a.grota?.aberta||o&&(plano==='tocha'||o.at(-1)==='tocha'))return false;
 if(o&&(o.length>=10||catalogo[o.at(-1)].forma||catalogo[plano].forma))return false;
 return !ocupado(a.x,a.z,true)||!!o
}
function instalar(a,sobre=false){
 if(!(catalogo[plano]?.bloco||plano==='tocha')||!s.bolsa[plano]||!podeInstalar(a,sobre))return aviso('Espaço ocupado ou fora do alcance');
 const k=plano,id=chaveObra(a);
 (s.obras[id]??=[]).push(k);if(serrano()&&cercaEm(a.x,a.z,s.dentro))atualizarCercas(a);s.stats.obras++;consumir(k,1);
 if(!s.bolsa[k]||k in estacoesCampo)plano='';
 encarar(a);gesto('obra',.5,a);impacto(a,catalogo[k]?.t===6?'madeira':'pedra','',.36);
 invalidar(a);salvar()
}
function desmontarCampo(a,colher=true){
 const id=chaveObra(a),lista=s.obras[id],k=lista?.at(-1);
 if(!k||dist(s,a)<.83||dist(s,a)>2.5)return;
 const fornoLocal=s.fornos[idPosto(a)];
 if(fornoLocal?.slots&&!fornoLocal.slots.some(Boolean))delete s.fornos[idPosto(a)];
 if(k in estacoesCampo&&(s.fornos[idPosto(a)]||s.baus[idPosto(a)]?.some(Boolean)))return aviso('Esvazie a estação antes de remover');
 if(serrano()&&cercaEm(a.x,a.z,s.dentro))atualizarCercas(a);
 if(a.obj==='abrir')delete s.colhidos[id];
 lista.pop();if(!lista.length)delete s.obras[id];
 if(colher)soltarNoChao(a,k,1);
 gesto('obra',.48,a);
 if(!catalogo[k]?.litico)somCurto('madeira');
 invalidar(a);salvar()
}
function obraFisica(a,d=false){
 if(serrano()&&s.horta[chaveObra(a,d)]){a.obj='canteiro';return}
 const lista=s.obras[chaveObra(a,d)];if(!lista)return;
 const k=lista.at(-1);
 if(k==='tocha'){a.construcao=k;return}
 const f=catalogo[k].forma;
 a.construcao=k;
 if(k==='leito'){a.obj='pouso';a.nome='Descansar ou marcar retorno';return}
 if(k in estacoesCampo){
  a.obj='estacao';a.local={id:estacoesCampo[k],tipo:'estacao',nome:nomes[k],x:a.x,z:a.z}
 }else if(f==='porteira'||f==='porta'||f==='tampa'){
  a.obj='abrir';a.nome=nomes[k];a.aberta=!!s.colhidos[chaveObra(a,d)]
 }else if(!f||f==='laje'||f==='escada'){
  a.piso=a.y;a.y+=f==='laje'?.48:f==='escada'?.8:lista.length;
  a.camadas=lista.length
 }
}
function mostrarObra(a,d=false){
 const lista=s.obras[chaveObra(a,d)];
 if(!lista)return;
 if(a.construcao==='bauCampo'&&gestos.tampa?.k===idPosto(a))return;
 if(serrano()&&cercaEm(a.x,a.z,d))return local(a.x,a.y,a.z,0,0,0,()=>cercaDeCampo(a,d));
 if(lista[0]==='tocha')return cubo(a.x,a.y+.52,a.z,.1,1.04,.1,couro,5);
 lista.forEach((k,j)=>local(a.x,(a.piso??a.y)+j,a.z,0,0,0,()=>pecaCampo(k,a.aberta)))
}
function trabalhoDeCampo(a){
 if(serrano()&&a.obj==='pouso'){acampar(a);return true}
 if(serrano()&&a.obj==='canteiro'){cuidar(a);return true}
 if(a.obj==='apanhar'){apanhar(a.a);return true}
 if(a.obj==='abrir'){
  const k=chaveObra(a);if(dist(s,a)<.72||dist(s,a)>2.4)return true;
  if(serrano()&&!s.dentro&&a.aberta&&fauna.some(b=>dist(a,b)<.67))return aviso('Há um animal passando'),true;
  s.colhidos[k]=!a.aberta;somCurto('abrir');gesto('bau',.52,a);invalidar(a);salvar();return true
 }
 return false
}
function soloAlvo(a=naFrente()){
 if(a.obj||a.local||a.agua||a.construcao||a.tipo==='trilha'||a.grota&&!s.pocos[chave(a.x,a.z)]||dist(s,a)<.8||dist(s,a)>2.4)return;
 const id=chave(a.x,a.z),nivel=s.pocos[id]?.nivel||0;
 const k=a.rochedo||(a.tipo==='areia'?'areia':a.bioma===5?'argila':a.bioma===7?'cascalho':nivel?'terra':'grama');
 return {...a,obj:'solo',material:k,id}
}
function alvoNatural(){
 if(serrano()&&!plano){
  const a=naFrente();
  if(a.construcao&&dist(a,s)>=.83)return a
 }
 if(s.dentro)return faceGaleria();
 if(plano==='escavar')return soloAlvo();
 return vizinho(q=>recursos.includes(q.obj),ferramentaAtual()?2.32:1.76)
}
function exigir(a){
 if(a.obj==='arvore'||a.obj==='solo')return 0;
 return ({ferro:2,cobre:2,ferroBruto:2,estanho:2,prata:3,ouroBruto:3,cristal:4,gema:6})[a.material||a.obj]||1
}
function golpeCampo(a){
 if(serrano())return prepararExtracao(a);
 const t=ferramentaAtual(),nivel=exigir(a),uso=nivel?'picareta':a.obj==='solo'?'pa':'machado';
 if(nivel&&(!t||t.uso!==uso||t.nivel<nivel)){
  recarga=.35;aviso(nomes[a.material||a.obj]+' · use '+nomes['picareta'+nivel]+' ou melhor');return
 }
 const ferramenta=t?.uso===uso,mao=!ferramenta;
 if(mao&&dist(s,a)>1.79){recarga=.27;aviso('Chegue mais perto para bater');return}
 const duracao=mao?.58:max(.32,.61-.086*t.velocidade);
 encarar(a);gestos.minerar++;recarga=duracao;
 ataque={item:mao?'':s.item,slot:s.slots[s.slot],mao,forca:mao?1:t.velocidade*2.6,tipo:2,ang:s.ang,
  duracao,f:0,recurso:a,variacao:gestos.minerar%2,diagonal:a.obj==='arvore'}
}
function contatoCampo(g){
 if(g.rural)return cultivar(g);
 if(g.regra&&(g.recurso.obj==='solo'||g.recurso.obj==='veio')&&s.pocos[g.recurso.id]?.y!==g.pisoAnterior)return;
 // Um recurso recolhido no meio do soco pode preencher a mão antes
 // vazia. Conservar apenas o soco original, sem bônus do novo item.
 if(g.regra&&g.slot!==s.slots[s.slot]&&!(direto()&&g.mao&&!g.slot&&g.indice===s.slot))return;
 if(direto()&&!passagemDaMao(g.recurso,g.recurso.y+.5))return;
 const a=g.recurso,id=idCasa(a.x,a.z)+':'+a.obj,arv=a.obj==='arvore',solo=a.obj==='solo',parede=a.obj==='veio';
 if(dist(a,s)>(g.mao?1.8:2.55)||!g.mao&&(s.slots[s.slot]!==g.slot||!g.slot.hp))return;
 if(!solo&&!parede&&a!==cel(a.x,a.z)||g.regra&&abs(a.y-s.y)>2.32)return;
 if(!g.mao)desgastar(g.item);
 a.abalado=s.tempo;a.total=g.regra?.resistencia??(arv?7:solo?3:5+exigir(a));
 a.hp=s.fraturas[id]=(s.fraturas[id]??a.total)-g.forca;
 if(acaoPad?.bloco===a)$('acaoToque').style.setProperty('--fratura',limita(100*(1-a.hp/a.total),0,100)+'%');
 const tipo=g.regra?.som||(arv?'madeira':solo?'pedra':exigir(a)>1?'metal':'pedra');
 const inicio=partes.length;
 const p=g.face?.p;
 gestos.marca=p&&a.hp>0?{id,face:g.face}:null;
 const ponto=p?{x:p.x,z:p.z,baseForja:p.y}:a;
 impacto(ponto,tipo,a.hp<=0?'CRACK!':g.mao&&gestos.minerar%4===0?'TUM!':'',p?0:arv?1:.47);
 if(p){
  // Lançar as lascas para fora da parede. Evitar um leque na altura dos olhos.
  const n=g.face.normal;
  for(let i=inicio;i<partes.length;i++){
   const q=partes[i],fora=.44+abs(q.vx*n.x+q.vz*n.z)*.35;
   q.vx=q.vx*.38+n.x*fora;q.vz=q.vz*.38+n.z*fora;
   q.vy=q.vy*.52+n.y*.37;q.t*=.78;
   q.lasca=true
  }
 }
 const material=catalogo[arv?'tronco'+especie(a):a.construcao||a.material||a.obj];
 for(let j=inicio;j<partes.length;j+=2){
  partes[j].atlas=material?.t??4;
  partes[j].tom=material?.cor??(a.obj==='ferro'?0xd59269:0x788699)
 }
 if(direto()){
  if(arv)sacudirCopa(a,g);
  avisarFauna(a,g)
 }
 if(arv&&g.mao&&gestos.minerar%5===0){gestos.ferido=.14;balao(s,'Ai!','#ffdf8c',2.5)}
 if(a.hp>0)return;
 if(acaoPad?.bloco===a)soltarAcao();
 delete s.fraturas[id];
 if(g.regra)return quebrarRecurso(a,g);
 if(solo||parede)return cavar(a);
 if(arv){
  soltarNoChao(a,'tronco'+especie(a),3);soltarNoChao(a,'fibra',2);soltarNoChao(a,'cacau',1)
 }else soltarNoChao(a,a.obj==='ferro'?'ferroBruto':a.obj,2);
 editar(a.x,a.z,'');salvar()
}

// Duas superfícies podem ocupar X,Z iguais. A galeria conserva piso, vão e cobertura.
// A consulta do mapa, fauna e setores sempre usa o terreno exterior.
const fundos=[
 ['Jardim de musgo',0x42665d,0x82ef82],['Geodo do farol',0x454675,0x50e7ff],
 ['Salão de calcita',0x796663,0xe6c49a],['Garganta de brasa',0x573947,0xff6024],
 ['Abóbada de gelo',0x6285ae,0x94ecff],['Rio enterrado',0x365775,0x28bacc],
 ['Bosque de esporos',0x664b76,0xff80b4],['Raízes da pausa',0x372741,0xc67bfe]
];
const viz4=[[1,0],[-1,0],[0,1],[0,-1]];
// As galerias secundárias procuram um eixo dentro do distrito. Medir as
// duas bocas e a cobertura no terreno original, sem consultar outras células
// do cache durante a geração. As minas da campanha têm traçado próprio.
function eixoDaGaleria(p){
 const inicio=floor(ruido(p.x,p.z,s.seed+1009)*4);
 for(let i=0;i<4;i++){
  const [dx,dz]=viz4[(inicio+i)%4];
  const x=p.x+19*dx,z=p.z+19*dz;
  if(floor(x/48)!==floor(p.x/48)||floor(z/48)!==floor(p.z/48))continue;
  const saida=geografia(x,z);
  if(abs(p.y-saida.y)>3||saida.b===11||saida.b===22)continue;
  let firme=true;
  for(let j=1;j<=15;j++){
   const q=geografia(p.x+(3+j)*dx,p.z+(3+j)*dz);
   const d=min(j,16-j),piso=mix(p.y,saida.y,j/16)-.59*d;
   if(q.b===11||q.b===22||q.y<piso+(d>=7?3.8:-.25)){firme=false;break}
  }
  if(firme)return {dx,dz,delta:saida.y-p.y}
 }
 return null
}
function galeria(a){
 if(s.chegada&&dist(a,s.chegada)<1.5&&!s.pocos[chave(a.x,a.z)])return;
 const {x,z,i}=a,id=chave(x,z),obra=s.pocos[id],c=centro(i);
 // Uma galeria próxima a cada vila e outras sob os marcos rochosos.
 const p=distrito(floor(x/48),floor(z/48));
 let u=c.x-x-(s.geracao>=6?10:9),v=z-c.z,l=32,sal=i*23,sentido=-1;
 if(u<0||u>l||abs(v)>13){
  if(!p||![4,6,3].includes(p.tipo))u=-1;
  else if(s.geracao>=10){
   if(!p.eixo)u=-1;
   else{
    const {dx,dz}=p.eixo;
    u=(x-p.x)*dx+(z-p.z)*dz-3;v=(z-p.z)*dx-(x-p.x)*dz;
    l=16;sal=p.x+p.z
   }
  }
  else {sentido=p.x%48>0&&p.x%48<24||p.x%48< -24?1:-1;u=(x-p.x)*sentido-3;v=z-p.z;l=16;sal=p.x+p.z}
 }
 let piso,aberta=false,altura=3,profundidade,geodo=false;
 if(u>=0&&u<=l&&abs(v)<=13){
  const d=min(u,l-u),giro=campo(x,z,9,214+sal),eje=round(sin(PI*u/l)*3*sin(.34*u+sal)),r=abs(v-eje);
  const ramal=abs(u-round(l*.48)-round(sin(v*.49)))<=1&&abs(v)<=10;
  // Aberturas variam entre paredões, com câmaras ligadas pelo mesmo eixo.
  const grande=s.geracao>=7;
  const bojo=grande?rampa(.11,.76,campo(x,z,21,552+sal)):0;
  const largura=1+floor(3*giro*min(1,d/9)+bojo*(d<6?3:5)*rampa(0,3,d+1));
  if(s.geracao>=9&&l===32&&d>=9){
   // O eixo, a margem e o tamanho pertencem à galeria, não ao chunk.
   const eixo=12+floor(ruido(c.x,c.z,s.seed+973)*9);
   const margem=ruido(c.x,c.z,s.seed+974)>.5?1:-1;
   const lateral=v*margem;
   const raio=2.6+1.7*campo(x,z,7,975);
   geodo=hypot((u-eixo)*.83,lateral-9)<raio||abs(u-eixo)<=1&&lateral>=0&&lateral<=9
  }
  if(geodo||r<=largura||ramal||s.geracao>=8&&l===32&&abs(v)<=1||s.geracao>=10&&l===16&&!v){
   const passo=min(12,d)+max(0,abs(v)-(grande?6:4))*.75;
   piso=(sentido===-1&&l===32?(c.y??.43):.43)-.59*passo;
   altura=(geodo?5:2.85)+1.4*giro+bojo*4.2;aberta=d<7;
   if(grande&&s.geracao>=8){
    profundidade=d;
    if(l===16){
     piso+=p.y-.43;
     if(s.geracao>=10){
      piso+=p.eixo.delta*u/l;
      // Não estender a borda de uma boca por cima de uma queda lateral.
      if(aberta&&v&&(a.agua||piso>a.y+.3))piso=null
     }
    }
    // Reservar altura para o salto de volta e para ambos os pés
    // ao passar da rampa descoberta para o primeiro trecho coberto.
    altura=max(3.66,altura);
    if(!aberta)piso=min(piso,a.y-3.8)
   }else if(!aberta&&a.y-piso<2.66)piso=a.y-2.8;
  }
 }
 if(obra){piso=obra.y;aberta=obra.aberta}
 if(piso==null||aberta&&a.local)return;
 if(aberta&&a.rochedo){
  if(!obra)delete a.rochedo;
  else if(a.rochedo!=='ardosia')a.rochedo=pedraDoChao({...a,y:piso},{arenito:true})
 }
 const tema=obra?.tema??((s.seed+abs(sal)+floor((x+z*.3)/12)+floor(-piso/4))%8+8)%8;
 if(aberta){
  a.agua=false;a.y=piso;a.tipo='piso';a.obj='';delete a.material
 }
 const g=a.grota={x,z,i,y:piso,profundidade,teto:aberta?Infinity:min(a.y-.14,piso+altura),aberta,interna:true,geodo,tema:geodo?1:tema,obj:'',bioma:a.bioma};
 obraFisica(g,true)
}
function campoLocal(a){
 galeria(a);obraFisica(a);a.coleta=achado(a)
}
function camada(x,z){
 const a=terreno(round(x),round(z));
 if(!s.dentro)return a;
 return a.grota||{x:a.x,z:a.z,i:a.i,y:s.y,parede:true,bioma:a.bioma,obj:''}
}
function atualizarCamada(){
 if(!livreCampo())return;
 const a=terreno(round(s.x),round(s.z)),g=a.grota;
 if(!g){s.dentro=false;return}
 if(g.aberta){
  const escavado=s.pocos[chave(a.x,a.z)];
  s.dentro=escavado?escavado.nivel>=3:g.profundidade!=null?g.profundidade>=3:g.y<.3
 }
}
function paredeMineral(x,z,y,tema){
 return s.geracao>=9?veioProfundo(x,z,y,tema):mineralDaGaleria(x,z,y,tema)
}
function mineralDaGaleria(x,z,y,tema){
 // Várias faces vizinhas amostram o mesmo depósito, com deslocamento por estrato.
 const h=floor(-y),v=campo(x+h*.57,z-h*.31,3,926+tema);
 if(serrano()&&h>=5&&v>.89)return 'diamante';
 if(serrano()&&tema===3&&v<.07)return 'basalto';
 if(v<.22)return 'carvao';
 if(v<.34)return h>4?'ferroBruto':'cobre';
 if(h>=5&&v>.82)return h>=8?'gema':tema===1?'cristal':'ouroBruto';
 if(h>=5&&v>.70)return tema===4?'prata':'cristal';
 if(v>.60)return h>=4?'estanho':'cobre';
 return 'pedra'
}
function faceGaleria(){
 const p=camada(s.x,s.z);
 const ang=round(s.ang/(PI/2))*PI/2,x=p.x+round(sin(ang)),z=p.z+round(cos(ang)),a=terreno(x,z);
 if(a.grota||a.local||a.agua||a.y-p.y<2.64)return;
 return {x,z,y:p.y,obj:'veio',material:paredeMineral(x,z,p.y,p.tema),tema:p.tema,id:chave(x,z)}
}
function cavar(a,drop=a.material){
 const parede=a.obj==='veio',y=parede?a.y:a.y-.5;
 if(!parede&&s.pocos[a.id]?.nivel>=6)return aviso('Escave de lado com uma picareta');
 s.pocos[a.id]={y,tema:a.tema??0,aberta:!parede,nivel:(s.pocos[a.id]?.nivel||0)+1};
 if(drop)soltarNoChao(a,drop,1);invalidar(a);salvar()
}
function viziveis(){
 if(!s.dentro)return [];
 const origem=camada(s.x,s.z),fila=[origem],vistos=new Set([chave(origem.x,origem.z)]);
 for(const q of fila)for(const [dx,dz] of viz4){
  const x=q.x+dx,z=q.z+dz,id=chave(x,z);
  if(vistos.has(id)||hypot(x-origem.x,z-origem.z)>(emPrimeira()?11:7))continue;
  const g=terreno(x,z).grota;
  if(!g||abs(g.y-q.y)>1.1||g.teto-g.y<2.25)continue;
  vistos.add(id);fila.push(g)
 }
 return fila
}
function desenharGaleria(t,luz){
 const vistos=new Set();
 for(const g of mov.sala||[]){
  const {x,z,y,tema}=g,[,cor,tom]=fundos[tema],n=ruido(x,z,s.seed+501);
  if(emPrimeira()){
   // O interior é desenhado apenas a partir da vizinhança conectada.
   if(g.aberta)cubo(x,y-.7,z,1,1.4,1,0x857b73,4);
   else{
    let topo=g.teto+.22;
    for(const [dx,dz] of viz4){
     const q=terreno(x+dx,z+dz).grota;
     if(q&&!q.aberta)topo=max(topo,q.teto+.1)
    }
    cubo(x,(g.teto+topo)/2,z,1,topo-g.teto,1,cor,4)
   }
  }
  if(!g.aberta){
   const base=g.piso??y;
   cubo(x,base-.67,z,1,1.34,1,cor,4);
   if(g.geodo&&!g.construcao&&n>.85){
    for(const d of [-1,0,1]){
     const h=(n-.61)*(d===0?2.5:1.5);
     cubo(x+d*.146,base+h*.46,z+.1*d,.138,h,.139,d===0?0x67f6cc:0x4094cb,12,.13,.62,-.32*d)
    }
    if(n>.965)luz(x,base+.64,z,0x50dfcc,1.2)
   }else if(!g.construcao&&n>.73){
    if(tema===6||tema===0){
     cubo(x,base+.18,z,.09,.38,.08,0xe0d0ab);
     cubo(x,base+.4,z,.32,.14,.32,tom,14);
    }else if(tema===3||tema===5)cubo(x,base+.012,z,.86,.047,.86,tom,12);
    else for(let j=-1;j<2;j++)cubo(x+.15*j,y+.22,z,.117,.72-abs(j)*.35,.12,tom,12,0,.4,-j*.33);
    if(tema!==2&&n>.9)luz(x,y+.63,z,tom,.94)
   }
   if(g.construcao)mostrarObra(g,true);
   if(g.construcao==='tocha'){chama(x,y+1,z,t);luz(x,y+1.2,z,0xff9945,2.4)}
  }
  for(const [dx,dz] of viz4){
   const u=x+dx,v=z+dz,id=chave(u,v);
   if(vistos.has(id)||terreno(u,v).grota)continue;
   vistos.add(id);
   const frente=dx*sin(vista.azimute)+dz*cos(vista.azimute)>0;
   const h=emPrimeira()?(g.aberta?3:max(3,g.teto-y+1.3)):frente?.62:2.58+n;
   cubo(u,y+h/2-.42,v,1,h+.82,1,cor,11);
   const m=paredeMineral(u,v,y,tema);
   if(s.geracao>=9&&metalBruto[m]&&!g.aberta){
    cristaisNaParede(u,v,y,dx,dz,m);
    continue
   }
   if(m!=='pedra'&&!g.aberta)for(let j=-1;j<=1;j++)cubo(u-dx*.493+j*dz*.21,y+.34+n*.22-j*.12,v-dz*.493+j*dx*.21,.18,.17,.18,coresItem[m],12,0,.4,.45)
  }
 }
 if(s.item!=='tocha')luz(s.x,s.y+1.8,s.z,0x6082cb,.14)
}
function atualizarDescoberta(){
 if(!sobrevivencia())return;
 const x=round(s.x),z=round(s.z),k=zona()+'|'+x+','+z+'|'+!!s.dentro+'|'+emPrimeira()+'|'+revisaoTerreno;
 if(mov.ultima===k)return;
 if(mov.destino?.andar&&mov.destino.andar!==andarMapa())mov.destino=null;
 mov.ultima=k;mov.sala=viziveis();
 const camada=andarMapa();
 if(s.dentro){
  for(const g of mov.sala)if(dist(s,g)<=3.3)revelar(camada,g)
 }else{
  const r=s.sub?3:5;
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(i*i+j*j>r*r)continue;
   const a=terreno(x+i,z+j);
   if(s.sub&&a.parede)continue;
   if(s.sub){
    let linha=true;
    for(let n=1;n<r;n++)if(cel(x+i*n/r,z+j*n/r).parede)linha=false;
    if(!linha)continue
   }
   revelar(camada,a)
  }
 }
}
function andarMapa(){return s.sub?'mina '+zona():s.dentro?'subsolo':'superfície'}
function revelar(andar,a){
 const u=floor(a.x/8),v=floor(a.z/8),k=chave(u,v),l=s.nevoa[andar]??={};
 const bits=l[k]??=[0,0],i=(a.z-v*8)*8+a.x-u*8;
 bits[i>>5]|=1<<(i&31);
 if(s.sub)return;
 const id=andar+' '+chave(a.x,a.z);
 if(a.grota?.aberta&&a.y>=.3&&viz4.some(([i,j])=>terreno(a.x+i,a.z+j).grota?.y<a.y))s.vistos[id]={andar,x:a.x,z:a.z,nome:'Boca da serra'};
 if(a.local&&['npc','recanto','estacao','arco','farol','guilda','bancada','memoria'].includes(a.obj)&&!a.construcao)
  s.vistos[id]={andar,x:a.x,z:a.z,nome:a.local.nome};
 if(a.x===centro(a.i).x&&a.z===centro(a.i).z)s.vistos[id]={andar,x:a.x,z:a.z,nome:ilhas[a.i]}
}
function conhecido(andar,x,z){
 const u=floor(x/8),v=floor(z/8),i=(z-v*8)*8+x-u*8;
 return !!(s.nevoa[andar]?.[chave(u,v)]?.[i>>5]&(1<<(i&31)))
}
function pintarExplorado(c,andar,x,z,r){
 const cave=andar!=='superfície';
 const dados=s.nevoa[andar]||{};
 if(cave&&andar!=='subsolo'&&andar!==andarMapa())return;
 const ids=[];
 if(r<=32){
  for(let i=floor((x-r)/8);i<=floor((x+r)/8);i++)for(let j=floor((z-r)/8);j<=floor((z+r)/8);j++)if(dados[chave(i,j)])ids.push(chave(i,j))
 }else ids.push(...Object.keys(dados));
 for(const k of ids){
  const [u,v]=k.split(',').map(n=>8*Number(n));
  if(abs(u-x)>r+8||abs(v-z)>r+8)continue;
  const par=dados[k];
  for(let i=0;i<64;i++){
   if(!(par[i>>5]&(1<<(i&31))))continue;
   const a=u+i%8,b=v+floor(i/8);
   if(cave)c.fillStyle=andar==='subsolo'&&terreno(a,b).grota?.aberta?'#edbc62':'#849cb2';
   else c.fillStyle=corCarta(terreno(a,b));
   c.fillRect(a-.5,b-.5,1.07,1.07)
  }
 }
}
function marcas(andar){
 return [...Object.values(s.vistos),...s.pinos].filter(p=>p.andar===andar)
}
function cartaCampo(andar=andarMapa(),px=9,x=round(s.x),z=round(s.z)){
 const op=[['Mais perto',()=>cartaCampo(andar,min(20,px*2),x,z)],['Mais longe',()=>cartaCampo(andar,max(.5,px/2),x,z)]];
 for(const l in s.nevoa)if(l!==andar&&['subsolo','superfície',andarMapa()].includes(l))op.push([l,()=>cartaCampo(l)]);
 for(const i of s.portos)if(!s.sub&&!s.dentro)op.push(['Voltar a '+ilhas[i],()=>viajar(i)]);
 painel('Carta · '+andar,'<section id="carta"><div><canvas id="ilha" width="584" height="584"></canvas></div><div class="legenda"><strong>SEMENTE '+s.seed+'</strong><p>Norte acima · escolha um ponto já visitado</p><input id="apelido" maxlength="28" placeholder="Nome da marca"><button id="marcar">Marcar aqui</button><button id="baseCasa">Minha base</button><div id="lugares"></div></div></section>',op);
 const el=$('ilha'),c=el.getContext('2d'),pontos=marcas(andar).sort((a,b)=>dist(a,s)-dist(b,s));
 let ponto={x,z,andar};
 function pintar(){
  c.fillStyle='#122234';c.fillRect(0,0,584,584);
  c.save();c.translate(292,292);c.scale(px,px);c.translate(-x,-z);
  pintarExplorado(c,andar,x,z,292/px);c.restore();
  for(const p of pontos)marcador(c,292+(p.x-x)*px,292+(p.z-z)*px,'marca',p.manual?10:6);
  if(andar===andarMapa()){c.fillStyle='#fff4da';c.fillRect(287+(s.x-x)*px,287+(s.z-z)*px,10,10)}
  c.strokeStyle='#ffd461';c.lineWidth=2;c.strokeRect(284+(ponto.x-x)*px,284+(ponto.z-z)*px,16,16);
  $('marcar').textContent='Marcar '+chave(ponto.x,ponto.z)
 }
 el.onclick=e=>{
  const r=el.getBoundingClientRect();
  const a=x+round(((e.clientX-r.left)/r.width-.5)*584/px),b=z+round(((e.clientY-r.top)/r.height-.5)*584/px);
  if(!conhecido(andar,a,b))return aviso('Explore primeiro');
  ponto={x:a,z:b,andar};pintar()
 };
 const gravar=base=>{
  if(!conhecido(andar,ponto.x,ponto.z))return;
  const nome=base?'Minha base':$('apelido').value.trim()||'Marco '+(s.pinos.length+1);
  s.pinos=s.pinos.filter(p=>!(base&&p.base)&&!(p.andar===andar&&p.x===ponto.x&&p.z===ponto.z));
  s.pinos.push({...ponto,nome,base,manual:true});salvar();cartaCampo(andar,px,x,z)
 };
 $('marcar').onclick=()=>gravar(false);$('baseCasa').onclick=()=>gravar(true);
 for(const p of pontos.sort((a,b)=>Number(!!b.manual)-Number(!!a.manual))){
  const botao=(txt,fn)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=fn;$('lugares').append(b)};
  botao(p.nome+' · '+chave(p.x,p.z),()=>{if(andar===andarMapa()){mov.destino=p;fechar()}else cartaCampo(andar,px,p.x,p.z)});
  if(p.manual)botao('Remover '+p.nome,()=>{s.pinos.splice(s.pinos.indexOf(p),1);if(mov.destino===p)mov.destino=null;salvar();cartaCampo(andar,px,x,z)})
 }
 pintar()
}

function atualizarInicio(){
 atualizarCamada();atualizarDescoberta()
}
function radarCampo(){
 const c=$('radar').getContext('2d'),andar=andarMapa();
 c.fillStyle='#102336';c.fillRect(0,0,250,250);c.save();c.translate(125,125);c.rotate(vista.azimute);c.scale(8,8);c.translate(-s.x,-s.z);
 pintarExplorado(c,andar,s.x,s.z,23);
 for(const p of marcas(andar))if(dist(p,s)<18){
  c.fillStyle=p.manual?'#ffaf36':'#13273e';c.fillRect(p.x-.64,p.z-.64,1.28,1.28);
  c.fillStyle=p.manual?'#603122':'#72f7f5';c.fillRect(p.x-.38,p.z-.38,.76,.76)
 }
 c.translate(s.x,s.z);
 if(mov.destino?.andar===andar){
  const p=mov.destino;
  c.save();c.rotate(-atan2(p.x-s.x,p.z-s.z));c.translate(0,min(13,dist(s,p)));
  c.fillStyle='#ffcd41';c.fillRect(-.8,-.8,1.6,1.6);c.restore()
 }
 c.rotate(-s.ang);c.fillStyle='#fffbe2';c.strokeStyle='#17243b';c.lineWidth=.43;
 c.beginPath();c.moveTo(0,1.55);c.lineTo(-1.03,-1.2);c.lineTo(0,-.63);c.lineTo(1.03,-1.2);c.closePath();c.fill();c.stroke();c.restore()
}
function brasasDaFornalha(x,y,z,t,luz,teto){
 cubo(x,y+.49,z+.534,.56,.24,.028,0xc7401c,14);
 for(let j=-2;j<=2;j++){
  const h=.09+.13*abs(sin(t*6+j*3.6));
  cubo(x+j*.105,y+.37+h/2,z+.562,.089,h,.03,0xffb538,14)
 }
 luz(x,y+.58,z+.65,0xff782b);
 const altura=s.dentro?min(1.38,(teto??y+3.2)-y-1.84):1.38;
 for(let i=0;altura>.2&&i<4;i++){
  const q=(t*.76+i*.25)%1,tam=.08+.13*q;
  cubo(x+.19*q+.05*sin(t+q),y+1.72+altura*q,z-.175,tam,tam*.84,tam,q<.16?0xffab3d:0x9690a1,q<.16?14:8,0,q)
 }
}
function desenharCampo(t,luz){
 if(s.dentro)desenharGaleria(t,luz);
 const x=round(s.x),z=round(s.z);
 for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
  const a=cel(x+i,z+j);
  if(a.construcao==='bauCampo'&&gestos.tampa?.k===idPosto(a))local(a.x,a.y,a.z,0,0,0,()=>desenharBau(anguloTampa(idPosto(a))));
  if(a.construcao==='fogueira'){
   chama(a.x,a.y+.27,a.z,t);luz(a.x,a.y+.68,a.z,0xff9336,2.78);
   if(dist(s,a)<3.5&&(mov.fogo||0)<t){somCurto('brasa');mov.fogo=t+1.63;salpico(a,'vapor',3,.42)}
  }
  if(a.construcao==='fornalha'&&s.fornos[idPosto(a)]?.fim>t)brasasDaFornalha(a.x,a.y,a.z,t,luz,a.teto)
 }
 if(plano&&plano!=='escavar'||ataque&&!ataque.recurso||molhado())return;
 const a=ataque?.recurso||(direto()?mov.extracao:alvoNatural());if(!a)return;
 const arv=a.obj==='arvore',r=arv?.32:.49,h=a.y+(arv?1.1:.53);
 const id=idCasa(a.x,a.z)+':'+a.obj,frac=s.fraturas[id];
 const ang=atan2(a.x-s.x,a.z-s.z);
 if(frac>0&&serrano())desenharFratura(a,frac,gestos.marca?.id===id?gestos.marca.face:ataque?.face);
 if(direto())return;
 local(a.x,h,a.z,0,ang,0,()=>{
  if(!ataque)for(const d of [-1,1])cubo(d*.26,0,-r,.043,.46,.044,0xffeba6,14);
  if(frac>0&&!serrano()){
   const n=round(8*(1-frac/(serrano()?regraBloco(a).resistencia:arv?7:5+exigir(a))));
   for(let j=0;j<=n;j++)cubo(.044*(j%2),.23-.09*j,-r-.032,.038,.16,.04,0x25151e,0,0,0,j%2?.76:-.76)
  }
 })
}

// Ranhuras saem de um ponto de impacto. Um golpe forte pode saltar fases.
const etapaFratura=(restante,total)=>limita(Math.ceil(10*(1-restante/total)),0,10);
function desenharFratura(a,frac,face){
 const regra=regraBloco(a),fase=etapaFratura(frac,regra.resistencia);
 const madeira=regra.som==='madeira',metal=regra.som==='metal',vidro=regra.som==='cristal';
 const arv=a.obj==='arvore',solo=a.obj==='solo',obra=!!a.construcao;
 const largura=arv?.22:obra?.5:.4,alto=arv?1.14:obra?(a.piso??a.y)-a.y+.55:.36;
 const escuro=madeira?0x351d1a:vidro?0xcfedff:metal?0x43292a:0x263044;
 const limite=new T.Vector3();
 function linhas(){
  for(let i=0;i<(madeira?3:5);i++){
   const rumo=madeira?PI*(i%2):i*2.513;
   let x=madeira?(i-1)*.067:0,y=0;
   for(let j=0;j<fase-i;j+=2){
    const ang=rumo+(vidro?.06:madeira?.29:.75)*sin(j*4+i+1);
    const r=madeira?.099:.054,dx=sin(ang)*r,dy=cos(ang)*r;
    if(face){
     // Não prolongar uma rachadura para fora da peça atingida.
     limite.set(x+dx,y+dy,-.012).applyMatrix4(matriz).applyMatrix4(face.inversa);
     if(max(abs(limite.x),abs(limite.y),abs(limite.z))>.501)break
    }
    cubo(x+dx/2,y+dy/2,0,vidro?.012:.026,r+.014,.014,escuro,0,0,0,-ang);
    x+=dx;y+=dy
   }
  }
 }
 if(face){
  const {p,normal:n}=face;
  return local(p.x,p.y,p.z,-atan2(n.y,hypot(n.x,n.z)),atan2(n.x,n.z),0,linhas)
 }
 if(solo)return local(a.x,a.y+.012,a.z,PI/2,0,0,linhas);
 for(let j=0;j<2;j++)local(a.x+(j?largura+.008:0),a.y+alto,a.z+(j?0:largura+.018),0,j*PI/2,0,linhas)
}
