// CHROMIUM=/usr/bin/chromium node verificar-camera.cjs Mare-de-Cacau.html
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  const erros=[];
  for(const toque of [false,true]){
   const p=await b.newPage({hasTouch:toque,viewport:{width:844,height:390}});
   p.on('pageerror',e=>{erros.push(e.message);console.error(e.message)});
   p.on('console',m=>{if(m.type()==='error')erros.push(m.text().slice(-400))});
   await p.addInitScript(()=>window.requestAnimationFrame=()=>{});
   await p.route('**/offline/',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
   await p.context().setOffline(true);
   await p.goto('http://127.0.0.1:8080/offline/',{timeout:180000});
   const run=(fn,arg)=>p.evaluate(fn,arg);
   const key=k=>p.keyboard.press(k);
   const esperar=fn=>p.waitForFunction(fn,null,{polling:25,timeout:15000});
   const cdp=await p.context().newCDPSession(p);
   const dedo=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   const centro=sel=>p.locator(sel).evaluate(el=>{
    const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:1}
   });
   const trocar=async()=>{
    if(!toque)return key('v');
    await dedo('touchStart',await centro('#lupa'));
    await p.waitForTimeout(540);
    await dedo('touchEnd')
   };
   await run(()=>{
    carregar(18100,7);hud();zoom=false;dimensionar();
    window.orig={x:s.x,z:s.z};
    window.av=t=>{for(let i=0;i<Math.round(t*40);i++)atualizar(.025)}
   });
   // Um quarto de volta à esquerda da orientação inicial aponta para oeste.
   if(toque){
    await dedo('touchStart',{x:410,y:194,id:1});
    await dedo('touchMove',{x:319,y:174,id:1});
    await dedo('touchEnd')
   }else{
    await p.mouse.move(410,194);await p.mouse.down({button:'middle'});
    await p.mouse.move(319,174,{steps:4});await p.mouse.up({button:'middle'})
   }
   await esperar(()=>!vista.arraste);
   await p.waitForTimeout(290);
   assert.ok(await run(()=>abs(vista.azimute-PI/2)<.02&&!pressionado&&!ataque&&!esperaToque&&vista.elevacao<.88));
   await trocar();
   await esperar(()=>vista.olhos);
   assert.ok(await run(()=>!zoom&&cam.isPerspectiveCamera&&abs(cam.position.y-s.y-1.69)<.01));
   if(!toque){
    await esperar(()=>document.pointerLockElement===tela);
    await p.mouse.move(330,170);
    await esperar(()=>vista.azimute<1.54);
    await p.mouse.move(319,174);
    await esperar(()=>abs(vista.azimute-PI/2)<.02)
   }
   const andar=async(n,t)=>{
    if(toque){
     const a=await centro('#direcional');
     await dedo('touchStart',a);
     await dedo('touchMove',{...a,y:a.y-n*18});
     await esperar(()=>!!joy.y)
    }else await p.keyboard.down(n===1?'w':'s');
    await run(t=>av(t),t);
    if(toque)await dedo('touchEnd');else await p.keyboard.up(n===1?'w':'s');
    await run(()=>av(.24))
   };
   await andar(1,.24);
   console.log(toque?'Toque':'Mouse',await run(()=>[s.x-orig.x,s.z-orig.z,apontado()?.a.obj]));
   assert.ok(await run(()=>s.x<orig.x-.45&&abs(s.z-orig.z)<.04&&apontado()?.a.obj==='arvore'));
   if(toque){
    await dedo('touchStart',await centro('#acaoToque'));
    await esperar(()=>acaoPad?.bloco)
   }else await p.mouse.down();
   await run(()=>av(4.4));
   if(toque)await dedo('touchEnd');else await p.mouse.up();
   await run(()=>av(.6));
   assert.equal(await run(()=>cel(orig.x-2,orig.z).obj),'');
   await andar(1,.19);await run(()=>av(1.1));
   assert.equal(await run(()=>s.bolsa.tronco0),3);
   await andar(-1,.43);
   await key('e');
   await esperar(()=>$('painel').open&&!document.pointerLockElement);
   assert.ok(await run(()=>!pressionado&&!acaoPad&&!ataque));
   await key('e');
   if(!toque)await esperar(()=>document.pointerLockElement===tela);
   // Posicionar na face superior do chão, um bloco à frente dos pés.
   await run(()=>{escolher(s.slots.findIndex(a=>a?.k==='tronco0'));hud()});
   if(toque){
    await dedo('touchStart',{x:400,y:114,id:1});
    await dedo('touchMove',{x:400,y:215,id:1});await dedo('touchEnd');
   }else await p.mouse.move(319,275);
   await esperar(()=>vista.inclinacao>.98);
   assert.ok(await run(()=>apontado()?.a.x===orig.x-1&&!ataque));
   if(toque)await p.touchscreen.tap(380,182);else await p.mouse.click(319,275,{button:'right'});
   assert.deepEqual(await run(()=>[cel(orig.x-1,orig.z).construcao,s.bolsa.tronco0]),['tronco0',2]);
   await trocar();
   await esperar(()=>!vista.olhos&&!document.pointerLockElement);
   assert.ok(await run(()=>!zoom&&cam.isOrthographicCamera&&abs(vista.azimute-PI/2)<.02));
   console.log('Giro, caminhada, extração, coleta, mochila, construção e retorno à vista elevada');
   await p.close()
  }
  assert.deepEqual(erros,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
