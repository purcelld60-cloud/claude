'use strict';
// O relógio de simulação rege eventos de contato, mesmo quando a renderização perde um quadro.
const rampa=(a,b,x)=>{const p=limita((x-a)/(b-a),0,1);return p*p*(3-2*p)};
const curvaAng=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
const gestos={};
function resetarGestos(){
 Object.assign(gestos,{rumo:s.ang,vel:0,virar:0,nado:0,ferido:0,guarda:0,defesa:0,rebater:0,carga:0,
  fase:0,oficio:null,humor:0,olhar:0,passada:0,espada:0,emPunho:0,ofegante:0,abalo:0,
  poeira:0,espirrar:0,sons:[],pegadas:[],minerar:0,flash:0,frio:0,submerso:molhado(),acao:null})
}
function gesto(tipo,duracao,alvo=null){
 gestos.acao={tipo,duracao,t:0,alvo}
}
function sacada(seg=2.6){gestos.emPunho=seg;s.item='espada'}
function guardar(){
 if(ataque||forja>0||molhado())return;
 if(gestos.emPunho>0)gestos.emPunho=0;else sacada(12)
}
function examinar(){
 if(ataque||forja>0||molhado())return;
 sacada(3);gestos.olhar=1.75;gesto('inspecao',1.75)
}
function proteger(){
 if(ataque||forja>0||molhado()||esquiva>0||gestos.defesa>0)return;
 sacada();gestos.defesa=1.12;gestos.guarda=1;gestos.carga=0;gestos.olhar=0
}
function carregarGolpe(){
 if(ataque||recarga>0||forja>0||molhado()||esquiva>0||gestos.guarda||gestos.carga)return;
 sacada();gestos.carga=.001;gestos.olhar=0
}
function soltarGolpe(){
 if(!gestos.carga)return;
 const carga=min(1,gestos.carga/.92);
 gestos.carga=0;
 if(ataque||molhado()||forja>0||esquiva>0||$('painel').open)return;
 ataque={tipo:2,item:'espada',ang:s.ang,duracao:.65+.27*carga,f:0,carga};
 recarga=ataque.duracao;sacada()
}
function defender(n){
 if(gestos.guarda<=0||molhado())return n;
 const perfeito=gestos.defesa>.83;
 if(perfeito)gestos.rebater=.94;
 impacto(s,'metal',perfeito?'CLANG!':'',1.38);
 return perfeito?0:Math.ceil(n*.3)
}
function ajustarContato(a){
 if(!a||s.barco||molhado())return;
 const d=dist(a,s);
 // Só encostar quando o caminho entre os pés e a bancada está livre.
 if(d>1.35){
  const x=s.x+sin(s.ang)*min(.065,d-1.35),z=s.z+cos(s.ang)*min(.065,d-1.35);
  if(!ocupado(x,z)&&!cel(x,z).agua){s.x=x;s.z=z}
 }
}
const etapas=['Alimentar a fornalha','Aquecer','Pegar com a tenaz','Apoiar na bigorna','Empunhar o martelo',
 'Martelar','Moldar a lâmina','Resfriar','Afiar','Examinar'];
function trabalhar(a,k){
 const metal=['espada','colete','picareta'].includes(k),primeira=!s.oficios[k];
 forja=metal?(primeira?6.8:3.25):1.35;
 mesa=a;gestos.oficio={k,metal,duracao:forja,f:0,batida:0};s.oficios[k]=true;
 gestos.guarda=gestos.carga=gestos.olhar=0;gestos.acao=null;gestos.emPunho=0;
 encarar(a)
}
function faseForja(f){
 const marcos=[0,.1,.22,.3,.39,.45,.57,.7,.79,.9];
 let i=0;while(i<9&&f>=marcos[i+1])i++;
 return i
}
function avancarOficio(dt){
 const o=gestos.oficio;if(!o)return;
 const ant=o.f;o.f=limita(1-forja/o.duracao,0,1);
 if(o.f<.32)ajustarContato(mesa);
 if(o.metal){
  for(const [f,tipo,letreiro] of [[.1,'brasa',''],[.33,'metal',''],[.49,'metal','CLANG!'],[.58,'metal',''],[.67,'metal','TUM!'],[.74,'vapor','TSSS!'],[.84,'pedra','']]){
   if(ant<f&&o.f>=f){
    const pos=postoForja(tipo==='vapor'?'tina':tipo==='brasa'?'fogo':'bigorna');
    impacto(pos,tipo,letreiro,pos.h);if(tipo==='metal')o.batida++
   }
  }
 }else if(ant<.57&&o.f>=.57)impacto(mesa,o.k==='bolo'?'vapor':'madeira','',1.09);
 if(forja<=0){
  gestos.oficio=null;gestos.humor=1.2;
  if(o.k==='espada'){sacada();gestos.olhar=1.1}
  balao(s,'✦','#fff0a3',2.47)
 }
}
function postoForja(tipo){
 // A ancoragem usa a orientação fixa da bancada, não a da câmera.
 const [dx,dz,h]=({tina:[.93,.07,.81],bigorna:[.4,0,1.32],fogo:[-.55,-.23,1.31]})[tipo];
 return {x:mesa.x+dx,z:mesa.z+dz,h}
}
function pulsoMartelo(f){
 let maior=0;
 for(const n of [.49,.58,.67])maior=max(maior,rampa(n-.041,n,f)*(1-rampa(n,n+.047,f)));
 return maior
}
function atualizarGestos(dt,andou){
 const g=gestos;
 if(g.espirrar>0){
  g.espirrar-=dt;
  if(g.espirrar<=0&&!ataque&&!chefao&&forja<=0&&!molhado()&&!bichos.some(b=>dist(s,b)<5)){
   gesto('espirro',.61);balao(s,'ATCHIM!','#fbe193',2.52);somCurto('vento');salpico(s,'vapor',4,1.76)
  }
 }
 for(const k of ['ferido','defesa','rebater','olhar','humor','emPunho','abalo','flash','frio'])g[k]=max(0,g[k]-dt);
 if(g.acao&&(g.acao.t+=dt)>=g.acao.duracao)g.acao=null;
 if(g.guarda&&g.defesa<.4)g.guarda=0;
 if(g.carga){g.carga+=dt;if(g.carga>=1.48)soltarGolpe()}
 if(g.guarda||g.carga||ataque?.item==='espada')g.emPunho=2.6;
 g.espada=limita(g.espada+(g.emPunho>0?5:-3)*dt,0,1);
 const v=andou>.0001&&!s.barco?vel:0;
 g.vel=mix(g.vel,v,1-Math.exp(-dt*13));
 const direcao=ataque?.ang??s.ang;
 g.virar=limita(atan2(sin(direcao-g.rumo),cos(direcao-g.rumo)),-.68,.68);
 g.rumo=curvaAng(g.rumo,direcao,1-Math.exp(-dt*(ataque?36:17)));
 g.ofegante=limita(g.ofegante+(v>.9?.09:-.14)*dt,0,1);
 const agua=molhado()&&!s.barco;
 if(agua!==g.submerso){
  g.submerso=agua;
  if(agua){g.guarda=g.carga=0;impacto(s,'agua','SPLASH!',.08)}
 }
 g.nado=mix(g.nado,agua?1:0,1-Math.exp(-dt*9));
 if(!s.barco){
  const antes=floor(passo/PI);
  passo+=andou*(agua?2.46:v>.88?2.97:3.73);
  if(floor(passo/PI)!==antes&&andou>.001){
   const solo=cel(s.x,s.z);
   if(agua)salpico(s,'agua',4,.08);
   else{
    if(v>.88)salpico(s,solo.tipo==='grama'?'folha':'poeira',4,.07);
    if(solo.tipo==='areia'||solo.tipo==='trilha'){
     const d=antes%2?.16:-.16;
     g.pegadas.push({x:s.x+d*cos(s.ang),z:s.z-d*sin(s.ang),h:solo.y+.014,ang:s.ang,vida:3});
     if(g.pegadas.length>18)g.pegadas.shift()
    }
   }
  }
 }
 if(!s.sub&&localAtual()===3&&!agua&&!g.frio){salpico(s,'vapor',3,1.76);g.frio=2.3}
 if(ataque?.recurso&&ataque.f<.42)ajustarContato(ataque.recurso);
 avancarOficio(dt);
 for(const p of g.pegadas)p.vida-=dt;
 while(g.pegadas.length&&g.pegadas[0].vida<=0)g.pegadas.shift();
 for(const p of g.sons)p.t+=dt;
 g.sons=g.sons.filter(a=>a.t<.82)
}
const residuos={
 madeira:[0xfdb952,0xcd7437],pedra:[0xa4aabc,0x636f81],metal:[0xffef80,0xff782e],cristal:[0xcaffff,0x5dddea],
 brasa:[0xffb139,0xff6426],agua:[0x66fafa,0xb9eaff],vapor:[0xd3edf0,0xc3e3de],folha:[0xabc853,0x618d32],poeira:[0xe5bb86,0xe7cfaa],golpe:[0xff7140,0xffd871]
};
function salpico(a,tipo,q,h){
 const z=cel(a.x,a.z),tons=residuos[tipo]||residuos.poeira;
 const altura=z.agua?-.22:z.y;
 for(let i=0;i<q&&partes.length<110;i++){
  const ang=i*2.39+s.tempo,v=.47+i%5*.31,vapor=tipo==='vapor';
  partes.push({x:a.x,y:altura+h,z:a.z,vx:sin(ang)*v*(vapor?.24:1),vz:cos(ang)*v*(vapor?.24:1),vy:vapor?.7:1.05+i%4*.51,
   t:vapor?.86:.28+(i%3)*.075,tom:tons[i%2],tipo})
 }
}
function balao(a,txt,cor,h){
 const lista=gestos.sons;
 if(!txt||lista.length>=3||lista.some(b=>b.t<.27||b.txt===txt))return;
 const q=cel(a.x,a.z);
 lista.push({x:a.x,z:a.z,h:(q.agua?-.22:q.y)+h,t:0,txt,cor})
}
let audioEfeito=null;
function iniciarSom(){
 if(!window.AudioContext||s?.mudo)return;
 try{audioEfeito??=new window.AudioContext();if(audioEfeito.state==='suspended')audioEfeito.resume().catch(()=>{})}catch{}
}
addEventListener('pointerdown',iniciarSom);addEventListener('keydown',iniciarSom);
function somCurto(tipo){
 const ctx=audioEfeito;
 if(!ctx||ctx.state!=='running'||s.mudo)return;
 const [freq,dur,ruido,misto]=({metal:[1100,.26,.09,2.64],pedra:[192,.12,.6,1.7],cristal:[1660,.28,.04,1.49],madeira:[117,.14,.26,2.2],
  agua:[530,.26,.83,1.3],vapor:[2800,.39,1,1],vento:[210,.16,.96,1],brasa:[133,.19,.67,2],golpe:[91,.17,.41,1.4]})[tipo]||[110,.14,.5,2];
 const n=floor(ctx.sampleRate*dur),buffer=ctx.createBuffer(1,n,ctx.sampleRate),canal=buffer.getChannelData(0);
 let som=0;
 for(let j=0;j<n;j++){
  const t=j/n,f=2*PI*freq*t*dur*(tipo==='golpe'?1-t*.38:1);
  som=mix(som,Math.random()*2-1,tipo==='metal'?.95:.35);
  canal[j]=.21*min(1,t*80)*pow(1-t,3)*(ruido*som+(1-ruido)*(.72*sin(f)+.28*sin(f*misto)))
 }
 const src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);src.start()
}
function impacto(a,tipo,txt,h){
 salpico(a,tipo,13,h);somCurto(tipo);balao(a,txt,tipo==='agua'?'#7cfcff':'#ffde72',h+.66);
 if(tipo==='metal'||tipo==='golpe')gestos.abalo=.105
}

function vigilia(dt){
 const perto=dist(s,centro(localAtual()))<10;
 if(hora()>=6&&hora()<19){bichos=[];riscos=[];return}
 if(perto||molhado()){riscos=[];bichos=bichos.filter(b=>dist(b,s)>6);return}
 if(!bichos.length&&(gestos.proxima??0)<s.tempo){
  gestos.proxima=s.tempo+14;
  for(let j=0;j<18&&bichos.length<2;j++){
   const a=j*2.4+s.seed,local=cel(s.x+6.4*sin(a),s.z+6.4*cos(a));
   if(local.agua||local.obj||ocupado(local.x,local.z)||dist(local,centro(local.i))<11)continue;
   inimigo(local.x,local.z,j,false);bichos[bichos.length-1].noturno=true;
   if(bichos.length===1)balao(local,'GRRR…','#acffbc',2.4)
  }
 }
 bichos=bichos.filter(b=>dist(b,s)<17);
 combater(dt)
}
function sombraDoCacau(b,t){
 const y=cel(b.x,b.z).y,queda=pow(max(0,cos(t*1.22+b.id)),30);
 local(b.x,y+.85-.26*queda,b.z,.18+queda*.81,b.ang,.09*sin(b.passo),()=>{
  cubo(0,.05,0,.65,.79,.46,0x472744,5);
  for(let d of [-1,1]){
   cubo(.159*d,-.55,0,.27,.62,.31,0x23374a,8,sin(b.passo)*d*.67);
   cubo(.43*d,.03,.27,.217,.27,.85,0x574060,5,.2+sin(t*4+d)*.15);
   cubo(.44*d,.07,.72,.236,.24,.18,0x7ec07b,7);
   cubo(.16*d,.61,.327,.17,.078,.061,0x53ff9f,14,0,0,d*.28);
   cubo(.25*d,1,0,.37,.29,.29,0x4baf79,7,0,0,d*.52)
  }
  cubo(0,.61,0,.71,.63,.65,0x381e3b,5);
  cubo(0,.48,.334,.21,.045,.052,0x69eeb3,14)
 })
}
function efeitoForja(t,luz){
 const o=gestos.oficio;
 if(!o)return;
 const y=cel(mesa.x,mesa.z).y;
 const f=o.f,b=cubo;
 if(!o.metal){
  b(mesa.x-.35,y+1.12,mesa.z,.47,.13+.1*sin(f*PI),.33,o.k==='bolo'?0xb95623:ouro,6);
  return
 }
 local(mesa.x,y,mesa.z,0,0,0,()=>{
  b(-.55,1.22,-.23,.64,.56,.61,0x4b4859,11);
  b(-.55,1.26,.087,.47,.29,.036,0xff7632,14);
  b(.93,.42,.07,.47,.82,.64,couro,6);b(.93,.84,.07,.43,.055,.58,0x49c9ea,12);
  b(-.55,1.56,-.23,.49,.13,.45,ferro,4);
  const x=mix(-.55,.4,rampa(.22,.35,f))+.53*rampa(.69,.73,f)-.53*rampa(.79,.86,f);
  const h=1.36+.43*sin(PI*rampa(.21,.35,f))-.57*rampa(.69,.74,f)+.57*rampa(.79,.85,f);
  const quente=f>.13&&f<.75;
  if(f<.92){
   const alonga=rampa(.46,.69,f);
   b(x,h,.08,.24-alonga*.098,.135-alonga*.054,.33+alonga*.47,quente?0xff943a:aco,quente?14:9);
   if(f>.22&&f<.39)for(let d of [-1,1])b(x+d*.12,h+.06,.32,.052,.047,.64,ferro,9,0,-d*.18)
  }
 });
 luz(mesa.x-.55,y+1.51,mesa.z,0xff6609,1.2+sin(t*18)*.22)
}
function detalhes(t,luz){
 efeitoForja(t,luz);
 for(const p of gestos.pegadas)cubo(p.x,p.h,p.z,.148,.022,.23*min(1,p.vida),0xab734b,3,0,p.ang);
 for(let x=round(s.x)-3;x<=round(s.x)+3;x++)for(let z=round(s.z)-3;z<=round(s.z)+3;z++){
  const a=cel(x,z);
  if(!a.hp||!a.total)continue;
  const tronco=a.obj==='arvore',r=tronco?.231:.427;
  for(let j=0;j<(a.total-a.hp)*3;j++){
   const y=a.y+(tronco?1:.48)-j*.052;
   cubo(x+r,y,z+.033*sin(j),.027,.113,.035,0x302339,0,j%2?.72:-.61);
   cubo(x+.033*sin(j),y,z+r,.035,.113,.027,0x302339,0,0,0,j%2?.72:-.61)
  }
 }
}
function letras(){
 const lista=gestos.sons,painel=$('quadrinhos');
 while(painel.childElementCount>lista.length)painel.lastChild.remove();
 lista.forEach((a,j)=>{
  const p=vetorTela.set(a.x,a.h+a.t*1.24,a.z).project(cam);
  const e=painel.children[j]||painel.appendChild(document.createElement('span'));
  e.textContent=a.txt;
  Object.assign(e.style,{color:a.cor,left:(p.x+1)*50+'%',top:(1-p.y)*50+'%',opacity:1-rampa(.48,.82,a.t),
   transform:'translate(-50%,-50%) rotate(-9deg) scale('+(.7+.31*rampa(0,.11,a.t)+.19*sin(a.t*23)*max(0,1-a.t*3))+')'})
 })
}
