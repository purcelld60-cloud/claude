'use strict';
// A escrita de uma chave no Storage é atômica. Conservar o último estado
// legível antes de avançar o mundo. Uma cópia inválida nunca vira reserva.
function lerPartida(texto,n){
 if(!texto)return;
 try{
  const a=JSON.parse(texto);
  if(!a||a.seed!==n||![a.x,a.z,a.tempo,a.ang,a.pv].every(Number.isFinite)||!a.edicoes||!a.stats||
    !Array.isArray(a.selos)||!a.feito||!(a.slots||a.bolsa))return;
  if(a.slots&&(!Array.isArray(a.slots)||a.slots.length<39||a.slots.some(o=>o&&(!nomes[o.k]||!Number.isInteger(o.n)||o.n<1))))return;
  if(a.geracao>=3&&(!Array.isArray(a.cidades)||a.cidades.length!==5||a.cidades.some(c=>![c.x,c.z].every(Number.isFinite))))return;
  if(a.geracao>=4&&(!Array.isArray(a.solo)||!Array.isArray(a.slots)||!a.obras||!a.nevoa))return;
  if(a.criacao!=null){
   if(typeof a.criacao!=='object'||Array.isArray(a.criacao)||!Number.isSafeInteger(a.nascimentos)||a.nascimentos<0)return;
   for(const [id,p] of Object.entries(a.criacao)){
    if(!p||p.k!==id||!Object.hasOwn(dieta,p.tipo)||!p.vinculo||
       ![p.x,p.z,p.ang,p.vida,p.origem?.x,p.origem?.z].every(Number.isFinite)||
       (p.adulto!=null&&(!Number.isFinite(p.adulto)||!Array.isArray(p.pais))))return
   }
  }
  return a
 }catch{return}
}
function escreverPartida(){
 const id=prefixo+s.seed,atual=localStorage.getItem(id),proxima=JSON.stringify(s);
 if(atual!==proxima){
  if(lerPartida(atual,s.seed)){
   try{localStorage.setItem(id+'.anterior',atual)}
   catch{aviso('Espaço curto · não foi possível atualizar a reserva')}
  }
  localStorage.setItem(id,proxima)
 }
 localStorage.setItem(prefixo+'ativo',s.seed);
 erroSave=false
}
function prepararCiclos(){
 s.caderno??={biomas:{},fauna:{},lutas:{},minerais:{},gente:{},nota:''};
 s.ajustes??={particulas:1,tremor:1,som:1,raio:22};
 s.ajustes.musica??=.7;
 s.ajustes.sensibilidade??=1;
 s.ajustes.campoVisao??=72;
 s.ajustes.balancoMao??=.55;
 s.criacao??={};s.nascimentos??=0;
 s.horta??={};s.cultura??='cacau';
 talhoes.clear();
 for(const p of Object.values(s.horta))indexarPlantio(p)
}
function registrarNoDiario(grupo,chave){
 if(!serrano()||!chave||s.caderno[grupo][chave])return;
 s.caderno[grupo][chave]=dia()
}
function observar(){
 if((mov.espiar||0)>s.tempo)return;
 mov.espiar=s.tempo+.45;
 const q=cel(s.x,s.z);
 registrarNoDiario('biomas',s.dentro?fundos[q.tema]?.[0]:s.sub?ilhas[localAtual()]:natureza[q.bioma]?.[0]);
 if(s.sub||s.dentro)return;
 for(const a of fauna){
  if(dist(a,s)>6||abs(cel(a.x,a.z).y-s.y)>2.2)continue;
  let ver=true;
  for(let i=1;i<7;i++){
   const p=cel(mix(s.x,a.x,i/7),mix(s.z,a.z,i/7));
   if(p.y>s.y+1.66||['arvore','abrigo','casa'].includes(p.obj)){ver=false;break}
  }
  if(ver)registrarNoDiario('fauna',a.tipo)
 }
}
// As ilustrações são traços próprios. Os registros e nomes entram como texto.
const ramoCacau='<svg class="botanica" viewBox="0 0 200 94" aria-hidden="true" fill="none" stroke="#644127" stroke-width="2"><path d="M10 81Q114 35 184 16M85 53Q84 21 63 10Q48 39 85 53M138 32Q165 7 193 23Q177 44 138 32" fill="#8d9951"/><path d="M113 43Q154 38 173 79Q118 92 113 43" fill="#d98a3a"/><path d="M113 43Q124 75 173 79Q149 49 113 43L173 79M85 53L63 10M138 32L193 23M42 68Q24 44 8 48Q14 67 42 68" stroke-width="1.5"/></svg>';
function caderno(){
 const d=s.caderno;
 const secoes=[
  ['Paisagens',d.biomas,k=>k+' · Dia '+d.biomas[k]],
  ['Bestiário',d.fauna,k=>{
    const a=bestiario[k];
    return k[0].toUpperCase()+k.slice(1)+' · Dia '+d.fauna[k]+(a?' — Gosta de '+(dieta[k]||[a[2]]).map(i=>nomes[i]).join(', ')+(a[3]?' · Fornece '+nomes[a[3]]:''):'')
  }],
  ['Encontros',d.gente],['Adversários',d.lutas],['Extrações',d.minerais],
  ['Receitas aprendidas',s.livros,k=>nomes[k]||k],
  ['Lugares investigados',s.descobertas,k=>s.descobertas[k]],
  ['Marcos conhecidos',s.vistos,k=>s.vistos[k].nome+' · '+s.vistos[k].andar]
 ];
 const paginas=[];
 const sumario=secoes.map(([titulo,reg,ler=k=>k])=>{
  const dados=Object.keys(reg).filter(k=>reg[k]).map(ler),inicio=paginas.length+1;
  for(let i=0;i<dados.length;i+=6)paginas.push({titulo,linhas:dados.slice(i,i+6)});
  return {titulo,inicio,n:dados.length}
 });
 painel('Caderno de campo','<article id="volume" aria-label="Caderno de campo"><section></section><section></section></article>');
 const volume=$('volume'),[esq,dir]=volume.children;
 const botao=(pai,label,fn,classe='')=>{
  const e=document.createElement('button');e.textContent=label;e.onclick=fn;e.className=classe;pai.append(e);return e
 };
 function pagina(n){
  somCurto('papel');
  const atual=paginas[n-1];
  for(const [i,el] of [esq,dir].entries()){
   el.replaceChildren();el.dataset.folio=2*n+i+1;
   const cab=document.createElement('small');cab.textContent=i?'MARÉ DE CACAU':'DA ROÇA   ✦   DIA '+dia();el.append(cab);
   if(atual){
    const t=document.createElement('h3');t.textContent=i?'Observações':atual.titulo;el.append(t);
    const linhas=atual.linhas.slice(i*3,i*3+3);
    for(const texto of linhas){const p=document.createElement('p');p.textContent=texto;el.append(p)}
    if(!linhas.length)el.insertAdjacentHTML('beforeend',ramoCacau);
    if(!i)botao(el,'‹ Índice',()=>pagina(0));
    if(i&&n>1)botao(el,'‹ Anterior',()=>pagina(n-1));
    if(i&&n<paginas.length)botao(el,'Próxima ›',()=>pagina(n+1))
   }
  }
  if(!atual){
   esq.insertAdjacentHTML('beforeend','<h3>Caderno de campo</h3>'+ramoCacau+'<p>'+faseDaLua()+' · '+tempoLocal().nome+'</p><textarea id="anotacao" rows="3" maxlength="500" placeholder="Anote uma pista ou um lugar…" aria-label="Anotação deste mundo"></textarea>');
   $('anotacao').value=d.nota;
   $('anotacao').oninput=e=>{d.nota=e.target.value};
   botao(esq,'Guardar anotação',()=>{d.nota=$('anotacao').value;salvar();if(!erroSave)aviso('Anotação salva')},'destaque');
   dir.insertAdjacentHTML('beforeend','<h3>Índice</h3>');
   for(const {titulo,n,inicio} of sumario){
    const e=botao(dir,titulo,()=>pagina(inicio),'capitulo');e.disabled=!n;
    e.dataset.pagina=n?2*inicio+1:'–'
   }
   botao(dir,'Minha criação · '+Object.keys(s.criacao).length,caderneta,'capitulo');
   botao(dir,'Missão',diario);botao(dir,'Carta explorada',()=>mapa())
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dir.animate([{transform:'perspective(950px) rotateY(-69deg)',opacity:.5},{transform:'none',opacity:1}],{duration:265,easing:'ease-out'});
  $('painel').scrollTop=0
 }
 pagina(0)
}
function conforto(){
 const a=s.ajustes;
 const ciclo=(k,titulo,lista)=>[titulo+' · '+(k==='raio'?a[k]+' blocos':k==='campoVisao'?a[k]+'°':round(a[k]*100)+'%'),()=>{
  a[k]=lista[(lista.indexOf(a[k])+1)%lista.length];if(k==='campoVisao')dimensionar();salvar();conforto()
 }];
 painel('Ambiente e conforto','<p>As opções ficam salvas neste mundo. A intensidade baixa também reduz os clarões das tempestades.</p>',[
  ...(direto()?[ciclo('sensibilidade','Sensibilidade da câmera',[1,1.35,1.65,.55,.78]),
   ciclo('campoVisao','Campo de visão',[72,82,90,60]),ciclo('balancoMao','Balanço da mão',[.55,1,0])]:[]),
  ciclo('tremor','Tremores',[1,.4,0]),ciclo('particulas','Partículas',[1,.5,0]),ciclo('som','Volume dos efeitos',[1,.7,.35,0]),
  ciclo('musica','Volume da música',[1,.7,.35,0]),ciclo('raio','Simulação da fauna',[22,16,10]),['Voltar',pausa]])
}


// O tempo segue o relógio salvo. A simulação de uma lavoura distante pode
// consultar a mesma frente de chuva sem instanciar seu setor ou seus vizinhos.
const luas=['Lua nova','Crescente','Quarto crescente','Gibosa','Lua cheia','Gibosa minguante','Quarto minguante','Minguante'];
const faseDaLua=()=>luas[(dia()+s.seed)%8];
function frente(t,b){
 const epoca=floor(t/76),umido=[1,2,5,9,17,18,22].includes(b);
 const sorte=ruido(epoca,811,s.seed)+(umido?.12:0);
 const pulso=rampa(0,11,t%76)*(1-rampa(60,76,t%76));
 const forte=rampa(.69,.91,sorte);
 const intensidade=sorte<.47?0:(.34+.66*forte)*pulso;
 const neve=b===8||b===16,po=b===4||b===15;
 const nevoa=max(b===20?.63:0,rampa(4,6,t/15%24)*(1-rampa(6,8.3,t/15%24)),sorte>.32&&sorte<.47?.77*pulso:0);
 return {epoca,chuva:neve||po?0:intensidade,neve:neve?intensidade:0,po:po?intensidade:0,
  nevoa,vento:forte*pulso,nome:intensidade<.08?nevoa>.45?'Neblina':'Céu aberto':neve?'Nevasca':po?'Areia no vento':
   intensidade>.89?'Trovoada':intensidade>.64?'Chuva forte':'Garoa'}
}
function tempoLocal(){return mov.tempoLocal||frente(s.tempo,cel(s.x,s.z).bioma)}
function atualizarTempo(dt){
 const t=s.tempo,sub=s.sub||s.dentro;
 const a=frente(t,cel(s.x,s.z).bioma);
 const p=mov.tempoLocal??={...a,flash:0};
 p.nome=sub?'Subsolo':a.nome;
 for(const k of ['chuva','neve','po','nevoa','vento'])p[k]=sub?0:mix(p[k],a[k],1-Math.exp(-dt*1.6));
 p.flash=max(0,p.flash-dt*3.8);
 if(p.chuva>.86&&t>=(p.raio||0)){
  p.flash=1;p.trovao=t+.52;p.raio=t+7+ruido(floor(t),92,s.seed)*10
 }
 if(p.trovao&&t>=p.trovao){if(!sub)somCurto('trovao');p.trovao=0}
 if(t>=(p.som||0)){
  const fundo=sub?'gota':p.chuva>.13?'chuva':p.vento>.43?'rajada':hora()>19||hora()<5?'grilo':null;
  if(fundo)somCurto(fundo);
  p.som=t+(fundo==='chuva'?1.6:3.4+2*ruido(floor(t),173,s.seed))
 }
 if((mov.roca||0)<t){mov.roca=t+.7;atualizarHorta()}
 if(sub){gestos.frente=0;return}
 gestos.frente=p.chuva*(.72+.28*cos(t*3));

}
function atmosfera(t){
 const p=tempoLocal(),f=s.ajustes.particulas;
 const neve=p.neve>.04,areia=p.po>.04,d=max(p.chuva,p.neve,p.po);
 const xo=floor(s.x),zo=floor(s.z);
 const n=round(f*d*(neve?96:134));
 for(let j=0;j<n;j++){
  const fase=(t*(neve?.41:areia?.54:1.71)+j*.618)%1;
  const x=xo-9+ruido(j,5,s.seed)*18+fase*(areia?6:p.vento*2),z=zo-9+ruido(j,4,s.seed)*18;
  const q=cel(x,z),y=q.agua?-.16:q.y;
  if(abs(y-s.y)>6||q.obj==='casa'||q.obj==='abrigo')continue;
  if(neve)cubo(x+.26*cos(t*2+j),y+5*(1-fase),z,.067,.06,.061,0xdceefe,14,0,t);
  else if(areia)cubo(x,y+.4+2*ruido(j,3),z,.13,.047,.04,0xe7b468,8,0,.5);
  else if(fase<.93)cubo(x,y+5*(1-fase),z,.022,.31,.021,0x81abd1,14,0,0,p.vento*.34);
  else cubo(x,y+.033,z,.17,.017,.078,0xc3ddff,14,0,j)
 }
}
function luzDoTempo(){
 const a=tempoLocal(),f=s.ajustes.particulas;
 const ceuFechado=max(a.chuva,a.neve,a.po),flash=(a.flash||0)*f;
 vento.value+=1.47*a.vento;
 sol.intensity*=1-.57*ceuFechado;
 ceu.intensity+=flash*1.08;
 cena.fog.color.lerp(cor.set(a.po>.1?0xdba164:0x8297b2),.48*ceuFechado+.17*a.nevoa);
 cena.fog.near-=10*a.nevoa+4*ceuFechado;cena.fog.far-=17*a.nevoa+11*ceuFechado;
 umidadeSolo.value=a.chuva
}

// Nome, cor da colheita, segundos ideais, saciedade, silhueta, habitat preferido.
const lavouras={
 cacau:['Cacau',0xef9253,83,7,'arvore',[1,2,9,18]],
 trigo:['Trigo',0xffce53,49,3,'espiga',[0,12]],milho:['Milho',0xffdf70,60,11,'espiga',[0,3]],
 cenoura:['Cenoura',0xf27639,48,11,'raiz',[0,6]],batata:['Batata',0xd99c56,54,10,'raiz',[6,7]],
 mandioca:['Mandioca',0xc9864e,69,0,'raiz',[3,9]],tomate:['Tomate',0xf05439,48,12,'ramo',[0,1]],
 abobora:['Abóbora',0xf38c22,67,17,'fruto',[0,1]],melancia:['Melancia',0x7bb633,76,22,'fruto',[3,9]],
 cana:['Cana',0xb4e068,56,6,'cana',[5,10,22]],erva:['Erva medicinal',0x54ba74,40,0,'ramo',[12,13]],
 fungo:['Cogumelo',0xe14a45,52,6,'fungo',[]]
};
for(const [k,[nome,cor,,valor,forma]] of Object.entries(lavouras)){
 if(!nomes[k])registrar(k,nome,cor,{hortalica:forma});
 if(valor)nutricao[k]=valor
}
for(const [k,nome,tom,valor,receita] of [
 ['chocolate','Chocolate de Itabuna',0x7d3d29,39,'cacau cana'],
 ['pao','Pão da serra',0xe9a44d,35,'trigo trigo'],
 ['caldo','Caldo da roça',0xff9756,56,'mandioca tomate'],
 ['ensopado','Ensopado de viagem',0xbb533b,68,'batata cenoura bovina'],
 ['torta','Torta de abóbora',0xe99c33,58,'abobora trigo ovo'],
 ['canjica','Canjica de cacau',0xffe89f,65,'milho cacau leite']
]){
 registrar(k,nome,tom,{prato:true});nutricao[k]=valor;receitaCampo(k,1,[receita],6,true)
}
function safraNaMao(k){
 const b=cubo,c=coresItem[k],tipo=catalogo[k].hortalica;
 if(tipo){
  const raiz=tipo==='raiz',espiga=tipo==='espiga'||tipo==='cana';
  b(0,.11,0,espiga?.13:.28,raiz?.32:espiga?.56:.21,espiga?.12:.24,c,8);
  if(raiz)b(0,-.086,0,.12,.087,.096,c,8);
  for(const d of [-1,1])b(.066*d,espiga?.05:.272,0,.077,espiga?.38:.15,.094,0x6dac37,7,0,0,-d*.54);
  return
 }
 if(k==='chocolate'){
  b(0,.061,0,.434,.064,.275,0x542827);
  for(const i of [-1,0,1])for(const d of [-1,1]){
   b(i*.141,.114,d*.068,.126,.053,.121,c);
   b(i*.141,.143,d*.068,.098,.012,.091,0xa65433)
  }
 }else if(k==='pao'){
  b(0,.077,0,.46,.128,.252,0xb45c29,8);b(0,.169,0,.392,.082,.238,c,8);
  for(const i of [-1,0,1])b(.116*i,.207,0,.048,.027,.214,0xffdf87,0,0,.24)
 }else if(k==='torta'){
  b(0,.083,0,.363,.132,.318,0xb65829,8);b(0,.16,0,.396,.06,.35,c);
  for(const d of [-1,1])b(0,.203,0,.038,.04,.43,0xffda78,0,0,d*.78)
 }else{
  b(0,.049,0,.3,.134,.29,0x784932,5);b(0,.14,0,.41,.09,.38,0xb66c38,5);
  b(0,.19,0,.35,.034,.32,c);b(.07,.215,0,.12,.045,.09,0x88c758)
 }
}
function escolherCultura(){
 painel('Sementes da roça','<p>'+(direto()?'Clique com o botão direito na grama. Shift e clique direito nas sementes troca a cultura. ':'Com a enxada, mire na grama e use J. ')+'Cada plantio usa uma semente. O cogumelo prefere o subsolo. Regue com o balde cheio ou espere a chuva. A colheita devolve sementes.</p>',
 Object.entries(lavouras).map(([k,[nome,,tempo]])=>[(k===s.cultura?'◆ ':'')+nome+' · '+tempo+' s em boas condições',()=>{
  s.cultura=k;fechar();aviso((direto()?'Clique direito · plantar ':'J · plantar ')+nome)
 }]))
}
// Índice efêmero por camada e setor. Somente os dados de s.horta vão ao disco.
const talhoes=new Map();
function indexarPlantio(p,retirar=false){
 const id=chaveObra({x:floor(p.x/20),z:floor(p.z/20)},p.dentro);
 if(retirar){
  const lote=talhoes.get(id);
  if(lote?.delete(p)&&!lote.size)talhoes.delete(id)
 }else{
  if(!talhoes.has(id))talhoes.set(id,new Set());
  talhoes.get(id).add(p)
 }
 if(mov)mov.campo=null
}
function plantiosLocais(){
 const u=floor(s.x/20),v=floor(s.z/20),id=chaveObra({x:u,z:v});
 if(mov.campo?.id!==id){
  const plantas=[];
  for(let x=u-1;x<=u+1;x++)for(let z=v-1;z<=v+1;z++){
   const lote=talhoes.get(chaveObra({x,z}));
   if(lote)plantas.push(...lote)
  }
  mov.campo={id,plantas}
 }
 return mov.campo.plantas
}
function semear(a){
 const k=s.cultura,id=chaveObra(a);
 if(!!s.dentro!==(k==='fungo')||s.horta[id])return;
 const agua=viz4.some(([u,v])=>{const q=cel(a.x+u,a.z+v);return q.agua||q.riacho});
 consumir('semente',1);
 s.horta[id]={x:a.x,z:a.z,k,bioma:a.bioma,agua,dentro:!!s.dentro,t:s.tempo,molhado:s.tempo+12,fracao:0};
 indexarPlantio(s.horta[id]);
 if(!s.dentro)s.colhidos[chave(a.x,a.z)]=true;
 invalidar(a);aviso(nomes[k]+' · aproxime-se para acompanhar')
}
function avancarPlantio(p){
 if(p.fracao>=1)return;
 const [,,tempo,,,locais]=lavouras[p.k];
 // Integração limitada. Mesmo com solo seco e noite a taxa mínima é 0,12.
 const passos=min(168,Math.ceil((s.tempo-p.t)/5));
 if(passos<=0)return;
 const delta=(s.tempo-p.t)/passos;
 for(let j=0;j<passos&&p.fracao<1;j++){
  const t=p.t+delta*(j+.5),luz=sin((t/15-6)*PI/12),chuva=p.dentro?0:frente(t,p.bioma).chuva;
  if(chuva>.12)p.molhado=max(p.molhado,t+24);
  const umido=p.agua||p.molhado>=t;
  const taxa=p.dentro?.82:(luz>0?1:.38)*(locais.includes(p.bioma)?1:.82);
  p.fracao=min(1,p.fracao+delta*taxa*(umido?1:.4)/tempo)
 }
 p.t=s.tempo
}
function atualizarHorta(){
 if(s.sub)return;
 // Os setores distantes recuperam o tempo decorrido na próxima visita.
 for(const p of plantiosLocais()){
  if(p.dentro!==!!s.dentro||dist(s,p)>19||p.fracao>=1)continue;
  avancarPlantio(p)
 }
}
function cuidar(a){
 const p=s.horta[chaveObra(a)];
 if(!p||dist(s,p)>1.98||abs(s.y-a.y)>1.25)return;
 encarar(a);avancarPlantio(p);
 if(p.fracao>=1){
  indexarPlantio(p,true);delete s.horta[chaveObra(a)];invalidar(a);
  soltarNoChao(a,p.k,p.k==='cacau'?4:3);soltarNoChao(a,'semente',2);
  gesto('receber',.52,a);impacto(a,'folha','',.4)
 }else if(s.cheio&&s.item==='agua'){
  s.cheio=false;sincronizar();p.molhado=s.tempo+64;gesto('regar',.75,a);impacto(a,'agua','',.14)
 }else return aviso(nomes[p.k]+' · '+floor(p.fracao*100)+'% · '+(p.agua||p.molhado>s.tempo?'solo úmido':'solo seco · regue ou espere a chuva'));
 salvar()
}
function desenharHorta(t){
 for(const p of plantiosLocais()){
  if(p.dentro!==!!s.dentro||dist(s,p)>min(17,alcance)||lote.count>4000)continue;
  const [,c,,,forma]=lavouras[p.k],a=p.fracao,h=.14+.74*a,b=cubo;
  local(p.x,cel(p.x,p.z).y,p.z,0,0,0,()=>{
   b(0,.027,0,.96,.07,.95,p.agua||p.molhado>t?0x5c3626:0x9e5633,2);
   const tronco=forma==='arvore',grao=forma==='espiga'||forma==='cana';
   for(const i of tronco?[0]:[-1,1]){
    const x=i*.226;
    b(x,h*.54,0,tronco?.14:.066,h,.077,tronco?0x87512e:0x649435,tronco?5:7);
    if(forma==='fungo')b(x,h,0,.19+.18*a,.15,.35,c,14);
    else{
     for(const d of [-1,1])b(x+.073*d,h*.7,d*.088,.18+.08*a,.091,.29,0x73ad38,7,0,d*.4,d*.42);
     if(tronco)b(0,h+.1,0,.81,.35,.66,0x56a648,7);
     if(a>.33)b(x,grao?h:forma==='fruto'||forma==='raiz'?.18:h*.6,.135,.12+a*(grao?.02:.16),a*(grao?.47:.22),.19,c,8)
    }
   }
   if(a>=1)b(.1,h+.33+.055*sin(t*4),0,.092,.115,.095,0xffe570,14,0,t,.76)
  })
 }
}

// O relógio do áudio é independente do relógio solar. Não empilhar músicas
// ao pausar, sair de uma caverna ou ressurgir.
const partitura={cache:{},faixa:'',vez:0,retomar:0};
function silenciarTrilha(){
 const p=partitura;
 if(p.ganho&&audioEfeito){
  p.ganho.gain.setTargetAtTime(0,audioEfeito.currentTime,.19);
  p.fonte.stop(audioEfeito.currentTime+1)
 }
 p.ganho=p.fonte=null;p.faixa='';p.vez++
}
function musicaDoLugar(){
 const ctx=audioEfeito,p=partitura;
 if(!ctx||ctx.state!=='running')return;
 const alvo=serrano()&&!document.hidden&&s.ajustes.musica&&!$('painel').open&&!chefao?
  s.dentro||s.sub?'gruta':hora()>=5.5&&hora()<19?'vale':'':'';
 if(p.faixa===alvo)return;
 if(p.faixa)silenciarTrilha();
 if(!alvo||ctx.currentTime<p.retomar)return;
 p.faixa=alvo;
 const vez=++p.vez;
 p.cache[alvo]??=ctx.decodeAudioData(Uint8Array.from(atob(trilhasMare[alvo]),c=>c.charCodeAt(0)).buffer);
 p.cache[alvo].then(buffer=>{
  if(p.vez!==vez)return;
  const fonte=p.fonte=ctx.createBufferSource(),ganho=p.ganho=ctx.createGain();
  fonte.buffer=buffer;ganho.gain.value=0;fonte.connect(ganho);ganho.connect(ctx.destination);
  ganho.gain.setTargetAtTime(.54*s.ajustes.musica,ctx.currentTime,.48);
  fonte.onended=()=>{
   if(p.vez!==vez)return;
   p.fonte=p.ganho=null;p.faixa='';p.retomar=ctx.currentTime+27
  };
  fonte.start()
 }).catch(()=>{if(vez===p.vez){p.faixa='';p.retomar=Infinity}})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenciarTrilha()});

// Com as fibras e a lã conquistados na viagem, um acampamento vira ponto de retorno.
registrar('leito','Saco de dormir',0xb63c34,{bloco:true,forma:'leito',t:8});
registrar('fogueira','Fogueira de viagem',0xca752c,{bloco:true,forma:'fogo',t:5});
receitaCampo('leito',1,['la la','fibra fibra']);
receitaCampo('fogueira',1,['graveto silex','madeira graveto']);
// Acrescentar ao fim para não mudar os índices de receitas já fixadas.
receitaCampo('porteira',1,['madeira graveto madeira','graveto fibra graveto']);
definirEstrato('leito fogueira','machado',3,0,'madeira');
function acampar(a){
 if(a.interna||s.dentro||s.sub||!serrano()||dist(a,s)>2.37||a!==cel(a.x,a.z))return;
 if(bichos.some(b=>b.hp>0&&dist(a,b)<6))return aviso('Há perigo por perto');
 const local=()=>{s.acampamento={x:a.x,z:a.z};fechar();aviso('Retorno marcado no acampamento')};
 const noite=hora()<5.8||hora()>=18;
 painel('Saco de dormir','<p>Este pouso pode ser seu ponto de retorno. A mochila fica com você. Se retirar o saco ou bloquear a área, a guilda fará o resgate.</p>',[
  ['Marcar retorno',local],['Dormir até o amanhecer',()=>{
   local();gesto('sono',1.4);balao(s,'ZZZ…','#cfefff',2.3);
   s.tempo+=((30-hora())%24)*15;s.pv=maxPV();bichos=[];riscos=[];salvar()
  },noite],['Voltar',fechar]])
}
function resgatar(){
 const a=serrano()&&s.acampamento;
 if(!a)return false;
 const i=localAtual();
 s.sub=0;s.dentro=s.barco=false;delete s.expedicao;
 s.x=a.x;s.z=a.z;carregarCena();
 const leito=cel(a.x,a.z);
 if(leito.construcao==='leito'&&!ocupado(a.x,a.z)&&!leito.agua){
  salvar();aviso('Você acordou no acampamento');return true
 }
 delete s.acampamento;viajar(i);aviso('Acampamento indisponível · resgate da guilda');return true
}
