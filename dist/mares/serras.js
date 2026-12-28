'use strict';
// Gerador 5. A chave do mundo determina tanto as dobras quanto as espécies.
const serrano=()=>s?.geracao===5;
function cordilheira(g,x,z,rio,costa){
 if([10,11,22].includes(g.b))return;
 const n=(e,k)=>campo(x,z,e,k),u=x+43*(n(91,310)-.5),v=z+37*(n(77,311)-.5);
 const crista=1-abs(campo(u,v,139,312)*2-1);
 const dobra=1-abs(campo(u,v,44,313)*2-1);
 const forte=rampa(.36,.86,n(177,314))*(1-.57*g.erosao);
 const contraforte=rampa(.17,.94,crista)*forte;
 const colinas=n(46,315)*n(29,316)*(1-g.erosao);
 const chapada=rampa(.48,.59,n(42,317))*rampa(.28,.78,forte);
 const falha=abs(campo(u,v,57,318)-.52);
 const ravina=rampa(.012,.073,falha)*.76+.24;
 const interior=rampa(.02,.16,costa),leito=mix(1,rampa(.02,.147,rio),rampa(.26,.49,g.erosao)*rampa(.71,.60,g.terra));
 // Bacia local com margem rasa. A lâmina do lago coincide com o nível do mar.
 const lago=n(36,319)+.075*colinas;
 if(lago<.085&&forte<.18){g.y=-.52;g.b=22;return}
 const baixo=forte<.18?rampa(.09,.17,lago):1;
 let h=(.45+1.35*n(53,320)+6*colinas+contraforte*(29+26*dobra+6*n(19,321))+chapada*9)*interior*leito*ravina*baixo;
 if(s.cidades){
  const c=centro(regiaoDe(x,z)),d=hypot(x-c.x,z-c.z);
  // Proteger acessos sem nivelar o trajeto entre vilas.
  h=mix(.43,h,rampa(18,56,d)*rampa(2,19,hypot(x-c.x+41,z-c.z)))
 }
 g.y=.25*round(max(.25,h)*4);
 if(h>19+12*g.calor)g.b=8;
 else if(h>10&&dobra>.58||h>15)g.b=7;
 else if(h>6&&g.umidade>.46)g.b=6;
 else if(h<3&&g.erosao>.55&&g.umidade<.64&&g.calor>.3)g.b=g.mata>.72?12:0;
 g.riacho=h>1&&g.umidade>.4&&abs(campo(u,v,58,322)-.5)<.015
}
function quedaDagua(a){
 const {x,y,z}=a;
 cubo(x,y+.034,z,1,.06,1,0x3eafc9,12);
 for(const [u,v] of viz4){
  const q=terreno(x+u,z+v),h=y-q.y;
  if(h<.24||(!q.riacho&&!q.agua))continue;
  cubo(x+.52*u,y-h/2+.03,z+.52*v,u?.09:.96,h+.08,v?.09:.96,0x57c6df,12);
  cubo(x+.62*u,q.y+.09,z+.62*v,u?.28:.88,.12,v?.28:.88,0xb2ffff,14)
 }
}


// A sola, a bacia e o alto da cabeça seguem a escala de pessoa().
const estatura=2.22,degrauLivre=estatura*.15,saltoLivre=estatura*.5;
const apoios=[[0,0],[-.153,-.153],[.153,-.153],[-.153,.153],[.153,.153]];
function passagem(x,z){
 const origem=cel(s.x,s.z);
 const limite=origem.agua?.25:mov.ar?min(mov.base+saltoLivre,s.y+.012):min(s.y+.36,origem.y+degrauLivre);
 for(const [dx,dz] of apoios){
  const a=cel(x+dx,z+dz);
  if(a.parede||a.y>limite+.001&&!a.agua||a.teto<max(a.y,s.y)+estatura)return false
 }
 return true
}
function bordaLivre(p){
 // Verificar o volume varrido, inclusive os cantos e o teto sobre a decolagem.
 for(let j=0;j<=10;j++)for(const [dx,dz] of apoios){
  const x=mix(p.x,p.alvo.x,j/10)+dx,z=mix(p.z,p.alvo.z,j/10)+dz,a=cel(x,z);
  if(a.agua||ocupado(x,z)||a.y>p.alvo.y+.01||a.teto<p.alvo.y+estatura+.075)return false
 }
 return cel(p.alvo.x,p.alvo.z).y===p.alvo.y
}
function tentarBorda(ang){
 const base=cel(s.x,s.z);
 for(let i=1;i<=11;i++){
  const a=cel(s.x+.09*i*sin(ang),s.z+.09*i*cos(ang));
  if(a===base)continue;
  const h=a.y-base.y;
  if(a.parede||a.agua||h<=saltoLivre||dist(a,s)>1.21)return false;
  const p={x:s.x,z:s.z,y:s.y,alvo:a,t:0,duracao:.39+.064*h};
  if(h>estatura||!bordaLivre(p)){
   gestos.frustrado=.41;somCurto('pedra');return false
  }
  mov.borda=p;mov.fila=null;encarar(a);gestos.acao=null;gestos.guarda=gestos.carga=0;
  somCurto('vento');salpico(s,'poeira',4,.04);return true
 }
 return false
}
function trepar(dt){
 const p=mov.borda,ant=p.t;
 p.t=min(1,ant+dt/p.duracao);
 const f=p.t,g=gestos;
 if(!bordaLivre(p)){
  s.x=p.x;s.z=p.z;s.y=p.y;mov.borda=null;g.trepa=0;g.frustrado=.4;return
 }
 const subir=.3*rampa(0,.24,f)+.7*rampa(.24,.67,f);
 const passar=rampa(.65,.98,f);
 s.y=mix(p.y,p.alvo.y,subir)+.07*sin(PI*passar);
 s.x=mix(p.x,p.alvo.x,passar);s.z=mix(p.z,p.alvo.z,passar);
 if(ant<.25&&f>=.25){somCurto('pedra');salpico(p.alvo,'poeira',3,.03)}
 g.trepa=f;g.apoio=.23*rampa(.62,.9,f);g.acel=0;g.ar=0;
 vel=0;moverCapa(dt);
 if(f>=1){
  mov.borda=null;g.trepa=0;mov.apoio=.39;mov.vx=mov.vz=0;
  atualizarCamada();somCurto('madeira');salpico(s,'poeira',6,.02)
 }
}

