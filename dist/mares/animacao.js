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
          Arte.animar(c,'mar',especie,t*[1.9,1.25,.72,.88][especie]+seed,0,tam*.59,tam*1.18,d);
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
    if(distancia===ultimoPasso||distancia-ultimoPasso<.5)return;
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
    const corrida=seg>=.84&&seg<1.53;
    c.save();c.translate(b.x,b.y);c.scale(d,1);
    o(0,1,11-altura*.12,2.6-altura*.035,'#18262b63');
    if(seg>.14&&seg<.62){
      const y=-(seg<.21?16:26)-altura;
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
    if(corrida)Arte.animar(c,'pet',1,(seg-.84)*4.8,0,4,34);
    else if(Arte.folhas.pets.img.naturalWidth){
      if(seg<.84){
        // Antecipação, impulso, arco do salto e compressão na chegada.
        Arte.ciclo(c,'gato/susto',seg/.84,0,-altura,48,1,(a,u)=>{
          const tempo=u*.84;
          const pose=tempo<.11?0:tempo<.21?1:tempo<.32?2:tempo<.57?3:tempo<.73?4:5;
          const voo=min(1,max(0,(tempo-.21)/.52));
          const comprime=tempo<.21?sin(PI*tempo/.21):tempo>.73?sin(PI*(tempo-.73)/.11):0;
          const estica=1-.14*comprime+.08*sin(3*PI*voo);
          a.rotate(.24*(voo-.5)-.08*sin(2*PI*u));
          a.scale(1/estica,estica);
          Arte.altura(a,'pets',20+pose,0,0,[22,18,26,26,25,17][pose]*128/48);
        },24);
      }else{
        Arte.ciclo(c,'gato/espiada',(seg-1.53)/.43,0,0,48,1,(a,u)=>{
          a.rotate(.13*cos(PI*u));a.scale(1,1+.08*sin(PI*u*2));
          Arte.altura(a,'pets',27,0,0,51);
        });
      }
    }
    c.restore();
  }
  function sarue(c,b,p,t){
    const costas=b.mov&&p.y<b.y&&abs(p.x-b.x)<abs(p.y-b.y)*.46;
    const salto=costas?abs(sin(b.passo*PI*3.6))*4:0;
    oval(c,b.x,b.y,10-salto*.55,2.5,'#112b3a55');
    if(b.mov&&!costas)Arte.animar(c,'pet',5,b.passo*2.15,b.x,b.y+4,32,b.d);
    else Arte.repouso(c,'pets',costas?42:sin(t*1.6)>.62?43:40,b.x,b.y-salto,22,b.d,t);
  }
  // A braçada alterna entrada, puxada e recuperação. O tronco se mantém na linha da água.
  function nadar(c,j,p,t,ciclo){
    const vel=hypot(p.vx,p.vy),mov=vel>1;
    if(!Arte.folhas.paladino.img.naturalWidth)return;
    const face=p.face;
    const fase=mov?ciclo:t*.35;
    // Cada ângulo tem 20 fases de braçada e 20 de flutuação.
    Arte.ciclo(c,'nado/'+j+face+mov,fase,p.x,p.y+27,78,1,(a,f)=>{
      a.translate(0,-44);a.scale(1.6,1.6);
      bracada(a,j,face,mov,f);
    },20);
    for(let k=0;k<3;k++){
      const u=(t*(mov?1.35:.6)+k/3)%1,d=mov?u*30:0;
      c.save();c.globalAlpha=.64*(1-u);
      pincel(c).o(p.x-p.vx/max(1,vel)*d,p.y-p.vy/max(1,vel)*d,12+u*17,3+7*u,null,'#c6fafa',1.5);
      c.restore();
    }
  }
  function bracada(c,j,face,mov,ciclo){
    const {q,o}=pincel(c);
    const rumo=Armaduras.rumos.indexOf(face),dir=(2-rumo)*PI/4;
    const fase=ciclo*2*PI,balanco=sin(2*fase);
    const largura=[32,29,35][j];
    const dx=cos(dir),dy=sin(dir);
    c.save();c.translate(0,mov?0:1.25*cos(fase));
    o(0,0,16,5,'#054b6659');
    function braco(l){
      const a=fase+(l===1?PI:0),recupera=max(0,-sin(a));
      const alcance=mov?15*cos(a):4+sin(a)*2,abertura=mov?12+sin(a)*5:13+cos(a)*2;
      const x=dx*alcance-dy*l*abertura,y=dy*alcance*.81+dx*l*abertura*.61;
      const u=-dy*l*10,v=dx*l*6-5;
      const xo=(x+u)/2-dy*l*5,yo=(y+v)/2+dx*l*3-(mov?8*recupera:0);
      c.save();
      c.globalAlpha=mov?.58+.42*recupera:.65;
      c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(xo,yo,x,y-2);
      c.lineWidth=5.5;c.strokeStyle=['#673719','#2a524d','#673378'][j];c.stroke();
      c.lineWidth=2.7;c.strokeStyle='#ddb277';c.stroke();
      o(x,y-2,2.7,2.2,'#f9c490','#723d22',.68);
      c.restore();
      if(mov){
        const f=((ciclo+(l===1?.5:0))%1);
        o(x,y,4+2*sin(a),1.5,null,'#e6ffffbd',1);
        if(f<.34)for(let k=1;k<=3;k++){
          const z=f/.34;
          o(x+l*k*z*3,y-sin(z*PI)*(3+k*2),1.4-z,1.7-z,'#e9ffff');
        }
      }
    }
    const longe=dx>=0?-1:1;braco(longe);
    const indice=170+5*j+min(rumo,8-rumo);
    Arte.por(c,'paladino',indice,0,3+balanco*1.25,largura,rumo>4?-1:1);
    braco(-longe);
    q('M-14 0Q-8 4 0 2Q8 5 14 -1',null,'#f4ffffba',1.3);
    c.restore();
  }
  // Caleb alterna roscas com os halteres e ergue os dois durante a prova.
  function caleb(c,x,y,t,torcida){
    Arte.ciclo(c,'caleb/'+torcida,t*(torcida?1.12:.62),x,y,83,1,(a,f)=>{
      const {q,o,r,g}=pincel(a);
      const ritmo=2*PI*f,flexao=sin(ritmo),alto=-37+2.5*cos(ritmo*2);
      const linha='#452234',ouro='#ffdd76';
      const pele=g(-74,-41,'#f8bd8c','#ffe1be','#e99059');
      const metal=g(-13,7,'#eeeafa','#7794bd','#294067','#111833');
      for(const d of [-1,1]){
        a.save();a.scale(d,1);
        a.translate(10,0);
        q('M-8 '+(alto+1)+' L6 '+(alto-1)+' Q11 -23 7 -16 L8 -3 -5 -3 -6 -23Z',g(alto,-4,'#43293a','#76504a','#2c2339'),linha,2);
        q('M-5 -20L7 -17 9 -8 14 -6 Q18 0 13 0H-6Z',g(-21,0,'#552d31','#c56d36','#51273a'),linha,2);
        q('M-5 -17L7 -15 M-4 -12L7 -10M-4 -3L14 -3',null,ouro,1.5);
        a.restore();
      }
      a.save();a.translate(0,alto);
      q('M-11 -31Q0 -37 11 -31L24 -24 15 3 19 9 0 6 -18 10 -14 0 -24 -24Z',g(-32,6,'#fff08a','#fcaf3e','#c56a38','#79222a'),linha,2);
      q('M-20 -20L-12 -25 -1 -12 12 -25 20 -21 15 -6 1 -1 -15 -5Z','#214462',linha,1.5);
      q('M-17 -19L0 -9 17 -19M-11 -9L0 -4 11 -9',null,ouro,1.6);
      r(-16,-2,32,6,2,'#693334',linha,1.2);r(-5,-4,10,9,2,ouro,linha,1.2);
      o(0,0,2.8,3,'#27b9ba','#fff3b5',1);
      for(const d of [-1,1]){
        a.save();a.scale(d,1);
        const força=torcida?flexao:d*flexao;
        const cotovelo=torcida?35+3*força:26+3*força;
        const h=torcida?-27-7*força:-10-3*força;
        const ang=torcida?1.29+força*.34:.45+força*1.05;
        q('M16 -25Q26 -33 32 -20L'+(cotovelo+5)+' '+h+'Q'+cotovelo+' '+(h+11)+' '+(cotovelo-6)+' '+h+'Z',pele,linha,1.6);
        o(21,-23,9,8,g(-31,-15,'#ffe994','#dd7931','#83322d'),linha,1.5);
        q('M14 -21Q22 -26 30 -20',null,ouro,1.6);
        a.translate(cotovelo,h);a.rotate(-ang);
        r(-5,-6,19,12,6,g(-6,5,'#fff1c7','#f4ba8a','#c46b47'),linha,1.5);
        r(7,-7,7,14,2,'#324968',linha,1.2);r(11,-7,2,14,1,ouro);
        a.translate(18,0);a.rotate(ang*.68);
        r(-10,-2,21,4,1,'#ffdf86',linha,1);
        for(const k of [-11,7]){
          r(k,-9,5,18,2,metal,linha,1.3);
          r(k+1,-6,1.5,11,1,'#fff5b5');
        }
        r(-5,-5,10,10,3,'#a94b2c',linha,1.6);
        q('M-3 -1L-2 2M1 -2L2 2',null,'#ffc576',1);
        a.restore();
      }
      a.translate(0,-43+1.7*sin(ritmo+.3));a.rotate(.057*flexao);
      o(0,0,19,19,g(-19,19,'#b6613c','#ffdaba','#ffb787'),linha,1.8);
      for(const d of [-1,1]){
        a.save();a.scale(d,1);
        o(18,4,3.8,4.6,'#f8ae7b',linha,1);
        q('M4 3 Q7 -1 13 2 Q11 9 5 7Z','#fff7ed');
        if(f<.94){
          o(8,4,3.3,4.4,g(0,8,'#3a1720','#874325','#ffbf42'),linha,.95);
          o(7,2.4,1.3,1.4,'white');
        }
        q(f<.94?'M3 3Q7 -1 14 1':'M4 5Q9 2 14 4',null,linha,1.75);
        q('M3 0Q7 -5 14 -4L7 -3Z','#8d401b','#7b361c',1);
        q('M12 8L15 7',null,'#ed7555',1.6);a.restore();
      }
      q('M-6 11Q0 13 7 10Q2 20 -6 11Z','#fffef2',linha,1);
      q('M-18 6L-22 -5 -20 -11 -25 -10Q-24 -18 -13 -20L-17 -25 -5 -23Q6 -33 12 -28L7 -23Q18 -24 23 -17L17 -16Q24 -12 19 4L14 -9Q9 -11 7 -14L1 -6 -1 -12Q-6 -5 -14 -4L-12 -10Z',
        g(-29,3,'#fff5ad','#ffdc65','#e39234','#8b361a'),linha,1.6);
      q('M-18 -15Q-9 -23 3 -24L-5 -20 13 -21Q3 -19 -2 -16L-2 -19Z','#fff8bf');
      q('M-17 -8L-9 -15 -10 -10M3 -11L8 -17 16 -11',null,'#b7602c',1.4);
      a.restore();
    },20);
  }
  // O tronco acompanha a curva do salto. A cauda e as nadadeiras têm impulsos defasados.
  function golfinho(c,x,y,lado,f,tam=86){
    const {o}=pincel(c),alpha=c.globalAlpha;
    const a=2*PI*f,h=max(0,-cos(a)),z=h*39*tam/86;
    c.save();c.translate(x,y);c.scale(tam/86,tam/86);
    o(0,1,22-h*6,5,'#0743706b');
    for(let k=0;k<3;k++){
      const p=(f*2+k/3)%1;
      c.globalAlpha=alpha*(1-p)*.75;
      o(-lado*(10+p*18),3,10+24*p,3+p*8,null,'#b6faff',1.6);
    }
    c.restore();
    c.save();c.globalAlpha=alpha*(.25+.75*min(1,h*4));
    Arte.ciclo(c,'boto',f,x,y-z+tam*.336,tam,lado,(b,etapa)=>{
      const {q,o,g}=pincel(b);
      const t=etapa*2*PI,batida=sin(t+.66),fim=batida*10;
      const azul='#11335a',claro='#7cfafa',borda='#215478';
      b.translate(0,-43);b.rotate(-sin(t)*.56);
      // Nadadeira do lado oposto e barbatana dorsal.
      q('M8 2Q-5 11 -9 20Q4 21 17 5',borda,azul,1.3);
      q('M-20 -6Q-9 -15 -19 -27Q-5 -26 2 -11',g(-28,-9,claro,'#1886bf','#234073'),azul,1.7);
      b.save();b.translate(-40,fim);b.rotate(-.31*cos(t));
      q('M5 1Q-6 -12 -18 -10Q-14 -1 -9 1L-11 3Q-17 5 -16 12Q-1 11 5 1',g(-11,10,claro,'#3468ac',claro),azul,1.7);
      q('M-13 -8L-4 -3M-12 9L-4 4',null,'#a5fbfe',1.5);b.restore();
      const dos='M-41 '+(fim-3)+' C-28 '+(fim-1)+' -22 -15 7 -16 C27 -19 33 -10 35 -4 L46 -3 Q55 2 42 6 C31 9 25 18 1 13 C-21 9 -28 '+(fim+3)+' -41 '+(fim+3)+'Z';
      q(dos,g(-17,14,'#b3ffff','#46d4e3','#198dc8','#364a91'),azul,1.8);
      b.save();b.clip(new Path2D(dos));
      q('M-31 4Q-9 13 9 3Q17 -2 31 1L54 -1V23H-35Z',g(0,16,'#fffdec','#b6f7ff'));
      q('M-12 -10Q12 -18 25 -12Q12 -12 4 -9Z','#e4ffff');
      q('M29 2Q35 7 50 1',null,azul,1.4);
      for(let i=0;i<5;i++)o(-19+i*6,-3+sin(i)*2,1.5,1.2,'#9bffed');
      b.restore();
      b.save();b.translate(9,5);b.rotate(.44*batida);
      q('M-6 -2Q-10 7 -21 15Q-11 19 4 5Q7 0 3 -1',g(-2,15,'#56d7ed','#336caa','#193974'),azul,1.55);
      q('M-6 3L-15 13',null,'#73eaff',1.25);b.restore();
      o(23,-3,5.7,6.2,'#f7ffff',azul,1.3);
      o(24,-3,4.4,5,g(-7,2,'#101637','#215083','#46e6e2'),azul,1);
      o(25,-4,2.75,3.2,'#152342');o(23,-5,1.8,1.8,'white');
      o(26,-1,.9,.9,'white');o(18,3,3,1.3,'#ffada9');
      q('M16 -8Q19 -12 23 -11',null,azul,1.35);
    },24);
    c.restore();
    // Espuma nos dois pontos em que o golfinho rompe a superfície.
    const splash=(f*2+.53)%1;
    if(splash<.66){
      c.save();c.translate(x,y);c.scale(lado*tam/86,tam/86);
      c.globalAlpha=alpha*(1-splash*1.5);
      for(let i=0;i<14;i++){
        const k=sorte(i*17),u=(k-.6)*(22+54*splash);
        const v=splash*(splash-.71)*(80+sorte(i)*150);
        o(u,v,1.5+k,2+k*2,i%3?'#eaffff':'#73fffa');
      }
      c.restore();
    }
  }
  return {golfinho,caleb,recife,nadar,passo,marcas,impacto,ataque,derrubar,folhas,susto,sarue};
})();
