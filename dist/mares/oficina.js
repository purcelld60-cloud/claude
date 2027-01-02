'use strict';
const rotulo={carne:'Carne crua',assado:'Assado',leite:'Leite',ovo:'Ovo',la:'Lã',pele:'Couro',pena:'Pena',fibra:'Fibra',resina:'Resina',erva:'Erva',cobre:'Cobre',eter:'Éter',basalto:'Basalto',lingote:'Lingote',aco:'Aço',fragmento:'Fragmento',chave:'Chave solar',elixir:'Elixir',cabo:'Cabo',madeira:'Madeira',pedra:'Pedra',ferro:'Ferro',cacau:'Cacau',cristal:'Cristal',bolo:'Bolo',peixe:'Peixe',tocha:'Tocha',moeda:'Moeda'};
const custos=o=>Object.entries(o).map(([k,v])=>v+' '+rotulo[k]).join(' · ');
const tem=o=>Object.keys(o).every(k=>s.bolsa[k]>=o[k]);
function ganha(o,f=1){for(const k in o)s.bolsa[k]+=o[k]*f}
function painel(titulo,texto,op=[]){
 soltar();ataque=null;
 const p=$('folha'),d=$('painel');
 p.className='';interlocutor=null;
 p.onpointerdown=e=>{if(!e.target.closest('#volume')&&e.target.closest('button:not(:disabled)'))somCurto('abrir')};
 p.innerHTML='<button aria-label="Fechar" class="fechar">×</button><h2>'+titulo+'</h2>'+texto;
 p.firstChild.onclick=fechar;
 op.forEach(([label,acao,ok=true],i)=>{
  const botao=document.createElement('button');
  botao.textContent=label;botao.disabled=!ok;botao.onclick=acao;
  if(!i)botao.className='destaque';p.append(botao)
 });
 if(!d.open)d.showModal();d.scrollTop=0
}
function fechar(){cancelarAjustes();recolherBandeja();$('painel').close();interlocutor=null;retomarVista();salvar()}
function recuperar(){
 if(continental()&&s.bolsa.bolo)return alimentar('bolo');
 if(s.pv>=maxPV())return aviso('Vida cheia');
 if(!tem({bolo:1}))return aviso('Procure bolo na feira ou fale com Lucas');
 gesto('comer',.84);s.bolsa.bolo--;s.pv=min(s.pv+60,maxPV());aviso('Bolo de cacau  ·  '+s.bolsa.bolo+' na mochila');particulas(s,0x64fdb7)
}
function oficina(a){
 if(continental())return atelier(a);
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
 const i=continental()?proximaVila():0;
 const carta=continental()&&!s.cartas[i]?[['Carta de '+ilhas[i]+' · 5 moedas',()=>{
  if(!s.cartas[i]&&s.bolsa.moeda>=5){s.bolsa.moeda-=5;s.cartas[i]=true;salvar();mapa()}
 },s.bolsa.moeda>=5]]:[];
 painel('Feira de Itabuna','<em>'+s.bolsa.moeda+' moedas</em>',[
  [{peixe:1},{moeda:9}],[{cacau:2},{moeda:6}],[{moeda:5},{bolo:1}],[{moeda:4},{madeira:3}],[{moeda:10},{ferro:1}]
 ].map(([a,b])=>[custos(a)+'   →   '+custos(b),()=>{ganha(a,-1);ganha(b);feira()},tem(a)]).concat(carta))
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
 if(livreCampo()){
  const itens=[...new Set(s.slots.map(o=>o?.k).filter(k=>catalogo[k]?.bloco))];
  const op=[['Escavar chão · J',()=>{plano='escavar';fechar()},!s.dentro],['Desmontar · E',()=>{plano='remover';fechar()}],
   ...itens.map(k=>[nomes[k]+' × '+s.bolsa[k],()=>{planejar(k);fechar()}])];
  if(s.dentro&&s.bolsa.tocha)op.push(['Tocha',()=>{plano='tocha';fechar()}]);
  if(!s.dentro)for(const k of ['bloco','ponte','abrigo','tocha'])op.push([plantas[k][0]+' · '+custos(plantas[k][1]),()=>{plano=k;fechar()},tem(plantas[k][1])]);
  return painel('Construção','<p>Vire para o alvo e confirme com E ou toque no bloco. B encerra. Com a picareta na galeria, J abre túneis.</p>',op)
 }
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
 if(livreCampo()){
  if(plano==='escavar')return !!soloAlvo();
  if(plano==='remover'&&a.construcao)return dist(s,a)>.83&&dist(s,a)<2.5;
  if(catalogo[plano]?.bloco||s.dentro&&plano==='tocha')return podeInstalar(a);
  if(a.construcao||a.grota?.aberta||s.dentro)return false
 }
 if(!plano||s.sub||s.barco||molhado()||dist(s,a)>.01+(plano==='abrigo'?4:2.45))return false;
 if(plano==='remover')return !!s.edicoes[idCasa(a.x,a.z)]&&a.obj!=='agua'&&a.obj!=='arvore'&&dist(s,a)>.83;
 if(plano==='bloco'&&a.obj==='bloco')return a.camadas<4&&dist(s,a)>.85;
 if(a.parede||a.obj||a.local||dist(s,a)<(plano==='abrigo'?2.1:.72)||a.agua!==(plano==='ponte'))return false;
 if(plano==='agua'&&a.tipo!=='grama')return false;
 const r=plano==='abrigo'?1:0;
 for(let x=a.x-r;x<=a.x+r;x++)for(let z=a.z-r;z<=a.z+r;z++){
  const q=cel(x,z);
  if(q.obj||q.construcao||q.grota?.aberta||q.y!==a.y||ocupado(x,z,true))return false
 }
 return true
}
function colocar(a){
 if(livreCampo()){
  if(plano==='remover'&&a.construcao)return serrano()?atacar(a):desmontarCampo(a);
  if(plano==='escavar')return atacar();
  if(catalogo[plano]?.bloco||s.dentro&&plano==='tocha')return instalar(a)
 }
 if(!valido(a))return aviso('Procure espaço livre  ·  B para sair');
 const k=idCasa(a.x,a.z),c=plantas[plano][1];
 if(!tem(c)){plano='';return aviso('Falta material')}
 if(gasto('martelo')&&plano!=='remover'&&plano!=='agua')return aviso('Repare o martelo na mochila')
 if(plano==='remover'){
  if(serrano()){
   for(const [item,n] of Object.entries(plantas[a.obj][1]))soltarNoChao(a,item,n)
  }else ganha(plantas[a.obj][1]);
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
 encarar(a);gesto(plano==='agua'?'regar':'obra',.65,a);impacto(a,plano==='agua'?'agua':'madeira','',.44);animar(sobrevivencia()&&!s.slots.some(o=>o?.k==='martelo')?'':'martelo');if(plano!=='agua'&&plano!=='remover')desgastar('martelo');salvar();
 if(!tem(c)||!['bloco','tocha','ponte'].includes(plano))plano=''
}
function regar(){
 if(!s.balde)return aviso('Fabrique o balde na bancada');
 if(s.sub)return aviso('Leve o balde à superfície');
 plano='';
 if(s.cheio){
  if(s.barco||molhado())return aviso('Procure grama em terra firme');
  if(serrano()&&naFrente().obj==='canteiro'){
   empunhar('balde');return agir(naFrente())
  }
  plano='agua';aviso('Regue um bloco de grama com E')
 }else if(molhado()||vizinho(a=>a.agua,2.25)){
  s.cheio=true;empunhar('balde');animar('agua');aviso(direto()?'Balde cheio · clique direito para regar':serrano()?'Balde cheio · E no canteiro ou V na grama':'Balde cheio  ·  Use V na grama')
 }else aviso('Chegue perto do mar')
}

// Um único conjunto de pilhas. A campanha consulta seus totais por s.bolsa.
const equipamento=['colete','capa','escudo'],resistencia={espada:160,picareta:112,machado:96,arco:80,martelo:96};
const vestido=i=>i>=36&&i<=(direto()?41:38);
const nomes={bolsao:'Mochila +9',runa:'Runa de maré',...rotulo,espada:'Espada',picareta:'Picareta',machado:'Machado',arco:'Arco',martelo:'Martelo',
 garrafa:'Água com gás',balde:'Balde',escudo:'Escudo',colete:'Colete',capa:'Capa'};
const coresItem={carne:0xd84c45,assado:0xcf7136,leite:0xf5eee0,ovo:0xf8d990,la:0xf2edd9,pele:0x915235,pena:0xc5ebeb,bolsao:0xaf6934,runa:0x52efcb,fibra:0xefd888,resina:0xf59526,erva:0x74d654,cobre:0xd87349,eter:0xef80fc,basalto:0x655272,lingote:0xff9a52,aco:0xbaceff,fragmento:0xffce63,chave:0xfdae1b,elixir:0xbf64ff,cabo:0xb17a42,espada:0x8ce7ff,picareta:0xbde5ed,machado:0xb5c7df,arco:0xebac50,martelo:0x86adbe,
 madeira:0xca7f37,pedra:0x9eafbb,ferro:0xcceaff,cacau:0xd87737,cristal:0x43f9cf,bolo:0xffc38e,peixe:0x36ccd9,
 tocha:0xffb334,moeda:0xffcd38,escudo:0x53bed4,colete:0x8dbfe8,capa:0xe8584d,garrafa:0x54defd,balde:0x87a2ad};
const limitePilha=k=>resistencia[k]||equipamento.includes(k)?1:k==='garrafa'?16:catalogo[k]?.bloco||rotulo[k]?64:1;
const protecao=()=>!s.slots||s.slots[36]?.k==='colete'?s.colete:0;
function iniciarBolsa(){
 if(!s.slots){
  const antes=s.bolsa;
  s.solo=[];s.slots=Array(39).fill(null);
  ['espada','picareta','machado','arco','martelo'].forEach((k,i)=>s.slots[i]={k,n:1,hp:resistencia[k]});
  equipamento.forEach((k,i)=>s.slots[36+i]={k,n:1});
  for(const k of ['tocha','bolo','pedra','madeira','ferro','cacau','moeda','cristal','peixe'])receber(k,antes[k]||0);
  if(s.balde)receber('balde',1);
  receber('garrafa',1);
  s.slot=max(0,s.slots.slice(0,9).findIndex(o=>o?.k===s.item))
 }
 // A primeira expansão da mochila antiga começava em 39.
 if(direto()&&!s.portaArmadura){s.slots.splice(39,0,null,null,null);s.portaArmadura=true}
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
function guardarPilha(k,n,destino=s.slots,original=null){
 const limite=limitePilha(k),bolsa=destino===s.slots;
 for(const o of destino){
  if(!n)break;
  if(o?.k!==k)continue;
  const cabe=min(n,max(0,limite-o.n));o.n+=cabe;n-=cabe
 }
 for(let i=0;n&&i<destino.length;i++)if(!(bolsa&&vestido(i))&&!destino[i]){
  const cabe=min(n,limite);
  destino[i]={k,n:cabe,...(resistencia[k]?{hp:original?.hp??resistencia[k]}:{})};n-=cabe
 }
 return n
}
function receber(k,n){
 if(continental()&&s.livros&&n>0){
  if(k==='erva')s.livros.elixir=true;
  if(k==='eter')s.livros.runa=true
 }
 const resto=guardarPilha(k,n);
 if(resto){largado(k,resto,false);aviso('Mochila cheia · sobrou material no chão')}
 sincronizar()
}
function largado(k,n,esperar){
 if(serrano())return novoDrop(s,k,n,esperar);
 const a=s.solo.find(a=>a.k===k&&a.sub===zona()&&!!a.interna===!!s.dentro&&dist(s,a)<.6);
 if(a){a.n+=n;a.esperar||=esperar}
 else s.solo.push({interna:!!s.dentro,k,n,x:s.x,z:s.z,sub:zona(),esperar})
}
function consumir(k,n){
 for(let j=-1;j<s.slots.length&&n>0;j++){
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
 if(i!==s.slot&&gestos.acao?.refeicao)gestos.acao=null;
 s.slot=i;plano='';sincronizar();
 gestos.troca=.18;gestos.emPunho=s.item==='espada'?Infinity:0;
 somCurto('abrir');barra()
}
function desgastar(k){
 const o=s.item===k?s.slots[s.slot]:s.slots.find(o=>o?.k===k);if(!o?.hp)return;
 if(!--o.hp)aviso(nomes[k]+(direto()?' · Reparo na grade + '+nomes[insumoReparo(k)]:' desgastado · repare na mochila'))
}
function gasto(k){return s.slots.some(o=>o?.k===k&&o.hp===0)}
function soltarNoChao(a,k,n){
 if(serrano())return novoDrop(a,k,n);
 const ang=s.solo.length*2.4;
 s.solo.push({interna:!!s.dentro,x:a.x+.27*sin(ang),z:a.z+.27*cos(ang),k,n,sub:zona(),coletar:s.tempo+.48})
}
function objetosSoltos(dt){
 if(serrano()){
  recolherCampo(dt);
  if(mov.tiros.length)mov.tiros=mov.tiros.filter(p=>avancarFlecha(p,18*dt));
  return
 }
 for(const a of s.solo){
  if(a.sub!==zona()||!!a.interna!==!!s.dentro||a.coletar>s.tempo)continue;
  const d=dist(a,s);
  if(d>1.35){
   a.esperar=false;
   if(continental()&&d<2.84&&a.coletar){a.x=mix(a.x,s.x,min(1,dt*6));a.z=mix(a.z,s.z,min(1,dt*6))}
   continue
  }
  if(a.esperar)continue;
  const antes=a.n;a.n=guardarPilha(a.k,a.n);
  if(antes!==a.n){if(continental()&&!ataque&&!gestos.acao&&!mov.acao)gesto('receber',.34,a);somCurto('abrir');sincronizar();aviso('+'+(antes-a.n)+' '+nomes[a.k])}
 }
 if(s.solo.length)s.solo=s.solo.filter(a=>a.n>0);
 if(mov.tiros.length)mov.tiros=mov.tiros.filter(p=>avancarFlecha(p,18*dt))
}

function usar(){
 if(forja>0||mov.acao||mov.borda)return;
 const k=s.item;
 if(serrano()&&(classe(k)==='enxada'||k==='semente'))return escolherCultura();
 if(k==='bolo')return recuperar();
 if(continental()&&nutricao[k])return alimentar(k);
 if(k==='elixir'){consumir(k,1);gesto('beber',1.2);s.pm=100;s.pv=min(maxPV(),s.pv+36);somCurto('gole');return}
 if(k==='garrafa'){
  if(s.pm>=100)return aviso('Mana cheia');
  consumir(k,1);gesto('beber',1.26);s.pm=min(100,s.pm+60);return
 }
 if(k==='balde'||k==='agua')return regar();
 if(k==='martelo')return construir();
 if(livreCampo()&&catalogo[k]?.bloco)return planejar(k);
 if(['madeira','pedra','tocha'].includes(k)){
  if(s.sub||molhado())return aviso('Construa em terra firme');
  plano={madeira:'ponte',pedra:'bloco',tocha:'tocha'}[k];
  return aviso('Aponte e confirme com E')
 }
 if(resistencia[k])return pedir('golpe');
 if(k)aviso(descricao(k))
}
function descricao(k){
 const def=catalogo[k];
 if(serrano()&&def?.uso==='enxada')return 'U escolhe a cultura · J planta · E colhe';
 if(def?.uso)return 'Eficiência ×'+def.velocidade+' · nível '+def.nivel+' · '+def.hp+' usos · dano '+def.dano+' · J';
 if(def?.bloco)return 'U prepara · E instala · B cancela';
 return ({espada:'Dano '+(gasto(k)?9:20+7*s.espada)+' · J golpe, F defesa',picareta:'Quebra pedra e minério · +'+s.picareta,
 machado:'Corta árvores · +'+s.picareta,arco:'J dispara · alcance 12 blocos',martelo:'Abre o menu de construção',
 capa:'Tecido ao vento',colete:'+'+15*s.colete+' PV · −'+3*s.colete+' de dano',escudo:'F bloqueia 70% de dano',
 bolo:'Recupera 60 PV',garrafa:'Recupera 60 de mana',balde:s.cheio?'Regue a grama':'Encha na praia',
 moeda:'Compras na feira',madeira:'Ponte ou material de construção',pedra:'Coloque um bloco',tocha:'Ilumine a trilha ou coloque no chão',
 cristal:'Reforça o colete na forja',peixe:'Ingrediente da moqueca',cacau:'Ingrediente de bolo',ferro:'Melhora armas na forja',runa:'Dobra a recuperação de mana',bolsao:'Adiciona nove espaços',chave:'Abre portais de âmbar',elixir:'Recupera mana e vida'})[k]||(nutricao[k]?'Alimento · +'+nutricao[k]+' de saciedade':'Material de fabricação')
}
// Uma única cena ortográfica para todos os itens. A leitura da GPU ocorre
// só na primeira consulta de cada ícone, inclusive no livro de receitas.
let vitrineItem;
function materialDeMostruario(){
 const m=new T.MeshLambertMaterial({map:atlasVoxel,alphaTest:.48});
 m.onBeforeCompile=shader=>{
  moverFolhas(shader,true);
  shader.fragmentShader='varying vec2 dadosV;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(dadosV.x==5.&&abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y)>.95){
    vec2 anel=floor(fract(vMapUv*vec2(4.,8.))*16.)-7.5;
    float raio=max(abs(anel.x),abs(anel.y));
    diffuseColor.rgb=vColor.rgb*(raio>7.?.58:mod(raio,3.)<1.?1.12:1.66)+vec3(.091,.051,.012);
   }
  `)
 };
 return m
}
function retratoDoBloco(k){
 const lado=64;
 if(!vitrineItem){
  const mundo=new T.Scene(),m=iniciarLote(192),camara=new T.OrthographicCamera(-1,1,1,-1,.05,24);
  const alvo=new T.WebGLRenderTarget(lado,lado),luz=new T.DirectionalLight(0xffecd6,2.15);
  luz.position.set(-3,6,4);alvo.texture.colorSpace=T.SRGBColorSpace;
  m.material=materialDeMostruario();m.castShadow=false;
  mundo.add(m,luz,new T.HemisphereLight(0xfffaff,0x9faccb,1.64));
  vitrineItem={mundo,m,camara,alvo,pixels:new Uint8Array(lado*lado*4)}
 }
 const {mundo,m,camara,alvo,pixels}=vitrineItem;
 preencher(m,()=>{
  if(k==='madeira'||k==='pedra')cubo(0,.5,0,1,1,1,coresItem[k],k==='pedra'?4:6);
  else if(catalogo[k]?.bloco)pecaCampo(k);
  else local(0,0,0,0,0,-.59,()=>ferramenta(k,1,0,gestoArco(0)))
 });
 m.computeBoundingBox();
 const centro=m.boundingBox.getCenter(new T.Vector3()),dim=m.boundingBox.getSize(new T.Vector3());
 if(!m.count)return;
 camara.position.copy(centro).add(new T.Vector3(5,4.7,5));camara.lookAt(centro);
 camara.zoom=1.87/max((dim.x+dim.z)*.707,dim.y*.833+(dim.x+dim.z)*.392);
 camara.updateProjectionMatrix();
 const anterior=render.getRenderTarget(),alpha=render.getClearAlpha();
 try{
  render.setRenderTarget(alvo);render.setClearAlpha(0);render.render(mundo,camara);
  render.readRenderTargetPixels(alvo,0,0,lado,lado,pixels)
 }finally{render.setRenderTarget(anterior);render.setClearAlpha(alpha)}
 const cv=document.createElement('canvas');cv.width=cv.height=lado;
 const ctx=cv.getContext('2d'),im=ctx.createImageData(lado,lado),linha=4*lado;
 for(let i=0;i<lado;i++)im.data.set(pixels.subarray(i*linha,(i+1)*linha),(lado-1-i)*linha);
 ctx.putImageData(im,0,0);return cv.toDataURL()
}
const imagens=new Map();
function iconeItem(k){
 if(imagens.has(k))return imagens.get(k);
 const gravura=gravuraDoItem(k);if(gravura){imagens.set(k,gravura);return gravura}
 if(catalogo[k]?.bloco||k==='madeira'||k==='pedra'||resistencia[k]){
  const url=retratoDoBloco(k);
  if(url){imagens.set(k,url);return url}
 }
 const c=document.createElement('canvas');c.width=c.height=16;
 const p=c.getContext('2d'),cor='#'+coresItem[k].toString(16).padStart(6,'0'),luz='#fff4c8',sombra='#57343a',metal='#a3ced3';
 const r=(x,y,w,h,f=cor)=>{p.fillStyle=f;p.fillRect(x,y,w,h)};
 if(k==='trigo'||k==='milho'){
  for(let i=0;i<10;i++)r(2+i,13-i,2,2,'#80ab46');
  for(let j=0;j<4;j++){
   r(5+j*2,9-j*2,2,4);r(3+j*2,7-j*2,3,2);
   r(5+j*2,7-j*2,1,1,luz)
  }
  if(k==='milho'){r(5,5,6,5);r(5,6,5,1,luz);r(2,8,3,5,'#63823c');r(5,10,6,2,'#a7cc50')}
 }else if(k==='peixe'){
  // Cauda em leque e faixa clara, com o canto de quantidade livre.
  const contorno='#203856',barbatana='#ff9641';
  r(1,5,2,7,contorno);r(3,6,2,5,contorno);r(5,4,9,7,contorno);r(7,3,5,9,contorno);
  r(6,5,7,5);r(13,6,2,3);r(4,7,3,2);r(7,4,5,1,'#70f2ec');
  r(2,6,1,5,barbatana);r(3,7,1,3,barbatana);r(7,2,3,2,barbatana);
  r(8,5,1,5,luz);r(7,10,5,1,luz);r(6,8,2,1,'#196080');
  r(10,5,3,3,luz);r(11,6,2,2,contorno);r(13,8,2,1,barbatana)
 }else if(k==='cenoura'){
  for(let i=0;i<9;i++)r(2+i,13-i-floor(i/3),2,2+floor(i/2));
  r(10,2,2,4,'#8cba38');r(11,4,4,2,'#709b45');r(8,7,2,1,luz)
 }else if(['lingote','ferro','aco','liga','bronze','reliquia'].includes(k)){
  for(let j=0;j<5;j++){r(1+j,9-j,10,4);r(1+j,9-j,10,1,luz)}
  r(1,10,10,3,'#35193666');r(3,9,5,1,'#fff');r(11,10,2,2,'#3d244577')
 }else if(['gema','cristal','diamante','eter'].includes(k)){
  for(let j=0;j<6;j++){
   r(7-j,1+j,2+2*j,14-2*j);r(8+j,2+j,1,12-2*j,'#18286a66');r(7-j,1+j,2,1,luz)
  }
  r(4,7,4,2,'#fff8');r(6,4,2,5,luz);r(9,10,2,2,'#15396888')
 }else if(['carne','bovina','frango','suina','cordeiro','assado'].includes(k)){
  r(2,7,10,6,sombra);r(5,4,9,7,sombra);r(3,6,8,6);r(6,3,7,7);
  r(8,5,3,3,luz);r(9,6,1,1,sombra);r(4,9,3,2,'#ffb485');r(3,11,6,1,luz);
  if(k==='assado'||k==='frango'){r(2,11,3,3,luz);r(1,12,2,3,luz)}
 }else if(k==='escudo'){
  r(2,2,12,9,metal);r(4,10,8,3,metal);r(6,12,4,3,metal);
  r(4,3,8,7,'#205169');r(6,9,4,3,'#205169');r(7,3,2,9,luz);r(5,6,6,2,'#ebac43')
 }else if(k==='chave'||k==='fragmento'||k==='runa'){
  r(4,1,8,8);r(6,3,4,4,sombra);r(7,9,2,6);r(9,12,3,2);r(4,1,6,1,luz)
 }else if(k==='cabo'){
  for(let j=1;j<13;j++)r(j,14-j,2,3);
 }else if(resistencia[k]&&k!=='arco'){
  for(let i=1;i<12;i++){
   r(i,13-i,3,3,sombra);r(i,13-i,2,2,classe(k)==='espada'&&i>4?cor:'#e89948')
  }
  if(classe(k)==='espada'){
   for(let i=0;i<7;i++){r(2+i,7+i,2,2,'#f6b431');r(7+i,7-i,2,1,luz)}
  }else if(classe(k)==='picareta'){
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
  if(k==='madeira'||k==='pedra'){r(2,2,12,12);r(2,2,12,3,'#fff5b977');for(let j=0;j<3;j++)r(4+3*j,6+j,2,5-j,'#17192d50')}
 }
 imagens.set(k,c.toDataURL());return imagens.get(k)
}
function casa(i,ativo){
 const o=s.slots[i],nome=o?nomes[o.k]:vestido(i)?nomes[equipamento[i-36]]:'Vazio';
 return '<button data-casa="'+i+'" title="'+nome+'" class="casa'+(ativo?' atual':'')+'">'+
 (i<9?'<small>'+nomeTecla(String(i+1))+'</small>':'')+
 (o?'<img draggable="false" alt="'+nome+'" src="'+iconeItem(o.k)+'">'+
 (o.hp!=null?'<i style="width:'+round(90*o.hp/resistencia[o.k])+'%"></i>':'<b>'+o.n+'</b>'):'<span>·</span>')+'</button>'
}
let chaveBarra='';
function barra(){
 const chave=s.slot+JSON.stringify(s.slots.slice(0,9));
 if(chave===chaveBarra)return;
 chaveBarra=chave;
 $('itensBarra').innerHTML=s.slots.slice(0,9).map((o,i)=>casa(i,i===s.slot)).join('');
 $('barra').onclick=e=>{
  const b=e.target.closest('[data-casa]');if(!b)return;
  const i=+b.dataset.casa;if(i===s.slot&&!direto())usar();else escolher(i)
 }
}

function transferir(i,j,metade=false){
 const a=s.slots[i],b=s.slots[j];
 if(!a||i===j||vestido(j)&&encaixe(a.k)!==j||vestido(i)&&b&&encaixe(b.k)!==i)return false;
 if(metade&&(a.n<2||b&&a.k!==b.k))return false;
 if(b?.k===a.k&&limitePilha(a.k)>1||metade){
  const n=min(metade?floor(a.n/2):a.n,limitePilha(a.k)-(b?.n||0));
  if(!n)return false;
  s.slots[j]={k:a.k,n:(b?.n||0)+n};a.n-=n;
  if(!a.n)s.slots[i]=null
 }else [s.slots[i],s.slots[j]]=[b,a];
 s.pv=min(s.pv,maxPV());sincronizar();gestos.emPunho=s.item==='espada'?Infinity:0;somCurto('abrir');return true
}
let provador,anguloModelo=-.44;
function verRoupa(item){
 if(!provador){
  const grupo=new T.Scene(),modelo=iniciarLote(410),camera=new T.OrthographicCamera(-1.33,1.33,1.51,-1.51,.1,16);
  const alvo=new T.WebGLRenderTarget(220,250);
  alvo.texture.colorSpace=T.SRGBColorSpace;
  modelo.material=materialDeMostruario();
  const luz=new T.DirectionalLight(0xffecc8,2.1);luz.position.set(-1,2,3);
  grupo.add(modelo,new T.HemisphereLight(0xfff5ec,0xa5bdff,1.88),luz);
  grupo.background=new T.Color(0x13293a);camera.position.set(0,1.82,6);camera.lookAt(0,1.23,0);
  provador={grupo,modelo,camera,alvo}
 }
 const {grupo,modelo,camera,alvo}=provador;
 const g={...gestos,capa:mesaAtiva?null:gestos.capa,provaX:mesaAtiva?.x||0,provaY:mesaAtiva?.y||0,agachar:0,espada:1,virar:0,nado:0,ferido:0,olhar:0,acao:null,oficio:null,curva:0,ar:0,impulso:0,apoio:0,subida:0,acel:0,troca:0};
 preencher(modelo,()=>item?local(0,resistencia[item]&&item!=='arco'?.68:.99,0,.09,anguloModelo,0,()=>ferramenta(item,1,0,gestoArco(0)),resistencia[item]?1.62:2.49):pessoa(s.hero,0,0,0,mesaAtiva?mesaAtiva.x*.36:anguloModelo,mesaAtiva?performance.now()/1000:1,0,0,0,s.item,1,0,protecao(),false,null,g));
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
 if(direto())return mesaDireta();
 painel('Mochila','<section id="inventario"></section>');
 const raiz=$('inventario');
 let alvo=s.slot,origem=null,metade=false,arrasto=null,ver=false,filtro=0;
 function listar(){
  const o=s.slots[alvo],k=o?.k;
  const grupo=(i,n)=>Array.from({length:n},(_,j)=>casa(i+j,alvo===i+j)).join('');
  const divisao=o?.n>1,vestir=equipamento.includes(k);
  raiz.innerHTML='<div class="traje"><button id="girar" title="Girar modelo"><canvas id="modelo" width="220" height="250"></canvas>↻ '+(ver&&k?nomes[k]:herois[s.hero])+'</button>'+
   '<div class="armadura">'+grupo(36,3)+'</div></div><div class="conteudo"><div class="pilhas">'+grupo(9,27)+grupo(39,s.slots.length-39)+'</div>'+
   '<div class="pilhas rapida">'+grupo(0,9)+'</div><div class="detalhe"><strong>'+(k?nomes[k]:'Espaço livre')+
   (o?.hp!=null?' · '+o.hp+'/'+resistencia[k]:'')+'</strong>　'+(k?descricao(k):vestido(alvo)?nomes[equipamento[alvo-36]]:'')+'</div></div>'+
   '<div class="opcoes"><div id="dica">'+(metade?'Toque no destino da metade.':origem!==null?'Toque no destino para mover.':'Arraste ou toque na origem e no destino.')+'</div></div>';
  function opcao(label,fn){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;raiz.querySelector('.opcoes').append(b)
  }
  $('girar').onclick=()=>{anguloModelo+=PI/3;verRoupa(ver&&k)};
  if(o&&vestir)opcao(vestido(alvo)?'Retirar':'Vestir',()=>{
   const i=vestido(alvo)?s.slots.findIndex((o,i)=>!o&&!vestido(i)):36+equipamento.indexOf(k);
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
  if(continental()){
   if(k)opcao(ver?'Ver herói':'Ver item 3D',()=>{ver=!ver;listar()});
   opcao('Grade 2 × 2',()=>atelier());opcao('Receitas',()=>livro());
   opcao('Organizar',()=>{ordenar();origem=null;metade=false;listar()});
   opcao(['Todos','Equipamento','Alimento','Material'][filtro]+' ↻',()=>{filtro=(filtro+1)%4;listar()});
   if(filtro)for(const el of raiz.querySelectorAll('.conteudo [data-casa]')){
    const m=s.slots[el.dataset.casa]?.k;
    if(m&&(nutricao[m]?2:rotulo[m]?3:1)!==filtro)el.style.opacity=.26
   }
   if(o&&!vestir)opcao('Transferir',()=>{
    const j=s.slots.findIndex((q,i)=>!q&&!vestido(i)&&(alvo<9?i>=9:i<9));
    if(j<0)$('dica').textContent='Sem espaço livre.';else mover(alvo,j)
   })
  }
  verRoupa(ver&&k);barra()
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

// As casas da receita reservam unidades, sem retirar nada da mochila até a confirmação.
const postos=['Bancada','Fornalha','Bigorna','Alquimia','Encantamentos','Carpintaria','Cozinha','Costura','Restauro','Baú da vila'];
const materiais={m:'madeira',p:'pedra',f:'ferro',l:'lingote',a:'aco',x:'cristal',t:'fibra',c:'cacau',b:'peixe',r:'fragmento',v:'erva',e:'eter',h:'cabo',u:'cobre',g:'carne'};
const formulas=[
 ['tocha',0,'m/m',3],['cabo',0,'mt',1,true],['balde',0,'m.m/.f./.m.',1],
 ['espada',2,'f/f/h',1],['picareta',2,'pfp/.h./.m.',1],['colete',2,'fxf/.f.',1],
 ['elixir',3,'vv/x.',1,true],['runa',4,'xex/.a.',1],['cabo',5,'m/m',4],
 ['bolo',6,'bc',2,true],['assado',6,'gc',2,true],['bolsao',7,'ttt/tmt/ttt',1],
 ['chave',8,'rur/.l./.u.',1],['aco',2,'lfl',1,true],['fibra',0,'m',2]
].map(([k,posto,desenho,n,livre],id)=>{
 const linhas=desenho.split('/'),itens=linhas.map(l=>[...l].map(c=>materiais[c]||''));
 const custo={};for(const m of itens.flat())if(m)custo[m]=(custo[m]||0)+1;
 return {k,posto,itens,custo,n,livre,id}
});
function conheco(f){
 if(f.chapada)return s.geracao>=10;
 if(f.metal)return direto();
 if(f.campo){
  if(!serrano()&&(catalogo[f.k]?.prato||['leito','fogueira','porteira'].includes(f.k)))return false;
  if(!sobrevivencia())return false;
  const especie=Object.keys(f.custo).find(k=>/^(tronco|tabua)/.test(k));
  return !especie||!!s.bolsa[especie]||!!s.livros[especie]
 }
 if(sobrevivencia()&&[0,14].includes(f.id))return false;
 return !['elixir','runa','chave','bolo'].includes(f.k)||s.livros?.[f.k]||
  f.k==='elixir'&&s.bolsa.erva||f.k==='runa'&&s.bolsa.eter||f.k==='bolo'&&s.feito[1]
}
function disponivel(f){
 const lim={balde:1,espada:3,picareta:1,colete:3,runa:1,bolsao:1};
 return !(f.k in lim)||(s[f.k]||0)<lim[f.k]
}
function conferirGrade(g,tam,posto){
 const usados=g.filter(Boolean);
 if(!usados.length)return;
 const x=min(...g.map((v,i)=>v?i%tam:tam)),y=floor(g.findIndex(Boolean)/tam);
 return formulas.find(f=>{
  if(f.chapada&&!(s.geracao>=10)||f.metal&&!direto()||(f.campo&&!sobrevivencia()||sobrevivencia()&&[0,14].includes(f.id))||f.posto!==posto||f.itens.flat().filter(Boolean).length!==usados.length)return false;
  if(f.livre)return f.itens.flat().filter(Boolean).sort().join()===usados.slice().sort().join();
  return f.itens.every((l,j)=>l.every((k,i)=>!k||x+i<tam&&(g[(j+y)*tam+i+x]===k||sobrevivencia()&&k==='madeira'&&g[(j+y)*tam+i+x]?.startsWith('tabua'))))
 })
}
function produzir(f,a,mult,grade){
 if(!f||f.campo&&!sobrevivencia()||f.posto!==(a?.local?.id||0)||a&&dist(a,s)>2.45||!disponivel(f)||forja>0||!Number.isInteger(mult)||mult<1||mult>64)return false;
 const c=custoReal(f,mult,grade);
 const simples=['bolsao','runa','balde','espada','colete','picareta'].includes(f.k);
 if(!tem(c)||simples&&mult!==1)return false;
 ganha(c,-1);s.livros[f.k]=true;if(s.fixar===f.id)s.fixar=null;
 if(simples){
  s[f.k]=(s[f.k]||0)+1;
  if(f.k==='balde'||sobrevivencia()&&['espada','colete','picareta'].includes(f.k)&&!s.slots.some(o=>o?.k===f.k))receber(f.k,1);
  if(f.k==='bolsao')s.slots.push(...Array(9).fill(null))
 }else receber(f.k,f.n*mult);
 if(a){
  const anim=f.posto===2&&catalogo[f.k]?.uso?(classe(f.k)==='espada'?'espada':'picareta'):f.posto===2&&simples?f.k:[3,6].includes(f.posto)?'bolo':f.posto===5||f.k==='tocha'?'tocha':'balde';
  trabalhar(a,anim);gestos.oficio.produto=f.k;gestos.oficio.posto=f.posto
 }else gesto('receber',.48);
 somCurto('encaixe');fechar();hud();return true
}
function mini(k,n=''){
 return k?'<img draggable="false" alt="'+nomes[k]+'" src="'+iconeItem(k)+'"><b>'+n+'</b>':'·'
}
function deposito(){
 const linha=(a,b)=>s.slots.slice(a,b).map((o,i)=>casa(i+a,false)).join('');
 return '<div class="pilhas">'+linha(9,36)+linha(39)+'</div><div class="pilhas rapida">'+linha(0,9)+'</div>'
}
function atelier(a=null,inicial=null){
 if(direto())return mesaDireta(a);
 const posto=a?.local?.id||0,tam=a?3:2;
 if(posto===1)return forno(a);
 if(posto===9)return cofre(a);
 const grade=Array(tam*tam).fill('');
 let material='',feita=false;
 painel(a?postos[posto]:'Fabricação de viagem','<section id="artesao"></section>');
 const r=$('artesao');
 function aplicar(f){
  grade.fill('');f.itens.forEach((l,j)=>l.forEach((k,i)=>grade[j*tam+i]=k));mostrar()
 }
 function mostrar(){
  const f=conferirGrade(grade,tam,posto),ok=f&&disponivel(f)&&tem(custoReal(f,1,grade));
  const lista=formulas.filter(v=>v.posto===posto&&conheco(v)&&v.itens.length<=tam&&v.itens[0].length<=tam);
  if(sobrevivencia())lista.sort((a,b)=>Number(tem(custoReal(b)))-Number(tem(custoReal(a))));
  let total=1;
  if(ok&&rotulo[f.k])while(total<64&&tem(custoReal(f,total+1,grade)))total++;
  r.innerHTML='<div class="montagem"><div class="grade" style="--lado:'+tam+'">'+grade.map((k,i)=>'<button class="casa" data-pos="'+i+'">'+mini(k)+'</button>').join('')+
   '</div><strong>➜</strong><button class="casa produto" id="resultado" '+(ok?'':'disabled')+'>'+mini(f?.k,f?.n)+'</button>'+
   '<button id="giro"><canvas width="220" height="250" id="modelo"></canvas></button></div>'+
   '<div class="resumo">'+(f?nomes[f.k]+' · '+(disponivel(f)?saldo(f):'Melhoria completa'):material?nomes[material]+' · toque na grade':sobrevivencia()?'Tábuas de qualquer árvore valem como madeira.':'Escolha um material ou uma receita. Toque na peça para retirá-la.')+'</div>'+
   '<div class="opcoes"><button id="fazer" '+(ok?'':'disabled')+'>Fabricar</button>'+(total>1?'<button id="lote">× '+total+'</button>':'')+
   '<button id="limpar">Limpar</button><button id="livro">Receitas</button></div>'+
   '<div class="receitas">'+lista.map(v=>'<button class="'+(sobrevivencia()&&tem(custoReal(v))?'pronta':'')+'" data-formula="'+v.id+'">'+nomes[v.k]+(sobrevivencia()&&tem(custoReal(v))?' ✓':'')+'</button>').join('')+'</div>'+deposito();
  $('livro').onclick=()=>livro(a);
  $('limpar').onclick=()=>{material='';grade.fill('');mostrar()};
  const confirmar=n=>{if(!feita&&r.isConnected&&ok)feita=produzir(f,a,n,grade)};
  $('resultado').onclick=$('fazer').onclick=()=>confirmar(1);
  if($('lote'))$('lote').onclick=()=>confirmar(total);
  for(const el of r.querySelectorAll('[data-formula]'))el.onclick=()=>aplicar(formulas[el.dataset.formula]);
  for(const el of r.querySelectorAll('[data-casa]')){
   const k=s.slots[el.dataset.casa]?.k;
   el.classList.toggle('atual',!!k&&k===material);
   el.onclick=()=>{material=k||'';mostrar()}
  }
  for(const el of r.querySelectorAll('[data-pos]'))el.onclick=()=>{
   const j=+el.dataset.pos;
   if(grade[j])grade[j]='';
   else if(material&&grade.filter(k=>k===material).length<s.bolsa[material])grade[j]=material;
   else return aviso('Selecione um material disponível');
   somCurto('abrir');mostrar()
  };
  const modelo=()=>verRoupa(f?.k||material);
  $('giro').onclick=()=>{anguloModelo+=.84;modelo()};modelo()
 }
 if(inicial)aplicar(inicial);else mostrar()
}
function estoque(k){
 return k==='madeira'&&sobrevivencia()?s.bolsa.madeira+matas.reduce((n,_,i)=>n+s.bolsa['tabua'+i],0):s.bolsa[k]
}
function custoReal(f,mult=1,grade=null){
 // Na montagem manual, respeite a espécie escolhida. Só o preenchimento
 // automático substitui a madeira genérica pelo estoque disponível.
 if(grade&&sobrevivencia()&&f.custo.madeira&&grade.some(k=>k.startsWith('tabua'))){
  const usado={};
  for(const k of grade)if(k)usado[k]=(usado[k]||0)+mult;
  return usado
 }
 const c={};for(const k in f.custo)c[k]=f.custo[k]*mult;
 if(sobrevivencia()&&c.madeira>s.bolsa.madeira){
  for(let i=0;i<matas.length&&c.madeira>s.bolsa.madeira;i++){
   const k='tabua'+i,q=min(s.bolsa[k],c.madeira-s.bolsa.madeira);
   if(q){c[k]=q;c.madeira-=q}
  }
 }
 return c
}
function saldo(f){
 return Object.entries(f.custo).map(([k,n])=>nomes[k]+' '+(estoque(k)||0)+'/'+n).join(' · ')
}
function livro(a=null){
 const op=[];
 for(const f of formulas.filter(conheco)){
  const cabe=f.posto===(a?.local?.id||0)&&(a||f.itens.length<=2&&f.itens[0].length<=2);
  op.push([(s.fixar===f.id?'★ ':'')+nomes[f.k]+' × '+f.n+' · '+postos[f.posto]+' · '+saldo(f),()=>{
   painel(nomes[f.k],'<p>'+postos[f.posto]+' · '+(f.livre?'Sem formato':'Por formato')+'</p><p>'+saldo(f)+'</p><em>'+descricao(f.k)+'</em>',
    [['Preencher grade',()=>atelier(a,f),!!cabe&&disponivel(f)],[s.fixar===f.id?'Desafixar':'Fixar objetivo',()=>{s.fixar=s.fixar===f.id?null:f.id;fechar()}],['Voltar',()=>livro(a)]])
  }])
 }
 painel('Caderno de receitas','<p>Aprenda novas combinações com ingredientes, documentos e experiências.</p>',[['Voltar',()=>a?atelier(a):mochila()],...op])
}
function ordenar(){
 const itens=[],contagem={};
 for(let i=9;i<s.slots.length;i++){
  if(vestido(i))continue;
  const o=s.slots[i];if(!o)continue;
  if(limitePilha(o.k)>1)contagem[o.k]=(contagem[o.k]||0)+o.n;
  else itens.push(o);
  s.slots[i]=null
 }
 for(const [k,n] of Object.entries(contagem))for(let j=0;j<n;j+=limitePilha(k))itens.push({k,n:min(n-j,limitePilha(k))});
 itens.sort((a,b)=>nomes[a.k].localeCompare(nomes[b.k],'pt-BR'));
 let i=9;for(const o of itens){if(i===36)i=direto()?42:39;s.slots[i++]=o}
 somCurto('encaixe');salvar()
}

const nutricao={bolo:42,carne:9,assado:51,cacau:7,leite:22,ovo:13,peixe:12};
function alimentar(k){
 if(s.fome>=100&&s.pv>=maxPV())return aviso('Você está satisfeito');
 if(!s.bolsa[k])return;
 // Nas partidas de controle direto, a unidade continua na mão até a boca.
 // O gesto é transitório. O save registra só o estado anterior ou posterior.
 if(direto()){
  if(ataque||mov.acao||mov.borda||gestos.oficio||gestos.acao?.refeicao||molhado())return;
  const i=s.item===k?s.slot:s.slots.findIndex(o=>o?.k===k);
  if(i<0)return;
  gesto(k==='leite'?'beber':'comer',1.04);
  gestos.acao.refeicao={k,i,pilha:s.slots[i],tomou:false};
  return
 }
 nutrir(k);
 gesto(k==='leite'?'beber':'comer',.92);somCurto('gole')
}
function nutrir(k){
 consumir(k,1);s.fome=min(100,s.fome+nutricao[k]);s.pv=min(maxPV(),s.pv+(k==='bolo'?60:round(nutricao[k]*.32)));
 aviso(nomes[k]+' · saciedade '+round(s.fome)+'%');salvar()
}
function forno(a,material='cobre',comb='madeira'){
 const k=idPosto(a),f=s.fornos[k],saida={cobre:'lingote',carne:'assado',peixe:'assado'};
 if(sobrevivencia())Object.assign(saida,{bovina:'assado',suina:'assado',frango:'assado',cordeiro:'assado',ferroBruto:'ferro',madeira:'carvao',areia:'vidro',argila:'barro',...Object.fromEntries(matas.map((_,i)=>['tronco'+i,'carvao']))});
 if(f){material=f.material;comb=f.comb||'madeira'}
 const carga=comb==='carvao'?6:3;
 const gastoForno=q=>{
  const custo={[material]:q};custo[comb]=(custo[comb]||0)+Math.ceil(q/carga);return custo
 };
 const n=f?.n||1,resta=f?max(0,f.fim-s.tempo):0;
 const fileira=(m,q)=>'<div><div class="casa">'+mini(m,q)+'</div>'+nomes[m]+'</div>';
 const op=f?[[resta?'Continuar explorando':'Recolher',()=>{
  if(s.fornos[k]===f&&!resta){delete s.fornos[k];receber(saida[material],n);somCurto('encaixe')}
  fechar()
 }]]:[];
 if(!f){
  const iniciar=q=>{
   if(s.fornos[k]||!tem(gastoForno(q))||!$('painel').open)return;
   ganha(gastoForno(q),-1);
   s.fornos[k]={material,comb,n:q,fim:s.tempo+4*q};gesto('receber',.65,a);somCurto('brasa');fechar()
  };
  let qtd=12;while(qtd&&!tem(gastoForno(qtd)))qtd--;
  op.push(['Acender · 1 '+nomes[comb],()=>iniciar(1),qtd>0]);
  if(qtd>1)op.push(['Processar '+qtd+' · '+Math.ceil(qtd/carga)+' '+nomes[comb],()=>iniciar(qtd)]);
  if(sobrevivencia())op.push(['Combustível · '+(comb==='madeira'?'usar carvão':'usar madeira'),()=>forno(a,material,comb==='madeira'?'carvao':'madeira')]);
  for(const m in saida)if(m!==material&&(!m.startsWith('tronco')||s.bolsa[m]))op.push([nomes[m]+' · '+s.bolsa[m],()=>forno(a,m,comb)])
 }
 painel('Fornalha','<div class="fundir">'+fileira(material,f?n:s.bolsa[material])+' + '+fileira(comb,f?Math.ceil(n/carga):s.bolsa[comb])+' ➜ '+fileira(saida[material],n)+'</div><progress max="1" value="'+(f?1-resta/(4*n):0)+'"></progress><p>'+(f?resta?'Em brasa · faltam '+Math.ceil(resta)+' s de jogo. Feche para continuar.':'Pronto para recolher.':'Um combustível processa até '+carga+' unidades. O fogo continua enquanto você explora.')+'</p>',op)
}
function anguloTampa(k){
 const t=gestos.tampa;
 if(!t||t.k!==k)return 0;
 return $('painel').open&&$('armazem')?rampa(0,280,performance.now()-t.inicio):1-rampa(0,.36,s.tempo-t.tempo)
}
function cofre(a){
 const k=idPosto(a),itens=s.baus[k]??=Array(27).fill(null);
 if(gestos.tampa?.obra)invalidar(gestos.tampa.obra);
 gestos.tampa={k,inicio:performance.now(),tempo:s.tempo,obra:a.construcao?a:null};
 if(a.construcao)invalidar(a);
 gesto('bau',.77,a);somCurto('madeira');
 painel('Baú da vila','<section id="armazem"></section>');
 function listar(){
  const el=$('armazem');
  el.innerHTML='<div class="pilhas">'+itens.map((o,i)=>'<button data-bau="'+i+'" class="casa">'+mini(o?.k,o?.n)+'</button>').join('')+'</div><p>Toque numa pilha para transferir.</p>'+deposito();
  el.onclick=e=>{
   const d=e.target.closest('button')?.dataset;if(!d)return;
   if(d.bau!=null){
    const o=itens[d.bau];if(!o)return;
    o.n=guardarPilha(o.k,o.n,s.slots,o);if(!o.n)itens[d.bau]=null
   }else{
    const o=s.slots[d.casa];if(!o)return;
    o.n=guardarPilha(o.k,o.n,itens,o);
    if(!o.n)s.slots[d.casa]=null
   }
   somCurto('encaixe');sincronizar();salvar();listar()
  }
 }
 listar()
}

// A bandeja e o cursor são pilhas reais, inclusive no salvamento de emergência.
// O resultado é só uma projeção da grade até o clique de retirada.
let mesaAtiva=null;
function recolherBandeja(){
 if(!s.bandeja)return;
 const {mao,grade}=s.bandeja;
 delete s.bandeja;mesaAtiva=null;
 for(const o of [mao,...grade])if(o){
  const sobra=guardarPilha(o.k,o.n,s.slots,o);
  if(sobra)novoDrop(s,o.k,sobra,true,o)
 }
 sincronizar();barra()
}
function mesaTecla(tudo){
 const b=s.bandeja;
 if(!b)return;
 const [lista,i]=b.mao?[b,'mao']:mesaAtiva.sobre||[s.slots,s.slot];
 const o=lista[i];if(!o)return;
 const n=tudo?o.n:1;novoDrop(s,o.k,n,true,o);
 if(!(o.n-=n))lista[i]=null;
 mesaAtiva.atualizar()
}
function cabePilha(lista,k){
 return lista.reduce((n,o,i)=>n+(lista===s.slots&&vestido(i)||o&&o.k!==k?0:limitePilha(k)-(o?.n||0)),0)
}
const combustivel=k=>k==='carvao'?6:k==='madeira'||/^(tronco|tabua)/.test(k)?3:0;
function assar(k){
 if(fundicaoSerra[k])return fundicaoSerra[k];
 if(/^tronco/.test(k))return 'carvao';
 return {cobre:'lingote',carne:'assado',peixe:'assado',bovina:'assado',suina:'assado',frango:'assado',cordeiro:'assado',ferroBruto:'ferro',madeira:'carvao',areia:'vidro',argila:'barro'}[k]
}
function retirarUma(lista,i){
 if(!--lista[i].n)lista[i]=null
}
// Uma unidade leva quatro segundos. Carga mede o combustível já consumido
// e ainda disponível. A chama só acende durante a transformação.
function saidaLivre(r,k){return !r||r.k===k&&r.n<limitePilha(k)}
function aquecer(f,dt){
 const l=f.slots,[m,c,r]=l,k=assar(m?.k);
 if(m?.k!==f.material){f.material=m?.k;f.progresso=0}
 if(!k||!saidaLivre(r,k)){f.fim=0;return}
 if(!f.carga){
  f.carga=combustivel(c?.k);if(!f.carga){f.fim=0;return}
  retirarUma(l,1);if(mesaAtiva?.f===f)somCurto('brasa')
 }
 f.progresso+=dt;
 if(f.progresso>=4){
  retirarUma(l,0);f.progresso-=4;f.carga--;
  l[2]={k,n:(r?.n||0)+1};if(mesaAtiva?.f===f)somCurto('encaixe')
 }
 if(!l[0]||!saidaLivre(l[2],k)||!f.carga&&!l[1])f.fim=0;
 else f.fim=s.tempo+4-f.progresso
}
function corpoFornalha(casas){
 return '<div class="caldeira"><div class="cuba">'+casas('c',0,1)+
  '<svg id="chama" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">'+
  '<path fill="currentColor" d="M1 12V7H3V9H4V5H6V3H8V0H10V4H12V8H13V6H15V13H13V15H11V16H5V15H3V13H1Z"/>'+
  '<path fill="#ffc745" d="M3 12V10H5V7H7V5H9V8H11V11H13V13H11V15H5V13H3Z"/>'+
  '<path fill="#fff0a1" d="M6 15V12H7V10H9V12H10V15Z"/></svg>'+casas('c',1,1)+'</div>'+
  '<div class="fornada"><strong id="operacao"></strong><progress id="calor" max="4" aria-label="Progresso da unidade"></progress>'+
  '<span id="previsao"></span></div>'+casas('c',2,1)+'</div>'
}
function mostrarFornalha(f){
 const [a,c,r]=f.slots,k=assar(a?.k),livre=saidaLivre(r,k);
 const vagas=livre?limitePilha(k)-(r?.n||0):0;
 const energia=f.carga+(c?combustivel(c.k)*c.n:0);
 const lote=min(a?.n||0,vagas,energia),ativa=!!(lote&&k&&f.fim);
 const falta=max(0,min(vagas,a?.n||0)-energia);
 const etapa=f.material===a?.k?f.progresso:0;
 const linha=!a?r?'Pronto':'Fornalha':!livre?'Retire a saída':!energia?'Falta combustível':nomes[k];
 const prazo=Math.ceil(lote*4-etapa);
 const info=!a?(r?nomes[r.k]:energia?'Calor para '+energia:'Material acima · combustível abaixo'):
  !livre?nomes[r.k]:!energia?'Use tábuas ou carvão':
  lote+' × em '+prazo+' s'+(falta?' · falta calor para '+falta:'');
 if($('operacao').textContent!==linha)$('operacao').textContent=linha;
 if($('previsao').textContent!==info)$('previsao').textContent=info;
 $('calor').value=etapa;
 $('chama').classList.toggle('acesa',ativa)
}
function passoDaMesa(dt,t){
 if(!direto())return;
 for(const f of Object.values(s.fornos))if(f.slots)aquecer(f,dt);
 const m=mesaAtiva;if(!m||!$('painel').open)return;
 if(m.f){
  const estado=JSON.stringify(m.f.slots);
  if(estado!==m.estado){m.estado=estado;m.atualizar()}
  else mostrarFornalha(m.f)
 }
 if($('modelo')&&t-m.ultimo>65){
  m.ultimo=t;m.x=mix(m.x,m.dx,.4);m.y=mix(m.y,m.dy,.4);
  verRoupa()
 }
}
function mesaDireta(a){
 if(gestos.acao?.refeicao)gestos.acao=null;
 const posto=a?.local?.id||0,tam=a?3:2,id=a&&idPosto(a),bau=posto===9,fornalha=posto===1;
 const oficina=!bau&&!fornalha;
 if(bau){
  s.baus[id]??=Array(27).fill(null);
  gestos.tampa={k:id,inicio:performance.now(),tempo:s.tempo,obra:a.construcao?a:null};
  if(a.construcao)invalidar(a);
  gesto('bau',.77,a);somCurto('madeira')
 }
 if(fornalha){
  const antiga=s.fornos[id];
  if(!antiga?.slots){
   const f=s.fornos[id]={slots:[null,null,null],progresso:0,carga:0};
   // A fornada antiga já foi paga. Manter tanto o resultado como o tempo restante.
   if(antiga){
    const falta=Math.ceil(max(0,antiga.fim-s.tempo)/4);
    if(antiga.n>falta)f.slots[2]={k:assar(antiga.material),n:antiga.n-falta};
    if(falta){
     f.slots[0]={k:antiga.material,n:falta};f.material=antiga.material;
     f.carga=falta;f.progresso=4*falta-(antiga.fim-s.tempo)
    }
   }
  }
 }
 const f=fornalha?s.fornos[id]:null;
 const b=s.bandeja={mao:null,grade:Array(tam*tam).fill(null)};
 const m=mesaAtiva={f,atualizar,ultimo:0,dx:0,dy:0,x:0,y:0};
 const grupos={i:s.slots,g:b.grade,c:bau?s.baus[id]:f?.slots};
 const raiz=bau?'armazem':'artesao';
 const casas=(l,i,n)=>Array.from({length:n},(_,j)=>'<div class="casa" data-l="'+l+'" data-posicao="'+(i+j)+'" '+(l==='g'?'data-pos="'+j+'"':'')+'></div>').join('');
 const corpo=bau?'<div class="fileiras">'+casas('c',0,27)+'</div>':fornalha?
  corpoFornalha(casas):
  '<div class="montagem">'+(a?'':'<div>'+casas('i',39,1)+casas('i',36,1)+casas('i',40,2)+'</div>'+
   '<div><canvas id="modelo" width="220" height="250"></canvas><div id="defesa"></div></div><div>'+casas('i',37,2)+'</div>')+
  '<div class="molde" style="--lado:'+tam+'">'+casas('g',0,tam*tam)+'</div><span>➜</span><div id="resultado" class="casa"></div></div>';
 painel(a?postos[posto]:'Mochila','<div id="mesaDireta">'+(oficina?'<aside><h3>Receitas</h3><div id="tipos"></div><div id="receituario"></div></aside>':'')+
  '<section id="'+raiz+'"><h3>'+(a?postos[posto]:'Mochila')+'</h3>'+corpo+'<div class="fileiras reserva">'+casas('i',9,27)+'<div id="extras"></div></div><div class="fileiras maoRapida">'+casas('i',0,9)+'</div></section><div id="naMao" class="casa"></div></div>');
 const r=$('mesaDireta'),cursor=$('naMao');
 let filtro=0,arrasto,guia=[];
 const categorias=[['bauCampo','Tudo'],['bancada','Construção'],['picareta1','Ferramentas'],
  ['elmo_ferro','Armaduras'],['graveto','Materiais e equipamento']];
 const grupo=k=>catalogo[k]?.bloco?1:catalogo[k]?.parte?3:resistencia[k]?2:4;
 const opcoes=formulas.filter(q=>q.posto===posto&&q.itens.length<=tam&&q.itens.every(l=>l.length<=tam)&&conheco(q));
 if(oficina){
  $('tipos').innerHTML=categorias.map(([k,titulo],i)=>{
   if(i&&!opcoes.some(q=>grupo(q.k)===i))return '';
   return '<div class="casa" data-filtro="'+i+'" title="'+titulo+'">'+mini(k)+'</div>'
  }).join('');
 }
 // Receita sem formato. Preservar o custo do antigo reparo da mochila.
 const reparo={n:1,reparo:true};
 const guias=['peitoral_ferro','capa','escudo','elmo_ferro','calcas_ferro','botas_ferro'];
 function resultado(){
  if(guia.some((k,i)=>k&&!b.grade[i]))return null;
  if(!posto){
   const usados=b.grade.filter(Boolean),peca=usados.find(o=>o.hp<resistencia[o.k]);
   if(peca&&usados.length===2&&usados.some(o=>o.k===insumoReparo(peca.k))){
    reparo.k=peca.k;reparo.hp=resistencia[peca.k];return reparo
   }
  }
  const q=conferirGrade(b.grade.map(o=>o?.k||''),tam,posto);
  return q&&disponivel(q)?q:null
 }
 function espaco(el){return [grupos[el.dataset.l],+el.dataset.posicao]}
 function pintar(el,o,dica=''){
  const assinatura=JSON.stringify([o,dica]);
  if(el.dataset.pilha===assinatura)return;
  el.dataset.pilha=assinatura;el.title=o?nomes[o.k]+(catalogo[o.k]?.parte?' · Defesa '+catalogo[o.k].defesa+'%':'')+(o.hp!=null?' · '+o.hp+'/'+resistencia[o.k]+(o.hp<resistencia[o.k]?' · Reparo na grade + '+nomes[insumoReparo(o.k)]:''):''):dica?nomes[dica]:'';
  if(o?.k==='rocha')el.title+=' · Transforme em pedra na grade';
  if(o&&metalBruto[o.k])el.title+=' · Fornalha → '+nomes[metalBruto[o.k]];
  el.classList.toggle('fantasma',!o&&!!dica);
  el.innerHTML=o?mini(o.k,o.n>1?o.n:'')+(o.hp!=null?'<i style="width:'+90*o.hp/resistencia[o.k]+'%"></i>':''):dica?mini(dica):''
 }
 function atualizar(){
  sincronizar();s.pv=min(s.pv,maxPV());barra();
  if($('defesa'))$('defesa').textContent='Defesa '+defesaMetais()+'%';
  if($('extras').childElementCount!==s.slots.length-42)$('extras').innerHTML=casas('i',42,s.slots.length-42);
  for(const el of r.querySelectorAll('[data-l]')){
   const [l,i]=espaco(el);pintar(el,l[i],l===b.grade?guia[i]:l===s.slots&&vestido(i)?guias[i-36]:'');
   el.classList.toggle('atual',l===s.slots&&i===s.slot)
  }
  pintar(cursor,b.mao);cursor.hidden=!b.mao;
  if(f){
   const [mat,comb,saida]=r.querySelectorAll('[data-l=c]');
   mat.setAttribute('aria-label','Material');comb.setAttribute('aria-label','Combustível');saida.setAttribute('aria-label','Resultado');
   if(!f.slots[0])mat.title='Material para processar';
   if(!f.slots[1])comb.title='Combustível · carvão ou tábuas';
   if(!f.slots[2])pintar(saida,null,assar(f.slots[0]?.k));
   mostrarFornalha(f)
  }
  if(!oficina)return;
  pintar($('resultado'),resultado());
  for(const el of $('tipos').children)el.classList.toggle('atual',+el.dataset.filtro===filtro);
  const livro=$('receituario'),antes=livro.scrollTop;
  // A grade e a mão também voltam ao estoque ao trocar de receita.
  // Somar uma vez por atualização, sem varrer a bolsa para cada molde.
  const totais={};
  for(const [i,o] of [...s.slots,...b.grade,b.mao].entries()){
   if(!o||vestido(i))continue;
   totais[o.k]=(totais[o.k]||0)+o.n;
   if(o.k.startsWith('tabua'))totais.madeira=(totais.madeira||0)+o.n
  }
  livro.innerHTML=opcoes.filter(q=>disponivel(q)&&(!filtro||grupo(q.k)===filtro)).map(q=>{
   const custos=Object.entries(q.custo);
   const pronto=custos.every(([k,n])=>totais[k]>=n);
   const titulo=nomes[q.k]+' · '+custos.map(([k,n])=>nomes[k]+' '+(totais[k]||0)+'/'+n).join(' · ');
   return '<div class="casa '+(pronto?'pronta':'falta')+'" data-receita="'+q.id+'" data-produto="'+q.k+'" title="'+titulo+'">'+mini(q.k,q.n>1?q.n:'')+'</div>'
  }).join('');
  livro.scrollTop=antes
 }
 function preencherMolde(q,lote){
  if(!q)return;
  // Simular a devolução antes de mexer nas pilhas. Nada cai ao trocar de receita.
  const copia=s.slots.map(o=>o&&{...o});
  for(let j=36;j<=41;j++)copia[j]={k:'',n:1};
  for(const o of [b.mao,...b.grade])if(o&&guardarPilha(o.k,o.n,copia,o))return;
  for(const o of [b.mao,...b.grade])if(o)guardarPilha(o.k,o.n,s.slots,o);
  b.mao=null;
  b.grade.fill(null);guia=[];
  q.itens.forEach((l,y)=>l.forEach((k,x)=>guia[y*tam+x]=k));
  for(let n=0;n<(lote?64:1);n++){
   let usou=false;
   guia.forEach((k,i)=>{
    if(!k)return;
    const atual=b.grade[i];
    const o=s.slots.find((p,j)=>!vestido(j)&&p&&(atual?p.k===atual.k:p.k===k||k==='madeira'&&p.k.startsWith('tabua')));
    if(!o||n>=limitePilha(o.k))return;
    b.grade[i]={...o,n:n+1};retirarUma(s.slots,s.slots.indexOf(o));usou=true
   });
   if(!usou||!resultado())break
  }
 }
 function fabricar(lote){
  const q=resultado();if(!q)return;
  const k=q.k,melhoria=!q.reparo&&['bolsao','runa','balde','espada','colete','picareta'].includes(k);
  let fez=false;
  for(let n=0;n<(lote?64:1)&&resultado()===q;n++){
   const entregar=!melhoria||k==='balde'||!['runa','bolsao'].includes(k)&&!s.slots.some(o=>o?.k===k)&&b.mao?.k!==k;
   if(entregar){
    if(lote){
     if(cabePilha(s.slots,k)<q.n)break;
     guardarPilha(k,q.n)
    }else{
     if(b.mao&&b.mao.k!==k||(b.mao?.n||0)+q.n>limitePilha(k))break;
     b.mao={k,n:(b.mao?.n||0)+q.n,...(resistencia[k]?{hp:resistencia[k]}:{})}
    }
   }
   b.grade.forEach((o,i)=>{if(o)retirarUma(b.grade,i)});
   fez=true;if(q.reparo)break;
   s.livros[k]=true;if(s.fixar===q.id)s.fixar=null;
   if(melhoria){
    s[k]=(s[k]||0)+1;if(k==='bolsao')s.slots.push(...Array(9).fill(null));break
   }
  }
  if(fez){guia=[];somCurto(q.reparo?'metal':'encaixe');gesto('receber',.34,a);salvar()}
 }
 function aceita(l,i,k){
  if(l===s.slots&&vestido(i))return encaixe(k)===i;
  return !f||l!==f.slots||(i===0?!!assar(k):i===1&&!!combustivel(k))
 }
 function rapido(l,i){
  const o=l[i];if(!o)return;
  if(l!==s.slots){
   o.n=guardarPilha(o.k,o.n,s.slots,o)
  }else if(bau)o.n=guardarPilha(o.k,o.n,grupos.c,o);
  else if(f){
   const j=assar(o.k)&&(!f.slots[0]||f.slots[0].k===o.k)?0:1;
   const p=f.slots[j];if(!aceita(f.slots,j,o.k)||p&&p.k!==o.k)return;
   const n=min(o.n,limitePilha(o.k)-(p?.n||0));
   f.slots[j]={k:o.k,n:n+(p?.n||0)};o.n-=n
  }else{
   const j=encaixe(o.k);
   if(!a&&j>=36&&!l[j])return transferir(i,j);
   const indices=l.map((_,j)=>j).filter(j=>i<9?j>=9&&!vestido(j):j<9);
   const destino=indices.map(j=>l[j]);
   o.n=guardarPilha(o.k,o.n,destino,o);
   indices.forEach((j,n)=>l[j]=destino[n])
  }
  if(!o.n)l[i]=null
 }
 function mover(el,direita,arrastando=false){
  const [l,i]=espaco(el),o=l[i],p=b.mao;
  if(!p){
   if(!o)return;
   const n=direita?Math.ceil(o.n/2):o.n;
   b.mao={...o,n};o.n-=n;if(!o.n)l[i]=null
  }else if(f&&l===f.slots&&i===2){
   if(!o||o.k!==p.k)return;
   const n=min(o.n,limitePilha(p.k)-p.n);p.n+=n;o.n-=n;if(!o.n)l[i]=null
  }else if(aceita(l,i,p.k)){
   if(o&&o.k!==p.k){
    if(!direita&&!arrastando){l[i]=p;b.mao=o}
   }else{
    const n=min(direita?1:p.n,limitePilha(p.k)-(o?.n||0));
    l[i]={...p,n:n+(o?.n||0)};p.n-=n;if(!p.n)b.mao=null
   }
  }
 }
 function acompanhar(e){
  cursor.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
  const rect=$('modelo')?.getBoundingClientRect();
  if(rect){m.dx=limita((e.clientX-rect.left-rect.width/2)/155,-1,1);m.dy=limita((e.clientY-rect.top-rect.height*.28)/125,-1,1)}
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-l]');
  m.sobre=el?espaco(el):null;
  return el
 }
 r.oncontextmenu=e=>e.preventDefault();
 r.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2)return;
  e.preventDefault();const el=acompanhar(e),d=e.target.closest('.casa')?.dataset;
  if(!d)return;
  if(d.filtro!=null)filtro=+d.filtro;
  else if(d.receita!=null)preencherMolde(formulas[+d.receita],e.shiftKey);
  else if(e.target.closest('#resultado'))fabricar(e.shiftKey);
  else if(el){
   guia=[];
   if(e.shiftKey)rapido(...espaco(el));
   else{
    const pegando=!b.mao;
    mover(el,e.button===2);
    if(b.mao&&(pegando||e.button===2)){
     arrasto={inicio:el,vistos:new Set([el]),direita:e.button===2};r.setPointerCapture(e.pointerId)
    }
   }
  }
  atualizar()
 };
 r.onpointermove=e=>{
  const el=acompanhar(e);
  if(arrasto?.direita&&el&&b.mao&&!arrasto.vistos.has(el)){
   arrasto.vistos.add(el);mover(el,true,true);atualizar()
  }
 };
 r.onpointerup=e=>{
  const el=acompanhar(e);
  if(arrasto&&el&&el!==arrasto.inicio&&!arrasto.direita&&b.mao){mover(el,false);atualizar()}
  arrasto=null
 };
 r.onlostpointercapture=()=>arrasto=null;
 atualizar();if(!a)verRoupa()
}
