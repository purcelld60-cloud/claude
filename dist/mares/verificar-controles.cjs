// CHROMIUM=/usr/bin/chromium node verificar-controles.cjs Mare-de-Cacau.html
// CAPTURAS=1 grava as vistas da mochila e estações na pasta de execução.
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
 const p=await browser.newPage({viewport:{width:700,height:440}});
 const erros=[];
 p.on('pageerror',e=>erros.push(e.message));
 await p.addInitScript(()=>window.requestAnimationFrame=()=>{});
 await p.route('**/offline/',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
 await p.context().setOffline(true);
 await p.goto('http://127.0.0.1:8080/offline/',{timeout:180000});
 const run=(fn,arg)=>p.evaluate(fn,arg);
 const foto=n=>p.screenshot({path:n+'.png',timeout:120000});
const assert=require('node:assert/strict');
const key=k=>p.keyboard.press(k);
const passo=async (t,ks='')=>{
 for(const k of ks)await p.keyboard.down(k);
 await run(t=>av(t),t);
 for(const k of ks)await p.keyboard.up(k);
 if(ks)await run(()=>av(.24))
};

const mira=async(x,z,h=.52)=>{
 const [u,v]=await run(([i,j,h])=>{
  const a=cel(X+i,Z+j);
  cam.position.set(s.x+20,s.y+25.6,s.z+20);cam.lookAt(s.x,s.y+.6,s.z);cam.updateMatrixWorld();
  const p=new T.Vector3(a.x,a.y+h,a.z).project(cam);
  return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
 },[x,z,h]);
 await p.mouse.move(u,v);
 const alvo=await run(()=>{const m=apontado();return m&&[m.a.x-X,m.a.z-Z,m.a.obj,m.dx,m.dz]});
 console.log('mira',alvo);assert.deepEqual(alvo?.slice(0,2),[x,z])
}
const bater=async(x,z,t)=>{await mira(x,z,.72);await p.mouse.down();await passo(t);await p.mouse.up();await passo(1.4)}
const direito=async(x,z,h)=>{await mira(x,z,h);await p.mouse.down({button:'right'});await p.mouse.up({button:'right'})}
const slot=i=>'[data-l=i][data-posicao="'+i+'"]',grade=i=>'[data-pos="'+i+'"]';
const clicar=async(sel,shift=false,button='left')=>{
 const l=p.locator('#mesaDireta '+sel).first();await l.evaluate(el=>el.scrollIntoView({block:'nearest'}),null,{timeout:30000});
 const {x,y,width,height}=await l.boundingBox();
 if(shift)await p.keyboard.down('Shift');
 await p.mouse.click(x+width*.5,y+height*.5,{button});
 if(shift)await p.keyboard.up('Shift')
}
const achar=async k=>run(k=>s.slots.findIndex(o=>o?.k===k),k);
const fazer=async(k,lote=false)=>{
 await clicar('[data-produto="'+k+'"]',lote);
 const saida=await run(()=>$('resultado').title);console.log(k,saida);
 if(!saida)throw Error(await run(()=>JSON.stringify([s.bandeja,s.slots.filter(Boolean)])));
 await clicar('#resultado',true);
 assert.ok(await achar(k)>=0,k);
 assert.ok(await run(()=>$('painel').open))
}
const arrastar=async(de,para)=>{
 const pos=async sel=>{const q=await p.locator('#mesaDireta '+sel).boundingBox();return [q.x+q.width/2,q.y+q.height/2]};
 await p.mouse.move(...await pos(de));await p.mouse.down();await p.mouse.move(...await pos(para),{steps:4});await p.mouse.up()
}

// Regressão do percurso do gerador 7. O relógio avança em passos fixos e a projeção traduz a mira para a tela.
// Nenhum material é concedido e o personagem só muda de lugar com as teclas.
await run(()=>{carregar(18100,7);hud();window.X=s.x;window.Z=s.z;window.av=t=>{for(let i=0;i<Math.round(t*40);i++)atualizar(.025)};})
assert.ok(await run(()=>s.geracao===7&&!s.slots.slice(0,36).some(Boolean)&&dist(s,centro(0))>58))
await passo(.24,'wa')
await bater(-2,0,4.6)
await passo(.19,'wa');await passo(1.1)
await passo(.75,'ds');await passo(.24,'as')
await bater(1,2,4.6)
await passo(.2,'as');await passo(1.1)
assert.equal(await run(()=>s.bolsa.tronco0),6)
await key('e')
await arrastar(slot(await achar('tronco0')),grade(0))
assert.equal(await run(()=>s.bandeja.grade[0].n),6)
if(process.env.CAPTURAS)await foto('receita')
await clicar('#resultado',true)
assert.equal(await run(()=>s.bolsa.tabua0),24)
await fazer('graveto');await fazer('graveto')
await fazer('bancada')
await key('e')
await key(String(1+await achar('bancada')))
await direito(0,1,0)
await passo(.52)
await direito(0,1,.62)
assert.ok(await run(()=>document.querySelectorAll('[data-pos]').length===9))
if(process.env.CAPTURAS)await foto('mesa')
await fazer('picareta1')
await fazer('machado1')
await fazer('espada1')
await key('e')
await key(String(1+await achar('picareta1')))
await passo(.52,'as');await passo(.55,'wa')
await bater(-2,4,1.45)
await passo(.24,'wa');await passo(.85)
await key('e')
await fazer('pedra',true)
await key('e')
await passo(.53,'ds');await passo(.55,'wd')
await direito(0,1,.62)
await fazer('espada2')
await key('e')
console.log('Chegada, dois troncos derrubados, grade manual, bancada, três ferramentas, mineração e espada de pedra')
// Percorrer em passos curtos. A leitura das células só serve para encontrar um caminho.
// Os únicos comandos enviados ao jogo são teclas, movimento do mouse e cliques.
const irAte=async(x,z,raio=.24)=>{
 const r=await run(([x,z,raio])=>{
  x+=X;z+=Z;
  const alvo={x,z},entrada=(tipo,key)=>window.dispatchEvent(new KeyboardEvent(tipo,{key}));
  for(let n=0;n<90;n++){
   if(dist(s,alvo)<=raio)return [s.x-X,s.z-Z];
   const q=[{x:round(s.x),z:round(s.z)}],vistos=new Set();
   let destino;
   for(const a of q){
    if(dist(a,alvo)<=raio){destino=a;break}
    if(q.length>1500)break;
    for(const [dx,dz] of viz4){
     const i=a.x+dx,j=a.z+dz,k=i+','+j,b=cel(i,j);
     if(vistos.has(k)||b.agua||b.grota||ocupado(i,j)||abs(cel(a.x,a.z).y-b.y)>.29)continue;
     vistos.add(k);q.push({x:i,z:j,origem:a})
    }
   }
   if(!destino)throw Error('caminho '+[x-X,z-Z,s.x-X,s.z-Z]);
   while(destino.origem?.origem)destino=destino.origem;
   const dx=destino.x-s.x,dz=destino.z-s.z;
   const teclas=abs(dx)>abs(dz)?dx>0?'ds':'wa':dz>0?'as':'wd';
   for(const k of teclas)entrada('keydown',k);
   av(max(.025,(max(abs(dx),abs(dz))-.04)/3.89));
   for(const k of teclas)entrada('keyup',k);
   av(.22)
  }
  throw Error('parou em '+[s.x-X,s.z-Z])
 },[x,z,raio]);assert.ok(Math.hypot(r[0]-x,r[1]-z)<=raio)
}
await key(String(1+await achar('tabua0')))
for(const [x,z] of [[-1,2],[-1,2],[2,2],[2,2]]){
 await direito(x,z,0);await passo(.51)
}
assert.equal(await run(()=>s.stats.obras),5)
await key(String(1+await achar('picareta1')))
for(const [x,z] of [[4,-3],[3,-7],[4,-11],[9,-8]]){
 await irAte(x,z,1.08);await bater(x,z,1.45)
 await irAte(x,z);await passo(1.4)
}
await irAte(0,0)
await direito(0,1,.62)
await fazer('pedra',true)
await fazer('fornalha')
await key('e')

const naBarra=async(k,i)=>{
 const j=await achar(k);assert.ok(j>=0);
 if(j>8){await key('e');await arrastar(slot(j),slot(i));await key('e')}
 await key(String(1+(j>8?i:j)))
}
await naBarra('fornalha',0)
await direito(1,0,0)
await passo(.65)
await direito(1,0,.58)
assert.ok(await run(()=>!!mesaAtiva?.f))
const entradaForno=i=>'[data-l=c][data-posicao="'+i+'"]'
await arrastar(slot(await achar('tabua0')),entradaForno(1))
await key('e')
await naBarra('espada2',1)
await irAte(-15,-14,1.05)
console.log('fauna próxima',await run(()=>fauna.filter(b=>dist(s,b)<8).map(b=>b.tipo)))
const frango=await run(()=>fauna.some(b=>dist(s,b)<8&&b.tipo==='galinha'))
if(frango){
 for(let i=0;i<12&&await achar('frango')<0;i++){
  const ave=await run(()=>{const a=maisPerto(fauna.filter(b=>b.tipo==='galinha'),16);return a&&[a.x-X,a.z-Z]})
  if(!ave)break;
  await irAte(...ave,1.28)
  const alvo=await run(()=>{
   const a=maisPerto(fauna.filter(b=>b.tipo==='galinha'),3);
   if(!a)return null;
   cam.position.set(s.x+20,s.y+25.6,s.z+20);cam.lookAt(s.x,s.y+.6,s.z);cam.updateMatrixWorld()
   const p=new T.Vector3(a.x,cel(a.x,a.z).y+.54,a.z).project(cam)
   return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
  })
  if(alvo){
   await p.mouse.click(...alvo)
   await passo(1.75)
  }
 }
}
if(await achar('frango')>=0){
 await irAte(0,0)
 await direito(1,0,.56)
 await arrastar(slot(await achar('frango')),entradaForno(0))
 await run(()=>{for(let i=0;i<43;i++)passoDaMesa(.1,100*i)})
 await clicar(entradaForno(2),true)
 assert.ok(await run(()=>s.bolsa.assado>0))
 await key('e')
 console.log('frango assado com recursos próprios')
}else assert.fail('sem frango no percurso')

// Procurar o primeiro recanto acessível sem escalar. O teste lê o terreno,
// sem revelar o mapa ou deslocar o personagem diretamente.
const trilha=await run(()=>{
 const fila=[{x:round(s.x),z:round(s.z)}],vistos=new Set();
 for(const p of fila){
  const a=cel(p.x,p.z);
  if(fila.length>6000)break;
  for(const [dx,dz] of viz4){
   const x=a.x+dx,z=a.z+dz,b=cel(x,z),id=chave(x,z);
   if(b.obj==='recanto'){
    const passos=[];
    for(let q=p;q.anterior;q=q.anterior)passos.unshift([q.x-X,q.z-Z]);
    return {nome:b.local.nome,x:x-X,z:z-Z,passos}
   }
   if(vistos.has(id)||b.agua||b.grota||ocupado(x,z)||abs(a.y-b.y)>.29)continue;
   vistos.add(id);fila.push({x,z,anterior:p})
  }
 }
 return null
})
assert.ok(trilha,'faltou rota a pé')
for(const [x,z] of trilha.passos)await irAte(x,z)
assert.ok(await run(nome=>Object.values(s.vistos).some(v=>v.nome===nome),trilha.nome))
console.log('recanto',trilha.nome,trilha.x,trilha.z,trilha.passos.length)

// Nova partida sem itens no gerador atual. A primeira árvore depende do entorno.
const arvore=await run(()=>{
 carregar(731060);hud();window.X=s.x;window.Z=s.z;
 if(s.geracao!==8||s.slots.slice(0,36).some(Boolean))throw Error('geração atual');
 const candidatas=[];
 for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){
  const a=cel(X+x,Z+z);
  if(a.obj==='arvore'&&abs(s.y-a.y)<.6)candidatas.push([x,z,dist(s,a)])
 }
 return candidatas.sort((a,b)=>a[2]-b[2])[0]
})
assert.ok(arvore)
const [ax,az]=arvore;
await irAte(ax,az,1.36)
await bater(ax,az,5.2)
await irAte(ax,az)
await passo(1.25)
const madeira=await run(()=>s.slots.findIndex(o=>o?.k.startsWith('tronco')))
assert.ok(madeira>=0)
await key('e')
await arrastar(slot(madeira),grade(0))
await clicar('#resultado',true)
await key('e')
assert.ok(await run(()=>s.slots.some(o=>o?.k.startsWith('tabua')&&o.n>=4)))
console.log('novo mundo 731060, árvore da região e fabricação manual',ax,az)

// Os próximos casos usam estados montados, fora do ciclo de sobrevivência.
await run(()=>{carregar(731057);receber('terra',70);receber('picareta1',1);s.slots[2].hp=7;receber('colete',1);hud()})
await key('e')
await clicar(slot(1),false,'right')
assert.equal(await run(()=>s.bandeja.mao.n),3)
await clicar(grade(0),false,'right')
await clicar(grade(1),false,'right')
await clicar(slot(1))
assert.deepEqual(await run(()=>[s.slots[0].n,s.slots[1].n,s.bandeja.grade[0].n,s.bandeja.grade[1].n]),[64,4,1,1])
await clicar(slot(0),true)
assert.equal(await run(()=>s.slots[9].n),64)
await arrastar(slot(3),slot(36))
assert.equal(await run(()=>s.slots[36]?.k),'colete')
for(const lado of [-1,1]){
 const rect=await p.locator('#modelo').boundingBox()
 await p.mouse.move(rect.x+rect.width/2+lado*150,rect.y+45+lado*40)
 console.log('olhar',await run(()=>{for(let t=0;t<6;t++)passoDaMesa(.07,mesaAtiva.ultimo+70);return [mesaAtiva.x,mesaAtiva.y]}))
 assert.ok(await run(l=>mesaAtiva.x*l>.45,lado))
 if(process.env.CAPTURAS)await foto('olhar'+lado)
}
await clicar(slot(2))
assert.equal(await run(()=>ataque),null)
await run(()=>{salvar();fechar();carregar(731057)})
assert.deepEqual(await run(()=>[s.bolsa.terra,s.slots.find(o=>o?.k==='picareta1').hp]),[70,7])
await key(String(1+await achar('picareta1')))
await key('q')
assert.equal(await run(()=>s.solo.find(o=>o.k==='picareta1')?.hp),7)
await run(()=>{
 carregar(731058);const c=centro(0);
 s.x=c.x+4;s.z=c.z-1;s.y=altura();receber('bovina',2);receber('tabua0',1);
 agir(cel(c.x+4,c.z-2))
})
const fornoSlot=i=>'[data-l=c][data-posicao="'+i+'"]'
await arrastar(slot(0),fornoSlot(0))
await arrastar(slot(1),fornoSlot(1))
await run(()=>{for(let i=0;i<20;i++)passoDaMesa(.1,i*100)})
assert.ok(await run(()=>mesaAtiva.f.carga===3&&mesaAtiva.f.progresso>=1.9))
if(process.env.CAPTURAS)await foto('forno')
await key('e')
await run(()=>{carregar(731058);const c=centro(0);agir(cel(c.x+4,c.z-2));for(let i=0;i<62;i++)passoDaMesa(.1,i*100)})
assert.deepEqual(await run(()=>mesaAtiva.f.slots),[null,null,{k:'assado',n:2}])
await clicar(fornoSlot(2),true)
assert.ok(await run(()=>s.bolsa.assado===2&&$('painel').open))
await key('e')
console.log('64 + 6, divisão, transferência, armadura, descarte, forno e persistência')
console.log(await run(()=>{
 const starts=new Set(),vilas=new Set(),biomas=new Set();
 let menor=Infinity,maior=0;
 for(let seed=912300;seed<912310;seed++){
  carregar(seed);
  if(s.geracao!==8||ocupado(s.x,s.z)||cel(s.x,s.z).agua||s.slots.slice(0,36).some(Boolean)||s.portos.length)throw Error('início '+seed);
  if(JSON.stringify(distribuirVilas())!==JSON.stringify(s.cidades)||dist(pontoDeChegada(),s)>.01)throw Error('repetição '+seed);
  starts.add([s.x,s.z].join());vilas.add([centro(0).x,centro(0).z].join());biomas.add(cel(s.x,s.z).bioma);
  for(const c of s.cidades){
   const d=dist(s,c);menor=min(menor,d);maior=max(maior,d);
   if(d<58||!['arco','farol'].includes(cel(c.x+11,c.z).obj))throw Error('vila '+seed)
  }
 }
 if(starts.size!==10||vilas.size!==10)throw Error('distribuição');
 return {inicios:starts.size,portos:vilas.size,biomas:[...biomas],menor,maior}
}))

// Ensaio isolado na boca da galeria. Mesmo terreno do percurso, sem as obras.
await run(()=>{
 carregar(18100);soltar();const c=centro(0);
 s.x=c.x-10;s.z=c.z;s.y=altura();renovarRegiao()
})
await passo(2.4,'wa')
const fundo=await run(()=>[s.dentro,s.y,mov.sala.length])
assert.ok(fundo[0]&&fundo[2]>20&&await run(()=>centro(0).y-s.y>4.7),'entrar sob o teto da galeria')
await passo(.43,'ds')
assert.equal(await run(()=>s.y),fundo[1],'não deve subir a pé')
for(let i=0;i<7;i++){
 await p.keyboard.down('d');await p.keyboard.down('s');await key('Space')
 await passo(.64);await p.keyboard.up('d');await p.keyboard.up('s');await passo(.15)
 if(!i)assert.ok(await run(()=>s.y)>fundo[1],'o salto deve vencer o degrau')
}
assert.ok(await run(()=>!s.dentro&&s.y>=centro(0).y-1.2))
console.log('descida, bloqueio ao subir andando, saltos e saída da galeria')
// Reparar peças gastas sem botão, sem perder a pilha e sem conceder níveis.
await run(()=>{carregar(731059);receber('picareta',1);s.slots[0].hp=0;receber('pedra',2);hud()})
await key('e')
await arrastar(slot(0),grade(1))
await arrastar(slot(1),grade(2))
assert.ok(await run(()=>$('resultado').title&&s.bandeja.grade[1].hp===0&&s.bandeja.grade[2].n===2))
await clicar('#resultado')
assert.ok(await run(()=>s.bandeja.mao.hp===resistencia.picareta&&s.bandeja.grade[2].n===1&&!s.picareta))
await key('e')
assert.ok(await run(()=>s.bolsa.pedra===1&&s.slots.filter(o=>o?.k==='picareta').length===1))
await key('Control');await key('Control')
assert.equal(await run(()=>mov.acao?.tipo),'dash')
await passo(.65)
await key('Shift');await key('Shift')
assert.equal(await run(()=>mov.acao?.tipo),'rolar')
console.log('reparo sem melhoria indevida e dois toques para dash e rolamento')
// Em dez mundos, atravessar o primeiro vão de cada vila com a física
// normal. A posição é preparada na boca, fora do percurso de sobrevivência.
console.log(await run(()=>{
 let bocas=0,pontosComAgua=0,maior=0;
 const tipos=new Set();
 for(let seed=912300;seed<912310;seed++){
  carregar(seed);
  for(const c of s.cidades){
   s.dentro=false;soltar();s.x=c.x-10;s.z=c.z;s.y=altura();
   iniciarMovimento();renovarRegiao();atualizarInicio();
   tecla.w=tecla.a=true;av(2.4);soltar();
   if(!s.dentro||s.x>c.x-18||cel(s.x,s.z).aberta)throw Error('vão obstruído '+[seed,c.x,c.z,c.y,s.x,s.y,s.dentro]);
   bocas++
  }
  // Gerar uma faixa em duas ordens e comparar colunas vizinhas na divisa de setores.
  const amostra=[];
  for(let x=-129;x<128;x+=8)for(let z=-129;z<128;z+=8)for(const dx of [0,1]){
   const a=terreno(x+dx,z);
   amostra.push([x+dx,z,a.y,a.bioma,a.obj,a.grota?.y]);
   maior=max(maior,a.y);tipos.add(a.bioma);
   if(a.bioma===22)pontosComAgua++
  }
  cache.clear();distritos.clear();
  for(const [x,z,y,b,obj,piso] of amostra.reverse()){
   const a=terreno(x,z);
   if(a.y!==y||a.bioma!==b||a.obj!==obj||a.grota?.y!==piso)throw Error('ordem de geração '+[seed,x,z])
  }
 }
 if(!pontosComAgua||maior<30||tipos.size<15)throw Error('diversidade do relevo');
 return {bocas,biomas:tipos.size,maior,riosOuLagos:pontosComAgua}
}))
// Partida nova na várzea. Entrar no rio, salvar durante o nado e sair do outro lado.
await run(()=>{carregar(912310);hud()})
await passo(2.55,'wd')
assert.ok(await run(()=>{
 if(!molhado()||gestos.nado<.9||gestos.capa.length!==7)return false;
 const estado=()=>JSON.stringify([s.geracao,s.x,s.z,s.nevoa,s.cidades]);
 const antes=estado();salvar();carregar(912310);
 return molhado()&&estado()===antes
}))
await passo(1.7,'wd')
const margem=await run(()=>[s.x,s.z,molhado(),gestos.nado,cel(s.x,s.z).bioma])
console.log('travessia da várzea após recarregar',margem)
assert.ok(!margem[2]&&margem[1]<-325.5&&margem[3]<.3)
assert.deepEqual(erros,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
