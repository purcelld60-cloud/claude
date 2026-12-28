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
 carregar(923481);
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
  carregar(923482);levar(2,-1);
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
  salvar();carregar(923482);
  check(fabricar(4,'tocha')<tempo&&s.bolsa.tocha===9&&s.bolsa.madeira===3,'repetição da receita salva');
  fabricar(5,'bolo');fabricar(3,'balde');
  check(s.bolsa.bolo===4&&s.balde===1&&['madeira','ferro','peixe','cacau'].every(k=>s.bolsa[k]===0),'ingredientes da bancada');
  return 'serrote • repetição após recarregar • moqueca • balde'
 }));
 // Compare todo o armazenamento, inclusive a semente ativa, após os oito ensaios.
 await run(()=>salvar());
 const armazenamento=()=>run(()=>JSON.stringify(Object.entries(localStorage).sort()));
 const original=await armazenamento();
 if(process.argv[2])await page.route('**/offline/?ensaio=1',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
 await page.goto(page.url()+'?ensaio=1');
 if(!await run(()=>emEnsaio&&$('painel').open))throw Error('Sala de ensaios');
 for(let i=0;i<8;i++)await page.evaluate(i=>{
  iniciarEnsaio(i);
  const ataques=new Set(),etapasVistas=new Set(),oficios=new Set();
  for(let k=0;k<(i===7?510:360);k++){
   passoEnsaio(.02);atualizar(.02);
   if(ataque)ataques.add(ataque);
   if(gestos.oficio){etapasVistas.add(faseForja(gestos.oficio.f));oficios.add(gestos.oficio.k)}
   if(k%5===0)desenhar(s.tempo)
  }
  salvar();hud();
  const ok=[s.seed===1978&&!s.sub,s.x>21&&s.x<22,etapasVistas.size===10&&!gestos.oficio,
   ataques.size===3,ataques.size===3&&s.bolsa.ferro===2,bichos.some(b=>b.noturno)&&s.pv<maxPV(),
   horaDaCena()>21&&horaDaCena()<22&&hora()<12&&clima.value.x===0&&sol.castShadow,
   [...oficios].join()==='tocha,balde,bolo'&&!gestos.oficio];
  if(render.getContext().getError()!==0)throw Error('Erro WebGL no ensaio '+i);
  if(!ok[i])throw Error('Ensaio '+i);
 },i);
 if(await armazenamento()!==original)throw Error('Um ensaio alterou a partida');
 console.log('Oito ensaios sem gravar');
 if(erros.length)throw Error(erros.join(' '));
 console.log('Jornada 3D aprovada');
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(-1400));process.exitCode=1})
