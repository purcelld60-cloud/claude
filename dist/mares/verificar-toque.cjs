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
    if(j===5)continue;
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
   await p.locator({mapa:'#carta',bolsa:'#mesaDireta',pausa:'#semente'}[id]).waitFor({state:'visible',timeout:5000});
   await p.locator('#painel .fechar').tap();
   await p.locator('#painel').waitFor({state:'hidden',timeout:5000});
  }
  for(const ativo of ['true','false']){
   await p.locator('#lupa').tap();
   await p.locator('#lupa[aria-pressed='+ativo+']').waitFor({state:'visible',timeout:5000})
  }
  assert.ok(await run(()=>!pressionado&&!ataque&&!$('painel').open));
  console.log('Mapa, mochila, pausa e zoom por toque');
  await run(()=>{carregar(18100,5);hud()});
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
