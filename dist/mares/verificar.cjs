// Teste isolado, requer Playwright e Chromium. Sem argumento, usa o servidor da pasta dist.
// node dist/mares/verificar.cjs [caminho-do-html-offline]
// ORIGEM define a raiz do servidor com barra final. CHROMIUM define o executável opcional.
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
 const page=await b.newPage({viewport:{width:760,height:416},hasTouch:true});
 const erros=[];page.on('pageerror',e=>erros.push(e.stack.slice(-400)));
 page.on('console',m=>{
  if(/WebGL.*(INVALID|CONTEXT_LOST)|context lost/i.test(m.text()))console.warn(m.text().slice(-300));
  if(m.type()==='error')erros.push(m.text().slice(-450))});
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>{};localStorage.setItem('da-roca-mares-v1','antigo')});
 if(process.argv[2]){
  await page.route('**/offline/',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
  await page.context().setOffline(true)
 }
 await page.goto((process.env.ORIGEM||'http://127.0.0.1:8080/')+(process.argv[2]?'offline':'mares')+'/');
 if(erros.length)throw Error(erros);
 const run=(fn)=>page.evaluate(fn);
 // As regressões de partidas anteriores rodam com o gerador original.
 await run(()=>{localStorage.removeItem(prefixo+1978);carregar(1978,2);hud()});
 await page.keyboard.press('e');
 console.log(await run(()=>[$('painel').open,$('folha').innerText.slice(0,120)]));
 await page.locator('.destaque').tap();await page.locator('.fechar').tap();
 await page.keyboard.down('Shift');await page.keyboard.down('d');await page.keyboard.down('s');
 console.log(await run(()=>{for(let i=0;i<10;i++)atualizar(.025);return [s.x,s.z,s.feito]}));await page.keyboard.up('d');await page.keyboard.up('s');await page.keyboard.up('Shift');
 console.log(await run(()=>{
  window.check=(x,m)=>{if(!x)throw Error(m)};
  window.avanca=t=>{for(let i=0;i<t*40;i++)atualizar(.025)};
  window.clicar=i=>$('folha').querySelectorAll('button:not(.fechar)')[i].click();
  window.levar=(x,z)=>{s.x=x;s.z=z;s.y=altura();soltar()};
  check(s.x>1.35&&s.feito[0]===true,'Conversa e corrida');
  levar(-3,-1);agir();clicar(0);check(0 in s.tarefas,'guilda');fechar();
  levar(2,-1);agir();clicar(3);check(s.balde&&forja>0,'balde');avanca(forja+.1);
  levar(4,1.7);tecla.j=true;avanca(.95);soltar();avanca(.4);check(s.bolsa.pedra===5,'pedra');
  levar(-5,-.3);tecla.j=true;avanca(1.48);soltar();avanca(.4);check(s.bolsa.cacau===1,'árvore');
  levar(0,0);s.ang=1.57;plano='bloco';agir();check(cel(1,0).obj==='bloco','bloco');agir();check(cel(1,0).camadas===2&&ocupado(1,0),'empilhar');plano='remover';agir();plano='remover';agir();check(!cel(1,0).obj,'desmontar');
  s.bolsa.madeira+=15;plano='abrigo';levar(7,0);s.ang=0;let sitio;
  for(let x=0;x<24;x++)for(let z=0;z<14;z++){levar(x,z);if(valido(naFrente()))sitio=[x,z]}
  check(sitio,'lugar casa');levar(...sitio);const casa=naFrente();agir();check(cel(casa.x,casa.z).obj==='abrigo','casa');
  levar(17,0);tecla.d=tecla.s=true;tecla.shift=true;
  for(let j=0;j<125&&!molhado();j++)atualizar(.025);
  soltar();check(molhado(),'água');regar();check(s.cheio,'regar');agir();check(s.barco,'embarcou');
  let p=maisPerto(peixes,7);check(p,'cardume');levar(p.x,p.z);avanca(.5);atacar();check(s.bolsa.peixe===1,'pesca');avanca(.55);
  levar(33,0);tecla.d=tecla.s=tecla.shift=true;avanca(3);soltar();check(s.x>40&&contexto().obj==='descer','chegou '+s.x);
  agir();avanca(.1);check(!s.barco&&s.portos.includes(1),'desembarcou');
  salvar();carregar(1978);check(s.bolsa.peixe===1&&s.portos.includes(1)&&cel(casa.x,casa.z).obj==='abrigo','salvar');
  check(localStorage.getItem('da-roca-mares-v1')==='antigo','antigo');
  return 'guilda • bancada • coleta • obras • nado • navegação • pesca • save'
 }));
 console.log(await run(()=>{
  levar(passoIlha*4+9,0);agir();check($('folha').textContent.includes('Faltam'),'portão');fechar();
  for(let i=1;i<=4;i++){
   levar(passoIlha*i+9,0);agir();clicar(0);check(s.sub===i+1,'mina');
   let ba=locais.find(l=>l.tipo==='bau');levar(ba.x+1,ba.z);agir();check(!cel(ba.x,ba.z).obj,'baú');
   if(i===4){
    for(const r of locais.filter(l=>l.tipo==='runa')){levar(r.x,r.z);trocar(r.id);agir()}
    check(Object.keys(s.runas).length===3,'runas')
   }
   levar(44.5,0);agir();clicar(0);check(chefao,'chefão');
   const hp=chefao.hp;
   atacar();avanca(.075);check(chefao.hp===hp,'antes do contato');
   rolar();avanca(.55);check(chefao.hp===hp,'cancelar');
   levar(44.5,0);tecla.j=true;s.bolsa.bolo+=10;
   let combo=new Set();
   for(let j=0;j<1500&&chefao;j++){
    atualizar(.025);if(s.pv<58)recuperar();if(ataque)combo.add(ataque.tipo)
   }
   check(combo.size===3&&s.selos.includes(i),'combo '+i+' '+s.selos+' '+s.pv);
   soltar();
   if(i<4)clicar(0);
  }
  const original=JSON.stringify(s);clicar(0);check(s.fim==='O dia em que o mar voltou','fim1');fechar();
  s=JSON.parse(original);carregarCena();levar(44,0);agir();clicar(1);check(s.fim==='O farol viajante','fim2');fechar();
  return [s.selos,s.fim]
 }));
 console.log(await run(()=>{
  let total=0;
  for(let seed=1;seed<=60;seed++){
   s.seed=seed;s.edicoes={};
   for(let i=1;i<=5;i++){
    s.sub=i;gerar();
    const fila=[[0,0]],ok=new Set(['0,0']);
    for(let j=0;j<fila.length;j++){
     let [x,z]=fila[j];
     for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
      const k=chave(u,v);if(ok.has(k)||!pisoMina.has(k)||ocupado(u,v))continue;
      fila.push([u,v]);ok.add(k)
     }
    }
    for(const l of locais.filter(l=>['runa','altar','bau','cristal'].includes(l.tipo))){
     check(fila.some(([x,z])=>hypot(l.x-x,l.z-z)<1.6),'sem rota '+[seed,i,l.tipo,l.x,l.z])
    }
    total++
   }
  }
  return total+' minas'
 }));
 console.log(await run(()=>{
 const assegurar=(a,n)=>{if(!a)throw Error(n)};
 const avancar=(n)=>{for(let j=0;j<Math.round(n*100);j++)atualizar(.01)};
 carregar(923481,2);
 const ret=[];
 s.x=2;s.z=-1;
 s.bolsa.ferro=6;s.bolsa.madeira=8;oficina(cel(2,-2));
 $('folha').querySelectorAll('button:not(.fechar)')[0].click();
 const fases=new Set();const longa=forja;
 for(let j=0;j<140;j++){
  if(gestos.oficio)fases.add(faseForja(gestos.oficio.f));
  avancar(.05);if(j%18===0)desenhar(s.tempo)
 }
 assegurar(fases.size===10&&s.espada===1&&s.bolsa.ferro===4&&!gestos.oficio,'dez etapas da forja');
 oficina(cel(2,-2));$('folha').querySelectorAll('button:not(.fechar)')[0].click();
 assegurar(forja<longa&&s.espada===2,'versão curta');avancar(3.5);
 ret.push('forja '+fases.size);
 viajar(0,true);bichos=[];s.x=0;s.z=0;s.ang=0;imune=0;
 proteger();const vida=s.pv;dano(20);
 assegurar(s.pv===vida&&gestos.rebater>0,'aparo');
 inimigo(0,2,1,false);
 const b=bichos[0];b.hp=b.max=1000;b.rec=60;atacar();
 assegurar(ataque.contra,'contra');avancar(.13);
 assegurar(b.hp===1000,'dano prematuro');avancar(.09);
 const apos=b.hp;avancar(.22);assegurar(b.hp===apos&&apos<1000,'contato único');
 avancar(.8);carregarGolpe();avancar(.96);soltarGolpe();
 assegurar(ataque.carga===1,'carga máxima');avancar(.43);assegurar(b.hp===apos,'carregado antecipado');
 avancar(.09);assegurar(apos-b.hp>1000-apos,'peso');
 ret.push('aparo, resposta e carga');
 avancar(1);viajar(0);bichos=[];s.tempo=303;s.x=16;s.z=0;avancar(.08);
 assegurar(bichos.some(b=>b.noturno),'criaturas da noite');
 s.tempo=480;avancar(.08);assegurar(!bichos.length,'amanhecer');
 s.x=0;s.z=0;s.ang=PI/2;plano='bloco';acabamento=2;agir();acabamento=4;agir();
 const key=idCasa(1,0);assegurar(s.cores[key].join()==='2,4','cores por camada');
 plano='remover';agir();assegurar(s.cores[key].join()==='2','cor preservada');
 ret.push('noite e cores');
 carregarCena();s.x=4;s.z=1.7;atacar();avancar(.26);
 assegurar(cel(4,3).hp===1,'rachadura');avancar(.34);atacar();avancar(.26);
 assegurar(cel(4,3).obj==='','fratura');
 return ret
}));
 console.log(await run(()=>{
  const exigir=(x,n)=>{if(!x)throw Error(n)};
  const avancar=t=>{for(let i=0;i<Math.round(50*t);i++)atualizar(.02)};
  viajar(0);s.x=-4;s.z=1.8;
  agir(cel(-4,3));$('folha').querySelector('button:not(.fechar)').click();
  avancar(.6);desenhar(s.tempo);
  exigir(gestos.acao?.tipo==='beber'&&gestos.sons.some(a=>a.txt==='GLUP!'),'garrafa');
  avancar(.8);exigir(!gestos.acao,'recuperação da bebida');
  viajar(0,true);bichos=[];
  const l=locais.find(l=>l.tipo==='bau'),a=cel(l.x,l.z),moedas=s.bolsa.moeda;
  s.x=l.x+1;s.z=l.z;agir(a);agir(a);avancar(.52);desenhar(s.tempo);
  exigir(gestos.bau&&s.bolsa.moeda===moedas+10,'tampa e recompensa única');
  avancar(.8);exigir(!gestos.bau&&!cel(l.x,l.z).obj,'fim do baú');
  viajar(0);const peixe=peixes[0];s.x=peixe.x;s.z=peixe.z;s.barco=true;s.y=altura();
  const antes=s.bolsa.peixe;atacar();avancar(.55);desenhar(s.tempo);
  exigir(gestos.pontaVara?.every(Number.isFinite)&&s.bolsa.peixe===antes+1,'linha da vara');
  avancar(.5);exigir(!gestos.acao,'fim da pesca');viajar(0);
  return 'garrafa • baú • pesca'
 }));
 console.log(await run(()=>{
  carregar(923482,2);levar(2,-1);
  Object.assign(s.bolsa,{madeira:7,ferro:1,peixe:1,cacau:1});
  const fabricar=(i,k)=>{
   oficina(cel(2,-2));clicar(i);
   check(gestos.oficio?.k===k&&document.body.classList.contains('ocupado'),'iniciar '+k);
   const duracao=forja;
   agir();atacar();rolar();
   check(!ataque&&esquiva<=0&&!$('painel').open,'bloqueio '+k);
   avanca(.49*duracao);hud();desenhar(s.tempo);
   const m=movimentoBancada(gestos.oficio);
   check([m.cabo,m.ponta,m.segunda].flat().every(Number.isFinite)&&$('objetivo').textContent===receitasAnimadas[k].passos[1],'apoio '+k);
   avanca(forja+.1);hud();
   check(!gestos.oficio&&!document.body.classList.contains('ocupado'),'fim '+k);
   return duracao
  };
  const tempo=fabricar(4,'tocha');
  salvar();carregar(923482,2);
  check(fabricar(4,'tocha')<tempo&&s.bolsa.tocha===9&&s.bolsa.madeira===3,'repetição da receita salva');
  fabricar(5,'bolo');fabricar(3,'balde');
  check(s.bolsa.bolo===4&&s.balde===1&&['madeira','ferro','peixe','cacau'].every(k=>s.bolsa[k]===0),'ingredientes da bancada');
  return 'serrote • repetição após recarregar • moqueca • balde'
 }));
 // Entradas físicas, por toque e por script usam o mesmo relógio da partida.
 await run(()=>{carregar(729003,2);levar(12,0);hud()});
 await page.keyboard.down('Shift');await page.keyboard.down('d');await page.keyboard.down('s');
 await run(()=>avanca(.2));await page.keyboard.press('Space');
 console.log(await run(()=>{
  const passoFixo=n=>{for(let i=0;i<n;i++)atualizar(.005)};
  const x=s.x;passoFixo(30);
  check(mov.acao?.tipo==='rolar'&&s.x>x+1&&gestos.capa.length===7,'rolo em corrida');desenhar(s.tempo);
  passoFixo(42);const alcance=s.x-x;
  check(abs(alcance-2.62)<.002&&!mov.acao,'distância do rolo '+alcance);
  const a=s.x;passoFixo(10);check(s.x>a+.27,'retomada sem pausa');
  return ['rolamento',alcance,'retomada',(s.x-a)/.05]
 }));
 await page.keyboard.press('q');
 console.log(await run(()=>{
  const x=s.x;avanca(.1);desenhar(s.tempo);
  check(mov.acao?.tipo==='dash'&&gestos.impulso>.75&&mov.rastro.length,'dash correndo');
  for(let j=0;j<21;j++)atualizar(.005);
  const d=s.x-x;check(abs(d-3.85)<.002,'distância dash '+d);
  avanca(.1);check(s.x>x+d+.5,'retoma corrida após dash');return ['dash',d]
 }));
 for(const k of ['Shift','d','s'])await page.keyboard.up(k);
 await run(()=>{levar(11,0);avanca(1.4)});
 await page.keyboard.down('s');await page.keyboard.down('d');
 await run(()=>avanca(.15));await page.locator('#dash').tap();
 await run(()=>{check(mov.acao?.tipo==='dash','dash a pé com toque');avanca(.125)});
 await page.keyboard.press('j');
 await run(()=>{
  check(mov.fila?.tipo==='golpe','fila de ataque');avanca(.15);check(ataque,'dash → golpe');
  avanca(.15);rolar();check(mov.fila?.tipo==='rolar','janela de contato');
  avanca(.125);check(mov.acao?.tipo==='rolar'&&!ataque,'cancelamento após contato');
  avanca(.22);pedir('golpe');avanca(.175);check(ataque,'rolo → golpe');avanca(.8)
 });
 await page.keyboard.up('d');await page.keyboard.up('s');
 console.log(await run(()=>{
  levar(12,0);tecla.shift=true;tecla.d=tecla.s=true;pedir('pular');avanca(.275);
  check(mov.ar&&s.y>altura()+.7,'salto');desenhar(s.tempo);
  avanca(.35);check(!mov.ar&&gestos.apoio>.21&&vel>.9,'aterrissagem');
  let curva=0;for(let j=0;j<8;j++){
   const q=j%2;tecla.a=q;tecla.d=!q;avanca(.075);curva=max(curva,abs(gestos.curva))
  }
  check(curva>.05,'inclinação');
  const antes=gestos.capa[6].a;soltar();avanca(1.5);
  check(antes>gestos.capa[6].a+.18&&gestos.capa.every(p=>isFinite(p.a)&&p.a<.85),'inércia da capa');
  for(const k of ['dash','rolar']){
   levar(2,0);s.ang=PI;pedir(k);avanca(.45);
   check(s.z>=-1.36&&s.z<-.93,'colisão bancada '+k+' '+s.z);
   avanca(1.5)
  }
  for(const tipo of ['rolar','dash']){
   levar(9.5,1.4);s.ang=PI/2;pedir(tipo);avanca(.5);
   check(s.x<10.6&&s.x>10,'coluna '+tipo);
   viajar(0,true);levar(44,6);s.ang=0;pedir(tipo);avanca(.5);
   check(s.z<7.5&&s.z>7,'parede da mina '+tipo);viajar(0)
  }
  levar(12,0);tecla.d=tecla.s=true;avanca(.12);rolar();avanca(.4);
  check(!mov.acao&&vel>.65&&vel<.72,'andar → rolar → andar');soltar();avanca(.5);
  return 'salto • direção • capa • obstáculos • combos'
 }));
 for(let i=0;i<9;i++){
  await page.keyboard.press(String(i+1));
  await page.evaluate(i=>{
   avanca(.25);
   check(s.slot===i&&s.item===s.slots[i].k,'seleção '+i);
   const orig=ferramenta;let naMao='';
   try{
    ferramenta=(tipo,...args)=>{if(lote===visor.heroi)naMao=tipo;orig(tipo,...args)};
    desenhar(s.tempo);
    check(naMao===s.item,'mão '+i+' '+naMao)
   }finally{ferramenta=orig}
  },i)
 }
 await page.mouse.move(400,180);await page.mouse.wheel(0,120);
 await page.waitForTimeout(100);
 await run(()=>check(s.slot===0,'roda'));
 await page.locator('#barra [data-casa="7"]').tap();
 await page.keyboard.press('i');
 const slot=i=>page.locator('#inventario [data-casa="'+i+'"]');
 await slot(7).tap();await page.getByRole('button',{name:'Dividir'}).tap();await slot(11).tap();
 await run(()=>check(s.slots[11]?.n===1&&s.slots[7].n===2,'dividir com toque'));
 await slot(11).dragTo(slot(7));
 await run(()=>check(!s.slots[11]&&s.slots[7].n===3,'arrastar e juntar'));
 await slot(2).tap();await slot(13).tap();
 await run(()=>check(!s.slots[2]&&s.slots[13]?.k==='machado','reorganizar'));
 await slot(7).tap();await page.getByRole('button',{name:'Soltar',exact:true}).tap();
 await page.keyboard.press('i');
 console.log(await run(()=>{
  avanca(.1);check(!s.bolsa.pedra&&s.solo.length===1,'largar');
  const x=s.x;levar(x+2,0);avanca(.1);levar(x,0);avanca(.1);
  check(s.bolsa.pedra===3&&!s.solo.length,'coleta');
  s.pv=55;escolher(6);usar();check(s.pv===115&&s.bolsa.bolo===1,'usar bolo');
  avanca(.9);s.bolsa.ferro=133;check(s.slots.filter(a=>a?.k==='ferro').length===3,'limite 64');
  check(transferir(37,26)&&!s.slots[37]&&!transferir(6,37),'equipamento');
  desgastar('picareta');salvar();const gravado=JSON.stringify(s.slots);
  carregar(729003,2);check(JSON.stringify(s.slots)===gravado&&s.slot===6&&s.bolsa.ferro===133,'persistência');
  const antigo=JSON.parse(JSON.stringify(s));delete antigo.slots;antigo.bolsa={...s.bolsa};antigo.seed=49911;delete antigo.geracao;
  localStorage.setItem(prefixo+49911,JSON.stringify(antigo));carregar(49911);
  check(s.bolsa.ferro===133&&s.bolsa.bolo===1&&!lagoas.length,'migração');
  const assinatura=n=>{carregar(n,2);return JSON.stringify(lagoas)};
  const a=assinatura(74451),b=assinatura(74452);check(a!==b&&a===assinatura(74451),'semente');
  mapa();$('lugares').firstChild.click();check(mov.destino.tipo==='guilda'&&!$('painel').open,'rota');
  const t=performance.now();for(let i=0;i<240;i++)atualizar(1/120);
  return ['bolsa • toque • arrasto • uso • coleta • persistência • migração • sementes • rota','240 passos de simulação sem render (ms)',performance.now()-t]
 }));
 console.log(await run(()=>{
  carregar(449014,2);s.tempo=305;levar(13,0);s.ang=PI/2;escolher(3);
  inimigo(18,0,1,false);const b=bichos[0],vida=b.hp;
  atacar();avanca(.35);check(mov.tiros.length===1,'disparo');
  avanca(.4);check(b.hp<vida&&s.slots[3].hp===79,'flecha e desgaste');
  s.bolsa.madeira=4000;
  const resto=()=>s.solo.filter(o=>o.k==='madeira').reduce((n,o)=>n+o.n,0);
  check(resto()>0&&s.bolsa.madeira+resto()===4000,'excedente');
  salvar();carregar(449014,2);s.bolsa.madeira-=9;avanca(.05);
  check(s.bolsa.madeira+resto()===3991,'excedente após recarga');
  return 'arco • limite • coleta do excedente'
 }));
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Teclas e atalhos'}).tap();
 await page.locator('#painel').getByRole('button',{name:/^Dash/}).tap();await page.keyboard.press('y');
 await page.locator('.fechar').tap();await page.keyboard.press('y');
 await run(()=>check(mov.acao?.tipo==='dash','atalho personalizado'));
 console.log(await run(()=>{
  carregar(20661,2);levar(14,0);escolher(3);
  // Medir os contatos no espaço do mundo, depois das rotações do tórax e da mão.
  const original=bracoComAlvo,desenho=ferramenta,apoios=[];
  let amostras=0,erro=0;
  try{
   bracoComAlvo=(...args)=>{
    const braco=original(...args);
    apoios.push(new T.Vector3(...braco.mao).applyMatrix4(matriz));
    return braco
   };
   ferramenta=(k,t,a,m)=>{
    if(k==='arco'){
     const p=new T.Vector3().applyMatrix4(matriz),n=new T.Vector3(0,.084,-m.corda).applyMatrix4(matriz);
     check(apoios.length===2,'dois apoios');
     erro=max(erro,p.distanceTo(apoios[0]));
     if(m.f>=.17&&m.f<=.48)erro=max(erro,n.distanceTo(apoios[1]));
     amostras++
    }
    desenho(k,t,a,m)
   };
   for(let id=0;id<3;id++)for(let d=0;d<8;d++)for(let j=0;j<=60;j++){
    apoios.length=0;
    const f=j/60,ang=d*PI/4,a={tipo:1,item:'arco',f,ang};
    preencher(visor.heroi,()=>pessoa(id,14,s.y,0,ang,305+f*.59,5*f,.4,0,'arco',1,0,0,false,a,gestos),true);
    check(visor.heroi.instanceMatrix.array.subarray(0,visor.heroi.count*16).every(Number.isFinite),'matrizes da mira')
   }
   check(amostras===1464&&erro<.001,'contato arco '+erro)
  }finally{bracoComAlvo=original;ferramenta=desenho}
  // A ação desistida não toca a corda de soltura nem consome durabilidade.
  s.tempo=305;gestos.proxima=320;inimigo(20,0,1,false);
  const alvo=bichos[0],audio=somCurto,sons=[];
  try{
   somCurto=k=>{sons.push(k);audio(k)};
   atacar();avanca(.125);rolar();avanca(.6);
   check(alvo.hp===40&&!mov.tiros.length&&s.slots[3].hp===80&&!sons.includes('corda'),'interrupção do arco');
   levar(14,0);editar(15,0,'arvore');s.ang=PI/2;
   check(!alvoArco(),'alvo atrás do tronco');
   atacar();avanca(.325);
   check(alvo.hp===40&&!mov.tiros.length&&s.slots[3].hp===79&&sons.includes('madeira'),'flecha contra árvore');
   check(sons.indexOf('tensao')>=0&&sons.indexOf('corda')>sons.indexOf('tensao')&&sons.filter(k=>k==='corda').length===1,'som de soltura')
  }finally{somCurto=audio}
  return ['arco em oito direções',amostras,'erro máximo em blocos',erro,'interrupção e tronco']
 }));
 console.log(await run(()=>{
  const biomas=new Set(),vilas=new Set(),tipos=new Set();
  let portal,chegou=0;
  function alcanceLivre(inicio,alvos,area){
   const fila=[inicio],vistos=new Set([chave(inicio.x,inicio.z)]);
   for(let i=0;i<fila.length;i++){
    const a=fila[i];
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
     const x=a.x+dx,z=a.z+dz,k=chave(x,z);
     if(vistos.has(k)||!area(x,z)||ocupado(x,z)||cel(x,z).agua)continue;
     vistos.add(k);fila.push({x,z})
    }
   }
   for(const p of alvos)check(fila.some(q=>dist(q,p)<1.9),'sem acesso '+s.seed+' '+p.nome);
   chegou+=alvos.length
  }
  for(let j=0;j<8;j++){
   const n=80131+j;
   carregar(n,3);
   check(s.geracao===3&&JSON.stringify(distribuirVilas())===JSON.stringify(s.cidades),'geração');
   vilas.add(chave(s.x,s.z));
   const rotas=locais.filter(p=>['npc','arco','farol','memoria'].includes(p.tipo));
   alcanceLivre(centro(0),rotas,(x,z)=>estradas.has(chave(x,z))||s.cidades.some(c=>abs(c.x-x)<14&&abs(c.z-z)<8));
   for(let x=-27;x<=27;x++)for(let z=-27;z<=27;z++)biomas.add(geografia(x*21,z*23).b);
   const k=()=>JSON.stringify([terreno(-9,15),terreno(-8,15),terreno(8,0)]);
   const antes=k();cache.clear();terreno(8,0);check(k()===antes,'ordem dos chunks');
   portal=null;
   for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){
    const p=distrito(x,z);if(!p)continue;
    tipos.add(p.tipo);if(p.tipo===5)portal=p
   }
   check(portal,'portal');levar(portal.x,portal.z+1);ganha({cristal:3});agir();clicar(0);avanca(1.4);
   check(s.sub&&s.expedicao&&s.bolsa.cristal===0,'entrada');
   alcanceLivre({x:0,z:0},locais.filter(p=>['runa','altar'].includes(p.tipo)),(x,z)=>pisoMina.has(chave(x,z)));
   const selo=locais.find(p=>p.tipo==='runa');
   levar(selo.x,selo.z);agir();salvar();carregar(n);
   check(s.expedicao.acesa,'guardar selo');levar(44,0);agir();clicar(0);
   check(!s.sub&&dist(s,portal)<2&&s.bolsa.fragmento===3,'retorno');
   editar(s.x,s.z+2,'tocha');salvar();carregar(n);
   check(cel(s.x,s.z+2).obj==='tocha'&&s.portais[portal.k],'persistência');
   mapa();fechar()
  }
  check(vilas.size===8&&biomas.size===natureza.length&&tipos.size===recantos.length,'cobertura '+biomas.size);
  return {vilas:vilas.size,biomas:biomas.size,recantos:tipos.size,objetivos:chegou}
 }));
 console.log(await run(()=>{
  carregar(603081,3);const c=centro(0),posto=id=>locais.find(p=>p.tipo==='estacao'&&p.id===id);
  const perto=p=>{levar(p.x,p.z+1);agir(cel(p.x,p.z))};
  const clicarCss=sel=>{const b=document.querySelector(sel);check(b&&!b.disabled,'controle '+sel);b.click()};
  const bancada=locais.find(p=>p.tipo==='bancada');
  perto(bancada);clicarCss('[data-casa="8"]');clicarCss('[data-pos="1"]');clicarCss('[data-pos="4"]');
  check(s.bolsa.madeira===3,'reserva');fechar();check(s.bolsa.madeira===3,'cancelamento');
  perto(bancada);clicarCss('[data-formula="0"]');
  const botao=$('fazer');botao.click();botao.click();check(s.bolsa.tocha===6&&s.bolsa.madeira===1&&forja>0,'fabricação dupla');
  avanca(3.6);check(!gestos.oficio,'recuperação');
  ganha({madeira:11,cobre:3,fibra:9});perto(posto(1));clicarCss('.destaque');avanca(2);salvar();carregar(603081);
  check(s.bolsa.cobre===2&&s.bolsa.madeira===11,'consumo parcial');avanca(2.2);
  perto(posto(1));const pegar=document.querySelector('.destaque');pegar.click();pegar.click();
  check(s.bolsa.lingote===1&&!Object.keys(s.fornos).length,'recolher uma vez');
  perto(posto(9));clicarCss('#armazem [data-casa="8"]');check(!s.bolsa.madeira,'depósito');fechar();carregar(603081);
  perto(posto(9));clicarCss('[data-bau="0"]');check(s.bolsa.madeira===11,'retirada');fechar();
  perto(posto(7));clicarCss('[data-formula="11"]');clicarCss('#fazer');avanca(4);
  check(s.slots.length===48&&s.bolsa.fibra===1,'expansão');
  check(transferir(8,39)&&s.bolsa.madeira===10,'espaço extra');
  atelier();clicarCss('[data-casa="39"]');clicarCss('[data-pos="2"]');
  clicarCss('[data-casa="'+s.slots.findIndex(o=>o?.k==='fibra')+'"]');clicarCss('[data-pos="0"]');clicarCss('#resultado');
  check(s.bolsa.cabo===1&&s.bolsa.madeira===9&&!s.bolsa.fibra,'grade 2 por 2 sem formato');
  const anterior=JSON.stringify(s.bolsa);ordenar();salvar();carregar(603081);
  check(JSON.stringify(s.bolsa)===anterior&&s.slots.length===48,'ordenar e recarregar');
  s.fome=20;recuperar();check(s.fome===62&&s.bolsa.bolo===1,'alimentação');
  for(let j=0;j<100;j++){
   levar(c.x+j*19,c.z+j*9);renovarRegiao();vizinhanca(12);
   check(setores.size<=16&&cache.size<28000,'limite de chunks')
  }
  return ['bancada, baú, costura, reserva, fornalha, alimento, 100 deslocamentos',setores.size,cache.size]
 }));
 console.log(await run(()=>{
  carregar(2066,3);mapa();orientar(10);
  check(mov.destino&&cel(mov.destino.x,mov.destino.z).bioma===10,'buscar praia');
  mapa();orientar(-1);check(mov.destino.tipo===4,'buscar gruta');
  const c=centro(0);levar(c.x+4,c.z+2);
  const a=cel(c.x+4,c.z+3);escolher(1);atacar(a);avanca(.68);atacar(a);avanca(.34);
  check(s.solo.some(p=>p.k==='cobre')&&!s.bolsa.cobre,'queda do cobre');
  avanca(.81);check(s.bolsa.cobre===1&&s.bolsa.pedra===5,'coleta');
  const tipos=new Set();
  for(let j=0;j<170;j++){
   levar(c.x+j*31,c.z-j*17);renovarRegiao();
   for(const a of fauna)tipos.add(a.tipo)
  }
  check(tipos.size===15,'espécies '+[...tipos]);
  levar(c.x,c.z);renovarRegiao();
  const vaca={tipo:'vaca',origem:{x:c.x,z:c.z+1},k:'teste',x:c.x,z:c.z+1,fuga:0,fase:0,ang:0,passo:0};
  fauna=[vaca];const coleta=contexto();agir(coleta);agir(coleta);check(s.bolsa.leite===1,'ordenha única');
  escolher(0);s.ang=0;atacar();avanca(.29);check(s.solo.some(a=>a.k==='carne'),'queda de alimento');avanca(1);
  check(s.bolsa.carne===2,'coleta de alimento');
  const p=cel(c.x+4,c.z-2);levar(p.x,p.z+1);forno(p,'carne');clicar(0);avanca(4.2);forno(p);clicar(0);
  check(s.bolsa.assado===1&&s.bolsa.carne===1,'cozimento');
  salvar();carregar(2066);check(s.bolsa.assado===1&&!cel(c.x+4,c.z+3).obj,'reabrir');
  pausa();escolherMundo();check($('folha').textContent.includes('Clássico')&&$('folha').textContent.includes('Continentes'),'lista de mundos');fechar();
  return ['litoral, gruta, picareta, leite, alimento e forno',tipos.size]
 }));
 // Percurso de sobrevivência, sem injetar ferramentas ou materiais no inventário.
 console.log(await run(()=>{
  const biomas=new Set(),inicio=performance.now();
  for(let seed=30660;seed<30668;seed++){
   carregar(seed,4);const c=centro(0);
   check(s.geracao===4&&!s.item&&!s.slots.slice(0,36).some(Boolean)&&s.slots.filter(Boolean).length===1&&s.slots[37].k==='capa','capa e mãos livres');
   check(!estradas.size&&!conhecido('superfície',c.x+10,c.z),'mundo sem estradas globais nem antecipação');
   const antes=JSON.stringify(s.nevoa);vizinhanca(12);
   check(JSON.stringify(s.nevoa)===antes,'gerar não revela');
   for(let j=0;j<=32;j++){
    const x=c.x-9-j,g=terreno(x,c.z+round(sin(PI*j/32)*3*sin(.34*j))).grota;
    check(g,'galeria '+seed+' '+j);biomas.add(g.tema)
   }
   levar(c.x-8,c.z);avanca(.1);tecla.w=tecla.a=true;avanca(2.1);soltar();avanca(.3);
   check(s.dentro&&s.y< -2&&!s.sub&&mov.sala.length,'descer andando '+seed);
   const pos=chave(s.x,s.z);
   check(conhecido('subsolo',round(s.x),round(s.z))&&!conhecido('subsolo',c.x-29,c.z),'subsolo oculto');
   salvar();carregar(seed);
   check(s.dentro&&chave(s.x,s.z)===pos&&andarMapa()==='subsolo','reabrir dentro da galeria');
   tecla.s=tecla.d=true;avanca(2.18);soltar();avanca(.27);
   check(!s.dentro&&andarMapa()==='superfície'&&s.y>.1,'voltar pela mesma boca '+seed)
  }
  return ['oito sementes • ida e volta • temas subterrâneos',biomas.size,round(performance.now()-inicio)+' ms']
 }));
 console.log(await run(()=>{
  carregar(20668,4);
  const c=centro(0),ir=(x,z)=>{levar(c.x+x,c.z+z);avanca(.1)},bater=t=>{tecla.j=true;avanca(t);soltar();avanca(1.2)};
  const criar=(k,a=null,mult=1)=>{
   atelier(a);const alvo=formulas.find(f=>f.k===k&&conheco(f)&&f.posto===0&&tem(custoReal(f)));
   check(alvo,'insumos '+k);
   document.querySelector('[data-formula="'+alvo.id+'"]').click();
   const b=$(mult===1?'fazer':'lote');check(b&&!b.disabled,'grade '+k);b.click();b.click();
   check(!$('painel').open,'produzir '+k);avanca(max(.6,forja+.25))
  };
  ir(-4,1);agir();check(s.bolsa.graveto===1,'graveto');
  ir(-4,1);agir({obj:'apanhar',a:cel(c.x-4,c.z+1)});check(s.bolsa.graveto===1,'sem graveto duplo');
  const arv=cel(c.x-5,c.z+1),m=especie(arv);
  atacar(arv);const lado=ataque.variacao;avanca(.6);
  check(arv.hp===6,'primeiro soco');
  atacar(arv);check(ataque.mao&&ataque.variacao!==lado,'alternar punhos');avanca(.61);
  bater(2.86);check(s.bolsa['tronco'+m]===3,'troncos físicos');
  criar('tabua'+m,null,3);check(s.bolsa['tabua'+m]===12,'tábuas');
  criar('bancada');criar('graveto');check(estoque('madeira')===6&&s.bolsa.graveto===5,'reserva e consumo');
  ir(0,0);empunhar('bancada');usar();check(!valido(cel(s.x,s.z)),'fora do próprio corpo');
  s.ang=PI/2;agir();const mesa=cel(c.x+1,c.z);
  check(mesa.construcao==='bancada'&&!s.bolsa.bancada&&contexto().local.id===0,'mesa física');
  criar('picareta1',mesa);criar('machado1',mesa);
  check(!estoque('madeira')&&s.slots.some(o=>o?.k==='picareta1'&&o.hp===36),'equipamento');
  ir(0,5);empunhar('machado1');bater(1.49);
  check(!cel(c.x,c.z+6).obj&&s.slots[s.slot].hp===33,'machado em três golpes');
  criar('tabua'+especie(cel(c.x,c.z+6)),null,3);criar('graveto');
  ir(4,2);const rocha=cel(c.x+4,c.z+3);atacar(rocha);check(!ataque&&!rocha.hp,'machado não extrai pedra');avanca(.4);
  empunhar('picareta1');bater(1.6);check(s.bolsa.pedra>=2,'pedra com picareta');
  ir(5,2);bater(1.6);ir(0,0);criar('picareta2',mesa);empunhar('picareta2');
  check(ferramentaAtual().nivel===2,'progressão');
  plano='abrigo';s.ang=0;
  ir(0,-1);check(!valido(cel(s.x,s.z)),'proteger jogador');
  plano='';ir(0,0);mapa();$('apelido').value='Minha oficina';$('marcar').click();fechar();
  plano='remover';colocar(mesa);plano='';avanca(1);check(s.bolsa.bancada===1,'retirar mesa');
  empunhar('bancada');usar();s.ang=PI/2;agir();
  const marca=JSON.stringify(s.nevoa);salvar();carregar(20668);
  check(marca===JSON.stringify(s.nevoa)&&s.pinos[0].nome==='Minha oficina'&&cel(c.x+1,c.z).construcao==='bancada','persistir base, mapa e construção');
  const escavar=(j,v,dx,dz,mineral)=>{
   empunhar('picareta2');s.dentro=true;ir(-9-j,v);s.ang=atan2(dx,dz);const q=faceGaleria();
   check(q?.material===mineral,'veio '+JSON.stringify([mineral,j,v,q]));
   const conteudo=s.bolsa[mineral],superficie=terreno(q.x,q.z).y;
   deslocar(dx,dz,false);check(ocupado(q.x,q.z),'colisão antes de abrir');
   s.ang=atan2(dx,dz);atacar();avanca(.61);atacar();avanca(1.35);
   check(!ocupado(q.x,q.z)&&s.bolsa[mineral]===conteudo+1&&terreno(q.x,q.z).y===superficie,'túnel e teto '+mineral+" em "+q.id);
   salvar();carregar(20668);check(!ocupado(q.x,q.z),'persistir túnel')
  };
  escavar(7,3,0,1,'cobre');escavar(8,-1,0,-1,'pedra');escavar(8,4,0,1,'pedra');
  escavar(12,0,0,1,'pedra');escavar(9,2,-1,0,'pedra');escavar(16,1,-1,0,'pedra');
  escavar(12,-4,1,0,'pedra');escavar(12,-4,0,-1,'pedra');
  s.dentro=false;ir(0,0);criar('fornalha',cel(c.x+1,c.z));criar('madeira',null,2);
  empunhar('fornalha');usar();s.ang=0;agir();
  let a=cel(c.x,c.z+1);check(a.construcao==='fornalha','instalar forno');
  forno(a);document.querySelector(".destaque").click();avanca(1);salvar();carregar(20668);
  a=cel(c.x,c.z+1);check(s.fornos[idPosto(a)].fim>s.tempo,'forno salvo');
  avanca(3.2);forno(a);document.querySelector(".destaque").click();check(s.bolsa.lingote===1&&!s.bolsa.cobre,'lingote');
  forno(a,'madeira');document.querySelector(".destaque").click();avanca(4.1);forno(a);document.querySelector(".destaque").click();check(s.bolsa.carvao===1,'carvão vegetal');
  criar('tocha');check(s.bolsa.tocha===4,'tochas');
  return 'sobrevivência sem kit • coleta • socos • tábuas • bancada • machado • pedra • picaretas • marca'
 }));
 // Ensaio isolado com material preparado para construção e seleção manual.
 console.log(await run(()=>{
  carregar(670021,4);const c=centro(0),ms=performance.now();
  const err=[];
  for(const f of formulas.filter(f=>f.campo)){
   const g=Array(9).fill('');
   f.itens.forEach((l,j)=>l.forEach((k,i)=>g[3*j+i]=k));
   // No gerador 4 a cantaria ainda não existe. Conferir também que o
   // livro e a grade manual a mantenham indisponível neste mundo.
   if(f.chapada)check(!conheco(f)&&!conferirGrade(g,3,f.posto),'receita futura '+f.k);
   else if(conferirGrade(g,3,f.posto)!==f)err.push(f.k);
   for(const k of Object.keys(f.custo))check(nomes[k]&&coresItem[k],k);
   iconeItem(f.k)
  }
  check(!err.length,'receitas conflitantes '+err);
  ganha({madeira:20,pedra:8,tabua0:4,tabua1:4,tocha:3});const ir=(x,z)=>{levar(c.x+x,c.z+z);avanca(.09)};
  ir(0,0);atelier();let t=s.slots.findIndex(o=>o?.k==='tabua1');
  document.querySelector('#artesao [data-casa="'+t+'"]').click();
  document.querySelectorAll('[data-pos]').forEach((_,i)=>document.querySelector('[data-pos="'+i+'"]').click());
  $('fazer').click();check(s.bolsa.bancada===1&&s.bolsa.madeira===20&&s.bolsa.tabua0===4&&!s.bolsa.tabua1,'tábuas escolhidas');
  ir(0,0);plano='abrigo';
  let a=vizinho(q=>valido(q),3.99);
  check(!!a,'local para abrigo');colocar(a);
  check(cel(a.x,a.z).obj==='abrigo','abrigo');
  ir(-4,4);plano='escavar';s.ang=PI/2;let alvo=soloAlvo();check(!!alvo,'chão livre');
  tecla.j=true;avanca(1.72);soltar();avanca(1.1);plano='';
  check(s.bolsa[alvo.material]===1,'escavação de terra '+alvo.material);
  const salva=JSON.stringify(s.nevoa);
  for(let i=0;i<100;i++){levar(i*58,-i*74);renovarRegiao();vizinhanca(12)}
  check(JSON.stringify(s.nevoa)===salva,'carga de setores não revela');
  ir(0,0);vizinhanca(12);check(cel(a.x,a.z).obj==='abrigo'&&cel(alvo.x,alvo.z).y===alvo.y-.5,'persistência dos setores');
  return ['receitas e ícones',formulas.filter(f=>f.campo).length,'abrigo, escavação e 100 deslocamentos',setores.size,cache.size,round(performance.now()-ms)]
 }));
 // Gerador 5. Ensaios de física e economia com alvos isolados.
 console.log(await run(()=>{
 const alturas=[];
 for(const seed of [695002,695111,696200]){
  carregar(seed,5);const c=centro(0);s.distancia=18;
  check(serrano()&&!s.slots.slice(0,36).some(Boolean),'início');
  let topo=0,planicie=0,pico,quedas=0;
  for(let x=-500;x<=500;x+=6)for(let z=-500;z<=500;z+=6){
   const g=geografia(x,z);if(g.y>topo){topo=g.y;pico=[x,z]}
   if(g.riacho)quedas++;if(!g.b&&g.y<3)planicie++
  }
  alturas.push([seed,topo,pico,planicie,quedas]);
  check(topo>23&&planicie>180,'relevo '+alturas);
  for(let i=0;i<5;i++){const p=centro(i);check(!cel(p.x,p.z).agua&&cel(p.x+11,p.z).local,'vila')}
 }
 return alturas
 }));
 console.log(await run(()=>{
  carregar(695003,5);const c=centro(0),testes=[];
  const x=c.x+1,z=c.z;
  for(const h of [.25,1,2,3]){
   const a=cel(x,z);a.y=.43+h;a.camadas=floor(h);a.obj='';
   levar(c.x,c.z);tecla.d=tecla.s=true;avanca(.2);
   if(h===.25)check(s.x>x-.5,'degrau');
   else{
    check(s.x<x-.5,'auto '+h);
    pedir('pular');check(!!mov.borda===(h===2),'intenção '+h);
    avanca(h===2?.55:.39);
    check((s.x>x-.5)===(h<3),'transpor '+h+' '+[s.x-c.x,s.y]);
   }
   testes.push([h,s.x-c.x,s.y]);soltar();avanca(.6)
  }
  levar(c.x,c.z);const q=cel(x,z);q.y=2.43;q.teto=4;
  s.ang=PI/2;pedir('pular');check(!mov.borda,'teto');avanca(.8);
  return testes
 }));
 console.log(await run(()=>{
  const ensaio=(k,alvo,drop,j)=>{
   carregar(707000+j,5);
   const c=centro(0),x=c.x+4,z=c.z+3;
   levar(x,z-1);s.ang=0;mov.coletaNatural=Infinity;
   if(k){receber(k,1);empunhar(k)}
   editar(x,z,alvo);const a=cel(x,z);if(alvo==='arvore')drop='tronco'+especie(a);
   let golpes=0;
   while(cel(x,z).obj&&golpes<30){
    atacar(a);check(ataque?.recurso===a,'mirar '+k);
    const dur=ataque.duracao;
    avanca(.1);check(!s.solo.length,'sem drop antes do contato '+[k,alvo,s.solo.map(a=>a.k)]);
    avanca(dur-.08);golpes++
   }
   check(!cel(x,z).obj,'quebrar '+alvo);
   check(drop?s.solo.some(a=>a.k===drop):!s.solo.length,'loot '+[k,alvo,drop,s.solo.map(a=>a.k)]);
   if(k)check(s.slots[s.slot].hp===resistencia[k]-golpes,'desgaste');
   if(drop){levar(x,z);avanca(1.65);check(s.bolsa[drop]>0,'ímã '+drop)}
   return golpes
  };
  const n=[['','pedra'],['picareta1','pedra','rocha'],['machado10','pedra'],['picareta1','diamante'],['picareta4','diamante','diamante'],['picareta10','pedra','rocha'],['','arvore','tronco0'],['machado1','arvore','tronco0'],['picareta2','ferro','ferroBruto'],['picareta1','carvao','carvao']].map(([k,a,b],i)=>ensaio(k,a,b,i));
  check(n[0]>n[1]&&n[1]>n[5]&&n[6]>n[7],'eficiência');
  return ['golpes',n]
 }));
 console.log(await run(()=>{
  carregar(707400,5);const c=centro(0);
  for(let i=0;i<36;i++)s.slots[i]={k:'terra',n:64};
  soltarNoChao(s,'diamante',5);avanca(.15);const y=s.solo[0].y;
  let voltou=false;for(let i=0;i<18;i++){const a=s.solo[0],v=a.vy;avanca(.025);if(v<0&&a.vy>0&&a.y<y)voltou=true}check(voltou,'quique');
  avanca(1);check(!s.bolsa.diamante&&s.solo[0].n===5,'cheio');
  salvar();carregar(707400,5);s.slots[3]={k:'diamante',n:62};avanca(1);
  check(s.bolsa.diamante===64&&s.solo[0].n===3,'parcial');
  s.slots[2]=null;avanca(.35);check(!s.solo.length&&s.bolsa.diamante===67,'resto');
  for(let i=0;i<500;i++)soltarNoChao({x:c.x+100+i,z:c.z},'fibra',2);
  for(let i=0;i<160;i++)soltarNoChao({x:c.x+4,z:c.z},'fibra',1);
  const t=performance.now();avanca(5);const ms=performance.now()-t;
  check(proximosDoSolo().length<12&&s.solo.reduce((n,a)=>n+a.n,0)===1160,'agrupar '+proximosDoSolo().length);
  return ['200 passos',ms,'itens ativos',proximosDoSolo().length,'fauna',fauna.length]
 }));
 console.log(await run(()=>{
  carregar(707333,5);const c=centro(0),achados={},provas=[];
  for(let i=0;i<55&&Object.keys(achados).length<6;i++){
   levar(c.x+i*24,c.z);renovarRegiao();
   for(const a of fauna)if(crias[a.tipo]&&!achados[a.tipo]&&!ocupado(a.x,a.z-1)&&!cel(a.x,a.z-1).agua&&abs(cel(a.x,a.z-1).y-cel(a.x,a.z).y)<.6)achados[a.tipo]={x:a.x,z:a.z,k:a.k}
  }
  receber('espada10',1);empunhar('espada10');
  for(const k of ['vaca','porco','ovelha','galinha','cavalo','coelho']){
    salvar();carregar(707333,5);const a=achados[k];check(a,'encontrar '+k);levar(a.x,a.z-1);renovarRegiao();
   const b=fauna.find(b=>b.k===a.k);check(b,'recarregar '+k);encarar(b);pedir('golpe');avanca(.275);
   const loot=s.solo.filter(q=>dist(q,b)<1.6).map(q=>q.k);
   check(s.cacas[a.k]&&loot.includes(crias[k][1]||'carne')||k==='cavalo'&&s.cacas[a.k],'caça '+k+': '+JSON.stringify({a,b,ang:s.ang,hit:ataque?.item,loot,mira:animalNaMira(s.ang)}));
   if(k==='ovelha')check(loot.includes('la'),'lã');
   provas.push([k,a.x,a.z,...loot]);avanca(.8)
  }
  return provas
 }));
 console.log(await run(()=>{
  carregar(708105,5);const c=centro(0);
  levar(c.x-8,c.z);tecla.a=tecla.w=true;avanca(1.7);soltar();avanca(.6);
  check(s.dentro&&s.y< -1&&mov.sala.length,'descida');const fundo=s.y;salvar();carregar(708105,5);
  tecla.d=tecla.s=true;
  for(let i=0;i<10&&s.dentro;i++){pedir('pular');avanca(.6)}
  soltar();avanca(.6);check(!s.dentro&&s.y>.08,'saída '+[s.x-c.x,s.y]);
  carregar(695002,5);
  let achou=false;
  for(let x=270;x<310&&!achou;x++)for(let z=-224;z< -186;z++){
   const a=cel(x,z),b=cel(x+1,z),q=cel(x+2,z),h=b.y-a.y;
   if(a.y<16||a.obj||b.obj||q.obj||q.coleta||ocupado(x+2,z,true)||h<=1.11||h>2.22||abs(b.y-q.y)>.25||q.grota||b.grota||a.grota)continue;
   levar(x,z);s.ang=PI/2;pedir('pular');if(!mov.borda)continue;
   const capa=gestos.capa[6].a;avanca(.25);check(abs(capa-gestos.capa[6].a)>.05,'capa');avanca(.4);
   check(s.y===b.y&&round(s.x)===x+1,'escalar serra');
   receber('rocha',1);plano='rocha';instalar(q);
   check(cel(q.x,z).construcao==='rocha','construir no alto');
   receber('picareta1',1);empunhar('picareta1');s.ang=PI/2;
   for(let i=0;i<3;i++){atacar(cel(q.x,z));avanca(.58)}
   check(!cel(q.x,z).construcao,'minerar no alto');
   achou=[x,z,a.y,b.y];break
  }
  check(achou,'subida em relevo natural');
  return ['caverna',fundo,'borda natural, construção e mineração',achou]
 }));
 console.log(await run(()=>{
  carregar(707999,5);const c=centro(0);
  check(JSON.stringify(s.cidades)===JSON.stringify(distribuirVilas()),'repetir vilas');
  levar(c.x-4,c.z+1);avanca(1.6);check(s.bolsa.graveto===1,'coleta automática de graveto');
  const a=cel(c.x+2,c.z+2);levar(a.x,a.z-1);s.ang=0;
  receber('enxada1',1);empunhar('enxada1');receber('semente',1);const n=s.bolsa.semente;
  atacar();avanca(.77);check(s.bolsa.semente===n-1&&s.horta[chaveObra(a)]?.k==='cacau','plantio '+a.obj);
  receber('rocha',3);const f=formulas.find(f=>f.campo&&f.k==='pedra');
  check(produzir(f,null,3)&&!s.bolsa.rocha&&s.bolsa.pedra===3,'processar pedregulho');
  carregar(707333,5);levar(-5,4);renovarRegiao();
  const o=fauna.find(a=>a.tipo==='ovelha'&&a.k==='-5,5');
  check(!o,'abate persistiu');
  s.tempo+=370;ultimoSetor='';renovarRegiao();const b=fauna.find(a=>a.k==='-5,5');
  check(b?.tipo==='ovelha','rebanho de volta');
  receber('tesoura',1);empunhar('tesoura');encarar(b);pedir('golpe');avanca(.31);
  check(b.vida===10&&s.solo.some(p=>p.k==='la'&&p.n===2)&&s.coletas[b.k]>s.tempo,'tosquia');
  return 'vilas estáveis, graveto, plantio com enxada, pedregulho, retorno do rebanho e tosquia'
 }));
 console.log(await run(()=>{
  carregar(710001,5);const c=centro(0);
  check(!s.slots.slice(0,36).some(Boolean)&&!s.item,'mochila nova');
  const ir=(x,z)=>{levar(c.x+x,c.z+z);avanca(.075)};
  const fazer=(k,a=null,n=1)=>{
   atelier(a);const f=formulas.find(f=>f.k===k&&f.posto===0&&conheco(f)&&tem(custoReal(f)));
   check(f,'falta '+k);document.querySelector('[data-formula="'+f.id+'"]').click();
   const botao=$(n===1?'fazer':'lote');check(botao&&!botao.disabled,'receita '+k);
   botao.click();avanca(max(.78,forja+.31));check(!$('painel').open,'produção '+k)
  };
  ir(-4,1);avanca(1.5);check(s.bolsa.graveto===1,'graveto');
  const derrubar=(x,z)=>{
   const arvore=cel(c.x+x,c.z+z),k='tronco'+especie(arvore);
   ir(x,z-1);s.ang=0;tecla.j=true;avanca(4.28);soltar();ir(x,z);avanca(1.55);
   check(s.bolsa[k]===3,'madeira '+k);fazer('tabua'+especie(arvore),null,3)
  };
  derrubar(-5,1);fazer('bancada');fazer('graveto');ir(0,0);
  empunhar('bancada');usar();s.ang=PI/2;agir();const mesa=cel(c.x+1,c.z);
  check(mesa.construcao==='bancada','bancada física');fazer('picareta1',mesa);
  for(const x of [4,5]){
   ir(x,2);empunhar('picareta1');s.ang=0;tecla.j=true;avanca(1.55);soltar();ir(x,3);avanca(1.4)
  }
  check(s.bolsa.rocha===4,'quatro pedregulhos');fazer('pedra',null,4);
  ir(0,0);fazer('picareta2',mesa);empunhar('picareta2');
  check(ferramentaAtual().nivel===2&&s.bolsa.cacau,'progressão com alimento');
  escolher(s.slots.slice(0,9).findIndex(o=>!o));derrubar(0,6);
  empunhar('picareta2');ir(-8,0);tecla.a=tecla.w=true;avanca(1.7);soltar();avanca(.6);check(s.dentro,'entrada');
  for(let j=7;j<27;j++)for(let v=-6;v<=6;v++){
   const g=terreno(c.x-9-j,c.z+v).grota;
   if(!g||g.aberta||g.y< -6.7)continue;
   s.dentro=true;ir(-9-j,v);
   for(const [dx,dz] of viz4){
    s.ang=atan2(dx,dz);const q=faceGaleria();
    if(!q||!(q.material==='pedra'&&s.bolsa.rocha<11||q.material==='cobre'&&!s.bolsa.cobre))continue;
    for(let i=0;i<4&&ocupado(q.x,q.z);i++){s.ang=atan2(dx,dz);atacar();avanca(.58)}
    avanca(1.48);
   }
  }
  check(s.bolsa.cobre&&s.bolsa.rocha>=10,'galeria '+JSON.stringify(s.slots));
  s.dentro=false;ir(0,0);fazer('pedra',null,10);fazer('fornalha',cel(c.x+1,c.z));fazer('madeira',null,2);
  empunhar('fornalha');usar();s.ang=0;agir();let fornoA=cel(c.x,c.z+1);
  check(fornoA.construcao==='fornalha','forno');forno(fornoA);document.querySelector('.destaque').click();
  avanca(1);salvar();carregar(710001,5);avanca(3.3);forno(cel(c.x,c.z+1));document.querySelector('.destaque').click();
  check(s.bolsa.lingote===1,'fusão');plano='abrigo';let pouso;
  for(let i=-5;i<6&&!pouso;i++)for(let j=-5;j<6;j++){
   const a=cel(c.x+i,c.z+j);if(valido(a)){colocar(a);pouso=a;break}
  }
  check(pouso&&cel(pouso.x,pouso.z).obj==='abrigo','chalé '+JSON.stringify(s.slots));
  salvar();carregar(710001,5);check(cel(pouso.x,pouso.z).obj==='abrigo','persistência chalé');
  let achados=[];
  for(const tipo of [1,5]){
   let alvo;
   for(let i=-4;i<5&&!alvo;i++)for(let j=-4;j<5;j++){const p=distrito(i,j);if(p?.tipo===tipo){alvo=p;break}}
   check(alvo,'recanto');levar(alvo.x,alvo.z-1);avanca(.1);s.ang=0;agir(cel(alvo.x,alvo.z));
   achados.push([alvo.nome,alvo.x,alvo.z,$('folha').innerText.slice(0,100)]);fechar()
  }
  check(achados[0][3].includes('Torre partida')&&achados[1][3].includes('Portal de âmbar'),'investigar recantos');
  const salvo=JSON.stringify(s.slots);salvar();s.tempo+=1;salvar();
  const id=prefixo+s.seed;localStorage.setItem(id,'quebrado');carregar(710001,5);
  check(s.seed===710001&&JSON.stringify(s.slots)===salvo&&cel(c.x+1,c.z).construcao==='bancada','reserva');
  localStorage.setItem(prefixo+710002,'ilegível');localStorage.setItem(prefixo+710002+'.anterior','ilegível');
  carregar(710002,5);check(s.seed!==710002&&localStorage.getItem(prefixo+710002)==='ilegível','preservar corrupção');
  return 'do graveto ao chalé e ao lingote sem injetar itens, torre, portal, recuperação e isolamento'
 }));
 console.log(await run(()=>{
  carregar(710003,5);const c=centro(0);levar(c.x+2,c.z+1);
  receber('enxada1',1);receber('semente',1);empunhar('enxada1');usar();
  const botao=[...document.querySelectorAll('#folha button')].find(b=>b.textContent.includes('Milho'));
  check(botao,'menu de culturas');botao.click();s.ang=0;atacar();avanca(.8);
  const id=chaveObra(naFrente());check(s.horta[id]?.k==='milho','plantar milho');
  receber('leito',1);empunhar('leito');usar();s.ang=PI/2;agir();
  check(contexto()?.obj==='pouso','mirar pouso ao lado da lavoura');
  s.ang=0;check(contexto()?.obj==='canteiro','mirar plantio');
  receber('balde',1);s.balde=1;s.cheio=true;empunhar('balde');agir();
  check(!s.cheio&&s.horta[id].molhado>s.tempo+50,'regar');
  caderno();$('anotacao').value='Milho perto da feira';document.querySelector('#folha .destaque').click();fechar();
  levar(c.x+200,c.z+200);check(!plantiosLocais().length,'setor distante');
  s.tempo+=150;salvar();carregar(710003,5);avanca(.8);
  check(s.horta[id].fracao<1,'lavoura distante suspensa');
  levar(c.x+2,c.z+1);s.ang=0;avanca(1);
  check(s.caderno.nota==='Milho perto da feira'&&s.horta[id].fracao===1,'diário e crescimento');
  agir();levar(c.x+2,c.z+2);avanca(1.8);check(s.bolsa.milho===3&&s.bolsa.semente>=2&&!s.horta[id],'colheita');
  const tipos=new Set();for(let t=0;t<3600;t+=10)for(const b of [1,4,8,20])tipos.add(frente(t,b).nome);
  check(tipos.size===7,'frentes '+[...tipos]);
  const antes=JSON.stringify(s.nevoa);caderno();fechar();
  check(antes===JSON.stringify(s.nevoa),'diário não revela mapa');
  return ['milho, água, diário e clima',...tipos]
 }));
 console.log(await run(async()=>{
  carregar(710004,5);const c=centro(0);
  receber('la',2);receber('fibra',2);receber('graveto',2);receber('silex',1);receber('madeira',1);
  const cria=k=>check(produzir(formulas.find(f=>f.k===k),null,1),'fabricar '+k);
  cria('leito');cria('fogueira');
  const por=(k,ang)=>{empunhar(k);usar();s.ang=ang;agir()};
  por('leito',PI/2);const leito=cel(c.x+1,c.z);check(leito.obj==='pouso','saco');
  s.tempo=303;agir(leito);
  document.querySelectorAll('#folha button')[2].click();
  check(hora()===6&&s.acampamento,'sono e retorno');
  por('fogueira',0);const fog=cel(c.x,c.z+1);
  check(fog.construcao==='fogueira','cozinha de viagem');
  receber('cacau',1);receber('cana',1);agir(fog);
  const f=formulas.find(f=>f.k==='chocolate');
  document.querySelector('[data-formula="'+f.id+'"]').click();$('fazer').click();avanca(forja+.5);
  check(s.bolsa.chocolate===1&&!s.bolsa.cacau&&!s.bolsa.cana,'chocolate');
  levar(c.x-6,c.z);imune=0;dano(500);
  check(s.x===c.x+1&&s.z===c.z&&s.bolsa.chocolate===1,'resgate');
  const ctx=new AudioContext();
  for(const k of ['vale','gruta']){
   const faixa=await ctx.decodeAudioData(Uint8Array.from(atob(trilhasMare[k]),c=>c.charCodeAt(0)).buffer);
   check(abs(faixa.duration-32)<.1,'áudio '+k)
  }
  await ctx.close();return 'fogueira, chocolate, sono, renascimento e duas trilhas decodificadas'
 }));
 // Fazenda. Usar um par gerado e verificar a persistência pelo identificador de origem.
 console.log(await run(()=>{
  carregar(707333,5);
  s.tempo+=370;levar(27,39);ultimoSetor='';renovarRegiao();
  const um='26,40',dois='26,40:1',pais=[um,dois].map(k=>fauna.find(a=>a.k===k));
  check(pais.every(a=>a?.tipo==='vaca'),'vacas da planície');
  receber('trigo',3);empunhar('trigo');encarar(pais[0]);
  const antes=s.bolsa.trigo;agir();avanca(.21);check(s.bolsa.trigo===antes,'aguardar contato');
  escolher((s.slot+1)%9);avanca(.54);check(!s.criacao[um]&&s.bolsa.trigo===antes,'interromper oferta');
  empunhar('trigo');
  for(const p of pais){
   encarar(p);const alvo=contexto();check(alvo?.b===p&&alvo.servir,'mira de alimentação '+p.k);
   agir(alvo);agir(alvo);avanca(.8)
  }
  const filho=s.criacao['cria-1'];
  check(filho&&filhote(filho)&&s.bolsa.trigo===antes-2&&s.nascimentos===1,'uma cria por par');
  check(filho.pais.includes(um)&&filho.pais.includes(dois),'parentesco');
  check(!atingirAnimal(filho,{tipo:0,dano:99})&&filho.vida===17,'filhote protegido');
  const leite=s.bolsa.leite;
  agir({obj:'coleta',b:filho});check(s.bolsa.leite===leite,'sem ordenha de filhote');
  fichaAnimal(pais[0]);$('nomeBicho').value='Canela';
  const opcao=nome=>[...document.querySelectorAll('#folha button')].find(b=>b.textContent.startsWith(nome)).click();
  opcao('Guardar nome');fichaAnimal(pais[0]);opcao('Coletar');check(s.bolsa.leite===leite+1,'leite');
  fichaAnimal(pais[0]);opcao('Seguir');check(pais[0].seguir,'acompanhar');
  const foto=JSON.stringify(s.criacao);levar(210,210);renovarRegiao();
  check(!fauna.some(a=>a.vinculo),'suspender fazenda');salvar();carregar(707333,5);
  check(foto===JSON.stringify(s.criacao),'restaurar família');
  const nevoa=JSON.stringify(s.nevoa);caderneta();opcao('Canela');hud();
  check(mov.destino?.animal===um&&JSON.stringify(s.nevoa)===nevoa,'guia sem desvendar');
  const ruim=JSON.parse(JSON.stringify(s));delete ruim.criacao[um].origem;
  check(!lerPartida(JSON.stringify(ruim),707333),'rejeitar animal inválido');
  levar(27,39);renovarRegiao();
  for(const k of Object.keys(s.criacao))check(fauna.filter(a=>a.k===k).length===1,'identidade única '+k);
  s.tempo+=361;avanca(.2);check(!filhote(s.criacao['cria-1']),'crescer longe do jogador');
  caderneta();check($('folha').textContent.includes('Canela'),'nome no caderno');fechar();
  return 'alimentação interrompida, nascimento, nome, leite, proteção e persistência da família'
 }));
 console.log(await run(()=>{
  carregar(710021,5);const c=centro(0);
  const a=cel(c.x+2,c.z+2);levar(a.x,a.z-1);renovarRegiao();
  const planoGrade=['madeira','graveto','madeira','graveto','fibra','graveto','','',''];
  const f=conferirGrade(planoGrade,3,0);check(f?.k==='porteira','receita da porteira');
  receber('madeira',2);receber('graveto',3);receber('fibra',1);
  const mesa=cel(c.x+1,c.z+1);receber('bancada',1);plano='bancada';instalar(mesa);plano='';
  check(produzir(f,cel(mesa.x,mesa.z),1,planoGrade),'fabricar porteira');avanca(forja+.68);
  check(!s.bolsa.graveto&&!s.bolsa.fibra&&!s.bolsa.madeira&&s.bolsa.porteira===1,'consumo da porteira');
  empunhar('porteira');usar();s.ang=0;agir();
  const portao=()=>cel(a.x,a.z);
  check(portao().construcao==='porteira'&&ocupado(a.x,a.z),'fechada');
  agir(portao());check(!ocupado(a.x,a.z)&&portao().aberta,'aberta');
  fauna.push({tipo:'porco',x:a.x,z:a.z});agir(portao());fauna.pop();
  check(portao().aberta,'evitar fechar sobre animal');
  salvar();carregar(710021,5);check(portao().aberta,'abertura salva');
  agir(portao());check(ocupado(a.x,a.z),'fechar de novo');
  return 'porteira · bancada, consumo, passagem, proteção e persistência'
 }));
 // Pares controlados. Isolar dieta, intervalo e crescimento de cada espécie.
 console.log(await run(()=>{
  const resultado=[];
  for(const [i,tipo] of Object.keys(dieta).entries()){
   carregar(710030+i,5);const c=centro(0);levar(c.x,c.z);renovarRegiao();fauna=[];
   rebanho(c.x-1,c.z+1,'teste',tipo,.1,new Map());
   const dois=fauna.slice(0,2);check(dois.length===2,'par '+tipo);
   const comida=dieta[tipo][0];receber(comida,3);empunhar(comida);
   for(const alvo of dois){
    encarar(alvo);agir();avanca(.77)
   }
   const cria=s.criacao['cria-1'];
   check(cria?.tipo===tipo&&s.bolsa[comida]===1,'reprodução de '+tipo);
   acaoAnimal({b:dois[0],servir:true});avanca(.7);
   check(s.nascimentos===1&&s.bolsa[comida]===1,'intervalo '+tipo);
   salvar();carregar(710030+i,5);check(fauna.filter(a=>a.vinculo).length===3,'família '+tipo);
   resultado.push(tipo)
  }
  return ['reprodução e persistência',resultado]
 }));
 // O raio de formação do par parte do animal alimentado. A cerca separa
 // os dois currais mesmo que o pretendente do outro lado esteja mais perto.
 console.log(await run(()=>{
  carregar(710041,5);const c=centro(0);
  levar(c.x+3.5,c.z+2);renovarRegiao();fauna=[];
  rebanho(c.x-1,c.z+2,'pares','vaca',.1,new Map());
  const [a,b]=fauna;
  a.x=c.x+2;b.x=c.x-2;
  const portao=cel(c.x+2,c.z+1);
  const outro={...b,k:'vizinho',x:c.x+2,z:c.z};
  fauna.push(outro);
  for(const p of [b,outro]){p.vinculo=1;p.cortejo=s.tempo+45;s.criacao[p.k]=p}
  s.obras[chaveObra(portao)]=['cerca'];invalidar(portao);
  check(dist(b,s)>5&&dist(b,a)<5&&mesmoCurral(a,b)&&!mesmoCurral(a,outro),'currais adjacentes');
  receber('trigo',1);empunhar('trigo');encarar(a);acaoAnimal({b:a,servir:true});avanca(.73);
  check(s.criacao['cria-1']?.pais.includes(b.k)&&outro.cortejo>s.tempo,'distância entre adultos e cerca');
  return 'par ao alcance do animal, sem atravessar a cerca'
 }));
 // Gerador 6. Conferir separadamente as áreas seguras das cinco vilas e
 // a escolha de destinos sem consultar ou revelar o mapa intermediário.
 console.log(await run(()=>{
  const sementes=[],portos=new Set();
  for(let i=0;i<12;i++){
   carregar(917000+i,6);check(s.geracao===6&&!s.portos.length&&!s.slots.slice(0,36).some(Boolean),'chegada independente');
   const original=JSON.stringify(s.cidades),inicio={x:s.x,z:s.z};
   check(!ocupado(s.x,s.z)&&!cel(s.x,s.z).agua&&!estradas.size,'início seco e sem estrada');
   const nevoa=JSON.stringify(s.nevoa);
   portos.add(chave(centro(0).x,centro(0).z));
   for(let j=4;j>=0;j--){
    const c=centro(j),loc=locais.filter(l=>l.i===j);
    const entrada=cel(c.x+11,c.z);
    check(entrada.obj===(j===4?'farol':'arco')&&loc.some(l=>l.tipo==='npc'),'objetivo '+j);
    for(const l of loc){
     const a=cel(l.x,l.z);
     check(a.local===l&&!a.agua,'estrutura '+l.nome+' '+s.seed);
    }
    // Percurso local sem salto da praça ao lado de cada ator ou arco.
    const fila=[c],vistos=new Set([chave(c.x,c.z)]);
    for(let pos=0;pos<fila.length;pos++){
     const u=fila[pos];
     for(const [dx,dz] of viz4){
      const x=u.x+dx,z=u.z+dz,k=chave(x,z);
      if(abs(x-c.x)>13||abs(z-c.z)>7||vistos.has(k)||ocupado(x,z))continue;
      const a=cel(x,z);
      if(a.agua||abs(a.y-c.y)>.3)continue;
      vistos.add(k);fila.push(a)
     }
    }
    for(const l of loc.filter(l=>['npc','arco','farol'].includes(l.tipo)))check(fila.some(a=>dist(a,l)<=1.8),'rota local '+s.seed+' '+j)
   }
   check(JSON.stringify(s.nevoa)===nevoa&&JSON.stringify(distribuirVilas())===original,'independência de ordem');
   const porto=centro(0);
   levar(porto.x-1,porto.z);
   agir(cel(porto.x-2,porto.z));check($('folha').className==='legendaFala','conversa');
   if(i===6){
    desenhar(s.tempo);
    for(const ator of [s,interlocutor]){
     const rosto=new T.Vector3(ator.x,s.y+1.76,ator.z).project(cam);
     check(abs(rosto.x)<1&&rosto.y<1&&(1-rosto.y)*innerHeight*.5<$('painel').getBoundingClientRect().top,'enquadramento')
    }
   }
   clicar(0);fechar();check(s.feito[0]&&objetivo().txt.includes(ilhas[1]),'missão');
   salvar();carregar(917000+i);
   check(JSON.stringify(s.cidades)===original&&s.feito[0],'preservar vila e história');
   sementes.push([s.seed,round(dist(inicio,porto))])
  }
  check(portos.size===12,'diversidade');return ['Interior · distância até o porto',sementes]
 }));
 console.log(await run(()=>{
  carregar(918100);const c=centro(0);levar(c.x,c.z);
  const clicar=(l,i)=>{
   const el=$('armazem').querySelector('[data-l="'+l+'"][data-posicao="'+i+'"]');
   el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();
   el.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+5,clientY:r.y+5,shiftKey:true,bubbles:true}))
  };
  receber('terra',60);receber('terra',10);
  check(s.slots[0].n===64&&s.slots[1].n===6,'repartir 60+10');
  receber('picareta1',2);s.slots[2].hp=7;
  const a=cel(c.x+2,c.z+1);
  agir(a);check($('armazem')&&document.querySelectorAll('[data-l=c]').length===27,'baú direto');
  clicar('i',1);clicar('i',0);clicar('i',2);
  const ba=s.baus[idPosto(a)];
  check(ba[0].n===64&&ba[1].n===6&&ba[2].hp===7,'baú e ferramenta');
  fechar();salvar();carregar(918100);agir(cel(c.x+2,c.z+1));clicar('c',2);
  check(s.slots[0].hp===7,'desgaste preservado');fechar();
  levar(c.x+2,c.z-1);agir(cel(c.x+2,c.z-2));
  check(document.querySelectorAll('#artesao [data-pos]').length===9,'bancada direta');fechar();
  levar(c.x+4,c.z-1);agir(cel(c.x+4,c.z-2));
  check(document.querySelectorAll('.caldeira .casa').length===3&&$('folha').querySelector('progress'),'fornalha direta');fechar();
  const ks=Object.keys(catalogo).filter(k=>catalogo[k].bloco);
  for(const k of ks)check(limitePilha(k)===64&&iconeItem(k)===imagens.get(k),'ícone '+k);
  check(new Set(['tronco2','tabua2','bauCampo','fornalha','grama','terra'].map(iconeItem)).size===6,'imagens distintas');
  check(Array.from({length:10},(_,i)=>etapaFratura(99-10*i,100)).every((n,i)=>n===i+1),'dez estágios');
  registrarNoDiario('fauna','vaca');caderno();
  const best=[...$('volume').querySelectorAll('button')].find(e=>e.textContent==='Bestiário');
  best.click();check($('volume').textContent.includes('Vaca'),'virar página');fechar();
  const codigo=render.getContext().getError();
  check(codigo===0,'WebGL após ícones · '+codigo);
  return ['pilhas, baú, ferramentas, fraturas, páginas e ícones de blocos',ks.length]
 }));
 // Rios do Interior. Mesma margem usada nas capturas de nado e de regresso.
 console.log(await run(()=>{
  const margens=[[-388,-39],[-366,386],[-225,-103],[-181,-276],[-161,291],[-257,-67],
    [-102,240],[-290,267],[-443,162],[-257,-294],[238,-355],[-33,151]];
  for(const [i,[x,z]] of margens.entries()){
   carregar(917000+i);levar(x,z);renovarRegiao();
   const rio=cel(x,z),a=fauna.find(a=>a.k==='brejo:'+chave(x,z));
   check(rio.agua&&rio.leito<-.3&&rio.leito===geografia(x,z).y,'leito na semente '+s.seed);
   check(a&&a.boia===1&&!cel(a.origem.x,a.origem.z).agua,'pouso na margem '+s.seed)
  }
  carregar(917006);levar(-103,240);renovarRegiao();
  const pato=fauna.find(a=>a.k==='brejo:-102,240'),x=pato.x;
  check(!passoDoPato(cel(x,240),{y:1.5})&&!passoDoPato(cel(x,240),{y:0,construcao:'cerca'}),'relevo e cerca');
  avanca(.375);
  check(pato.x>x+.7&&pato.boia===1&&pato.apoio===-.22,'fuga na superfície');
  levar(-104,240);s.tempo=305;avanca(12);
  check(!cel(pato.x,pato.z).agua&&pato.boia===0&&pato.repouso>.9,'dormir em terra');
  s.tempo=512;levar(-103,240);
  tecla.d=tecla.s=tecla.control=true;avanca(.95);soltar();
  const estado=gestos.capa[6].a;
  check(molhado()&&gestos.nado>.98&&gestos.bracada>6,'entrada e braçadas');
  avanca(.4);desenhar(s.tempo);
  check(gestos.capa[6].a>estado&&larguraProa.value===1.85,'capa flutua ao parar');
  agir();check(s.barco,'embarque durante o nado');
  const partida=s.x;tecla.d=tecla.s=true;avanca(.28);soltar();desenhar(s.tempo);
  check(s.x>partida+1&&larguraProa.value===3.95&&totalEsteiras.value<=4,'esteira do veleiro');
  salvar();carregar(917006);check(s.barco&&molhado(),'retomar embarcado');
  atualizarEsteiras(s,true);check(!totalEsteiras.value,'limpar esteiras no subsolo');
  check(render.getContext().getError()===0,'água WebGL');
  return '12 leitos e pousos, fuga, sono, nado, capa e veleiro'
 }));
 // Os flancos expostos precisam continuar fechados após cavar na divisa.
 console.log(await run(()=>{
  const setor=(x,z)=>setores.get(chave(floor(x/8),floor(z/8)));
  function conferir(x,z){
   const m=setor(x,z),j=(x-8*m.u)*8+z-8*m.v;
   const topo=pisoNatural(terreno(x,z));
   const minimo=min(...viz4.map(([dx,dz])=>pisoNatural(terreno(x+dx,z+dz))));
   let fundo=topo;
   for(let i=m.faixas[j];i<m.faixas[j+1];i++){
    const e=m.instanceMatrix.array,k=i*16;
    if(e[k]<.999||e[k+10]<.999||e[k+12]!==x||e[k+14]!==z)continue;
    if(abs(e[k+13]+e[k+5]*.5-fundo)<.001)fundo=e[k+13]-e[k+5]*.5
   }
   check(fundo<min(topo,minimo)-.07,'parede aberta em '+[s.seed,x,z,fundo,minimo])
  }
  let total=0;
  for(const seed of [4457,917056,917006]){
   carregar(seed,10);vizinhanca(12);
   const matrizes=new Set();
   for(const m of setores.values()){
    check(m.faixas[64]===m.count&&m.instanceMatrix.count===m.count&&m.instanceColor.count===m.count&&m.geometry.attributes.dados.count===m.count,'capacidade do setor');
    check(!matrizes.has(m.instanceMatrix.array.buffer),'setores compartilham a reserva');
    matrizes.add(m.instanceMatrix.array.buffer);
    for(let i=0;i<64;i++){
     conferir(m.u*8+floor(i/8),m.v*8+i%8);total++
    }
   }
  }
  s.barco=false;levar(-294,-277);vizinhanca(12);
  let alvo;
  for(const m of setores.values()){
   const x=m.u*8,z=m.v*8;
   if(x>=0&&z>=0||!setor(x-1,z)||!setor(x,z-1)||!setor(x-1,z-1))continue;
   levar(x-1,z);alvo=soloAlvo(terreno(x,z));if(alvo)break
  }
  check(alvo,'divisa negativa');
  const {x,z,y}=alvo,diagonal=setor(x-1,z-1);
  cavar(alvo,null);
  check(!setor(x,z)&&!setor(x-1,z)&&!setor(x,z-1)&&setor(x-1,z-1)===diagonal,'divisa de setores');
  vizinhanca(12);
  check(terreno(x,z).y===y-.5,'rebaixo da escavação');
  conferir(x-1,z);conferir(x,z-1);
  levar(x+80,z+80);vizinhanca(12);check(!setor(x,z),'descarregar');
  levar(x-1,z);vizinhanca(12);conferir(x-1,z);conferir(x,z-1);
  return ['Colunas de superfície e escavação na divisa',total,x,z]
 }));
 // Reação ao corte na clareira natural da semente 4457.
 console.log(await run(()=>{
  carregar(4457,10);levar(382,198);renovarRegiao();atualizarInicio();
  const ipe=cel(381,198),par=fauna.filter(a=>a.grupo==='380,203');
  check(ipe.obj==='arvore'&&par.length===2&&par.every(a=>a.tipo==='ovelha'),'ipê e ovelhas');
  const [a,b]=par,vida=a.vida;
  receber('machado2',1);empunhar('machado2');
  atacar(ipe,true);avanca(.175);
  check(!ataque.aplicado&&!gestos.escuta.has(a),'não fugir na preparação');
  avanca(.3);
  check(ipe.hp>0&&gestos.escuta.get(a)?.foco>.4&&a.fuga<=0,'escuta sem fuga');
  avanca(.1);atacar(ipe,true);avanca(.275);
  check(!cel(381,198).obj&&gestos.escuta.get(a)?.fugir&&!gestos.escuta.get(a)?.partiu,'fratura antes do giro');
  const distancia=dist(a,ipe);
  avanca(.325);
  check(a.fuga>0&&gestos.escuta.get(a)?.virada>0,'virada');
  avanca(.9);
  check(dist(a,ipe)>distancia+1&&a.vida===vida,'afastar do corte sem ferir');
  avanca(1);
  check(!gestos.escuta.has(a)&&!gestos.escuta.has(b),'voltar à rotina');
  a.vinculo=1;
  avisarFauna({...a,y:cel(a.x,a.z).y,hp:0},{mao:true});
  check(gestos.escuta.get(a)?.fugir===false,'animal vinculado');
  const plano=new T.Plane(new T.Vector3(1,0,0),0);
  const caixa=new T.Box3(new T.Vector3(-3,0,0),new T.Vector3(-1,1,1));
  check(sombraFora(caixa,[plano],new T.Vector3(-1,-1,0)),'sombra fora da vista');
  check(!sombraFora(caixa,[plano],new T.Vector3(1,-1,0)),'sombra projetada para dentro');
  return 'Escuta, giro e fuga sem dano, vínculo e sombra de fora da tela'
 }));
 // Travessia de uma quebra natural de 1/4 de bloco na areia de 4457.
 console.log(await run(()=>{
  carregar(4457,10);levar(305.5,210);s.tempo=210;
  const a={x:304,z:206,origem:{x:304,z:206},ang:PI/2,grupo:'praia',k:'teste',
   tipo:'cavalo',ritmo:0,andando:false,fase:4,passo:0,fuga:0,vida:24,variante:1,susto:0};
  fauna.length=0;fauna.push(a);
  const matrizPe=new T.Matrix4(),posPe=new T.Vector3(),corPe=new T.Color();
  let inclinou=false,apoios=0;
  for(let i=0;i<88;i++){
   if(i===10)avisarFauna({...cel(301,206),hp:0},{mao:false,forca:3});
   const antes=gestos.cascos.get(a)?.patas.map(p=>({...p}));
   s.tempo+=.025;passosDaFauna(.025);atualizarGestos(.025,0);
   const q=gestos.cascos.get(a);
   check(q.patas.filter(p=>p.f===1).length>=2,'apoio durante giro e arranque');
   if(q.rx>.08)inclinou=true;
   // Medir a base da geometria que vai para a GPU, inclusive ao deitar.
   preencher(atores,()=>desenharAnimal(a,s.tempo),true);
   let cascos=0;
   for(let n=0;n<atores.count;n++){
    atores.getColorAt(n,corPe);
    if(corPe.getHex()!==0x392932)continue;
    atores.getMatrixAt(n,matrizPe);
    posPe.set(0,-.5,0).applyMatrix4(matrizPe);
    const pe=q.patas[cascos++];
    check(dist(posPe,pe)<.001&&abs(posPe.y-pe.y)<.001,'base do casco no modelo');
   }
   check(cascos===4,'quatro cascos');
   for(const [n,p] of q.patas.entries()){
    if(p.f!==1)continue;
    check(abs(p.y-cel(p.x,p.z).y)<.001,'casco no chão');
    if(antes?.[n].f===1){
     check(dist(p,antes[n])<.001,'apoio sem deslizar');apoios++
    }
   }
  }
  check(inclinou&&a.x>306.5&&apoios>60,'descer a duna');
  const marcas=gestos.rastros.length;
  check(marcas>0&&gestos.rastros.every(p=>p.tipo==='ferradura'&&p.material==='areia'),'pegadas do cavalo');
  check(!JSON.stringify(a).includes('patas'),'pose fora do save');
  for(let i=0;i<40;i++)marcarSolo(304,206,0,1,'fenda');
  check(gestos.rastros.length===28,'limite de rastros');
  for(let i=0;i<165;i++){s.tempo+=.025;atualizarGestos(.025,0)}
  check(!gestos.rastros.length,'sumir na areia');
  fauna.length=0;carregar(4457,10);
  return ['Apoios imóveis, giro, declive e marcas na areia',apoios,marcas]
 }));
 // Solas no declive, inclusive enquanto as mãos recebem um recurso.
 console.log(await run(()=>{
  const m=new T.Matrix4(),p=new T.Vector3();
  let total=0,marcas=0,desvio=0,retorno=false;
  for(const correr of [false,true]){
   carregar(4457,10);levar(302,193);s.tempo=216;
   vista.azimute=0;passo=0;s.ang=gestos.rumo=PI/2;
   renovarRegiao();atualizarInicio();tecla.d=true;tecla.control=correr;
   const g=gestos;
   for(let i=0;i<240;i++){
    if(i===34)gesto('receber',.32);
    const n=g.pegadas.length;
    atualizar(.005);
    const f=passo/PI;
    if(f<1||f%1>(correr?.62:1))continue;
    check(g.pes&&g.pes.t===s.tempo,'contato com mãos ocupadas');
    preencher(visor.heroi,()=>pessoa(s.hero,s.x,s.y,s.z,g.rumo,s.tempo,passo,g.vel,0,s.item,1,0,protecao(),false,null,g),true);
    // Último cubo de cada perna, sem proteções adicionais.
    visor.heroi.getMatrixAt(floor(f)%2?5:11,m);
    let apoio=Infinity;
    for(const x of [-.5,.5])for(const z of [-.5,.5]){
     p.set(x,-.5,z).applyMatrix4(m);
     apoio=min(apoio,p.y-cel(p.x,p.z).y)
    }
    desvio=max(desvio,abs(apoio));total++;
    if(g.pegadas.length>n){
     p.set(0,-.5,0).applyMatrix4(m);
     check(dist(g.pegadas.at(-1),p)<.001,'marca sob a sola');
     marcas++
    }
    atualizarRelva(false);
    if(pisadasRelva.value.some(v=>v.z<-.002))retorno=true
   }
   check(s.x>(correr?308:306),'atravessar o desnível');
   soltar();avanca(.51);atualizarRelva(false);
   check(pisadasRelva.value.every(v=>!v.lengthSq()),'relva volta ao vento')
  }
  check(total>300&&marcas>=8&&desvio<.001&&retorno,'passada e acomodação');
  return ['Sola, pegada e volta da relva',total,marcas,desvio]
 }));
 // As grevas têm calcanhar, bico e chapa além da sola de couro.
 console.log(await run(()=>{
  carregar(4457,10);s.distancia=18;s.x=303;s.z=193;s.y=altura();renovarRegiao();atualizarInicio();
  const m=new T.Matrix4(),p=new T.Vector3(),g=gestos;let erro=0,n=0;
  s.slots[41]={k:'botas_ferro',n:1,hp:55};
  check(protecaoVestida(41),'equipar botas de ferro');
  for(let a=0;a<8;a++)for(const v of [.67,1])for(let i=0;i<40;i++){
   s.ang=g.rumo=a*PI/4;g.vel=v;passo=PI*2*i/40;apoiarBotas(.016);
   preencher(visor.heroi,()=>pessoa(s.hero,s.x,s.y,s.z,g.rumo,s.tempo,passo,g.vel,0,s.item,1,0,protecao(),false,null,g),true)
   if(passo/PI%1>(v>.8?.62:1))continue;
   const idx=i>=20?5:15;let baixa=10;
   for(let j=idx;j<=idx+4;j++){
    visor.heroi.getMatrixAt(j,m)
    for(const x of [-.5,.5])for(const z of [-.5,.5]){
     p.set(x,-.5,z).applyMatrix4(m)
     const dif=p.y-cel(p.x,p.z).y
     baixa=Math.min(baixa,dif)
    }
   }
   n++;erro=max(erro,abs(baixa))
  }
  check(n===528&&erro<.001,'sola e chapa das botas de ferro');
  return ['Botas em oito rumos',n,erro]
 }));
 console.log(await run(()=>{
  const tempos=[];
  for(const saltar of [false,true]){
   carregar(4457,10);s.x=-660.34;s.z=563;s.y=altura();renovarRegiao();atualizarInicio();
   soltar();vista.azimute=0;gestos.rumo=s.ang=PI/2;s.tempo=195;
   tecla.control=tecla.d=true;if(saltar)pedir('pular');
   let voo=0,entrou=false,saiu=false,tempo=0;
   const g=gestos;
   for(let i=0;i<220;i++){
    if(i===75){soltar();tecla.a=tecla.control=true}
    atualizar(.02);
    if(!entrou&&molhado()&&mov.ar&&s.y>-.22){
     atualizarEsteiras(s,false);
     check(!g.submerso&&!g.nado&&!g.ondas.length&&!larguraProa.value&&!g.umida,'nenhum contato no ar');
     voo++
    }
    if(!entrou&&g.submerso){
     entrou=true;tempo=i+1;
     atualizarEsteiras(s,false);
     check(molhado()&&g.ondas.length===1&&pulsosAtivos.value===1&&larguraProa.value===1.85,'contato único');
     check((pulsosAgua[0].w<0)===saltar&&!!g.mergulho===saltar,'intensidade de queda');
     check(partes.some(p=>p.gota)&&g.sons.some(p=>p.txt==='SPLASH!')===saltar,'gotas e expressão')
    }
    if(i===74)check(g.nado>.98&&g.umida===1&&g.bracada>4,'travessia');
    if(!saiu&&entrou&&!molhado()){
     saiu=true;const o=g.ondas.at(-1);
     check(g.saida>0&&o.t===s.tempo&&cel(o.x,o.z).agua,'última onda dentro da água')
    }
    if(saiu&&s.x< -662.5)break
   }
   soltar();
   check(entrou&&saiu&&(saltar?voo>15:!voo)&&g.pegadas.some(p=>p.umida>.5),'pegadas molhadas na areia');
   for(let i=0;i<270;i++)atualizar(.02);
   atualizarEsteiras(s,false);
   check(!g.umida&&!g.saida&&!g.mergulho&&!pulsosAtivos.value&&!g.pegadas.length&&g.pes,'secagem e repouso');
   tempos.push(tempo*20)
  }
  return ['Margem em ms, corrida e salto',...tempos]
 }));
 // O mesmo banco natural antes da passagem, na fuga e após recarregar.
 console.log(await run(()=>{
  carregar(4457,10);s.distancia=18;s.x=-656.7;s.z=564;s.ang=PI/2;s.y=altura();renovarRegiao();atualizarInicio();
  soltar();vista.azimute=0;s.tempo=195;gestos.rumo=s.ang;
  const id='-654,564',grupo=cardumes.get(id);
  check(grupo?.length===3&&new Set(grupo.map(p=>p.id)).size===3,'cardume do remanso');
  // Uma onda se propaga com atraso, mas não cruza uma pilha no leito.
  const origemOnda={x:-656,z:564},barreira=terreno(-655,564);
  const sentir=idade=>{
   const p={...grupo[0],banco:null,susto:0};
   gestos.ondas[0].t=s.tempo-idade;
   moverPeixe(p,.02);
   return p.susto
  };
  ondular(origemOnda,1,1);
  check(!sentir(.06)&&sentir(.21)>0,'atraso de propagação da onda');
  cache.set(chave(-655,564),{...barreira,camadas:1});
  try{
   check(!sentir(.21)&&!linhaDagua(-654,564,-656,564),'pilha interrompe o susto nos dois sentidos')
  }finally{
   cache.set(chave(-655,564),barreira);
   gestos.ondas.length=0
  }
  let menor=Infinity,pico=0,compasso=0;
  for(let i=0;i<230;i++){
   if(i===62)tecla.control=tecla.d=true;
   if(i===116)soltar();
   const antes=grupo.map(p=>[p.x,p.z]);
   atualizar(.02);
   for(let j=0;j<grupo.length;j++){
    const p=grupo[j];
    check(peixes.includes(p)&&linhaDagua(...antes[j],p.x,p.z),'continuidade na divisa e no leito');
    check(Number.isFinite(p.batida+p.curva+p.ang),'cauda e giro válidos');
    for(let k=0;k<j;k++)menor=min(menor,dist(p,grupo[k]));
    if(i<62)check(!p.susto,'repouso do nadador');
    pico=max(pico,p.susto)
   }
   if(gestos.proximoPeixe)compasso++
  }
  check(menor>.4&&pico>.5&&compasso&&grupo.every(p=>p.susto<.04),'reação e retomada do grupo');
  const origem=grupo.map(p=>p.id),alvo=grupo[1];
  s.x=alvo.x;s.z=alvo.z;s.y=altura();atacar();
  check(gestos.acao?.alvo?.id===alvo.id,'escolher um peixe do grupo');
  avanca(.36);check(!s.bolsa.peixe,'esperar a boia');
  avanca(.61);check(s.bolsa.peixe===1&&!recolherPeixe(alvo),'uma captura');
  salvar();carregar(4457,10);renovarRegiao();
  check(s.bolsa.peixe===1&&cardumes.get(id).map(p=>p.id).join()===origem.join(),'recarregar cardume');
  check(origem.filter(k=>s.pescados[k]>s.tempo).join()===alvo.id,'intervalo individual');
  return ['Cardume, divisa, fuga e captura',grupo.length,menor,pico]
 }));
 // Merenda. O pagamento e o efeito acontecem uma única vez, no contato.
 console.log(await run(()=>{
  carregar(4457,10);s.x=343;s.z=211;s.y=altura();renovarRegiao();atualizarInicio();
  s.tempo=195;soltar();s.fome=20;
  const original=somCurto,sons=[];
  somCurto=tipo=>{if(['mordida','gole'].includes(tipo))sons.push(tipo)};
  try{
   receber('fruta',2);empunhar('fruta');
   usar();avanca(.25);escolher((s.slot+1)%9);avanca(.25);
   check(s.bolsa.fruta===2&&s.fome<21&&!sons.length,'troca antes da mordida');
   empunhar('fruta');usar();avanca(.15);atacar(null,true);avanca(.8);
   check(s.bolsa.fruta===2&&!sons.length,'golpe cancela a refeição');
   usar();avanca(.15);mochila();fechar();avanca(.5);
   check(s.bolsa.fruta===2&&!sons.length,'abrir grade interrompe a refeição');
   usar();avanca(.375);salvar();carregar(4457,10);
   check(s.bolsa.fruta===2&&!gestos.acao&&s.fome<21,'reabrir antes do contato');
   usar();avanca(.2);usar();avanca(.175);
   check(s.bolsa.fruta===2&&!sons.length,'aguardar aproximação');
   avanca(.025);
   check(s.bolsa.fruta===1&&s.fome>34&&sons.join()==='mordida','contato aos 400 ms');
   usar();avanca(.5);salvar();carregar(4457,10);
   check(s.bolsa.fruta===1&&s.fome<36&&sons.length===1,'repetição e recarga após a mordida');
   const icones=Object.keys(pratosIlustrados).map(k=>iconeItem(k));
   check(new Set(icones).size===icones.length,'gravuras da cozinha');
   for(const k of ['leite','canjica','chocolate','bolo']){
    s.fome=20;receber(k,1);empunhar(k);usar();const poses=new Set();
    for(let i=0;i<52;i++){
     if(gestos.acao?.refeicao)poses.add(poseRefeicao(gestos.acao).aproximar);
     atualizar(.02)
    }
    check(poses.size>=15&&!s.bolsa[k]&&!s.item&&abs(s.fome-20-nutricao[k])<.3,'última porção de '+k)
   }
   check(sons.join()==='mordida,gole,gole,mordida,mordida','um som por porção');
   empunhar('fruta');usar();avanca(.1);rolar();avanca(.5);
   check(!gestos.acao?.refeicao&&s.bolsa.fruta===1&&sons.length===5,'rolamento cancela antes do contato');
   return ['Merenda, interrupções, recarga e ícones',sons,icones.length]
  }finally{somCurto=original}
 }));
 // Medir a distância do centro da boca às faces do alimento usando
 // as matrizes reais da pose, inclusive quando o tronco corre inclinado.
 console.log(await run(()=>{
  carregar(4457,10);s.x=343;s.z=211;s.y=altura();renovarRegiao();atualizarInicio();
  const caixa=cubo,modelo=ferramenta,heroi=visor.heroi,v=new T.Vector3();
  let boca,naMao=false,pecas=[],maior=0,amostras=0;
  try{
   ferramenta=(...args)=>{naMao=true;modelo(...args);naMao=false};
   cubo=(...args)=>{
    caixa(...args);
    if(!naMao&&args[6]!==0x732d28)return;
    const m=new T.Matrix4();heroi.getMatrixAt(heroi.count-1,m);
    if(naMao)pecas.push(m);else boca=new T.Vector3().setFromMatrixPosition(m)
   };
   for(const k of Object.keys(nutricao)){
    gestos.acao={tipo:k==='leite'?'beber':'comer',t:primeiraMordida,duracao:1.04,refeicao:{k}};
    for(let i=0;i<8;i++)for(const corrida of [0,1]){
     boca=null;pecas.length=0;
     preencher(heroi,()=>pessoa(0,s.x,s.y,s.z,i*PI/4,195,i*.8,corrida,0,k,1,0,0,false,null,gestos),true);
     check(boca&&pecas.length,'boca e alimento visíveis '+k);
     const folga=min(...pecas.map(m=>{
      v.copy(boca).applyMatrix4(m.clone().invert()).clampScalar(-.5,.5).applyMatrix4(m);
      return v.distanceTo(boca)
     }));
     check(folga<.075,'distância à boca '+k+' '+folga);
     maior=max(maior,folga);amostras++
    }
   }
   return ['Contato da refeição em oito rumos',amostras,maior]
  }finally{gestos.acao=null;cubo=caixa;ferramenta=modelo}
 }));
 // Compare todo o armazenamento, inclusive a semente ativa, após os dez ensaios.
 await run(()=>salvar());
 const armazenamento=()=>run(()=>JSON.stringify(Object.entries(localStorage).sort()));
 const original=await armazenamento();
 if(process.argv[2])await page.route('**/offline/?ensaio=1',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
 await page.goto(page.url()+'?ensaio=1');
 if(!await run(()=>emEnsaio&&$('painel').open))throw Error('Sala de ensaios');
 for(let i=0;i<10;i++)await page.evaluate(([i,intervalo])=>{
  iniciarEnsaio(i);
  const movimentos=new Set(),ataques=new Set(),etapasVistas=new Set(),oficios=new Set();
  for(let k=0;k<(i===7?510:360);k++){
   passoEnsaio(.02);atualizar(.02);
   if(ataque)ataques.add(ataque);
   if(gestos.oficio){etapasVistas.add(faseForja(gestos.oficio.f));oficios.add(gestos.oficio.k)}
   if(mov.acao)movimentos.add(mov.acao.tipo);if(mov.ar)movimentos.add('salto');
   if(k%intervalo===0||i===8&&k<150&&k%6===0||i===9&&k<110&&k%4===0)desenhar(s.tempo)
  }
  salvar();hud();
  const ok=[s.seed===1978&&!s.sub,s.x>21&&s.x<22,etapasVistas.size===10&&!gestos.oficio,
   ataques.size===3,ataques.size===3&&s.bolsa.ferro===2,bichos.some(b=>b.noturno)&&s.pv<maxPV(),
   horaDaCena()>21&&horaDaCena()<22&&hora()<12&&clima.value.x===0&&sol.castShadow,
   [...oficios].join()==='tocha,balde,bolo'&&!gestos.oficio,
   movimentos.size===3&&ataques.size===1&&!mov.ar&&!mov.acao,
   ataques.size===2&&s.stats.vitorias===1&&!mov.tiros.length&&s.slots[3].hp===78];
  if(render.getContext().getError()!==0)throw Error('Erro WebGL no ensaio '+i);
  if(!ok[i])throw Error('Ensaio '+i);
 },[i,process.env.AMOSTRA_RAPIDA?60:5]);
 if(await armazenamento()!==original)throw Error('Um ensaio alterou a partida');
 console.log('Dez ensaios sem gravar');
 if(erros.length)throw Error(erros.join(' '));
 console.log('Jornada 3D aprovada');
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(-1400));process.exitCode=1})
