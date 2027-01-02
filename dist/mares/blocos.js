// Renderização local. A malha de cada setor compartilha o mesmo cubo e atlas.
'use strict';
const T=THREE,$=id=>document.getElementById(id);
const {sin,cos,atan2,PI,hypot,abs,round,floor,max,min,sqrt,pow}=Math;
const limita=(x,a,b)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const tela=$('vista'),cena=new T.Scene();
let cam=new T.OrthographicCamera(-10,10,6,-6,.1,125);
let render;
try{render=new T.WebGLRenderer({canvas:tela,antialias:true,alpha:false,powerPreference:'high-performance'})}
catch(e){$('hud').hidden=false;$('hud').style.display='none';$('erro').hidden=false;throw e}
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
const ceu=new T.HemisphereLight(0xfff8e2,0xadbdff,1.62),sol=new T.DirectionalLight(0xffe1a4,2.12);
sol.castShadow=true;
Object.assign(sol.shadow.camera,{left:-21,right:21,bottom:-21,top:21,near:.2,far:82});
sol.shadow.mapSize.set(1024,1024);sol.shadow.normalBias=.024;sol.shadow.bias=-.00029;
sol.shadow.camera.updateProjectionMatrix();
cena.add(ceu,sol,sol.target,cam);
const lanternas=Array.from({length:4},()=>{const l=new T.PointLight(0xff9235,0,6,1.5);cena.add(l);return l});
cena.fog=new T.Fog(0x9acebc,37,63);cena.background=cena.fog.color;
function ruido(x,z,k=0){
 let h=Math.imul(x,374761393)+Math.imul(z,668265263)+Math.imul(k,1442695041);
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296
}
const relogio={value:0},vento={value:1},foco={value:new T.Vector3()};
const materia=['liso','grama','terra','areia','rocha','casca','tabua','folha','tecido','metal','telha','tijolo','cristal','palha','luz','piso'];
// Texturas originais em 16 × 16. Os cortes da paisagem e os blocos
// carregados compartilham as mesmas matrizes, inclusive nas miniaturas.
function gravarPedras(a){
 for(let t=18;t<=27;t++){
  a.save();a.translate(t%4*64,floor(t/4)*64);
  const cinza=k=>'rgb('+k+','+k+','+k+')';
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const n=ruido(x,y,t),u=min(x,15-x),v=min(y,15-y);
   let k=232+floor(15*n);
   if(t===24||t===25){
    // Rosa dos ventos e semente de cacau sobre trama de barro.
    const rosa=t===24;
    const paleta=rosa?['#293b55','#536681','#e58b3d','#ffdb88','#fff4c1']:
     ['#713632','#ac4732','#df7745','#f7b45f','#ffe194'];
    const d=u+v;
    let i=min(u,v)===0?0:min(u,v)===1?3:1;
    if(rosa){
     if(d===8||u===v&&u>2)i=2;
     if(max(u,v)===7&&min(u,v)>1)i=x+y<15?4:3;
     if(d>=11)i=d===11?0:d===12?2:4
    }else{
     if(d===5||d===6)i=d===5?0:3;
     if(v>=2&&u>=4&&d>=8)i=u===4||d===8?0:u===5?3:u===6?2:0;
     if(d===7&&min(u,v)<3)i=4
    }
    a.fillStyle=paleta[i]
   }else{
    if(t<=20||t>=26){
     const fria=t===20||t===27;
     const linha=(y+floor((x+3)/7)+(fria?floor(x/6):0))%8;
     if(linha===0||linha===5&&n>.34)k-=fria?55:34;
     if(linha===1)k=252;
     if(n<.08)k-=26;
     if(t===19&&linha===6)k-=20
    }else{
     const h=t===23?4:8,w=t===22?8:16;
     const r=y%h,c=(x+floor(y/h)*w/2)%w;
     if(!r||!c)k=126;
     else if(r===h-1||c===w-1)k=184;
     else if(r===1||c===1)k=255;
     else if(n<.17)k-=23;
     if(t===21&&r===4&&c>3&&c<12)k=210
    }
    a.fillStyle=cinza(k)
   }
   a.fillRect(x*4,y*4,4,4)
  }
  a.restore()
 }
}
// Cada amostra cobre quatro blocos, com 16 pixels por lado de bloco.
// Cristas interrompidas e manchas de neve, sem ruído por fragmento.
function gravarSedimentos(a){
 for(let tile=29;tile<=31;tile++){
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const u=2*PI*x/32,v=2*PI*y/32,n=ruido(x,y,642+tile);
   const onda=sin(2*v+u+.58*sin(u+v)),mancha=cos(v-.74*sin(u))+.54*cos(2*u+v);
   let k=239+floor(12*n);
   if(tile===31){
    k+=floor(6*mancha+4*onda);
    if(n<.05)k=onda>.2?255:224
   }else{
    const praia=tile===30;
    const r=y+round((praia?1:2)*sin(u+.55*sin(v))+sin(2*u+v));
    const linha=(r+32)%8;
    if(mancha>-.48){
     if(linha===0&&n>.12)k-=praia?17:26;
     if(linha===1)k=255;
     if(linha===7)k-=7
    }
    if(n<.032)k-=24
   }
   a.fillStyle='rgb('+k+','+k+','+k+')';
   a.fillRect(64*(tile%4)+2*x,448+2*y,2,2)
  }
 }
}
function texturas(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;
 const a=cv.getContext('2d');
 for(let j=0;j<16;j++){
  a.save();a.translate(j%4*64,floor(j/4)*64);
  const ret=(x,y,w,h,k)=>{a.fillStyle='rgb('+k+','+k+','+k+')';a.fillRect(x,y,w,h)};
  a.beginPath();a.rect(0,0,64,64);a.clip();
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
  if(j===7)for(let x=0;x<16;x++)for(let y=0;y<16;y++){
   if(ruido(x,y,922)<.235)a.clearRect(x*4,y*4,4,4)
  }
  // Ilhas de cor em grade 16 x 16. Grãos curtos e juntas escalonadas.
  if([1,2,3,4,5,6,8,11].includes(j)){
   const px=(x,y,w,h,k)=>ret(4*x,4*y,4*w,4*h,k);
   px(0,0,16,16,j===8?246:229);
   for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const a=ruido(x,y,81+j),v=ruido(x,y,27+j);
    if(j===8&&a<.18)px(x,y,1,1,v>.52?230:255);
    if(j===1&&a<.22){
     px(x,y,1+floor(3*v),1,a<.08?207:244);
     if(v>.66)px(x+1,y-1,1,1,253)
    }
    if(j===2&&a<.32){px(x,y,2,1,191+floor(v*62));if(v<.25)px(x,y-1,1,1,251)}
    if(j===3&&a<.14)px(x,y,1+floor(v*2),1,a<.055?210:250);
    if(j===4&&a<.13){
     px(x,y,2+floor(v*4),2,209+floor(v*34));
     px(x,y,2,1,249);px(x+2,y+1,2,1,198)
    }
    if(j===5&&a<.15){
     px(x,y,1,2+floor(v*5),v>.33?185:153);
     px(x+1,y+1,1,3,249)
    }
    if((j===6||j===11)&&a<.13)px(x,y,2+floor(3*v),1,a<.056?205:246)
   }
   if(j===6||j===11)for(let y=0;y<16;y+=4){
    px(0,y,16,1,j===6?168:151);
    const x=(y+(j===6?1:3))%8;
    for(let u=x;u<16;u+=j===6?16:8){px(u,y,1,4,154);px(u+1,y+1,3,1,254)}
   }
  }
  a.restore()
 }
 // Folhas estreitas precisam de nervuras legíveis de perto. O recorte
 // vazado do atlas continua reservado às copas e folhas largas.
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const veio=abs(7-x)<2||((x+y*2)%11===0&&x<7);
  const k=veio?254:187+floor(52*(1-y/16)+15*ruido(x,y,208));
  a.fillStyle='rgb('+k+','+k+','+k+')';a.fillRect(4*x,448+4*y,4,4)
 }
 gravarPedras(a);gravarSedimentos(a);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapLinearFilter;tex.generateMipmaps=true;return tex
}
// A textura local codifica altura, oclusão junto a objetos e a lâmina de água.
// É compartilhada pelos materiais de terreno e de mar, sem captura de tela.
const ladoMapa=96,amostras=new Uint8Array(ladoMapa*ladoMapa*4);
const relevoLuz=new T.DataTexture(amostras,ladoMapa,ladoMapa);
relevoLuz.minFilter=relevoLuz.magFilter=T.LinearFilter;
const origemLuz={value:new T.Vector2()},clima={value:new T.Vector3()},atlasLuz={value:relevoLuz};
let revisaoLuz=-1;
function atualizarMapaLuz(alvo){
 const x=round(alvo.x/12)*12-48,z=round(alvo.z/12)*12-48;
 if(revisaoLuz===revisaoTerreno&&origemLuz.value.x===x&&origemLuz.value.y===z)return;
 revisaoLuz=revisaoTerreno;origemLuz.value.set(x,z);
 for(let j=0,i=0;j<ladoMapa;j++)for(let k=0;k<ladoMapa;k++,i+=4){
  const a=terreno(x+k,z+j),o=a.obj;
  amostras[i]=limita(round(a.y*32+48),0,255);
  amostras[i+1]=!o?0:o==='arvore'||o==='casa'||o==='carro'||o==='abrigo'?255:o==='poste'?80:152;
  amostras[i+2]=a.agua?a.bioma==null?a.y>-.6?127:255:limita(round(-(a.leito??a.y)*246),126,255):0;
  amostras[i+3]=limita(round(a.y*3),0,255)
 }
 relevoLuz.needsUpdate=true
}
const anguloSolar={value:0};
const limiteVisual={value:34};
const aberturaSerra={value:0},raioSerra={value:5.9};
const umidadeSolo={value:0};
const corteCamera={value:new T.Vector2(.8,.8)};
// Duas posições e dois vetores de dobra compartilhados com as sombras.
// A mola é avaliada aqui, uma vez por pé, sem procurar plantas no setor.
const pisadasRelva={value:[new T.Vector4(),new T.Vector4()]};
function atualizarRelva(sub){
 for(let i=0;i<2;i++){
  const p=gestos.capim?.[i],u=(s.tempo-p?.t)/.36,v=pisadasRelva.value[i];
  if(sub||!(u>=0&&u<1)){v.set(0,0,0,0);continue}
  const k=.66*sin(u*2*PI)*(1-u)**2;
  v.set(p.x,p.z,p.dx*k,p.dz*k)
 }
}
const luzUniformes={pisadasRelva,corteCamera,raioSerra,umidadeSolo,aberturaSerra,limiteVisual,anguloSolar,instante:relogio,vento,foco,clima,atlasLuz,origemLuz};
const luzGLSL=`
 uniform float instante,anguloSolar;
 uniform float raioSerra,umidadeSolo,aberturaSerra,limiteVisual;
 uniform vec3 foco,clima;
 uniform vec2 origemLuz,corteCamera;
 uniform sampler2D atlasLuz;
 vec3 amostra(vec2 p){return texture2D(atlasLuz,(p-origemLuz+.5)/96.).rgb;}
`;
// Vento idêntico no passe de profundidade, para a sombra acompanhar a copa.
function moverFolhas(shader,visivel){
 Object.assign(shader.uniforms,luzUniformes);
 shader.vertexShader=`
 attribute vec2 dados;
 uniform float instante,vento;
 uniform vec4 pisadasRelva[2];
 uniform vec3 foco;
 varying vec3 ponto;
 varying vec2 dadosV;
 `+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 dadosV=dados;
 vec3 origem=instanceMatrix[3].xyz;
 if(dados.y>0.){
  bool haste=dados.y>=1.;
  float dx=dados.y*vento*(.65+.36*position.y)*sin(instante*2.2+origem.x*.68+origem.z*.45);
  vec2 vDist=origem.xz-foco.xz;
  if(dados.y<.061){
   float perto=1.-smoothstep(.12,.68,length(vDist));
   dx+=perto*.21*(position.y+.5)*sign(vDist.x);
   // LOD da vegetação rasteira e do pólen, sem mexer nas copas.
   transformed*=1.-smoothstep(17.,24.,length(vDist));
  }
  vec3 eixoX=vec3(instanceMatrix[0].x,instanceMatrix[1].x,instanceMatrix[2].x);
  vec3 escala2=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),
   dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
  if(haste){
   // dados.y - 1 mede a altura do centro da peça sobre a raiz. O mesmo
   // deslocamento em coordenadas do mundo mantém pétalas e caule juntos.
   vec3 pos=(instanceMatrix*vec4(position,1.)).xyz;
   vec2 raiz=floor(origem.xz+.5);
   float altura=max(.0,pos.y-origem.y+dados.y-1.);
   vec2 perto=raiz-foco.xz;
   float dobra=1.-smoothstep(.14,.89,length(perto));
   float onda=sin(instante*2.2+dot(raiz,vec2(.68,.45)));
   float lod=1.-smoothstep(15.,22.,length(perto));
   vec3 delta=vec3(raiz.x-pos.x,-altura,raiz.y-pos.z)*(1.-lod);
   delta.xz+=altura*lod*(.093*vento*onda*vec2(1.,.39)+perto*dobra*1.27);
   if(dot(perto,perto)<16.){
    for(int i=0;i<2;i++){
     vec2 r=raiz-pisadasRelva[i].xy;
     delta.xz+=altura*pisadasRelva[i].zw*(1.-smoothstep(.04,.69,dot(r,r)));
    }
   }
   transformed+=vec3(dot(instanceMatrix[0].xyz,delta),dot(instanceMatrix[1].xyz,delta),
    dot(instanceMatrix[2].xyz,delta))/max(escala2,vec3(.00001));
  }else transformed+=dx*eixoX/max(escala2,vec3(.00001));
 }
 ponto=(instanceMatrix*vec4(transformed,1.)).xyz;
 `);
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 // Os riachos usam o texel neutro, inclusive no passe das sombras.
 float tile=(dados.x==16.||dados.x==17.)?0.:dados.x;
 vec2 face=uv;
 if(tile>=29.){
  if(normal.y>.9){
   // Paridade em coordenadas globais, inclusive em setores negativos.
   vec2 canto=mod(instanceMatrix[3].xz,2.);
   face=.5*(vec2(canto.x,1.-canto.y)+uv);
  }else tile=3.;
 }
 // Na beira dos degraus usar só as fileiras de pixels que cabem
 // na espessura da camada, sem espremer uma textura inteira.
 if(dados.y==0.&&tile>=1.&&tile<=4.&&abs(normal.y)<.1&&instanceMatrix[0].x>=.999){
  face.y=1.-(1.-uv.y)*min(1.,abs(instanceMatrix[1].y));
 }
 vMapUv=(vec2(mod(tile,4.),7.-floor(tile/4.))+face*.984+.008)/vec2(4.,8.);
 `)
}
const atlasVoxel=texturas();
const profundidade=new T.MeshDepthMaterial({map:atlasVoxel,alphaTest:.48,depthPacking:T.RGBADepthPacking});
profundidade.onBeforeCompile=shader=>moverFolhas(shader,false);
const base=new T.MeshLambertMaterial({map:atlasVoxel,alphaTest:.48});
base.onBeforeCompile=s=>{
 moverFolhas(s,true);
 s.fragmentShader=luzGLSL+'varying vec3 ponto;varying vec2 dadosV;\n'+s.fragmentShader;
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 // Mesma densidade do atlas nas faces verticais de colunas altas.
 if(dadosV.x==4.&&dadosV.y>=0.&&ponto.y>3.&&abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y)<.1){
  float faixa=floor(ponto.y+.32);
  vec2 rocha=vec2(fract(vMapUv.x*4.+faixa*.37),fract(ponto.y+.32));
  vec4 texel=texture2D(map,(vec2(0.,6.)+rocha*.98+.01)/vec2(4.,8.));
  float sedimento=sin(faixa*.85+floor((ponto.x+ponto.z)*.23)*.39);
  diffuseColor.rgb=texel.rgb*vColor.rgb*(.95+.085*sedimento);
  if(rocha.y<.055)diffuseColor.rgb*=.86;
 }
 // A altura e a inclinação das faixas independem da origem do setor.
 if(dadosV.x==26.||dadosV.x==27.){
  float h=ponto.y+.44*sin(.21*ponto.x+.08*ponto.z)+.25*cos(.32*ponto.z);
  vec2 uvCorte=vec2(fract(vMapUv.x*4.+floor(h)*.29),fract(h));
  vec2 celula=vec2(mod(dadosV.x,4.),1.);
  vec3 grao=texture2D(map,(celula+uvCorte*.98+.01)/vec2(4.,8.)).rgb;
  float faixa=mod(floor(h*2.),11.);
  vec3 tinta=dadosV.x==26.?(faixa<3.?vec3(1.29,2.03,1.62):faixa<5.?vec3(.82,.56,.58):vec3(1.07,1.,.93)):
   vec3(faixa<2.?.72:faixa<4.?1.24:1.);
  diffuseColor.rgb=vColor.rgb*grao*tinta;
 }
 if(dadosV.x==5.&&abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y)>.95){
  vec2 anel=floor(fract(vMapUv*vec2(4.,8.))*16.)-7.5;
  float raio=max(abs(anel.x),abs(anel.y));
  float anelLuz=raio>7.? .58 : mod(raio,3.)<1.?1.12:1.66;
  diffuseColor.rgb=vColor.rgb*anelLuz+vec3(.091,.051,.012);
 }
 if(dadosV.x==1.){
  vec2 g=floor(ponto.xz*6.)/6.;
  float mancha=sin(g.x*1.4+sin(g.y*1.7))*.5+cos(g.y*1.3+g.x*.6)*.5;
  diffuseColor.rgb*=vec3(1.+.22*mancha,1.+.08*mancha,1.-.16*mancha);
 }
 if(dadosV.x==16.||dadosV.x==17.){
  // Pulsos curtos em coordenadas mundiais, sem emenda no limite do setor.
  vec3 p=floor(ponto*9.)/9.;
  bool queda=dadosV.x==17.;
  float veio=sin((p.x+p.z)*8.+sin(p.z*2.));
  float onda=queda?sin(p.y*5.+instante*7.+veio*3.):sin(p.x*2.+p.z*4.-instante*2.+veio*.76);
  float espuma=smoothstep(.86,.99,onda)*smoothstep(.3,.8,veio);
  diffuseColor.rgb=vColor.rgb*(.92+.11*onda)+vec3(.36,.48,.49)*espuma;
 }
 if(dadosV.x==14.)totalEmissiveRadiance=diffuseColor.rgb*1.8;
 `).replace('#include <opaque_fragment>',`
 // Azul do céu na sombra e aberturas de luz em movimento.
 // Recorte em espaço da câmera. Só a superfície estática entra no teste.
 // O passe de sombras continua vendo a cobertura integral.
 if(aberturaSerra>0.001 && dadosV.y>=0.){
  vec3 delta=ponto-foco;
  vec2 proj=delta.xz-corteCamera*(delta.y-1.);
  float raio=length(proj);
  float fade=1.-smoothstep(raioSerra*.58,raioSerra,raio);
  float limiar=fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984)));
  if(delta.y>.36 && limiar<fade*aberturaSerra) discard;
 }
 float dia=clima.x,ouro=clima.y,caverna=clima.z;
 vec3 n=inverseTransformDirection(normal,viewMatrix);
 vec2 p=ponto.xz;
 float topo=max(n.y,0.);
 // Rebote suave na sombra e separação das faces dos personagens.
 if(dadosV.y<0.&&dadosV.x!=14.)outgoingLight*=.95+.105*topo+.034*n.z;
 if(dadosV.x==7.)outgoingLight+=diffuseColor.rgb*.07*dia;
 vec2 g=p+vec2(instante*.29,-instante*.12)+ponto.y*.27;
 float sombra=sin(g.x*.61+g.y*.4+sin(g.y*.86))+.62*sin(g.x*.79-g.y*.53);
 float solto=smoothstep(-1.25,.55,sombra);
 float feixe=sin((g.x-.68*g.y)*1.7+sin(g.x*.56))*.5+.5;
 float luzDia=(1.-caverna)*min(1.,dia+ouro*.6);
 outgoingLight-=reflectedLight.directDiffuse*((1.-solto)*.39*luzDia);
 if(dadosV.y>=0. && dadosV.x!=14.){
  // Escurecer contatos de chão sem escurecer paredes e copas inteiras.
  vec3 a=amostra(p);
  float h=a.r>.998?texture2D(atlasLuz,(p-origemLuz+.5)/96.).a*85.:(a.r*255.-48.)/32.;
  float pe=1.-smoothstep(.04,.77,abs(ponto.y-h));
  float oclusao=a.g*.52*pe+.63*smoothstep(.006,.27,h-ponto.y)*topo;
  vec2 passo=(p-foco.xz)*vec2(1.,1.15);
  oclusao+=.58*(1.-smoothstep(.12,.77,length(passo)))*(1.-smoothstep(.04,.4,abs(ponto.y-foco.y)))*topo;
  outgoingLight*=1.-min(.79,oclusao);
 }
 // Rebote frio do luar e recorte da armadura ao passar diante do sol.
 float borda=pow(1.-max(0.,dot(normal,geometryViewDir)),3.);
 vec3 recorte=mix(vec3(.14,.48,1.),vec3(1.,.87,.49),dia);
 recorte=mix(recorte,vec3(1.,.37,.10),ouro);
 outgoingLight+=recorte*borda*(dadosV.y<0.?.58:.18);
 if(dadosV.x==9. || dadosV.x==12.){
  float brilho=pow(max(0.,dot(normal,normalize(vec3(-.4,.65,.78)))),12.);
  outgoingLight+=brilho*recorte*(.08+dia*.105);
 }
 if(dadosV.x==7.)outgoingLight+=diffuseColor.rgb*topo*luzDia*vec3(.33,.19,.035)*solto;
 if(dadosV.y<0.)outgoingLight+=diffuseColor.rgb*(.12+.17*(1.-dia));
 if(umidadeSolo>.01&&dadosV.y>=0.&&(dadosV.x<7.||dadosV.x>=18.)){
  float brilho=pow(max(.0,sin(g.x*2.+g.y*3.)),6.);
  outgoingLight*=1.-.26*umidadeSolo;
  outgoingLight+=vec3(.065,.105,.14)*brilho*topo*umidadeSolo*(.3+dia);
 }
 float distanciaCamera=length(p-foco.xz);
 if(distanciaCamera>limiteVisual)discard;
 float longe=smoothstep(2.,21.,distanciaCamera);
 float nevoa=longe*(.033+.074*ouro+.045*caverna);
 vec3 ar=mix(vec3(.034,.11,.34),vec3(.52,.84,.96),dia);
 ar=mix(ar,vec3(1.,.34,.14),ouro);
 // A distância em planta também alcança a copa ENTRE a câmera e o
 // herói. Reservar a névoa do horizonte para o fundo da vista elevada.
 float fundo=isOrthographic?smoothstep(29.,38.,vViewPosition.z):1.;
 outgoingLight=mix(outgoingLight,ar,max(nevoa,fundo*smoothstep(limiteVisual-5.,limiteVisual,distanciaCamera)));
 outgoingLight+=vec3(1.,.56,.17)*ouro*(.008+.084*feixe*feixe)*solto;
 #include <opaque_fragment>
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
 const m=new T.InstancedMesh(geo,base,limite);m.customDepthMaterial=profundidade;m.count=0;m.castShadow=m.receiveShadow=true;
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
// Quatro esteiras no próprio material da água. xy é a posição no plano,
// zw é o vetor de avanço com comprimento proporcional à velocidade.
const esteiras=Array.from({length:4},()=>new T.Vector4());
const totalEsteiras={value:0},larguraProa={value:0};
const pulsosAgua=Array.from({length:3},()=>new T.Vector4());
const pulsosAtivos={value:0};
function atualizarEsteiras(alvo,sub){
 pulsosAtivos.value=0;
 if(!sub&&direto())for(const o of gestos.ondas){
  const idade=(s.tempo-o.t)/(.69+.23*o.queda);
  if(idade>=0&&idade<1&&dist(o,alvo)<7)
   pulsosAgua[pulsosAtivos.value++].set(o.x,o.z,idade,o.forca*s.ajustes.particulas*(o.queda?-1:1))
 }
 totalEsteiras.value=0;
 larguraProa.value=0;
 if(sub||!serrano())return;
 if(s.barco?molhado():tocaAgua()){
  const v=max(.07,gestos.esteira),ang=s.barco?s.ang:gestos.rumo;
  larguraProa.value=s.barco?3.95:1.85;
  esteiras[totalEsteiras.value++].set(s.x,s.z,v*sin(ang),v*cos(ang))
 }
 for(const a of fauna){
  if(a.tipo!=='pato'||!(a.boia>.12)||dist(a,alvo)>min(14,alcance,s.ajustes?.raio??22))continue;
  const v=a.boia*limita(.08+(a.ritmo||0)*.78,.08,1);
  esteiras[totalEsteiras.value++].set(a.x,a.z,v*sin(a.ang),v*cos(a.ang));
  if(totalEsteiras.value===esteiras.length)break
 }
}
// RGB é a neblina da perspectiva. W zero preserva a água da câmera elevada.
const brumaMar={value:new T.Vector4(0,0,0,0)},reflexoMar={value:new T.Vector3()};
const oceano=new T.Mesh(new T.PlaneGeometry(100,100,112,112).rotateX(-PI/2),new T.ShaderMaterial({
 uniforms:{...luzUniformes,pulsosAgua:{value:pulsosAgua},pulsosAtivos,brumaMar,reflexoMar,esteiras:{value:esteiras},totalEsteiras,larguraProa},transparent:true,depthWrite:false,
 vertexShader:`uniform float instante; varying vec3 v;
 void main(){v=(modelMatrix*vec4(position,1.)).xyz;
 v.y+=sin(v.x*1.9+instante*2.)*.045+.028*cos(v.z*3.2-v.x+instante*2.4);
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:luzGLSL+`
 uniform int pulsosAtivos;
 uniform vec4 pulsosAgua[3];
 uniform vec4 brumaMar;
 uniform vec3 reflexoMar;
 uniform vec4 esteiras[4];
 uniform int totalEsteiras;
 uniform float larguraProa;
 varying vec3 v;
 void main(){
  float t=instante,dia=clima.x,ouro=clima.y;
  vec2 p=v.xz;
  if(length(p-foco.xz)>limiteVisual)discard;
  float prof=amostra(p).b;
  if(prof<.001)discard;
  float a=sin(p.x*2.+t+cos(p.y*3.))+.48*sin(p.y*7.-t*2.+sin(p.x*3.3+t));
  vec2 q=vec2(p.x-p.y,p.x+p.y)*.7071;
  float b=cos(q.x*2.1+q.y*6.-t+a)+cos(q.y*13.1+t+.57*a);
  float onda=sin(q.y*5.4+t*1.8+1.6*a)+.55*b;
  float espuma=1.-smoothstep(.055,.15,abs(prof-.27-.038*onda));
  float linha=(1.-smoothstep(.38,.56,prof))*(.55+.45*sin(21.*prof-t*2.+a));
  vec3 funda=mix(vec3(.008,.086,.24),vec3(.008,.34,.43),.48+.22*a+.14*b);
  vec3 agua=mix(vec3(.08,.87,.68),funda,smoothstep(.31,1.,prof));
  vec3 luar=mix(vec3(.08,.16,.34),vec3(1.),dia);
  agua*=luar;
  // A faixa de reflexo se desloca com o sol, as cristas ficam fixas no mundo.
  float faixa=q.x-(foco.x-foco.z)*.7071+4.*cos(anguloSolar);
  float trilha=exp(-.054*faixa*faixa);
  if(brumaMar.w>0.){
   // A faixa segue o azimute do astro em vez de girar com a câmera.
   vec2 rumo=normalize(p-foco.xz+vec2(.0001));
   float brilho=max(0.,dot(rumo,reflexoMar.xy));
   trilha=reflexoMar.z*pow(brilho,32.);
  }
  float reflexo=smoothstep(1.10,1.94,onda)*(.1+trilha*(.48+1.4*ouro));
  vec3 luz=mix(vec3(.33,.68,1.),vec3(1.,.99,.72),dia);
  luz=mix(luz,vec3(1.,.40,.075),ouro);
  agua+=luz*(reflexo+.33*ouro*trilha)+vec3(.64,.95,1.)*(.23+dia*.77)*(.79*espuma+.37*linha);
  if(length(p-foco.xz)<7.)for(int i=0;i<3;i++){
   if(i>=pulsosAtivos)break;
   vec4 contato=pulsosAgua[i];
   float raio=length(p-contato.xy);
   // O sinal distingue o impacto da queda sem ocupar outro vetor.
   float mergulho=contato.w<0.?1.:0.;
   float frente=raio-(.055+.68*contato.z+mergulho*.72*contato.z*(2.-contato.z));
   float crista=1.-smoothstep(.013,.046,abs(frente));
   float volta=1.-smoothstep(.01,.035,abs(frente+.16));
   float bolhas=mergulho*(1.-smoothstep(.03,.32,abs(frente+.19)))*smoothstep(.45,1.7,onda);
   agua+=vec3(.55,.91,1.)*(crista+.36*volta+.48*bolhas)*abs(contato.w)*(1.-contato.z)*(.21+.79*dia);
  }
  for(int i=0;i<4;i++){
   if(i>=totalEsteiras)break;
   vec4 e=esteiras[i];
   float escala=i==0?max(1.,larguraProa):1.;
   vec2 delta=(p-e.xy)/escala;
   if(dot(delta,delta)>2.56)continue;
   float rapidez=length(e.zw);
   vec2 rumo=e.zw/max(.001,rapidez);
   float atras=-dot(delta,rumo);
   float lado=abs(dot(delta,vec2(rumo.y,-rumo.x)));
   float ponta=abs(lado-.165-.39*atras+.027*sin(18.*atras-6.*t));
   float viga=(1.-smoothstep(.012,.074,ponta))*smoothstep(-.22,.03,atras)
             *(1.-smoothstep(.16,1.36,atras))*rapidez;
   float raio=length(delta+.09*rumo);
   float anel=fract(t*.82+e.x*.53);
   float ondaPato=(1.-smoothstep(.01,.049,abs(raio-.18-.49*anel)))*(1.-anel);
   agua+=vec3(.54,.87,1.)*(.21+.79*dia)*(.81*viga+.41*ondaPato);
  }
  if(brumaMar.w>0.){
   float d=length(p-foco.xz)/brumaMar.w;
   agua=mix(agua,brumaMar.rgb,smoothstep(.42,.99,d));
  }
  // Perto da superfície é possível distinguir o leito e as escamas.
  // A incidência rasante conserva o reflexo ao olhar para o horizonte.
  vec3 visada=normalize(cameraPosition-v);
  float clara=(1.-smoothstep(3.,9.,length(p-foco.xz)))*smoothstep(.08,.68,visada.y);
  // Linhas móveis de luz refratada apenas nos baixios iluminados.
  float rede=abs(sin(q.x*8.5+b)+sin(q.y*7.5+a));
  agua+=vec3(.10,.27,.22)*clara*dia*(1.-smoothstep(.035,.14,rede))*(1.-smoothstep(.25,.8,prof));
  float opacidade=.61+.21*prof+.28*espuma+.22*reflexo;
  gl_FragColor=vec4(agua,min(.98,opacidade-clara*(.23+.08*dia)));
  #include <colorspace_fragment>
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
function ambiente(t,dia,sub,alvo,claroe,horaLocal=t/15%24){
 raioSerra.value=mix(raioSerra.value,direto()&&s.dentro?3.25+2.6*rampa(20,94,mov.sala?.length||0):5.9,.13);
 aberturaSerra.value=emPrimeira()?0:s.dentro?min(1,aberturaSerra.value+.35):max(0,aberturaSerra.value-.32);
 const ang=(horaLocal-6)*PI/12,alturaSol=sin(ang),k=sub?0:dia;
 const poente=sub?0:max(0,1-abs(alturaSol-.14)/.56)**1.5;
 anguloSolar.value=ang;atualizarMapaLuz(alvo);
 relogio.value=t;vento.value=sub?.09:.9+.5*sin(t*.51)+.25*cos(t*1.1);
 limiteVisual.value=s.distancia||34;foco.value.copy(alvo);clima.value.set(k,poente,sub?1:0);
 atualizarEsteiras(alvo,sub);atualizarRelva(sub);
 oceano.position.set(round(alvo.x),-.22,round(alvo.z));oceano.visible=!sub;
 sol.intensity=sub?.52:.82+2.96*k+poente*4.3;
 ceu.intensity=sub?1.15:1.08+.31*k;
 ceu.color.set(sub?0x99bdff:0x688bff).lerp(cor.set(0xc3eaff),k);
 ceu.groundColor.set(sub?0x846fba:0x805dad).lerp(cor.set(0xffbd93),k);
 sol.color.set(0x77acff).lerp(cor.set(0xffe6aa),k).lerp(cor.set(0xff923e),poente);
 const x=round(alvo.x),z=round(alvo.z);
 sol.position.set(x+(sub?-8:18*cos(ang)-7),sub?21:9+14*k+(serrano()?alvo.y:0),z+(sub?7:8-12*poente));
 sol.target.position.set(x,serrano()&&!sub?alvo.y:0,z);
 cena.fog.color.set(sub?0x1b2941:0x233862).lerp(cor.set(0xb0dad2),k).lerp(cor.set(0xffad6e),poente);
 cena.fog.near=(sub?35:40)+sin(t*.4)*1.3;cena.fog.far=sub?56:66;
 // Compensar parte da profundidade extra ao olhar do cume para
 // o vale. A distância máxima em planta e o clima continuam valendo.
 if(!sub&&s.geracao>=9){
  const cume=rampa(14,56,alvo.y);
  cena.fog.near+=cume*3;cena.fog.far+=cume*16;
  cena.fog.color.lerp(cor.set(0xbad8f4),cume*k*.79)
 }
 umidadeSolo.value=0;
 if(serrano()&&!sub)luzDoTempo();
 if(emPrimeira()){
  // A câmera já não está 38 blocos atrás do jogador.
  const fim=s.dentro?10.6:limiteVisual.value;
  cena.fog.near=fim*(sub?.42:.48);
  cena.fog.far=fim;
  if(sub)cena.fog.color.set(0x172039)
 }
 claroe.sort((a,b)=>a.d-b.d);
 lanternas.forEach((l,i)=>{
  const f=claroe[i];l.intensity=f?(sub?20:15-k*12)*(1+.105*sin(t*10+f.x)+.04*cos(t*17+f.z)):0;
  if(f){l.position.set(f.x,f.y+.21,f.z);l.color.set(f.cor)}
 });
 for(let i=usados;i<brilhos.length;i++)brilhos[i].visible=false;
 usados=0
}

// Medir em pixels físicos. Mudar o alvo da luz apenas na troca de faixa.
function ajustarSombra(){
 const lado=max(tela.width,tela.height),n=lado<=540?512:lado<=840?768:1024;
 const mapa=sol.shadow;
 if(mapa.mapSize.x===n)return;
 mapa.map?.dispose();mapa.map=null;
 mapa.mapSize.set(n,n)
}

// A câmera vê o chão mesmo quando a árvore que faz sombra fica atrás
// dela. Só excluir uma caixa se a luz também a projeta para fora.
const volumeDaVista=new T.Frustum(),raioSolar=new T.Vector3();
function sombraFora(caixa,planos,raio){
 for(const p of planos){
  const n=p.normal;
  if(n.dot(raio)>0)continue;
  vet.set(n.x>0?caixa.max.x:caixa.min.x,n.y>0?caixa.max.y:caixa.min.y,n.z>0?caixa.max.z:caixa.min.z);
  if(p.distanceToPoint(vet)<0)return true
 }
 return false
}
function enquadrarSetores(){
 volumeDaVista.setFromProjectionMatrix(temp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 raioSolar.subVectors(sol.target.position,sol.position);
 for(const m of setores.values()){
  m.visible=m.count>0&&!(emPrimeira()&&s.dentro);
  if(!m.visible)continue;
  if(!m.boundingBox){
   m.computeBoundingBox();
   // Folga para o vento, a oscilação do corte e o filtro de sombra.
   m.boundingBox.expandByScalar(1.15)
  }
  m.visible=!sombraFora(m.boundingBox,volumeDaVista.planes,raioSolar)
 }
}

// A copa continua opaca. Só se NÃO passar nenhuma amostra do herói no teste
// de profundidade da cena, compor o retrato em movimento com borda circular.
function criarVisor(){
 const heroi=iniciarLote(410),gl=render.getContext(),pendentes=[];
 let q=null,cobertura=null,segunda=false;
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
  gl.endQuery(gl.ANY_SAMPLES_PASSED);
  pendentes.push({q,mundo:s,sub:s.sub,dentro:s.dentro,x:s.x,y:s.y,z:s.z,revisao:revisaoTerreno,
   giro:cam.quaternion.clone(),zoom:cam.zoom,largura:cam.right,altura:cam.top,w:tela.width,h:tela.height});
  q=null
 };
 // A GPU responde depois do desenho. Nunca aplicar a cobertura de outra
 // vista, inclusive quando o jogador volta ao ângulo antigo em dois quadros.
 function vigente(a){
  return !emPrimeira()&&a.mundo===s&&a.sub===s.sub&&a.dentro===s.dentro&&a.revisao===revisaoTerreno&&
   abs(a.zoom-cam.zoom)<.002&&a.largura===cam.right&&a.altura===cam.top&&a.w===tela.width&&a.h===tela.height&&
   abs(a.giro.dot(cam.quaternion))>.9999999&&dist(a,s)<.19&&abs(a.y-s.y)<.19
 }
 function mostrar(){
  if(cobertura&&!vigente(cobertura))cobertura=null;
  while(pendentes.length){
   const a=pendentes[0];
   if(vigente(a)){
    if(!gl.getQueryParameter(a.q,gl.QUERY_RESULT_AVAILABLE))break;
    cobertura=gl.getQueryParameter(a.q,gl.QUERY_RESULT)?null:a
   }
   pendentes.shift();gl.deleteQuery(a.q)
  }
  render.render(cena,cam);
  if(!cobertura)return;
  segunda=true;
  const fundo=cena.background,sombra=render.shadowMap.autoUpdate,alpha=render.getClearAlpha();
  try{
   cena.background=null;render.shadowMap.autoUpdate=false;
   lupa.position.copy(cam.position);lupa.quaternion.copy(cam.quaternion);
   // O enquadramento de diálogo desloca o herói para fora do centro.
   const pos=vetorTela.set(s.x,s.y+1.06,s.z).project(cam);
   lupa.translateX(pos.x*cam.right/cam.zoom);lupa.translateY(pos.y*cam.top/cam.zoom);
   // A tela principal é opaca. No retrato o espaço ao redor do corpo
   // precisa de alfa zero para o disco preservar o cenário atrás dele.
   render.setRenderTarget(alvo);render.setClearAlpha(0);
   render.render(cena,lupa);render.setRenderTarget(null);
   disco.scale.set(1.85*cam.zoom/cam.right,1.85*cam.zoom/cam.top,1);
   disco.position.set(pos.x,pos.y,-1);
   render.autoClear=false;render.render(camada,frente)
  }finally{
   render.setRenderTarget(null);render.setClearAlpha(alpha);cena.background=fundo;render.shadowMap.autoUpdate=sombra;
   render.autoClear=true;segunda=false
  }
 }
 return {heroi,mostrar,get oculto(){return !!cobertura}}
}
const visor=criarVisor();
