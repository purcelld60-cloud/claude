// CHROMIUM=/usr/bin/chromium node verificar-pesca.cjs Mare-de-Cacau.html
// Cada prova usa um perfil vazio e o peixe natural da mesma costa.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  for(const toque of [true,false]){
   const cheia=toque;
   const p=await browser.newPage({hasTouch:toque,viewport:toque?{width:844,height:390}:{width:960,height:540}});
   const erros=[];
   p.on('pageerror',e=>erros.push(e.message));
   p.on('console',m=>{if(m.type()==='error')erros.push(m.text().slice(-400))});
   await p.addInitScript(()=>window.requestAnimationFrame=()=>{});
   await p.route('**/offline/',r=>r.fulfill({path:process.argv[2],contentType:'text/html'}));
   await p.context().setOffline(true);
   await p.goto('http://127.0.0.1:8080/offline/',{timeout:180000});
   const run=(fn,arg)=>p.evaluate(fn,arg);
   assert.ok(await run(cheia=>{
    carregar(917006,10);
    s.x=-750;s.z=480;s.y=altura();s.distancia=18;
    renovarRegiao();atualizarInicio();
    window.passoAgua=n=>{for(let j=0;j<n;j++)atualizar(.01)};
    window.contar=()=>[s.bolsa.peixe,s.solo.filter(o=>o.k==='peixe').reduce((n,o)=>n+o.n,0)];
    passoAgua(60);
    if(cheia)receber('pedra',36*64);
    hud();
    return molhado()&&gestos.nado>.99&&s.bolsa.peixe===0
   },cheia));
   await p.keyboard.press('v');
   if(!toque)await p.waitForFunction(()=>document.pointerLockElement===tela,null,{polling:25});
   assert.deepEqual(await run(()=>{
    vista.azimute=0;vista.inclinacao=.17;orientarVista();
    const atras=pescarNaVista();
    vista.azimute=PI;orientarVista();
    return [!!atras,pescarNaVista()?.id]
   }),[false,'-751,482']);
   if(toque){
    const c=await p.locator('#acaoToque').boundingBox();
    await p.touchscreen.tap(c.x+c.width/2,c.y+c.height/2)
   }else await p.mouse.click(480,270);
   assert.deepEqual(await run(()=>{
    passoAgua(38);desenhar(s.tempo);
    return [gestos.acao?.alvo?.id,gestos.pontaVara?.every(Number.isFinite),...contar()]
   }),['-751,482',true,0,0]);
   const esperado=cheia?[0,1]:[1,0];
   assert.deepEqual(await run(()=>{
    passoAgua(1);desenhar(s.tempo);
    return [pulsosAtivos.value,render.getContext().getError(),...contar()]
   }),[1,0,...esperado]);
   assert.deepEqual(await run(()=>{
    passoAgua(72);desenhar(s.tempo);
    const fim=!gestos.acao&&!gestos.pontaVara&&pulsosAtivos.value===0;
    salvar();carregar(917006);
    return [fim,s.pescados['-751,482']>s.tempo,recolherPeixe({id:'-751,482'}),...contar()]
   }),[true,true,false,...esperado]);
   assert.ok(await run(()=>{
    if(s.solo.some(o=>o.k==='peixe'))consumir('pedra',64);
    passoAgua(180);
    return contar().join()==='1,0'
   }));
   console.log(toque?'Toque · mochila cheia, queda, recarga e coleta':'Mouse · captura na mochila e recarga');
   // Duas braçadas completas, depois imobilidade e dissipação.
   await p.keyboard.press('v');
   await run(()=>{vista.azimute=PI/2;orientarVista()});
   await p.keyboard.down('w');
   assert.ok(await run(()=>{
    const a=gestos.bracada;
    for(let i=0;i<250;i++){
     passoAgua(1);orientarVista();
     if(!molhado()||cam.position.y<.18||gestos.ondas.length>3)return false
    }
    return gestos.bracada-a>4*PI&&gestos.ondas.length===3
   }));
   await p.keyboard.up('w');
   assert.ok(await run(()=>{
    passoAgua(130);desenhar(s.tempo);
    return !pulsosAtivos.value&&gestos.esteira<.01&&!render.getContext().getError()
   }));
   if(!toque){
    // Repetir no mesmo mundo após o intervalo. Sair de alcance
    // antes do contato não gasta o peixe nem grava outra captura.
    assert.deepEqual(await run(()=>{
     s.tempo+=56;
     s.x=-750;s.z=480;s.y=altura();renovarRegiao();
     vista.azimute=PI;orientarVista();
     atacar();
     const id=gestos.acao?.alvo?.id;
     s.z-=5;s.y=altura();
     passoAgua(48);
     return [id,gestos.acao?.alvo,s.pescados[id]>s.tempo,...contar()]
    }),['-751,482',null,false,1,0]);
    // O piso usado para sustentar obras salvas no rio fica acima
    // da superfície. A linha deve passar sobre o leito submerso.
    // Outra origem isola a mesma semente sem alterar o mundo da geração 10.
    await p.goto('http://127.0.0.1:8081/offline/',{timeout:180000});
    assert.ok(await run(()=>{
     carregar(917006,6);
     if(s.geracao!==6)return false;
     for(let x=-106;x<=-92;x++)for(let z=231;z<249;z++){
      if(![0,1,2].every(i=>cel(x,z+i).bioma===22))continue;
      s.x=x;s.z=z;s.y=altura();
      return passagemDaMao({x,z:z+2},-.24)
     }
     return false
    }));
    console.log('Lançamento interrompido e passagem da linha no rio');
    // Sem reaproveitar o mundo legado aberto para a prova da linha.
    await p.goto('http://127.0.0.1:8082/offline/',{timeout:180000});
    console.log(await run(()=>{
     const regioes=[[4457,-654,564],[917006,-654,564],[917001,-417,435],[1978,-575,521],[2929,-654,564],
      [5050,-575,521],[33173,-654,564],[99017,-654,564],[48484,-654,564],[120819,-654,564]];
     const visitar=(x,z)=>{s.x=x;s.z=z;renovarRegiao()};
     const ficha=()=>JSON.stringify(peixes.map(p=>[p.id,p.banco,p.cor,p.tamanho,p.x,p.z]));
     for(const [semente,x,z] of regioes){
      carregar(semente,10);visitar(x,z);
      const registro=ficha(),bancos=[...cardumes.keys()];
      if(!bancos.length||new Set(peixes.map(p=>p.id)).size!==peixes.length)throw Error('Peixes em '+semente);
      for(const lado of [-1,1]){
       visitar(x+120*lado,z+40);
       if(bancos.some(k=>cardumes.has(k)))throw Error('Banco distante mantido em '+semente);
       visitar(x,z);
       if(ficha()!==registro)throw Error('Formação mudou com a direção em '+semente)
      }
     }
     return 'Descarregamento e retorno pelos dois lados em '+regioes.length+' sementes'
    }))
   }
   assert.deepEqual(erros,[]);
   console.log('Nado, limite das ondulações e recuperação');
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
