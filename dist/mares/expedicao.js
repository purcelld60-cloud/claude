// A Carta do Sul. Os tempos são medidos em segundos ativos e sobrevivem à pausa.
function criarExpedicao({s,p,c,tipo,pode,hora,dia,noite,ganha,xp,avisar,som,salvar,fechar,painel,legenda,virar,faisca,preparar}){
  const {hypot,sin,cos,abs,floor,round,min,max,atan2}=Math;
  const {oval,luz,sorte,pincel}=Paisagem;
  const {portos,boias,garrafas,seta}=Veleiro;
  const v=s.veleiro??=Veleiro.inicial();
  const dist=a=>hypot(p.x-a.x,p.y-a.y);
  const mar=(x,y)=>x>=12&&x<Ilhas.fim*16-12&&y>=-1000&&y<2980&&tipo(floor(x/16),floor(y/16))==='mar';
  const perto=()=>portos.find(a=>dist(a)<80);
  const proximo=()=>portos.reduce((a,b)=>dist(a)<dist(b)?a:b);
  const navegavel=()=>Veleiro.margem(p,mar,perto()?96:45);
  // O álbum registra a espécie, mesmo depois de usar o peixe na oficina.
  const {recifes}=Pescaria,ilha=Ilhas.confeitaria;
  const pescado=a=>!!s.feito['recife'+a.i];
  const especies=()=>recifes.filter(pescado).length;
  const pesqueiro=()=>v.ativo&&!v.corrida&&recifes.find(a=>dist(a)<104);
  const rajada=criarRajada({s,v,c,dist,painel,fechar,marcar,descobrir,ganha,salvar,legenda,som,tipo,noite});
  // Reposiciona só o veleiro se uma ilha nova surgiu no ponto de um save anterior.
  if(!s.mina&&!s.torre&&!mar(v.x,v.y)){
    const nova=[ilha,Ilhas.moinho].find(a=>hypot(v.x-a.x,v.y-a.y)<340);
    if(nova){
      const orla=Veleiro.margem(v,mar,368)||portos[nova.i];
      Object.assign(v,{x:orla.x,y:orla.y,vx:0,vy:0});
      if(v.ativo){p.x=s.x=v.x;p.y=s.y=v.y}
    }
  }
  function atlas(){
    const op=recifes.map(a=>[(pescado(a)?'✓ ':'◇ ')+a.nome+' · '+a.peixe,()=>marcar(a)]);
    op.push(['Marcar '+ilha.nome,()=>marcar(ilha)],['Diário de bordo',bordo]);
    painel('Sabores dos recifes','<small>'+especies()+'/3 espécies · '+(s.feito.segredo4?'Receita aprendida':'Encontre o sapo confeiteiro')+'</small>'+
      '<p>Escolha um recife e pilote o veleiro até as bolhas. Toque em Pescar a bordo para ancorar. Lance no verde, agite e segure para puxar a faixa para a direita. Solte para voltar.</p>'+
      '<p>Registre as três espécies e desembarque na Ilha do Glacê. O chef quer ver o álbum. Você pode usar os peixes na oficina.</p>',op);
    const botoes=document.querySelectorAll('#conteudo > button:not(.fechar)');
    recifes.forEach((a,i)=>{
      if(!botoes[i])return;
      const cv=document.createElement('canvas');cv.width=100;cv.height=90;
      cv.style='display:inline-block;width:48px;vertical-align:middle;margin-right:10px';
      Arte.por(cv.getContext('2d'),'oceano',16+i*4,50,86,87);
      botoes[i].prepend(cv);
    });
  }
  function registrar(a){
    if(pescado(a))return;
    s.feito['recife'+a.i]=true;
    const destino=recifes.find(z=>!pescado(z))||ilha;
    painel(a.peixe,'<small>'+a.nome+' · '+especies()+'/3 espécies</small><p>'+
      ['As nadadeiras brilham como brasas de um fogão a lenha.','As meias-luas na cauda continuam acesas até de dia.','De longe parece uma flor de hibisco. Até espirrar água na sua cara.'][a.i]+
      '</p>'+(destino===ilha?'O álbum está completo. Leve-o ao chef da Ilha do Glacê.':'Você guardou o desenho no álbum.'),
      [['Marcar '+destino.nome,()=>marcar(destino)],['Continuar pescando',fechar]]);
    salvar();
  }
  // O final do bolo roubado vem da seção 3 de docs/PIADAS-INTERNAS.md.
  function ceia(){
    painel('O trono do bolo roubado','O chef vira a placa da barraca para Nikolas. “Amigo pede. Ladrão corre.”<p>Uma fatia de chocolate ainda está quentinha. E agora?</p>',[
      ['Pedir uma fatia para dividir',()=>{
        descobrir(5);ganha({bolo:2});salvar();
        painel('Uma fatia para cada um','“Hoje o senhor Batata pediu primeiro!” O chef corta duas fatias. Nikolas leva uma para Da Roça e espera o amigo chegar para comer a dele.',[['Guardar as fatias',fechar]]);
      }],
      ['Sair de fininho',()=>{fechar();avisar('A placa fica de olho em você.')}]
    ]);
  }
  function confeiteiro(){
    if(s.feito.segredo4&&!s.feito.segredo5&&s.h===2&&noite())return ceia();
    if(especies()<3)return painel('O chef do Glacê','“Cadê a inspiração pra cobertura do bolo? Quero ver uma asa de fogo, um véu de lua e uma flor que nada!”<p>'+especies()+'/3 desenhos no álbum.</p>',[['Ver recifes',atlas]]);
    if(!s.feito.segredo4){
      descobrir(4);ganha({bolo:3});salvar();
    }
    painel('O segredo do bolo de sapo','“Peixe na massa? Tá doido? Eu pedi os desenhos pra decorar!”<p>A mãe do Lucas faz o bolo que a turma adora. O confeiteiro da ilha homenageou o apelido do Lucas com três coberturas.</p><em>Na oficina, use 1 cacau e 1 cristal para fazer 5 bolos de sapo.</em>',[['Ver álbum',album],['Até mais!',fechar]]);
  }
  const semanas=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const quarta=()=>dia()%7===3;
  const rumos=['Copa da escola','Som misterioso','Açaí de quarta','Pedido do Lucas','O placar do Dedé'];
  const total=()=>Ilhas.sul.filter(a=>s.feito['lembranca'+a.i]).length;
  const premio=i=>{
    const k='lembranca'+i;
    if(!s.feito[k]){
      s.feito[k]=true;ganha({moeda:20,cristal:2});xp(55);
      if(total()===5){s.pontos+=3;avisar('Álbum completo! +3 atributos e vela mais rápida.',5)}
      else avisar('Lembrança '+total()+'/5 • +20 moedas e 2 cristais',3);
      faisca(p.x,p.y-25,'#ffdf84',33);salvar();
    }
  };
  const coordenadas=()=>{s.x=p.x;s.y=p.y;p.voando=false;p.chao=false};
  function embarcar(){
    if(v.ativo||s.carro.dentro||s.mina||s.torre)return;
    const local=dist(v)<=60&&mar(v.x,v.y)?v:navegavel();
    if(!local)return avisar('Siga a seta até o cais ou chegue perto da água.');
    preparar();
    v.x=p.x=local.x;v.y=p.y=local.y;
    v.ativo=p.agua=true;v.vx=v.vy=p.vx=p.vy=0;coordenadas();
    if(perto())v.angulo=0;
    som(340,.35,'triangle',780);fechar();
    avisar('Direcional para velejar • Vela acelera • Freio reduz',3);
  }
  function desembarcar(){
    if(!v.ativo)return;
    const terra=(x,y)=>pode(x,y)&&tipo(floor(x/16),floor(y/16))!=='mar';
    const local=Veleiro.margem(p,terra,48);
    if(local){p.x=local.x;p.y=local.y}
    v.ativo=false;v.vx=v.vy=p.vx=p.vy=0;
    v.corrida=null;
    p.agua=!local;coordenadas();p.chao=!!local;
    preparar();som(170,.26);fechar();
    avisar(local?'Veleiro ancorado.':'Você está nadando. Use Embarcar para voltar.',2);
  }
  function iniciar(){
    if(dist(portos[0])>113)return;
    if(!v.ativo)embarcar();
    if(!v.ativo)return;
    v.corrida={proxima:0,inicio:s.tempo};v.folego=100;v.exausto=false;
    fechar();avisar('Regata do Cacau • cruze as oito boias em 40 s!',2);
  }
  const noturna=()=>noite()&&v.noite!==floor((s.tempo+30)/360);
  const garrafa=()=>garrafas[v.recados||0];
  function alvo(){
    if(v.corrida)return boias[v.corrida.proxima];
    if(v.busca&&noturna())return garrafa();
    return rajada.seguindo()?rajada.alvo():v.marca;
  }
  function marcar(a){
    v.marca={x:a.x,y:a.y,nome:a.nome,movel:!!a.movel};v.busca=false;
    fechar();avisar('Bússola • '+a.nome);
  }
  function atualizar(dt,dx,dy,teclas,ancorado){
    if(v.ativo){
      if(!ancorado)Veleiro.mover(v,dt,dx,dy,teclas,s.tempo,mar,5*total(),s.feito.segredo6);
      else v.embalo=false;
      Veleiro.espuma(v,dt);
      p.x=v.x;p.y=v.y;p.vx=v.vx;p.vy=v.vy;p.agua=true;
      coordenadas();virar(cos(v.angulo),sin(v.angulo));
      if(v.corrida){
        const f=v.corrida,tempo=s.tempo-f.inicio;
        if(tempo>40){v.corrida=null;avisar('Tempo esgotado • tente novamente no primeiro cais.')}
        else if(dist(boias[f.proxima])<46){
          som(430+70*f.proxima,.28);faisca(p.x,p.y,'#ffcc59',22);
          if(++f.proxima===boias.length){
            v.recorde=min(v.recorde||Infinity,tempo);v.corrida=null;
            const nova=v.diaCorrida!==dia();
            if(nova){v.diaCorrida=dia();ganha({moeda:60,cristal:4});xp(90)}
            painel('Regata do Cacau','<small>Oito boias • '+tempo.toFixed(1)+' s</small><p>Melhor tempo de bordo: '+v.recorde.toFixed(1)+' s.</p>'+(nova?'60 moedas, 4 cristais e 90 XP.':'Volte amanhã para ganhar outro prêmio.'),[['Continuar',fechar]]);
            salvar();
          }
        }
      }else if(noturna()&&dist(garrafa())<46){
        v.recados=(v.recados||0)+1;som(795,.23);
        if(v.recados===garrafas.length){
          v.recados=0;v.noite=floor((s.tempo+30)/360);v.busca=false;
          ganha({bolo:4,moeda:50});xp(75);
          painel('Correio da maré','As cinco cartas formam a frase “Foi o Reeis!”. Na turma, bastava uma coisa dar errado que a culpa caía nele. Desta vez foi só a correnteza.',[['Guardar as cartas',fechar]]);
        }else{v.busca=true;avisar('Carta '+v.recados+'/5 • siga o brilho das garrafas!')}
        salvar();
      }
    }else Veleiro.espuma(v,dt);
    if(s.carro.dentro&&s.h===2&&p.agua&&teclas.jump)descobrir(1);
    if(s.h===1&&!s.carro.dentro&&!v.ativo&&dist(Ilhas.ilhotas[6])<59)descobrir(2);
    if(!noite()){v.recados=0;v.busca=false}
    rajada.atualizar(dt,teclas);
    if(v.marca&&!v.marca.movel&&dist(v.marca)<(pesqueiro()?.nome===v.marca.nome?104:54)){avisar('Chegamos • '+v.marca.nome);v.marca=null}
    if(!p.agua)for(const a of Ilhas.sul){
      if(dist(a)<285&&!s.feito['sul'+a.i]){s.feito['sul'+a.i]=true;xp(30);avisar(a.nome+' • '+rumos[a.i]);salvar()}
    }
    if(bola)jogarBola(dt);
  }
  function objetivo(){
    const a=alvo();
    if(bola)return 'Copa • '+Math.ceil(bola.fim-s.tempo)+' s · faça um gol!';
    const dica=rajada.objetivo();
    if(dica&&(!a||a.movel||a.nome===Ilhas.moinho.nome))return dica;
    if(a){
      const nome=v.corrida?'Boia '+(1+v.corrida.proxima)+'/8 · '+Math.ceil(40+s.veleiro.corrida.inicio-s.tempo)+' s':v.busca?'Carta '+(1+(v.recados||0))+'/5':a.nome;
      return seta(a,p)+' '+nome+' · '+Math.ceil(dist(a)/8)+' m';
    }
    const aPescar=pesqueiro();
    if(aPescar)return aPescar.nome;
    if(!v.ativo&&dist(ilha)<264&&s.feito.segredo4&&!s.feito.segredo5&&noite())return s.h===2?'Ceia · fale com o chef':'Ceia · traga Nikolas';
    if(!v.ativo&&dist(ilha)<264)return ilha.nome+' · '+(s.feito.segredo4?'Receita aprendida':especies()+'/3 espécies');
    if(v.ativo)return 'Veleiro • '+round(hypot(v.vx,v.vy)*.36)+' km/h';
    const ilhaSul=Ilhas.sul.find(a=>dist(a)<340);
    if(ilhaSul)return ilhaSul.nome+' • '+(s.feito['lembranca'+ilhaSul.i]?'✓':rumos[ilhaSul.i]);
  }
  // Segredos opcionais. As pistas não revelam o desfecho antes da descoberta.
  const itens=[
    ['O guardanapo sob a mesa da feira no Porto do Cacau esconde algo.', 'Passa o Bivolt!', 'As meninas levavam a bebida escondida para a sala e os meninos tomavam tudo. Dez segundos de corrida turbinada!'],
    ['Quem sugeriu a hélice? Experimente outro piloto sobre o mar.', 'A aula de combustíveis', 'Da Roça disse que o carro do pai era a gás. Nikolas imaginou que ele podia sair voando. Foi assim que o carro do jogo ganhou asas.'],
    ['O dono de uma velha foto talvez reconheça a enseada com seu apelido.', 'Rateeeex!', 'A foto de Menezes pequeno lembrava um ratinho. O apelido encurtou e virou Rato.'],
    ['Um tinteiro, um caderno e o número que vem depois do 66. Toque na tinta perto do monumento.', 'Six… seven!', 'A turma repetia o meme e Marcos desenhava o 67 no caderno. Foi assim que surgiu o Colosso do Caderno do Caos.'],
    ['Um sapo na Ilha do Glacê espera três desenhos do mar.', 'Bolo de sapo', 'Lucas ganhou o apelido de Sapo. A mãe dele faz bolo para vender e a turma adora. O chef ensina a receita na oficina.'],
    ['Depois de aprender a receita, leve o antigo ladrão de bolo à barraca quando as lanternas acenderem.', 'Amigo pede. Ladrão corre.', 'Na primeira campanha, Nikolas roubou o bolo de chocolate que Lucas preparou para Da Roça. Na Ilha do Glacê, ele pôde mudar o final.'],
    ['Ao norte do primeiro cais, procure um chapéu no vento.', 'Orelhas ao vento!', 'Na brincadeira da turma, uma ventania faria Ollyan decolar. Na primeira campanha, é isso mesmo que acontece.'],
    ['Procure a invenção de Kaua à direita do moinho.', 'Quarenta e sete pedaços!', 'Almiro perguntou pelo ventilador da sala. Kaua tinha desmontado tudo em quarenta e sete pedaços.']
  ];
  function descobrir(i){
    if(s.feito['segredo'+i])return;
    s.feito['segredo'+i]=true;xp(28);ganha({moeda:12});
    if(i===0)s.bivoltAte=s.tempo+10;
    if(i===3)faisca(p.x,p.y-22,'#c585ff',48);
    avisar('★ '+itens[i][1]+' • veja o álbum no diário de bordo',4);
    salvar();
  }
  function colecao(){
    const achados=itens.filter((_,i)=>s.feito['segredo'+i]).length;
    return achados+'/'+itens.length+' segredos · '+total()+'/5 lembranças do Sul';
  }
  function album(){
    painel('Álbum da turma','<small>'+colecao()+'</small>'+
      itens.map(([dica,titulo,historia],i)=>s.feito['segredo'+i]?'<p><em>★ '+titulo+'</em><br>'+historia+'</p>':'<p>◇ '+dica+'</p>').join('')+
      '<hr><p>'+rumos.map((n,i)=>(s.feito['lembranca'+i]?'✓ ':'◇ ')+n).join(' · ')+'</p>',[['Diário de bordo',bordo]]);
  }
  function bordo(){
    const pertoCais=dist(portos[0])<=113;
    const op=[];
    if(v.ativo)op.push(['Desembarcar',desembarcar]);
    else if(navegavel())op.push(['Embarcar',embarcar]);
    else op.push(['Marcar cais mais próximo',()=>marcar(proximo())]);
    if(v.corrida)op.push(['Encerrar regata',()=>{v.corrida=null;fechar()}]);
    else {
      op.push([s.feito.segredo6?'✓ Pena da Rajada':s.feito.chapeu?'Entregar chapéu':'Orelhas ao vento',rajada.diario]);
      op.push(['Sabores dos recifes · '+especies()+'/3',atlas]);
      op.push(pertoCais?['Iniciar regata',iniciar]:['Marcar início da regata',()=>marcar(portos[0])]);
      if(noturna())op.push(['Seguir garrafas luminosas',()=>{v.busca=true;v.marca=null;fechar()}]);
      if(v.marca||v.busca)op.push(['Limpar rota',()=>{v.marca=null;v.busca=false;fechar()}]);
      op.push(['Álbum da turma',album]);
      for(const a of Ilhas.sul)op.push([(s.feito['lembranca'+a.i]?'✓ ':'◇ ')+a.nome+' · '+rumos[a.i],()=>marcar(a)]);
    }
    painel('Diário de bordo','<small>'+semanas[(dia()-1)%7]+' · '+floor(v.milhas)+' m navegados<br>'+colecao()+'</small>'+
      '<p>Vá à praia e toque em Embarcar. Use o direcional ou WASD para pilotar. Espaço abre a vela e J freia. E pesca nos recifes e desembarca fora deles. Contorne as ilhas e siga a seta da bússola. O botão B abre este diário.</p>'+
      '<p><em>Regata do Cacau</em> · Saída no cais a leste da oficina. Passe perto das oito boias em ordem em 40 segundos.'+(v.recorde?' Recorde de '+v.recorde.toFixed(1)+' s.':'')+'</p>'+
      '<p><em>Correio da maré</em> · Das 18h às 6h, recolha cinco garrafas navegando. '+(noturna()?(v.recados||0)+'/5 esta noite.':noite()?'Cartas entregues.':'Aguarde o anoitecer.')+'</p>'+
      '<p><em>Mar do Sul</em> · Marque um destino para procurar uma lembrança da escola. Cada descoberta aumenta a velocidade do barco. '+(quarta()?'Hoje tem promoção de açaí!':'O açaí entra em promoção na quarta.')+'</p>',op);
  }
  // Referências da campanha em dist/referencias.json — reeis, teketeke, acai, lucas e gilo.
  let bola=null;
  function chutar(){
    if(!bola||dist(bola)>49||bola.trava>s.tempo)return;
    const dx=bola.x-p.x,dy=bola.y-p.y;
    const ang=hypot(dx,dy)<5?-Math.PI*.5:atan2(dy,dx);
    bola.vx=cos(ang)*238;bola.vy=sin(ang)*238;bola.trava=s.tempo+.32;som(200,.1);
  }
  function jogarBola(dt){
    const b=bola,a=Ilhas.sul[0];
    b.giro=(b.giro||0)+dt*hypot(b.vx,b.vy)/10;b.x+=dt*b.vx;b.y+=dt*b.vy;b.vx*=1-dt*1.36;b.vy*=1-dt*1.36;
    if(b.y<=a.y-70&&abs(b.x-a.x)<53){
      bola=null;premio(0);
      painel('OOO REEEIS!','Gol! O grito nasceu quando Menezes gravou o drible do Reeis na Copa do Mundo da escola. Na ilha, o eco ainda volta da arquibancada.',[['Voltar ao campo',fechar]]);return;
    }
    if(abs(b.x-a.x)>130){b.x=a.x+Math.sign(b.x-a.x)*130;b.vx*=-.7}
    if(b.y<a.y-79||b.y>a.y+113){b.y=max(a.y-79,min(a.y+113,b.y));b.vy*=-.7}
    if(dist(a)>240||s.tempo>b.fim||v.ativo||s.carro.dentro){
      bola=null;avisar('Fim do intervalo! Volte à trave para outra partida.');
    }
  }
  function eco(seq=''){
    const acertou=seq==='1212';
    if(acertou)premio(1);
    painel(acertou?'TEKETEKETEKE!':'O sofá do Menezes',acertou?
      'O sofá fez barulho. Da Roça tentou explicar que tinha sido o sofá e gaguejou. Até hoje, basta dar uma travada que a turma imita.':
      '<p>O estofado repete dois sons. Toque as almofadas na ordem: te • ke • te • ke.</p><small>'+Array.from(seq,n=>n==='1'?'TE':'KE').join(' · ')+'</small>',
      acertou?[['Levantar',fechar]]:['Te','Ke'].map((n,i)=>[n,()=>{
        som(i?640:370,.25);
        const nova=seq+(i+1);eco('1212'.startsWith(nova)?nova:'');
      }]));
  }
  function memoria(a){
    const i=a.i;
    if(i===0)return painel('A Copa do intervalo','Chegue por baixo da bola e aperte Chutar ou J para mandar a bola para cima, entre as traves. Você tem 30 segundos.',[['Começar partida',()=>{
      preparar();fechar();bola={x:a.x,y:a.y+9,vx:0,vy:0,trava:0,fim:s.tempo+30};
    }]]);
    if(i===1)return eco();
    if(i===2){
      const servido=s.feito.ultimoAcai===dia();
      return painel('Açaí de quarta','<small>'+semanas[(dia()-1)%7]+' • Itabuna</small><p>Uma loja de Itabuna fazia promoção toda quarta. Aqui a cuia também vem em dobro. O pedido recupera sua vida e magia.</p>',[
        [servido?'Você já tomou hoje':quarta()?'Duas cuias por 2 moedas':'Uma cuia por 4 moedas',()=>{
          s.bolsa.moeda-=quarta()?2:4;s.feito.ultimoAcai=dia();
          s.pv=110+s.vigor*20+8*(s.nivel-1);s.pm=70+s.foco*12;
          if(quarta())ganha({bolo:2});premio(2);fechar();
        },!servido&&s.bolsa.moeda>=(quarta()?2:4)],
        ['Esperar até quarta às 10h',()=>{
          const horas=(3-dia()%7+7)%7*24+10-hora();
          s.tempo+=(horas>0?horas:horas+168)*15;salvar();memoria(a);
        },!quarta()]]);
    }
    if(i===3)return painel('O bolo da mãe de Lucas','A receita que a turma ama chegou ao vale. Ajude Lucas a preparar a fornada.',[
      ['Entregar 3 cacaus por 4 bolos',()=>{s.bolsa.cacau-=3;ganha({bolo:4});premio(3);fechar()},s.bolsa.cacau>=3]]);
    painel('Pingue-pongue de Dedé','Está 8 a 7 para Dedé. No intervalo, o pessoal inventava um placar só pra ouvir um certo bordão. Que placar você vai anunciar?',[
      ['8 a 7',()=>{fechar();avisar('“Isso aí, pode sacar.”')}],
      ['67 a 0 pra mim',()=>{premio(4);painel('SEU GILÓ HOMI!','É assim que Dedé reage a uma mentira na cara dura. A mesa inteira caiu na risada.',[['Devolver a raquete',fechar]])}]]);
  }
  function contexto(){
    if(bola)return ['Chutar',chutar];
    if(!v.ativo&&!s.feito.segredo0&&dist({x:534,y:218})<21)return ['Olhar sob a mesa',()=>descobrir(0)];
    if(v.ativo)return ['Desembarcar',desembarcar];
    const norte=rajada.contexto();if(norte)return norte;
    if(dist(ilha)<67)return ['Falar com o chef',confeiteiro];
    for(const a of Ilhas.sul)if(dist(a)<73||a.i===0&&dist({x:a.x,y:a.y-70})<60)return [rumos[a.i],()=>memoria(a)];
    if(perto()||dist(v)<52||mar(p.x,p.y))return ['Embarcar',embarcar];
  }
  function decoracao(lista,cx,cy,w,h,t){
    const dentro=(a,r=80)=>a.x>cx-r&&a.x<cx+w+r&&a.y>cy-r&&a.y<cy+h+r;
    rajada.desenhar(lista,dentro,t,p);
    for(const a of recifes)if(dentro(a,170)){
      Pescaria.cardume(c,a,t);
      if(dist(a)>128)legenda(a.x,a.y-83,(pescado(a)?'✓ ':'')+a.nome,a.cor);
    }
    if(dentro(ilha,360)){
      const {x,y}=ilha;
      for(let j=0;j<66;j++){
        const u=x+406*(sorte(61*j)-.5),z=y+270*(sorte(37*j)-.5);
        if(hypot(u-x,z-y)<80||tipo(floor(u/16),floor(z/16))!=='terra')continue;
        lista.push([z,()=>Arte.por(c,'mata',[11,12,13,6,14,7][j%6],u,z,13+sorte(j)*18)]);
      }
      lista.push([y-38,()=>Arte.por(c,'destinos',3,x-68,y-38,92)]);
      for(const lado of [-1,1])Natureza.lampiao(c,x+lado*76,y+36,t);
      lista.push([y,()=>{
        const fase=floor(t*3)%12,perto=dist(ilha)<96;
        const quadro=perto?[1,1,1,0,0,2,2,0,3,3,0,0][fase]:fase===9?3:0;
        oval(c,x,y+1,32,8,'#1a384473');
        if(especies()===3&&!s.feito.segredo4)luz(c,x,y-28,74,'#ffdf66b8');
        Arte.por(c,'oceano',28+quadro,x,y+2+sin(t*3),62);
        legenda(x,y-74,s.feito.segredo4?'Chef do Glacê':'Bolo de sapo • '+especies()+'/3');
      }]);
    }
    if(!s.feito.segredo0&&dentro({x:533,y:218})){
      luz(c,533,219,15,'#ffe77aaa');oval(c,533,219,1.6,2.5+sin(t*4),'#fffdd5');
    }
    for(const a of portos)if(dentro(a,135)){
      for(let j=0;j<3;j++)oval(c,a.x+28,a.y+17+j*2,51,6,'#075e7257');
      Arte.por(c,'barcos',5,a.x,a.y+16,105);
      lista.push([a.y+129,()=>legenda(a.x+21,a.y-73,a.nome)]);
      if(noite())luz(c,a.x-28,a.y-40,72,'#ffca66b8');
    }
    if(v.corrida)Veleiro.sinal(c,boias[v.corrida.proxima],t,false);
    else if(noturna())Veleiro.sinal(c,garrafa(),t,true);
    if(!v.ativo&&dentro(v))Veleiro.desenhar(c,v,t,noite());
    for(const a of Ilhas.sul)if(dentro(a,490)){
      const i=a.i,x=a.x,y=a.y;
      for(let j=0;j<90;j++){
        const u=x+590*(sorte(55*j+i)-.5),z=y+490*(sorte(33*j-i)-.5);
        if(!dentro({x:u,y:z})||tipo(floor(u/16),floor(z/16))!=='terra'||hypot(u-x,z-y)<(i===0?165:86))continue;
        const k=[11,12,13,14,7,4,5,6,9,8][(j+i*2)%10];
        lista.push([z,()=>Arte.por(c,'mata',k,u,z,11+sorte(j)*24)]);
      }
      if(i===0){
        Arte.por(c,'gramado',0,x,y+138,318,1,239);
        Arte.por(c,'destinos',0,x,y-68,132);
        const b=bola||{x,y:y+9};oval(c,b.x,b.y,8,3,'#1d423b77');
        c.save();c.translate(b.x,b.y-8);c.rotate(b.giro||0);Arte.por(c,'destinos',5,0,8,17);c.restore();
      }else {
        oval(c,x,y,49,8,'#1f303442');
        Arte.por(c,'destinos',i,x,y,108);
        if(i===2&&quarta())luz(c,x,y-20,79,'#ffcb6585');
      }
      if(!bola)legenda(x,y-(i===0?152:103),(s.feito['lembranca'+i]?'✓ ':'')+a.nome);
      for(const d of [-1,1])Natureza.lampiao(c,x+d*157,y+69,t);
    }
  }
  function guia(t){
    if(noite()&&dist(ilha)<610){
      const {x,y}=ilha;
      // Lanternas de papel sobem em arcos curtos e iluminam a barraca.
      const {r,o}=pincel(c);
      for(let j=0;j<14;j++){
        const f=(t*.105+sorte(107*j))%1;
        const u=x+(j%2?1:-1)*(65+sorte(j)*138)+sin(t+j)*12,z=y+86-242*f;
        c.save();c.globalAlpha=sin(f*Math.PI);
        luz(c,u,z,38,'#ffbd508f');
        r(u-5,z-7,10,14,4,j%2?'#ff7446':'#ffc460','#ffde77',.9);
        o(u,z+1,3.5,5,'#fff8b1');o(u,z+7,3,1,'#a45734');
        c.restore();
      }
      luz(c,x-62,y-74,83,'#ff9d4b80');
      luz(c,x,y-30,62,'#ffe29755');
    }
    if(noite())for(const a of recifes)if(dist(a)<560)luz(c,a.x,a.y,153,a.cor+'58');
    if(v.ativo)Veleiro.desenhar(c,v,t,noite());
    rajada.sobreMar(t);
    const a=alvo();if(!a||dist(a)<(a.movel?97:48))return;
    const ang=atan2(a.y-p.y,a.x-p.x);
    c.save();c.translate(p.x,p.y-(v.ativo?30:17));c.rotate(ang);
    c.translate(70+sin(t*4)*3,0);
    luz(c,0,0,15,'#ffd454bb');
    pincel(c).q('M-6 -8L9 0 -6 8 -3 0Z','#fff19e','#633a23',1.6);
    c.restore();
  }
  return {v,atualizar,pesqueiro,registrar,emRefugio:()=>dist(ilha)<275||dist(Ilhas.moinho)<262,descobrir,album,embarcar,desembarcar,decoracao,guia,objetivo,bordo,contexto,alvo,marcar,rumos,
    emPartida:()=>!!bola,chutar,perto,emAgua:()=>mar(p.x,p.y),cancelar(){v.ativo=false;v.corrida=null;bola=null}};
}
