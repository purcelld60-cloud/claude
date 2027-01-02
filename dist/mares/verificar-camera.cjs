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
   // O primeiro desenho monta as instâncias da árvore. Conferir a
   // casca real e as quatro faces depois de girar a vista.
   assert.ok(await run(()=>{
    desenhar(s.tempo);
    const {x,y,z}=s,ang=vista.azimute,inclinacao=vista.inclinacao,a=apontado().a;
    try{
     for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
      s.x=a.x+u;s.z=a.z+v;s.y=a.y;
      // Mirar abaixo dos frutos inclinados, na base de largura 0,59.
      vista.azimute=atan2(u,v);vista.inclinacao=.96;orientarVista();
      const face=faceDoGolpe(a);
      if(!face||face.normal.x*u+face.normal.z*v<.99||
         abs((face.p.x-a.x)*u+(face.p.z-a.z)*v-.307)>.005)return false
     }
     return true
    }finally{
     Object.assign(s,{x,y,z});vista.azimute=ang;vista.inclinacao=inclinacao;orientarVista()
    }
   }));
   if(toque){
    await dedo('touchStart',await centro('#acaoToque'));
    await esperar(()=>acaoPad?.bloco)
   }else await p.mouse.down();
   assert.ok(await run(()=>{
    const g=ataque;
    if(!g?.face||!g.mao)return false;
    av(.275);
    if(g.aplicado||partes.some(p=>p.lasca)||gestos.copa||gestos.folhas.length)return false;
    av(.025);
    const lascas=partes.filter(p=>p.lasca);
    if(!g.aplicado||gestos.marca?.face!==g.face||!lascas.length||
       !lascas.every(p=>p.vx>0&&dist(p,g.face.p)<.06))return false;
    const c=gestos.copa;
    if(!c||gestos.folhas.length!==2)return false;
    const repouso=()=>c.pose.every((v,i)=>v===c.m.instanceMatrix.array[c.inicio*16+i]);
    av(.075);desenhar(s.tempo);hud();
    if(repouso()||!$('objetivo').textContent.includes('Carvalho · 14%'))return false;
    av(.275);
    if(ataque?.recurso!==g.recurso||ataque.variacao===g.variacao)return false;
    av(.1);moverCopa();
    return !gestos.copa&&repouso()
   }));
   console.log('Casca, contato, estilhaços, alternância, folhas e retorno exato da copa');
   await run(()=>av(3.65));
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
   // Os botões passam pelo mesmo menu e pelo salvamento de uma partida comum.
   const botao=nome=>p.getByRole('button',{name:nome}).evaluate(el=>el.click());
   await key('Escape');
   await botao('Ambiente e conforto');
   await botao(/Campo de visão/);
   await botao(/Sensibilidade da câmera/);
   await botao(/Balanço da mão/);
   await botao(/Balanço da mão/);
   await botao('Voltar');
   await botao('Continuar');
   assert.deepEqual(await run(()=>{
    carregar(18100);
    return [s.ajustes.sensibilidade,vista.perspectiva.fov,s.ajustes.balancoMao,s.bolsa.tronco0]
   }),[1.35,82,0,2]);
   await trocar();await esperar(()=>vista.olhos);
   await key('z');
   assert.ok(await run(()=>{
    const c=vista.perspectiva;
    const a=vista.azimute;
    girarVista(-10,0);
    if(abs(vista.azimute-a-1.35*3.35*10/390)>.001)return false;
    atualizarLente(.1);
    if(!(c.fov<82&&c.fov>56))return false;
    atualizarLente(.12);
    if(abs(c.fov-82*.68)>.001)return false;
    aproximar();atualizarLente(.22);
    return c.fov===82
   }));
   if(!toque){
    for(const h of [6,11,17.5,22]){
     assert.equal(await run(h=>{
      s.tempo=h*15;atualizarTempo(.03);
      vista.inclinacao=-.4;desenhar(s.tempo);
      return render.getContext().getError()
     },h),0)
    }
   }
   console.log('Preferências persistentes, sensibilidade e zoom suave');
   // Margem conhecida do ensaio de nado. Somente a posição inicial
   // é preparada. O movimento até a água segue a direção da câmera.
   if(!toque){
    await run(()=>{
     carregar(917006,6);s.x=-103;s.z=240;s.y=altura();renovarRegiao();
     atualizarInicio();vista.azimute=-PI/2
    });
    assert.equal(await run(()=>molhado()),false);
    await trocar();await esperar(()=>document.pointerLockElement===tela);
    await p.keyboard.down('w');
    assert.ok(await run(()=>{
     for(let i=0;i<18;i++){
      av(.025);orientarVista();
      if(cam.position.y<=-.147)return false
     }
     return molhado()&&gestos.nado>.8
    }));
    await p.keyboard.up('w');
    assert.ok(await run(()=>{
     av(.5);desenhar(s.tempo);
     return molhado()&&cam.position.y>.18&&brumaMar.value.w>0&&render.getContext().getError()===0
    }));
    await trocar();
    assert.ok(await run(()=>{
     desenhar(s.tempo);return !brumaMar.value.w&&cam.isOrthographicCamera&&render.getContext().getError()===0
    }));
    const margem=await run(()=>{
     carregar(4457,10);s.x=-660.34;s.z=563;s.y=altura();renovarRegiao();atualizarInicio();
     vista.azimute=-PI/2;gestos.rumo=s.ang=PI/2;alternarVista();
     tecla.w=tecla.control=true;pedir('pular');
     let h=cam.position.y,chegou=false,variacao=0,baixo=Infinity;
     for(let i=0;i<180;i++){
      if(i===75){tecla.w=false;tecla.s=true}
      if(i===163)soltar();
      atualizar(.02);orientarVista();
      const y=cam.position.y;
      orientarVista();
      if(y!==cam.position.y||cam.position.x!==s.x||cam.position.z!==s.z)return null;
      if(gestos.submerso)chegou=true;
      if(chegou)variacao=max(variacao,abs(y-h));
      baixo=min(baixo,y);h=y
     }
     return chegou&&!molhado()&&baixo>.18&&variacao<.19&&abs(h-s.y-1.69)<.003?variacao:null
    });
    assert.ok(margem);
    console.log('Travessia em primeira pessoa, maior variação por 20 ms',margem);
    console.log('Entrada no rio, olhos acima das ondas e retorno à câmera elevada')
   }
   if(toque){
    assert.ok(await run(()=>{
     carregar(917006,10);s.distancia=18;s.x=-305;s.z=-288;s.y=altura();renovarRegiao();atualizarInicio();
     alternarVista();vista.azimute=-PI/2;vista.inclinacao=atan2(1.69,1);
     desenhar(s.tempo);hud();
     if(!$('objetivo').textContent.startsWith('Grama ·'))return false;
     pressionado=true;
     for(let i=0;i<120&&!s.pocos['-304,-288'];i++)av(.025);
     pressionado=false;av(.45);desenhar(s.tempo);hud();
     return $('objetivo').textContent.startsWith('Terra ·')&&s.solo.filter(a=>a.k==='grama').length===1
    }));
    console.log('Dica de grama, chão rebaixado, terra exposta e um único bloco')
   }else{
    await p.setViewportSize({width:480,height:270});
    await run(()=>{
     carregar(4457,10);s.distancia=18;s.x=382;s.z=198;s.y=altura();renovarRegiao();atualizarInicio();
     zoom=true;dimensionar();vista.elevacao=.58;cam.zoom=1;
     window.anteparo=iniciarLote(1)
    });
    // Anteparo de teste fora da simulação. Devolver o controle ao navegador
    // entre quadros para o WebGL publicar o resultado da consulta anterior.
    const quadro=(angulo,altura)=>run(([angulo,h])=>{
     vista.azimute=angulo;
     if(h!=null){
      preencher(anteparo,()=>{if(h)cubo(s.x,s.y+h/2,s.z+2,4,h,.18,0x874037,5)});
      revisaoTerreno++
     }
     desenhar(s.tempo);
     if(render.getContext().getError())throw Error('Falha no desenho do visor');
     return visor.oculto
    },[angulo,altura]);
    const cobrir=async()=>{
     assert.equal(await quadro(0,5),false);
     for(let i=0;i<6;i++)if(await quadro(0))return;
     assert.fail('Sem visor na oclusão total')
    };
    await cobrir();
    assert.equal(await quadro(Math.PI/2),false,'giro de 90 graus');
    assert.equal(await quadro(0,2),false);
    assert.equal(await quadro(0),false,'oclusão parcial');
    await cobrir();
    assert.equal(await quadro(0,0),false,'remoção do obstáculo');
    assert.ok(await run(()=>{
     limpar(anteparo);
     const a={x:s.x+1,y:s.y,z:s.z,obj:'pedra',material:'diamante'};
     const dica=k=>{receber(k,1);empunhar(k);return dicaDeExtracao(a)};
     return dica('machado10').includes('Sem coleta')&&dica('picareta1').includes('picareta de ferro')&&
      !dica('picareta4').includes('Sem coleta')&&!alvoDeExtracao({a,criatura:true})
    }));
    console.log('Visor total, parcial, giro, remoção e ferramenta mínima na mira')
   }
   await p.close()
  }
  assert.deepEqual(erros,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
