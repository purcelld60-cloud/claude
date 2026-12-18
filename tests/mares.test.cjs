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
      globalThis.teste={p,s,transporte,tipo,contexto,selecionar,construir,salvar,fechar,interagir,iniciar,
        ilhotas:Ilhas.ilhotas,solo:Ilhas.solo,receitas:formulas,carroAcao,rota,
        passo(segundos,comandos={}){teclas=comandos;for(let i=0;i<segundos*90&&!dialogo.open;i++)atualizar(1/90);teclas={}}};
    })();`);
    vm.runInContext(js,sandbox,{filename:arq});
  }
  return { ...sandbox.teste,escritos };
}

test('Maré de Cacau tem rota e recursos no cache offline',()=>{
  const sw=ler('sw.js');
  for(const f of ['index.html','mares.css','capa.png','arenas.png','reino.png','natureza.png','heroi.png','turma.png','aliados.png','campo.png','terreno.png',...scripts]){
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
