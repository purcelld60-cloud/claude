// A Carta do Sul. Os tempos são medidos em segundos ativos e sobrevivem à pausa.
function criarExpedicao({s,p,c,tipo,pode,hora,dia,noite,ganha,xp,avisar,som,salvar,fechar,painel,legenda,virar,faisca,fonteDosEspelhos,praia,preparar}){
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
  const pontes=criarPontes({s,p,v,c,dist,mar,painel,fechar,noite,avisar,legenda,descobrir,som,faisca});
  const carta=Veleiro.cartografo(pontes.canal);
  function reverMar(pranchas){
    pontes.revisar();
    tartarugas.revisar(pranchas);
  }
  const trapiches=criarTrapiches({s,p,v,c,tipo,pode,marcar,carta,reverMar,pontes,bordo,dist,painel,fechar,descobrir,dia,noite,ganha,avisar,legenda});
  const baixios=criarBaixios({s,p,v,c,mar,dist,marcar,salvar,painel,fechar,som,faisca,legenda,noite,descobrir});
  const pesqueiro=()=>baixios.rede()||v.ativo&&!v.corrida&&recifes.find(a=>dist(a)<104);
  const mangue=criarMangue({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite});
  const tartarugas=criarTartarugas({s,p,v,c,dist,mar,painel,fechar,marcar,descobrir,salvar,som,faisca,legenda,noite,avisar});
  const soneca=criarSoneca({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,som,faisca,legenda,noite,avisar});
  const coro=criarCoro({s,p,v,c,mar,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite});
  const estaleiro=criarEstaleiro({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,noite});
  const jubartes=criarJubartes({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,noite});
  const pipa=criarPipa({s,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite,tipo});
  const treino=criarTreino({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite,preparar,tipo});
  const rajada=criarRajada({s,v,c,dist,painel,fechar,marcar,descobrir,ganha,salvar,legenda,som,tipo,noite});
  // Reposiciona só o veleiro se uma ilha nova surgiu no ponto de um save anterior.
  if(!s.mina&&!s.torre&&!pontes.canal(v.x,v.y)){
    const orla=Veleiro.margem(v,mar,656)||proximo();
    Object.assign(v,{x:orla.x,y:orla.y,vx:0,vy:0});
    if(v.ativo){p.x=s.x=v.x;p.y=s.y=v.y}
  }
  // Saves anteriores já conhecem o álbum do Glacê, mas não mediam o tempo.
  const conhecida=i=>!!s.pescados?.[i]||i>=3&&pescado(recifes[i-3]);
  const colecionadas=()=>Pescaria.nomes.filter((_,i)=>conhecida(i)).length;
  const papel=()=>s.feito.segredo17&&!s.semPapel;
  function catalogar(f){
    const i=Pescaria.especie(f),primeira=!conhecida(i);
    const ficha=(s.pescados??={})[i]??={quantidade:0};
    ficha.quantidade++;
    const tempo=max(1,round(f.seg*100));
    ficha.melhor=min(tempo,ficha.melhor||Infinity);
    s.ultimoPeixe=i;
    if(f.recife)registrar(f.recife);
    if(colecionadas()===6&&!s.feito.segredo17)avisar('6/6 • Abra a bolinha no Aquário da turma!',5);
    else if(primeira&&!f.recife)avisar(Pescaria.nomes[i]+' • Aquário da turma '+colecionadas()+'/6',3);
    if(!f.recife)trapiches.visita();
  }
  function bolinha(){
    if(colecionadas()!==6||s.feito.segredo17)return;
    descobrir(17);
    painel('Tudo certo aí, moral?','<small>+12 moedas · +28 XP</small><p>“Tudo certinho, professor!”</p>'+
      '<p>Quando Almiro vira para o quadro, uma bolinha de papel cai no aquário. Da Roça abre a folha e dobra um barquinho. Ele flutua!</p>'+
      '<p>A boia de papel encurta em 25% a espera pela mordida na praia. Você pode trocar de boia no aquário.</p>',
      [['Ver aquário',aquario],['Voltar ao jogo',fechar]]);
    const cv=document.createElement('canvas');cv.width=194;cv.height=92;
    cv.style='width:106px;margin:auto';
    Pescaria.barquinho(cv.getContext('2d'),97,60,0,5.7);
    document.querySelector('#conteudo > div').prepend(cv);
  }
  function aquario(){
    const nomes=Pescaria.nomes,achados=nomes.map((_,i)=>conhecida(i)),total=colecionadas();
    let atual=s.ultimoPeixe??max(0,achados.indexOf(true));
    const op=[];
    if(s.feito.segredo17)op.push([papel()?'Usar boia comum':'Usar boia de papel',()=>{
      s.semPapel=!!papel();salvar();aquario();
    }]);
    else if(total===6)op.push(['Abrir a bolinha de papel',bolinha]);
    op.push(['Diário de bordo',bordo]);
    painel('Aquário da turma','<section id="aquario"><canvas width="1080" height="440"></canvas>'+
      '<div class="fichas"></div><div class="especie"><em></em><small></small></div>'+
      '<p></p><button class="pesqueiro"></button></section><small>'+total+'/6 espécies · '+
      (s.feito.segredo17?(papel()?'Boia de papel · espera 25% menor na praia':'Boia comum'):total===6?'Uma bolinha de papel caiu na água!':'Complete o aquário para descobrir o segredo.')+'</small>',op);
    const el=document.getElementById('aquario'),lista=el.querySelector('.fichas');
    const dicas=[
      'Na praia, lance fora da faixa verde. O lambari belisca a isca a qualquer hora.',
      'Na praia, lance na faixa verde entre 6h e 18h. A barbatana brilha no sol.',
      'Na praia, lance na faixa verde entre 18h e 6h. A listra azul acende no escuro.',
      'No Recife do Sol, fique a bordo. Acompanhe as arrancadas entre os corais.',
      'No Recife da Lua, pesque a bordo a qualquer hora. Siga os arcos longos da cauda.',
      'No Recife das Flores, pesque a bordo. O baiacu para um instante antes de voltar.'
    ];
    const botoes=nomes.map((nome,i)=>{
      const b=document.createElement('button'),cv=document.createElement('canvas');
      cv.width=104;cv.height=74;
      b.setAttribute('aria-label',nome);b.title=nome;
      Pescaria.peixe(cv.getContext('2d'),i,52,37,.2,97);
      b.append(cv);if(achados[i]){const selo=document.createElement('span');selo.textContent='✓';b.append(selo)}
      b.onclick=()=>selecionar(i);lista.append(b);return b;
    });
    function selecionar(i){
      atual=i;
      botoes.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      const ficha=s.pescados?.[i];
      el.querySelector('em').textContent=nomes[i];
      el.querySelector('small').textContent=ficha?'× '+ficha.quantidade+' · Melhor fisgada '+(ficha.melhor/100).toFixed(2).replace('.',',')+' s':achados[i]?'✓ No álbum do Glacê':'Ainda não capturado';
      el.querySelector('p').textContent=dicas[i];
      const destino=recifes[i-3]||trapiches.praiaDoPorto();
      const btn=el.querySelector('.pesqueiro');
      btn.disabled=!destino;
      btn.textContent=destino?'Marcar '+destino.nome:'Sem margem livre';btn.onclick=()=>marcar(destino);
    }
    selecionar(atual);
    Pescaria.aquario(el.querySelector('canvas'),()=>atual,achados);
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
      Pescaria.peixe(cv.getContext('2d'),3+i,50,45,.18,96);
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
  const coordenadas=()=>{s.x=p.x;s.y=p.y;p.correndo=false;p.chao=false};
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
    const m=v.marca;
    const local=m?.costa&&carta.atracou(p,m)&&terra(m.x,m.y)?m:Veleiro.margem(p,terra,48);
    if(local){p.x=local.x;p.y=local.y}
    v.ativo=v.carpa=v.vela=v.embalo=false;v.vx=v.vy=p.vx=p.vy=0;
    v.corrida=null;
    estaleiro.soltar(false);
    pontes.ancorar();
    p.agua=!local;coordenadas();p.chao=!!local;
    preparar();som(170,.26);fechar();
    if(m?.revoada){
      v.marca=null;
      if(local===m){trapiches.entregar();return}
      avisar('Entrega interrompida. Tente de novo junto a um trapiche.');salvar();return;
    }
    avisar(local?'Veleiro ancorado.':'Você está nadando. Use Embarcar para voltar.',2);
  }
  function iniciar(){
    if(dist(portos[0])>113)return;
    if(!v.ativo)embarcar();
    if(!v.ativo)return;
    estaleiro.soltar(false);
    v.corrida={proxima:0,inicio:s.tempo};v.folego=100;v.exausto=false;
    fechar();avisar('Regata do Cacau • cruze as oito boias em 40 s!',2);
  }
  const noturna=()=>noite()&&v.noite!==floor((s.tempo+30)/360);
  const garrafa=()=>garrafas[v.recados||0];
  function alvo(){
    if(treino.ativo())return treino.proxima();
    if(v.corrida)return boias[v.corrida.proxima];
    if(v.busca&&noturna())return garrafa();
    if(v.marca?.nome===Ilhas.folego.nome)return treino.rumo();
    return rajada.seguindo()?rajada.alvo():v.marca;
  }
  function marcar(a,ajuste=false){
    if(!a){fechar();avisar('Sem margem livre no Porto. Retire algumas pranchas.');return}
    if(!ajuste&&a.numero&&v.marca?.revoada&&a.x===v.marca.x&&a.y===v.marca.y){fechar();return}
    if(!ajuste&&treino.ativo())return avisar('Termine a volta antes de marcar outra rota.');
    if(a===Ilhas.folego)a=Ilhas.largada;
    v.marca={x:a.x,y:a.y,nome:a.nome,movel:!!a.movel,trilha:!!a.trilha};
    if(!ajuste)v.busca=false;
    if(a.costa){
      v.marca.costa=a.costa;
      if(a.numero)v.marca.numero=a.numero;
      if(a.revoada)v.marca.revoada=true;
      const d=Pescaria.orla(floor(a.x/16),floor(a.y/16),tipo);
      if(d)v.marca.agua={x:a.x+16*d.dx,y:a.y+16*d.dy};
    }
    if(a.rede)v.marca.baixio=true;
    if(a.tartaruga)v.marca.tartaruga=true;
    if(a.pipa)v.marca.pipa=true;
    if(a.jubarte)v.marca.jubarte=true;
    if(a.socorro)v.marca.socorro=true;
    if(!ajuste){fechar();avisar('Bússola • '+a.nome)}
  }
  function atualizar(dt,dx,dy,teclas,ancorado){
    if(v.ativo){
      if(!ancorado)Veleiro.mover(v,dt,dx,dy,teclas,s.tempo,pontes.canal,5*total(),s.feito.segredo6,s.pet===6,pipa.ativa(),tartarugas.perto());
      else v.vela=v.carpa=v.embalo=false;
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
      }else if(noturna()&&!v.marca?.socorro&&!v.marca?.jubarte&&!v.marca?.tartaruga&&dist(garrafa())<46){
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
    estaleiro.atualizar(dt,teclas,ancorado);
    jubartes.atualizar(dt,teclas,ancorado);
    coro.nadar(dt);
    baixios.nadar(dt,teclas,ancorado);
    pontes.atualizar();
    tartarugas.atualizar(dt,ancorado);
    trapiches.atualizar();
    soneca.atualizar(dt,dx,dy);
    pipa.atualizar(dx,dy);
    mangue.atualizar();
    rajada.atualizar(dt,teclas);
    const m=v.marca;
    if(m&&!m.socorro&&!m.jubarte&&!m.tartaruga&&!m.pipa&&!m.movel&&!m.trilha){
      const raio=pesqueiro()?.nome===m.nome?104:m.nome===Ilhas.espelho.nome?81:m.nome===Ilhas.tesoura.nome?94:54;
      const chegou=m.costa?trapiches.chegou(m):m.baixio?Pescaria.perto(m,p):dist(m)<raio;
      if(chegou){avisar('Chegamos • '+m.nome);v.marca=null}
    }
    if(!p.agua)for(const a of Ilhas.sul){
      if(dist(a)<285&&!s.feito['sul'+a.i]){s.feito['sul'+a.i]=true;xp(30);avisar(a.nome+' • '+rumos[a.i]);salvar()}
    }
    carta.atualizar(p,v.ativo&&!v.marca?.movel&&alvo()===v.marca?v.marca:null);
    if(bola)jogarBola(dt);
    if(treino.ativo())treino.atualizar();
  }
  const naPraia=a=>v.ativo&&a===v.marca&&carta.desembarque();
  function rumo(a){
    const z=carta.pontos()[0];
    return v.ativo&&a===v.marca&&z&&!naPraia(a)?z:a;
  }
  function objetivo(){
    const a=alvo();
    if(treino.ativo())return treino.objetivo();
    if(bola)return 'Copa • '+Math.ceil(bola.fim-s.tempo)+' s · faça um gol!';
    const resgate=estaleiro.objetivo();if(resgate)return resgate;
    if(tartarugas.perto())return tartarugas.objetivo();
    const verso=jubartes.objetivo();if(verso)return verso;
    if(!a||a.nome===Ilhas.soneca.nome){const dica=soneca.objetivo();if(dica)return dica}
    if(v.ativo&&carta.bloqueado(a))return 'Canal fechado • Ponte do Jaglion (B)';
    if(v.ativo&&carta.buscando())return 'Traçando rota…';
    if(!a||a.nome===Ilhas.sinos.nome){const dica=coro.objetivo();if(dica)return dica}
    if(!a||a.pipa){const dica=pipa.objetivo();if(dica)return dica}
    if(!a||a.nome===Ilhas.mangue.nome){
      const luz=mangue.objetivo();if(luz)return luz;
    }
    const dica=rajada.objetivo();
    if(dica&&(!a||a.movel||a.nome===Ilhas.moinho.nome))return dica;
    if(a){
      const nome=v.corrida?'Boia '+(1+v.corrida.proxima)+'/8 · '+Math.ceil(40+s.veleiro.corrida.inicio-s.tempo)+' s':v.busca?'Carta '+(1+(v.recados||0))+'/5':a.nome;
      if(naPraia(a))return a.revoada?'Desembarque • entregar carta':'Desembarque • '+nome;
      return seta(rumo(a),p)+' '+nome+' · '+Math.ceil(dist(a)/8)+' m';
    }
    if(!v.ativo&&dist(Ilhas.folego)<285)return dist(Ilhas.largada)<50?'Volta do Caleb':'Ilha do Fôlego • arco ao sul';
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
    ['Procure a invenção de Kaua à direita do moinho.', 'Quarenta e sete pedaços!', 'Almiro perguntou pelo ventilador da sala. Kaua tinha desmontado tudo em quarenta e sete pedaços.'],
    ['Siga os vaga-lumes do diário até o mangue e escute a estátua.', 'NÃO. ME. CHAMA. DE. SARUÊ!', 'No pátio, as meninas compararam Marco a um filhote de saruê. A turma nunca esqueceu o apelido. O pequeno guia da ilha parece ter gostado dele.'],
    ['Na Ilha do Fôlego, siga as oito bandeiras antes do fim da volta.', 'Cardio, meu filho! CARDIO!', 'Caleb adora mostrar o shape e chamar Da Roça pra treinar. Da Roça ainda estava dolorido do treino de ontem.'],
    ['Reúna as quatro fitas no canal e leve Nikolas ao carretel da Ilha da Pipa.', 'É AERODINÂMICO!', 'Na primeira campanha, Da Roça chama Nikolas de Nariz de Batata. A resposta virou a ideia da carpa de proa.'],
    ['No sul do Recife da Lua, toque os três sinos no ritmo da torcida.', 'OOO REEEIS!', 'Menezes gravava a Copa do Mundo da escola quando o Reis deu um belo drible. O grito no vídeo virou bordão e, na primeira campanha, o chamado do Reeis.'],
    ['Vença os quatro reflexos da fonte ao norte do Cais de Brasa.', 'AURA SUPREMA!', 'Na primeira campanha, Nicolas Carvalho ensaiava discursos no reflexo da fonte de Camacan. Até o trovão da batalha era ele fazendo barulho com a boca.'],
    ['Ouça três versos das jubartes e olhe pela luneta do Borrifo.', 'Da Roça pegou ar!', 'Na primeira campanha, Menezes dizia isso quando Da Roça ficava bravo. Na baía, a baleia também pegou ar. O plâncton acende na esteira do veleiro à noite.'],
    ['Reboque os três botes e leia o bilhete na oficina do estaleiro.', 'Concorda ou sem corda?', 'Na primeira campanha, Miqueias misturava o inglês da aula com os bordões da turma. A resposta desta vez estava nas suas mãos. ALLRIGHT!'],
    ['Na ilha ao norte do Cais da Névoa, vença o dono das pinças.', 'De graça só o cheirinho da loção!', 'Na primeira campanha, Da Roça pede um corte grátis a Davi Costa na Bigodon, a barbearia que o pai do Davi administra. Aqui o aprendiz da casa virou seu companheiro.'],
    ['Recolha as três redes ao sul do Cais da Névoa.', 'Golpe baixo! Eu já sou baixo, pô!', 'Na primeira campanha, Menezes chamou Lucas de Sapo. No baixio, foi só ouvir o nome do lugar para Lucas lembrar da brincadeira.'],
    ['Registre os seis peixes no Aquário da turma e abra o papel que caiu na água.', 'Tudo certo aí, moral?', 'No começo das aulas, as bolinhas de papel voavam sempre que Almiro virava para o quadro. Uma virou a arma de Da Roça na primeira campanha. Aqui, outra virou uma boia.'],
    ['Pesque num trapiche de cinco pranchas e divida o lanche.', 'Fortalece o pai!', 'Igor, o Fiscal do Lanche, acabava de comer e já pedia um pedaço do lanche dos colegas. Até o pelicano do Porto aprendeu o bordão.'],
    ['Leve o convite de um trapiche a outro pelo mar.', 'OPESTY!', 'Na primeira campanha, o grito de Aica numa comemoração pegou entre os colegas. Menezes juntou o bordão à torcida da Copa.'],
    ['Siga os pontos de luz e acenda os três lampiões na Ilha da Soneca.', 'Dedé Fumacinha', 'Na turma, Dedé parecia viver no meio da fumaça, sempre com sono. Até a coruja da ilha aprendeu a responder como ele.'],
    ['Atravesse devagar os três círculos do Jardim das Tartarugas.', 'Allef Sem Freio', 'Na turma, era a zoação que o Allef não sabia frear. “Passou do ponto, Allef!” “É resenha, pô!” Aqui no recife até ele aprendeu a ir devagar.'],
    ['Cruze de veleiro uma ponte móvel construída por você.', 'JAGLION!!!', 'Amanda apareceu com um casaco de onça. Da Roça era o leão da história. Juntando os dois, a turma descobriu o jaglion. No arquipélago, o filhote virou guardião das pontes de Kaua.']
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
      const margem=praia();
      if(margem)op.push(['Pescar na praia',()=>{fechar();margem()}]);
      op.push(['Aquário da turma · '+colecionadas()+'/6',aquario]);
      op.push(['Rotas dos trapiches',trapiches.rotas]);
      op.push(['Ponte do Jaglion',()=>pontes.diario(trapiches.revisar)]);
      op.push([s.feito.segredo21?'✓ Jardim das Tartarugas':'Jardim das Tartarugas',tartarugas.diario]);
      op.push([s.feito.segredo20?'✓ Luz da coruja':'Ilha da Soneca',soneca.diario]);
      op.push([s.feito.segredo18?'✓ Fiscal do trapiche':'O fiscal do trapiche',trapiches.abrir]);
      op.push([s.feito.segredo16?'✓ Arraia de Jade':'As asas do baixio',baixios.diario]);
      op.push([s.feito.segredo15?'✓ Rei Bigode':'O rei das tesouras',()=>{
        painel('O rei das tesouras','<small>Ilha da Tesoura • '+(s.feito.tempoBigode?'Recorde de '+(s.feito.tempoBigode/100).toFixed(2).replace('.',',')+' s':'Ganhe um novo companheiro')+'</small><p>Parta do Cais da Névoa, a leste da Serra da Fumaça. Pilote para o norte até a ilha das flores. Desembarque e siga a trilha até os dois postes listrados.</p>',
          [['Marcar a tesoura',()=>marcar(Ilhas.tesoura)]]);
      }]);
      op.push([s.feito.segredo14?'✓ Velas do estaleiro':'Aula de salvamento',estaleiro.diario]);
      op.push([s.feito.segredo13?'✓ Baía das jubartes':'O canto das jubartes',jubartes.diario]);
      op.push([s.feito.segredo12?'✓ Fonte dos Espelhos':'Fonte dos Espelhos',()=>{
        painel('Fonte dos Espelhos','<small>'+Object.keys(s.reflexos||{}).length+'/4 reflexos vencidos</small><p>Do Cais de Brasa, a leste da Caldeira do Topete, pilote para nordeste até a praia. A fonte fica no centro da ilha.</p><p>O primeiro reflexo é de Marcos. Os outros aparecem quando você vence cada guardião na história.</p>',
          [['Marcar a fonte',()=>marcar(Ilhas.espelho)]]);
      }]);
      op.push([s.feito.segredo11?'✓ Golfinho da baía':'O coro da torcida',coro.diario]);
      op.push([s.feito.segredo10?'✓ Carpa de proa':'A aposta do Batatão',pipa.diario]);
      op.push([s.feito.segredo9?'✓ Volta do Caleb':'Volta do Caleb',treino.diario]);
      op.push([s.feito.segredo8?'✓ Guia do mangue':'Luzes do mangue',mangue.diario]);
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
    if(treino.ativo())return ['Interromper volta',treino.interromper];
    if(bola)return ['Chutar',chutar];
    if(!v.ativo&&!s.feito.segredo0&&dist({x:534,y:218})<21)return ['Olhar sob a mesa',()=>descobrir(0)];
    if(v.ativo)return ['Desembarcar',desembarcar];
    if(!p.agua&&dist(Ilhas.pipa)<54)return ['Usar carretel',pipa.carretel];
    if(!p.agua&&(dist(Ilhas.largada)<50||dist(Ilhas.folego)<40))return ['Treinar com Caleb',treino.desafio];
    if(!p.agua&&dist(Ilhas.estaleiro)<81)return ['Ler bilhete',estaleiro.bilhete];
    if(!p.agua&&dist(Ilhas.borrifo)<72)return ['Olhar pela luneta',jubartes.mirante];
    if(!p.agua&&dist(Ilhas.espelho)<81)return ['Ver reflexos',fonteDosEspelhos];
    const coruja=soneca.contexto();if(coruja)return coruja;
    const sino=coro.contexto();if(sino)return sino;
    const toca=mangue.contexto();if(toca)return toca;
    const norte=rajada.contexto();if(norte)return norte;
    if(dist(ilha)<67)return ['Falar com o chef',confeiteiro];
    for(const a of Ilhas.sul)if(dist(a)<73||a.i===0&&dist({x:a.x,y:a.y-70})<60)return [rumos[a.i],()=>memoria(a)];
    if(perto()||dist(v)<52||mar(p.x,p.y))return ['Embarcar',embarcar];
  }
  function decoracao(lista,cx,cy,w,h,t){
    const dentro=(a,r=80)=>a.x>cx-r&&a.x<cx+w+r&&a.y>cy-r&&a.y<cy+h+r;
    pontes.desenhar(dentro,t);
    tartarugas.desenhar(dentro,t);
    baixios.desenhar(dentro,t);
    soneca.cenario(lista,t);
    if(v.ativo)Veleiro.trilha(c,p,carta.pontos(),t);
    if(dentro(Ilhas.tesoura,175)){
      const {x,y}=Ilhas.tesoura;
      lista.push([y-12,()=>{
        for(const d of [-1,1])Mundo.poste(c,x+93*d,y-14,t);
        Animacao.bigode(c,x+12*sin(t),y-14,t*.75,.78,p.x>x?1:-1);
        legenda(x,y-118,s.feito.segredo15?'Rei Bigode • ✓':'Rei Bigode');
      }]);
    }
    estaleiro.desenhar(lista,dentro,t);
    jubartes.desenhar(lista,dentro,t);
    coro.desenhar(lista,dentro,t);
    pipa.desenhar(lista,dentro,t);
    treino.desenhar(lista,dentro,t);
    mangue.desenhar(lista,dentro,t);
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
        oval(c,x,y+1,32,8,'#1a384473');
        if(especies()===3&&!s.feito.segredo4)luz(c,x,y-28,74,'#ffdf66b8');
        Arte.animar(c,'confeiteiro',0,t*.66,x,y+5,74);
        legenda(x,y-74,s.feito.segredo4?'Chef do Glacê':'Bolo de sapo • '+especies()+'/3');
      }]);
    }
    if(dentro({x:533,y:218}))lista.push([215,()=>Arte.por(c,'destinos',3,527,216,51)]);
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
    if(!v.ativo&&dentro(v))Veleiro.desenhar(c,v,t,noite(),undefined,s.tempo);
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
  function guia(t,ancorado){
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
    mangue.luzes(t);treino.luzes(t);
    // Uma única camada emissiva preserva as cores dos retratos ao anoitecer.
    if(dist(Ilhas.espelho)<850){
      const {x,y}=Ilhas.espelho;
      if(noite())luz(c,x,y-47,155,'#75eeff62');
      Mundo.fonte(c,x,y,t,s.reflexos,p.y<y+17&&p.y>y-124&&abs(p.x-x)<68);
      legenda(x,y-136,'Fonte dos Espelhos • '+Object.keys(s.reflexos||{}).length+'/4');
    }
    if(noite()&&dist(Ilhas.tesoura)<680){
      const {x,y}=Ilhas.tesoura;
      for(const d of [-1,1])luz(c,x+93*d,y-102,115,'#ffc66a96');
    }
    estaleiro.luzes();
    jubartes.luzes(t);
    baixios.luzes(t);
    coro.marAberto();
    soneca.luzes(t);
    tartarugas.luzes(t);
    trapiches.desenhar(t,ancorado);
    const m=v.marca;
    if(m?.costa&&alvo()===m&&!carta.bloqueado(m)&&dist(m)<540){
      c.save();c.translate(m.x,m.y);
      const {q,o}=pincel(c);
      o(0,0,12+sin(4*t)*2,9,'#ffda5544','#ffef97',1.8);
      c.translate(0,-34+sin(4*t)*3);
      q('M-7 -6L0 -3 7 -6 0 5Z','#fff19e','#633a23',1.5);
      c.restore();
    }
    if(v.ativo)Veleiro.desenhar(c,v,t,noite(),ancorado?undefined:s.h,s.tempo);
    pontes.luzes(t);
    trapiches.acompanhar(t);
    pipa.luzes(t);
    mangue.bordo(t);
    rajada.sobreMar(t);
    const a=alvo();if(!a||carta.bloqueado(a)||dist(a)<(a.tartaruga?110:a.movel?97:48)||a.socorro&&dist(a)<78||a.jubarte&&dist(a)<116)return;
    const r=rumo(a),ang=atan2(r.y-p.y,r.x-p.x);
    c.save();c.translate(p.x,p.y-(v.ativo?30:17));c.rotate(ang);
    c.translate(70+sin(t*4)*3,0);
    luz(c,0,0,15,'#ffd454bb');
    pincel(c).q('M-6 -8L9 0 -6 8 -3 0Z','#fff19e','#633a23',1.6);
    c.restore();
  }
  trapiches.revisar();
  return {v,trapiches,pontes,tartarugas,rotaMar:carta.pontos,atualizar,pesqueiro,catalogar,papel,baixios,comGolfinho:coro.acompanha,emRefugio:()=>dist(Ilhas.soneca)<345||dist(Ilhas.tesoura)<385||dist(Ilhas.estaleiro)<330||dist(Ilhas.borrifo)<310||dist(Ilhas.espelho)<351||dist(Ilhas.sinos)<315||dist(Ilhas.pipa)<215||dist(Ilhas.folego)<305||dist(ilha)<275||dist(Ilhas.moinho)<262||dist(Ilhas.mangue)<275,toqueMangue:mangue.toque,tocando:mangue.tocando,descobrir,album,embarcar,desembarcar,decoracao,guia,objetivo,bordo,contexto,alvo,marcar,rumos,
    treinando:treino.ativo,emPartida:()=>!!bola||treino.ativo(),chutar,perto,emAgua:()=>mar(p.x,p.y),cancelar(){estaleiro.soltar(false);v.ativo=false;v.corrida=null;bola=null;delete v.treino}};
}

// A rota é opcional. O navegador pode trocar de destino sem perder os enxames.
function criarMangue({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite}){
  const {sin,cos,PI,hypot,floor,min}=Math;
  const {pincel,oval,luz,sorte}=Paisagem;
  const ilha=Ilhas.mangue,{x,y}=ilha;
  const enxames=[[941,104],[1195,69],[1312,-88]].map(([x,y],i)=>({x,y,nome:'Pirilampos '+(i+1)+'/3',trilha:true}));
  const lampioes=[{x:x-85,y:y+39},{x,y:y+94},{x:x+85,y:y+39}];
  const cores=['#62ffec','#ffce57','#ffa4ec'],notas=[392,493.88,587.33],melodia=[1,0,2,1];
  const coletados=()=>s.feito.pirilampos||0;
  const proximo=()=>enxames[coletados()]||ilha;
  const livre=()=>!v.ativo&&!s.carro.dentro&&!p.agua&&dist(ilha)<139;
  const acordado=()=>!!s.feito.segredo8;
  const tocando=()=>s.feito.ouviu&&!acordado()&&livre();
  let inicio=null,pulso=-1,aceso=-1,ate=0;
  function diario(){
    const a=proximo();
    const texto=acordado()?'O filhote voltou para casa. Abra Pets para viajar com ele. Quando o veleiro recupera o fôlego, o saruê dobra o ritmo da recuperação.':
      a===ilha?'O caminho está iluminado. Desembarque e escute a estátua no centro do mangue.':
      'Marco desenhou um bichinho na areia. O desenho espirrou! Um filhote perdeu o caminho da toca.<p>Embarque no primeiro cais e atravesse os três círculos de vaga-lumes com o veleiro. Eles vão seguir você até o mangue, mesmo de dia.</p>';
    painel('Luzes do mangue','<small>'+coletados()+'/3 enxames reunidos</small><p>'+texto+'</p>',
      [[a===ilha?'Marcar o mangue':'Seguir os vaga-lumes',()=>marcar(a)]]);
  }
  function brilhar(i){
    aceso=i;ate=s.tempo+.49;
    som(notas[i],.43,'sine',notas[i],.1);
    som(notas[i]*2,.2,'sine',notas[i]*2,.021);
  }
  function ouvir(){
    if(acordado()||coletados()<3)return diario();
    painel('Canção da toca','Veja e ouça os quatro sinais. Depois repita a ordem tocando nos lampiões. No teclado, caminhe até cada um e aperte E. Você pode ouvir de novo na estátua.<p>O filhote já reconheceu '+(s.feito.eco||0)+' de 4 notas.</p>',
      [['Ouvir a canção',()=>{
        fechar();inicio=s.tempo+.42;pulso=-1;aceso=-1;
        s.feito.ouviu=true;avisar('',0);salvar();
      }]]);
  }
  function responder(i){
    if(inicio!==null)return;
    if(!s.feito.ouviu||acordado())return ouvir();
    const n=s.feito.eco||0;
    if(melodia[n]!==i){
      s.feito.eco=0;aceso=-1;som(220,.3,'triangle',112);
      avisar('Quase! Comece na primeira nota ou ouça de novo.',2);salvar();return;
    }
    brilhar(i);s.feito.eco=n+1;
    faisca(lampioes[i].x,lampioes[i].y-27,cores[i],12);
    if(n+1<melodia.length){salvar();return}
    if(!s.adotados.includes(6))s.adotados.push(6);
    descobrir(8);
    painel('O pequeno guia','O filhote sai da toca. “Viu, Marco? Ele só atende quando a gente canta!”<p>O saruê entrou em Pets. A bordo, ele dobra a recuperação do fôlego da vela. Você pode manter seu companheiro atual.</p>',
      [['Levar o saruê',()=>{s.pet=6;fechar()}],['Deixar na toca',fechar]]);
  }
  function toque(a,executar=true){
    if(!livre()||acordado()||coletados()<3)return false;
    const i=lampioes.findIndex(z=>hypot(z.x-a.x,z.y-24-a.y)<29);
    if(i<0)return false;
    if(executar)responder(i);
    return true;
  }
  function contexto(){
    if(!livre())return;
    const i=lampioes.findIndex(z=>dist(z)<32);
    if(i>=0&&s.feito.ouviu&&!acordado())return [inicio!==null?'Escute…':'Tocar lampião '+(i+1),()=>responder(i)];
    if(dist(ilha)<57)return [acordado()?'Guia do mangue':coletados()<3?'Rastro de luz':tocando()?'Ouvir de novo':'Ouvir a estátua',ouvir];
  }
  function atualizar(){
    if(v.marca?.trilha&&v.ativo&&!v.corrida&&!v.busca){
      const a=proximo();
      if(a!==ilha&&dist(a)<54){
        const n=coletados()+1;s.feito.pirilampos=n;
        som(340+n*110,.38,'sine',940);faisca(p.x,p.y-8,'#ffec79',24);
        const alvo=proximo();
        v.marca={...alvo};
        avisar(n===3?'Desembarque no mangue e procure a estátua.':n+'/3 • siga a próxima luz!',1.6);salvar();
      }
    }
    if(inicio===null)return;
    if(!livre()){inicio=null;return}
    const i=floor((s.tempo-inicio)/.86);
    if(i>=melodia.length){inicio=null;return}
    if(i>=0&&i!==pulso){pulso=i;brilhar(melodia[i])}
  }
  function objetivo(){
    if(!livre())return;
    if(acordado())return ilha.nome;
    if(coletados()<3)return 'Procure a estátua';
    if(inicio!==null)return pulso<0?'Escute…':'Nota '+(pulso+1)+'/4 · lampião '+(melodia[pulso]+1);
    if(s.feito.ouviu)return 'Repita a canção · '+(s.feito.eco||0)+'/4';
    return 'Ouça a estátua';
  }
  function inseto(u,z,tam,t){
    luz(c,u,z,1.55*tam,'#ffe243ac');
    c.save();c.translate(u,z);c.rotate(.28*sin(t*8));
    Arte.animar(c,'pirilampo',0,t*2.7,0,tam*.6,tam*1.2);c.restore();
  }
  function bordo(t){
    if(!v.ativo)return;
    if(s.pet===6){
      const d=cos(v.angulo)<0?-1:1;
      Arte.repouso(c,'pets',v.folego<100&&!v.embalo?43:36,p.x+23*cos(v.angulo),p.y-3+sin(t*3)*2+10*sin(v.angulo),16,d,t);
    }
    if(!v.marca?.trilha||v.corrida||v.busca)return;
    const a=proximo();
    if(dist(a)<485){
      const {o}=pincel(c);
      c.save();c.translate(a.x,a.y);c.setLineDash([8,5]);c.lineDashOffset=-t*14;
      o(0,0,54,54,'#caff6d30','#fff7a0',2);c.restore();
      for(let j=0;j<8;j++){
        const f=t+j*PI/4;
        inseto(a.x+48*cos(f),a.y+45*sin(f),9,t+j);
      }
      inseto(a.x,a.y-23+6*sin(t*3),27,t);
    }
    for(let j=0;j<coletados();j++){
      const f=t*2+j*2.1;
      inseto(p.x+42*cos(f),p.y-20+21*sin(f),12,t+j);
    }
  }
  function desenhar(lista,dentro,t){
    if(!dentro(ilha,424))return;
    const {o}=pincel(c);
    // Plantas flutuantes no contorno, com a mesma curva de maré das praias.
    for(let j=0;j<19;j++){
      const ang=j*PI*2/19,raio=Ilhas.borda(ilha,ang)*16+1.8;
      const u=x+ilha.ru*raio*cos(ang),z=y+ilha.rv*raio*sin(ang);
      const largura=28+27*sorte(j+18);
      c.save();c.translate(u,z+1.5*sin(t*1.8+j));c.scale(1,.61);
      Arte.por(c,'pets',48,0,largura*.42,largura,j%2?1:-1);c.restore();
    }
    for(let j=0;j<26;j++){
      const a=j*2.4,r=.67+.13*sorte(j+3),u=x+235*r*cos(a),z=y+174*r*sin(a);
      if(Math.abs(u-x)<46&&z>y||Math.abs(z-y-25)<22)continue;
      lista.push([z,()=>{
        oval(c,u,z,19,5,'#0b352654');
        c.save();c.translate(u,z+2);c.rotate(.043*sin(2*t+j));
        Arte.por(c,'pets',46,0,0,21+23*sorte(j+8),j%2?-1:1);c.restore();
      }]);
    }
    lista.push([y-46,()=>{
      oval(c,x+64,y-47,44,8,'#10342d63');
      Arte.por(c,'pets',45,x+64,y-45,83);
      if(s.pet!==6)Arte.repouso(c,'pets',acordado()?40:41,x+68,y-49,acordado()?26:16,-1,t);
    }]);
    lista.push([y,()=>{
      c.save();if(p.y<y&&p.y>y-77&&Math.abs(p.x-x)<36)c.globalAlpha=.4;
      oval(c,x,y,40,10,'#15352977');Arte.por(c,'pets',49,x,y+3,69);c.restore();
      if(dist(ilha)>145)legenda(x,y-75,ilha.nome);
      else if(!acordado()&&inicio===null)legenda(x,y-78,coletados()<3?'?':'♫','#fff3a2');
    }]);
    for(const [i,a] of lampioes.entries()){
      const forte=aceso===i&&s.tempo<ate;
      lista.push([a.y,()=>{
        oval(c,a.x-7,a.y,19,4,'#09353052');
        Arte.altura(c,'pets',47,a.x-2,a.y,53);
        if(forte)o(a.x,a.y-25,25,25,cores[i]+'99','#fff9cd',2);
        if(!acordado())legenda(a.x,a.y-57,(forte?'♫ ':'')+(i+1),cores[i]);
      }]);
    }
  }
  function luzes(t){
    if(dist(ilha)>520)return;
    for(const [i,a] of lampioes.entries()){
      const forte=aceso===i&&s.tempo<ate;
      luz(c,a.x,a.y-25,forte?81:41,cores[i]+(forte?'ff':'88'));
      if(forte)inseto(a.x,a.y-44,19,t);
    }
    if(acordado()||inicio!==null)luz(c,x,y-28,58,'#7dffbcaa');
    for(let j=0;j<(noite()?26:8);j++){
      const u=x+(sorte(j*5)-.5)*375+17*cos(t+j),z=y+247*(sorte(j*11)-.5)+13*sin(t+j);
      luz(c,u,z,13,'#fff56685');oval(c,u,z,1.6,1.6,'#fff5a6');
    }
  }
  return {diario,atualizar,objetivo,contexto,toque,tocando,desenhar,luzes,bordo};
}

// Caleb e o shape (referência "caleb" da campanha 1). Volta cronometrada em tempo de jogo.
function criarTreino({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite,preparar,tipo}){
  const {sin,cos,PI,round,min,max,floor,hypot}=Math;
  const {folego:ilha,pista,largada}=Ilhas,{x,y}=ilha;
  const {oval,luz,sorte,pincel}=Paisagem;
  const pontos=Array.from({length:8},(_,i)=>{
    const a=PI*(i+1)/4;
    return {x:x-round(pista.rx*sin(a)),y:y+round(pista.ry*cos(a)),nome:'Bandeira '+(i+1)};
  });
  const limite=14;
  const ativo=()=>!!v.treino;
  const proxima=()=>pontos[v.treino.indice];
  const tempo=()=>s.tempo-v.treino.inicio;
  const segundos=t=>t.toFixed(2).replace('.',',')+' s';
  const melhor=()=>v.voltas?.[s.h];
  const recorde=()=>melhor()?'Sua melhor volta nesta classe levou '+segundos(melhor().tempo)+'. A silhueta azul repete esse percurso.':'Complete uma volta para gravar sua corrida nesta classe.';
  // Quem sai do porto inicial contorna a Mata do Lápis pelo canal sul.
  // A bússola só indica o caminho. A vela e o leme continuam nas mãos do jogador.
  const canal=[{x:1350,y:782,nome:'Canal sul'},{x:2380,y:782,nome:'Ponta da Mata'}];
  function rumo(){
    if(v.ativo&&p.y> -150){
      if(p.x<1320&&p.y<720)return canal[0];
      if(p.x<2300&&(p.y>595||p.x<2170))return canal[1];
    }
    return largada;
  }
  function diario(){
    painel('Volta do Caleb','<small>Ilha do Fôlego · 8 bandeiras</small><p>Pilote pelo canal ao sul da Mata do Lápis. Dobre ao norte depois do segundo cais e desembarque na praia do arco vermelho.</p><p>'+recorde()+'</p>',
      [['Marcar pista',()=>marcar(largada)]]);
  }
  function desafio(){
    painel('A volta do Caleb','<small>Treino de '+Armaduras.classes[s.h]+'</small><p>“Olha esse shape, Da Roça! Bora treinar comigo hoje.”</p>'+
      '<p>Comece pela esquerda. Passe pelas oito bandeiras acesas em até 14 segundos. Segure Shift ou Correr. O relógio só começa quando você se mover.</p><em>'+recorde()+'</em>',
      [['Ir para a largada',iniciar],['Agora não',fechar]]);
  }
  function iniciar(){
    preparar();
    v.busca=false;v.marca=null;
    Object.assign(p,{x:largada.x,y:largada.y,face:'w',vx:0,vy:0,correndo:false});
    s.x=p.x;s.y=p.y;
    v.treino={inicio:null,indice:0,trilha:[]};
    fechar();avisar('Siga para a esquerda • Shift ou Correr',2);
  }
  function parar(){
    delete v.treino;
    fechar();avisar('Treino encerrado. Volte ao arco para recomeçar.');
  }
  function interromper(){
    painel('Pausar treino','A volta está pausada.',[['Continuar',fechar],['Sair da pista',parar]]);
  }
  function objetivo(){
    const r=v.treino;
    return 'Bandeira '+(r.indice+1)+'/8 · '+(r.inicio===null?'Mova para iniciar':segundos(max(0,limite-tempo())));
  }
  function atualizar(){
    const r=v.treino;
    if(r.inicio===null){
      if(!p.vx&&!p.vy)return;
      r.inicio=s.tempo;
    }
    const t=tempo();
    if(t>limite||dist(ilha)>285||p.agua){
      delete v.treino;salvar();
      painel(t>limite?'Tempo esgotado':'Fora da pista','Você passou por '+r.indice+' de 8 bandeiras. Seu recorde continua salvo.',
        [['Tentar de novo',iniciar],['Encerrar',fechar]]);
      return;
    }
    // Uma amostra a cada décimo de segundo. Limite de 141 por herói.
    if(r.trilha.length<=floor(t*10))r.trilha.push([round(p.x-x),round(p.y-y),p.face,+p.correndo]);
    const alvo=proxima();
    if(dist(alvo)>32)return;
    faisca(alvo.x,alvo.y-12,'#ffde64',15);som(330*2**(r.indice/8),.17);
    if(++r.indice<8){salvar();return}
    const bateu=!melhor()||t<melhor().tempo;
    if(bateu){
      v.voltas??={};v.voltas[s.h]={tempo:t,trilha:r.trilha};
    }
    delete v.treino;
    const primeira=!s.feito.segredo9;
    if(primeira)descobrir(9);
    salvar();
    painel(bateu?'Novo recorde!':'Volta completa','<small>8 de 8 · '+segundos(t)+'</small><p>“Cardio, meu filho! CARDIO!”</p>'+
      '<p>'+(primeira?'Caleb deixou a medalha no álbum da turma. Você ganhou 28 XP e 12 moedas.':recorde())+'</p>',
      [['Correr de novo',iniciar],['Voltar à ilha',fechar]]);
  }
  function rival(){
    if(!melhor()||v.treino.inicio===null)return;
    const t=tempo(),{trilha}=melhor();
    if(t>melhor().tempo)return;
    const i=min(floor(t*10),trilha.length-1),a=trilha[i],b=trilha[i+1]||a,f=t*10-i;
    const u=x+a[0]+(b[0]-a[0])*f,z=y+a[1]+(b[1]-a[1])*f;
    c.save();c.globalAlpha=.57;luz(c,u,z-15,33,'#7bfeff');
    const mov=a[0]!==b[0]||a[1]!==b[1];
    Armaduras.vestir(c,s.h,u,z,t,a[2],mov,0,0,.62,t*(a[3]?3.2:2.5),t,!!a[3]);
    c.restore();
    oval(c,u,z,10,2,'#73ffffb3');
  }
  function desenhar(lista,dentro,t){
    if(!dentro(ilha,455))return;
    const {o,q}=pincel(c);
    const escuro=noite();
    for(let j=0;j<105;j++){
      const a=j*2.4,r=j%3===0?.25+.35*sorte(j):1.32+.48*sorte(j+52);
      const u=x+cos(a)*pista.rx*r,z=y+sin(a)*pista.ry*r;
      if(tipo(floor(u/16),floor(z/16))!=='terra'||hypot(u-x,z-y)<63||Math.abs(u-x)<35&&z>y)continue;
      lista.push([z,()=>{
        c.save();c.translate(u,z);c.rotate(.09*sin(2*t+j));
        Arte.por(c,'mata',[11,12,13,14,6,7][j%6],0,0,14+22*sorte(j*9),j%2?-1:1);c.restore();
      }]);
    }
    Mundo.rosa(c,x,y,.63);
    lista.push([y,()=>{
      oval(c,x,y,24,5,'#22274452');
      Animacao.caleb(c,x,y,t,ativo());
      legenda(x,y-75,'Caleb');
    }]);
    for(let i=0;i<pontos.length;i++){
      const a=pontos[i],ativa=ativo()&&i===v.treino.indice;
      const cor=ativa?'#fff376':ativo()&&i<v.treino.indice?'#58ffe2':'#ff7652';
      if(ativa){
        luz(c,a.x,a.y,50,'#ffe255a8');
        o(a.x,a.y,31,21,null,'#fffbd9',2.2);
        for(let k=0;k<10;k++){
          const f=(t+k/10)%1;
          o(a.x+cos(k*1.9)*27,a.y+sin(k*1.9)*14-27*f,1.6-f,1.7-f,'#fff7af');
        }
      }
      const u=a.x+(a.x-x)*.22,z=a.y+(a.y-y)*.27;
      if(i===7){
        lista.push([a.y,()=>{
          Natureza.portico(c,a.x,a.y,t,escuro);
          if(!ativo())legenda(a.x,a.y-80,'Volta do Caleb');
        }]);
      }else lista.push([z,()=>Natureza.bandeira(c,u,z,i+1,t,cor,ativa||escuro)]);
    }
    if(ativo())lista.push([y+250,rival]);
    for(let j=0;j<23;j++){
      const f=(t*.125+sorte(j*79))%1;
      const u=x+440*(sorte(j)-.5)+92*f-43,z=y-176+350*f+13*sin(t+j);
      c.save();c.translate(u,z);c.rotate(t*2+j);c.globalAlpha=sin(PI*f);
      q('M-3 0Q-1 -4 4 0Q0 3 -3 0',j%3?'#fff7c2':'#ff9184');c.restore();
    }
  }
  // A luz das lanternas vem depois do filtro noturno.
  function luzes(t){
    if(!noite()||dist(ilha)>760)return;
    luz(c,x,y,74,'#ffd05f39');
    for(const d of [-1,1])luz(c,x+d*24,largada.y-39,43,'#ffb44879');
    for(const a of pontos){
      const acesa=ativo()&&a===proxima();
      luz(c,a.x,a.y-12,acesa?62:44,acesa?'#ffde6684':'#ffb8674b');
      if(acesa)pincel(c).o(a.x,a.y,30+sin(t*4),21,null,'#fffbcf',2);
    }
  }
  return {ativo,proxima,rumo,diario,desafio,interromper,objetivo,atualizar,desenhar,luzes};
}

// A provocação e a resposta são da referência "batata" da primeira campanha.
// O trajeto é opcional. O jogador pode trocar de missão e retomar no último aro.
function criarPipa({s,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite,tipo}){
  const {atan2,cos,sin,floor,PI,hypot}=Math;
  const {pincel,oval,luz,sorte}=Paisagem;
  const ilha=Ilhas.pipa,{x,y}=ilha;
  const aros=[[1090,454],[1480,755],[1980,798],[2435,780]].map(([x,y],i)=>({
    x,y,nome:'Aro '+(i+1)+'/4',pipa:true,angulo:i<2?PI/4:0
  }));
  const n=()=>s.feito.aros||0;
  const proximo=()=>aros[n()]||ilha;
  const seguindo=()=>v.marca?.pipa&&!v.corrida&&!v.busca;
  const ativa=()=>s.feito.segredo10&&!v.recolhida;
  const alinhado=a=>cos(v.angulo-a.angulo)>.62;
  function diario(){
    const op=[[n()===4?'Marcar ilha':'Seguir os aros',()=>marcar(proximo())]];
    if(s.feito.segredo10)op.unshift([ativa()?'Guardar pipa':'Soltar pipa',()=>{
      v.recolhida=!v.recolhida;fechar();
      avisar(ativa()?'Pipa no alto • menos resistência de proa':'Pipa guardada');
    }]);
    const dica=n()<4?'Saia do Cais de Edilson. Cruze os dois primeiros aros rumo a sudeste e os outros dois para leste. Segure Vela ou Espaço enquanto pilota pelos círculos. Solte para recuperar o fôlego.':
      s.feito.segredo10?'A pipa reduz a resistência do vento de frente enquanto a vela está aberta. Você pode guardar ou soltar a pipa aqui.':
        'Desembarque na Ilha da Pipa e leve Nikolas até o carretel na praça.';
    painel('A aposta do Batatão','<small>'+n()+'/4 fitas de vento</small><p>“Se esse nariz é tão bom de vento, prova!” Menezes deixou quatro fitas no canal.</p><p>'+dica+'</p>',op);
  }
  function atualizar(dx,dy){
    if(!seguindo()||!v.ativo||n()>=4)return;
    const a=proximo();
    // A curva da proa, o leme e o deslocamento precisam concordar.
    const projeta=(u,z)=>u*cos(a.angulo)+z*sin(a.angulo);
    if(dist(a)>62||!alinhado(a)||!v.vela||projeta(dx,dy)<.6*hypot(dx,dy)||projeta(v.vx,v.vy)<65)return;
    s.feito.aros=n()+1;
    v.folego=Math.min(100,v.folego+32);
    v.marca={...proximo()};
    faisca(a.x,a.y-16,'#99ffef',25);som(320+n()*110,.35,'triangle',1150);
    avisar(n()===4?'Quatro fitas! Desembarque na Ilha da Pipa.':n()+'/4 fitas • fôlego renovado',1.3);
    salvar();
  }
  function objetivo(){
    if(seguindo()&&v.ativo&&dist(proximo())<115){
      if(!alinhado(proximo()))return n()<2?'Vire a sudeste':'Vire para leste';
      if(v.exausto)return 'Solte a vela para recuperar fôlego';
      return 'Aro '+(n()+1)+'/4 • segure Vela';
    }
    if(!v.ativo&&dist(ilha)<190&&n()===4&&!s.feito.segredo10)return s.h===2?'Puxe a linha na praça':'Troque para Nikolas';
  }
  function carretel(){
    if(n()<4||s.feito.segredo10)return diario();
    if(s.h!==2)return painel('As quatro fitas','“Esse nó aqui só o Batatão sabe dar.”<p>Escolha Nikolas no retrato ou aperte 3. Depois use o carretel de novo.</p>',[['Voltar',fechar]]);
    painel('Ô NARIZ DE BATATA!','Menezes puxa a última fita. A carpa mergulha de bico na areia. Nikolas ajeita a linha bem na ponta do nariz e grita…',[
      ['É AERODINÂMICO!',()=>{
        if(s.feito.segredo10)return fechar();
        descobrir(10);faisca(x,y-42,'#f8eb87',40);
        painel('Carpa de proa','A pipa ganhou altura! Enquanto a vela estiver aberta, ela corta a resistência do vento contrário. Use o diário de bordo para guardá-la.<p>+12 moedas · +28 XP</p>',[['Voltar ao mar',fechar]]);
      }]
    ]);
  }
  function desenhar(lista,dentro,t){
    const {q,o,r,g}=pincel(c);
    if(seguindo()&&dentro(proximo(),155)){
      const a=proximo(),pronto=alinhado(a)&&v.vela,cor=pronto?'#86fff3':'#ffda67';
      c.save();c.translate(a.x,a.y);
      luz(c,0,0,83,cor+'83');
      o(0,0,62,62,'#08618555','#12485a',5);
      o(0,0,62,62,null,cor,3);
      c.rotate(a.angulo);
      for(const d of [-1,1]){
        c.save();c.translate(0,57*d);
        o(0,0,11,7,'#163d4d',cor,1.6);
        q('M-7 -4L7 4M-7 4L7 -4',null,cor,2);c.restore();
      }
      for(let k=0;k<3;k++){
        const f=(t*.91+k/3)%1;
        c.save();c.globalAlpha=sin(PI*f);c.translate(f*88-47,0);
        q('M-6 -17L12 0 -6 17 -11 14 1 0 -11 -14Z',cor,'#134153',1.2);c.restore();
      }
      c.restore();
      legenda(a.x,a.y-70,a.nome+' • '+(n()<2?'sudeste':'leste'),cor);
    }
    if(!dentro(ilha,360))return;
    Mundo.rosa(c,x,y,.63);
    for(let i=0;i<60;i++){
      const u=x+310*(sorte(11*i)-.5),z=y+326*(sorte(7*i)-.5);
      if(Math.abs(u-x)<46||Math.abs(z-y)<32||tipo(floor(u/16),floor(z/16))!=='terra')continue;
      lista.push([z,()=>{
        c.save();c.translate(u,z);c.rotate(.12*sin(2.5*t+i));Arte.por(c,'mata',[11,13,6,7,14][i%5],0,0,15+14*sorte(i+27));c.restore();
      }]);
    }
    // As fitas da travessia aparecem no carretel uma a uma.
    lista.push([y,()=>{
      c.save();c.translate(x,y);oval(c,1,1,31,6,'#11223663');
      for(const d of [-1,1]){
        r(d*13-3,-25,6,25,2,'#96472f','#502734',1.2);
        r(d*13-6,-5,12,6,2,'#f3ab48','#593037',1);
      }
      r(-24,-22,48,6,2,'#ffe79b','#51203b',1);
      r(-12,-28,24,20,3,g(-28,-8,'#ae6335','#fff0b0','#b25c36'),'#5d2841',1.2);
      for(let i=0;i<4;i++)r(-11+i*6,-27,5,18,2,i<n()?['#e6492a','#ffcb52','#47cdb5','#8657bd'][i]:'#8e5039');
      for(const d of [-1,1])o(d*13,-18,4,15,'#9c4823','#ffc675',1.6);
      c.restore();
      legenda(x,y+18,'Carretel • '+n()+'/4');
    }]);
    for(const d of [-1,1]){
      const u=x+d*82,z=y+28;
      lista.push([z,()=>{
        oval(c,u,z,13,4,'#26334855');
        r(u-2,z-103,4,104,2,'#994825','#4d2124',1);
        o(u,z-104,5,5,'#ffde72','#74372c',1);
        for(let i=0;i<3;i++){
          const h=z-88+i*26;
          q('M'+u+' '+h+'q9 5 14 0',null,'#734127',1);
          Veleiro.carpa(c,u+14,h,.68-i*.098,-1,t+i*.26+d*.42,(i===1)===(d<0));
        }
        Natureza.lampiao(c,u-10,z+5,t);
      }]);
    }
  }
  function luzes(t){
    if(noite()&&dist(ilha)<590){
      for(const d of [-1,1])luz(c,x+d*82,y-17,71,'#ffce7664');
      luz(c,x,y-13,60,'#ffeb704a');
    }
    if(v.ativo&&ativa()&&v.vela)Veleiro.pipaNoMar(c,v,t);
  }
  return {diario,atualizar,desenhar,luzes,objetivo,ativa,carretel};
}

// No anfiteatro o relógio só avança com o jogo. Cada sino pede dois toques
// em batidas diferentes. Não há perda de notas ao errar ou sair da ilha.
function criarCoro({s,p,v,c,mar,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,faisca,noite}){
  const {sin,cos,floor,abs,min,PI}=Math;
  const {pincel,luz}=Paisagem;
  const ilha=Ilhas.sinos,{x,y}=ilha;
  const sinos=['Maré','Sol','Coral'].map((nome,i)=>({
    nome,i,x:x+84*(i-1),y:y+(i===1?-27:16),
    cor:['#6fffee','#ffd26b','#ff97ae'][i],freq:[392,493.88,587.33][i],
    periodo:[1.95,1.63,1.36][i]
  }));
  const ganhou=()=>!!s.feito.segredo11;
  const acompanha=()=>ganhou()&&!v.semGolfinho;
  const notas=()=>s.feito.sinos||0;
  const alvo=()=>sinos[floor(notas()/2)];
  const perto=()=>!v.ativo&&!p.agua&&!s.carro.dentro&&dist(ilha)<260;
  const ciclo=a=>s.tempo/a.periodo;
  const fase=a=>ciclo(a)%1;
  const naHora=a=>abs(fase(a)-.68)<=.145;
  const livre=a=>s.feito.batida!==floor(ciclo(a));
  const pronto=a=>a===alvo()&&naHora(a)&&livre(a);
  function diario(){
    const op=[['Marcar a ilha',()=>marcar(ilha)]];
    if(ganhou())op.unshift([acompanha()?'Deixar na baía':'Chamar golfinho',()=>{
      v.semGolfinho=acompanha();fechar();
      avisar(acompanha()?'O golfinho vai seguir o veleiro.':'O golfinho ficou na baía.');
    }]);
    painel('O coro da torcida','<small>Ilha dos Sinos · '+notas()+'/6 batidas</small><p>'+
      (ganhou()?'O golfinho encurta em 40% a espera inicial pela mordida nos recifes enquanto acompanha o veleiro. Seu pet continua com você.':
      'Menezes trouxe o grito da arquibancada para o mar. Um golfinho respondeu!<p>Contorne a Ilha da Pipa pelo leste e siga para o sul, além do Recife da Lua. Desembarque e comece no sino da esquerda.</p>Ao ver “Agora”, use E ou o botão de ação. Acerte duas batidas por sino, da esquerda para a direita. Pode esperar a próxima volta do aro.')+'</p>',op);
  }
  function soar(a){
    som(a.freq,.93,'sine',a.freq,.14);
    som(a.freq*2,.41,'sine',a.freq*2,.041);
    faisca(a.x,a.y-41,a.cor,18);
  }
  function tocar(a){
    if(ganhou()){soar(a);return}
    if(a!==alvo())return avisar('Vá até o sino '+alvo().nome+' • siga o aro.',1.45);
    if(!livre(a))return;
    if(!naHora(a)){
      som(171,.24,'triangle',93);
      // Retire o aviso antes de acender o próximo sinal.
      const ateVerde=(.535-fase(a)+1)%1*a.periodo;
      avisar(fase(a)<.535?'Cedo! Espere o verde.':'Quase! Tente na próxima volta.',min(.8,ateVerde));
      return;
    }
    soar(a);s.feito.sinos=notas()+1;
    if(notas()%2)s.feito.batida=floor(ciclo(a));
    else delete s.feito.batida;
    if(notas()<6){
      avisar(notas()%2?'Mais uma batida!':'Siga para o sino '+alvo().nome+' →',1);
      salvar();return;
    }
    descobrir(11);
    painel('OOO REEEIS!','A torcida inteira cabe dentro de três sinos. O golfinho salta e faz um drible no próprio reflexo.<p>Ele vai nadar ao lado do veleiro e atrair os peixes nos recifes. Para deixá-lo na baía, abra o diário de bordo.</p><p>+12 moedas · +28 XP</p>',[['Voltar à praia',fechar]]);
  }
  function contexto(){
    if(!perto())return;
    const a=sinos.find(z=>dist(z)<43);
    if(!a)return;
    const texto=ganhou()?'Tocar '+a.nome:a!==alvo()?'Ver dica':pronto(a)?'Agora!':'Espere o verde';
    return [texto,()=>tocar(a),'sino'];
  }
  function objetivo(){
    if(!perto())return;
    if(ganhou())return 'Ilha dos Sinos • concerto livre';
    const a=alvo();
    if(dist(a)>=43)return Veleiro.seta(a,p)+' Sino '+a.nome+' · '+notas()+'/6';
    return pronto(a)?'♪ Agora!':'♪ '+a.nome+' · '+notas()%2+'/2 · espere';
  }
  function sino(a,t){
    const {q,r,o,g}=pincel(c);
    const ativo=a===alvo(),acertou=notas()>a.i*2,completo=notas()>=2*(a.i+1);
    const ouro='#ffdf89',linha='#593747',madeira=g(-76,2,'#df9361','#943d38','#582c3a');
    const pulso=pronto(a);
    c.save();c.translate(a.x,a.y);
    if(abs(p.x-a.x)<37&&p.y<a.y&&p.y>a.y-81)c.globalAlpha=.49;
    o(3,3,34,10,'#42304955');
    r(-28,-6,56,11,4,'#885147',linha);
    r(-30,-9,60,9,4,g(-9,0,'#ffdf94','#d1895b'),linha);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      r(19,-64,7,59,2,madeira,linha);
      r(19,-53,2,35,1,'#ffc975');
      r(17,-14,11,10,2,g(-14,-4,'#ffe798','#be6939'),linha,1.2);
      for(let k=0;k<3;k++)r(17,-54+3*k,11,3,1,'#ffe08b',linha,.7);
      const fin=31+sin(3*t+a.i+d)*3;
      q('M24 -56Q35 -47 '+fin+' -23l-4 -4 -3 5Q30 -40 22 -52Z',a.cor,linha,1);
      c.restore();
    }
    q('M-34 -68 Q-22 -59 0 -79 Q22 -59 34 -68L26 -55H-26Z',g(-77,-55,'#76e3d6','#21778f','#273253'),linha,2);
    q('M-34 -68 Q-22 -59 0 -79 Q22 -59 34 -68M-29 -58H29',null,ouro,2);
    q('M0 -82L6 -72 0 -66 -6 -72Z',a.cor,linha,1.25);
    c.save();c.translate(0,-57);
    const ang=2*PI*floor(fase(a)*24)/24;
    c.rotate((ativo?.18:.055)*sin(ang));
    o(0,6,5,6,null,ouro,3);
    o(2*sin(ang-1),35,4,6,ouro,linha);
    const metal=g(7,33,'#fff0a2','#ffb850','#b4512b','#ffdc7b');
    q('M-15 31C-5 23 -16 9 0 8C16 9 5 23 15 31Z',metal,linha);
    q('M-8 23Q-5 21 -5 13',null,'#fff5ca',2.5);
    r(-16,29,32,5,2,ouro,linha,1.3);
    q('M0 12L5 20 0 26 -5 20Z',a.cor,linha,1);
    c.restore();
    for(const d of [-1,1])o(d*6,-5,3.7,3.7,(d<0?acertou:completo)?a.cor:linha,ouro,1);
    c.globalAlpha=1;
    if(ativo){
      const cor=pulso?'#61ff9a':'#fff4ca',raio=45-34*fase(a);
      if(pulso)luz(c,0,-37,54,'#77ff9eaa');
      o(0,-37,22,22,null,'#294058cc',4);
      o(0,-37,22,22,null,'#64ffa0',2);
      o(0,-37,raio,raio,null,'#412544',4);
      o(0,-37,raio,raio,null,cor,pulso?4:2);
    }
    c.restore();
    legenda(a.x,a.y-92,completo?'♪ '+a.nome:pulso?'Agora!':a.nome,pulso?'#79ff9e':a.cor);
  }
  function desenhar(lista,dentro,t){
    if(!dentro(ilha,515))return;
    for(const a of sinos)lista.push([a.y,()=>sino(a,t)]);
    if(!acompanha()||!v.ativo){
      const u=x+160*sin(t*.55),z=y-355+22*cos(t*1.1);
      if(mar(u,z))Animacao.golfinho(c,u,z,cos(t*.55)>0?1:-1,t*.64%1);
    }
  }
  // Mantém o deslocamento relativo contínuo mesmo nas curvas de 180 graus.
  // A mudança de lado acontece sob a água, sem espelhar um salto no ar.
  let guia;
  function nadar(dt){
    if(!v.ativo||!acompanha()){guia=null;return}
    const a=v.angulo+.84+.27*sin(s.tempo*1.75);
    const u=93*cos(a),z=72*sin(a);
    if(!guia)guia={u,z,lado:cos(v.angulo)<0?-1:1,f:0,alpha:0};
    guia.u+=(u-guia.u)*min(1,dt*5);
    guia.z+=(z-guia.z)*min(1,dt*5);
    guia.f=(guia.f+dt*.78)%1;
    if(guia.f<.13&&abs(cos(v.angulo))>.17)guia.lado=cos(v.angulo)<0?-1:1;
    const px=v.x+guia.u,py=v.y+guia.z;
    const agua=mar(px,py)&&mar(px+30,py)&&mar(px-30,py)&&mar(px,py-20);
    guia.alpha=agua?min(1,guia.alpha+dt*4):0;
  }
  function marAberto(){
    if(noite()&&dist(ilha)<610)for(const a of sinos)luz(c,a.x,a.y-33,88,a.cor+'7e');
    if(!guia?.alpha||!v.ativo||!acompanha())return;
    const u=v.x+guia.u,z=v.y+guia.z;
    c.save();c.globalAlpha=guia.alpha;
    if(noite())luz(c,u,z,54,'#58e4ff77');
    Animacao.golfinho(c,u,z,guia.lado,guia.f,81);
    c.restore();
  }
  return {diario,contexto,objetivo,desenhar,nadar,marAberto,acompanha};
}

// Cantar exige uma pausa intencional. O diário guarda versos inteiros,
// nunca o estado do botão de freio nem o traçado calculado pelo navegador.
function criarJubartes({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,noite}){
  const {sin,cos,hypot,PI,min,floor}=Math;
  const {q,o,r,g}=Paisagem.pincel(c),{luz}=Paisagem;
  const ilha=Ilhas.borrifo,baia={x:1204,y:2274};
  const cantos=[[938,875],[1174,1480],[1004,2020]].map(([x,y],i)=>({x,y,nome:'Canto '+(i+1)+'/3',jubarte:true}));
  const n=()=>s.feito.cantos||0,proximo=()=>cantos[n()]||ilha;
  const perto=()=>v.ativo&&!v.corrida&&!v.busca&&v.marca?.jubarte&&n()<3&&dist(proximo())<116;
  const premio=()=>s.feito.segredo13;
  let escuta=0;
  function diario(){
    const op=[[n()<3?'Seguir o canto':'Marcar mirante',()=>marcar(proximo())]];
    if(premio())op.unshift([v.semPlancton?'Acender rastro':'Apagar rastro',()=>{
      v.semPlancton=!v.semPlancton;salvar();fechar();
      avisar(v.semPlancton?'Rastro apagado.':'O plâncton vai brilhar à noite.');
    }]);
    painel('O canto das jubartes','<small>Ilha do Borrifo · '+n()+'/3 versos</small><p>'+
      (premio()?'Duas vozes na baía! O plâncton agora ilumina a esteira do seu veleiro à noite.':
       n()===3?'Mãe e filhote se reencontraram na baía. Desembarque na praia ao sul das duas e procure a luneta.':
       'Um filhote procura a mãe ao sul do Cais de Edilson. Pilote até o círculo azul. Solte a vela e segure J ou Freio até completar o aro.</p><p>Escute os três versos e siga até a luneta da Ilha do Borrifo. A cada verso, a bússola muda de rumo.')+'</p>',op);
  }
  function mirante(){
    if(n()<3)return diario();
    painel('Um jato no horizonte','<canvas id="baia" aria-label="Mãe e filhote na baía" width="840" height="300" style="width:100%;border:1px solid #edbd72;border-radius:16px"></canvas><p>A jubarte enche o peito e solta um jato que molha até a luneta.</p><p>Da Roça torce o chapéu. “Quem foi o engraçadinho?”</p><p>Menezes olha pro amigo, olha pra baleia e não se aguenta…</p>',
      premio()?[['Ver diário das jubartes',diario],['Voltar à praia',fechar]]:
      [['Da Roça pegou ar!',()=>{fechar();descobrir(13);som(440,.7,'sine',880)}],
       ['Foi a baleia!',()=>{fechar();avisar('Menezes ri. “E quem ficou bravo?” Olhe de novo pela luneta.',4)}]]);
    const lente=document.getElementById('baia'),ctx=lente.getContext('2d'),inicio=performance.now();
    function ver(agora){
      if(!lente.isConnected||!lente.closest('dialog[open]'))return;
      Animacao.panorama(ctx,(agora-inicio)/1000,noite());
      requestAnimationFrame(ver);
    }
    ver(inicio);
  }
  function atualizar(dt,teclas,ancorado){
    if(!perto()||ancorado||!teclas.attack||teclas.jump||hypot(v.vx,v.vy)>24){escuta=0;return}
    const passo=floor(escuta*2);
    escuta+=dt;
    if(floor(escuta*2)>passo){
      const freq=[196,247,294,392,494][n()+passo];
      som(freq,.72,'sine',freq*1.06,.14);
    }
    if(escuta<1.5)return;
    escuta=0;s.feito.cantos=n()+1;v.mergulho=s.tempo;
    v.marca={...proximo()};
    avisar(n()===3?'Duas vozes! Desembarque na baía e visite a luneta.':'Verso '+n()+'/3 • Siga o filhote!',3);
    salvar();
  }
  function objetivo(){
    if(perto())return escuta?'Ouvindo • '+floor(100*escuta/1.5)+'%':'Segure J ou Freio • ouça o canto';
    if(!p.agua&&dist(ilha)<260&&!premio()&&!v.marca)return 'Ilha do Borrifo • procure a luneta';
  }
  function luneta(t){
    c.save();c.translate(ilha.x,ilha.y);
    if(p.y<ilha.y+6&&p.y>ilha.y-92&&Math.abs(p.x-ilha.x)<60)c.globalAlpha*=.5;
    const linha='#56314a',metal=g(-60,-29,'#fff7af','#e0a34f','#965140','#ffcd69');
    o(3,5,76,26,'#3324474d');
    r(-61,-24,122,46,12,'#80413b',linha,2);
    for(let j=0;j<6;j++){
      const w=j===0||j===5?53:61,y=-28+j*7;
      r(-w,y,2*w,7,2,j%2?'#d78b54':'#edab64','#97523f',1);
      for(const d of [-1,1])o(d*(w-5),y+3,1,1,'#673944');
    }
    q('M-50 -44Q0 -24 50 -44',null,'#663746',4);
    q('M-50 -45Q0 -25 50 -45',null,'#ffdd8f',1.6);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      r(46,-55,9,48,3,'#a45c43',linha);
      r(42,-64,17,18,5,'#ffe58c',linha,2);
      q('M39 -63Q49 -69 50 -75Q53 -68 62 -63Z','#2184a0',linha);
      q('M50 -60V-51',null,'#fffce6',5);
      q('M0 -31L28 5 22 8 -4 -24Z','#b66f43',linha,2);
      c.restore();
    }
    r(-4,-33,8,43,3,'#f5ba64',linha);
    q('M0 -24V-48Q19 -56 34 -38',null,'#354168',8);
    c.save();c.translate(0,-46);c.rotate(-.45);
    q('M-36 -6L31 -15 31 15 -36 6Z',g(-14,14,'#9bf4eb','#247fa2','#2e3459'),linha,2);
    for(const [x,h] of [[-38,8],[-24,10],[7,14],[27,17]])r(x,-h,7,h*2,2,'#ffcc6b',linha);
    o(34,0,7,17,'#47d6e2',linha,2);o(35,-6,3,6,'#edffff');
    c.restore();
    o(0,-29,10,10,metal,linha);o(0,-29,5,5,'#52ebe2',linha);
    q('M-11 -41Q-34 -31 -53 '+(-28+sin(t*4)*7)+'L-41 -19Q-21 -21 -11 -41Z','#e44b4d','#823347');
    c.restore();
    legenda(ilha.x,ilha.y-94,premio()?'Baía das jubartes':'Mirante • '+n()+'/3 versos');
  }
  function desenhar(lista,dentro,t){
    if(dentro(ilha,180))lista.push([ilha.y+6,()=>luneta(t)]);
    if(dentro(baia,180))Animacao.jubarte(c,baia.x+26,baia.y,t*.24,-1,190,false,noite());
    const b=cantos[n()]||baia,a=cantos[n()-1]||b;
    const f=min(1,(s.tempo-(v.mergulho??-10))/4),u=f*f*(3-2*f);
    const x=a.x+(b.x-a.x)*u+58-(n()===3?138*u:0),y=a.y+(b.y-a.y)*u-25+(n()===3?52*u:0);
    if(dentro({x,y},180)){
      Animacao.jubarte(c,x+sin(t*1.7)*8,y,t*.32,n()===3||b.x>a.x&&f<1?1:-1,109,true,noite());
    }
    if(!v.ativo||!v.marca?.jubarte||v.busca||v.corrida||n()>=3||!dentro(b,165))return;
    o(b.x,b.y,116,116,'#7dffff16','#83f7ffbf',2);
    o(b.x,b.y,110,110,null,'#ffffff8c',1);
    if(escuta){
      c.save();c.beginPath();c.arc(b.x,b.y,112,-PI/2,-PI/2+2*PI*escuta/1.5);
      c.strokeStyle='#ffdd72';c.lineWidth=7;c.stroke();c.restore();
    }
    legenda(b.x,b.y-126,perto()?'♫  Segure J ou Freio':b.nome);
  }
  function luzes(t){
    if(!noite())return;
    if(dist(ilha)<760)for(const d of [-50,50])luz(c,ilha.x+d,ilha.y-56,65,'#ffd762b0');
    if(!v.ativo||!premio()||v.semPlancton||hypot(v.vx,v.vy)<28)return;
    c.save();c.translate(v.x,v.y);c.rotate(v.angulo);
    for(let j=0;j<28;j++){
      const u=(t*1.4+j/28)%1,x=-26-u*80,y=(j%2?1:-1)*(8+u*(15+sin(21*j)*11));
      c.globalAlpha=1-u;luz(c,x,y,9,'#1ffaffc0');o(x,y,1.8,1.5,'#bafff7');
    }
    c.restore();
  }
  return {diario,mirante,atualizar,objetivo,desenhar,luzes};
}

// O cabo guarda só o último trecho de água percorrido. Assim o bote contorna
// as curvas do piloto e pode continuar no mesmo lugar depois de uma recarga.
function criarEstaleiro({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,legenda,som,avisar,noite}){
  const {hypot,sin,cos,PI,floor}=Math;
  const {q,o,r,g}=Paisagem.pincel(c),{luz}=Paisagem;
  const ilha=Ilhas.estaleiro,porto={x:4232,y:1440,nome:'Boias do estaleiro',socorro:true};
  const botes=[[3952,840],[4740,1760],[3690,1810]].map(([x,y],i)=>({x,y,nome:'Bote '+(i+1)+'/3',socorro:true}));
  const n=()=>s.feito.resgates||0;
  const seguindo=()=>v.marca?.socorro&&!v.corrida&&!v.busca&&n()<3;
  const rebocando=()=>seguindo()&&v.marca.cabo;
  const perto=()=>seguindo()&&v.ativo&&dist(v.marca)<78;
  const proximo=()=>botes[n()]||ilha;
  let freio=0;
  function velas(){
    const cores=Veleiro.tecidos.slice(0,n()+1);
    painel('Velas do estaleiro','<small>Escolha a cor do pano e da flâmula.</small>',
      cores.map(([nome],i)=>[(i===(v.tecido||0)?'✓ ':'')+nome,()=>{
        v.tecido=i;fechar();avisar('Vela • '+nome);
      }]));
    const botoes=document.querySelectorAll('#conteudo > button:not(.fechar)');
    cores.forEach((_,i)=>{
      const cv=document.createElement('canvas');cv.width=220;cv.height=192;
      cv.style='display:inline-block;width:66px;vertical-align:middle;margin-right:12px';
      const a=cv.getContext('2d');a.translate(110,148);a.scale(1.7,1.7);
      Veleiro.nau(a,{angulo:.15,tecido:i,vela:true},.22,false);
      botoes[i].prepend(cv);
    });
  }
  function diario(){
    const op=[];
    if(!rebocando())op.push([n()<3?'Marcar bote':'Marcar oficina',()=>marcar(proximo())]);
    else op.push(['Continuar reboque',fechar],['Soltar cabo',()=>soltar(true)]);
    if(n())op.push(['Escolher vela',velas]);
    const dica=n()===3?'Os três botes voltaram. Vá até a oficina entre as árvores alaranjadas e abra o bilhete de Miqueias.':
      'O professor Miqueias deixou os botes da aula à deriva. Parta do Cais de Brasa e siga a linha pontilhada ao sul.</p><p>Pare dentro do círculo do bote. Segure J ou Freio para atar o cabo. Pilote até o círculo entre as duas boias e freie de novo para entregar.</p><p>Desembarcar ou mudar de rota solta o cabo. Os botes entregues ficam a salvo.';
    painel('Aula de salvamento','<small>Ilha do Estaleiro · '+n()+'/3 botes</small><p>'+
      (s.feito.segredo14?'ALLRIGHT! As quatro velas estão disponíveis em qualquer lugar.':dica)+'</p>',op);
  }
  function bilhete(){
    if(n()<3||s.feito.segredo14)return diario();
    painel('O bilhete do professor','<p>“ALLRIGHT! Três botes, três nós e uma última pergunta. Pra fazer um reboque, você concorda ou sem corda?”</p><p>Da Roça olha o rolo de sisal. Pela primeira vez na vida, a piada faz sentido.</p>',
      [['Com corda!',()=>{fechar();descobrir(14);som(440,.7,'triangle',880)}],
       ['Sem corda!',()=>{fechar();avisar('E os três nós que você acabou de dar? Leia de novo.',4)}]]);
  }
  function soltar(manual){
    if(!v.marca?.cabo)return;
    freio=0;v.marca={...proximo()};
    if(manual){fechar();avisar('Cabo solto • o bote voltou ao ponto de resgate.')}
  }
  function rebocar(cabo){
    const ultimo=cabo.at(-1);
    if(dist(ultimo)<4)return;
    cabo.push({x:p.x,y:p.y});
    let livre=105;
    for(let i=cabo.length-2;i>=0;i--){
      const a=cabo[i],b=cabo[i+1],d=hypot(b.x-a.x,b.y-a.y);
      if(d>=livre){
        a.x=b.x+(a.x-b.x)*livre/d;a.y=b.y+(a.y-b.y)*livre/d;
        cabo.splice(0,i);break;
      }
      livre-=d;
    }
  }
  function atualizar(dt,teclas,ancorado){
    if(!seguindo()||!v.ativo){freio=0;return}
    const cabo=rebocando();
    if(cabo)rebocar(cabo);
    if(!perto()||ancorado||!teclas.attack||teclas.jump||hypot(v.vx,v.vy)>23){freio=0;return}
    freio+=dt;
    if(freio<.8)return;
    freio=0;
    if(!cabo){
      const {x,y}=proximo();
      v.marca={...porto,cabo:[{x,y},{x:p.x,y:p.y}]};
      avisar('Cabo preso! Leve o bote às duas boias.',3);som(280,.34,'triangle',570);
    }else{
      const i=n()+1;
      s.feito.resgates=v.tecido=i;v.marca={...proximo()};
      avisar('Bote '+i+'/3 • vela '+Veleiro.tecidos[i][0]+(i===3?'! Desembarque na oficina.':' desbloqueada!'),4);
      som(440,.66,'sine',880);
    }
    salvar();
  }
  function objetivo(){
    if(perto())return freio?(rebocando()?'Soltando':'Atando')+' • '+floor(freio*125)+'%':
      (rebocando()?'Entregar':'Rebocar')+' • segure J ou Freio';
    if(!v.ativo&&!p.agua&&dist(ilha)<251&&!v.marca&&!s.feito.segredo14)return n()===3?'Estaleiro • veja o bilhete':'Estaleiro • '+n()+'/3 botes';
  }
  function bote(x,y,ang,t,i){
    const [,cor,clara]=Veleiro.tecidos[i+1];
    c.save();c.translate(x,y);o(0,0,32,9,'#08425e94');
    const f=floor(t*24)%32*PI/16;
    o(0,1,34+sin(f)*3,13+cos(f)*3,null,'#baf9fbac',1.6);
    c.translate(0,sin(f+i)*1.6-4);
    c.save();c.scale(1,.6);c.rotate(ang);
    q('M-24 -10Q11 -21 30 0Q11 21 -24 10Q-29 0 -24 -10Z',cor,'#42233d',2.5);
    q('M-20 -8Q11 -15 24 0Q11 15 -20 8Z','#8a5139','#ffdc88',2);
    for(let j=-15;j<=9;j+=12)r(j,-9,4,18,1,'#ffd58c','#583743',1);
    o(0,0,7,7,null,clara,4);c.restore();
    r(-1,-31,2,32,1,'#f4c47b','#553044',1);
    q('M0 -31Q10 -25 19 '+(-31+5*sin(f))+'L16 -18Q8 -14 0 -20Z',cor,'#412744',1.2);
    o(6,-25,2,2,'#ffe691');c.restore();
  }
  function oficina(t){
    const {x,y}=ilha;
    c.save();c.translate(x,y);
    if(p.y<y+2&&p.y>y-110&&Math.abs(p.x-x)<89)c.globalAlpha*=.47;
    const linha='#54263b',ouro='#ffcd79';
    o(2,1,103,21,'#51223c70');
    r(-74,-78,148,79,7,g(-73,-3,'#773337','#e29652'),linha,3);
    for(let j=0;j<6;j++){
      q('M-73 '+(-6-j*9)+'h146',null,'#602735a8',1.5);
      q('M-72 '+(-5-j*9)+'h144',null,'#ffbe797d',1.2);
    }
    q('M-56 -88V-138M56 -88V-138',null,linha,4);
    q('M-56 -137Q0 -110 56 -137',null,'#875043',2);
    for(let j=-3;j<=3;j++){
      const u=j*14,y=-123.5-u*u*.0043;
      c.save();c.translate(u,y);c.rotate(.17*sin(t*4+j)-u*.006);
      q('M-6 0H6L0 12Z',['#e45037','#fdd275','#2cc0b2'][(j+3)%3],linha,1);c.restore();
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      r(37,-52,24,30,5,'#154868',ouro,3);
      q('M49 -52V-22M37 -37H61',null,ouro,2);
      r(65,-78,8,82,3,'#93493c',linha,2);
      r(64,-50,13,18,5,'#ffe88e',linha,2);
      q('M63 -49L70 -56 79 -49Z','#127384',linha);
      c.restore();
    }
    r(-26,-51,52,52,6,'#46243a',linha,3);
    for(let j=0;j<6;j++)r(-23+j*8,-48,7,46,2,'#9b5133','#71323a',1);
    for(let j=0;j<5;j++){
      c.save();c.translate(0,j*8);c.scale(.7+j*.09,1);
      q('M-73 -102Q0 -128 73 -102L82 -87Q0 -110 -82 -87Z',j%2?'#137088':'#1b8899',linha,2);
      for(let i=-5;i<=5;i++){
        const u=i*14+4*(j%2),y=-99+u*u*.0017;
        q('M'+u+' '+y+'l-2 -10',null,'#0b4258',1.4);
        q('M'+(u+2)+' '+y+'l-2 -10',null,'#59c8bf',1);
      }
      q('M-81 -88Q0 -110 81 -88',null,'#61d5c4',2);c.restore();
    }
    // Roda de leme e cordas enroladas nos cabeços.
    c.save();c.translate(0,-74);c.rotate(.27*sin(t));
    for(let j=0;j<8;j++){c.rotate(PI/4);r(-2,0,4,25,2,ouro,linha,1)}
    o(0,0,17,17,null,linha,7);o(0,0,17,17,null,ouro,4);o(0,0,6,6,'#5ae7da',linha,2);c.restore();
    for(const x of [-57,58]){
      r(x-6,-23,12,32,3,'#985139',linha);
      for(let j=0;j<5;j++)o(x,-12+4*j,15,5,'#d99b54','#64343a',1.5);
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(89,2);
      o(0,2,23,7,'#481b3744');
      q('M-12 -27Q-17 -14 -12 0Q0 6 12 0Q17 -14 12 -27Z',g(-26,2,'#ffd68c','#ae512a','#873e34'),linha);
      for(const y of [-21,-5])q('M-13 '+y+'q14 5 26 0',null,'#37415a',4);
      o(0,-27,12,4,'#d98c49',linha,2);
      for(let k=-2;k<=2;k++){
        c.save();c.translate(0,-29);c.rotate(k*.52);
        q('M0 0Q-8 -12 0 -24Q6 -11 0 0',k%2?'#51a355':'#a6cc50','#264937',1);c.restore();
      }
      for(let i=0;i<3;i++)o(i*7-7,-32-4*(i%2),4,4,'#ff6843','#af3330',1);
      c.restore();
    }
    c.save();c.rotate(.05*sin(t*3));r(-13,-24,26,18,2,'#fff0ba',linha,2);
    q('M-12 -23L0 -12 12 -23',null,'#995838',1.4);o(0,-14,3,3,'#ca3237');
    c.restore();c.restore();
    legenda(x,y-162,'Estaleiro • '+n()+'/3 botes');
  }
  function desenhar(lista,dentro,t){
    if(dentro(ilha,180))lista.push([ilha.y+2,()=>oficina(t)]);
    const cabo=rebocando();
    if(dentro(porto,195)){
      for(const d of [-1,1])Veleiro.sinal(c,{x:porto.x+d*86,y:porto.y},t,false);
      for(let j=0;j<n();j++){
        const x=[-124,124,186][j];
        bote(porto.x+x,porto.y+28,PI/2,t,j);
      }
    }
    if(!seguindo())return;
    const a=v.marca;
    if(cabo){
      c.save();c.beginPath();c.moveTo(p.x,p.y);
      for(let j=cabo.length-1;j>=0;j--)c.lineTo(cabo[j].x,cabo[j].y);
      c.lineWidth=4;c.strokeStyle='#54263b';c.stroke();
      c.setLineDash([4,2]);c.lineWidth=2.4;c.strokeStyle='#ffe6a9';c.stroke();c.restore();
      const [b,d]=cabo;bote(b.x,b.y,Math.atan2(d.y-b.y,d.x-b.x),t,n());
    }
    if(!dentro(a,148))return;
    const cor=cabo?'#85ffe6':'#ffde80';
    o(a.x,a.y,78,78,cor+'21',cor,2);
    if(!cabo)bote(a.x,a.y,.24,t,n());
    if(freio){
      c.save();c.beginPath();c.arc(a.x,a.y,76,-PI/2,PI*(freio*2.5-.5));
      c.strokeStyle='#fff9df';c.lineWidth=6;c.stroke();c.restore();
    }
    if(!perto())legenda(a.x,a.y-104,a.nome,cor);
  }
  function luzes(){
    if(!noite())return;
    if(dist(ilha)<690)for(const d of [-1,1])luz(c,ilha.x+d*70,ilha.y-41,80,'#ffbb79a8');
    if(dist(porto)<695)for(const d of [-1,1])luz(c,porto.x+d*86,porto.y-15,55,'#a5ffea99');
  }
  return {diario,atualizar,objetivo,desenhar,luzes,bilhete,soltar};
}

// A rede é retirada de dentro do barco. As três boias aceitam qualquer ordem.
function criarBaixios({s,p,v,c,mar,dist,marcar,salvar,painel,fechar,som,faisca,legenda,noite,descobrir}){
  const {cos,sin,min,atan2,PI}=Math;
  const {baixios,perto}=Pescaria;
  const livre=a=>!!s.feito['arraia'+a.i];
  const total=()=>baixios.filter(livre).length;
  const acompanha=()=>s.feito.segredo16&&!v.semArraia;
  const proximo=()=>baixios.find(a=>!livre(a));
  const rede=()=>v.ativo&&!v.corrida&&!v.marca?.cabo&&baixios.find(a=>!livre(a)&&perto(a,p));
  function diario(){
    const fim=s.feito.segredo16;
    const op=baixios.map(a=>[(livre(a)?'✓ ':'Marcar ')+a.nome,()=>marcar(a)]);
    if(fim)op.unshift([acompanha()?'Deixar no baixio':'Chamar arraia',()=>{
      v.semArraia=!!acompanha();fechar();
    }]);
    painel('As asas do baixio','<small>'+total()+'/3 arraias livres</small><p>'+
      (fim?'A arraia de Jade acompanha o veleiro. Com ela por perto, segure Freio ou J para recuperar mais 12 pontos de fôlego por segundo fora das regatas.':
      'Lucas encontrou três arraias presas em redes antigas. Parta do Cais da Névoa para sudeste e pare dentro do círculo de cada boia. Use E ou Soltar rede.'+
      '</p><p>Mantenha a pérola dentro da faixa branca até encher a barra de baixo. Segure para mover a faixa à direita e solte para voltar. O fio dourado marca os 20 segundos de cada tentativa. Mova o barco para interromper.')+'</p>',op);
    const botoes=document.querySelectorAll('#conteudo > button:not(.fechar)');
    for(const a of baixios){
      const cv=document.createElement('canvas');cv.width=126;cv.height=92;
      cv.style='display:inline-block;width:59px;vertical-align:middle;margin-right:8px';
      Animacao.arraia(cv.getContext('2d'),63,63,.31,a.i,.78,0,livre(a));
      botoes[a.i+Number(!!fim)].prepend(cv);
    }
  }
  let solta,instante;
  function libertar(a){
    if(livre(a))return;
    solta=a;instante=s.tempo;
    s.feito['arraia'+a.i]=true;
    som(465,.45,'sine',920);faisca(a.x,a.y-9,a.cor,36);
    const outra=proximo();
    if(outra){
      salvar();
      painel('Rede recolhida','<small>'+a.nome+' • '+total()+'/3 arraias livres</small><p>A arraia dá uma volta sobre os corais. A rede já está no convés.</p>',
        [['Marcar '+outra.nome,()=>marcar(outra)],['Ficar por aqui',fechar]]);
    }else{
      descobrir(16);
      painel('Asas livres','<small>3/3 arraias livres • +12 moedas • +28 XP</small><p>“Lucas, por que chamam isso de baixio?”</p><p>“Golpe baixo! Eu já sou baixo, pô!”</p>'+
        '<p>A arraia de Jade vai nadar com o veleiro. Use Freio ou J para recuperar fôlego mais rápido fora das regatas. Você pode deixá-la no baixio pelo diário.</p>',
        [['Voltar ao leme',fechar]]);
    }
  }
  const rumos=baixios.map(()=>0);
  function desenhar(dentro,t){
    for(const a of baixios)if(dentro(a,235)){
      const longe=dist(a)>140;
      const desde=solta===a?s.tempo-instante:Infinity;
      Animacao.baixio(c,a,t,livre(a),longe,rumos[a.i],desde,a.i===0&&v.ativo&&acompanha());
      if(longe)legenda(a.x,a.y-109,(livre(a)?'✓ ':'')+a.nome,a.cor);
    }
  }
  // Suaviza a mudança de rumo sem fazer a arraia passar por cima do convés.
  let asa;
  function nadar(dt,teclas,ancorado){
    // Mantenha o animal do outro lado da boia, visível mesmo se o casco passar por cima.
    for(const a of baixios){
      if(livre(a)||Math.abs(p.x-a.x)>305||Math.abs(p.y-a.y)>305)continue;
      const d=dist(a);
      if(d<24)continue;
      const alvo=d>255?0:atan2(a.y-p.y,a.x-p.x);
      const delta=alvo-rumos[a.i];
      rumos[a.i]+=atan2(sin(delta),cos(delta))*min(1,dt*6);
    }
    if(!v.ativo||!acompanha()){asa=null;return}
    const a=v.angulo-2.32+.24*sin(s.tempo*1.6);
    if(!asa)asa={ang:a,vis:0};
    asa.ang+=atan2(sin(a-asa.ang),cos(a-asa.ang))*min(1,dt*4);
    const x=v.x+102*cos(asa.ang),y=v.y+88*sin(asa.ang);
    asa.x=x;asa.y=y;
    const agua=mar(x,y)&&mar(x-39,y)&&mar(x+39,y)&&mar(x,y-39)&&mar(x,y+39);
    asa.freio=!!teclas.attack&&!v.corrida&&!ancorado;
    asa.vis=agua?min(1,asa.vis+dt*3):0;
    if(asa.freio){
      v.folego=min(100,v.folego+dt*12);
      if(v.folego>28)v.exausto=false;
    }
  }
  function luzes(t){
    if(noite())for(const a of baixios)if(dist(a)<690)Paisagem.luz(c,a.x,a.y,178,a.cor+'85');
    if(!asa?.vis||!v.ativo||!acompanha()||solta?.i===0&&s.tempo-instante<1.5)return;
    const {x,y,ang,freio,vis}=asa;
    c.save();c.globalAlpha=vis;
    if(freio||noite())Paisagem.luz(c,x,y,75,'#71ffe692');
    if(freio)for(let i=0;i<9;i++){
      const f=(i/9+t*.9)%1;
      Paisagem.oval(c,x+(v.x-x)*f,y+(v.y-y)*f+6*sin(f*PI*3),2.5,2,'#bbffef');
    }
    Animacao.arraia(c,x,y,t,0,.54,ang+2.32-PI/2,true);
    c.restore();
  }
  return {desenhar,nadar,luzes,rede,diario,libertar,livre};
}

// A mesma grade que recebe pranchas e muros determina o pouso e a pesca.
// Refaça as ligações só ao abrir o save ou editar a superfície.
function criarTrapiches({s,p,v,c,tipo,pode,marcar,carta,reverMar,pontes,bordo,dist,painel,fechar,descobrir,dia,noite,ganha,avisar,legenda}){
  const {floor,abs,hypot,min,max,sin,PI}=Math;
  const lados=[[0,1],[1,0],[-1,0],[0,-1]];
  const chave=(u,v)=>u+','+v;
  const pe=()=>chave(floor(p.x/16),floor(p.y/16));
  const ponto=(u,v)=>({u,v,x:16*u+8,y:16*v+8});
  const pranchas=new Map();
  let pendente=true,porto,pontas=[],pouso,voo;
  function praia(){
    // Caminhe em anéis em torno da praia original. Uma ponte sem ligação
    // com a costa ou um quadrado de água cercado não serve como destino.
    for(let raio=0;raio<=24;raio++){
      let melhor,valor=Infinity;
      for(let i=-raio;i<=raio;i++)for(let j=-raio;j<=raio;j++){
        if(max(abs(i),abs(j))!==raio)continue;
        const a=ponto(24+i,36+j),solo=tipo(a.u,a.v);
        if(solo==='mar'||!pode(a.x,a.y)||s.objetos[chave(a.u,a.v)]?.tipo==='cabana')continue;
        if(solo==='ponte'&&!pranchas.get(chave(a.u,a.v))?.ligada)continue;
        const lado=Pescaria.orla(a.u,a.v,tipo);
        if(!lado||lado.n<4)continue;
        const d=hypot(i,j);
        if(d<valor){melhor=a;valor=d}
      }
      if(melhor)return {...melhor,nome:'Praia do Porto',costa:'porto'};
    }
  }
  function revisar(){
    if(s.mina||s.torre)return;
    const anterior=v.marca?.costa==='trapiche'&&pranchas.get(chave(floor(v.marca.x/16),floor(v.marca.y/16)))?.grupo;
    carta.invalidar();
    if(pouso)pouso.ativo=false;
    pendente=false;pranchas.clear();pontas=[];porto=null;
    for(const [k,b] of Object.entries(s.blocos)){
      if(b!=='ponte'||k.startsWith('m'))continue;
      const [u,w]=k.split(',').map(Number);
      pranchas.set(k,ponto(u,w));
    }
    reverMar(pranchas);
    for(const origem of pranchas.values()){
      if(origem.grupo)continue;
      const grupo={casas:[origem]},fila=[];
      origem.grupo=grupo;
      for(const a of grupo.casas){
        for(const [du,dv] of lados){
          const u=a.u+du,w=a.v+dv,b=pranchas.get(chave(u,w));
          if(b){
            if(!b.grupo){b.grupo=grupo;grupo.casas.push(b)}
          }else if(!a.ligada&&tipo(u,w)!=='mar'&&pode(u*16+8,w*16+8)){
            a.ligada=1;fila.push(a);
          }
        }
      }
      // A ponta mais distante da terra pode ficar depois de uma curva.
      for(const a of fila){
        const agua=Pescaria.orla(a.u,a.v,tipo);
        if(agua?.n===4&&(!grupo.ponta||a.ligada>grupo.ponta.ligada))grupo.ponta=a;
        for(const [du,dv] of lados){
          const b=pranchas.get(chave(a.u+du,a.v+dv));
          if(b&&!b.ligada){b.ligada=a.ligada+1;fila.push(b)}
        }
      }
      if(grupo.ponta&&grupo.casas.length>=5){
        grupo.valido=true;
        const {u,v:w,x,y}=grupo.ponta;
        grupo.destino={u,v:w,x,y,ativo:true,poste:estaca(grupo.ponta),nome:'Trapiche',costa:'trapiche'};
        pontas.push(grupo.destino);
      }
    }
    // Numeração geográfica de oeste a leste, independente da ordem de construção.
    pontas.sort((a,b)=>a.x-b.x||a.y-b.y);
    pontas.forEach((a,i)=>{a.numero=i+1;a.nome='Trapiche '+a.numero});
    const m=v.marca;
    if(m?.costa||m?.nome==='Praia do Porto'){
      // Se o cais for desmontado, não redirecione para outra ilha.
      let alvo;
      if(m.costa==='trapiche'){
        const k=chave(floor(m.x/16),floor(m.y/16));
        alvo=pranchas.get(k)?.grupo.destino;
        if(!alvo&&anterior){
          const restos=anterior.casas.map(a=>pranchas.get(chave(a.u,a.v))?.grupo.destino).filter(Boolean);
          alvo=maisPerto(m,restos);
        }
      }else alvo=praiaDoPorto();
      if(alvo)marcar({...alvo,revoada:v.ativo&&m.revoada},true);
      else{v.marca=null;avisar('O destino mudou • escolha outra margem.')}
    }
  }
  const praiaDoPorto=()=>porto??=praia();
  const maisPerto=(local,lista=pontas)=>lista.reduce((a,b)=>!a||hypot(b.x-local.x,b.y-local.y)<hypot(a.x-local.x,a.y-local.y)?b:a,null);
  function atual(){
    return !v.ativo&&!s.carro.dentro&&!p.agua&&pranchas.get(pe())?.grupo;
  }
  const pronto=()=>!!atual()?.valido;
  const completo=()=>s.feito.segredo18;
  const paleta=['#b43844','#17647b','#70438e','#187359','#a44423'];
  const cor=a=>paleta[(a.numero-1)%paleta.length];
  function verificar(cais){
    if(!v.ativo||!cais.length)return;
    const ate=performance.now()+2.5,livre=carta.acessos(p);
    let mudou=false;
    for(const a of cais){
      if(!a.pendente)continue;
      const ok=livre(a,ate);
      if(ok===null)break;
      a.pendente=false;a.fechado=!ok;mudou=true;
    }
    return mudou;
  }
  function observar(cais,el,mostrar){
    if(!cais.some(a=>a.pendente))return;
    function consultar(){
      if(!el.isConnected||!el.closest('dialog')?.open||!v.ativo)return;
      if(verificar(cais))mostrar();
      if(cais.some(a=>a.pendente))requestAnimationFrame(consultar);
    }
    requestAnimationFrame(consultar);
  }
  function lista(){
    const cais=pontas.map(a=>({...a,cor:cor(a),pendente:!!v.ativo,fechado:false})).sort((a,b)=>dist(a)-dist(b));
    verificar(cais);
    return cais;
  }
  function rotas(){
    const cais=lista();
    const emCurso=v.ativo&&v.marca?.revoada;
    const texto=emCurso?'Leve a carta ao trapiche '+v.marca.numero+' e desembarque na ponta. Escolher outra rota interrompe a entrega.':
      s.feito.segredo19?'A andorinha conhece as rotas. Você pode chamar ou dispensar a companheira aqui.':
      'Construa dois trapiches com pelo menos 24 m entre as pontas. Embarque junto a um deles, abra este painel e escolha Levar a carta. Pilote até o outro e desembarque na marca.';
    const op=[];
    if(s.feito.segredo19)op.push([v.semAndorinha?'Chamar andorinha':'Dispensar andorinha',()=>{
      v.semAndorinha=!v.semAndorinha;fechar();
    }]);
    if(emCurso)op.push(['Cancelar entrega',()=>{v.marca=null;fechar()}]);
    op.push(['Como construir um trapiche',abrir],['Diário de bordo',bordo]);
    painel('Rotas dos trapiches','<div class="revoada"><canvas width="300" height="216"></canvas><section><small>'+
      (emCurso?'Carta a bordo':s.feito.segredo19?'✓ A festa da Aica':'A festa da Aica')+'</small><p>'+texto+'</p></section></div>'+
      '<p class="avisoCanal" hidden>× Canal fechado. Instale a Ponte do Jaglion pelo diário, retire pranchas ou embarque do outro lado.</p>'+
      (v.marca?.cabo?'<p>Solte o cabo do reboque antes de escolher uma rota.</p>':'')+
      '<div class="atracadouros"></div>',op);
    const cv=document.querySelector('.revoada canvas');
    retratoAve(cv);
    const el=document.querySelector('.atracadouros');
    const aviso=document.querySelector('.avisoCanal');
    const linhas=cais.map(()=>el.appendChild(document.createElement('div')));
    function mostrar(){
      const aqui=v.ativo&&cais.find(a=>!a.pendente&&!a.fechado&&dist(a)<=48);
      aviso.hidden=!cais.some(a=>a.fechado);
      cais.forEach((a,i)=>{
        const linha=linhas[i];
        if(linha.firstChild&&!!linha.firstChild.dataset.pendente===a.pendente)return;
        linha.replaceChildren();
        const perto=a.numero===aqui?.numero;
        const marcado=a.x===v.marca?.x&&a.y===v.marca?.y;
        const estado=a.pendente?'Consultando…':a.fechado?'× Canal fechado':perto?'Você está aqui':marcado?'Na bússola':v.ativo?'Canal livre':'Marcar';
        const local=Ilhas.vizinha(a.u,a.v)?.nome||Veleiro.portos.reduce((m,b)=>
          hypot(a.x-b.x,a.y-b.y)<hypot(a.x-m.x,a.y-m.y)?b:m).nome;
        const botao=document.createElement('button');
        if(a.pendente)botao.dataset.pendente='1';
        botao.disabled=!!(a.pendente||a.fechado||v.marca?.cabo||v.corrida||perto||marcado);
        botao.innerHTML='<b style="background:'+a.cor+'">'+a.numero+'</b><span>Trapiche '+a.numero+' · '+Veleiro.seta(a,p)+' '+Math.ceil(dist(a)/8)+' m<small>'+local+'</small></span><em>'+estado+'</em>';
        botao.onclick=()=>marcar(a);
        linha.append(botao);
        if(aqui&&!a.pendente&&!a.fechado&&!s.feito.segredo19&&!emCurso&&!v.marca?.cabo&&!v.corrida&&hypot(a.x-aqui.x,a.y-aqui.y)>=192){
          const enviar=document.createElement('button');
          enviar.textContent='Levar a carta ao trapiche '+a.numero;
          enviar.className='enviar';
          enviar.onclick=()=>marcar({...a,revoada:true});
          linha.append(enviar);
        }
      });
    }
    mostrar();observar(cais,el,mostrar);
  }
  function retratoAve(cv){
    const g=cv.getContext('2d');
    function pintar(ms){
      if(!cv.isConnected||!cv.closest('dialog')?.open)return;
      g.clearRect(0,0,cv.width,cv.height);
      Animacao.andorinha(g,155,123,ms/1000,1,2.25,true);
      requestAnimationFrame(pintar);
    }
    requestAnimationFrame(pintar);
  }
  let festa;
  function entregar(){
    if(s.feito.segredo19)return;
    festa={x:p.x,y:p.y,inicio:s.tempo};
    descobrir(19);
    painel('A festa da Aica','<div class="revoada"><canvas width="300" height="216"></canvas><section><small>O convite chegou!</small><p>Aica abriu o envelope e soltou um “OPEEEESTIIIIIIIII!” que se ouviu até no Porto. Menezes respondeu do outro lado da água.</p><p>“OPEESTY DA ROÇA!”</p></section></div>'+
      '<p>+12 moedas · +28 XP</p><p>A andorinha vai acompanhar seu veleiro. Para dispensá-la, abra Rotas dos trapiches.</p>',[['Voltar à praia',fechar]]);
    retratoAve(document.querySelector('.revoada canvas'));
  }
  function acompanhar(t){
    if(festa){
      const seg=s.tempo-festa.inicio;
      if(seg>=4)festa=null;
      else Animacao.festejar(c,festa.x,festa.y,seg);
    }
    if(!v.ativo||v.corrida||v.marca?.cabo||!(v.marca?.revoada||s.feito.segredo19&&!v.semAndorinha))return;
    const rapida=hypot(v.vx,v.vy)>105;
    const x=p.x-64*Math.cos(v.angulo)+12*sin(t*1.9),y=p.y-98-13*sin(v.angulo)+7*sin(t*2.3);
    if(noite())Paisagem.luz(c,x,y,47,'#fecc748a');
    Animacao.andorinha(c,x,y,t,Math.cos(v.angulo)<0?-1:1,.72,!!v.marca?.revoada,rapida);
  }
  function abrir(){
    const grupo=atual(),alvo=grupo?.destino||maisPerto(p);
    const tarefa=completo()?'O pelicano traz duas pranchas por dia. Volte ao trapiche e abra este diário para recolher a entrega.':
      'Escolha Ponte (3º ícone). A partir da praia, una cinco pranchas pelos lados. Pesque na borda para atrair o Fiscal do Lanche.';
    const op=[];
    if(completo()&&pronto()){
      const hoje=s.feito.entregaFiscal===dia();
      op.push([hoje?'Entrega recolhida hoje':'Recolher 2 pranchas',()=>{
        if(!pronto()||s.feito.entregaFiscal===dia())return;
        s.feito.entregaFiscal=dia();ganha({prancha:2});fechar();avisar('O fiscal trouxe duas pranchas!');
      },!hoje]);
    }
    const consulta=alvo&&{...alvo,pendente:!!v.ativo},indice=op.length;
    const texto=()=>consulta.pendente?'Consultando canal…':consulta.fechado?'Canal fechado':'Marcar meu trapiche';
    const pode=()=>!consulta.pendente&&!consulta.fechado&&!v.marca?.cabo;
    if(consulta){
      verificar([consulta]);
      op.push([texto(),()=>marcar(alvo),pode()]);
    }
    if(pontas.length)op.push(['Rotas dos trapiches',rotas]);
    op.push(['Marcar Praia do Porto',()=>marcar(praiaDoPorto())]);
    painel('O fiscal do trapiche','<small>Trapiches de pesca · '+pontas.length+' &nbsp; ✦ &nbsp; Pranchas · '+s.bolsa.prancha+'</small><p>'+tarefa+'</p>'+
      (grupo?'<p>Peças ligadas · '+grupo.casas.length+' &nbsp; '+(grupo.valido?'Pronto para pescar!':!grupo.ponta?'Ligue à terra e deixe uma borda com água livre.':grupo.casas.length===4?'Falta uma prancha.':'Faltam '+(5-grupo.casas.length)+' pranchas.')+'</p>':'')+
      '<p>Perto do veleiro, use Pescar na praia no diário. Na bancada, 3 madeiras e 2 pedras rendem 8 pranchas.</p>',op);
    if(consulta?.pendente){
      const btn=document.querySelectorAll('#conteudo>button:not(.fechar)')[indice];
      observar([consulta],btn,()=>{btn.textContent=texto();btn.disabled=!pode()});
    }
    retrato();
  }
  function retrato(){
    const cv=document.createElement('canvas');cv.width=300;cv.height=174;
    const corpo=document.querySelector('#conteudo>div');
    corpo.className='fiscal';
    const texto=document.createElement('section');
    texto.append(...corpo.childNodes);corpo.append(cv,texto);
    const a=cv.getContext('2d');
    function pintar(ms){
      if(!cv.isConnected||!cv.closest('dialog')?.open)return;
      a.clearRect(0,0,300,174);
      Animacao.pelicano(a,145,156,ms/1000,1,1.56,false);
      requestAnimationFrame(pintar);
    }
    requestAnimationFrame(pintar);
  }
  function visita(){
    if(completo()||!pronto())return;
    painel('O fiscal do trapiche','<small>O pelicano olha para a sua mochila.</small><p>“Opa! Isso aí é lanche? Fortalece o pai!”</p>'+
      '<p>Da Roça reconhece o pedido do Igor. Divida um peixe agora e receba duas pranchas por dia.</p>',[
      ['Dividir 1 peixe',()=>{
        if(completo()||!pronto()||s.bolsa.peixe<1)return;
        s.bolsa.peixe--;s.feito.entregaFiscal=dia();ganha({prancha:2});descobrir(18);
        painel('Fortalece o pai!','<p>“Igor, tu acabou de comer!”</p><p>“Aquilo foi o aperitivo. FORTALECE O PAI!”</p>'+
          '<p>+2 pranchas · +12 moedas · +28 XP</p><p>A partir de amanhã, abra o diário no trapiche para buscar mais duas pranchas por dia. Os registros do aquário ficam com você.</p>',
          [['Voltar ao trapiche',fechar]]);
        retrato();
      },s.bolsa.peixe>0],
      ['Guardar o peixe',fechar]
    ]);
    retrato();
  }
  // Uma estaca por trapiche, independente da posição do herói.
  function estaca(a){
    const agua=(du,dv)=>a.u+du>=0&&a.u+du<Ilhas.fim&&a.v+dv>=-63&&a.v+dv<187&&tipo(a.u+du,a.v+dv)==='mar';
    for(const [du,dv] of [[-3,0],[3,0],[-3,2],[3,2],[-3,-2],[3,-2],[0,3],[0,-3]]){
      if([1,2,3].every(j=>agua(Math.round(du*j/3),Math.round(dv*j/3))))
        return {x:a.x+du*16,y:a.y+dv*16-7,lado:du>0?-1:1};
    }
    return {x:a.x,y:a.y-7,lado:1,semPoste:true};
  }
  function posicao(){
    const b=pouso.poste;
    const f=max(0,min(1,(s.tempo-voo.inicio)/voo.duracao));
    const u=f*f*(3-2*f);
    const altura=voo.altura*sin(PI*f);
    const x=voo.x+(b.x-voo.x)*u,y=voo.y+(b.y-voo.y)*u;
    return {x,y,altura,f};
  }
  function atualizar(){
    if(pendente)revisar();
    const perto=maisPerto(p);
    if(!perto||dist(perto)>580){pouso=null;return}
    // Uma margem de 32 px evita idas e voltas no meio do caminho.
    const a=pouso&&pouso.ativo&&dist(pouso)<dist(perto)+32?pouso:perto;
    if(a===pouso)return;
    const b=a.poste;
    const anterior=pouso&&posicao();
    if(!anterior||hypot(anterior.x-b.x,anterior.y-b.y)>900){
      voo={x:b.x-284*b.lado,y:b.y-102,altura:47,inicio:s.tempo,duracao:1.75,lado:b.lado};
    }else if(pouso.poste.x!==b.x||pouso.poste.y!==b.y){
      // Mude de direção a partir da posição real, mesmo em pleno voo.
      const {x,y,altura}=anterior,d=hypot(x-b.x,y-b.y);
      voo={x,y:y-altura,altura:min(115,40+d*.18),inicio:s.tempo,
        duracao:min(3.8,.84+d/225),lado:x>b.x?-1:1};
    }
    pouso=a;
  }
  function poste(a,t){
    const {x,y,semPoste}=a.poste;
    if(semPoste)return;
    const dx=a.x-x,dy=a.y-y-14;
    const {q,o,r,g}=Paisagem.pincel(c);
    c.save();c.translate(x,y+14);
    const corda='M0 -10Q'+dx*.48+' '+(5+dy*.5)+' '+dx+' '+dy;
    q(corda,null,'#653739',3);q(corda,null,'#ffc570',1.6);
    o(0,4,16,5,'#0432476b');
    o(0,4,17+sin(t*4)*3,6,null,'#d9fff7b0',.9);
    r(-6,-16,12,20,3,g(-16,4,'#a65535','#54334a'),'#312539',1.4);
    for(let j=0;j<3;j++)r(-7,-12+j*2,14,2,1,'#ffca77','#5c3035',.6);
    o(0,-15,9,4,'#ffc675','#542c32');
    if(noite())Paisagem.luz(c,0,-22,61,'#ffb158b0');
    c.restore();
  }
  function desenhar(t,ancorado){
    if(ancorado)return;
    for(const a of pontas){
      if(dist(a)>620)continue;
      poste(a,t);
      const apoio=pontes.apoio(a);
      if(apoio)Paisagem.linha(c,a.x,a.y-4,30,0,'#834537',4);
      Animacao.flamula(c,a.x+(apoio?30:9),a.y-7,t,a.numero,cor(a),noite());
    }
    if(!pouso)return;
    const {x,y,altura,f}=posicao(),b=pouso.poste;
    const pousando=min(1,max(0,(f-.78)/.22));
    const {o}=Paisagem.pincel(c);
    o(x,y+10,17+altura*.06,5,'#11304445');
    const impacto=(s.tempo-voo.inicio-voo.duracao);
    if(impacto>=0&&impacto<.55){
      c.save();c.globalAlpha=1-impacto/.55;
      o(x,y+16,10+impacto*56,4+impacto*18,null,'#fffbd7',1.5);c.restore();
    }
    const lado=f<.96?voo.lado:b.lado;
    Animacao.pelicano(c,x,y-altura,t,lado,.53,f<1,pousando,impacto);
    if(dist(pouso)<156&&f===1&&!pronto()&&!(v.ativo&&pontes.apoio(pouso)))legenda(x-b.lado*28,y-67,'Fiscal do trapiche');
  }
  const chegou=m=>!v.ativo&&!s.carro.dentro&&!p.agua&&pe()===chave(floor(m.x/16),floor(m.y/16));
  return {revisar,abrir,rotas,lista,observar,acompanhar,entregar,praiaDoPorto,desenhar,atualizar,visita,pronto,chegou};
}

// O sonho de Dedé. Só o lampião em andamento perde a carga ao sair do círculo.
function criarSoneca({s,p,v,c,dist,painel,fechar,marcar,descobrir,salvar,som,faisca,legenda,noite,avisar}){
  const {sin,cos,min,max,abs,PI}=Math;
  const {pincel,luz,sorte}=Paisagem;
  const ilha=Ilhas.soneca;
  const lampioes=[[-120,-24,'Poente','#ffb44a'],[0,112,'Sul','#79edff'],[120,-24,'Nascente','#ffa6dc']]
    .map(([x,y,nome,cor])=>({x:ilha.x+x,y:ilha.y+y,nome,cor}));
  const n=()=>s.feito.soneca||0;
  const fim=()=>!!s.feito.segredo20;
  const perto=()=>dist(ilha)<310&&!v.ativo&&!s.carro.dentro&&!p.agua;
  const alvo=()=>lampioes[n()]||ilha;
  let carga=0;
  function atualizar(dt,dx,dy){
    const a=lampioes[n()];
    if(!a||!perto()||dist(a)>32||dx||dy){carga=0;return}
    carga=min(1,carga+dt/1.65);
    if(carga<1)return;
    carga=0;s.feito.soneca=n()+1;
    faisca(a.x,a.y-39,a.cor,26,68);som(550,.28,'triangle',900);
    avisar(n()===3?'A coruja acordou!':n()+'/3 • Lampião aceso!');
    salvar();
  }
  function objetivo(){
    if(!perto()||fim())return;
    const a=alvo();
    if(n()===3)return Veleiro.seta(a,p)+' Fale com a coruja';
    return dist(a)<=32?'Fique parado • '+Math.floor(100*carga)+'%':
      Veleiro.seta(a,p)+' Lampião do '+a.nome+' · '+n()+'/3';
  }
  function retrato(){
    const cv=document.querySelector('.sonho canvas'),g=cv.getContext('2d');
    function pintar(ms){
      if(!cv.isConnected||!cv.closest('dialog')?.open)return;
      g.clearRect(0,0,300,238);
      Animacao.coruja(g,145,218,ms/1000,n()===3,2.06,sin(ms*.001));
      requestAnimationFrame(pintar);
    }
    requestAnimationFrame(pintar);
  }
  function diario(){
    const op=[];
    if(fim())op.push([s.semLuar?'Acender luz da coruja':'Apagar luz da coruja',()=>{s.semLuar=!s.semLuar;fechar()}]);
    op.push(['Marcar Ilha da Soneca',()=>marcar(ilha)],['Voltar',fechar]);
    const texto=fim()?'A luz da coruja acompanha seus passos ao ar livre durante a noite.':
      n()===3?'Os três lampiões estão acesos. Fale com a coruja na praça da lua.':
      'A sudeste do Baixio de Âmbar, uma coruja adormeceu entre os jasmins. Desembarque e siga as luzes. Fique parado no círculo dourado até acender cada lampião. Depois, volte à coruja.';
    painel('Ilha da Soneca','<div class="revoada sonho"><canvas width="300" height="238"></canvas><section><small>Lampiões · '+n()+'/3</small><p>'+texto+'</p></section></div>',op);
    retrato();
  }
  function acordar(){
    if(fim()||n()!==3)return diario();
    descobrir(20);
    painel('Dedé Fumacinha','<div class="revoada sonho"><canvas width="300" height="238"></canvas><section><small>A coruja desperta.</small><p>“Acorda, Dedé!”</p><p>“Hã? Eu tô acordado... acho.”</p></section></div>'+
      '<p>Da Roça reconhece a voz do colega. A neblina se desfaz e um pontinho de luar começa a seguir seus passos.</p><p>+12 moedas · +28 XP · Luz da coruja</p>',
      [['Guardar a luz',fechar]]);
    retrato();
  }
  function contexto(){
    if(perto()&&dist(ilha)<63)return [n()===3&&!fim()?'Acordar a coruja':'Ouvir a coruja',acordar];
  }
  function cenario(lista,t){
    if(dist(ilha)>910)return;
    for(const [i,a] of lampioes.entries()){
      const ativo=i===n(),aceso=i<n();
      const {o}=pincel(c);
      o(a.x,a.y,32,26,'#41415d50','#fff6c277',1.6);
      if(ativo||aceso)o(a.x,a.y,32,26,ativo?'#fff4a324':a.cor+'28',ativo?'#fffbb1':a.cor,2.3);
      lista.push([a.y-19,()=>{
        if(abs(p.x-a.x)<22&&p.y<a.y-19&&p.y>a.y-94)c.globalAlpha=.45;
        Animacao.lampiaoDaLua(c,a.x,a.y-19,t,a.cor,aceso,ativo&&carga);
      }]);
    }
    const {x,y}=ilha;
    lista.push([y-12,()=>{
      const {o,q,r,g}=pincel(c);
      c.save();c.translate(x,y-15);
      if(p.y<y-12&&p.y>y-104&&abs(p.x-x)<38)c.globalAlpha=.44;
      o(0,3,48,9,'#20315f66');
      r(-34,-12,68,17,5,g(-12,6,'#ddd8c2','#786681','#393659'),'#332744',1.8);
      r(-39,-18,78,9,4,g(-18,-9,'#ffdfa8','#9c776a'),'#413253',1.8);
      q('M-17 -7H17M0 -11L5 -6L0 0L-5 -6Z','#ffda82','#fee49c',1.2);
      Animacao.coruja(c,0,-16,t,n()===3,.91,max(-1,min(1,(p.x-x)/60)));
      if(n()<3){
        c.textAlign='center';c.font='bold 13px Space';
        for(let j=0;j<3;j++){
          const u=(t*.46+j/3)%1;
          c.save();c.globalAlpha=sin(u*PI);c.fillStyle='#fffced';
          c.fillText('z',37+12*u+sin(u*7)*6,-72-u*46);c.restore();
        }
      }
      c.restore();
    }]);
  }
  function luzes(t){
    if(fim()&&!s.semLuar&&noite()&&!v.ativo&&!s.carro.dentro){
      luz(c,p.x,p.y-21,127,'#ffe3a72a');
      const x=p.x+28*cos(1.6*t),y=p.y-42+7*sin(t*3);
      luz(c,x,y,24,'#fff0a7cc');pincel(c).o(x,y,2.5,2.5,'#fffae2');
    }
    if(dist(ilha)>690)return;
    const {q,o}=pincel(c);
    const {x,y}=ilha;
    if(!fim()){
      for(let j=0;j<14;j++){
        const u=(sorte(j*71)+t*.034)%1;
        const h=y-195+412*sorte(j*19);
        const d=x+516*u-258;
        c.save();c.globalAlpha=.13*sin(u*PI);
        c.translate(d,h+sin(t*.6+j)*5);c.scale(1,.17);
        luz(c,0,0,128,'#dcfaff');c.restore();
      }
    }
    if(noite())luz(c,x,y-71,122,'#ffcf9220');
    for(const [i,a] of lampioes.entries()){
      if(i<n())luz(c,a.x,a.y-55,91,a.cor+'53');
      if(i!==n())continue;
      c.save();c.translate(a.x,a.y);
      o(0,0,32+sin(t*4)*3,26+sin(t*4)*2,null,'#ffef86',2);
      if(carga){
        c.beginPath();c.ellipse(0,0,32,26,0,-PI/2,PI*(2*carga-.5));
        c.strokeStyle='#71fff1';c.lineWidth=5;c.stroke();
      }
      c.restore();
    }
    if(fim()||!perto())return;
    const a=alvo();
    if(dist(a)>35){
      for(let j=0;j<12;j++){
        const u=(j/12+t*.4)%1;
        const px=p.x+(a.x-p.x)*u,py=p.y+(a.y-p.y)*u-9*sin(u*PI);
        c.save();c.translate(px,py);c.globalAlpha=sin(PI*u);
        luz(c,0,0,10,'#fff98cbf');q('M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z','#fffbd8');c.restore();
      }
    }
    if(n()===3&&dist(ilha)>63)legenda(x,y-127,'Acorde a coruja');
  }
  return {diario,atualizar,objetivo,contexto,cenario,luzes};
}

// Canal entre o Jardim do Trio e o Pontal. Nenhuma peça de terreno é substituída.
function criarTartarugas({s,p,v,c,dist,mar,painel,fechar,marcar,descobrir,salvar,som,faisca,legenda,noite,avisar}){
  const {sin,cos,PI,hypot,min,max,round}=Math;
  const {luz,pincel}=Paisagem;
  // O alvo, o recife e o nado usam a mesma origem. Uma tabela de somas
  // permite examinar cada quadrado de água sem percorrer o seu interior.
  const originais=[[6144,1664],[6544,1792],[6960,1664]].map(([x,y],i)=>({x,y,i}));
  const jardins=originais.slice();
  function desviar(a){
    const alcance=24,borda=8,lado=2*(alcance+borda),passo=lado+1;
    const inicioX=a.x-lado*8,inicioY=a.y-lado*8;
    const soma=new Uint16Array(passo*passo);
    for(let j=0;j<lado;j++){
      let linha=0;
      for(let i=0;i<lado;i++){
        if(!mar(inicioX+i*16+8,inicioY+j*16+8))linha++;
        soma[(j+1)*passo+i+1]=linha+soma[j*passo+i+1];
      }
    }
    for(const r of [8,7]){
      let melhor,valor=Infinity;
      for(let dv=-alcance;dv<=alcance;dv++)for(let du=-alcance;du<=alcance;du++){
        const d=du*du+dv*dv;
        if(d>=valor)continue;
        const k=(lado/2+dv-r)*passo+lado/2+du-r,w=r*2;
        if(soma[k+w*passo+w]+soma[k]-soma[k+w]-soma[k+w*passo])continue;
        const x=a.x+16*du,y=a.y+16*dv;
        if(jardins.some(b=>b.i!==a.i&&hypot(b.x-x,b.y-y)<240))continue;
        if(Pescaria.baixios.some(b=>hypot(b.x-x,b.y-y)<264))continue;
        melhor={x,y,i:a.i};valor=d;
      }
      if(melhor)return melhor;
    }
    return {...a,bloqueado:true};
  }
  function revisar(pranchas){
    for(const a of originais)jardins[a.i]=a;
    if(pranchas.size)for(const a of originais){
      for(const {x,y} of pranchas.values()){
        if(Math.abs(x-a.x)>128||Math.abs(y-a.y)>128)continue;
        jardins[a.i]=desviar(a);break;
      }
    }
    if(v.marca?.tartaruga){
      const destino=alvo();
      if(destino)marcar(destino,true);
      else{v.marca=null;avisar('Recife coberto • retire pranchas e marque de novo no diário.')}
    }
  }
  const fim=()=>!!s.feito.segredo21;
  const n=()=>fim()?3:s.feito.tartarugas||0;
  const seguindo=()=>v.marca?.tartaruga&&!v.corrida&&!v.busca&&!fim();
  const perto=()=>v.ativo&&seguindo()&&dist(v.marca)<180;
  const raio=110,percurso=9;
  let metros=0,ultimo=null;
  const mergulhos=[0,0,0],profundidade=[0,0,0];
  function alvo(){
    const a=jardins[fim()?1:n()];
    if(a.bloqueado)return;
    return {...a,nome:fim()?'Jardim das Tartarugas':'Tartaruga '+(n()+1)+'/3',tartaruga:!fim()};
  }
  function diario(){
    const op=[];
    if(fim())op.push([s.semFlores?'Acender rastro de flores':'Apagar rastro de flores',()=>{s.semFlores=!s.semFlores;fechar()}]);
    if(!alvo())op.push(['Recife coberto • retire algumas pranchas',null,false]);
    else if(seguindo())op.push(['Pausar travessia',()=>{v.marca=null;fechar()}]);
    else op.push([fim()?'Voltar ao jardim':'Marcar tartaruga '+(n()+1)+'/3',()=>marcar(alvo()),!v.marca?.cabo]);
    op.push(['Voltar',fechar]);
    painel('Jardim das Tartarugas','<div class="revoada"><canvas width="300" height="216"></canvas><section><small>'+
      (fim()?'★ Allef Sem Freio':'Ao sul do Jardim do Trio · '+n()+'/3')+'</small><p>'+
      (fim()?'“Passou do ponto, Allef!”<br>“É resenha, pô!”<br>+12 moedas · +28 XP<br>O veleiro ganhou um rastro de flores luminosas.':
       'Pilote até o círculo dourado. Segure Freio (J) e uma direção. Percorra 9 m dentro dele sem passar de 20 km/h. Se acelerar, a tartaruga mergulha. Tente de novo quando ela voltar.')+'</p></section></div>',op);
    const cv=document.querySelector('.revoada canvas'),g=cv.getContext('2d');
    function pintar(ms){
      if(!cv.isConnected||!cv.closest('dialog')?.open)return;
      g.clearRect(0,0,300,216);
      Animacao.tartaruga(g,148,102,ms/1000,1,2.57,n()%3);
      requestAnimationFrame(pintar);
    }
    requestAnimationFrame(pintar);
  }
  function atualizar(dt,ancorado){
    for(let i=0;i<3;i++){
      mergulhos[i]=max(0,mergulhos[i]-dt);
      profundidade[i]=min(mergulhos[i]*2.2,1,profundidade[i]+3.6*dt);
    }
    const a=v.marca;
    if(!perto()||ancorado||dist(a)>raio){metros=0;ultimo=null;return}
    const i=n(),rapido=round(hypot(v.vx,v.vy)*.36)>20;
    if(rapido||mergulhos[i]){
      if(rapido){
        if(!mergulhos[i])avisar('Passou do ponto, Allef! • Use o freio');
        mergulhos[i]=1.35;
      }
      metros=0;ultimo=null;return;
    }
    // Conte o deslocamento real do casco. Empurrar uma ponte não dá pontos.
    if(ultimo&&ultimo.marca===a)metros+=min(56*dt,hypot(p.x-ultimo.x,p.y-ultimo.y))/8;
    else metros=0;
    ultimo={x:p.x,y:p.y,marca:a};
    if(metros<percurso)return;
    metros=0;ultimo=null;s.feito.tartarugas=i+1;
    faisca(p.x,p.y-24,'#b9ffcf',38);som(540+100*i,.33);
    if(i===2){
      v.marca=null;descobrir(21);diario();
    }else{
      const destino=alvo();
      if(destino){marcar(destino,true);avisar('Travessia '+(i+1)+'/3 • Siga a bússola')}
      else{v.marca=null;avisar('Próximo recife coberto • retire pranchas e volte ao diário.')}
      salvar();
    }
  }
  function objetivo(){
    if(mergulhos[n()])return 'Freie • espere a tartaruga subir';
    return 'Freio + direção · '+Math.floor(metros)+' / 9 m';
  }
  const corDoAro=()=>mergulhos[n()]?'#ff9476':metros?'#85ffcd':'#ffdc76';
  function circulo(t){
    const {x,y}=v.marca,{o}=pincel(c),cor=corDoAro();
    o(x,y,raio,raio,'#fff3a515','#00375180',5);
    c.save();c.setLineDash([8,6]);c.lineDashOffset=-t*14;
    o(x,y,raio,raio,null,cor,2.5);c.restore();
    if(metros){
      c.beginPath();c.arc(x,y,raio,-PI/2,-PI/2+2*PI*metros/percurso);
      c.lineWidth=6;c.strokeStyle=cor;c.stroke();
    }
  }
  function desenhar(dentro,t){
    for(const a of jardins){
      if(a.bloqueado||!dentro(a,244))continue;
      const {i,x,y}=a;
      Animacao.jardimCoral(c,x,y,t,i,mar);
      if(i===n()&&seguindo())circulo(t);
      const u=t*.54+i*1.8,d=profundidade[i];
      const tx=x+sin(u)*69,ty=y-77+sin(u*2)*18;
      if(!mar(tx,ty))continue;
      Paisagem.oval(c,tx,ty+12,36,14,'#06375858');
      // O eixo do casco acompanha a tangente da trajetória em oito.
      c.save();c.translate(tx,ty);c.rotate(Math.atan2(36*cos(2*u),69*cos(u)));
      Animacao.tartaruga(c,0,0,t+.4*i,1,.84,i,d);
      c.restore();
      if(d>0){
        const {o}=pincel(c);
        o(tx,ty,36+12*d,11+6*d,null,'#edffffb8',1.6);
        for(let j=0;j<6;j++)o(tx+sin(j*4)*22,ty+12-(j+t*3)%6*8,1+j*.45,1+j*.45,'#effbff55','#f3fffd',1);
      }
    }
  }
  function luzes(t){
    if(fim()&&v.ativo&&!s.semFlores&&hypot(v.vx,v.vy)>25){
      const {o}=pincel(c);
      for(let j=0;j<9;j++){
        const u=(t*1.55+j/9)%1,l=(j%2?1:-1)*(10+18*u);
        const x=v.x-cos(v.angulo)*(31+65*u)-sin(v.angulo)*l,y=v.y-sin(v.angulo)*(31+65*u)+cos(v.angulo)*l;
        if(!mar(x,y))continue;
        c.save();c.globalAlpha*=sin(PI*u);c.translate(x,y);c.rotate(j+t*2);
        luz(c,0,0,16,'#ffb383be');
        for(let k=0;k<5;k++){c.rotate(.4*PI);o(0,-3.2,1.9,3,j%2?'#fff6ba':'#ff9890')}
        o(0,0,2,2,'#ffe260');c.restore();
      }
    }
    if(!seguindo()||dist(v.marca)>640)return;
    const {x,y}=v.marca;
    const cor=corDoAro();
    if(noite())luz(c,x,y,178,'#2effc768');
    legenda(x,y-131,'Tartaruga '+(n()+1)+'/3 · até 20 km/h',cor);
  }
  return {centro:originais[1],revisar,alvo,diario,perto,objetivo,atualizar,desenhar,luzes};
}

// A ponte retrátil é um acessório. O piso e a numeração dos trapiches
// continuam intactos. Só a carta e a física do veleiro usam a passagem.
function criarPontes({s,p,v,c,dist,mar,painel,fechar,noite,avisar,legenda,descobrir,som,faisca}){
  const {floor,hypot,abs,max,min,PI,sin}=Math;
  const trechos=[],abertas=new Set();
  const chave=(u,w)=>u+','+w;
  const movel=(u,w)=>abertas.size>0&&abertas.has(chave(u,w));
  const canal=(x,y)=>mar(x,y)||movel(floor(x/16),floor(y/16));
  const apoio=b=>trechos.some(a=>a.vertical?b.x===a.x&&abs(b.y-a.y)===56:b.y===a.y&&abs(b.x-a.x)===56);
  const meio=([u,w,vertical])=>({x:u*16+(vertical?8:0),y:w*16+(vertical?0:8),vertical});
  const celula=([u,w,vertical],j)=>[u+(vertical?0:j),w+(vertical?j:0)];
  function valido(base){
    for(let j=-4;j<4;j++){
      const [u,w]=celula(base,j),k=chave(u,w);
      if(s.blocos[k]!=='ponte'||s.objetos[k])return false;
      if(j===-4||j===3)continue;
      for(const d of [-16,16])if(!mar(u*16+8+(base[2]?d:0),w*16+8+(base[2]?0:d)))return false;
    }
    return true;
  }
  function revisar(){
    if(s.mina||s.torre)return;
    trechos.length=0;abertas.clear();
    if(!s.pontes)return;
    s.pontes=s.pontes.filter(base=>{
      if(!valido(base))return false;
      trechos.push({...meio(base),base});
      for(let j=-3;j<3;j++)abertas.add(chave(...celula(base,j)));
      return true;
    });
  }
  revisar();
  function ancorar(){
    delete v.entradaPonte;
    if(!movel(floor(v.x/16),floor(v.y/16)))return;
    const a=Veleiro.margem(v,mar,48);
    if(a)Object.assign(v,a);
  }
  function procurar(){
    const u=floor(p.x/16),w=floor(p.y/16);
    let melhor,limite=112;
    for(let i=u-7;i<=u+7;i++)for(let j=w-7;j<=w+7;j++){
      if(s.blocos[chave(i,j)]!=='ponte')continue;
      for(const vertical of [false,true]){
        const base=[i,j,vertical],a=meio(base),d=dist(a);
        if(d>limite||!valido(base)||trechos.some(b=>hypot(b.x-a.x,b.y-a.y)<128))continue;
        limite=d;melhor=base;
      }
    }
    return melhor;
  }
  function diario(rever){
    const atual=trechos.filter(a=>dist(a)<=112).sort((a,b)=>dist(a)-dist(b))[0];
    const base=atual?.base||procurar();
    const perto=atual&&v.ativo&&dist(atual)<68;
    const texto=atual?(perto?'Afaste o barco do vão antes de retirar o motor.':'O motor recolhe a madeira quando o veleiro se aproxima. Cruze pelo meio para acordar o guardião.'):
      base?'Encaixe o motor de Kaua na fileira de pranchas mais próxima. A ponte abre para o veleiro e fecha para quem anda a pé.':
      'Na água, construa uma fileira reta de 8 pranchas sem objetos, com mar livre dos dois lados. Aproxime-se do meio e abra este painel. Na bancada, 3 madeiras e 2 pedras rendem 8 pranchas.';
    const op=[];
    if(base)op.push([atual?'Retirar motor':'Instalar motor grátis',()=>{
      if(atual)s.pontes=s.pontes.filter(b=>b!==base);
      else (s.pontes??=[]).push(base);
      rever();som(atual?280:560,.26);fechar();
      avisar(atual?'Motor retirado • pranchas preservadas':'Motor instalado • atravesse de veleiro pelo meio');
    },!perto]);
    op.push(['Voltar',fechar]);
    painel('Ponte do Jaglion','<div class="revoada"><canvas width="300" height="216"></canvas><section><small>'+
      (s.feito.segredo22?'★ JAGLION!!!':'Oficina de Kaua')+' · '+trechos.length+' em uso</small><p>'+texto+'</p></section></div>'+
      (base?'<p>O motor não consome materiais. Alterar o vão desmonta o mecanismo.</p>':''),op);
    const cv=document.querySelector('.revoada canvas'),g=cv.getContext('2d');
    function pintar(ms){
      if(!cv.isConnected||!cv.closest('dialog')?.open)return;
      g.clearRect(0,0,300,216);
      Animacao.jaglion(g,140,188,ms/1000,1,2.1,0,true);
      requestAnimationFrame(pintar);
    }
    requestAnimationFrame(pintar);
  }
  function atualizar(){
    // Só há travessia se o casco entrou por uma margem e saiu pela outra.
    // Guarde o lado de entrada ao salvar no meio do vão.
    const entrada=v.entradaPonte;
    if(v.ativo&&!v.corrida)for(const a of trechos){
      const dx=p.x-a.x,dy=p.y-a.y;
      const tangente=a.vertical?dy:dx,normal=a.vertical?dx:dy;
      if(abs(tangente)>=48||abs(normal)>68)continue;
      const mesmo=entrada?.x===a.x&&entrada.y===a.y;
      if(abs(normal)<=14){
        if(!mesmo&&entrada)delete v.entradaPonte;
        return;
      }
      const lado=Math.sign(normal);
      if(mesmo&&entrada.lado===lado)return;
      v.entradaPonte={x:a.x,y:a.y,lado};
      if(mesmo){
        a.salto=s.tempo;a.de=a.margem||-1;a.margem=-a.de;
        if(!s.feito.segredo22){
          som(742,.3);faisca(p.x,p.y-22,'#ffce77',36);descobrir(22);
        }
      }
      return;
    }
    if(entrada)delete v.entradaPonte;
  }
  function desenhar(dentro,t){
    for(const a of trechos){
      if(!dentro(a,160))continue;
      const f=v.ativo?min(1,max(0,(196-dist(a))/110)):0;
      Animacao.ponteMovel(c,a,t,f*f*(3-2*f));
    }
  }
  function luzes(t){
    for(const a of trechos){
      if(dist(a)>730)continue;
      const f=a.salto==null?1:min(1,max(0,(s.tempo-a.salto)/.95));
      const salto=sin(f*PI),d=56*(f<1?a.de*Math.cos(PI*f):a.margem||-1);
      const x=a.x+(a.vertical?0:d),y=a.y+(a.vertical?d:0);
      if(noite())for(const j of [-56,56])Paisagem.luz(c,a.x+(a.vertical?0:j),a.y+(a.vertical?j:0)-12,64,'#ffad4fbb');
      const alerta=dist(a)<184;
      c.save();
      if(!v.ativo&&hypot(p.x-x,p.y-y)<29)c.globalAlpha=.35;
      Animacao.jaglion(c,x,y-10-105*salto,t,f<1?-a.de:d<0?1:-1,.6,salto,alerta);
      c.restore();
      if(v.ativo&&alerta&&dist(a)>94&&!s.feito.segredo22)legenda(a.x,a.y-(a.vertical?125:69),'Cruze pelo meio');
    }
  }
  function mapa(g,escala){
    const {o,r}=Paisagem.pincel(g);
    for(const a of trechos){
      g.save();g.translate(a.x,a.y);g.scale(1/escala,1/escala);
      if(a.vertical)g.rotate(PI/2);
      r(-9,-2,18,4,2,'#ffda75','#12363f',1);
      for(const d of [-1,1])o(7*d,0,2,2,'#5affef','#154552',1);
      g.restore();
    }
  }
  return {canal,movel,apoio,revisar,ancorar,diario,atualizar,desenhar,luzes,mapa};
}
