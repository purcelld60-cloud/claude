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
function conversa(n){
  const j=n.i===0?n.id-3:n.i+1,b=s.bolsa,op=[],feito=s.feito[j];
  let fala=moradores[j][feito?5:4];
  const concluir=(texto,itens)=>{
    s.feito[j]=true;gesto('receber',.86,n);ganha(itens);salvar();
    painel(n.nome, '<p>“'+texto+'”</p><em>'+Object.entries(itens).map(([k,v])=>'+'+v+' '+k).join(' · ')+'</em>',[['Até já!',fechar]]);
  };
  if(!feito){
    if(j===0)op.push(['Vou buscar as faíscas',()=>concluir('Leva o tanque reserva. Meu carro está na frente da oficina. Siga o caminho para sudeste até a praia e use o veleiro. Procura Jorge na segunda ilha!',{bolo:2,madeira:10})]);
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
  if(j===1||j===0)op.push(['Abrir mochila',()=>mochila()]);
  op.push(['Até já!',fechar]);
  painel(n.nome,'<small>'+ilhas[n.i]+'</small><p>“'+fala+'”</p>',op);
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
