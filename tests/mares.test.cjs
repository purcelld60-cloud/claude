const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ler = arq => fs.readFileSync(path.join(__dirname,'..','dist',arq),'utf8');
const scripts = Array.from(ler('mares/index.html').matchAll(/<script src="(.*?)"/g),m=>m[1]);

// Simula o relógio sem animações do navegador. A API de teste só existe nesta cópia em memória.
function jogo(){
  const escritos = new Map();
  const ctx = {createLinearGradient:()=>({addColorStop(){}}),scale(){},stroke(){},fill(){}};
  function elemento(){
    return {appendChild(){},getContext:()=>ctx,setAttribute(){},style:{},close(){this.open=false},
      showModal(){this.open=true},querySelector:elemento,prepend(){},firstChild:{getContext:()=>ctx}};
  }
  const elementos={};
  const document={createElement:elemento,querySelectorAll:()=>[],querySelector:elemento,addEventListener(){},
    getElementById:id=>elementos[id]??=elemento()};
  const sandbox=vm.createContext({document,Image:class{},Path2D:class{ellipse(){}roundRect(){}},
    performance:{now:()=>0},addEventListener(){},localStorage:{getItem:k=>escritos.get(k),setItem:(k,v)=>escritos.set(k,v)}});
  for(const arq of scripts){
    let js=ler('mares/'+arq);
    if(arq==='jogo.js')js=js.replace(/\}\)\(\);\s*$/, `
      aberto=true;
      globalThis.teste={p,s,pesca:()=>pesca,transporte,tipo,contexto,selecionar,construir,salvar,fechar,interagir,iniciar,
        ilhotas:Ilhas.ilhotas,sul:Ilhas.sul,Veleiro,viagem,barco,solo:Ilhas.solo,receitas:formulas,carroAcao,rota,
        passo(segundos,comandos={}){teclas=comandos;for(let i=0;i<segundos*90&&!dialogo.open;i++)atualizar(1/90);teclas={}}};
    })();`);
    vm.runInContext(js,sandbox,{filename:arq});
  }
  return { ...sandbox.teste,escritos };
}

test('Maré de Cacau tem rota e recursos no cache offline',()=>{
  const sw=ler('sw.js');
  const recursos=fs.readdirSync(path.join(__dirname,'..','dist','mares'));
  for(const f of ['index.html','mares.css',...scripts,...recursos]){
    assert.ok(recursos.includes(f));
    assert.ok(sw.includes("'./mares/"+f+"'"),f);
    assert.ok(fs.statSync(path.join(__dirname,'..','dist','mares',f)).size>0);
  }
  assert.ok(sw.includes("?'./mares/index.html':'./index.html'"));
  assert.ok(ler('index.html').includes('data-open-mares'));
});
test('Mundo navegável, troca de área e salvamento independente',()=>{
  const g=jogo();
  assert.equal(g.ilhotas.length,10);
  for(const a of g.ilhotas){
    assert.notEqual(g.solo(a.u,a.v),'mar');
    g.transporte(a.x,a.y+24);
    assert.equal(g.contexto()[0],a.nome);
  }
  for(let i=0;i<5;i++){
    g.transporte(i*1536+400,129,true);
    assert.equal(g.contexto()[0],'Sair da mina');
    g.passo(3.22,{down:true});g.passo(1.4,{left:true});
    assert.equal(g.contexto()[0],'Abrir baú');
    g.interagir();
  }
  assert.equal(g.s.bau.length,5);
  g.salvar();
  assert.deepEqual([...g.escritos.keys()],['da-roca-mares-v1']);
});
test('Árvores exigem golpes separados, devolvem recursos e rebrotam',()=>{
  const g=jogo();
  g.transporte(320,200);g.selecionar(1);
  const bater=()=>g.construir(328,157);
  const antes=g.s.bolsa.madeira;
  bater();bater();g.passo(.4);bater();
  assert.equal(g.s.bolsa.madeira,antes);
  g.passo(.4);bater();
  assert.equal(g.s.bolsa.madeira,antes+10);
  g.s.tempo+=121;g.s.feito.machado=true;
  for(let n=0;n<2;n++){g.passo(.4);bater()}
  assert.equal(g.s.stats.arvores,2);
  assert.equal(new Set(g.receitas.map(f=>f.grade)).size,g.receitas.length);
  assert.ok(g.receitas.every(f=>f.grade.length===9));
});
test('Plantar, colher, construir e desmontar alteram o inventário e o terreno',()=>{
  const g=jogo();
  g.selecionar(5);g.construir(328,328);g.passo(33);g.passo(.55,{down:true});
  assert.equal(g.contexto()[0],'Colher cacau');g.interagir();
  assert.equal(g.s.stats.colheitas,1);
  const pedras=g.s.bolsa.pedra;
  g.selecionar(3);g.construir(344,360);assert.equal(g.tipo(21,22),'muro');
  assert.equal(g.s.bolsa.pedra,pedras-1);
  g.selecionar(1);g.construir(344,360);assert.notEqual(g.tipo(21,22),'muro');
  assert.equal(g.s.bolsa.pedra,pedras);
});
test('O carro cruza o mar pelas coordenadas do mapa e permanece estacionado',()=>{
  const g=jogo();
  g.passo(1.2,{left:true});g.carroAcao();assert.ok(g.s.carro.dentro);
  g.passo(3.2,{right:true});
  assert.equal(g.tipo(Math.floor(g.p.x/16),Math.floor(g.p.y/16)),'mar');
  g.carroAcao();assert.ok(g.s.carro.dentro);
  g.passo(3.47,{right:true});g.passo(.6);
  assert.ok(g.s.visitas.includes(1));
  g.carroAcao();assert.equal(g.s.carro.dentro,false);
  const x=g.s.carro.x;g.passo(.62,{down:true});assert.equal(g.s.carro.x,x);
});
test('Chamada traz o carro até o herói e o piloto alcança os 15 pontos de desembarque',()=>{
  const g=jogo(),v=g.s.carro;
  const inicio=v.x;
  g.carroAcao();
  assert.equal(v.x,inicio);
  g.passo(.1);assert.ok(v.x>inicio&&v.x<g.p.x);
  g.passo(1);assert.equal(v.dentro,false);
  g.carroAcao();assert.equal(v.dentro,true);
  for(let i=0;i<5;i++){
    const vila={x:i*1536+320,y:280,nome:'vila '+i};
    for(const a of [g.ilhotas[i],g.ilhotas[i+5],vila]){
      g.rota(a.x,a.y+28,a.nome);
      g.passo(8);
      assert.ok(Math.hypot(a.x-g.p.x,a.y+28-g.p.y)<13,a.nome);
      g.carroAcao();assert.equal(v.dentro,false,a.nome);
      g.carroAcao();assert.equal(v.dentro,true,a.nome);
    }
  }
  assert.equal(g.s.visitas.length,5);
  assert.equal(g.ilhotas.filter(a=>g.s.feito['viu'+a.j]).length,10);
});
test('A vela exige água, conserva inércia e permite desembarcar de volta na praia',()=>{
  const g=jogo(), v=g.barco;
  g.viagem.embarcar();assert.equal(v.ativo,false);
  const a=g.Veleiro.portos[0];
  g.transporte(a.x-29,a.y);
  assert.equal(g.contexto()[0],'Embarcar');g.interagir();
  assert.ok(v.ativo);const x=v.x;
  g.passo(1,{right:true,jump:true});
  assert.ok(v.x>x+185);assert.ok(v.folego<100);
  const velocidade=v.vx;
  g.passo(.1);assert.ok(v.vx>0&&v.vx<velocidade);
  g.passo(.55,{attack:true});assert.ok(Math.abs(v.vx)<1);
  g.carroAcao();assert.equal(g.s.carro.dentro,false);
  g.passo(4,{left:true});
  assert.equal(g.tipo(Math.floor(v.x/16),Math.floor(v.y/16)),'mar');
  g.interagir();assert.ok(!v.ativo&&!g.p.agua);
  const salvo=JSON.parse(g.escritos.get('da-roca-mares-v1'));
  assert.equal(salvo.veleiro.x,v.x);
});
test('Cada ilha do sul tem uma atividade e todas as boias e cartas são alcançáveis no mar',()=>{
  const g=jogo();
  assert.equal(g.sul.length,5);
  for(const a of g.sul){
    g.transporte(a.x,a.y+23);g.passo(.1);
    assert.notEqual(g.solo(a.u,a.v),'mar');
    assert.equal(g.contexto()[0],g.viagem.rumos[a.i]);
    assert.ok(g.s.feito['sul'+a.i]);
  }
  for(const a of [...g.Veleiro.boias,...g.Veleiro.garrafas,...g.Veleiro.portos]){
    assert.equal(g.solo(Math.floor(a.x/16),Math.floor(a.y/16)),'mar',JSON.stringify(a));
  }
});
test('Regata manual percorre as oito boias e só paga uma vez por dia',()=>{
  const g=jogo(),v=g.barco;
  const a=g.Veleiro.portos[0];
  const participar=()=>{
    g.transporte(a.x,a.y);g.viagem.embarcar();v.corrida={proxima:0,inicio:g.s.tempo};
    let passos=0;
    while(v.corrida&&passos++<40*90){
      const alvo=g.viagem.alvo(),dx=alvo.x-v.x-v.vx*.14,dy=alvo.y-v.y-v.vy*.14;
      g.passo(1/90,{left:dx< -9,right:dx>9,up:dy< -9,down:dy>9});
    }
    assert.ok(passos<40*90);
    assert.ok(Math.hypot(v.x-784,v.y-1190)<46);g.fechar();
  };
  participar();assert.ok(v.recorde>0);assert.equal(g.s.bolsa.moeda,60);
  participar();assert.equal(g.s.bolsa.moeda,60);
});
test('Correio noturno encerra ao amanhecer e dá prêmio apenas por rota completa',()=>{
  const g=jogo(),v=g.barco;
  const visitar=a=>{g.transporte(a.x,a.y);g.viagem.embarcar();g.passo(.03)};
  visitar(g.Veleiro.garrafas[0]);assert.equal(v.recados,0);
  g.s.tempo=160;visitar(g.Veleiro.garrafas[0]);assert.equal(v.recados,1);
  g.s.tempo=331;g.passo(.1);assert.equal(v.recados,0);
  g.s.tempo=520;
  for(const a of g.Veleiro.garrafas)visitar(a);
  assert.equal(g.s.bolsa.moeda,50);
  g.fechar();visitar(g.Veleiro.garrafas[0]);assert.equal(v.recados,0);
});
test('O jogador pode pescar à noite com lançamento preciso, agitação e recolhimento',()=>{
  const g=jogo();g.s.tempo=177;
  let local;
  for(let u=5;u<33&&!local;u++)for(let v=5;v<12;v++){
    g.transporte(u*16+8,v*16+8);g.passo(.03);
    if(g.contexto()?.[0]==='Pescar'){local=[u,v];break}
  }
  assert.ok(local);
  g.interagir();g.passo(.56);g.interagir();assert.ok(g.pesca().preciso);
  for(let j=0;j<3&&g.pesca()?.fase==='isca';j++){g.passo(.42);g.interagir()}
  g.passo(1/90);
  assert.equal(g.pesca().fase,'fisgada');
  for(let n=0;n<600&&g.pesca();n++){
    const f=g.pesca();g.passo(1/90,{linha:f.vara<f.peixe});
  }
  assert.equal(g.s.bolsa.peixe,1);
  assert.equal(g.s.bolsa.moeda,18);
});
test('Segredos guardam a recompensa uma única vez',()=>{
  const g=jogo();
  g.transporte(534,218);g.interagir();
  assert.ok(g.s.bivoltAte===g.s.tempo+10);
  g.s.h=1;
  const a=g.ilhotas[6];g.transporte(a.x,a.y);g.passo(.15);
  const b=g.s.bolsa.moeda;assert.equal(b,24);
  g.passo(1);assert.equal(g.s.bolsa.moeda,b);
});
