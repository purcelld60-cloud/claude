// Elementos móveis do cenário. As posições do cardume são globais, sem saltos ao mover a câmera.
const Animacao=(()=>{
  const {sin,cos,atan2,hypot,abs,floor,min,max,PI}=Math;
  const {luz,oval,pincel,linha,sorte}=Paisagem;
  const quedas=[],passos=[];
  let ultimoPasso=0;
  function recife(c,cx,cy,w,h,t,tipo,noite){
    for(let u=floor((cx-150)/280);u<=(cx+w+150)/280;u++){
      for(let v=floor((cy-110)/245);v<=(cy+h+110)/245;v++){
        const r=u+v*117;
        for(let j=0;j<3;j++){
          const seed=70*r+j;
          const x=u*280+16+sorte(seed)*220+sin(t*.37+seed)*83;
          const y=v*245+26+sorte(7*seed)*187+cos(t*.52+seed)*18;
          if(x<cx-70||x>cx+w+70||y<cy-65||y>cy+h+55)continue;
          const especie=j!==0?0:noite?3:sorte(r*37)<.4?1:2;
          const tam=[18,63,36,55][especie],d=cos(t*.37+seed)<0?-1:1;
          if([-1,0,1].some(k=>tipo(floor((x+k*tam*.48)/16),floor(y/16))!=='mar'))continue;
          c.save();c.translate(x,y);
          c.globalAlpha=noite?.69:.57;
          if(noite&&especie===3)luz(c,0,0,43,'#79ffed9c');
          c.rotate(.18*sin(t*.77+seed));
          const idx=especie*4+floor(t*[7,5,3,4][especie]+abs(seed))%4;
          const alt=Arte.folhas.oceano.caixas[idx],alto=tam*alt[3]/alt[2];
          Arte.por(c,'oceano',idx,0,alto*.5,tam,d);
          c.restore();
          for(let n=0;n<3;n++){
            const f=(t*.65+n/3)%1;
            oval(c,x-(tam*.42+f*9)*d,y-f*9+3*sin(n+t),1.5-f,1.5-f,'#d3fffa80');
          }
        }
        const x=u*280+65+sorte(r*51)*180,y=v*245+57+sorte(r*67)*135;
        if(sorte(r)<.47&&tipo(floor(x/16),floor(y/16))==='mar'){
          c.save();c.globalAlpha=.38;Arte.por(c,'barcos',8,x,y,37+sorte(r*7)*37);c.restore();
        }
      }
    }
  }
  function passo(p,t,distancia,solo){
    if(distancia===ultimoPasso||distancia-ultimoPasso<.5||p.voando)return;
    ultimoPasso=distancia;
    if(passos.length>14)passos.shift();
    const ang=atan2(p.vy,p.vx),pe=floor(distancia*2)%2?3:-3;
    passos.push({x:p.x+sin(ang)*pe,y:p.y-cos(ang)*pe,t,ang,solo});
  }
  function marcas(c,t){
    const {o}=pincel(c);
    while(passos.length&&t-passos[0].t>.72)passos.shift();
    for(const a of passos){
      const f=(t-a.t)/.72;
      c.save();c.translate(a.x,a.y);c.globalAlpha=(1-f)*.74;
      if(a.solo==='mar')o(0,0,7+12*f,3+7*f,null,'#cfffff',1.2);
      else{
        c.rotate(a.ang);oval(c,0,0,3.5,1.7,'#673c2c72');
        for(let j=0;j<3;j++){
          oval(c,-4-f*12,cos(j*3+f*6)*f*6,1+f,1,a.solo==='terra'?'#cfec87':'#fff1bd');
        }
      }
      c.restore();
    }
  }
  function impacto(c,a,tempo,t){
    const {q}=pincel(c);
    c.save();c.translate(a.x,a.y);
    c.rotate(atan2(a.vy,a.vx));
    const fase=1-tempo;
    for(let i=0;i<3;i++){
      const f=(fase+i*.16)%1;
      c.globalAlpha=1-f;
      q('M-5 0 Q-21 '+(5*sin(t*16+i*3))+' -'+(12+23*f)+' 0',null,a.cor,3-i*.7);
    }
    if(a.modo==='papel'){
      c.rotate(t*20);
      q('M-6 -2L-2 -5 4 -4 6 0 2 5 -5 4Z','#fffcdf','#b98c67',1);
      q('M-5 -2L2 1 4 -4M-2 4L2 1',null,'#ae9ca2',1);
    }
    c.restore();
  }
  function ataque(c,p,etapa,cor,heroi){
    const {q}=pincel(c);
    c.save();c.translate(p.x,p.y-24);
    c.rotate(['e','se','s','sw','w','nw','n','ne'].indexOf(p.face)*PI*.25);
    if(heroi===2){
      luz(c,23,0,17,'#aaff61cd');
      for(let j=0;j<4;j++){c.translate(23,0);c.rotate(PI/2+etapa*.4);oval(c,7,0,4,1.4,'#ecffae');c.translate(-23,0)}
    }else {
      c.rotate((etapa-.48)*2.3);
      c.globalAlpha=sin(PI*etapa)*.95;
      q('M14 -35Q57 -16 34 20Q29 30 15 35Q49 0 14 -35Z',cor);
      q('M12 -37Q66 -5 19 34Q60 -3 12 -37Z','#fffceb');
      q('M15 -27Q39 -10 26 13',null,'#fff9d2aa',1.3);
    }
    c.restore();
  }
  function derrubar(a,t,folha,indice,tam,lado){
    if(quedas.length>=5)quedas.shift();
    quedas.push({...a,t,folha,indice,tam,lado});
  }
  function folhas(c,t){
    while(quedas.length&&t-quedas[0].t>1.25)quedas.shift();
    for(const a of quedas){
      const f=min(1,(t-a.t)/.57);
      if(f<1){
        c.save();c.translate(a.x,a.y);c.rotate(a.lado*(f*f*1.55-.05*sin(f*7)));
        c.globalAlpha=min(1,(1-f)*4);Arte.altura(c,a.folha,a.indice,0,0,a.tam);c.restore();
      }
      for(let j=0;j<23;j++){
        const d=min(1,(t-a.t)*(.8+sorte(j)*.8)),x=a.x+sin(j*74+d*4)*(13+d*26)+d*31*a.lado;
        const y=a.y-(1-d)*(45+30*sorte(91*j))-sin(d*PI)*17;
        c.save();c.translate(x,y);c.rotate(j+d*7);c.globalAlpha=1-d;
        oval(c,0,0,4,1.6,['#b4ed50','#ffb749','#4e9a32'][j%3]);c.restore();
      }
    }
  }
  function susto(c,b,seg){
    const {o,q}=pincel(c),d=b.lado;
    const f=min(1,max(0,(seg-.21)/.52)),altura=4*f*(1-f)*37;
    const fase=seg<.11?0:seg<.21?1:seg<.32?2:seg<.57?3:seg<.73?4:seg<.84?5:seg<1.53?6:7;
    const corrida=fase===6,passo=corrida?(seg-.84)*4.8:0;
    const quadro=corrida?[26,7,6,5][floor(passo*4)%4]:20+fase;
    const h=corrida?[18,19,17,15][floor(passo*4)%4]:[22,16,26,26,25,15,18,19][fase];
    c.save();c.translate(b.x,b.y);c.scale(d,1);
    o(0,1,11-altura*.12,2.6-altura*.035,'#18262b63');
    if(seg>.14&&seg<.62){
      const y=-h-altura;
      c.save();c.translate(4,y-2);
      q('M-1 -4L-3 -13Q0 -17 3 -13L1 -4Z','#fff383','#863817',.9);
      o(0,-1.5,1.45,1.45,'#fff383','#863817',.8);
      c.restore();
    }
    if(seg>.72&&seg<1.59){
      for(let j=0;j<5;j++){
        const u=((seg-.72)*3+j*.2)%1;
        c.globalAlpha=(1-u)*min(1,(seg-.72)*12);
        o(-6-u*29,-1-u*(3+j),2+u*3,1+u*2,'#fff1bb');
      }
      c.globalAlpha=1;
    }
    Arte.altura(c,'pets',quadro,0,-altura-sin(PI*(passo%1))*4,h);
    c.restore();
  }
  return {recife,passo,marcas,impacto,ataque,derrubar,folhas,susto};
})();
