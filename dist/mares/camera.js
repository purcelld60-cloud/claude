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
function alturaDaVista(){
 return s.y+(s.barco?1.35:mix(1.69-.29*(gestos.agachar||0),1.3,gestos.nado||0))
}
// Uma atualização por passo de simulação. Girar, desenhar ou consultar a
// mira várias vezes no mesmo instante não acelera a acomodação dos olhos.
function acompanharMargem(dt){
 const g=gestos;
 if(!emPrimeira()||s.barco||s.dentro||s.sub||mov.borda){
  g.olhos=null;return
 }
 const y=alturaDaVista();
 const anterior=g.olhos??y;
 const entrando=g.submerso&&g.nado<.999;
 if((entrando||g.saida>0)&&abs(anterior-y)<2){
  const limite=dt*(entrando?9:7.5);
  const dy=(y-anterior)*(1-Math.exp(-dt*19));
  const minimo=g.submerso?.21:cel(s.x,s.z).y+.12;
  g.olhos=max(minimo,anterior+limita(dy,-limite,limite))
 }else g.olhos=y
 g.horaOlhos=entrando||g.saida>0?s.tempo:null
}
function orientarVista(){
 const a=vista.azimute;
 if(emPrimeira()){
  const c=vista.perspectiva;
  // A oscilação fica na mão. A mira não deve quicar com cada passada.
  // No nado os pés descem a −1,09 e as cristas chegam a −0,147.
  // Manter os olhos acima das ondas, inclusive ao agachar na margem.
  const y=gestos.horaOlhos===s.tempo?gestos.olhos:null;
  c.position.set(s.x,y??alturaDaVista(),s.z);
  c.rotation.set(-vista.inclinacao,a,0,'YXZ');
  c.updateMatrixWorld();
  if(!mov.borda&&!mov.acao)s.ang=frenteDaVista()
 }else{
  corteCamera.value.set(sin(a),cos(a)).multiplyScalar(1/Math.tan(vista.elevacao))
 }
}
function atualizarLente(dt){
 const l=vista.lente;
 if(!l)return;
 l.t+=dt;
 const c=vista.perspectiva;
 c.fov=mix(l.inicio,l.fim,rampa(0,.20,l.t));c.updateProjectionMatrix();
 if(l.t>=.20)vista.lente=null
}
function girarVista(dx,dy){
 const fator=vista.olhos?vista.perspectiva.fov/(s.ajustes.campoVisao||72):1;
 const passo=(s.ajustes?.sensibilidade??1)*3.35/max(350,innerHeight)*fator;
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
 gestos.olhos=null;vista.olhos=!vista.olhos;vista.retomar=false;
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
 return {preparar(t,item){
  const proporcao=innerWidth/innerHeight;
  camera.right=proporcao;camera.left=-proporcao;camera.updateProjectionMatrix();
  const intensidade=s.ajustes?.balancoMao??.55;
  const f=ataque?.f||0,balanco=(gestos.vel||0)*intensidade;
  const preparar=rampa(0,.21,f)-rampa(.21,.47,f);
  const atingir=rampa(.22,.48,f)-rampa(.51,1,f);
  const uso=gestos.acao,erguer=uso?sin(PI*uso.t/uso.duracao):0;
  const lanche=uso?.refeicao&&!ataque?poseRefeicao(uso):null;
  const acao=atingir+(lanche?0:.48*(erguer||0)),tam=min(1,proporcao*.92);
  const corPele=[0xc37a50,0xa8a0ae,0xe6ab69][s.hero];
  // No retrato estreito o grupo de botões cobre o canto da mão.
  // Reservar o corredor entre os polegares sem recalcular o layout por quadro.
  const retrato=porToque.matches&&(!item||nutricao[item])?1-rampa(.64,1,proporcao):0;
  const x=proporcao*(porToque.matches?.435-.26*retrato:.60)+tam*(.036*sin(passo)*balanco-.48*acao+.08*preparar);
  const y=(porToque.matches?-.42-.17*retrato:-.56)-.14*(gestos.troca||0)/.18+.034*balanco*cos(passo*2)+.013*intensidade*sin(t*2.75)+.21*preparar+.19*acao;
  const peitoral=protecaoVestida(36);
  const pesca=uso?.tipo==='pescar',fase=pesca?uso.t/uso.duracao:0;
  const puxar=rampa(.48,.76,fase)-rampa(.78,1,fase);
  const lancar=rampa(.12,.42,fase)-rampa(.43,.70,fase);
  const agua=gestos.nado*(pesca?1-rampa(0,.15,fase)+rampa(.87,1,fase):1);
  // Mesmo ciclo dos ombros da vista externa. A palma alcança a água
  // no começo da puxada e some sob a borda enquanto o outro braço volta.
  const forca=rampa(.06,.77,gestos.vel)*intensidade;
  const extracao=ataque?.recurso&&!ataque.rural&&!pesca&&agua<.05;
  const ladoAtivo=extracao&&!item&&ataque.variacao?-1:1;
  const classeAtiva=classe(item);
  const corte=classeAtiva==='machado',cavar=classeAtiva==='pa';
  const armar=extracao?rampa(0,.26,f)-rampa(.26,.48,f):0;
  const estender=extracao?rampa(.26,.48,f)-rampa(.5,.89,f):0;
  const recuo=extracao?(rampa(.49,.61,f)-rampa(.61,.89,f))*(ataque.regra?.manual?.10:.18):0;
  const mira=extracao&&ataque.face?.p.clone().project(cam);
  const miraValida=mira&&abs(mira.x)<1&&abs(mira.y)<1&&abs(mira.z)<1;
  function braco(lado){
   const direita=lado===1;
   const faseMao=gestos.bracada+(direita?PI:0);
   const frente=cos(faseMao),mergulho=sin(faseMao);
   const abertura=.38+.095*forca*(1-frente);
   const nadarY=-.69+.046*intensidade*frente+forca*(.235*frente-.29*mergulho);
   const ativo=extracao&&lado===ladoAtivo;
   const subir=ativo?(corte?.22:item?.41:.17)*armar:0;
   const passagem=ativo?estender:0;
   const baseX=extracao?x+tam*(.48*acao-.08*preparar):x;
   const baseY=extracao?y-.21*preparar-.19*acao:y;
   const pxBase=lado*mix(baseX+subir*(corte?.86:.26)+(ativo?recuo:0),proporcao*abertura,agua);
   const esquerda=1-rampa(0,.26,f)+rampa(.74,1,f);
   const pyBase=mix(baseY+subir,nadarY,agua)-(direita?0:1.1*(1-agua)*(ativo?esquerda:1));
   const comer=lanche&&direita?lanche.aproximar:0;
   // Levar a comida à borda inferior, sem cobrir a cruz ou mover a vista.
   const px=mix(pxBase,.132*tam,comer);
   const py=mix(pyBase,-.77-.07*(lanche?.morder||0),comer);
   const guinada=lado*mix(.45+.34*passagem,.61+.15*mergulho*forca,agua);
   const giro=lado*mix(extracao?-.15+.19*armar-.16*passagem:-.15-.43*acao,-.32+.18*frente*forca,agua);
   const bloco=catalogo[item]?.bloco;
   const escala=(pesca?.69:bloco?1.09:.85)*(1-agua);
   const inclinar=extracao?.25-.55*armar+(cavar?-.35:corte?.37:.23)*passagem:
    pesca?-.17-.94*lancar+.29*puxar:bloco?.15:.25+preparar*.52-1.35*atingir;
   const eixoY=bloco?-.05:pesca?.24:-1.07-.52*passagem;
   const eixoZ=bloco?0:pesca?.51:.26+(cavar?.73:corte?.67:.42)*passagem;
   local(px,py,0,-.13+.25*mergulho*agua*forca,guinada,giro,()=>{
    if(passagem){
     // Projetar o gume (ou os nós da mão) no ponto real, sem mover a câmera.
     // O cabo, a manga e a mão recebem o mesmo deslocamento.
     const p=new T.Vector3(0,.12,-.12);
     if(item){
      if(corte)p.set(0,.42,.35);
      else if(classeAtiva==='picareta'||classeAtiva==='enxada')p.set(0,.30,.40);
      else if(cavar||classeAtiva==='espada')p.set(0,cavar?.73:.87,0);
      else p.set(0,bloco?0:.2,.1);
      p.multiplyScalar(escala).applyEuler(euler.set(inclinar,eixoY,eixoZ,'YXZ'));
      p.add(vet.set(-.074,bloco?.24:.14,-.155))
     }
     p.applyMatrix4(matriz);
     const u=miraValida?mira.x*proporcao:0,v=miraValida?mira.y:0;
     matriz.elements[12]+=passagem*(u-p.x)+lado*recuo;
     matriz.elements[13]+=passagem*(v-p.y)+recuo*(cavar?-1:.54)
    }
    // A manga se prolonga para baixo do enquadramento, inclusive no alcance máximo.
    cubo(0,-.876,1.05,.29,.3,2.38,tintas[s.hero],8,.70);
    cubo(0,-.121,.149,.304,.314,.099,peitoral?.cor??ouro,9,.70);
    cubo(0,.017,-.015,.283,.29,.34,corPele,0,.70);
    if(direita&&item&&agua<.97){
     const tamanho=lanche?lanche.tamanho*(1+.6*comer):1;
     const pulso=lanche?.sorver?(lanche.liquido?1.16:.42):.64;
     if(tamanho>0)local(-.074,bloco?.24:.14,-.155,mix(inclinar,pulso,comer),mix(eixoY,-.36,comer),eixoZ,
      ()=>ferramenta(item,t,atingir,gestoArco(f)),escala*tamanho)
    }
   },tam)
  }
  preencher(mao,()=>{
   braco(1);
   if(lanche)local(0,-.62,.4,0,0,0,()=>migalhas(uso,lanche),tam);
   if(agua>.08||ladoAtivo===-1)braco(-1)
  },true);
  // Projetar a ponteira para o mesmo raio na cena. A linha fica
  // sujeita à profundidade do mundo, sem atravessar barrancos.
  if(pesca){
   if(agua>=.97||item!=='vara'||!gestos.pontaVara)gestos.pontaVara=null;
   else{
    const [u,v]=gestos.pontaVara;
    gestos.pontaVara=new T.Vector3(u/proporcao,v,.92).unproject(cam).toArray()
   }
  }
 },mostrar(){
  solLocal.intensity=.38+1.68*clima.value.x;
  luz.intensity=s.dentro||s.sub?1:1.26+.48*clima.value.x;
  const auto=render.autoClear;
  try{render.autoClear=false;render.clearDepth();render.render(mundo,camera)}
  finally{render.autoClear=auto}
 }}
}
const punho=criarPunho();

// Os dois estratos usam o mesmo mapa periódico de densidade. Um texel
// corresponde a um degrau da silhueta, sem instâncias de nuvem por setor.
function mapaDeNuvens(){
 const n=128,dados=new Uint8Array(n*n);
 function amostra(x,y,escala){
  const i=floor(x/escala),j=floor(y/escala);
  const u=rampa(0,escala,x%escala),v=rampa(0,escala,y%escala);
  const q=(a,b)=>ruido(a%(n/escala),b%(n/escala),271+escala);
  return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)
  dados[j*n+i]=round(255*(.52*amostra(i,j,16)+.31*amostra(i,j,8)+.17*amostra(i,j,4)));
 const mapa=new T.DataTexture(dados,n,n,T.RedFormat);
 mapa.wrapS=mapa.wrapT=T.RepeatWrapping;
 mapa.needsUpdate=true;
 return mapa
}
function criarHorizonte(){
 const astro={value:new T.Vector3()},fase={value:new T.Vector2()},tempoCeu={value:new T.Vector4()};
 const deslocamento={value:new T.Vector2()},semente={value:0};
 const fundo=new T.Mesh(new T.BoxGeometry(90,90,90),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{astro,fase,tempoCeu,deslocamento,semente,tempo:relogio,ar:{value:cena.fog.color},massa:{value:mapaDeNuvens()}},
  vertexShader:`varying vec3 rumo;
   void main(){
    rumo=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position.z=gl_Position.w;
   }`,
  fragmentShader:`varying vec3 rumo;
   uniform vec3 astro,ar;
   uniform vec4 tempoCeu;
   uniform vec2 fase,deslocamento;
   uniform float tempo,semente;
   uniform sampler2D massa;
   float sorte(vec2 uv){
    vec3 p=fract(vec3(uv.xyx)*vec3(.1031,.11369,.13787));
    p+=dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
   }
   float estrelas(vec3 r){
    // Projeção estereográfica sem linha de costura ao completar a volta.
    vec2 p=r.xz/(1.+r.y)*106.+semente;
    vec2 d=fract(p)-.5;
    float n=sorte(floor(p));
    float brilho=.79+.18*sin(tempo*1.8+n*2354.);
    float ponto=max(abs(d.x),abs(d.y));
    return step(.965,n)*brilho*(1.-smoothstep(.03,.13+(n-.965)*1.8,ponto));
   }
   vec3 lua(vec3 r,vec3 cor){
    vec3 eixo=-astro;
    vec3 direita=normalize(cross(eixo,vec3(0.,1.,0.)));
    vec2 p=vec2(dot(r,direita),dot(r,cross(direita,eixo)))*13.;
    // O terminador acompanha as oito fases do caderno de campo.
    vec2 pixel=floor(p*9.+.5);
    vec2 q=pixel/9.;
    float d=dot(q,q);
    float luz=step(.001,dot(fase,vec2(q.x,sqrt(max(0.,1.-d)))));
    vec3 base=mix(vec3(.058,.096,.19),vec3(.93,.96,.84),luz);
    if(length(pixel-vec2(-3.,2.))<2.4||length(pixel-vec2(3.,-4.))<1.9||sorte(pixel)>.94)base*=.84;
    return mix(cor,base,1.-step(1.,d));
   }
   void main(){
    vec3 r=normalize(rumo);
    float h=max(0.,r.y);
    float dia=tempoCeu.x,dourado=tempoCeu.y,fechado=tempoCeu.z;
    float sol=dot(r,astro),contraLuz=pow(max(0.,sol),4.);
    vec3 alto=mix(vec3(.004,.009,.044),vec3(.043,.29,.80),dia);
    vec3 tinta=mix(ar,alto,smoothstep(0.,.73,h)*(1.-.72*fechado));
    tinta+=dourado*vec3(1.,.27,.09)*(.19+.75*contraLuz)*exp(-h*3.4);
    if(dia<.85&&h>.06)tinta+=vec3(.78,.87,1.)*estrelas(r)*smoothstep(.06,.32,h)*(1.-smoothstep(.02,.85,dia));
    vec3 linha=tinta;
    if(sol>.56){
     float disco=max(abs(r.x-astro.x),max(abs(r.y-astro.y),abs(r.z-astro.z)));
     tinta+=vec3(1.,.68,.25)*(.14*contraLuz+.42*pow(sol,61.));
     tinta=mix(tinta,vec3(1.,.98,.74),1.-smoothstep(.066,.069,disco));
    }else if(sol<-.82){
     tinta+=vec3(.09,.19,.39)*pow(-sol,75.)*(.45+.35*fase.y);
     if(sol<-.994)tinta=lua(r,tinta);
    }
    tinta=mix(linha,tinta,smoothstep(0.,.033,h));
    if(h>.025){
     vec2 p=r.xz/max(.06,h);
     vec2 uv=p*vec2(.119,.18)+deslocamento;
     float baixa=texture2D(massa,uv).r;
     float alta=texture2D(massa,p*vec2(.072,.10)+deslocamento*.48+vec2(.44,.22)).r;
     float borda=texture2D(massa,uv+vec2(.009,.016)).r;
     float corte=.609-.325*fechado;
     float espessa=smoothstep(corte-.019,corte+.016,baixa);
     float recorte=max(espessa,.78*smoothstep(corte,corte+.02,borda));
     float fina=smoothstep(.63,.69,alta)*.36;
     vec3 nuvem=mix(vec3(.038,.066,.14),vec3(.97,.98,1.),dia);
     nuvem=mix(nuvem,vec3(1.,.51,.26),dourado*(.44+.42*contraLuz));
     nuvem*=mix(.72,1.,espessa)*(1.-.47*fechado);
     nuvem+=tempoCeu.w*.22;
     // Luar difuso por trás do véu de nuvens. Sob chuva a luz se apaga.
     float halo=smoothstep(.965,.999,-sol)*(1.-fechado);
     float densidade=max(recorte,fina)*smoothstep(.045,.235,h);
     tinta=mix(tinta,nuvem,densidade*(1.-.65*halo));
    }
    gl_FragColor=vec4(mix(tinta,ar,fechado*.48),1.);
    #include <colorspace_fragment>
   }`
 }));
 fundo.visible=false;fundo.renderOrder=90;cena.add(fundo);
 const manha=new T.Color(0x92d4fa),noite=new T.Color(0x243561),poente=new T.Color(0xffa068);
 const nublado=new T.Color(0x879bbe),seco=new T.Color(0xe3b789);
 return function(){
  fundo.visible=emPrimeira()&&!s.dentro&&!s.sub;
  if(!fundo.visible){brumaMar.value.w=0;return}
  fundo.position.copy(cam.position);
  const ang=anguloSolar.value,altura=sin(ang);
  astro.value.set(cos(ang),.88*altura,.475*altura).normalize();
  // A luz percorre o mesmo arco dos astros. Na troca, o ângulo
  // das sombras passa gradualmente pela vertical.
  sol.position.copy(sol.target.position).addScaledVector(astro.value,26*limita(altura*6,-1,1));
  sol.position.y=max(sol.target.position.y+7,sol.position.y);
  const p=tempoLocal(),cobertura=max(p.chuva,p.neve,p.po);
  const diaClaro=rampa(-.21,.31,altura),ocre=1-rampa(.01,.39,abs(altura));
  const lua=(dia()+s.seed)%8*PI/4;
  fase.value.set(sin(lua),-cos(lua));
  tempoCeu.value.set(diaClaro,ocre,cobertura,(p.flash||0)*(s.ajustes?.particulas??1));
  semente.value=(s.seed%1021)*.25;
  deslocamento.value.set(s.x/760+s.tempo*.0037+s.seed%193/193,s.z/640+s.tempo*.0012);
  cena.fog.color.copy(noite).lerp(manha,diaClaro).lerp(poente,ocre*.83)
   .lerp(p.po>.1?seco:nublado,.59*cobertura+.21*p.nevoa);
  const bruma=1-.24*p.nevoa-.14*cobertura;
  cena.fog.near*=bruma*bruma;cena.fog.far*=bruma;
  const {r,g,b}=cena.fog.color;
  brumaMar.value.set(r,g,b,cena.fog.far);
  const {x,z}=astro.value,dir=(altura<0?-1:1)/hypot(x,z);
  const luz=altura<0?.5*(1+fase.value.y):1;
  reflexoMar.value.set(x*dir,z*dir,luz*(1-cobertura)*rampa(0,.12,abs(altura)))
 }
}
const horizonte=criarHorizonte();
