'use strict';
const emEnsaio=typeof location!=='undefined'&&new URLSearchParams(location.search).get('ensaio')==='1';
const prefixo='mare-blocos-v1-',hora=()=>s.tempo/15%24,dia=()=>1+floor(s.tempo/360);
const maxPV=()=>120+15*protecao();
let plano='',forja=0,mesa=null,recarga=0,golpe=0,imune=0,esquiva=0,folego=0,magia=0;
let sequencia=0,ataque=null,ultimoCorte=-3;
let arma='',passo=0,vel=0,alvoToque=null,partes=[],riscos=[],proximo,ultimaGravacao=0,tempoHUD=0;
let tecla={},joy={x:0,y:0},pressionado=false,zoom=false,cronometros={},erroSave=false;
const molhado=()=>!s.sub&&cel(s.x,s.z).agua;
const recursos=['arvore','pedra','ferro','cristal'];
const interacoes=['estacao','recanto','memoria','bancada','mesa','npc','guilda','arco','farol','tenda','bau','saida','runa','altar','carro','braseiro','abrigo','placa'];
function aviso(texto,id='aviso',ms=2250){
 clearTimeout(cronometros[id]);$(id).textContent=texto;cronometros[id]=setTimeout(()=>$(id).textContent='',ms)
}
function salvar(){
 if(emEnsaio)return;
 try{escreverPartida()}
 catch{if(!erroSave)aviso('Não foi possível salvar neste navegador');erroSave=true}
}
function carregar(seed,versao=emEnsaio?2:10){
 let dados,recado='';
 if(!emEnsaio)try{
  seed=seed||Number(localStorage.getItem(prefixo+'ativo'))||1+floor(Math.random()*99999998);
  const principal=localStorage.getItem(prefixo+seed),copia=localStorage.getItem(prefixo+seed+'.anterior');
  dados=lerPartida(principal,seed);
  if(!dados&&(principal!=null||copia!=null)){
   dados=lerPartida(copia,seed);
   if(dados)recado='Mundo '+seed+' recuperado da reserva anterior';
   else{
    recado='Dados ilegíveis em '+seed+' · preservados. Outro mundo foi aberto.';
    do seed=1+floor(Math.random()*99999998);while(localStorage.getItem(prefixo+seed)!=null||localStorage.getItem(prefixo+seed+'.anterior')!=null)
   }
  }
 }catch{}
 reiniciarVista();
 s=dados||{geracao:versao,seed:seed||1+floor(Math.random()*99999998),x:0,z:0,ang:.78,sub:0,barco:false,tempo:152,pv:120,pm:100,hero:0,
  bolsa:{madeira:3,ferro:0,pedra:3,cristal:0,bolo:2,moeda:0,tocha:3,peixe:0,cacau:0},
  item:'espada',espada:0,picareta:0,colete:0,balde:0,cheio:false,edicoes:{},feito:{},stats:{vitorias:0,obras:0},
  achados:{},runas:{},selos:[],portos:[0],tarefas:{},mudas:{},pescados:{},fim:''};
 if(sobrevivencia()){
  s.nevoa??={};s.pinos??=[];s.vistos??={};s.colhidos??={};s.obras??={};s.pocos??={};s.fraturas??={};
  if(!dados){s.slots=Array(39).fill(null);s.slots[37]={k:'capa',n:1};s.slot=0;s.item='';s.solo=[];s.bolsa={}}
 }
 if(continental()&&!s.cidades){
  distritos.clear();estradas.clear();s.cidades=distribuirVilas();
  if(s.geracao>=6){s.portos=[];s.chegada=pontoDeChegada()}
  Object.assign(s,s.chegada||centro(0))
 }
 if(continental()){
  s.livros??={};s.fornos??={};s.baus??={};s.fome??=100;s.cacas??={};s.coletas??={}
 }
 if(serrano())prepararCiclos();
 s.pilhas??={};s.oficios??={};s.cores??={};
 // O XP antigo permanece como histórico. Somente o equipamento altera vida e dano.
 s.pv=min(s.pv,maxPV());carregarCena();salvar();if(recado)aviso(recado,'aviso',8500)
}
function carregarCena(){
 soltar();ataque=null;ultimoCorte=-3;plano='';alvoToque=null;proximo=null;partes=[];riscos=[];
 recarga=golpe=magia=forja=esquiva=folego=vel=0;imune=.85;ultimaGravacao=tempoHUD=0;
 document.body.classList.toggle('direto',direto());rotular();
 resetarGestos();iniciarMovimento();iniciarBolsa();gato=null;gerar();recolherBandeja();gestos.proxima=0;gestos.submerso=!!molhado()&&!s.barco;moverGato(0);s.y=altura();atualizarInicio();aviso(s.sub?'Galerias  •  '+ilhas[localAtual()]:s.geracao>=6&&dist(s,centro(localAtual()))>17?natureza[cel(s.x,s.z).bioma][0]:ilhas[localAtual()],'area');
 dimensionar();retrato();barra();aplicarPosicoes()
}
function viajar(i,sub=false,saida=false){
 s.dentro=false;const retorno=s.expedicao;
 if(retorno&&!sub)delete s.expedicao;
 s.sub=sub?i+1:0;s.x=sub?0:centro(i).x+(saida?9:0);s.z=sub?0:centro(i).z;s.barco=false;s.ang=sub?PI/2:.78;
 if(retorno&&saida){s.x=retorno.x;s.z=retorno.z+1}
 fechar();carregarCena();salvar()
}
function maisPerto(lista,r,de=s){
 let melhor;
 for(const a of lista){const d=dist(a,de);if(d<=r){r=d;melhor=a}}
 return melhor
}
function vizinho(cond,r){
 const q=Math.ceil(r),arr=[];
 for(let x=round(s.x)-q;x<=round(s.x)+q;x++)for(let z=round(s.z)-q;z<=round(s.z)+q;z++){
  const a=cel(x,z);if(dist(s,a)<=r&&cond(a))arr.push(a)
 }
 return maisPerto(arr,r)
}
function ocupado(x,z,obra=false){
 const a=cel(x,z);
 if(a.construcao&&(['cerca','muro','vidro'].includes(a.construcao)||a.obj==='abrir'&&!a.aberta))return true;
 if(s.dentro)return a.parede||a.camadas>1&&(!serrano()||obra)||a.obj==='estacao';
 if(a.parede||a.camadas>1&&(!serrano()||obra)||['arvore','pedra','cristal','ferro','estacao','bancada','mesa','tenda','guilda','carro','casa','abrigo','bau','farol'].includes(a.obj))return true;
 if(a.obj==='poste'&&abs(a.x-x)<.14&&abs(a.z-z)<.14)return true;
 if(!s.sub&&continental()){
  const i=regiaoDe(x,z),c=centro(i),u=x-c.x,v=z-c.z;
  if(abs(u-11)<.4&&abs(abs(v)-1.4)<.43||abs(u+5)<1.7&&abs(v+3)<1.31||abs(u-3)<1.42&&abs(v+5)<.85||!i&&abs(u+4)<.96&&abs(v-3)<1.4||i===4&&abs(u-11)<1.8&&abs(v+1)<1.57)return true;
  for(let j=round(x)-1;j<=round(x)+1;j++)for(let k=round(z)-1;k<=round(z)+1;k++){
   if(s.edicoes[idCasa(j,k)]==='abrigo'&&(obra||abs(j-x)<1.28&&abs(k-z)<1.06))return true
  }
  return false
 }
 if(abs(x-(s.sub?-1:passoIlha*regioes(x)+11))<.4&&abs(abs(z)-1.4)<.43)return true;
 if(s.sub)return false;
 const u=x-passoIlha*regioes(x);
 if(abs(u+5)<1.7&&abs(z+3)<1.31||abs(u-3)<1.42&&abs(z+5)<.85||abs(x+4)<.96&&abs(z-3)<1.4||x>4*passoIlha+9.2&&x<4*passoIlha+12.8&&abs(z+1)<1.57)return true;
 for(let i=round(x)-1;i<=round(x)+1;i++)for(let j=round(z)-1;j<=round(z)+1;j++){
  if(s.edicoes[idCasa(i,j)]==='abrigo'&&(obra||abs(i-x)<1.28&&abs(j-z)<1.06))return true
 }
 return false
}
// O endereço do bloco continua regendo a colisão e a altura do leito.
// Sobrevoar a água ainda não é nadar. A mesma linha rege pose e esteira.
function tocaAgua(){
 return !!molhado()&&!s.barco&&(!direto()||!mov.ar||s.y<=-.22)
}
function altura(){return molhado()?(s.barco?.12:-1.09):cel(s.x,s.z).y}
function encarar(a){s.ang=atan2(a.x-s.x,a.z-s.z)}
function contexto(){
 if(plano==='escavar')return {obj:'paz',nome:'Parar de cavar · J escava'};
 if(plano&&catalogo[plano]?.bloco)return {obj:'obra',nome:'Colocar '+nomes[plano]};
 if(plano)return {obj:'obra',nome:(plano==='remover'?'':'Colocar ')+plantas[plano][0]};
 if(livreCampo()&&!s.barco&&!molhado()){
  // Numa base compacta, dar prioridade à peça sob a mira antes da mais próxima.
  const acessivel=a=>a.obj==='canteiro'?serrano()&&dist(s,a)<=1.95&&abs(a.y-s.y)<1.25:
   a.construcao&&['estacao','abrir','pouso'].includes(a.obj)&&(!serrano()||abs(a.y-s.y)<2.22);
  const alvo=serrano()&&naFrente();
  const q=alvo&&acessivel(alvo)?alvo:vizinho(acessivel,2.36);
  if(serrano()&&!s.dentro&&q!==alvo){
   const animal=manejo();
   if(animal&&(!q||animal.servir||dist(s,animal.b)<dist(s,q)))return animal
  }
  if(q?.obj==='canteiro'){
   const p=s.horta[chaveObra(q)];
   if(p)return {...q,nome:(p.fracao>=1?'Colher ':s.item==='agua'?'Regar ':'')+nomes[p.k]+' · '+floor(p.fracao*100)+'%'}
  }else if(q)return q;
  if(s.dentro)return;
  const achado=coletaPerto();if(achado)return achado
 }
 if(s.barco){
  const a=vizinho(q=>!q.agua&&(!serrano()||q.y<=saltoLivre)&&!q.grota?.aberta&&!ocupado(q.x,q.z),2.28);
  if(a)return {obj:'descer',nome:'Desembarcar',a};
  return {obj:'nadar',nome:'Mergulhar'}
 }
 if(molhado())return {obj:'veleiro',nome:'Abrir veleiro',a:s};
 if(continental()&&!s.sub&&!s.dentro){
  const b=maisPerto(fauna.filter(q=>(!serrano()||!q.vinculo&&pertoDoAnimal(q))&&bestiario[q.tipo][3]&&!(s.coletas[q.k]>s.tempo)),2.1);
  if(b)return {obj:'coleta',nome:'Coletar '+nomes[bestiario[b.tipo][3]].toLowerCase(),b}
 }
 const a=vizinho(q=>interacoes.includes(q.obj),2.36);
 if(a&&!(a.obj==='altar'&&chefao)&&(!serrano()||abs(a.y-s.y)<=2.22))return a;
 if(!s.sub){
  const agua=vizinho(q=>q.agua&&(!serrano()||s.y<=saltoLivre),2.2);if(agua)return {obj:'veleiro',nome:'Abrir veleiro',a:agua}
 }
}
function legenda(a){
 return a.nome||a.local?.nome||({mesa:'Bancada',abrigo:'Descansar no chalé'})[a.obj]
}
function agir(a=contexto()){
 if(!a||serrano()&&a.y!=null&&abs(a.y-s.y)>2.22||mov.borda||mov.ritual||gestos.carga||forja>0||ataque||$('painel').open)return;
 const i=localAtual(),l=a.local;
 if(plano==='escavar'){plano='';return}
 if(plano)return colocar(naFrente());
 if(livreCampo()&&trabalhoDeCampo(a))return;
 if(l)encarar(a);
 switch(a.obj){
  case 'manejo':return acaoAnimal(a);
  case 'coleta':{
   const b=a.b,k=bestiario[b.tipo][3];
   if(!k||s.coletas[b.k]>s.tempo||dist(b,s)>2.21||serrano()&&(filhote(b)||!fauna.includes(b)||!pertoDoAnimal(b)))return;
   encarar(b);s.coletas[b.k]=s.tempo+96;receber(k,1);gesto('receber',.73,b);somCurto('encaixe');aviso('+1 '+nomes[k]);salvar();return
  }
  case 'estacao':return atelier(a);
  case 'recanto':return investigar(a);
  case 'npc':return conversa(l);
  case 'memoria':{
   const texto=['Uma correia de motor cheira a cacau. O farol ainda pisca no ritmo do carro.','No verso de uma folha, o desenho de três amigos de mãos dadas.','Alguém queimou uma fornada inteira de biscoitos ensaiando o toque do trio.','Uma chinela flutua na fonte. A fumaça desenha o rosto de Reeis.','Os dois ponteiros pararam no último minuto da festa.'][i];
   const novo=!s.achados['ilha'+i];
   if(novo){s.achados['ilha'+i]=true;ganha({cristal:2,moeda:15});salvar()}
   return painel(l.nome,'<p>'+texto+'</p><em>'+(novo?'2 cristais  ·  15 moedas':'Local descoberto')+'</em>')
  }
  case 'carro':return painel('Carro a gás','<p>“Gasolina? Não! Gás!” O motor de Seu Edilson ainda está ligado ao farol. No porta-luvas há uma garrafa de água com gás.</p>',s.achados.carro?[]:[['Pegar a garrafa  ·  +1 bolo',()=>{s.achados.carro=true;gesto('beber',1.26);somCurto('abrir');s.bolsa.bolo++;s.pm=100;fechar()}]]);
  case 'tenda':return feira();
  case 'bancada':case 'mesa':return oficina(a);
  case 'guilda':return guilda();
  case 'placa':return mapa();
  case 'abrigo':case 'braseiro':
   gesto('sono',1.44);balao(s,'ZZZ…','#b1e7ff',2.38);s.tempo+=((30-hora())%24||24)*15;s.pv=maxPV();s.pm=100;aviso('Amanheceu  ·  Dia '+dia());break;
  case 'nadar':s.barco=false;break;
  case 'veleiro':case 'descer':
   s.barco=a.obj==='veleiro';s.x=a.a.x;s.z=a.a.z;s.y=altura();alvoToque=null;
   aviso(s.barco?(direto()?'Navegue com WASD · clique esquerdo para pescar':'Navegue com WASD  ·  J pesca perto dos peixes'):ilhas[localAtual()]);break;
  case 'arco':case 'farol':
   if(i===4&&faiscas()<3)return painel('Faltam faíscas','<p>Vença Marcos, o Gigante e Dedé para abrir a porta do farol.</p>',[['Ver mapa',mapa]]);
   return painel(legenda(a),i===4?'<p>As três faíscas se encaixam no motor. Acenda as runas de Da Roça, Menezes e Nikolas nas galerias. Troque de herói pelo retrato.</p>':'<p>O caminho central leva ao guardião. Galerias laterais escondem minério, cristais e baús.</p>',[['Entrar',()=>viajar(i,true)],['Preparar a turma',turma]]);
  case 'saida':return viajar(i,false,true);
  case 'bau':
   if(cel(a.x,a.z).obj!=='bau')return;
   gesto('bau',1.24,a);gestos.bau={x:a.x,z:a.z,y:a.y,t:0};somCurto('madeira');ganha({bolo:2,moeda:10,ferro:1});editar(a.x,a.z,'');aviso('Baú  ·  2 bolos, 10 moedas e ferro');break;
  case 'runa':
   if(s.expedicao){s.expedicao.acesa=true;particulas(a,0x53ece2);somCurto('cristal');salvar();return aviso('Selo aberto · procure o altar')}
   if(l.id!==s.hero)return painel(l.nome,'<p>Esta runa responde a '+herois[l.id]+'.</p>',[['Trocar de herói',turma]]);
   s.runas[l.id]=true;particulas(a,0x4beedd);aviso('Runa acesa  ·  '+Object.keys(s.runas).length+'/3');break;
  case 'altar':
   if(s.expedicao)return tesouroGruta();
   if(chefao)return;
   if(i===4&&Object.keys(s.runas).length<3)return aviso('Acenda as três runas do farol');
   if(s.selos.includes(i)){
    if(i===4&&!s.fim)return painel('A alavanca','O motor espera sua decisão.',escolhas());
    return viajar(i,false,true)
   }
   return painel(chefes[i],'<p>'+['Cuidado com as pinças do besouro. Saia da área marcada antes da mordida.','Desvie das colunas de tinta de Marcos.','O Gigante pisa no compasso da caldeira. Saia do círculo de fogo.','Dedé espalha nuvens de fumaça. O chão fica perigoso por alguns segundos.','Reeis segura a hélice com um braço só. Desvie das arrancadas.'][i]+'</p><em>Segure J para atacar. Use K para magia e H para comer.</em>',[['Enfrentar',()=>{fechar();inimigo(47,0,99,true)}]])
 }
 salvar()
}
function inimigo(x,z,id,boss){
 const hp=boss?(duelo[localAtual()]?.[2]||190):40+s.sub*8;
 const a={x,z,id,boss,hp,max:hp,rec:.86,ang:-1.9,hit:0,passo:0,preparo:0,impacto:0,recuo:null};
 bichos.push(a);if(boss)chefao=a
}
// O deslocamento do recuo é integrado pela curva, independente da taxa de quadros.
function desequilibrar(b,forca,duracao){
 const ang=dist(b,s)>.01?atan2(b.x-s.x,b.z-s.z):s.ang;
 b.recuo={ang,forca:forca*(b.boss?.28:1),duracao,t:0};
 b.hit=.17
}
function ferir(a,n,golpeAtual=null,primeiro=true){
 if(a.hp<=0)return;
 if(serrano())registrarNoDiario('lutas',a.boss?chefes[localAtual()]:a.noturno?'Sombra do cacau':'Sentinela da mina');
 const forte=golpeAtual?golpeAtual.tipo===2||golpeAtual.contra:n>=45;
 const h=a.boss?1.18:a.noturno?1.04:.65;
 a.hp-=n;
 if(primeiro){
  const abalo=gestos.abalo;
  impacto(a,'golpe',forte?'TUM!':'POW!',h);
  gestos.abalo=max(abalo,forte?.14:0)
 }else salpico(a,'golpe',6,h);
 if(forte)salpico(a,'poeira',5,.06);
 desequilibrar(a,forte?.43+.28*(golpeAtual?.carga||0):.19,forte?.29:.14);
 // Uma pancada pesada interrompe a preparação das criaturas pequenas.
 if(forte&&!a.boss){
  a.preparo=0;
  riscos=riscos.filter(r=>r.origem!==a||r.t<=0)
 }
 if(a.hp>0)return;
 s.stats.vitorias++;
 if(serrano())espalhar(a,a.boss?{moeda:[40,1],fragmento:[1,1]}:a.noturno?{osso:[1,1],flecha:[2,.47],moeda:[3,1]}:{moeda:[3,1]});
 else ganha({moeda:a.boss?40:3});
 if(!a.boss)return;
 const i=localAtual();chefao=null;riscos=[];s.selos.push(i);if(serrano())espalhar(a,{cristal:[2,1],bolo:[3,1]});else ganha({cristal:2,bolo:3});salvar();
 painel(chefes[i],'<p>“'+(duelo[i]?.[4]||'O besouro abandona o veio de cobre.')+'”</p><em>'+(i>0&&i<4?'Faíscas  ·  '+faiscas()+'/3':'Guardião vencido')+'  ·  2 cristais e 3 bolos</em>',i===4?escolhas():[['Voltar à superfície',()=>viajar(i,false,true)],['Explorar a mina',fechar]])
}
function animar(item){arma=item;golpe=.33;recarga=.36}
// Não gastar a mira automática com uma criatura atrás de um tronco ou da parede.
function alvoArco(){
 return maisPerto(bichos.filter(b=>{
  if(b.hp<=0||dist(s,b)>10)return false;
  const n=Math.ceil(dist(s,b)*5);
  for(let i=1;i<n;i++)if(ocupado(mix(s.x,b.x,i/n),mix(s.z,b.z,i/n)))return false;
  return true
 }),10)
}
function disparar(a){
 const c=cos(giroArqueiro),d=sin(giroArqueiro),[x,y,z]=apoioArco;
 const lateral=x*c-z*d,avanco=x*d+z*c+comprimentoSeta-puxadaMax;
 const alvo=a.alvo,alcance=alvo?max(1,dist(s,alvo)):12;
 const alturaAlvo=alvo?cel(alvo.x,alvo.z).y+(alvo.boss?1.46:alvo.noturno?1.04:.71):s.y+1.22;
 const inicio=s.y+1.205-.022+y+.084,ang=a.ang;
 // O arco libera a flecha na altura da mão. Testar também o espaço até a ponta,
 // inclusive quando o personagem está colado à parede.
 const p={x:s.x,z:s.z,y:inicio,ang,alcance,inicio,alturaAlvo,passou:0,dano:gasto('arco')?8:26};
 somCurto('corda');
 if(avancarFlecha(p,avanco,lateral)){
  p.ang=ang-atan2(lateral,max(.8,alcance-avanco));
  mov.tiros.push(p)
 }
}
function avancarFlecha(p,passada,lado=0){
 const n=Math.ceil(hypot(passada,lado)/.092);
 const dx=(passada*sin(p.ang)+lado*cos(p.ang))/n,dz=(passada*cos(p.ang)-lado*sin(p.ang))/n;
 for(let j=0;j<n;j++){
  p.x+=dx;p.z+=dz;p.passou+=passada/n;
  const f=limita((p.passou-1)/max(1,p.alcance-1),0,1);
  p.y=mix(p.inicio,p.alturaAlvo,f)+.14*sin(f*PI);
  const a=cel(p.x,p.z);
  if(ocupado(p.x,p.z)||a.y>p.y){
   const tipo=a.obj==='arvore'||a.obj==='abrigo'?'madeira':'pedra';
   somCurto(tipo);salpico({...p,baseForja:p.y},tipo,5,0);return false
  }
  for(const b of bichos)if(b.hp>0&&dist(p,b)<(b.boss?1.04:.62)){
   ferir(b,p.dano);return false
  }
  if(serrano()&&!s.dentro&&!s.sub){
   const b=fauna.find(b=>dist(p,b)<.55&&abs(p.y-cel(b.x,b.z).y-.7)<.83);
   if(b){atingirAnimal(b,{dano:p.dano,tipo:0,item:'arco'});return false}
  }
  if(p.passou>=12)return false
 }
 return true
}
// Um ataque é resolvido só ao cruzar o instante de contato, mesmo com quadros lentos.
function avancarGolpe(dt){
 if(!ataque)return;
 const a=ataque;
 a.f+=dt/a.duracao;
 if(!a.voou&&a.f>=(a.item==='arco'?.16:.31)&&!a.recurso){a.voou=true;somCurto(a.item==='arco'?'tensao':'vento')}
 if(!a.aplicado&&a.f>=.48){
  a.aplicado=true;
  if(a.item==='arco'){
   disparar(a);desgastar('arco')
  }else if(a.recurso){
   if(sobrevivencia())contatoCampo(a);
   else{
   const bloco=cel(a.recurso.x,a.recurso.z);
   if(bloco===a.recurso&&dist(s,bloco)<2.65){extrair(bloco);desgastar(a.item)}}
  }else{
   let acertos=0;
   if(!s.dentro)for(const b of bichos){
    if(a.preciso&&(b!==a.marcado||!passagemDaMao(b,cel(b.x,b.z).y+.9)))continue;
    if(b.hp<=0||serrano()&&abs(cel(b.x,b.z).y-s.y)>1.68)continue;
    const d=dist(s,b),frente=((b.x-s.x)*sin(a.ang)+(b.z-s.z)*cos(a.ang))/max(.001,d);
    if(d<[2.87,3.48,3.08][a.tipo]&&(frente>[.12,.74,.48][a.tipo]||d<.9)){
     const danoBase=(sobrevivencia()?(a.dano??4):gasto('espada')?9:20+7*s.espada)*[1,1.18,1.84][a.tipo];
     ferir(b,round(danoBase*(1+(a.carga||0)*.92)*(a.contra?1.7:1)),a,acertos===0);
     acertos++
    }
   }
   if(!acertos&&serrano()&&!s.sub&&!s.dentro){
    const b=a.preciso?a.marcado&&fauna.includes(a.marcado)&&dist(s,a.marcado)<2.76&&passagemDaMao(a.marcado,cel(a.marcado.x,a.marcado.z).y+.64)&&a.marcado:animalNaMira(a.ang);
    if(b&&atingirAnimal(b,a))acertos++
   }else if(!acertos&&continental()&&!s.sub&&!s.dentro&&classe(s.item)==='espada'){
    const b=maisPerto(fauna.filter(b=>(b.x-s.x)*sin(a.ang)+(b.z-s.z)*cos(a.ang)>0),2.47);
    if(b){
     s.cacas[b.k]=s.tempo+360;fauna=fauna.filter(q=>q!==b);acertos++;
     for(const [k,[n,chance]] of Object.entries(bestiario[b.tipo][4])){
      if(k==='la'&&s.coletas[b.k]>s.tempo||ruido(floor(s.tempo),k.length,s.seed)>chance)continue;
      soltarNoChao(b,k,n)
     }
     impacto({...b,y:cel(b.x,b.z).y},'golpe','POF!',.48);salvar()
    }
   }
   if(acertos)desgastar(a.item);else balao(s,'SWOOSH!','#d1f6ff',2.28)
  }
 }
 if(a.f>=1)ataque=null
}
// Na vista elevada vale a proximidade. Na perspectiva escolher o
// peixe visível mais alinhado com a mira, sem lançar através da margem.
function pescarNaVista(){
 let escolha=null,melhor=Infinity;
 for(const p of peixes){
  const d=dist(p,s);
  if(d>3.35||s.pescados[p.id]>s.tempo||direto()&&!aguaDoPeixe(round(p.x),round(p.z)))continue;
  let nota=d;
  if(emPrimeira()){
   const ponto=new T.Vector3(p.x,-.24,p.z).project(cam);
   if(abs(ponto.x)>.96||abs(ponto.y)>.96||abs(ponto.z)>1||!passagemDaMao(p,-.24))continue;
   nota=hypot(ponto.x*cam.aspect,ponto.y)+.036*d
  }
  if(nota<melhor){escolha=p;melhor=nota}
 }
 return escolha
}
function recolherPeixe(p){
 if(s.pescados[p.id]>s.tempo)return false;
 s.pescados[p.id]=s.tempo+55;
 const antes=s.bolsa.peixe;
 receber('peixe',1);
 if(s.bolsa.peixe>antes)aviso('Pescou!  ·  '+s.bolsa.peixe+' na mochila');
 return true
}
function atacar(alvo,preciso=false,marcado=null){
 if(mov.borda||forja>0||esquiva>0||gestos.carga||ataque||recarga>0)return;
 if(gestos.guarda&&!gestos.rebater)return;
 gestos.olhar=0;gestos.guarda=0;
 if(molhado()){
  if(direto()&&!s.barco&&!tocaAgua()||gestos.acao?.tipo==='pescar')return;
  const peixe=pescarNaVista();
  animar('vara');gesto('pescar',.91,peixe?{...peixe}:null);somCurto('vento');
  if(peixe){
   encarar(peixe);
   if(!direto())recolherPeixe(peixe)
  }
  else aviso('Aproxime-se de um peixe');
  return
 }
 if(!alvo&&s.item==='arco'&&(!preciso||s.slots[s.slot]?.hp)&&!gestos.rebater){
  const alvoVivo=preciso?marcado:alvoArco();
  if(alvoVivo)encarar(alvoVivo);
  recarga=.59;ataque={item:'arco',tipo:1,ang:s.ang,duracao:recarga,f:0,alvo:alvoVivo};return
 }
 const inim=preciso||s.dentro?null:maisPerto(bichos.filter(b=>b.hp>0),2.85);
 if(!preciso&&!alvo&&!inim&&serrano()&&livreCampo()&&!plano&&!animalNaMira(s.ang)&&trabalhoRural())return;
 const a=preciso?alvo:inim||!alvo&&serrano()&&!s.sub&&!s.dentro&&!plano&&animalNaMira(s.ang)?null:alvo||(livreCampo()?alvoNatural():vizinho(q=>recursos.includes(q.obj),2.36));
 if(sobrevivencia()&&a)return golpeCampo(a);
 if(inim||a)encarar(inim||a);
 sequencia=!a&&s.tempo-ultimoCorte<1.26?(sequencia+1)%3:0;
 ultimoCorte=a?-3:s.tempo;
 const tipo=a?2:sequencia;
 const contra=gestos.rebater>0&&!a;
 const dura=a?(continental()?({arvore:.49,pedra:.53,ferro:.69,cristal:.6})[a.obj]||.52:.52):contra?.37:[.5,.47,.68][tipo];
 recarga=dura;
 if(sobrevivencia()){
  const t=ferramentaAtual(),esp=t?.uso==='espada';
  if(esp)sacada();
  gestos.rebater=0;
  recarga=dura*(serrano()?t?.intervalo||1:t?.nivel>=4?1.1:1);
  ataque={tipo,contra,preciso,marcado,ang:s.ang,duracao:recarga,f:0,item:t||preciso&&s.item!=='arco'?s.item:'',mao:!t,dano:t?.dano||4,variacao:sequencia%2};return
 }
 if(!a){sacada();gestos.rebater=0}else gestos.minerar++;
 ataque={tipo,contra,diagonal:contra||a?.obj==='arvore',variacao:gestos.minerar%2,ang:s.ang,duracao:recarga,f:0,recurso:a,item:a?a.obj==='arvore'?'machado':'picareta':'espada'}
}
function extrair(a){
 const arv=a.obj==='arvore',tipo=arv?'madeira':a.obj==='ferro'?'metal':a.obj;
 a.abalado=s.tempo;
 a.total=arv||a.obj==='ferro'?3:2;
 a.hp=(a.hp??a.total)-(gasto(arv?'machado':'picareta')?.5:1+s.picareta);
 impacto(a,tipo,a.hp<=0?'CRACK!':tipo==='metal'?'CLANG!':'',arv?1.07:.58);
 if(!arv){
  salpico(a,'poeira',6,.61);
  if(a.hp<=0&&++gestos.poeira%5===0)gestos.espirrar=.52
 }
 if(a.hp>0)return;
 const itens=arv?{madeira:3,cacau:1}:{[a.obj]:a.obj==='cristal'?1:2};
 if(continental()){
  if(arv)itens.fibra=2;
  if(a.obj==='pedra')itens.cobre=1;
  if(a.veio)itens[a.veio]=(itens[a.veio]||0)+1
 }
 if(continental()){
  for(const k in itens)soltarNoChao(a,k,itens[k])
 }else{ganha(itens);aviso('+ '+custos(itens))}
 editar(a.x,a.z,'');salvar()
}
function feitico(){
 if(gestos.guarda||gestos.carga||magia>0||forja>0||s.pm<24||ataque||esquiva>0)return;
 s.pm-=24;magia=2.3;animar(sobrevivencia()?s.item:'espada');
 const tom=[0xffdb70,0x48efcf,0xb9fd69][s.hero],alvo=maisPerto(bichos.filter(b=>b.hp>0),6);
 if(alvo)encarar(alvo);
 if(s.hero===2)s.pv=min(maxPV(),s.pv+25);
 if(s.hero===1)imune=1.2;
 for(let j=0;j<36;j++){
  const a=j*PI/18;partes.push({x:s.x,y:s.y+.58,z:s.z,vx:sin(a)*8,vz:cos(a)*8,vy:1,t:.67,tom})
 }
 let acertos=0;
 for(const b of bichos)if(b.hp>0&&dist(b,s)<6){
  ferir(b,[58,71,41][s.hero]+s.espada*5,null,acertos===0);
  acertos++
 }
}
function dano(n,origem=null){
 if(imune>0||esquiva>0||$('painel').open)return;
 n=defender(n);
 if(!n){
  imune=.45;
  if(origem&&dist(s,origem)<3.2){
   encarar(origem);desequilibrar(origem,.46,.45);
   origem.impacto=0;
   salpico(origem,'metal',5,origem.boss?1.25:.79)
  }
  return
 }
 gestos.ferido=n>=17?.6:.28;gestos.carga=0;
 if(!gestos.guarda){gestos.abalo=n>=17?.145:.07;somCurto('golpe')}
 imune=.9;s.pv-=absorverImpacto(max(2,n-3*protecao()));
 if(!gestos.guarda)salpico(s,'brasa',10,.86);
 if(s.pv<=0){s.pv=maxPV();s.pm=100;if(resgatar())return;viajar(localAtual());aviso('Resgatado pela guilda  ·  Mochila intacta')}
}
function deslocarInimigo(b,ang,passada){
 const x=b.x+sin(ang)*passada,z=b.z+cos(ang)*passada;
 const antesX=b.x,antesZ=b.z;
 if(!ocupado(x,b.z)&&!cel(x,b.z).agua&&(!serrano()||abs(cel(x,b.z).y-cel(b.x,b.z).y)<.81))b.x=x;
 if(!ocupado(b.x,z)&&!cel(b.x,z).agua&&(!serrano()||abs(cel(b.x,z).y-cel(b.x,b.z).y)<.81))b.z=z;
 b.passo+=hypot(b.x-antesX,b.z-antesZ)*5
}
function combater(dt){
 const i=localAtual();
 for(const b of bichos){
  if(b.hp<=0)continue;
  b.hit-=dt;b.rec-=dt;b.preparo=0;b.impacto=max(0,b.impacto-dt*4);
  if(b.recuo){
   const q=b.recuo,antes=q.t;
   q.t=min(1,q.t+dt/q.duracao);
   const impulso=q.forca*((1-antes)**3-(1-q.t)**3);
   deslocarInimigo(b,q.ang,impulso);
   b.ang=q.ang+PI+.32*sin(q.t*PI*2)*(1-q.t);
   if(q.t===1)b.recuo=null;
   continue
  }
  const d=dist(b,s);
  if(d>7&&!b.boss)continue;
  const avisoGolpe=riscos.find(r=>r.origem===b&&r.central&&r.t>0);
  if(avisoGolpe)continue;
  // Manter as silhuetas legíveis e permitir uma pausa de recuperação.
  const espaco=b.boss?1.93:1.25;
  if(b.boss&&d<espaco)deslocarInimigo(b,d>.01?atan2(b.x-s.x,b.z-s.z):PI,(espaco-d)*min(1,dt*11));
  if(b.impacto>0)continue;
  b.ang=atan2(s.x-b.x,s.z-b.z);
  if(b.rec<=0&&d<(b.boss?5:1.55)&&(!serrano()||abs(s.y-cel(b.x,b.z).y)<1.8)){
   b.rec=b.boss?2.5:2;
   const r=b.boss?[1.95,1.18,2.76,1.85,2.1][i]:1.36;
   const lados=b.boss&&i===1?1:0;
   for(let j=-lados;j<=lados;j++)
    riscos.push({x:s.x,z:s.z+2.3*j,r,t:b.boss?1:.68,dano:b.boss?18+i*3:10+i,dura:b.boss&&i===3?2:.1,origem:b,central:j===0})
  }else if(d>espaco)deslocarInimigo(b,b.ang,min(d-espaco,dt*(b.boss?1.72:1.31)))
 }
 for(const r of riscos){
  const b=r.origem,antes=r.t;
  if(b.hp<=0)continue;
  r.t-=dt;
  // O alvo fica fixo no chão. Só o círculo central conduz o corpo do atacante.
  if(r.central&&antes>0){
   const duracao=b.boss?1:.68;
   const f=1-max(0,r.t)/duracao,ant=1-antes/duracao;
   const arrancada=b.boss&&i===4;
   const inicio=arrancada?.68:.76;
   b.preparo=rampa(0,inicio,f)*(1-rampa(inicio,1,f));
   if(!b.recuo||arrancada&&f>=inicio){
    b.ang=atan2(r.x-b.x,r.z-b.z);
    const volta=.2*(rampa(0,.56,f)-rampa(0,.56,ant));
    const impulso=(arrancada?5:.54)*(rampa(inicio,1,f)-rampa(inicio,1,ant));
    const passoLivre=max(0,dist(b,r)-(b.boss?1.65:.86));
    deslocarInimigo(b,b.ang,min(passoLivre,impulso)-volta)
   }
   if(r.t<=0){
    b.impacto=1;
    salpico(r,b.boss&&i===2?'brasa':'poeira',b.boss?10:4,.08);
    if(dist(s,r)>=r.r)somCurto(b.boss?'pedra':'vento')
   }
  }
  if(r.t<=0&&dist(s,r)<r.r&&(!serrano()||abs(s.y-cel(b.x,b.z).y)<1.8))dano(r.dano,antes>0?b:null)
 }
 riscos=riscos.filter(r=>r.origem.hp>0&&r.t>-r.dura);bichos=bichos.filter(b=>b.hp>0)
}

// O cardume pertence à superfície mesmo quando o explorador passa por
// uma galeria sob o rio. Uma obra que ocupa a coluna impede a passagem.
function aguaDoPeixe(x,z){
 const a=terreno(x,z);
 return a.agua&&!a.camadas&&!a.construcao
}
// Cruzar as divisas na ordem da passagem. Uma diagonal entre duas
// margens secas não permite que o peixe atravesse o canto da terra.
function linhaDagua(x,z,u,v){
 let i=round(x),j=round(z);
 const m=round(u),n=round(v),dx=Math.sign(u-x),dz=Math.sign(v-z);
 if(!aguaDoPeixe(i,j))return false;
 while(i!==m||j!==n){
  const tx=i===m?Infinity:(i+.5*dx-x)/(u-x);
  const tz=j===n?Infinity:(j+.5*dz-z)/(v-z);
  if(abs(tx-tz)<1e-7&&(!aguaDoPeixe(i+dx,j)||!aguaDoPeixe(i,j+dz)))return false;
  if(tx<=tz)i+=dx;
  if(tz<=tx)j+=dz;
  if(!aguaDoPeixe(i,j))return false
 }
 return true
}
function moverPeixe(p,dt){
 const d=dist(s,p);
 if(!dt||s.dentro||d>min(alcance,s.ajustes.raio)+2||s.pescados[p.id]>s.tempo||
    gestos.acao?.tipo==='pescar'&&gestos.acao.alvo?.id===p.id)return;
 // Fora da zona próxima, acumular tempo e orientar o grupo a 10 Hz.
 if(d>9){
  p.espera=(p.espera||0)+dt;
  if(p.espera<.1)return;
  dt=min(.13,p.espera)
 }
 p.espera=0;
 if(!aguaDoPeixe(round(p.x),round(p.z)))return;
 // O susto do salto chega à medida que a onda se espalha. A passagem
 // rápida usa a esteira do nadador. Bancos de terra separam os estímulos.
 const corre=(s.barco||tocaAgua())&&gestos.esteira>.44;
 let susto=corre&&d<2.65&&linhaDagua(s.x,s.z,p.x,p.z)?rampa(2.65,.82,d):0;
 let fonte=s;
 if(d<7)for(const o of gestos.ondas){
  const idade=s.tempo-o.t;
  if(!o.queda||idade>.62)continue;
  const r=dist(p,o),onda=rampa(3.4,.6,r)*rampa(.62,.3,idade);
  if(onda>susto&&idade>=r*.084&&linhaDagua(o.x,o.z,p.x,p.z)){susto=onda;fonte=o}
 }
 const alerta=p.susto||0;
 p.susto=mix(alerta,susto,1-Math.exp(-dt*(susto?11:2.6)));
 if(alerta<.45&&p.susto>=.45&&s.tempo>=(gestos.proximoPeixe||0)){
  // Uma batida junto à superfície por vez. Não deslocar o anel da boia.
  gestos.proximoPeixe=s.tempo+.56;
  const n=partes.length;
  salpico(p,'agua',3,.012);
  for(let i=n;i<partes.length;i++){
   const gota=partes[i];gota.vy*=.66;gota.t=gota.vy/3;gota.gota=true
  }
  somCurto('bracada',.44)
 }
 const grupo=cardumes.get(p.banco);
 const a=p.fase+s.tempo*.84,fuga=p.susto*2.12/max(.16,dist(fonte,p));
 let dx=p.baseX+1.16*cos(a)-p.x+(p.x-fonte.x)*fuga;
 let dz=p.baseZ+1.16*sin(a)-p.z+(p.z-fonte.z)*fuga;
 // O giro dos vizinhos adianta a curva, com afastamento se duas
 // cabeças se aproximam. No máximo dois vizinhos, só em água ligada.
 if(grupo)for(const q of grupo){
  if(q===p||s.pescados[q.id]>s.tempo)continue;
  const r=dist(p,q);
  if(r>3.6||!linhaDagua(p.x,p.z,q.x,q.z))continue;
  const k=.22*rampa(1.1,2.7,r)*(1-p.susto)-2.5*rampa(.86,.33,r)/max(.08,r);
  dx+=k*(q.x-p.x)+.28*sin(q.ang);
  dz+=k*(q.z-p.z)+.28*cos(q.ang)
 }
 const rapidez=min(1.13+p.susto*2.08,hypot(dx,dz)*3);
 // Olhar adiante para contornar a margem, em vez de bater no mesmo
 // ponto até a órbita retornar. O deslocamento segue o eixo do corpo.
 let rumo=atan2(dx,dz);
 const livre=ang=>linhaDagua(p.x,p.z,p.x+.38*sin(ang),p.z+.38*cos(ang));
 if(!livre(rumo)){
  const lado=sin(rumo-p.ang)>0?-1:1;
  for(const giro of [.83,-.83,1.62,-1.62,PI]){
   if(livre(rumo+lado*giro)){rumo+=lado*giro;break}
  }
 }
 const anterior=p.ang;
 p.ang=curvaAng(anterior,rumo,1-Math.exp(-dt*(8+5*p.susto)));
 p.curva=mix(p.curva||0,limita((p.ang-anterior)/dt*.13,-1,1),1-Math.exp(-dt*13));
 const passo=dt*rapidez*max(0,cos(rumo-p.ang));
 const x=p.x+sin(p.ang)*passo,z=p.z+cos(p.ang)*passo;
 if(linhaDagua(p.x,p.z,x,z)){p.x=x;p.z=z}
 p.batida=((p.batida||0)+dt*(6+rapidez*3+9*p.susto))%(2*PI)
}
function atualizar(dt){
 passoDaMesa(dt,0);
 const partida={x:s.x,z:s.z};
 s.tempo+=dt;recarga-=dt;magia-=dt;imune-=dt;golpe-=dt;forja-=dt;
 s.pm=min(100,s.pm+dt*(s.runa?10:5));
 if(continental()){
  s.fome=max(0,s.fome-dt*(.045+vel*.073));
  if(s.fome>68&&s.pv<maxPV()&&imune<=0){s.pv=min(maxPV(),s.pv+dt*.74);s.fome-=dt*.45}
  if(s.fome<=0&&s.pv>12)s.pv=max(12,s.pv-dt*.28)
 }
 locomover(dt);atualizarDescoberta();if($('painel').open)return;
 objetosSoltos(dt);
 if(serrano()){observar();atualizarTempo(dt)}
 if(s.expedicao&&cel(s.x,s.z).fluxo===1&&imune<=0&&!mov.ar)dano(5);
 if(mov.ritual){
  const p=mov.ritual;
  if((p.resta-=dt)<=0){mov.ritual=null;return entrarGruta(p)}
 }
 if(molhado()){plano=''}else if(!s.sub&&(!continental()||dist(s,centro(localAtual()))<10)&&!s.portos.includes(localAtual())){
  s.portos.push(localAtual());aviso(ilhas[localAtual()],'area');salvar()
 }

 gestos.agachar=mix(gestos.agachar||0,agachado()&&!mov.ar&&!mov.acao?1:0,min(1,dt*15));atualizarGestos(dt,dist(s,partida));avancarGolpe(dt);
 if(acaoPad?.bloco)minerarPad();
 else if(pressionado&&direto())baterNaMira();
 else if(pressionado||tecla.j)atacar();
 moverGato(dt);
 if(s.sub)combater(dt);
 else{
  if(continental()){
   renovarRegiao();passosDaFauna(dt);
   if([10,11,22].includes(cel(s.x,s.z).bioma)&&(mov.onda||0)<s.tempo){somCurto('onda');mov.onda=s.tempo+5.2}
  }
  if(!s.dentro)vigilia(dt);
  for(const p of peixes){
   if(direto()){moverPeixe(p,dt);continue}
   const a=(p.fase??p.id)+s.tempo*.84;p.ang=-a;
   const x=p.baseX+1.16*cos(a),z=p.baseZ+1.16*sin(a);
   if(cel(x,z).agua){p.x=x;p.z=z}
  }
  for(const k in s.mudas)if(s.mudas[k]<=s.tempo){
   const [u,w]=k.slice(2).split(',').map(Number);
   if(dist(s,{x:u,z:w})<1)continue;
   editar(u,w,'arvore');delete s.mudas[k]
  }
 }
 for(const p of partes){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=(p.tipo==='vapor'?.16:6)*dt;p.t-=dt}
 partes=partes.filter(p=>p.t>0);
 if(s.tempo-ultimaGravacao>4){salvar();ultimaGravacao=s.tempo}
}
function particulas(a,tom){
 for(let j=0;j<13;j++)partes.push({x:a.x,y:cel(a.x,a.z).y+.7,z:a.z,vx:2*sin(j*5),vy:1+j%3,vz:2*cos(j*5),tom,t:.49})
}

// O relógio do deslocamento é separado do relógio do golpe. Distâncias em blocos.
const manobras={rolar:{tempo:.36,alcance:2.62,espera:.72},dash:{tempo:.205,alcance:3.85,espera:1.32}};
let mov;
function iniciarMovimento(){
 mov={vx:0,vz:0,acao:null,dash:0,rolar:0,fila:null,ar:false,vy:0,pico:0,
  apoio:0,declive:0,freio:0,curva:0,pressao:0,rastro:[],poeira:0,voando:0,tiros:[]};
 Object.assign(gestos,{capa:Array.from({length:7},(_,i)=>({a:.29+i*.035,v:0,l:0,w:0})),
  curva:0,apoio:0,ar:0,subida:0,impulso:0,acel:0,troca:0})
}
function intencao(){
 const dir=(a,b)=>tecla[a]||tecla[b]?1:0;
 const x=joy.x+dir('d','arrowright')-dir('a','arrowleft'),z=joy.y+dir('s','arrowdown')-dir('w','arrowup');
 if(x||z){
  const correr=(direto()?tecla.control:tecla.shift)||correndoNoPad();
  return {ang:atan2(x+z,z-x)+(vista.azimute-PI/4),ritmo:agachado()?.31:correr?1:.67}
 }
 if(alvoToque&&dist(s,alvoToque)>.15)return {ang:atan2(alvoToque.x-s.x,alvoToque.z-s.z),ritmo:.67};
 return {ang:emPrimeira()?frenteDaVista():s.ang,ritmo:0}
}
function pedir(tipo,guardar=true,ang=intencao().ang){
 if(forja>0||$('painel').open)return;
 const adiar=()=>{if(guardar)mov.fila={tipo,ang,ate:s.tempo+.18}};
 if(mov.acao||mov.borda)return adiar();
 if(tipo==='golpe'){
  if(ataque||recarga>0)return adiar();
  mov.fila=null;atacar();return
 }
 if(molhado())return;
 if(mov.ar||mov[tipo]>0)return adiar();
 if(tipo==='pular'){
  if(serrano()&&!s.sub){
   if(ataque&&ataque.f<.6)return adiar();
   if(tentarBorda(ang))return;
   mov.base=altura()
  }
  if(serrano())gestos.arranque=.127;
  mov.ar=true;mov.vy=serrano()?7.14:6.95;mov.pico=s.y;mov.fila=null;
  salpico(s,'poeira',3,.06);somCurto('vento');return
 }
 // Pode desistir na preparação ou após o contato. Nunca repetir o dano.
 if(ataque&&ataque.f>.32&&ataque.f<.55)return adiar();
 const cfg=manobras[tipo],dash=tipo==='dash';
 mov.fila=null;ataque=null;golpe=recarga=0;
 gestos.guarda=gestos.carga=gestos.olhar=0;gestos.acao=null;
 mov.acao={tipo,ang,t:0};mov[tipo]=cfg.espera;esquiva=cfg.tempo;
 s.ang=ang;alvoToque=null;
 somCurto('vento');salpico(s,'poeira',dash?7:4,.07);
 if(dash&&s.tempo-mov.voando>6){balao(s,'VUSH!','#93f6ff',1.98);mov.voando=s.tempo}
}
function rolar(){pedir('rolar')}
function deslocar(dx,dz,impulso){
 if(!dx&&!dz)return;
 const passos=max(1,Math.ceil(hypot(dx,dz)/.115)),r=.153;
 function livre(x,z){
  if((!continental()||s.sub)&&(abs(x-2*passoIlha)>=2*passoIlha+43||abs(z)>=45)||s.barco&&!cel(x,z).agua)return false;
  if(livreCampo()){
   const a=cel(x,z),b=cel(s.x,s.z);
   if(agachado()&&!mov.ar&&!impulso&&(b.y-a.y>.36||!b.agua&&a.agua))return false;
   if(serrano()&&!passagem(x,z))return false;
   if(s.dentro&&(a.parede||abs(a.y-b.y)>1.08||a.teto-a.y<2.25))return false;
   if(!s.dentro&&(a.grota?.aberta||b.grota?.aberta)&&abs(a.y-b.y)>1.08)return false;
   if(!s.dentro&&a.grota?.aberta&&!b.grota?.aberta&&a.y<-.61)return false
  }
  if(impulso&&(cel(x,z).agua||cel(x,z).camadas))return false;
  return !ocupado(x-r,z-r)&&!ocupado(x+r,z-r)&&!ocupado(x-r,z+r)&&!ocupado(x+r,z+r)
 }
 for(let i=0;i<passos;i++){
  const x=s.x+dx/passos,z=s.z+dz/passos;
  if(livre(x,z)){s.x=x;s.z=z}
  else if(impulso)break;
  else if(livre(x,s.z))s.x=x;
  else if(livre(s.x,z))s.z=z;
  else break
  atualizarCamada()
 }
}
function locomover(dt){
 for(const k of ['dash','rolar'])mov[k]=max(0,mov[k]-dt);
 folego=mov.rolar;
 if(mov.fila){
  const f=mov.fila;
  if(s.tempo>f.ate)mov.fila=null;else pedir(f.tipo,false,f.ang)
 }
 if(mov.borda)return trepar(dt);
 gestos.frustrado=max(0,(gestos.frustrado||0)-dt);
 if(joy.x||joy.y||tecla.w||tecla.a||tecla.s||tecla.d||tecla.arrowup||tecla.arrowleft||tecla.arrowright||tecla.arrowdown)alvoToque=null;
 if(alvoToque&&dist(s,alvoToque)<(alvoToque.obj?1.91:.29)){
  const a=alvoToque;alvoToque=null;
  if(interacoes.includes(a.obj))agir(a);else if(recursos.includes(a.obj))atacar(a)
 }
 if($('painel').open)return;
 const {ang,ritmo}=intencao(),a=mov.acao,base=s.barco?9:molhado()?3:s.hero===1?6.8:5.8;
 const v=base*ritmo*(ataque?.49:gestos.guarda||gestos.carga?.41:1);
 const antes=hypot(mov.vx,mov.vz),k=1-Math.exp(-dt*(v?42:26));
 mov.vx=mix(mov.vx,sin(ang)*v,k);mov.vz=mix(mov.vz,cos(ang)*v,k);
 if(forja>0||hypot(mov.vx,mov.vz)<.038)mov.vx=mov.vz=0;
 const solo=altura(),inicio={x:s.x,z:s.z};
 let pulso=0;
 if(a){
  const cfg=manobras[a.tipo],dash=a.tipo==='dash',tempo=min(dt,cfg.tempo-a.t);
  const curva=u=>u+(dash?.79:.62)*sin(u*PI)/PI;
  const ant=curva(a.t/cfg.tempo);a.t+=tempo;
  const f=a.t/cfg.tempo,avanco=cfg.alcance*(curva(f)-ant);
  s.ang=a.ang;
  if(!a.bloqueada){
   deslocar(sin(a.ang)*avanco,cos(a.ang)*avanco,true);
   a.bloqueada=dist(s,inicio)+.0001<avanco
  }
  esquiva=max(0,cfg.tempo-a.t);
  if(dash){
   pulso=rampa(0,.19,f)*(1-rampa(.65,1,f));
   if(!a.bloqueada)mov.rastro.push({x:s.x,z:s.z,y:altura()+.8,ang:a.ang,t:.19});
  }
  if(esquiva<.00001){
   mov.acao=null;esquiva=0;mov.apoio=dash?.12:.42;
   salpico(s,'poeira',dash?4:8,.09);if(!dash)somCurto('madeira');
   deslocar(mov.vx*(dt-tempo),mov.vz*(dt-tempo),false)
  }
 }else{
  if(emPrimeira())s.ang=frenteDaVista();else if(ritmo)s.ang=ang;
  deslocar(mov.vx*dt,mov.vz*dt,false);
  esquiva=0
 }
 for(const p of mov.rastro)p.t-=dt;
 mov.rastro=mov.rastro.filter(p=>p.t>0).slice(-9);
 const chao=altura(),mudanca=chao-solo;
 const andar=dist(inicio,s);
 vel=a?ritmo:limita(andar/(base*dt||1),0,1);
 mov.declive=mix(mov.declive,limita(mudanca*5,-1,1),1-Math.exp(-dt*18));
 mov.apoio*=Math.exp(-dt*10);
 if(!mov.ar&&!molhado()&&s.y-chao>(serrano()?degrauLivre:.63)){mov.base=s.y;mov.ar=true;mov.pico=s.y;mov.vy=0}
 if(mov.ar){
  if(!serrano()&&s.dentro&&s.y+2.34>=cel(s.x,s.z).teto)mov.vy=min(mov.vy,0);
  if(serrano()){
   s.y+=mov.vy*dt-11.5*dt*dt;mov.vy-=23*dt;
   if(s.dentro){
    for(const [dx,dz] of apoios){
     const teto=cel(s.x+dx,s.z+dz).teto;
     if(teto<s.y+estatura){s.y=teto-estatura;mov.vy=min(mov.vy,0)}
    }
   }
  }else{mov.vy-=23*dt;s.y+=mov.vy*dt}
  mov.pico=max(mov.pico,s.y);
  if(s.y<=chao&&mov.vy<=0){
   mov.apoio=limita((mov.pico-chao)*.76,.2,1);
   mov.ar=false;s.y=chao;mov.vy=0;
   if(serrano()&&!molhado()&&mov.pico-chao>2.6){
    somCurto('golpe');balao(s,'TUM!','#ffdf96',.78);gestos.ferido=.18
   }
   if(!molhado()){salpico(s,'poeira',round(mov.apoio*12),.06);somCurto('madeira');gestos.abalo=.041*mov.apoio}
  }
 }else s.y=mix(s.y,chao,1-Math.exp(-dt*18));
 const g=gestos;
 if(serrano()){
  g.arranque=max(0,(g.arranque||0)-dt);
  g.queda=mix(g.queda||0,mov.ar?limita(-mov.vy/8,0,1):0,1-Math.exp(-dt*18))
 }
 g.troca=max(0,g.troca-dt);g.ar=mix(g.ar,mov.ar?1:0,1-Math.exp(-dt*21));
 g.apoio=mov.apoio;g.subida=mov.declive;g.impulso=pulso;
 g.acel=mix(g.acel,limita((hypot(mov.vx,mov.vz)-antes)/max(dt, .003)/72,-1,1),1-Math.exp(-dt*16));
 const virar=atan2(sin(s.ang-g.rumo),cos(s.ang-g.rumo));
 g.curva=mix(g.curva,limita(virar,-1,1)*vel,1-Math.exp(-dt*13));
 moverCapa(dt);
}
function moverCapa(dt){
 const g=gestos,rol=mov.acao?.tipo==='rolar',onda=sin(s.tempo*2.6+s.x*.22+s.z*.14);
 const empurrao=(mov.tempoLocal?.vento||0)*(.28+.12*onda)+.64*sin(PI*(g.trepa||0))+.29+g.vel*.65+g.acel*.26+.14*(g.pulsoPasso||0)+g.impulso*.89-g.apoio*.27+
  g.ar*(.55-.063*mov.vy)+(ataque?.24*sin(PI*ataque.f):0);
 // No nado o tronco já está inclinado. A capa flutua atrás dos
 // ombros, com atraso crescente entre o fecho e a bainha.
 // A bainha encharcada demora a voltar a abrir ao vento.
 const peso=g.umida*(1-g.nado);
 const alvo=mix(rol?.44:limita(empurrao-.26*peso,.16,1.58),1.01-.67*g.vel,g.nado);
 for(let i=0;i<g.capa.length;i++){
  const p=g.capa[i],prev=g.capa[i-1],u=i/6;
  const a=alvo+(prev?(prev.a-alvo)*.65:0)+(.022+.041*u)*onda+
   (.038+.082*g.vel)*sin(s.tempo*(3.6+3*g.vel)-u*4)+u*.025;
  const l=-g.curva*.43+u*.06*onda+(ataque?.115*sin(PI*2*ataque.f):0)+g.nado*u*.14*sin(g.bracada-3*u);
  const rigidez=(rol?580:385-164*u)*(1-.46*g.nado-.28*u*peso);
  p.v+=((a-p.a)*rigidez-1.61*sqrt(rigidez)*p.v)*dt;
  p.w+=((l-p.l)*184-21*p.w)*dt;
  p.a=limita(p.a+p.v*dt,.11,1.64);p.l=limita(p.l+p.w*dt,-.53,.53)
 }
}
