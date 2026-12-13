/* Qualidade ALTA: pós-processamento em WebGL sobre o quadro já desenhado.
   Mantém o pixel art nítido: a imagem é lida pixel a pixel (sem filtro) e os efeitos que
   deslocam a imagem (calor, reflexo) andam sempre em passos inteiros de pixel.
   Efeitos:
   - relevo de luz: normais estimadas a partir do brilho de cada pixel (um "normal map"
     calculado na hora), iluminadas pela direção do sol ou da lua da hora do dia;
   - brilho (bloom) nas luzes, raios de sol volumétricos e faixas de luz animadas;
   - névoa na linha do horizonte, reflexo e ondulação na água, distorção de calor;
   - profundidade de campo leve só no céu distante; correção de cor e vinheta.
   Só aparência: entrada, HUD, física e saves não mudam. Sem WebGL, o quadro fica como está. */
(() => {
  'use strict';
  let gl = null, glCanvas = null, prog = null, tex = null, loc = {}, broken = false;
  const VERT = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D img;
uniform vec2 res;
uniform vec2 sun;
uniform float rays;
uniform float golden;
uniform float rim;
uniform float warm;
uniform float t;
uniform vec2 ldir;
uniform float relief;
uniform vec3 fogCol;
uniform float fogY;
uniform float fogAmt;
uniform vec3 water;
uniform float heat;
uniform float night;
uniform float wet;
uniform float dof;
uniform float bloom;
uniform float split;
uniform vec3 shTint;
uniform vec3 hiTint;
uniform float grain;
uniform float ca;
uniform float lamps;
uniform vec3 grade;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 at(vec2 p){return texture2D(img,(floor(p)+.5)/res).rgb;}
vec3 tap(vec2 o){return texture2D(img,uv+o/res).rgb;}
void main(){
  vec2 pix=floor(uv*res);
  // calor: as linhas ondulam em passos inteiros de pixel
  if(heat>0.&&uv.y>.12&&uv.y<.82){float w=sin(pix.y*.35+t*7.)*sin(pix.y*.09-t*2.3);pix.x+=floor(w*heat+.5);}
  vec3 base=at(pix);
  // (C3) aberração cromática nas bordas, em passos de pixel
  if(ca>0.){vec2 v0=uv-.5;float e=floor(dot(v0,v0)*ca*8.+.5);if(e>0.){base.r=at(pix+vec2(e,0.)).r;base.b=at(pix-vec2(e,0.)).b;}}
  // reflexo na água: espelha o que está acima da linha d'água, com ondas
  if(water.x>0.){float y0=water.y*res.y,y1=water.z*res.y;if(pix.y>y0&&pix.y<y1){float d=pix.y-y0;float wv=floor(sin(pix.y*.6+t*2.6)*1.5+sin(pix.x*.05+t)*.8+.5);vec3 r=at(vec2(pix.x+wv,y0-d*1.15-2.));float k=.34*(1.-d/(y1-y0));base=mix(base,r*vec3(.78,.9,1.02),k);}}
  // relevo de luz: normal estimada pelo brilho dos pixels vizinhos (2 px = 1 pixel de arte)
  if(relief>0.){float l0=lum(at(pix+vec2(-2.,0.))),l1=lum(at(pix+vec2(2.,0.))),l2=lum(at(pix+vec2(0.,-2.))),l3=lum(at(pix+vec2(0.,2.)));
    vec3 n=normalize(vec3((l0-l1)*2.2,(l2-l3)*2.2,1.));vec3 L=normalize(vec3(ldir.x,ldir.y,.9));float sh=dot(n,L)-L.z;
    base*=1.+relief*clamp(sh,-.6,.6);}
  // brilho: vizinhos claros espalham luz
  vec3 glow=vec3(0.);
  for(int i=0;i<8;i++){float a=float(i)*.7854+.39;vec2 d=vec2(cos(a),sin(a));vec3 n1=tap(d*4.),n2=tap(d*11.);glow+=max(n1-.88,0.)*1.6+max(n2-.86,0.)*1.2;}
  glow/=8.;
  // raios volumétricos em direção ao sol (ou à lua)
  vec3 shaft=vec3(0.);
  if(rays>0.){vec2 dir=(sun-uv)/16.;vec2 s=uv;float decay=1.;float th=mix(.9,.8,golden);for(int i=0;i<16;i++){s+=dir;vec3 c=texture2D(img,s).rgb;float near=smoothstep(.55,.06,length((s-sun)*vec2(res.x/res.y,1.)));float b=max(lum(c)-th,0.)*step(s.y,.6)*near;shaft+=c*b*decay;decay*=mix(.905,.938,golden);}shaft=min(shaft*rays*(.5+golden*.9)*1.25,vec3(.32+golden*.2))*mix(vec3(1.),vec3(1.15,.82,.6),golden);}
  vec3 col=base+glow*(.38+night*.4+bloom)+shaft;
  // (C3) halo quente das luzes à noite: pontos claros espalham luz em cruz pixelada
  if(lamps>0.){vec3 lg=vec3(0.);for(int i=1;i<5;i++){float r=float(i)*5.;lg+=max(tap(vec2(r,0.))-.8,0.)+max(tap(vec2(-r,0.))-.8,0.)+max(tap(vec2(0.,r))-.8,0.)+max(tap(vec2(0.,-r))-.8,0.);}col+=lg*vec3(1.,.78,.45)*lamps*.35;}
  // luz de contorno: a borda virada para o sol (onde o vizinho é céu claro) ganha um fio de luz quente
  if(rim>0.){vec2 sd=(sun-uv)*res;sd=sd/max(length(sd),1.);vec3 n1=at(pix+floor(sd*2.+.5)),n2=at(pix+floor(sd*7.+.5));
    float lb=lum(base),e=min(lum(n1),lum(n2))-lb;float edge=smoothstep(.09,.3,e)*smoothstep(.85,.45,lb)*smoothstep(.36,.58,min(lum(n1),lum(n2)));
    col+=mix(vec3(1.,.92,.72),vec3(1.,.66,.38),golden)*edge*rim*(.34+.3*lum(n2));}
  if(rays>0.){vec2 q=(uv-sun)*vec2(res.x/res.y,1.);float ang=atan(q.y,q.x),dist=length(q);
    float bands=.55+.45*sin(ang*26.+t*.35)*sin(ang*11.-t*.22+1.3);float cone=smoothstep(1.25,.05,dist)*smoothstep(-.2,.6,q.y+.15);
    col+=mix(vec3(1.,.9,.68),vec3(.7,.8,1.),night)*bands*cone*.1*rays;
    vec2 cell=floor(uv*res/6.);float h=hash(cell+floor(t*.5));col+=vec3(1.,.95,.8)*step(.996,h)*sin(fract(t*.5)*3.1416)*(.6+.4*sin(t*3.+h*40.))*cone*.45*rays;
    float d=distance(uv*vec2(res.x/res.y,1.),sun*vec2(res.x/res.y,1.));col+=mix(vec3(1.,.82,.55),vec3(.6,.7,1.),night)*exp(-d*5.)*.16*rays;}
  // hora dourada: luz quente e rosada, sombras arroxeadas e um véu dourado perto do sol (estilo shader de Minecraft)
  if(golden>0.){float l0=lum(col);col=mix(col,col*vec3(1.16,.9,.72),golden*.55*smoothstep(.15,.9,l0));col=mix(col,col*vec3(.92,.82,1.08),golden*.4*smoothstep(.5,.05,l0));
    float d2=distance(uv*vec2(res.x/res.y,1.),sun*vec2(res.x/res.y,1.));col+=vec3(1.,.55,.3)*exp(-d2*2.2)*.22*golden;col+=vec3(.9,.35,.3)*smoothstep(.75,.2,uv.y)*smoothstep(.1,.5,uv.y)*.05*golden;}
  // névoa na faixa do horizonte
  if(fogAmt>0.){float f=smoothstep(fogY-.16,fogY,uv.y)*smoothstep(fogY+.12,fogY,uv.y);col=mix(col,fogCol,f*fogAmt);}
  // profundidade de campo leve: só o céu bem distante (topo) amacia um pouco
  if(dof>0.&&uv.y<.2){vec3 b=(at(pix+vec2(-2.,0.))+at(pix+vec2(2.,0.))+at(pix+vec2(0.,-2.))+at(pix+vec2(0.,2.)))*.25;col=mix(col,b+glow*.45,dof*smoothstep(.2,.02,uv.y));}
  // chuva: tudo mais frio e com mais contraste
  if(wet>0.){col=mix(col,col*vec3(.86,.93,1.04),wet);col=(col-.5)*(1.+wet*.08)+.5;}
  // correção de cor: luzes quentes, sombras frias (mais azuladas à noite)
  float l=lum(col);
  col=mix(col,col*vec3(1.08,1.,.9),warm*smoothstep(.35,1.,l));
  col=mix(col,col*vec3(.86,.95,1.1),smoothstep(.45,0.,l)*(.6+night*.3));
  col=mix(vec3(lum(col)),col,1.1);
  col=(col-.5)*1.07+.5;
  col=col/(1.+max(col-1.,0.)*.6);
  // (C3) split-toning: sombras frias, luzes quentes (estilo desenho animado)
  if(split>0.){float l2=lum(col);col=mix(col,col*shTint,split*smoothstep(.55,0.,l2));col=mix(col,col*hiTint,split*smoothstep(.4,1.,l2));}
  // (C3) grão de filme em blocos de 2px
  if(grain>0.){float gr=hash(floor(uv*res/2.)+floor(t*24.)*7.)-.5;col+=gr*grain;}
  vec2 v=uv-.5;col*=1.-dot(v,v)*(.55+night*.25);
  // (motor das campanhas novas) a cor do lugar: saturação, contraste e brilho, que antes era um filtro CSS na tela toda (caro no iPhone)
  if(grade.x>0.){col=clamp(col,0.,1.);col=mix(vec3(lum(col)),col,grade.x);col=(col-.5)*grade.y+.5;col*=grade.z;}
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
  const NAMES = ['img', 'res', 'sun', 'rays', 'golden', 'rim', 'warm', 't', 'ldir', 'relief', 'fogCol', 'fogY', 'fogAmt', 'water', 'heat', 'night', 'wet', 'dof', 'bloom', 'split', 'shTint', 'hiTint', 'grain', 'ca', 'lamps', 'grade'];
  function init(w, h) {
    try {
      glCanvas = document.createElement('canvas'); glCanvas.width = w; glCanvas.height = h; glCanvas.className = 'shader-layer'; glCanvas.setAttribute('aria-hidden', 'true');
      // alpha:false e sem preserveDrawingBuffer: a imagem vai direto para a tela (mais leve no iPhone)
      gl = glCanvas.getContext('webgl', { alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, antialias: false, powerPreference: 'high-performance' });
      if (!gl) throw Error('no webgl');
      // o iPhone derruba o WebGL quando o app vai para segundo plano: a camada some (o jogo aparece por baixo) e é recriada depois
      glCanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); descartar(); }, false);
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error('link');
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      for (const n of NAMES) loc[n] = gl.getUniformLocation(prog, n);
      return true;
    } catch (e) { broken = true; gl = null; return false; }
  }

  // Sol e lua na tela, iguais aos que os mapas novos desenham (coordenadas 0..1).
  function sky(camera) {
    const s = window.DayTime?.state?.(); if (!s) return null;
    const camL = Math.floor((Number(camera) || 0) / 2);
    if (s.sunT !== null) return { s, x: (40 + s.sunT * 400 - camL * .012) / 480, y: (168 - Math.sin(s.sunT * Math.PI) * 128) / 270, moon: false, lean: (.5 - s.sunT) * 2, up: Math.sin(s.sunT * Math.PI) };
    if (s.moonT !== null) return { s, x: (50 + s.moonT * 380 - camL * .012) / 480, y: (150 - Math.sin(s.moonT * Math.PI) * 108) / 270, moon: true, lean: (.5 - s.moonT) * 2, up: Math.sin(s.moonT * Math.PI) };
    return { s, x: .5, y: -1, moon: true, lean: 0, up: 0 };
  }
  // Cenários com água (reflexo) e calor (meio-dia em lugares abertos e quentes).
  const WATER = { 4: [260 / 540, 350 / 540] };
  const HOT = { 3: 1, 5: 1, 7: .7 };

  // s: {scene, camera, time, outdoor, sun?, arena?}
  let esperaAte = 0, perdas = 0;
  function descartar() { hide(); try { glCanvas?.remove(); } catch (e) {} glCanvas = null; gl = null; prog = null; tex = null; target = null; perdas++; esperaAte = performance.now() + 1200; if (perdas > 6) broken = true; }
  function apply(canvas, s = {}) {
    if (broken || !canvas || !window.Graphics?.isShader?.()) return false;
    if (performance.now() < esperaAte) return false;
    if (gl && gl.isContextLost?.()) { descartar(); return false; }
    const w = canvas.width, h = canvas.height;
    if (!gl) { if (!init(w, h)) return false; }
    if (glCanvas.width !== w || glCanvas.height !== h) { glCanvas.width = w; glCanvas.height = h; } // o mesmo contexto WebGL, só muda o tamanho
    show(canvas, w, h);
    try {
      gl.viewport(0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      const scene = Number(s.scene), outdoor = !!s.outdoor, t = Number(s.time) || 0, k = s.sun ? null : sky(s.camera);
      const night = k ? k.s.night : 0, wx = window.Weather?.state?.() || {};
      const sunX = s.sun ? s.sun[0] : k ? k.x : .76, sunY = s.sun ? s.sun[1] : k ? k.y : .18;
      let rays = outdoor ? (k && k.y < 0 ? 0 : k && k.moon ? .45 : scene === 3 ? 1.15 : 1) : 0; rays *= 1 - (wx.rain || 0) * .85 - (wx.snow || 0) * .5;
      gl.uniform1i(loc.img, 0); gl.uniform2f(loc.res, w, h); gl.uniform2f(loc.sun, sunX, sunY);
      gl.uniform1f(loc.rays, Math.max(0, rays));
      const golden = outdoor && k && !k.moon && k.y >= 0 ? Math.max(0, Math.min(1, 1 - k.up * 1.7)) * (1 - (wx.rain || 0) * .8) * (1 - (wx.snow || 0) * .5) : 0; gl.uniform1f(loc.golden, golden); gl.uniform1f(loc.rim, outdoor && k && !k.moon && k.y >= 0 ? (.35 + golden * .65) * Math.min(1, k.up * 3 + .2) * (1 - (wx.rain || 0) * .8) * (1 - (wx.snow || 0) * .4) : 0);
      gl.uniform1f(loc.warm, (scene === 6 ? .3 : .7) * (1 - night * .6));
      gl.uniform1f(loc.t, t);
      // relevo: luz vem do lado do sol; à noite e em interiores fica mais fraca
      const lean = k ? k.lean : -.4;
      gl.uniform2f(loc.ldir, -lean * .9, -.55 - (k ? k.up : .5) * .35);
      gl.uniform1f(loc.relief, s.arena === 'menu' ? 0 : (outdoor ? .32 : .22) * (k && k.moon ? .55 : 1));
      const fog = k ? k.s.bot : [.8, .85, .9];
      gl.uniform3f(loc.fogCol, fog[0], fog[1], fog[2]); gl.uniform1f(loc.fogY, .56); gl.uniform1f(loc.fogAmt, outdoor ? .1 + (wx.rain || 0) * .2 + (wx.snow || 0) * .25 : 0);
      const wa0 = outdoor && (s.agua !== undefined ? s.agua : WATER[scene]), wa = typeof wa0 === 'function' ? (() => { try { return wa0(Number(s.camera) || 0); } catch (e) { return null; } })() : wa0; gl.uniform3f(loc.water, wa ? 1 : 0, wa ? wa[0] : 0, wa ? wa[1] : 0);
      const midday = k && !k.moon ? Math.max(0, k.up - .55) * 2.2 : 0; gl.uniform1f(loc.heat, s.calorFixo != null ? +s.calorFixo || 0 : outdoor && (s.calor ?? HOT[scene]) ? (s.calor ?? HOT[scene]) * midday * (1 - (wx.rain || 0)) : 0); // calorFixo: ondulação mesmo sem sol (o incêndio do Origens)
      gl.uniform1f(loc.night, night); gl.uniform1f(loc.wet, wx.rain || 0); gl.uniform1f(loc.dof, outdoor ? .35 : 0);
      const fx = s.fx || {}; gl.uniform1f(loc.bloom, fx.bloom || 0); gl.uniform1f(loc.split, fx.split || 0); const st = fx.sombra || [1, 1, 1], ht = fx.luz || [1, 1, 1]; gl.uniform3f(loc.shTint, st[0], st[1], st[2]); gl.uniform3f(loc.hiTint, ht[0], ht[1], ht[2]); gl.uniform1f(loc.grain, fx.grao || 0); gl.uniform1f(loc.ca, fx.ca || 0); gl.uniform1f(loc.lamps, fx.lampadas || 0); const gd = fx.cor; gl.uniform3f(loc.grade, gd ? gd[0] : 0, gd ? gd[1] : 1, gd ? gd[2] : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    } catch (e) { broken = true; hide(); return false; }
  }
  /* A imagem do shader aparece numa camada (canvas WebGL) logo acima do canvas do jogo, com o mesmo
     tamanho, posição e enquadramento (object-fit). Antes ela era copiada de volta para o canvas 2D,
     o que obrigava o aparelho a esperar a placa de vídeo a cada quadro (caro no iPhone).
     Acima dela fica uma camada 2D transparente para os itens que dá para pegar, sem efeito do shader.
     Se o jogo para de chamar apply (outra qualidade, fliperama, menu), as camadas somem sozinhas. */
  let target = null, itemsCv = null, itemsCtx = null, lastApply = 0, layoutAt = 0, itemsUsed = false, watching = false;
  function place(el, cv) {
    const cs = getComputedStyle(cv);
    if (!cv.offsetWidth || cs.display === 'none' || cs.visibility === 'hidden') { el.style.display = 'none'; return; }
    el.style.cssText = `position:absolute;left:${cv.offsetLeft}px;top:${cv.offsetTop}px;width:${cv.offsetWidth}px;height:${cv.offsetHeight}px;margin:0;padding:0;border:0;pointer-events:none;` +
      `object-fit:${cs.objectFit};object-position:${cs.objectPosition};image-rendering:${cs.imageRendering};transform:${cs.transform === 'none' ? 'none' : cs.transform};transform-origin:${cs.transformOrigin};border-radius:${cs.borderRadius};opacity:${cs.opacity}`;
  }
  function show(canvas, w, h) {
    const now = performance.now(); lastApply = now;
    if (!itemsCv) { itemsCv = document.createElement('canvas'); itemsCv.className = 'shader-items'; itemsCv.setAttribute('aria-hidden', 'true'); itemsCtx = itemsCv.getContext('2d'); }
    if (itemsCv.width !== w || itemsCv.height !== h) { itemsCv.width = w; itemsCv.height = h; }
    else if (itemsUsed) itemsCtx.clearRect(0, 0, w, h);
    itemsUsed = false;
    if (target !== canvas || glCanvas.nextSibling !== itemsCv || canvas.nextSibling !== glCanvas) { target = canvas; canvas.after(glCanvas); glCanvas.after(itemsCv); layoutAt = 0; }
    if (now - layoutAt > 300 || glCanvas.style.display === 'none') { layoutAt = now; place(glCanvas, canvas); place(itemsCv, canvas); }
    else { // a tela cheia recortada do celular muda o enquadramento a cada quadro para seguir os pulos
      const op = getComputedStyle(canvas).objectPosition; if (op !== glCanvas.style.objectPosition) { glCanvas.style.objectPosition = op; itemsCv.style.objectPosition = op; } }
    if (!watching) { watching = true; const watch = () => { if (performance.now() - lastApply > 90) { hide(); watching = false; return; } requestAnimationFrame(watch); }; requestAnimationFrame(watch); }
  }
  function hide() { if (glCanvas) glCanvas.style.display = 'none'; if (itemsCv) { itemsCv.style.display = 'none'; if (itemsUsed) { itemsCtx.clearRect(0, 0, itemsCv.width, itemsCv.height); itemsUsed = false; } } layoutAt = 0; }
  addEventListener('resize', () => { layoutAt = 0; });
  // contexto 2D da camada dos itens (só existe no quadro em que o shader foi aplicado)
  function items() { if (!itemsCtx || !gl || performance.now() - lastApply > 50 || itemsCv.style.display === 'none') return null; itemsUsed = true; return itemsCtx; }
  let canGL = null; // testado uma vez só: criar contexto WebGL a cada pergunta estoura o limite do navegador
  window.Shader = Object.freeze({ apply, items, hide, agua: (scene, v) => { if (Number(scene) >= 12) WATER[Number(scene)] = v; }, calor: (scene, k) => { if (Number(scene) >= 12) HOT[Number(scene)] = +k || 0; }, supported: () => { if (broken) return false; if (gl) return true; if (canGL === null) { try { const t = document.createElement('canvas'), x = t.getContext('webgl'); canGL = !!x; x?.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch (e) { canGL = false; } } return canGL; } });
})();
