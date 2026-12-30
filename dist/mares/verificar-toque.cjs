// CHROMIUM=/usr/bin/chromium node verificar-toque.cjs Mare-de-Cacau.html
// CAPTURAS=1 grava o HUD e o direcional em movimento na pasta de execução.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}});
  const erros=[];
  p.on('pageerror',e=>erros.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>{});
  await p.route('**/offline/',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
  await p.context().setOffline(true);
  await p.goto('http://127.0.0.1:8080/offline/',{timeout:180000});
  const run=(f,d)=>p.evaluate(f,d);
  const foto=async nome=>{
   if(process.env.CAPTURAS)await p.screenshot({path:nome+'.png',timeout:120000})
  };
  await run(()=>{carregar(70813);hud()});
  assert.deepEqual(erros,[]);
  const tamanhos=[[320,568],[390,844],[480,320],[568,320],[640,360],[660,510],[661,740],[768,1024],[1024,768],[844,390]];
  const medidas=()=>run(()=>{
   const medir=el=>{
    const {left,top,width,height}=el.getBoundingClientRect();
    return [left,top,width,height]
   };
   return [pad,...document.querySelectorAll('nav button'),$('barra')].map(medir)
  });
  for(const [width,height] of tamanhos){
   await p.setViewportSize({width,height});
   const itens=await medidas();
   for(const [j,[x,y,w,h]] of itens.entries()){
    assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height);
    if(j===itens.length-1){
     assert.ok(await run(()=>{
      const itens=$('barra').querySelectorAll('[data-casa]'),b=$('bolsa').getBoundingClientRect();
      return itens.length===9&&itens[8].getBoundingClientRect().right<b.left&&b.width===b.height&&b.right<=$('barra').getBoundingClientRect().right&&!!$('bolsa').querySelector('svg')
     }),'mochila na décima posição em '+width);
     continue
    }
    assert.ok(w>=44&&w===h&&(!j||x>=width/2),[width,x,y,w,h].join());
    for(const [l,t,a,b] of itens.slice(j+1))assert.ok(x+w<=l||l+a<=x||y+h<=t||t+b<=y,'sobreposição em '+width)
   }
   if(process.env.CAPTURAS&&[390,844,568].includes(width)){
    await run(()=>{dimensionar();desenhar(s.tempo);hud()});
    await foto('toque'+width)
   }
  }
  console.log(tamanhos.length,'formatos, botões quadrados e barra livre');
  // Eventos de toque nativos do Chromium, incluindo dois contatos simultâneos.
  const cdp=await p.context().newCDPSession(p);
  const tocar=async(type,...touchPoints)=>{
   if(type==='touchMove')await run(()=>{
    window.movido=false;
    document.addEventListener('pointermove',()=>window.movido=true,{once:true})
   });
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   // O Chromium pode agrupar os movimentos antes de entregá-los.
   if(type==='touchMove')await p.waitForFunction(()=>window.movido,null,{polling:12,timeout:5000})
  };
  const [[l,t,w]]=await medidas();
  const ponto=(x,y,id=1)=>({x:l+w/2+x,y:t+w/2+y,id});
  const ritmo=()=>run(()=>intencao().ritmo);
  const origem=await run(()=>[s.x,s.z]);
  await tocar('touchStart',ponto(2,1));
  assert.equal(await ritmo(),0);
  await tocar('touchMove',ponto(20,0));
  assert.equal(await ritmo(),.67);
  await tocar('touchStart',ponto(20,0),ponto(-27,-24,2));
  assert.deepEqual(await run(()=>[joy.x>0,joy.y]),[true,0]);
  await tocar('touchEnd',ponto(-27,-24,2));
  assert.equal(await ritmo(),.67);
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,-1],[-1,1],[-1,-1],[1,1]]){
   await tocar('touchMove',ponto(dx*46,dy*46));
   const estado=await run(()=>{
    const r=pad.getBoundingClientRect(),m=manopla.getBoundingClientRect();
    return [Math.sign(joy.x),Math.sign(joy.y),intencao().ritmo,Math.round(100*hypot(joy.x,joy.y)),m.left>=r.left&&m.top>=r.top&&m.bottom<=r.bottom&&m.right<=r.right]
   });
   assert.deepEqual(estado,[dx,dy,1,100,true])
  }
  await run(()=>{for(let j=0;j<7;j++)atualizar(.025)});
  const fim=await run(()=>[s.x,s.z]);
  assert.ok(Math.hypot(fim[0]-origem[0],fim[1]-origem[1])>.25);
  if(process.env.CAPTURAS){await run(()=>{desenhar(s.tempo);hud()});await foto('correndo')}
  await tocar('touchEnd');assert.equal(await ritmo(),0);
  await tocar('touchStart',ponto(30,-36));await tocar('touchCancel');assert.equal(await ritmo(),0);
  await tocar('touchStart',ponto(0,-40));await run(()=>window.dispatchEvent(new Event('blur')));
  await tocar('touchMove',ponto(36,0));assert.equal(await ritmo(),0);await tocar('touchEnd');
  console.log('Centro, caminhada, corrida em oito direções, dois dedos, cancelamento e perda de foco');
  // Esperar o retorno da manopla após o arraste antes de iniciar outro gesto.
  await p.waitForFunction(()=>getComputedStyle(manopla).transform==='none'&&dedoPad===null,null,{polling:20,timeout:5000});
  for(const id of ['mapa','bolsa','pausa']){
   await p.locator('#'+id).tap({timeout:60000});
   await p.locator({mapa:'#carta',bolsa:'#mesaDireta',pausa:'#semente'}[id]).waitFor({state:'visible',timeout:30000});
   await p.locator('#painel .fechar').tap();
   await p.locator('#painel').waitFor({state:'hidden',timeout:30000});
  }
  for(const ativo of ['true','false']){
   await p.locator('#lupa').tap();
   await p.locator('#lupa[aria-pressed='+ativo+']').waitFor({state:'visible',timeout:30000})
  }
  assert.ok(await run(()=>!pressionado&&!ataque&&!$('painel').open));
  console.log('Mapa, mochila, pausa e zoom por toque');
  const editar=async()=>{
   await p.locator('#pausa').tap();
   await p.getByRole('button',{name:'Posição dos botões'}).tap()
  };
  const centro=async id=>{
   const r=await p.locator('#'+id).boundingBox();
   return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),id:1}
  };
  // O mesmo deslocamento curto deve produzir caminhada, corrida ou cautela.
  const registrar=async nome=>{
   if(!process.env.CAPTURAS)return;
   await run(()=>{dimensionar();desenhar(s.tempo);hud()});
   await foto(nome)
  };
  const curto=ponto(18,0);
  const toqueCentro=async()=>{await tocar('touchStart',ponto(0,0));await tocar('touchEnd')};
  const avancar=n=>run(n=>{for(let i=0;i<n;i++)atualizar(.025);hud()},n);
  const outroDedo=async id=>tocar('touchStart',curto,{...await centro(id),id:2});
  await toqueCentro();
  await tocar('touchStart',curto);
  assert.equal(await ritmo(),1);
  assert.ok(await run(()=>pad.classList.contains('correndo')));
  await avancar(4);
  assert.ok(await run(()=>hypot(mov.vx,mov.vz)>5));
  await registrar('corrida');
  const piso=await run(()=>s.y);
  await outroDedo('puloToque');
  assert.ok(await run(()=>mov.ar&&mov.vy>0&&!ataque));
  await avancar(5);
  assert.ok(await run(piso=>s.y>piso+.4,piso));
  await registrar('pulo');
  assert.equal(await ritmo(),1);
  await tocar('touchEnd');
  assert.equal(await ritmo(),0);
  await avancar(36);
  assert.ok(await run(()=>!mov.ar&&!corridaPad));
  await toqueCentro();await toqueCentro();
  assert.equal(await ritmo(),0);
  await tocar('touchStart',curto);
  assert.equal(await ritmo(),1);
  await outroDedo('dashToque');
  assert.ok(await run(()=>mov.acao?.tipo==='dash'&&abs(mov.acao.ang-intencao().ang)<.01));
  await avancar(3);
  await registrar('dash');
  assert.ok(await run(()=>$('dashToque').disabled&&mov.rastro.length>0));
  await tocar('touchEnd');
  await avancar(9);
  assert.ok(await run(()=>!mov.acao&&mov.dash>0));
  await avancar(64);
  assert.ok(await run(()=>!$('dashToque').disabled));
  await toqueCentro();
  await p.waitForTimeout(360);
  await tocar('touchStart',curto);
  assert.equal(await ritmo(),.67);
  await outroDedo('baixoToque');
  await tocar('touchEnd');
  await tocar('touchStart',ponto(46,0));
  assert.equal(await ritmo(),.31);
  await avancar(8);
  await registrar('cautela');
  assert.ok(await run(()=>gestos.agachar>.9&&!pad.classList.contains('correndo')&&$('baixoToque').getAttribute('aria-pressed')==='true'));
  await tocar('touchCancel');
  await p.locator('#baixoToque').tap();
  assert.ok(await run(()=>!agachado()));
  await toqueCentro();await tocar('touchStart',curto);
  assert.equal(await ritmo(),1);
  await run(()=>window.dispatchEvent(new Event('blur')));
  await tocar('touchEnd');
  assert.ok(await run(()=>!corridaPad&&!ultimoToquePad&&!intencao().ritmo));
  console.log('Dois toques e arraste, salto e dash com dois dedos, recarga, agachamento e cancelamento');
  const arrastar=async(id,ponto)=>{
   await tocar('touchStart',await centro(id));
   await tocar('touchMove',ponto);
   await tocar('touchEnd')
  };
  const centroInicial=await centro('direcional');
  const destino={x:150,y:143,id:1},normal=await centro('mapa');
  await editar();
  if(process.env.CAPTURAS){await run(()=>{dimensionar();desenhar(s.tempo);hud()});await foto('posicoes')}
  await arrastar('mapa',await centro('pausa'));
  assert.deepEqual(await centro('mapa'),normal);
  await arrastar('mapa',destino);
  assert.deepEqual(await centro('mapa'),destino);
  const destDash={x:670,y:155,id:1};
  await arrastar('dashToque',destDash);
  assert.deepEqual(await centro('dashToque'),destDash);
  await arrastar('direcional',{x:261,y:298,id:1});
  assert.deepEqual(await centro('direcional'),centroInicial);
  await p.locator('#salvarPad').tap();
  await p.locator('#painel').waitFor({state:'hidden'});
  assert.equal(await ritmo(),0);
  assert.deepEqual(await centro('mapa'),destino);
  await p.reload({timeout:180000});
  await run(()=>{carregar(70813);hud()});
  assert.deepEqual(await centro('mapa'),destino);
  assert.deepEqual(await centro('dashToque'),destDash);
  await p.locator('#mapa').tap();
  assert.ok(await run(()=>!!$('carta')));
  await p.locator('.fechar').tap();
  await p.setViewportSize({width:390,height:844});
  await p.waitForFunction(()=>$('mapa').getBoundingClientRect().left>200,null,{polling:30});
  await editar();
  const emPe={x:97,y:310,id:1};
  await arrastar('direcional',emPe);
  await p.locator('#salvarPad').tap();
  await p.locator('#painel').waitFor({state:'hidden'});
  assert.deepEqual(await centro('direcional'),emPe);
  await tocar('touchStart',{...emPe,x:emPe.x+48});
  assert.equal(await ritmo(),1);
  await tocar('touchEnd');
  await p.setViewportSize({width:844,height:390});
  await p.waitForFunction(()=>$('mapa').getBoundingClientRect().left<180,null,{polling:30});
  assert.deepEqual(await centro('mapa'),destino);
  await editar();
  await p.locator('#resetPad').tap();
  assert.deepEqual(await centro('mapa'),normal);
  await p.locator('#sairPad').tap();
  await p.locator('.fechar').tap();
  assert.deepEqual(await centro('mapa'),destino);
  await editar();
  await p.locator('#resetPad').tap();
  await p.locator('#salvarPad').tap();
  await p.locator('#painel').waitFor({state:'hidden'});
  assert.deepEqual(await centro('mapa'),normal);
  // Perfil criado antes das manobras. O mapa ocupa o futuro lugar do pulo.
  const antes=await centro('puloToque');
  await run(({x,y})=>{
   salvarPreferencia(perfilToque(),{mapa:[x/innerWidth,y/innerHeight]});aplicarPosicoes()
  },antes);
  assert.deepEqual(await centro('mapa'),antes);
  assert.ok(await run(()=>{
   const botoes=pecasMoveis().filter(a=>a.offsetWidth).map(retanguloControle);
   return botoes.every((a,i)=>botoes.slice(i+1).every(b=>!sobrepoe(a,b)))&&
    Object.keys(lerPreferencia(perfilToque())).length===1
  }));
  await run(()=>{salvarPreferencia(perfilToque(),{});aplicarPosicoes()});
  assert.deepEqual(await centro('puloToque'),antes);
  console.log('Arraste, sobreposição recusada, recarga, rotação, posição do direcional, cancelar e restaurar');
  // Sem presentes. Aproximar da primeira árvore com o direcional.
  await run(()=>{
   carregar(18100,7);hud();
   window.origemPad={x:s.x,z:s.z};
   window.avancarPad=t=>{for(let i=0;i<Math.round(t*40);i++)atualizar(.025)}
  });
  const andar=async(dx,t)=>{
   await tocar('touchStart',ponto(dx,dx));
   await p.waitForFunction(()=>joy.x!==0,null,{polling:15});
   await run(t=>avancarPad(t),t);
   await tocar('touchEnd');
   await run(()=>avancarPad(.24))
  };
  await andar(-18,.24);
  assert.ok(await run(()=>s.slots.slice(0,36).every(x=>!x)));
  const acao=await centro('acaoToque');
  await p.locator('#acaoToque').tap();
  assert.ok(await run(()=>!!ataque&&!ataque.recurso&&!acaoPad));
  await run(()=>avancarPad(1));
  await tocar('touchStart',acao);
  await tocar('touchCancel');
  await p.waitForTimeout(320);
  assert.ok(await run(()=>!ataque&&!acaoPad));
  await tocar('touchStart',acao);
  await p.waitForFunction(()=>acaoPad?.bloco,null,{polling:15,timeout:3000});
  assert.deepEqual(await run(()=>[ataque?.recurso?.obj,ataque?.mao]),['arvore',true]);
  await run(()=>{avancarPad(1.1);hud()});
  assert.ok(await run(()=>acaoPad.bloco.hp>0&&acaoPad.bloco.hp<acaoPad.bloco.total));
  if(process.env.CAPTURAS){await run(()=>{dimensionar();desenhar(s.tempo)});await foto('minerando')}
  await run(()=>avancarPad(5));
  await tocar('touchEnd');
  assert.ok(await run(()=>!acaoPad&&!ataque&&cel(origemPad.x-2,origemPad.z).obj===''&&Object.keys(s.pocos).length===0));
  await andar(-18,.19);
  await run(()=>avancarPad(1.1));
  await andar(18,.5);
  assert.equal(await run(()=>s.bolsa.tronco0),3);
  const iTronco=await run(()=>{hud();return s.slots.findIndex(o=>o?.k==='tronco0')});
  await p.locator('#barra [data-casa="'+iTronco+'"]').tap();
  const pos=await run(()=>{
   dimensionar();desenhar(s.tempo);
   const a=cel(origemPad.x+1,origemPad.z+1);
   const v=new T.Vector3(a.x,a.y,a.z).project(cam);
   return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
  });
  await p.touchscreen.tap(...pos);
  assert.deepEqual(await run(()=>[s.bolsa.tronco0,cel(origemPad.x+1,origemPad.z+1).construcao,!!ataque]),[2,'tronco0',false]);
  // Ensaio separado de combate. O bloco empunhado também pode golpear.
  await run(()=>{
   s.ang=-Math.PI/2;inimigo(s.x-1,s.z,1,false);
   window.alvoPad=bichos.at(-1)
  });
  await p.locator('#acaoToque').tap();
  assert.ok(await run(()=>ataque?.marcado===alvoPad&&ataque.item==='tronco0'&&alvoPad.hp===alvoPad.max));
  assert.ok(await run(()=>{
   avancarGolpe(ataque.duracao*.5);const hp=alvoPad.hp;
   avancarGolpe(ataque.duracao*.6);
   return hp<alvoPad.max&&alvoPad.hp===hp&&s.bolsa.tronco0===2
  }));
  console.log('Espada por toque, cancelamento, mineração contínua, coleta e construção por toque no cenário');
  // Ensaio isolado em um degrau de dois blocos e a mesma borda na volta.
  await run(()=>{
   soltar();iniciarMovimento();
   s.x=origemPad.x;s.z=origemPad.z;s.y=altura();
   const a=cel(s.x+1,s.z);
   a.y=s.y+2;a.camadas=2;a.obj='';a.agua=false;
   hud()
  });
  const frente=ponto(18,18),volta=ponto(-18,-18);
  await tocar('touchStart',frente);
  await tocar('touchStart',frente,{...await centro('puloToque'),id:2});
  assert.ok(await run(()=>!!mov.borda&&!mov.ar));
  await tocar('touchEnd');
  await avancar(26);
  assert.ok(await run(()=>!mov.borda&&s.x>origemPad.x+.5&&s.y===altura()));
  await p.locator('#baixoToque').tap();
  await tocar('touchStart',volta);
  await avancar(24);
  assert.ok(await run(()=>agachado()&&s.x>origemPad.x+.5&&s.x<origemPad.x+.65));
  await tocar('touchStart',volta,{...await centro('baixoToque'),id:2});
  await avancar(14);
  assert.ok(await run(()=>!agachado()&&s.x<origemPad.x+.5));
  await tocar('touchEnd');
  console.log('Escalada pelo salto, parada na borda e descida ao levantar');
  assert.equal(await run(()=>{carregar(18109,5);hud();return s.geracao}),5);
  for(const [width,height] of tamanhos){
   await p.setViewportSize({width,height});
   const falhas=await run(()=>[...document.querySelectorAll('#luta button')].filter(el=>{
    const r=el.getBoundingClientRect();
    return !r.width||r.width!==r.height||r.right>innerWidth||r.bottom>innerHeight
   }).map(el=>el.id));
   assert.deepEqual(falhas,[],'comandos antigos em '+width+' '+falhas);
   assert.ok(await run(()=>{
    const a=pad.getBoundingClientRect(),b=$('barra').getBoundingClientRect(),c=$('luta').getBoundingClientRect();
    return a.bottom<=b.top||a.right<=b.left&&c.left>=b.right
   }), 'barra bloqueada em '+width)
  }
  assert.deepEqual(erros,[]);
  console.log('Controles de combate quadrados nas partidas antigas')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
