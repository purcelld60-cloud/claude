'use strict';
const duelo=[null,
 ['marco','Marcos • Traço vivo',310,'O lápis de Marcos está desenhando sozinho. Saia das colunas de tinta antes que se fechem!','Era um desenho de vocês voltando pra casa. A maré virou o papel do avesso!'],
 ['giant','Gigante • Pé de brasa',465,'O Gigante pisa no compasso da caldeira. Desvie das ondas de fogo e desvie das pedras.','O fundo da ilha tá batendo que nem coração. Tem um fio vermelho indo até o farol.'],
 ['dede','Dedé • Fumacinha',560,'Dedé sumiu na neblina. Procure o brilho azul e corra das nuvens que ficam no chão.','“Seu giló homi!” Aquele menino jurou que dava conta de segurar o mar sozinho.'],
 ['reeisBoss','Reeis • Braço da maré',940,'Reeis segura a hélice do farol com um braço só. Desvie da arrancada e quebre a crosta de cacau antes que a maré o leve.','Eu só queria dar uma pausa no tempo. Se a gente crescesse, ia sobrar quem pra brincar no porto?']
];
const moradores=[
 ['edilson','Seu Edilson',0,23,'Filho, eu liguei o carro no farol pra iluminar a festa. Reeis puxou a alavanca de pausa e o mar virou cacau! Três faíscas do motor voaram pras ilhas a leste.','Segure Shift pra correr. Entrou na água, começa a nadar. Dá pra nadar, construir pontes ou viajar pelo mapa depois de visitar uma ilha.'],
 ['lucas','Lucas Sapo',0,31,'Com o mar assim até dá pra assar bolo. Traz três cacaus e eu divido a receita.','Use o balde cheio para cultivar um cacaueiro na grama.'],
 ['jorge','Jorge',1,17,'Juro pelo trio, eu vi o Reeis lá no farol! O Marcos desenhou uma ponte, mas ela saiu mordendo todo mundo.','O trio não tem castigo, tem PAUSA! Fred lembra a outra metade do nosso toque?'],
 ['fred_conquista','Fred',2,17,'Topete, topete... PÃO DE QUEIJO! Errei de novo. O Gigante pisou aqui e o chão abriu. Procura o baú numa galeria lateral.','O toque certo abre a gaveta do Jorge. E se a gente errar, disfarça e pede um lanche.'],
 ['paulinha','Tia Paulinha',3,17,'Meu Reeis ficou no farol. A chinela que mandei buscar ele voltou coberta de cinza! Me arranja três cristais pra tirar esse grude.','Se a fumaça cobrir o caminho, liga uma tocha. Os cristais brilham dentro das pedras.'],
 ['edilson','Seu Edilson',4,17,'O carro me trouxe por cima da serra. Encaixa as três faíscas ali no farol. Quando o motor girar, puxa o Reeis de volta!','Se faltar faísca, confira o mapa. As ilhas do meio têm um arco de pedra do lado nascente.']
];
let interlocutor=null,anguloDaConversa=0;
// Medir uma vez ao iniciar a fala. O corredor precisa servir aos dois
// rostos, mesmo quando há uma árvore logo atrás da câmera.
function escolherPerfil(n){
 const eixo=atan2(n.x-s.x,n.z-s.z);
 let melhor=Infinity,angulo=0;
 const volumes=[];
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
  const a=cel(n.x+i,n.z+j);
  const r=a.obj==='arvore'?2.45:['casa','abrigo','tenda'].includes(a.obj)?2.2:
   a.obj==='poste'?.38:a.construcao||a.obj==='carro'?.9:0;
  if(r)volumes.push({a,r})
 }
 for(const sinal of [1,-1])for(const giro of [0,.36,-.36,.72,-.72]){
  const ang=eixo+sinal*PI*.5+giro,dx=sin(ang),dz=cos(ang);
  let custo=abs(giro);
  for(const {a,r} of volumes)for(const p of [n,s]){
   const x=a.x-p.x,z=a.z-p.z,d=x*dx+z*dz;
   if(d<0||d>(r>1?9:3))continue;
   custo+=max(0,r+.46-abs(x*dz-z*dx))*(r+.15)
  }
  if(custo<melhor){melhor=custo;angulo=ang}
 }
 return angulo
}
function conversa(n){
  registrarNoDiario('gente',n.nome);
  const j=n.i===0?n.id-3:n.i+1,b=s.bolsa,op=[],feito=s.feito[j];
  let fala=moradores[j][feito?5:4];
  function enquadrar(){
    if(serrano()){encarar(n);gestos.rumo=s.ang;anguloDaConversa=escolherPerfil(n);$('folha').className='legendaFala';interlocutor=n}
  }
  const concluir=(texto,itens)=>{
    s.feito[j]=true;gesto('receber',.86,n);ganha(itens);salvar();
    painel(n.nome, '<p>“'+texto+'”</p><em>'+Object.entries(itens).map(([k,v])=>'+'+v+' '+k).join(' · ')+'</em>',serrano()?[]:[['Até já!',fechar]]);enquadrar();
  };
  if(!feito){
    if(j===0)op.push(['Vou buscar as faíscas',()=>concluir(continental()?'Procura Jorge. '+rumor():'Leva o tanque reserva. Meu carro está na frente da oficina. Siga o caminho para sudeste até a praia e use o veleiro. Procura Jorge na segunda ilha!',sobrevivencia()?{}:{bolo:2,madeira:10})]);
    if(j===1)op.push(['Entregar 3 cacaus • '+b.cacau+'/3',()=>{b.cacau-=3;concluir('O segredo é assar com um tiquinho de gás. Agora tu pode fazer bolo na mochila!',{bolo:5,moeda:12})},b.cacau>=3]);
    if(j===2)op.push(['Aprender o toque secreto',()=>concluir('Topete, topete... BISCOITO! Vai testar o Fred lá na Caldeira. E cuidado com os desenhos do Marcos!',{cristal:2})]);
    if(j===3){
      for(const r of ['Pão de queijo','Biscoito','Bolinho de chuva'])op.push(['Topete, topete... '+r+'!',()=>{
        if(r==='Biscoito')concluir('Agora sim, meu rei! Toma a reserva de emergência do Jorge.',{moeda:35,bolo:3});
        else painel('Fred','“Ô memória ruim a nossa. Vai perguntar ao Jorge!”',[['Tentar de novo',()=>conversa(n)]]);
      }]);
    }
    if(j===4)op.push(['Entregar 3 cristais • '+b.cristal+'/3',()=>{
      b.cristal-=3;s.colete++;concluir('A chinela voltou a voar! Costurei a sola no seu colete. Agora ele segura até pedrada.',{bolo:2,moeda:18});
    },b.cristal>=3]);
    if(j===5)op.push(['Conferir o motor',()=>concluir('Quem tem amigo tem tudo. Até motor de reserva!',{bolo:3,cristal:2})]);
  }
  if(s.fim&&feito)fala=['Agora o carro pega de primeira. De segunda a sexta!','Vai um pedaço de bolo?','Juro pelo trio, essa festa vai entrar pra história!','BISCOITO! Viu como eu sei?','Mandei o Reeis voltar antes do jantar.','O farol acendeu até lá em Itabuna.'][j];
  if(!serrano()&&(j===1||j===0))op.push(['Abrir mochila',()=>mochila()]);
  if(continental()){
    fala=fala.replace('pras ilhas a leste','pelo interior').replace('uma ilha','uma vila').replace('As ilhas do meio','As vilas dos guardiões');
    if(serrano()){if(j!==0||feito)fala+=' '+rumor()}else op.push(['Pedir uma pista',()=>painel(n.nome,'<p>'+rumor()+'</p>',[['Ver mapa',mapa]])])
  }
  if(!serrano())op.push(['Até já!',fechar]);
  painel(n.nome,'<small>'+ilhas[n.i]+'</small><p>“'+fala+'”</p>',op);
  enquadrar()
}
function escolhas(){
  return ['Soltar a maré','Ligar o farol ao carro'].map((a,i)=>[a,()=>{
    s.fim=i?'O farol viajante':'O dia em que o mar voltou';
    s.tempo+=(24+17.3-hora())%24*15;salvar();
    painel(s.fim,'<small>Maré de Cacau • Final '+(i+1)+'/2</small><p>'+
      (i?'Seu Edilson adapta a hélice ao carro. Toda noite, o farol voa sobre as ilhas. Tia Paulinha tem certeza de que é a primeira vez que um filho volta pra casa de farol.':
      'O cacau se dissolve em mil peixinhos de luz. Lucas salva a última colher pra cobertura do bolo. Na areia molhada, Reeis aperta o braço de Jorge.')+
      '</p><p>“Topete, topete...” Fred respira fundo. “BISCOITO!” Da Roça dá um peidão que apaga as velas da festa inteira. Pela primeira vez, ninguém pede pausa.</p><em>'+s.stats.vitorias+' vitórias · '+s.stats.obras+' construções · Dia '+dia()+'</em>',
      [['Continuar explorando',fechar],['Ver turma',()=>turma()]]);
  }]);
}

const tonsGruta=[0x643749,0x316574,0x474478];
function investigar(a){
 const p=a.local,j=p.indice,novo=!s.descobertas[p.k],op=[];
 const notas=['Levei os sacos de cacau até o último pouso. Se a chuva apagar minhas pegadas, confie na bússola. — O tropeiro','No último degrau, uma pegada de cinza aponta para a serra.','Há frutos maduros. Alguém riscou uma receita no cesto.','O diário descreve uma chave de cobre capaz de acordar as pedras.','O chão vibra. Há trilhos debaixo das raízes.','A inscrição pede uma chave solar ou três cristais de maré.','A água reflete uma galeria iluminada.','Prendi este bilhete bem alto. Se a água subir de novo, procure a luz da vila. — Jorge'];
 let texto=notas[j];
 if(novo){
  const itens=[{erva:2},{fragmento:1},{cacau:4,erva:3},{fragmento:2},{cobre:3},{fragmento:1},{cristal:1},{resina:2,moeda:8}][j];
  s.descobertas[p.k]=p.nome;ganha(itens);s.livros[j===2?'bolo':j===3?'chave':'cabo']=true;
  texto+=' <em>+'+custos(itens)+'</em>';salvar()
 }
 if([4,5,6].includes(j)){
  const custo=j!==5||s.portais[p.k]?{}:s.bolsa.chave&&(!serrano()||s.item!=='cristal'||s.bolsa.cristal<3)?{chave:1}:{cristal:3};
  if(serrano()){
   if(mov.ritual)return;
   if(!tem(custo))return painel(p.nome,'<article class="inscricao">'+texto+'<p>'+custos(custo)+'</p></article>');
   if(Object.keys(custo).length&&!(s.item in custo))return aviso('Portal de âmbar · equipe '+custos(custo)+' e use E');
   ganha(custo,-1);s.portais[p.k]=true;encarar(a);gesto('receber',1.2,a);somCurto('cristal');
   particulas(a,0x67ffe1);mov.ritual={...p,resta:1.2};imune=1.6;salvar();return
  }
  op.push([Object.keys(custo).length?'Ativar · '+custos(custo):'Descer',()=>{
   if(!tem(custo)||mov.ritual)return;
   ganha(custo,-1);s.portais[p.k]=true;fechar();gesto('receber',1.2,a);somCurto('cristal');
   particulas(a,0x67ffe1);mov.ritual={...p,resta:1.2};imune=1.6
  },tem(custo)])
 }
 if(j===0||j===2)op.push(['Negociar',feira]);
 if(serrano()){
  somCurto('papel');
  return painel(p.nome,'<article class="bilhete tipo'+j+'"><p>'+texto+'</p><hr><p>'+rumor()+'</p></article>',op)
 }
 op.push(['Abrir o mapa',mapa]);
 painel(p.nome,'<p>'+texto+'</p><p>'+rumor()+'</p>',op)
}
function entrarGruta(p){
 const tema=(p.variante+p.indice)%3;
 s.expedicao={x:p.x,z:p.z,k:p.k,sal:floor(99999*ruido(p.x,p.z,s.seed)),tema,nome:['Fendas de brasa','Jardim submerso','Gruta prismática'][tema]};
 viajar(0,true)
}
function tesouroGruta(){
 const e=s.expedicao,k='altar'+e.k;
 if(!e.acesa)return aviso('Procure o selo na passagem lateral');
 if(!s.descobertas[k]){
  s.descobertas[k]=true;s.livros.chave=true;ganha({fragmento:2,eter:1,cristal:2});salvar();
  return painel(e.nome,'<p>Um molde de chave solar repousa entre os cristais. Receita aprendida. Você recolheu dois fragmentos, éter e dois cristais.</p>',[['Voltar à entrada',()=>viajar(0,false,true)]])
 }
 viajar(0,false,true)
}
