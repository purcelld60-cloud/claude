'use strict';
const rotulo={madeira:'Madeira',pedra:'Pedra',ferro:'Ferro',cacau:'Cacau',cristal:'Cristal',bolo:'Bolo',peixe:'Peixe',tocha:'Tocha',moeda:'Moeda'};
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
function mochila(){
 const b=s.bolsa,op=[['Comer bolo  ·  +60 PV',()=>{fechar();recuperar()},b.bolo>0&&s.pv<maxPV()]];
 if(s.feito[1])op.push(['Assar bolo  ·  2 cacaus',()=>{b.cacau-=2;b.bolo++;mochila()},b.cacau>=2]);
 op.push(['Construir',construir],['Carregar um item',()=>{
  const itens=['espada','tocha','madeira','pedra','cristal'].filter(a=>a==='espada'||b[a]);
  if(s.balde)itens.push(s.cheio?'agua':'balde');
  painel('Nas mãos','<p>Ataque perto de um recurso para usar a ferramenta certa. Com o balde, use V para pegar água ou regar a grama.</p>',
   itens.map(k=>[rotulo[k]||({espada:'Espada',agua:'Balde de água',balde:'Balde vazio'})[k],()=>{s.item=k;fechar()}]))
 }],['Trocar de herói',turma],['Examinar espada',()=>{fechar();examinar()}],['Como jogar',ajuda]);
 painel('Mochila','<div class="grade">'+Object.keys(rotulo).map(k=>'<span>'+rotulo[k]+' <strong>'+b[k]+'</strong></span>').join('')+'</div><p>Espada +'+s.espada+' · Colete +'+s.colete+' · Ferramentas +'+s.picareta+'</p>',op)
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
  trabalhar(a,k);s.item=k==='balde'||k==='tocha'?k:'espada';fechar();aviso(nome+'  •  Oficina')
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
  if(plano==='agua'){s.cheio=false;s.item='balde';s.mudas[k]=s.tempo+35;aviso('Cacaueiro regado  ·  35 s')}
 }
 encarar(a);gesto(plano==='agua'?'regar':'obra',.65,a);impacto(a,plano==='agua'?'agua':'madeira','',.44);animar('martelo');salvar();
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
  s.cheio=true;s.item='agua';animar('agua');aviso('Balde cheio  ·  Use V na grama')
 }else aviso('Chegue perto do mar')
}
