'use strict';
// Azimute do vetor que vai do personagem à câmera elevada.
// O mesmo referencial orienta a perspectiva, o radar e os controles.
const vista={
 azimute:PI/4,elevacao:atan2(25,Math.sqrt(800)),inclinacao:.17,
 olhos:false,arraste:null,retomar:false,orbita:cam,
 perspectiva:new T.PerspectiveCamera(72,1,.035,100)
};
const emPrimeira=()=>vista.olhos&&!interlocutor;
const frenteDaVista=()=>vista.azimute-PI;
const centroDaMira=new T.Vector2();
function orientarVista(){
 const a=vista.azimute;
 if(emPrimeira()){
  const c=vista.perspectiva;
  // A oscilação fica na mão. A mira não deve quicar com cada passada.
  const alturaOlho=s.barco?1.35:molhado()?.76:1.69-.29*(gestos.agachar||0);
  c.position.set(s.x,s.y+alturaOlho,s.z);
  c.rotation.set(-vista.inclinacao,a,0,'YXZ');
  c.updateMatrixWorld();
  if(!mov.borda&&!mov.acao)s.ang=frenteDaVista()
 }else{
  corteCamera.value.set(sin(a),cos(a)).multiplyScalar(1/Math.tan(vista.elevacao))
 }
}
function girarVista(dx,dy){
 const passo=3.35/max(350,innerHeight)*(zoom&&vista.olhos?.63:1);
 vista.azimute=(vista.azimute-dx*passo)%(PI*2);
 if(vista.olhos)vista.inclinacao=limita(vista.inclinacao+dy*passo,-1.46,1.52);
 else vista.elevacao=limita(vista.elevacao+dy*passo,.37,1.32);
 orientarVista()
}
function prenderMouse(){
 if(!emPrimeira()||porToque.matches||$('painel').open||document.pointerLockElement||!tela.requestPointerLock)return;
 // Sem suporte à captura (por exemplo, alguns WebViews), o arraste continua disponível.
 try{tela.requestPointerLock()?.catch(()=>{vista.semCaptura=true})}catch{vista.semCaptura=true}
}
function liberarMouse(){
 if(document.pointerLockElement===tela)document.exitPointerLock()
}
function suspenderVista(){
 vista.arraste=null;
 if(document.pointerLockElement===tela){
  vista.retomar=vista.olhos;liberarMouse()
 }
}
function retomarVista(){
 if(vista.retomar)prenderMouse();
 vista.retomar=false
}
function reiniciarVista(){
 vista.olhos=false;vista.retomar=false;vista.arraste=null;
 vista.azimute=PI/4;vista.elevacao=atan2(25,Math.sqrt(800));vista.inclinacao=.17;
 cam=vista.orbita;liberarMouse();
 document.body.classList.remove('primeira');
 orientarVista()
}
function alternarVista(){
 if(!direto()||emEnsaio)return;
 soltarAcao();cancelarClique();alvoToque=null;
 vista.olhos=!vista.olhos;vista.retomar=false;
 ponteiro.ativo=false;ponteiro.px=ponteiro.py=0;
 document.body.classList.toggle('primeira',vista.olhos);
 cam=vista.olhos?vista.perspectiva:vista.orbita;
 dimensionar();orientarVista();
 if(s.dentro)atualizarDescoberta();
 if(vista.olhos)prenderMouse();else liberarMouse();
 aviso(vista.olhos?'Primeira pessoa · mire no centro':'Câmera elevada','area')
}
function iniciarGiro(e){
 vista.arraste={id:e.pointerId,x:e.clientX,y:e.clientY,girando:e.pointerType!=='touch'};
 tela.setPointerCapture(e.pointerId)
}
function arrastarVista(e){
 const a=vista.arraste;
 if(!a||a.id!==e.pointerId)return false;
 const dx=e.clientX-a.x,dy=e.clientY-a.y;
 if(!a.girando){
  if(!esperaToque)return false;
  if(hypot(dx,dy)<8)return true;
  clearTimeout(esperaToque);esperaToque=null;a.girando=true
 }
 a.x=e.clientX;a.y=e.clientY;ponteiro.ativo=false;
 girarVista(dx,dy);
 return true
}
function instalarVista(){
 document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===tela&&emPrimeira()&&!$('painel').open)girarVista(e.movementX,e.movementY)
 });
 document.addEventListener("pointerlockerror",()=>{vista.semCaptura=true});
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===tela){
   if(!emPrimeira()||$('painel').open)liberarMouse()
  }else if(vista.olhos)cancelarClique()
 });
 // Toque curto preserva a lupa e o editor usa um diálogo independente.
 const lupa=$('lupa');
 let timer,longo=false;
 lupa.onpointerdown=e=>{
  longo=false;clearTimeout(timer);
  if(!direto()||$('painel').open||e.button!==0)return;
  lupa.setPointerCapture(e.pointerId);
  timer=setTimeout(()=>{if(!$('painel').open){longo=true;alternarVista()}},460)
 };
 lupa.onpointerup=lupa.onpointercancel=lupa.onlostpointercapture=()=>clearTimeout(timer);
 lupa.oncontextmenu=e=>e.preventDefault();
 lupa.onclick=()=>{if(!longo)aproximar();longo=false}
}

// Passe separado para o punho. Nunca desloca a interseção do raio nem
// atravessa visualmente a face que está sendo trabalhada.
function criarPunho(){
 const mundo=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,8);
 const mao=iniciarLote(256),solLocal=new T.DirectionalLight(0xfff0cf,1.9);
 mao.material=materialDeMostruario();mao.castShadow=false;
 const luz=new T.HemisphereLight(0xfffaff,0x998ab9,1.66);
 solLocal.position.set(-3,5,4);camera.position.z=4;
 mundo.add(mao,luz,solLocal);
 return function(t,item){
  const proporcao=innerWidth/innerHeight;
  camera.right=proporcao;camera.left=-proporcao;camera.updateProjectionMatrix();
  const f=ataque?.f||0,balanco=gestos.vel||0;
  const preparar=rampa(0,.21,f)-rampa(.21,.47,f);
  const atingir=rampa(.22,.48,f)-rampa(.51,1,f);
  const uso=gestos.acao,erguer=uso?sin(PI*uso.t/uso.duracao):0;
  const acao=atingir+.48*(erguer||0),tam=min(1,proporcao*.92);
  const corPele=[0xc37a50,0xa8a0ae,0xe6ab69][s.hero];
  const x=proporcao*(porToque.matches?.435:.60)+tam*(.036*sin(passo)*balanco-.48*acao+.08*preparar);
  const y=(porToque.matches?-.42:-.56)-.14*(gestos.troca||0)/.18+.034*balanco*cos(passo*2)+.013*sin(t*2.75)+.21*preparar+.19*acao;
  const peitoral=protecaoVestida(36);
  preencher(mao,()=>{
   local(x,y,0,-.13,.45,-.15-.43*acao,()=>{
    cubo(0,-.27,.45,.29,.3,1.1,tintas[s.hero],8,-.56);
    cubo(0,-.058,.112,.304,.314,.099,peitoral?.cor??ouro,9,-.56);
    cubo(0,.017,-.015,.283,.29,.235,corPele,0,-.56);
    if(item){
     const bloco=catalogo[item]?.bloco;
     local(-.074,bloco?.24:.14,-.155,bloco?.15:.25+preparar*.52-1.35*atingir,
      bloco?-.05:-1.07,bloco?0:.26,()=>ferramenta(item,t,atingir,gestoArco(f)),bloco?1.09:.85)
    }
   },tam)
  },true);
  solLocal.intensity=.38+1.68*clima.value.x;
  luz.intensity=s.dentro||s.sub?1:1.26+.48*clima.value.x;
  const auto=render.autoClear;
  try{render.autoClear=false;render.clearDepth();render.render(mundo,camera)}
  finally{render.autoClear=auto}
 }
}
const desenharPunho=criarPunho();

// Um só cubo sem colisão. A amostra usa a direção mundial do olhar,
// por isso os bancos de nuvens não giram junto com a cabeça.
function criarHorizonte(){
 const luz={value:new T.Vector3()},umidade={value:0};
 const fundo=new T.Mesh(new T.BoxGeometry(90,90,90),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{luz,umidade,tempo:relogio,ar:{value:cena.fog.color},clima},
  vertexShader:`varying vec3 rumo;
   void main(){
    rumo=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position.z=gl_Position.w;
   }`,
  fragmentShader:`varying vec3 rumo;
   uniform vec3 luz,ar,clima;
   uniform float tempo,umidade;
   float celula(vec2 uv){
    vec3 p=fract(vec3(uv.xyx)*vec3(.1031,.11369,.13787));
    p+=dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
   }
   void main(){
    vec3 r=normalize(rumo);
    float altura=max(0.,r.y);
    vec3 alto=mix(vec3(.008,.015,.074),vec3(.067,.37,.88),clima.x);
    vec3 tinta=mix(ar,alto,smoothstep(0.,.74,altura)*(1.-.72*umidade));
    float sol=max(0.,dot(r,luz));
    tinta+=vec3(1.,.83,.43)*(pow(sol,18.)*.24+smoothstep(.997,.998,sol)*1.6)*clima.x*(1.-umidade);
    if(altura>.04){
     vec2 p=floor(r.xz/max(.06,altura)*14.+vec2(tempo*.24,0.));
     float massa=.59*celula(floor(p/vec2(10.,6.)))+.31*celula(floor((p+1.)/vec2(5.,3.)))+.1*celula(p);
     float nuvem=smoothstep(.59,.72,massa+.23*umidade)*smoothstep(.04,.23,altura);
     vec3 cor=mix(vec3(.08,.12,.2),vec3(.99,.96,.87),clima.x);
     tinta=mix(tinta,mix(cor,ar,.34*umidade),nuvem*.87);
    }
    gl_FragColor=vec4(tinta,1.);
    #include <colorspace_fragment>
   }`
 }));
 fundo.visible=false;fundo.renderOrder=90;cena.add(fundo);
 return function(){
  fundo.visible=emPrimeira()&&!s.dentro&&!s.sub;
  if(!fundo.visible)return;
  fundo.position.copy(cam.position);
  luz.value.subVectors(sol.position,sol.target.position).normalize();
  const a=tempoLocal();umidade.value=max(a.chuva,a.neve,a.po)
 }
}
const horizonte=criarHorizonte();
