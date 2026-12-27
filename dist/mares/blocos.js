// Renderização local. A malha de cada setor compartilha o mesmo cubo e atlas.
'use strict';
const T=THREE,$=id=>document.getElementById(id);
const {sin,cos,atan2,PI,hypot,abs,round,floor,max,min,sqrt,pow}=Math;
const limita=(x,a,b)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const tela=$('vista'),cena=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,125);
let render;
try{render=new T.WebGLRenderer({canvas:tela,antialias:true,alpha:false,powerPreference:'high-performance'})}
catch(e){$('hud').hidden=false;$('hud').style.display='none';$('erro').hidden=false;throw e}
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
const ceu=new T.HemisphereLight(0xfff8e2,0xadbdff,1.62),sol=new T.DirectionalLight(0xffe1a4,2.12);
sol.castShadow=true;
Object.assign(sol.shadow.camera,{left:-21,right:21,bottom:-21,top:21,near:.2,far:82});
sol.shadow.mapSize.set(1024,1024);sol.shadow.normalBias=.035;sol.shadow.bias=-.00045;
cena.add(ceu,sol,sol.target,cam);
const lanternas=Array.from({length:4},()=>{const l=new T.PointLight(0xff9235,0,6,1.5);cena.add(l);return l});
cena.fog=new T.Fog(0x9acebc,37,63);cena.background=cena.fog.color;
function ruido(x,z,k=0){
 let h=Math.imul(x,374761393)+Math.imul(z,668265263)+Math.imul(k,1442695041);
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296
}
const relogio={value:0},vento={value:1},foco={value:new T.Vector3()};
const materia=['liso','grama','terra','areia','rocha','casca','tabua','folha','tecido','metal','telha','tijolo','cristal','palha','luz','piso'];
function texturas(){
 const cv=document.createElement('canvas');cv.width=cv.height=256;
 const a=cv.getContext('2d');
 for(let j=0;j<16;j++){
  a.save();a.translate(j%4*64,floor(j/4)*64);
  const ret=(x,y,w,h,k)=>{a.fillStyle='rgb('+k+','+k+','+k+')';a.fillRect(x,y,w,h)};
  ret(0,0,64,64,248);
  for(let n=0;n<350;n++){
   const x=floor(ruido(n,7,j)*32)*2,y=floor(ruido(n,9,j)*32)*2;
   const h=ruido(n,j,6),k=215+floor(h*40);
   if(j===1||j===7){ret(x,y,2+2*(n%4),4,j===7?k-12:k);if(n%13===0)ret(x,y,2,7,195)}
   if(j===2||j===4||j===3||j===15){ret(x,y,j===3?3:4+n%6,2+n%4,k-(j===3?0:13));if(n%17===0)ret(x,y,5,1,170)}
   if(j===5||j===13)ret(x,y,1+n%4,4+floor(h*19),k-(j===5?20:0));
   if(j===6||j===8||j===10)ret(x,y,4+n%15,1+(n%3),k);
   if(j===9||j===12)ret(x,y,2,4,k+18)
  }
  if(j===6||j===10||j===11||j===13)for(let y=0;y<64;y+=16){
   ret(0,y,64,2,153);ret(0,y+2,64,2,255);
   if(j===11||j===10)for(let x=y%32?0:16;x<64;x+=32)ret(x,y,2,16,175)
  }
  if(j===8)for(let x=0;x<64;x+=4)ret(x,0,1,64,227);
  if(j===9||j===12){a.fillStyle='#ffffff82';a.beginPath();a.moveTo(0,64);a.lineTo(45,0);a.lineTo(64,0);a.lineTo(19,64);a.fill()}
  if(j===7)for(let k=0;k<60;k++){
   const x=4*floor(ruido(k,j,33)*14),y=4*floor(ruido(k,j,44)*14);
   ret(x,y+3,9,6,169);ret(x+2,y,7,6,221);ret(x+2,y,4,3,255)
  }
  if(![0,1,3,14].includes(j)){ret(0,61,64,3,192);ret(0,0,64,2,255);ret(0,0,2,64,228);ret(62,0,2,64,203)}
  a.restore()
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;return tex
}
const base=new T.MeshLambertMaterial({map:texturas()});
base.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{instante:relogio,vento,foco});
 s.vertexShader='attribute vec2 dados; varying vec3 ponto;varying vec2 dadosV;uniform float instante,vento;\n'+s.vertexShader;
 s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 dadosV=dados;
 vMapUv=(vec2(mod(dados.x,4.),3.-floor(dados.x/4.))+uv*.984+.008)/4.;
 `).replace('#include <project_vertex>',`
 vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.);
 if(dados.y>0.)wp.x+=dados.y*vento*(.65+.36*position.y)*sin(instante*2.2+wp.x*.68+wp.z*.45);
 ponto=wp.xyz;
 vec4 mvPosition=viewMatrix*wp;
 gl_Position=projectionMatrix*mvPosition;
 `);
 s.fragmentShader='varying vec3 ponto;varying vec2 dadosV;uniform vec3 foco;\n'+s.fragmentShader;
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 if(dadosV.x==1.){
  vec2 g=floor(ponto.xz*6.)/6.;
  float mancha=sin(g.x*1.4+sin(g.y*1.7))*.5+cos(g.y*1.3+g.x*.6)*.5;
  diffuseColor.rgb*=vec3(1.+.22*mancha,1.+.08*mancha,1.-.16*mancha);
 }
 if(dadosV.x==14.)totalEmissiveRadiance=diffuseColor.rgb*1.6;
 `)
};
const eixo=new T.Matrix4(),temp=new T.Matrix4(),vet=new T.Vector3(),esc=new T.Vector3(),quat=new T.Quaternion(),euler=new T.Euler(),cor=new T.Color();
let lote,matriz=eixo,animado=false;
function local(x,y,z,rx,ry,rz,fn,tam=1){
 const anterior=matriz;
 matriz=new T.Matrix4().compose(vet.set(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')),esc.setScalar(tam)).premultiply(anterior);
 fn();matriz=anterior
}
function cubo(x,y,z,w,h,d,tom,tipo=0,rx=0,ry=0,rz=0,balanco=0){
 const i=lote.count++;
 if(i>=lote.instanceMatrix.count)throw Error('Setor cheio '+i);
 temp.compose(vet.set(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')),esc.set(w,h,d)).premultiply(matriz);
 lote.setMatrixAt(i,temp);lote.setColorAt(i,cor.set(tom));
 lote.geometry.attributes.dados.setXY(i,tipo,animado?-1:balanco)
}
function iniciarLote(limite,movel=false){
 const geo=new T.BoxGeometry();
 geo.setAttribute('dados',new T.InstancedBufferAttribute(new Float32Array(limite*2),2));
 const m=new T.InstancedMesh(geo,base,limite);m.count=0;m.castShadow=m.receiveShadow=true;
 m.frustumCulled=false;cena.add(m);return m
}
function preencher(m,fn,movel=false){
 const anterior=lote,eraMovel=animado;
 lote=m;animado=movel;lote.count=0;
 fn();lote.visible=lote.count>0;
 if(lote.count){lote.instanceMatrix.needsUpdate=true;lote.instanceColor.needsUpdate=true;lote.geometry.attributes.dados.needsUpdate=true}
 lote=anterior;animado=eraMovel
}
function limpar(m){cena.remove(m);m.dispose();m.geometry.dispose()}
const aguaUniformes={tempo:relogio,claro:{value:1},lago:{value:0}};
const oceano=new T.Mesh(new T.PlaneGeometry(84,84,165,165).rotateX(-PI/2),new T.ShaderMaterial({
 uniforms:aguaUniformes,transparent:true,depthWrite:false,
 vertexShader:`uniform float tempo; varying vec3 v;
 void main(){v=(modelMatrix*vec4(position,1.)).xyz;
 v.y+=sin(v.x*1.9+tempo*2.)*.045+.028*cos(v.z*3.2-v.x+tempo*2.4);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`uniform float tempo,claro,lago;varying vec3 v;
 void main(){
 float a=sin(v.x*2.+tempo+cos(v.z*3.))+sin(v.z*7.-tempo*2.+sin(v.x*3.3+tempo))*.48;
 float b=cos(v.x*6.+v.z*2.-tempo)+cos(v.z*13.1+tempo);
 float ondas=smoothstep(1.85,2.29,a+b*.5);
 float d=.45+.25*sin(v.x*.49+tempo*.24)+.22*cos(v.z*.64);
 vec3 oceano=mix(vec3(.023,.31,.46),vec3(.05,.76,.71),d);
 vec3 col=mix(oceano,vec3(.09,.42,.55),lago)+vec3(.15,.27,.29)*v.y+vec3(.63,.67,.58)*ondas;
 gl_FragColor=vec4(col*mix(vec3(.22,.32,.53),vec3(1.),claro),.76+ondas*.2);
 }`
}));
oceano.renderOrder=1;cena.add(oceano);
const luzSprite=(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;const a=c.getContext('2d'),g=a.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffff80');g.addColorStop(1,'#ffffff00');a.fillStyle=g;a.fillRect(0,0,64,64);return new T.CanvasTexture(c)
})();
let brilhos=[],usados=0;
function brilhar(x,y,z,r,tom,intensidade){
 if(!brilhos[usados]){
  const m=new T.Sprite(new T.SpriteMaterial({map:luzSprite,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  m.renderOrder=3;brilhos.push(m);cena.add(m)
 }
 const m=brilhos[usados++];m.visible=true;m.position.set(x,y,z);m.scale.setScalar(r);m.material.color.set(tom);m.material.opacity=intensidade
}
function ambiente(t,dia,sub,alvo,claroe){
 const k=sub?.08:dia;
 const ang=(t/15%24-6)*PI/12,poente=sub?0:max(0,1-abs(sin(ang))/.57);
 relogio.value=t;vento.value=sub?.09:.9+.5*sin(t*.51)+.25*cos(t*1.1);
 foco.value.copy(alvo);aguaUniformes.claro.value=k;aguaUniformes.lago.value=sub?1:0;
 oceano.position.set(round(alvo.x),-.22,round(alvo.z));oceano.visible=!sub;
 sol.intensity=sub?.34:.38+2.24*k+poente*.52;ceu.intensity=(sub?1.25:.81)+1.01*k;
 ceu.color.set(sub?0xb4d9ff:0x7297f4).lerp(cor.set(0xfff6df),k);
 sol.color.set(0x9cbafa).lerp(cor.set(0xffefd0),k).lerp(cor.set(0xff974b),poente*.87);
 const x=round(alvo.x),z=round(alvo.z);
 sol.position.set(x-12*cos(ang)-5,sub?21:11+13*k,z+10);sol.target.position.set(x,0,z);
 cena.fog.color.set(sub?0x1b2941:0x233862).lerp(cor.set(0xb0dad2),dia*(sub?0:1));
 cena.fog.near=(sub?35:40)+sin(t*.4)*1.3;cena.fog.far=sub?56:66;
 claroe.sort((a,b)=>a.d-b.d);
 lanternas.forEach((l,i)=>{
  const f=claroe[i];l.intensity=f?(sub?13:8-k*5)*(1+.12*sin(t*10+i)):0;
  if(f){l.position.set(f.x,f.y+.21,f.z);l.color.set(f.cor)}
 });
 for(let i=usados;i<brilhos.length;i++)brilhos[i].visible=false;
 usados=0
}

// A copa continua opaca. Só se NÃO passar nenhuma amostra do herói no teste
// de profundidade da cena, compor o retrato em movimento com borda circular.
function criarVisor(){
 const heroi=iniciarLote(410),gl=render.getContext(),pendentes=[];
 let q=null,oculto=false,segunda=false;
 heroi.renderOrder=2;heroi.layers.enable(1);
 for(const luz of [ceu,sol,...lanternas])luz.layers.enable(1);
 const lupa=new T.OrthographicCamera(-1.85,1.85,1.85,-1.85,.1,125);
 lupa.layers.set(1);
 const alvo=new T.WebGLRenderTarget(168,168);
 const camada=new T.Scene(),frente=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const disco=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{figura:{value:alvo.texture}},transparent:true,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 pos;
  void main(){pos=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D figura;varying vec2 pos;
  void main(){
   float r=length(pos-.5)*2.;
   if(r>1.)discard;
   vec4 a=texture2D(figura,pos);
   vec3 fundo=mix(vec3(.012,.08,.09),vec3(.18,.43,.29),smoothstep(.71,.95,r));
   gl_FragColor=vec4(mix(fundo,a.rgb*1.32,a.a),(.33+.53*a.a)*(1.-smoothstep(.77,1.,r)));
   #include <colorspace_fragment>
  }`
 }));
 disco.position.z=-1;camada.add(disco);
 heroi.onBeforeRender=()=>{
  if(segunda||!gl.createQuery||pendentes.length>=4)return;
  q=gl.createQuery();if(q)gl.beginQuery(gl.ANY_SAMPLES_PASSED,q)
 };
 heroi.onAfterRender=()=>{
  if(!q)return;
  gl.endQuery(gl.ANY_SAMPLES_PASSED);pendentes.push({q,x:s.x,z:s.z,sub:s.sub});q=null
 };
 function mostrar(){
  while(pendentes.length&&gl.getQueryParameter(pendentes[0].q,gl.QUERY_RESULT_AVAILABLE)){
   const a=pendentes.shift();
   oculto=a.sub===s.sub&&dist(a,s)<2&&!gl.getQueryParameter(a.q,gl.QUERY_RESULT);
   gl.deleteQuery(a.q)
  }
  render.render(cena,cam);
  if(!oculto)return;
  segunda=true;
  const fundo=cena.background,sombra=render.shadowMap.autoUpdate;
  try{
   cena.background=null;render.shadowMap.autoUpdate=false;
   lupa.position.copy(cam.position);lupa.quaternion.copy(cam.quaternion);lupa.translateY(.36);
   render.setRenderTarget(alvo);render.render(cena,lupa);render.setRenderTarget(null);
   disco.scale.set(1.85/cam.right,1.85/cam.top,1);disco.position.y=.36/cam.top;
   render.autoClear=false;render.render(camada,frente)
  }finally{
   render.setRenderTarget(null);cena.background=fundo;render.shadowMap.autoUpdate=sombra;
   render.autoClear=true;segunda=false
  }
 }
 return {heroi,mostrar,get oculto(){return oculto}}
}
const visor=criarVisor();
