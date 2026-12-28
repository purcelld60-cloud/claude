'use strict';
const rotulo={fibra:'Fibra',resina:'Resina',erva:'Erva',cobre:'Cobre',eter:'Éter',basalto:'Basalto',lingote:'Lingote',aco:'Aço',fragmento:'Fragmento',chave:'Chave solar',elixir:'Elixir',cabo:'Cabo',madeira:'Madeira',pedra:'Pedra',ferro:'Ferro',cacau:'Cacau',cristal:'Cristal',bolo:'Bolo',peixe:'Peixe',tocha:'Tocha',moeda:'Moeda'};
const custos=o=>Object.entries(o).map(([k,v])=>v+' '+rotulo[k]).join(' · ');
const tem=o=>Object.keys(o).every(k=>s.bolsa[k]>=o[k]);
function ganha(o,f=1){for(const k in o)s.bolsa[k]+=o[k]*f}
function painel(titulo,texto,op=[]){
 soltar();ataque=null;
 const p=$('folha'),d=$('painel');
 p.innerHTML='<button aria-label="Fechar" class="fechar">×</button><h2>'+titulo+'</h2>'+texto;
 p.firstChild.onclick=fechar;
 op.forEach(([label,acao,ok=true],i)=>{
  const botao=document.createElement('button');
  botao.textContent=label;botao.disabled=!ok;botao.onclick=acao;
  if(!i)botao.className='destaque';p.append(botao)
 });
 if(!d.open)d.showModal();d.scrollTop=0
}
function fechar(){$('painel').close();salvar()}
function recuperar(){
 if(s.pv>=maxPV())return aviso('Vida cheia');
 if(!tem({bolo:1}))return aviso('Procure bolo na feira ou fale com Lucas');
 gesto('comer',.84);s.bolsa.bolo--;s.pv=min(s.pv+60,maxPV());aviso('Bolo de cacau  ·  '+s.bolsa.bolo+' na mochila');particulas(s,0x64fdb7)
}
function oficina(a){
 const receitas=[
  ['Forjar espada','espada',{ferro:2,madeira:2},3],['Reforçar colete','colete',{ferro:3,cristal:1},3],
  ['Ferramentas de ferro','picareta',{ferro:2,pedra:2},1],['Balde de rega','balde',{madeira:3,ferro:1},1],
  ['Três tochas','tocha',{madeira:2},Infinity],['Moqueca  ·  2 bolos','bolo',{peixe:1,cacau:1},Infinity]
 ];
 painel('Forja e bancada','<p>Encontre ferro e cristal nos braços laterais das minas. A espada reforça golpes e magia. O colete aumenta a vida e absorve dano.</p>',
 receitas.filter(([,k,,lim])=>!(s[k]>=lim)).map(([nome,k,custo])=>[nome+'  ·  '+custos(custo),()=>{
  ganha(custo,-1);if(k==='tocha')s.bolsa.tocha+=3;else if(k==='bolo')s.bolsa.bolo+=2;else s[k]++;
  if(k==='balde')receber('balde',1);
  trabalhar(a,k);empunhar(k==='balde'||k==='tocha'?k:'espada');fechar();hud()
 },tem(custo)]))
}
function feira(){
 painel('Feira de Itabuna','<em>'+s.bolsa.moeda+' moedas</em>',[
  [{peixe:1},{moeda:9}],[{cacau:2},{moeda:6}],[{moeda:5},{bolo:1}],[{moeda:4},{madeira:3}],[{moeda:10},{ferro:1}]
 ].map(([a,b])=>[custos(a)+'   →   '+custos(b),()=>{ganha(a,-1);ganha(b);feira()},tem(a)]))
}
const pedidos=[
 ['Mutirão do cais',{madeira:6},{moeda:12,ferro:2},'Jorge','madeira'],
 ['Cozinha de Lucas',{peixe:2},{moeda:18,bolo:3},'Lucas','bolo'],
 ['A forja da serra',{ferro:4},{moeda:27,cristal:2},'Paulinha','ferro'],
 ['Reabrir as galerias',null,{moeda:32,cristal:3},'Fred','cacau']
];
function guilda(){
 const op=[],turnos=()=>Object.keys(s.tarefas).reduce((o,j)=>{
  const n=min(5,floor((s.tempo-s.tarefas[j])/75));if(n>0)o[pedidos[j][4]]=n;return o
 },{});
 const caixa=turnos();
 if(Object.keys(caixa).length)op.push(['Recolher  ·  '+custos(caixa),()=>{
  ganha(caixa);for(const j in s.tarefas)if(caixa[pedidos[j][4]])s.tarefas[j]=s.tempo;
  salvar();guilda()
 }]);
 let texto='<p>Conclua um pedido para ganhar a ajuda de um morador. Cada turno dura 75 segundos de jogo. A despensa guarda cinco de cada item.</p>';
 pedidos.forEach(([nome,custo,premio,pessoa,item],j)=>{
  if(j in s.tarefas){texto+='<p><em>✓ '+pessoa+' reúne '+rotulo[item].toLowerCase()+'</em></p>';return}
  const pronto=custo?tem(custo):s.stats.vitorias>=5;
  op.push([nome+' · '+(custo?custos(custo):min(5,s.stats.vitorias)+'/5 vitórias')+' → '+custos(premio),()=>{
   if(custo)ganha(custo,-1);ganha(premio);s.tarefas[j]=s.tempo;salvar();guilda()
  },pronto])
 });
 painel('Guilda dos Cacaueiros',texto,op)
}
const acabamentos=[['Granito',0x818997,11],['Coral',0xd45d48,11],['Índigo',0x5461b8,15],['Jade',0x25a385,4],
 ['Cal',0xffefce,11],['Mel',0xedaf4b,4],['Ametista',0xa05cba,12],['Basalto',0x364153,15]];
let acabamento=0;
function revestir(){
 painel('Pedra colorida','<p>Selecione o acabamento da próxima camada. Cada bloco usa uma pedra.</p>',acabamentos.map(([nome,tom],i)=>[nome,()=>{acabamento=i;plano='bloco';fechar()}]));
 $('folha').querySelectorAll('button:not(.fechar)').forEach((el,i)=>el.style.borderLeft='20px solid #'+acabamentos[i][1].toString(16).padStart(6,'0'))
}
const plantas={
 bloco:['Bloco de pedra',{pedra:1}],ponte:['Ponte sobre a água',{madeira:1}],tocha:['Tocha',{tocha:1}],
 mesa:['Bancada',{madeira:4,pedra:2}],abrigo:['Chalé pronto',{madeira:9,pedra:3}],agua:['Cacaueiro',{}],remover:['Desmontar',{}]
};
function construir(){
 if(plano){plano='';return aviso('Construção encerrada')}
 if(s.sub||s.barco||molhado())return aviso('Construa em terra firme');
 painel('Construção','<p>Vire o herói e pressione E ou toque perto dele. Verde indica espaço livre. Pressione B para sair. Empilhe até quatro blocos. Desmonte para recuperar o material.</p>',
 Object.keys(plantas).filter(k=>k!=='agua').map(k=>{
  const [nome,custo]=plantas[k];return [nome+(k==='remover'?'':'  ·  '+custos(custo)),()=>{if(k==="bloco")return revestir();plano=k;fechar()},tem(custo)]
 }))
}
function naFrente(){
 const d=plano==='abrigo'?2.8:1.35;
 return cel(s.x+sin(s.ang)*d,s.z+cos(s.ang)*d)
}
function valido(a){
 if(!plano||s.sub||s.barco||molhado()||dist(s,a)>.01+(plano==='abrigo'?4:2.45))return false;
 if(plano==='remover')return !!s.edicoes[idCasa(a.x,a.z)]&&a.obj!=='agua'&&a.obj!=='arvore'&&dist(s,a)>.83;
 if(plano==='bloco'&&a.obj==='bloco')return a.camadas<4&&dist(s,a)>.85;
 if(a.parede||a.obj||a.local||dist(s,a)<(plano==='abrigo'?2.1:.72)||a.agua!==(plano==='ponte'))return false;
 if(plano==='agua'&&a.tipo!=='grama')return false;
 const r=plano==='abrigo'?1:0;
 for(let x=a.x-r;x<=a.x+r;x++)for(let z=a.z-r;z<=a.z+r;z++){
  const q=cel(x,z);
  if(q.obj||q.y!==a.y||ocupado(x,z,true))return false
 }
 return true
}
function colocar(a){
 if(!valido(a))return aviso('Procure espaço livre  ·  B para sair');
 const k=idCasa(a.x,a.z),c=plantas[plano][1];
 if(!tem(c)){plano='';return aviso('Falta material')}
 if(gasto('martelo')&&plano!=='remover'&&plano!=='agua')return aviso('Repare o martelo na mochila')
 if(plano==='remover'){
  ganha(plantas[a.obj][1]);
  if(a.obj==="bloco"&&s.cores[k])s.cores[k].length=max(0,a.camadas-1);
  if(a.camadas>1){s.pilhas[k]=a.camadas-1;editar(a.x,a.z,'bloco')}
  else{delete s.pilhas[k];editar(a.x,a.z,'')}
 }
 else{
  ganha(c,-1);if(plano==='bloco'){
   const idx=a.camadas||0;s.pilhas[k]=idx+1;s.cores[k]??=[];s.cores[k][idx]=acabamento
  }editar(a.x,a.z,plano);s.stats.obras++;
  if(plano==='agua'){s.cheio=false;empunhar('balde');s.mudas[k]=s.tempo+35;aviso('Cacaueiro regado  ·  35 s')}
 }
 encarar(a);gesto(plano==='agua'?'regar':'obra',.65,a);impacto(a,plano==='agua'?'agua':'madeira','',.44);animar('martelo');if(plano!=='agua'&&plano!=='remover')desgastar('martelo');salvar();
 if(!tem(c)||!['bloco','tocha','ponte'].includes(plano))plano=''
}
function regar(){
 if(!s.balde)return aviso('Fabrique o balde na bancada');
 if(s.sub)return aviso('Leve o balde à superfície');
 plano='';
 if(s.cheio){
  if(s.barco||molhado())return aviso('Procure grama em terra firme');
  plano='agua';aviso('Regue um bloco de grama com E')
 }else if(molhado()||vizinho(a=>a.agua,2.25)){
  s.cheio=true;empunhar('balde');animar('agua');aviso('Balde cheio  ·  Use V na grama')
 }else aviso('Chegue perto do mar')
}

// Um único conjunto de pilhas. A campanha consulta seus totais por s.bolsa.
const equipamento=['colete','capa','escudo'],resistencia={espada:160,picareta:112,machado:96,arco:80,martelo:96};
const nomes={...rotulo,espada:'Espada',picareta:'Picareta',machado:'Machado',arco:'Arco',martelo:'Martelo',
 garrafa:'Água com gás',balde:'Balde',escudo:'Escudo',colete:'Colete',capa:'Capa'};
const coresItem={fibra:0xefd888,resina:0xf59526,erva:0x74d654,cobre:0xd87349,eter:0xef80fc,basalto:0x655272,lingote:0xff9a52,aco:0xbaceff,fragmento:0xffce63,chave:0xfdae1b,elixir:0xbf64ff,cabo:0xb17a42,espada:0x8ce7ff,picareta:0xbde5ed,machado:0xb5c7df,arco:0xebac50,martelo:0x86adbe,
 madeira:0xca7f37,pedra:0x9eafbb,ferro:0xcceaff,cacau:0xd87737,cristal:0x43f9cf,bolo:0xffc38e,peixe:0x36ccd9,
 tocha:0xffb334,moeda:0xffcd38,escudo:0x53bed4,colete:0x8dbfe8,capa:0xe8584d,garrafa:0x54defd,balde:0x87a2ad};
const limitePilha=k=>rotulo[k]?64:k==='garrafa'?16:1;
const protecao=()=>!s.slots||s.slots[36]?s.colete:0;
function iniciarBolsa(){
 if(!s.slots){
  const antes=s.bolsa;
  s.solo=[];s.slots=Array(39).fill(null);
  Object.keys(resistencia).forEach((k,i)=>s.slots[i]={k,n:1,hp:resistencia[k]});
  equipamento.forEach((k,i)=>s.slots[36+i]={k,n:1});
  for(const k of ['tocha','bolo','pedra','madeira','ferro','cacau','moeda','cristal','peixe'])receber(k,antes[k]||0);
  if(s.balde)receber('balde',1);
  receber('garrafa',1);
  s.slot=max(0,s.slots.slice(0,9).findIndex(o=>o?.k===s.item))
 }
 const bolsa={};
 for(const k in rotulo)Object.defineProperty(bolsa,k,{enumerable:true,
  get(){return s.slots.reduce((n,o)=>o?.k===k?n+o.n:n,0)},
  set(valor){
   const d=valor-bolsa[k];
   if(d>0)receber(k,d);else if(d<0)consumir(k,-d)
  }});
 Object.defineProperty(s,'bolsa',{value:bolsa,enumerable:false,configurable:true});
 sincronizar();if(s.item==='espada')gestos.emPunho=Infinity
}
function guardarPilha(k,n){
 const limite=limitePilha(k);
 for(const o of s.slots){
  if(!n)break;
  if(o?.k!==k)continue;
  const cabe=min(n,limite-o.n);o.n+=cabe;n-=cabe
 }
 for(let i=0;n&&i<36;i++)if(!s.slots[i]){
  const cabe=min(n,limite);s.slots[i]={k,n:cabe};n-=cabe
 }
 return n
}
function receber(k,n){
 const resto=guardarPilha(k,n);
 if(resto){largado(k,resto,false);aviso('Mochila cheia · sobrou material no chão')}
 sincronizar()
}
function largado(k,n,esperar){
 const a=s.solo.find(a=>a.k===k&&a.sub===zona()&&dist(s,a)<.6);
 if(a){a.n+=n;a.esperar||=esperar}
 else s.solo.push({k,n,x:s.x,z:s.z,sub:zona(),esperar})
}
function consumir(k,n){
 for(let j=-1;j<36&&n>0;j++){
  const i=j<0?s.slot:j,o=s.slots[i];if(o?.k!==k)continue;
  const q=min(n,o.n);n-=q;o.n-=q;if(!o.n)s.slots[i]=null
 }
 sincronizar()
}
function sincronizar(){
 const k=s.slots[s.slot]?.k||'';
 s.item=k==='balde'&&s.cheio?'agua':k
}
function empunhar(k){
 const i=s.slots.findIndex(o=>o?.k===k);
 if(i<0)return;
 if(i<9)s.slot=i;
 else [s.slots[s.slot],s.slots[i]]=[s.slots[i],s.slots[s.slot]];
 sincronizar()
}
function escolher(i){
 s.slot=i;plano='';sincronizar();
 gestos.troca=.18;gestos.emPunho=s.item==='espada'?Infinity:0;
 somCurto('abrir');barra()
}
function desgastar(k){
 const o=s.slots.find(o=>o?.k===k);if(!o?.hp)return;
 if(!--o.hp)aviso(nomes[k]+' desgastado · repare na mochila')
}
function gasto(k){return s.slots.some(o=>o?.k===k&&o.hp===0)}
function objetosSoltos(dt){
 for(const a of s.solo){
  if(a.sub!==zona())continue;
  if(dist(a,s)>1.35){a.esperar=false;continue}
  if(a.esperar)continue;
  const antes=a.n;a.n=guardarPilha(a.k,a.n);
  if(antes!==a.n){somCurto('abrir');sincronizar();aviso('+'+(antes-a.n)+' '+nomes[a.k])}
 }
 if(s.solo.length)s.solo=s.solo.filter(a=>a.n>0);
 if(mov.tiros.length)mov.tiros=mov.tiros.filter(p=>avancarFlecha(p,18*dt))
}

function usar(){
 if(forja>0||mov.acao)return;
 const k=s.item;
 if(k==='bolo')return recuperar();
 if(k==='garrafa'){
  if(s.pm>=100)return aviso('Mana cheia');
  consumir(k,1);gesto('beber',1.26);s.pm=min(100,s.pm+60);return
 }
 if(k==='balde'||k==='agua')return regar();
 if(k==='martelo')return construir();
 if(['madeira','pedra','tocha'].includes(k)){
  if(s.sub||molhado())return aviso('Construa em terra firme');
  plano={madeira:'ponte',pedra:'bloco',tocha:'tocha'}[k];
  return aviso('Aponte e confirme com E')
 }
 if(resistencia[k])return pedir('golpe');
 if(k)aviso(descricao(k))
}
function descricao(k){
 return ({espada:'Dano '+(gasto(k)?9:20+7*s.espada)+' · J golpe, F defesa',picareta:'Quebra pedra e minério · +'+s.picareta,
 machado:'Corta árvores · +'+s.picareta,arco:'J dispara · alcance 12 blocos',martelo:'Abre o menu de construção',
 capa:'Tecido ao vento',colete:'+'+15*s.colete+' PV · −'+3*s.colete+' de dano',escudo:'F bloqueia 70% de dano',
 bolo:'Recupera 60 PV',garrafa:'Recupera 60 de mana',balde:s.cheio?'Regue a grama':'Encha na praia',
 moeda:'Compras na feira',madeira:'Ponte ou material de construção',pedra:'Coloque um bloco',tocha:'Ilumine a trilha ou coloque no chão',
 cristal:'Reforça o colete na forja',peixe:'Ingrediente da moqueca',cacau:'Ingrediente de bolo',ferro:'Melhora armas na forja'})[k]
}
const imagens=new Map();
function iconeItem(k){
 if(imagens.has(k))return imagens.get(k);
 const c=document.createElement('canvas');c.width=c.height=16;
 const p=c.getContext('2d'),cor='#'+coresItem[k].toString(16).padStart(6,'0'),luz='#fff4c8',sombra='#57343a',metal='#a3ced3';
 const r=(x,y,w,h,f=cor)=>{p.fillStyle=f;p.fillRect(x,y,w,h)};
 if(resistencia[k]&&k!=='arco'){
  for(let i=1;i<12;i++){
   r(i,13-i,3,3,sombra);r(i,13-i,2,2,k==='espada'&&i>4?cor:'#e89948')
  }
  if(k==='espada'){
   for(let i=0;i<7;i++){r(2+i,7+i,2,2,'#f6b431');r(7+i,7-i,2,1,luz)}
  }else if(k==='picareta'){
   for(let i=0;i<8;i++)r(6+i,1+i,2,3);
   r(4,1,4,2);r(13,8,2,4)
  }else{r(6,2,7,6);r(9,5,6,4);r(7,2,6,1,luz);if(k==='machado')r(10,7,5,3,luz)}
 }else if(k==='arco'){
  for(let i=1;i<15;i++){r(4,i,1,1,luz);r(11-floor((i-7.5)**2/6),i,2,1)}
  r(1,7,14,1,metal);r(12,6,2,3,metal)
 }else if(k==='tocha'){
  r(7,5,3,10,'#ae6435');r(6,3,5,5,'#ff692e');r(7,1,3,5);r(8,3,1,4,luz)
 }else if(k==='bolo'){
  r(2,6,12,7,'#9e4827');r(2,10,12,1);r(2,5,12,4,luz);r(4,3,8,3,luz);
  for(let i=0;i<3;i++)r(4+i*3,4+(i%2)*2,2,2,'#ec5342')
 }else if(k==='garrafa'||k==='balde'){
  r(4,6,8,8);r(6,3,4,4);r(5,2,6,2,metal);r(9,7,2,5,luz);r(4,10,8,1,'#106ac1')
 }else if(equipamento.includes(k)){
  r(3,3,10,9);r(5,11,6,3);r(6,3,4,3,sombra);r(7,6,2,7,luz);
  if(k==='colete'){r(1,4,3,4);r(12,4,3,4)}
 }else{
  r(3,4,10,9);r(5,2,6,12);r(4,4,4,2,luz);r(10,8,3,5,'#172a434f');
  if(k==='peixe')r(1,7,3,5);
  if(k==='madeira'||k==='pedra'){r(2,2,12,12);r(2,2,12,3,'#fff5b977');for(let j=0;j<3;j++)r(4+3*j,6+j,2,5-j,'#17192d50')}
 }
 imagens.set(k,c.toDataURL());return imagens.get(k)
}
function casa(i,ativo){
 const o=s.slots[i],nome=o?nomes[o.k]:i>35?nomes[equipamento[i-36]]:'Vazio';
 return '<button data-casa="'+i+'" title="'+nome+'" class="casa'+(ativo?' atual':'')+'">'+
 (i<9?'<small>'+(i+1)+'</small>':'')+
 (o?'<img draggable="false" alt="'+nome+'" src="'+iconeItem(o.k)+'">'+
 (o.hp!=null?'<i style="width:'+round(90*o.hp/resistencia[o.k])+'%"></i>':'<b>'+o.n+'</b>'):'<span>·</span>')+'</button>'
}
let chaveBarra='';
function barra(){
 const chave=s.slot+JSON.stringify(s.slots.slice(0,9));
 if(chave===chaveBarra)return;
 chaveBarra=chave;
 $('barra').innerHTML=s.slots.slice(0,9).map((o,i)=>casa(i,i===s.slot)).join('');
 $('barra').onclick=e=>{
  const b=e.target.closest('[data-casa]');if(!b)return;
  const i=+b.dataset.casa;if(i===s.slot)usar();else escolher(i)
 }
}

function transferir(i,j,metade=false){
 const a=s.slots[i],b=s.slots[j];
 if(!a||i===j||j>=36&&equipamento[j-36]!==a.k||i>=36&&b&&equipamento[i-36]!==b.k)return false;
 if(metade&&(a.n<2||b&&a.k!==b.k))return false;
 if(b?.k===a.k||metade){
  const n=min(metade?floor(a.n/2):a.n,limitePilha(a.k)-(b?.n||0));
  if(!n)return false;
  s.slots[j]={k:a.k,n:(b?.n||0)+n};a.n-=n;
  if(!a.n)s.slots[i]=null
 }else [s.slots[i],s.slots[j]]=[b,a];
 s.pv=min(s.pv,maxPV());sincronizar();gestos.emPunho=s.item==='espada'?Infinity:0;somCurto('abrir');return true
}
let provador,anguloModelo=-.44;
function verRoupa(){
 if(!provador){
  const grupo=new T.Scene(),modelo=iniciarLote(410),camera=new T.OrthographicCamera(-1.33,1.33,1.51,-1.51,.1,16);
  const alvo=new T.WebGLRenderTarget(220,250);
  alvo.texture.colorSpace=T.SRGBColorSpace;
  modelo.material=new T.MeshLambertMaterial();
  const luz=new T.DirectionalLight(0xffecc8,2.1);luz.position.set(-1,2,3);
  grupo.add(modelo,new T.HemisphereLight(0xfff5ec,0xa5bdff,1.88),luz);
  grupo.background=new T.Color(0x13293a);camera.position.set(0,1.82,6);camera.lookAt(0,1.23,0);
  provador={grupo,modelo,camera,alvo}
 }
 const {grupo,modelo,camera,alvo}=provador;
 const g={...gestos,espada:1,virar:0,nado:0,ferido:0,olhar:0,acao:null,oficio:null,curva:0,ar:0,impulso:0,apoio:0,subida:0,acel:0,troca:0};
 preencher(modelo,()=>pessoa(s.hero,0,0,0,anguloModelo,1,0,0,0,s.item,1,0,protecao(),false,null,g));
 const antigo=render.getRenderTarget(),pixels=new Uint8Array(220*250*4);
 try{
  render.setRenderTarget(alvo);render.render(grupo,camera);
  render.readRenderTargetPixels(alvo,0,0,220,250,pixels)
 }finally{render.setRenderTarget(antigo)}
 const c=$('modelo').getContext('2d'),imagem=c.createImageData(220,250);
 for(let i=0;i<250;i++)imagem.data.set(pixels.subarray(i*880,(i+1)*880),(249-i)*880);
 c.putImageData(imagem,0,0)
}
function mochila(){
 painel('Mochila','<section id="inventario"></section>');
 const raiz=$('inventario');
 let alvo=s.slot,origem=null,metade=false,arrasto=null;
 function listar(){
  const o=s.slots[alvo],k=o?.k;
  const grupo=(i,n)=>Array.from({length:n},(_,j)=>casa(i+j,alvo===i+j)).join('');
  const divisao=o?.n>1,vestir=equipamento.includes(k);
  raiz.innerHTML='<div class="traje"><button id="girar" title="Girar modelo"><canvas id="modelo" width="220" height="250"></canvas>↻ '+herois[s.hero]+'</button>'+
   '<div class="armadura">'+grupo(36,3)+'</div></div><div class="conteudo"><div class="pilhas">'+grupo(9,27)+'</div>'+
   '<div class="pilhas rapida">'+grupo(0,9)+'</div><div class="detalhe"><strong>'+(k?nomes[k]:'Espaço livre')+
   (o?.hp!=null?' · '+o.hp+'/'+resistencia[k]:'')+'</strong>　'+(k?descricao(k):alvo>=36?nomes[equipamento[alvo-36]]:'')+'</div></div>'+
   '<div class="opcoes"><div id="dica">'+(metade?'Toque no destino da metade.':origem!==null?'Toque no destino para mover.':'Arraste ou toque na origem e no destino.')+'</div></div>';
  function opcao(label,fn){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;raiz.querySelector('.opcoes').append(b)
  }
  $('girar').onclick=()=>{anguloModelo+=PI/2;verRoupa()};
  if(o&&vestir)opcao(alvo>=36?'Retirar':'Vestir',()=>{
   const i=alvo>=36?s.slots.findIndex((o,i)=>!o&&i<36):36+equipamento.indexOf(k);
   if(i<0){$('dica').textContent='Abra espaço na mochila.';return}
   mover(alvo,i)
  });
  if(o&&!vestir)opcao(alvo>=9?'Pôr na barra':'Empunhar',()=>{
   if(alvo>=9)transferir(alvo,s.slot);
   escolher(alvo<9?alvo:s.slot);fechar()
  });
  if(o&&alvo<9&&!vestir)opcao('Usar',()=>{escolher(alvo);fechar();usar()});
  if(divisao)opcao(metade?'Cancelar':'Dividir',()=>{metade=!metade;origem=alvo;listar()});
  if(o&&limitePilha(k)>1)opcao('Soltar',()=>{
   largado(k,o.n,true);s.slots[alvo]=null;sincronizar();origem=null;metade=false;listar()
  });
  if(o?.hp<resistencia[k])opcao('Reparar · 1 pedra',()=>{
   if(!s.bolsa.pedra){$('dica').textContent='Colete uma pedra.';return}
   s.bolsa.pedra--;o.hp=resistencia[k];somCurto('metal');listar()
  });
  if(s.feito[1]&&s.bolsa.cacau>=2)opcao('Assar · 2 cacaus',()=>{s.bolsa.cacau-=2;s.bolsa.bolo++;listar()});
  opcao('Guia',ajuda);opcao('Turma',turma);
  verRoupa();barra()
 }
 function mover(i,j){
  if(!transferir(i,j,metade)){$('dica').textContent='Escolha um espaço compatível.';return}
  alvo=j;origem=null;metade=false;listar()
 }
 function tocar(i){
  if(origem!==null&&origem!==i)return mover(origem,i);
  origem=origem===i||!s.slots[i]?null:i;alvo=i;metade=false;listar()
 }
 raiz.onpointerdown=e=>{
  const b=e.target.closest('[data-casa]');if(!b||e.button!==0)return;
  arrasto={i:+b.dataset.casa,x:e.clientX,y:e.clientY};raiz.setPointerCapture(e.pointerId)
 };
 raiz.onpointermove=e=>{
  if(!arrasto||!s.slots[arrasto.i]||hypot(e.clientX-arrasto.x,e.clientY-arrasto.y)<5)return;
  const b=raiz.querySelector('[data-casa="'+arrasto.i+'"]');
  b.style.zIndex=3;b.style.pointerEvents='none';
  b.style.transform='translate('+(e.clientX-arrasto.x)+'px,'+(e.clientY-arrasto.y)+'px)'
 };
 raiz.onpointercancel=()=>{arrasto=null;listar()};
 raiz.onpointerup=e=>{
  if(!arrasto)return;
  const {i}=arrasto;arrasto=null;
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-casa]');
  if(!b)return listar();
  const j=+b.dataset.casa;
  if(i===j)tocar(i);else{listar();mover(i,j)}
 };
 raiz.onclick=e=>{const b=e.target.closest('[data-casa]');if(b&&!e.detail)tocar(+b.dataset.casa)};
 listar()
}
