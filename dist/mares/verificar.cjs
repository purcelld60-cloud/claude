// Teste isolado, requer Playwright e Chromium. Sem argumento, usa o servidor da pasta dist.
// node dist/mares/verificar.cjs [caminho-do-html-offline]
// ORIGEM define a raiz do servidor com barra final. CHROMIUM define o executável opcional.
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
 const page=await b.newPage({viewport:{width:760,height:416},hasTouch:true});
 const erros=[];page.on('pageerror',e=>erros.push(e.stack.slice(-400)));
 page.on('console',m=>{if(m.type()==='error')erros.push(m.text().slice(-450))});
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
   if(conferirGrade(g,3,f.posto)!==f)err.push(f.k);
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
