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
  // Jubarte em perfil. A ondulação chega à cauda depois da cabeça, enquanto
  // as peitorais giram sob o corpo. O jato só sai com o dorso na superfície.
  function jubarte(c,x,y,t,lado=1,tamanho=188,filhote=false,noite=false){
    const {q,o,g}=pincel(c);
    const f=floor((t%1)*32)/32,a=f*2*PI,subida=sin(a);
    const cauda=sin(a-.94),barbatana=sin(a-1.9);
    const linha='#112c55',ouro='#ffdf95',lombo=filhote?'#239db7':'#3277b4';
    const oceano=filhote?'#145389':'#262e71',brilho=filhote?'#bcfff4':'#9dedff';
    c.save();c.translate(x,y);c.scale(lado*tamanho/210,tamanho/210);
    o(0,12,94,20,'#04396270');
    for(let j=0;j<3;j++){
      const r=(f+j/3)%1;
      c.save();c.globalAlpha*=1-r;
      o(-13-r*32,8,71+r*35,14+r*15,null,'#bbfafa',1.8);c.restore();
    }
    if(noite)luz(c,6,-4,125,'#59e5fb61');
    c.save();c.translate(0,-7*subida);c.rotate(-.055*cos(a));
    // Peitoral distante e nadadeira dorsal.
    q('M12 5Q-3 26 -39 33Q-29 44 30 15Z',oceano,linha,2);
    q('M-42 -8Q-49 -24 -56 -23Q-39 -28 -24 -15Z',lombo,linha,2);
    const yCauda=cauda*21;
    c.save();c.translate(-78,yCauda);c.rotate(cos(a-1.3)*.39);
    q('M8 0C-5 -6 -5 -24 -30 -24Q-27 -8 -15 0Q-28 6 -32 23C-12 24 -4 12 8 0Z',g(-23,24,brilho,lombo,oceano,lombo,brilho),linha,2.4);
    q('M-27 -21Q-17 -20 -10 -11M-27 20Q-15 18 -8 10',null,'#b7ffff',2);c.restore();
    const tronco=new Path2D('M-82 '+(yCauda-5)+' C-46 '+(yCauda-3)+' -31 -30 28 -30 C65 -30 92 -24 98 -8 Q105 16 68 26C3 55 -34 '+(yCauda+7)+' -82 '+(yCauda+5)+'Z');
    q(tronco,g(-30,34,brilho,lombo,oceano,'#163d65'),linha,2.4);
    c.save();c.clip(tronco);
    q('M-79 '+yCauda+' C-27 '+yCauda+' 3 19 40 7 Q80 -4 109 -5 V55H-86Z',g(-5,38,'#fff9dc','#ebf5ff','#8ccae0'));
    q('M-32 -11Q12 -37 65 -24Q27 -25 -32 -11','#b3ecff94');
    for(let k=0;k<8;k++){
      const u=28+k*9;
      q('M'+u+' '+(13-k*1.65)+'q-4 14 -27 32',null,'#679bbf',1.5);
    }
    q('M40 9Q68 -2 102 -4',null,linha,2.1);
    for(let k=0;k<26;k++){
      const u=sorte(k*17),z=sorte(k+18);
      o(-58+u*75,-7+z*9-10*u,1+z*1.5,1+z*.9,k%3?'#99fff9':'#ffeaa6');
    }
    c.restore();
    // Olho, tubérculos do focinho e prega da boca.
    for(let k=0;k<6;k++)o(59+k*6,-24+k*1.6,2.6,1.8,brilho,'#245c91',.8);
    o(42,-5,8,8.9,'#effffe',linha,1.6);
    o(44,-5,6.2,7.1,g(-11,2,'#192447','#56cdf6'),linha,1.2);
    o(44,-6,4.7,5.1,linha);o(42,-8,2.3,2.3,'#fff');o(46,-3,1.1,1.1,'white');
    q('M35 -15Q42 -19 47 -15M36 8Q39 5 43 7',null,linha,1.9);
    o(29,2,6.1,2.5,'#fca09a9c');
    c.save();c.translate(12,9);c.rotate(.37*barbatana);
    q('M-10 -5C-24 10 -38 17 -58 20 Q-52 33 -33 28 Q-13 25 8 5',g(-5,31,lombo,oceano,'#76dcef','#fff7d3'),linha,2);
    q('M-51 21Q-27 18 -14 7',null,'#b2f6ff',1.8);
    for(let j=0;j<4;j++)o(-33+j*5,21-j*2,1.6,1.5,ouro);c.restore();
    if(subida>0){
      const h=47*subida;
      c.save();c.translate(28,-30);c.globalAlpha*=min(1,subida*3);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        const via='M0 0Q1 '+(-h-8)+' 18 '+(-h);
        q(via,null,'#91fff8a8',6);q(via,null,'#eaffff',2.2);
        for(let j=0;j<12;j++){
          const r=(2*f+sorte(j*9))%1;
          o(11+r*(12+sorte(j)*16),-h-8+42*r*r,1+sorte(j+5),1+2*r,'#e8ffff');
        }
        c.restore();
      }
      c.restore();
    }
    c.restore();
    c.globalAlpha*=.47-.18*subida;
    for(let j=0;j<3;j++){
      c.save();c.translate(6,10+5*j);c.scale(1-j*.12,1);
      q('M-78 0Q-62 -5 -45 0T-10 0T25 0T60 0T93 0',null,j===0?'#cfffff':'#64dcf1',j===0?2:4);c.restore();
    }
    c.restore();
  }
  // A luneta vê a baía de frente. A cena usa um relógio próprio com o jogo pausado.
  function panorama(c,t,noite){
    const {q,o,r,g}=pincel(c);
    const ceu=noite?['#102254','#754b93','#ffaf94']:['#158dd1','#7be6ff','#ffefbe'];
    r(0,0,840,300,0,g(0,143,...ceu));
    if(noite)for(let j=0;j<96;j++){
      const x=sorte(34*j)*840,y=sorte(j+11)*124;
      o(x,y,1.1+cos(j+t),1.1+cos(j+t),'#fffbd9');
    }
    luz(c,559,82,112,noite?'#b0f4f897':'#fff8dcb8');
    o(559,82,35,35,noite?'#fcffff':'#fffcd4');
    for(let j=0;j<8;j++){
      c.save();c.translate((sorte(j+17)*1100+t*4)%1100-140,25+sorte(j*41)*84);
      c.scale(.45+sorte(j),.6+sorte(j));
      q('M-55 5Q-44 -10 -25 -10Q-9 -44 13 -14Q26 -22 36 -4L73 4Q0 12 -55 5',noite?'#ac9acb66':'#fffff4c4');c.restore();
    }
    for(const d of [1,-1]){
      c.save();c.translate(d===1?0:840,0);c.scale(d,1);
      q('M0 151V17L92 87Q114 57 144 93Q195 64 223 114L309 142Z',noite?'#3a3d72':'#5ca3bb');
      q('M0 151V50Q125 66 133 117Q173 106 222 143Z',noite?'#252f5e':'#25868e');
      for(let i=0;i<4;i++){
        c.save();c.translate(50+i*28,122+i*5);c.rotate(i*.15-.35);
        q('M0 0Q-1 -35 8 -51',null,'#183d55',5);
        q('M8 -51Q-6 -78 -31 -55Q-13 -55 2 -48Q-16 -52 -19 -29Q-6 -42 8 -47Q28 -44 39 -30Q37 -49 15 -53Q26 -60 43 -54Q32 -72 8 -51','#183d55');
        c.restore();
      }
      c.restore();
    }
    r(0,141,840,160,0,noite?g(141,300,'#785a96','#145682','#0d2556'):g(141,300,'#72e6e0','#1899b7','#145181'));
    for(let j=0;j<155;j++){
      const u=sorte(j+9),y=142+156*u*u;
      const x=(j%3?sorte(15*j)*840:560+sin(j*75)*(18+u*124))+sin(j+2*t)*9;
      o(x,y,2+u*14,1+u,j%3?'#86ffff59':'#fffac8b0');
    }
    jubarte(c,467+8*cos(t),202,t*.25+.12,-1,300,false,noite);
    jubarte(c,270+26*sin(t*.75),238,t*.35,1,161,true,noite);
    const sombra=c.createRadialGradient(420,150,154,420,150,424);
    sombra.addColorStop(0,'#10243c00');sombra.addColorStop(1,'#031633ea');
    r(0,0,840,300,0,sombra);
    for(const d of [-1,1]){
      c.save();c.translate(420,150);c.scale(d,1);
      q('M304 -160Q413 0 304 160H440V-160Z','#0f253c','#edbd72',4);
      for(let k=-5;k<=5;k++)r(340-k*k*.97,k*26,k%5?13:25,2.5,1,'#ffe898');
      c.restore();
    }
  }
  // O casco oscila sobre quatro pares de patas. O golpe abre as pinças
  // durante a mira, fecha no corte e recolhe os braços na recuperação.
  function bigode(c,x,y,t,escala=1,lado=1,preparo=0,corte=0,furia=false){
    const {q,o,g}=pincel(c);
    const f=floor(t*32)%32*PI/16;
    const mira=floor(preparo*24)/24,estalo=floor(corte*24)/24;
    const pulso=sin(f),estica=sin(estalo*PI);
    const borda='#451e3c',ouro='#ffdc7b',rubi=furia?'#ac2379':'#bd2144';
    const perola='#fff1bd',sombra='#6b2345';
    c.save();c.translate(x,y);c.scale(lado*escala,escala);
    o(0,1,63,12,'#321c405e');o(0,1,42,7,'#29193477');
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      for(let k=3;k>=0;k--){
        const a=f+k*PI*.5+d*.72,joelho=32+k*6+4*sin(a);
        const pe=30+k*11+6*sin(a-.8),altura=-12-k*4-4*cos(a);
        const chao=4-k*2-7*max(0,cos(a));
        q('M20 -19Q'+joelho+' '+(altura-20)+' '+joelho+' '+altura+'L'+pe+' '+chao+'Q'+(joelho-5)+' '+altura+' 18 -9Z',g(altura-10,0,'#ff9354',rubi,sombra),borda,2);
        o(joelho-2,altura-2,4,4,ouro,borda,1);
      }
      c.restore();
    }
    c.translate(0,-31+2.8*pulso-6*mira+6*estica);
    const cor=g(-31,26,furia?'#ffcee5':'#ffdc77',furia?'#ff508d':'#ff6941',rubi,sombra);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      q('M24 -16L48 -25 42 -10 54 -8 43 7 50 14 29 17Z',cor,borda,2.1);
      o(33,4,11,14,cor,borda,2);
      c.restore();
    }
    q('M-43 -7C-43 -39 42 -39 43 -7Q48 24 0 29Q-48 24 -43 -7Z',cor,borda,2.6);
    q('M-31 3Q-25 -5 0 2Q25 -5 31 3Q37 22 0 26Q-37 22 -31 3',g(1,26,'#fff7cd','#fdaf64'),sombra,1.5);
    q('M-19 15Q0 21 19 15M-14 21Q0 24 14 21',null,'#ba6240',1.3);
    q('M-28 -19Q-7 -31 16 -23Q-6 -23 -28 -19','#fffcd9');
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      const sobrancelha=mira*5;
      c.save();c.translate(19,-9);c.rotate(.1+.1*sin(f+.7));
      c.scale(1,1-.81*max(0,cos(f-.7))**44);
      o(0,0,10,12,'#fff9e9',borda,1.9);
      o(d*1.6,.5,7,10,g(-9,11,'#141232','#286da1','#79ffff'),borda,1.5);
      o(d*2,-1,4.8,7,'#161331');
      o(-1,-4,3,3,'#fff');o(3,3,1.4,1.4,'#fff');
      c.restore();
      q('M9 '+(-19+sobrancelha)+'Q22 -30 31 -23Q20 -22 10 '+(-15+sobrancelha),borda);
      o(32,1,6,2.8,'#ff9d91');
      q('M0 5Q5 0 13 4Q30 13 38 '+(-3+sin(f-.6)*4)+'Q35 20 17 16Q5 14 0 9',g(3,15,'#6a3551','#18142d'),borda,1.4);
      q('M5 6Q15 12 25 10',null,'#ae6982',1.3);
      c.restore();
    }
    o(0,2,6,4,'#ff9766',borda,1.5);o(-1,1,3,1.2,perola);
    c.save();c.translate(0,-28);c.rotate(.08*sin(f-.55));
    q('M-16 3L-21 -16 -10 -9 0 -23 10 -9 21 -16 16 3Q0 8 -16 3',g(-23,6,perola,'#ffab28','#c45028'),borda,2);
    q('M-16 0Q0 5 16 0',null,perola,3);
    q('M0 -16L6 -7 0 -1 -6 -7Z','#3ef7e4',sombra,1.6);
    for(const d of [-1,1])o(d*21,-16,3,3,ouro,borda,1.2);
    c.restore();
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      const a=f+d*.9;
      const u=54+3*sin(a)+mira*5+estica*17,z=-9+6*cos(a)-mira*20+12*estica;
      q('M32 14Q51 36 '+u+' '+z,null,borda,14);
      q('M32 14Q51 36 '+u+' '+z,null,rubi,10);
      c.translate(u,z);c.rotate(.17*sin(a)-mira*.36+estica*.43);
      o(0,1,15,14,cor,borda,2.3);
      const abrir=.16+.11*sin(a)+.49*mira;
      for(const k of [-1,1]){
        c.save();c.rotate(k*abrir);c.scale(k,1);
        q('M1 2Q18 -1 13 -18Q11 -26 1 -32Q6 -20 2 -13L6 -10 1 -8Z',g(-32,1,'#fff6d3','#ff8943',rubi),borda,2);
        q('M10 -19Q15 -10 9 -5',null,perola,1.7);c.restore();
      }
      o(0,1,5,5,ouro,borda,1.4);o(0,1,2,2,'#57faeb');
      c.restore();
    }
    c.restore();
  }
  // O aprendiz leva uma flor da ilha e uma tesourinha de poda. As patas
  // alternam o apoio e o broto inclina no sentido oposto ao deslocamento.
  function sirizinho(c,x,y,t,lado=1,mov=false,tam=.31){
    const {q,o,g}=pincel(c);
    const f=floor(t*(mov?53:24))%32*PI/16;
    const linha='#132e50',clara='#9efcee',ouro='#ffca58';
    c.save();c.translate(x,y);c.scale(tam*lado,tam);
    o(0,0,43,8,'#13314e56');
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      for(let j=0;j<3;j++){
        const a=f+2*j+1.5*d;
        const u=17+10*j+sin(a)*(mov?8:3),v=1-j*2-(mov?9:3)*max(0,cos(a));
        q('M15 -15Q'+(u+7)+' -28 '+u+' '+v+'Q'+(u-7)+' -12 12 -9Z','#238fa4',linha,2);
      }
      c.restore();
    }
    c.translate(0,-27+sin(f)*(mov?4:1.5));
    q('M-33 -6C-29 -37 36 -36 34 1Q33 24 0 24Q-40 24 -33 -6Z',g(-27,21,clara,'#35c7bb','#166e9c'),linha,2.6);
    q('M-30 2Q-16 -7 0 5Q16 -7 30 2Q25 22 0 22Q-26 21 -30 2','#fff0c7');
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      c.save();c.translate(15,-5);c.scale(1,1-.88*max(0,cos(f-3.2))**54);
      o(0,0,9,12,'#fff',linha,2);
      o(d,1,7,10,g(-8,11,'#120f2e','#165289','#53e0dc'),linha);
      o(d,-1,5,6,'#0b1630');o(-2,-4,3,3,'white');o(2,3,1.2,1.2,'white');c.restore();
      o(22,6,6,3,'#ff9d8a');
      c.translate(37,-1+sin(f+d)*5);c.rotate(.3+.26*sin(f+d));
      o(0,4,10,10,'#21b3bc',linha,2);
      for(const k of [-1,1]){
        c.save();c.rotate(k*(.24+.2*sin(f+d)));c.scale(k,1);
        q('M0 1Q13 -5 0 -20L2 -10 0 -6Z',d===1?'#fff7c0':clara,linha,2);c.restore();
      }
      o(0,4,3,3,ouro,linha);c.restore();
    }
    q('M-5 6Q0 9 6 5Q4 18 -5 6Z','#f57c74',linha,1.6);
    c.save();c.translate(-3,-24);c.rotate(.17*sin(f-.6));
    q('M0 3Q-19 2 -23 -13Q-3 -16 0 3M0 2Q6 -16 22 -10Q14 3 0 2','#8bd34e','#295459',2);
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      o(7*cos(a),-7+7*sin(a),6,6,'#ff9585','#b93c51',1.2);
    }
    o(0,-7,6,6,ouro,'#a95549',1.4);
    c.restore();c.restore();
  }
  // Nadadeiras da arraia. A onda sai dos ombros e chega às pontas depois.
  // O ventre só aparece na dobra, quando a ponta ultrapassa a crista da onda.
  function arraia(c,x,y,t,i=0,tam=1,ang=0,livre=false){
    const {q,o,g}=pincel(c);
    const f=2*PI*(floor(t*(livre?32:21))%32)/32;
    const [fundo,azul,claro,flor]=[
      ['#283578','#247cce','#52f4ec','#ffad58'],
      ['#4a236c','#8861db','#f5aaff','#6bfff4'],
      ['#802760','#e05175','#ffbc6e','#ffef87']
    ][i];
    const tinta='#102346',perola='#fff6cc';
    c.save();c.translate(x,y);c.rotate(ang);c.scale(tam,tam);
    const cauda='M0 -19 Q'+(-13*sin(f-.7))+' -37 '+(7*sin(f-1.5))+' -49 T'+(17*sin(f-2))+' -78';
    q(cauda,null,tinta,4);q(cauda,null,claro,1.8);
    o(17*sin(f-2),-78,1.9,3.2,perola);
    const pele=g(-27,19,fundo,azul,claro),borda=g(-24,24,claro,'#ffffff',claro);
    const ond=sin(f);
    c.translate(0,ond*2);
    for(const d of [-1,1]){
      const a=f+d*.09,onda=sin(a-1.23);
      const topo=-8-onda*19,ponta=68-9*onda*onda,cotovelo=-13-10*sin(a-.52);
      c.save();c.scale(d,1);
      const asa='M8 15 C32 14 47 '+(topo+14)+' '+ponta+' '+topo+
        ' Q'+(ponta+3)+' '+(topo-5)+' 56 '+(topo-4)+' C42 '+(topo-4)+' 31 '+cotovelo+' 17 -23 Q11 -31 7 -20Z';
      q(asa,pele,tinta,2.1);
      q('M18 11 Q45 '+(topo+14)+' '+(ponta-2)+' '+topo,null,borda,2.4);
      q('M16 -19 Q34 '+(cotovelo+2)+' 53 '+(topo-1)+' Q35 '+(cotovelo+7)+' 19 -9Z',fundo);
      if(onda>.05)q('M45 '+(topo+9)+' Q57 '+(topo+3)+' '+ponta+' '+topo+' Q66 '+(topo+11*onda)+' 45 '+(topo+9),perola,tinta,1);
      for(let k=0;k<5;k++){
        const u=24+6*k,v=-3+(topo+5)*(k/6);
        o(u,v,2.1-k*.2,2.3-k*.23,k===1?flor:perola);
        o(u+3,v-4,1,1,claro);
      }
      q('M4 -15Q2 -39 17 -31Q10 -28 12 -15',azul,tinta);
      c.restore();
    }
    q('M0 -29C-12 -27 -26 -10 -22 9Q-19 22 0 21Q19 22 22 9C26 -10 12 -27 0 -29Z',pele,tinta,1.8);
    q('M-19 9Q0 17 19 9Q15 22 0 21Q-15 21 -19 9',perola);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      q('M9 13 C15 15 12 25 18 27 Q25 25 20 11',borda,tinta,1.7);
      q('M17 24Q19 17 17 13',null,azul,1.5);
      o(13,10,4,1.6,'#ff8f92');
      const olho=1-.94*Math.pow(max(0,cos(f)),58);
      o(12,4,4.5,6*olho,tinta,perola,.9);
      if(olho>.42){
        o(12,6,2.9,2.1*olho,azul);o(10.8,2,1.6,1.6,perola);
        o(13.6,5.7,.83,.83,'#ffffff');
      }
      q('M4 -19Q16 -13 16 -6Q12 -11 4 -12',claro);
      c.restore();
    }
    q('M-4 14Q0 '+(livre?19:12)+' 4 14',null,tinta,1.4);
    c.translate(0,-7);c.rotate(.09*ond);
    for(let j=0;j<5;j++){c.rotate(2*PI/5);o(0,-4,2.2,3.7,flor,perola,.7)}
    o(0,0,2.6,2.6,perola,tinta,.7);
    c.restore();
  }

  // Leito de areia, corais e estrelas vistos através da lâmina d'água.
  // Cada banco ocupa uma tela pequena reutilizada em todas as visitas.
  const jardins=[];
  function jardim(a){
    if(jardins[a.i])return jardins[a.i];
    const cv=document.createElement('canvas');cv.width=900;cv.height=600;
    const c=cv.getContext('2d'),{o,q,g}=pincel(c);
    c.translate(450,300);c.scale(2,2);
    const cor=a.cor,ruido=j=>sorte(273*a.i+j);
    c.save();c.scale(1,.66);
    luz(c,0,0,222,'#32fddd9e');luz(c,0,0,162,'#ffefae86');
    for(let j=0;j<250;j++){
      const r=60+ruido(j)*115,x=r*cos(j),y=r*sin(j);
      o(x,y,2+ruido(j*7)*10,1+ruido(j*9)*5,j%2?'#fff9b223':'#05667620');
    }
    c.restore();
    // Grupos irregulares de pedra e grama submersa entre os leques de coral.
    for(let j=0;j<175;j++){
      const ang=j*2.4,r=117+ruido(j+31)*73;
      const x=r*cos(ang),y=.64*r*sin(ang);
      c.save();c.translate(x,y);c.rotate(ruido(j+13)-.5);
      o(1,4,16,7,'#14627670');
      o(0,1,14,7,g(-6,8,'#77d5a3','#238c83','#13597c'));
      o(-3,-1,10,4,g(-6,4,'#ceef9d','#4ea596'));
      for(let k=-1;k<2;k++){
        c.rotate(.5*k);
        q('M0 4 Q-6 -4 -3 -11 Q1 0 0 4',g(-11,3,'#d2e969','#118060'));
      }
      c.restore();
    }
    for(let j=0;j<24;j++){
      const ang=j*PI/12,r=140+ruido(7*j)*50;
      c.save();c.translate(r*cos(ang),.64*r*sin(ang));c.scale(.56+.7*ruido(j),.56+.7*ruido(j));c.rotate(ruido(j+11)-.5);
      o(1,5,24,9,'#00477370');
      for(let i=0;i<7;i++){
        c.rotate(.86);
        q('M0 0Q-10 -14 2 -24Q7 -8 0 0',i%2?'#028794':'#0a6a81','#50dcb4',.9);
      }
      o(0,0,12,8,g(-8,7,'#69d5bf','#146d87'));
      if(j%3===1){
        for(let i=0;i<5;i++){c.rotate(PI*.4);q('M-4 0Q-1 -17 1 -14L4 0',g(-14,0,'#fff6a8',cor,'#e95a49'),'#fff2c6',.7);o(0,-6,1,1,'#fff9b8')}
        o(0,0,3,3,'#fff1b7');
      }else{
        const rama='M0 4Q2 -7 -3 -19M0 -3Q-11 -2 -11 -14M-9 -8L-17 -11M0 -6Q12 -10 11 -22M10 -14L18 -18';
        q(rama,null,'#155473',7);q(rama,null,g(-22,4,'#fff59b',j%3?cor:'#ff8066','#bd4561'),5.4);
        q('M-1 -18L1 -25M-10 -10L-7 -17M10 -13L6 -17M14 -16L16 -24',null,'#ffe0ac',2.3);
        for(let k=0;k<12;k++)o(12*sin(k*13),-22*ruido(j*13+k),1.1,1.1,'#fff9bbaa');
        for(const [u,v] of [[-3,-19],[-11,-14],[11,-22],[-17,-11],[18,-18]])o(u,v,2.5,2.4,'#ffeaa2');
      }
      c.restore();
    }
    jardins[a.i]=cv;return cv;
  }
  function baixio(c,a,t,livre,distante,ang,desde,seguiu){
    const {o,q}=pincel(c);
    c.save();c.translate(a.x,a.y);
    c.globalAlpha=.73;c.drawImage(jardim(a),-225,-150,450,300);c.globalAlpha=1;
    for(let j=0;j<26;j++){
      const f=(t*.31+j*.387)%1;
      const x=159*sin(13*j)+5*sin(7*f),y=86*cos(4*j)-f*24;
      o(x,y,1+2*f,1+2*f,null,'#cfffffa0',.85);
      if(j%2===1)oval(c,x+5,y+4,8*sin(f*PI),.7,'#fffad883');
    }
    if(!livre){
      const u=82*cos(ang)+4*sin(t*1.2),v=40*sin(ang)+5*cos(t*1.4);
      const rede='M0 0Q'+u*.52+' '+(v*.5+10)+' '+u+' '+v;
      q(rede,null,'#623654',3);q(rede,null,'#ffe9a9',1.6);
      o(u,v+12,52,13,'#00456261');
      arraia(c,u,v,t,a.i,.91,.17*sin(t));
      c.save();c.translate(u,v-24);c.rotate(.1*sin(t));
      for(const d of [-1,1])for(let j=-2;j<=2;j++){
        q('M'+(7*j)+' -13l'+(d*11)+' 20',null,'#513750',2.7);
        q('M'+(7*j)+' -13l'+(d*11)+' 20',null,'#ffeebc',1.2);
      }
      c.restore();
      o(0,0,100,75,null,'#d6fff8a6',1.5);
      o(0,0,97,72,null,'#13839198',1.2);
      o(0,0,16,10,'#f85351','#fff0af',3);o(0,0,9,5,'#125481','#fffced',2);
      if(distante){
        c.translate(0,-16+sin(t*4)*3);
        q('M-8 -9L0 -1 8 -9',null,'#203254',6);q('M-8 -9L0 -1 8 -9',null,'#fffdb3',3);
      }
    }else if(!seguiu||desde<1.5){
      // A arrancada parte do último ponto da rede. A sombra segue a superfície.
      const f=.5*t+a.i,u=min(1,desde/1.5),k=u*u*(3-2*u);
      const x=82*cos(ang)*(1-k)+108*cos(f)*k,y=40*sin(ang)*(1-k)+55*sin(f)*k;
      const altura=4*u*(1-u),giro=atan2(108*sin(f),55*cos(f));
      if(seguiu)c.globalAlpha=min(1,(1-u)*4);
      o(x,y+9,39-12*altura,10-4*altura,'#00456258');
      if(desde<2.1){
        const splash=desde<1.5?desde:desde-1.5;
        const b=min(1,splash/.6);
        const sx=desde<1.5?82*cos(ang):108*cos(f-splash*.5);
        const sy=desde<1.5?40*sin(ang):55*sin(f-splash*.5);
        c.save();c.globalAlpha*=1-b;
        for(let j=0;j<3;j++)o(sx,sy,18+12*j+40*b,6+j*4+17*b,null,'#e3ffff',2);
        for(let j=0;j<24;j++){
          const a=j*2.4,r=(48+38*sorte(j))*b;
          o(sx+r*cos(a),sy+r*.43*sin(a)-b*(1-b)*(88+72*sorte(j+5)),2,3.3,'#ecffff');
        }
        c.restore();
      }
      arraia(c,x,y-69*altura,t,a.i,.76+.3*altura,giro*k,true);
    }
    c.restore();
  }
  // Fiscal do trapiche. A ponta da asa acompanha o pulso após a dobra do cotovelo.
  function pelicano(c,x,y,t,lado=1,tam=1,voo=false,pousando=0,impacto=-1){
    const {q,o,g,r}=pincel(c),azul='#15304b',ouro='#ffd465',leite='#fffbea';
    const f=floor(t*(voo?65:22))%32*PI/16,a=sin(f),b=cos(f),pulso=sin(f-1.05);
    c.save();c.translate(x,y);c.scale(lado*tam,tam);
    const toque=impacto>=0&&impacto<.32?sin(impacto*PI/.32):0;
    c.rotate(voo?-.09+.24*pousando:0);
    function asa(fundo){
      c.save();c.translate(fundo?1:-6,-30);
      if(voo){
        c.scale(fundo?-.79:1,fundo?.83:1);
        c.rotate(.16*a-.47*pousando);
        c.scale(1-.60*pousando,1-.54*pousando);
        const u=-48+8*a,v=-12-26*a,z=-35*pulso;
        q('M3 4 Q-19 '+(v-13)+' '+u+' '+v+' Q-64 '+v+' -80 '+(z-3)+' L-47 '+(v+22)+' Q-25 34 3 14Z',
          g(-32,26,leite,fundo?'#76b6cb':'#c6f3fe','#5984b0'),azul,2.5);
        for(let j=4;j>=0;j--){
          const px=-94+j*9,py=z+6*j;
          q('M'+(u+4*j)+' '+(v+j*4)+' Q'+(px+5)+' '+(py-12)+' '+px+' '+py+' Q'+(px+3)+' '+(py+11)+' '+(u+3*j)+' '+(v+j*4+12),
            j<3?'#344c79':'#8fc6d7',azul,1.7);
        }
        q('M-5 -2Q-26 '+(v-12)+' '+u+' '+v+' Q-55 '+(v+8)+' -35 '+(v+10)+' Q-36 '+(v+17)+' -20 '+(v+17)+' Q-18 21 2 8',leite,azul,1.8);
      }else{
        c.rotate(.06*b);
        q('M3 -3Q-14 -16 -36 13Q-23 12 -26 18Q-5 17 6 4Z',g(-8,15,leite,'#abd6e7','#46698d'),azul,2.2);
        q('M-6 1Q-19 2 -23 10Q-13 11 -6 6M-5 7L-15 14',null,'#73adc3',1.6);
      }
      c.restore();
    }
    if(voo)asa(true);
    for(const d of [-1,1]){
      c.save();c.translate(10*d,-12);if(voo)c.rotate((1+.09*b)*(1-pousando));
      r(-3,-6,7,14,3,'#e88531',azul,1.8);
      q('M-4 6Q0 3 6 5L13 11L6 10L3 12L-6 11Z','#ffa636',azul,2);c.restore();
    }
    c.translate(0,a*1.5+toque*5);
    q('M-15 -26L-44 -35L-38 -24L-44 -21L-20 -13','#346081',azul,2.1);
    o(-2,-27,28,20,g(-45,-8,leite,'#fffdea','#94c5d6'),azul,2.5);
    q('M-16 -36Q-27 -58 13 -64Q12 -39 21 -29Q24 -17 14 -12',g(-48,-12,leite,'#ecfcfc','#88bace'),azul,2);
    // Lenço de marinheiro e medalha em forma de estrela.
    q('M-16 -42L-43 '+(-48+5*b)+'L-37 -38L-44 '+(-32+6*b)+'Q-31 -35 -15 -34Z','#de3941',azul,1.9);
    q('M-21 -45Q-1 -34 21 -45L22 -38Q4 -24 -21 -37Z','#e84542',azul,2.2);
    o(12,-34,5.8,5.8,ouro,azul,1.6);
    q('M12 -39L13 -35L17 -34L13 -33L12 -29L11 -33L7 -34L11 -35Z',leite);
    asa(false);
    c.save();c.translate(3,-61+1.6*pulso+toque*3);c.rotate(.055*sin(f-.63));
    q('M-19 -13Q-40 -8 -32 9L-27 4L-29 13L-14 11',leite,azul,2);
    o(0,1,27,23,g(-22,23,'#fff4ca',leite,'#b5e4ef'),azul,2.2);
    // A bolsa dilata enquanto o bico abre.
    const fala=voo?.6:max(0,b);
    q('M8 7Q17 '+(47+3*fala)+' 54 17L62 8Z',g(7,32,ouro,'#ff9442','#dd5241'),azul,2.1);
    q('M13 8Q26 '+(13+9*fala)+' 57 12L50 5Z','#8f433c');
    c.save();c.translate(9,7);c.rotate(-.11*fala);
    q('M-1 1Q14 -15 47 -4Q57 -1 53 8Q49 4 40 5L1 4Z',g(-8,5,leite,ouro,'#f79431'),azul,2);
    o(14,-3,2.4,1.2,'#a25134');q('M20 -5Q31 -6 39 -4',null,leite,1.8);c.restore();
    o(-9,10,6,2.7,'#ff9b82');
    const olho=1-.95*Math.pow(max(0,cos(f-4)),55);
    c.save();c.translate(3,0);c.scale(1,olho);
    o(0,0,8.5,10,leite,azul,1.7);o(2,0,6.5,9,g(-7,8,azul,'#144b77','#5ee1ea'),azul);
    o(3,-1,4,6,'#0c203c');o(0,-4,2.6,2.8,'#fff');o(5,2,1.3,1.3,leite);c.restore();
    // Boné com aba, galão dourado e âncora.
    c.rotate(-.17);
    q('M-24 -15Q-34 -37 -8 -36Q16 -40 24 -19L20 -11L-23 -9Z',g(-34,-11,'#517da5','#1f4671','#142845'),azul,2.3);
    q('M-21 -15L18 -17L22 -13L-22 -10Z',ouro,azul,1.3);
    q('M-3 -13Q19 -18 38 -12Q35 -6 20 -7L-1 -9Z','#28618a',azul,2);
    o(-3,-26,2.5,2.5,null,ouro,1.6);
    q('M-3 -24V-17M-10 -23Q-4 -14 4 -23',null,ouro,2);
    c.restore();c.restore();
  }
  // Andorinha da festa. A dobra da asa antecede as penas longas.
  function andorinha(c,x,y,t,lado=1,tam=1,carta=true,planar=false){
    const fase=floor(t*(planar?23:48))%36*PI/18;
    const a=sin(fase),b=cos(fase),onda=sin(fase-.9);
    const {q,g,o,r}=pincel(c),tinta='#132544',ouro='#ffd066',branco='#fffbe4';
    c.save();c.translate(x,y+2.5*a);c.scale(lado*tam,tam);
    c.rotate((planar?-.09:.04)+b*.055);
    function asa(longe){
      c.save();c.translate(longe?2:-5,0);
      if(longe)c.scale(-.78,.79);
      const cotovelo=planar?-11+a*4:-9-19*a;
      const ponta=planar?-18+8*onda:-8-38*onda;
      const u=planar?-55:-42+10*a;
      q('M1 -3Q-8 '+(cotovelo-9)+' -23 '+cotovelo+'L'+u+' '+ponta+
        'Q-41 '+(ponta+17)+' -25 '+(cotovelo+16)+'Q-11 13 1 7Z',
        g(-27,15,'#66bfea','#225298','#151f52'),tinta,1.8);
      for(let i=3;i>=0;i--){
        const px=u+i*6-4,py=ponta+i*3.8;
        q('M-18 '+(cotovelo+i*2-1)+'Q'+(px+6)+' '+(py+1)+' '+px+' '+py+
          'Q'+(px+2)+' '+(py+8)+' -17 '+(cotovelo+i*2+6),i<2?'#263367':'#4269a7',tinta,1.1);
      }
      q('M0 2Q-8 '+(cotovelo-10)+' -25 '+cotovelo+'L-32 '+(cotovelo+2)+'L-21 '+(cotovelo+5)+
        'L-23 '+(cotovelo+8)+'L-13 '+(cotovelo+6)+'Q-9 9 0 8',g(cotovelo-4,cotovelo+12,'#67e7ea','#2c75ae','#293964'),tinta,1.2);
      q('M-21 '+(cotovelo+1)+'q6 -2 11 4l-6 -1Z',branco);
      c.restore();
    }
    asa(true);
    // Cauda em tesoura e brilho na parte azul do dorso.
    q('M-12 -4Q-24 2 -49 '+(4+b*7)+'L-31 10L-45 '+(23+a*6)+'Q-27 13 -9 11Z','#223564',tinta,1.7);
    q('M-27 6L-41 '+(6+b*6)+'L-30 8Z M-25 10L-38 '+(18+a*6)+'L-30 11Z','#72c9e0');
    o(-2,4,21,12,g(-7,16,'#1d376a','#6eafcf',branco),tinta,1.8);
    q('M-17 9Q-8 18 8 14Q16 10 15 1Q2 9 -17 9',branco);
    if(carta){
      c.save();c.translate(8,17);c.rotate(.14+b*.12);
      r(-10,-3,20,13,2,'#ffe6ae',tinta,1.4);
      q('M-10 -2L0 5L10 -2',branco,'#a15e49',1);
      o(0,4,2.3,2.3,'#eb4553','#8c2834',.9);c.restore();
    }
    c.save();c.translate(11,-7);c.rotate(-.07+.06*a);
    o(0,0,15,14,g(-13,14,'#76d9ed','#234889','#162949'),tinta,1.8);
    q('M-10 3Q-6 -6 3 -4Q12 -3 15 0Q13 12 1 13Q-8 11 -10 3Z',branco);
    q('M-7 -10Q-3 -16 5 -11L-2 -10L0 -8Z','#bdf4ed');
    q('M13 -2L23 2L13 5L10 1Z',ouro,tinta,1.3);
    q('M13 2L20 2L13 4Z','#e77b39');
    if(fase===0)q('M-3 1Q2 -3 6 1',null,tinta,1.8);
    else{
      o(2,-.6,4.3,5.3,g(-6,4,tinta,'#104c71','#33adae'),tinta,1.2);
      o(1,-2.7,1.6,1.6,'#fff');o(3,1,.65,.65,'#efffff');
    }
    o(-4,4,3.4,1.6,'#ffa48a');
    c.restore();
    q('M-6 3Q8 10 21 2L18 8Q8 15 -5 9Z','#e84046',tinta,1.5);
    q('M-3 6Q-12 15 -21 '+(13+b*4)+'L-24 '+(22+b*4)+'Q-9 21 2 9Z','#f24844',tinta,1.5);
    o(9,10,3.4,3.4,ouro,'#723332',1);o(8,9,1.3,1.3,branco);
    asa(false);c.restore();
  }
  function flamula(c,x,y,t,numero,cor,noite){
    const {q,r,o,g}=pincel(c);
    c.save();c.translate(x,y);
    const f=sin(t*4+numero)*3;
    r(-1.6,-43,3.2,43,1,g(-43,0,'#efa65a','#7b4534'),'#3c2a37',1);
    q('M1 -38Q9 -41 17 -38L30 '+(-39+f)+'L24 '+(-29+f)+'L30 '+(-20+f)+
      'L16 -19Q8 -22 1 -19Z',cor,'#21253c',1.5);
    q('M2 -36Q8 -39 17 -36L26 '+(-37+f)+'M2 -21Q8 -24 17 -21',null,'#ffd67e',1);
    c.font='bold 12px Space';c.textAlign='center';c.fillStyle='#fff9db';c.fillText(numero,12,-24);
    if(noite)luz(c,0,-43,54,'#ffcf7cd9');
    o(0,-43,4,4,'#ffe196','#5b3435',1.3);o(-1,-44,2,2,'#fffde2');
    c.restore();
  }
  // Fitas de papel em dois arcos. O relógio para com o painel da entrega.
  function festejar(c,x,y,t){
    const {r,q}=pincel(c);
    const cores=['#ffe483','#ff7668','#7ff7eb','#fffbe2','#9bb8ff'];
    for(let j=0;j<62;j++){
      const seg=t-sorte(j*41)*.55;
      if(seg<0)continue;
      const altura=90+100*sorte(j*27+18);
      const d=j%2?1:-1,a=seg*6+j*2.3;
      const py=seg*(seg*64-altura)+5*sin(a);
      if(py>8)continue;
      c.save();c.translate(x+d*(24+seg*(12+55*sorte(j*7)))+6*cos(a),y-22+py);
      c.globalAlpha=min(1,(4-t)*2,(8-py)/28);
      c.rotate(a);c.scale(.28+.72*abs(cos(a*.7)),1);
      if(j%5)r(-2,-4,4,8,.7,cores[j%5],'#80223d55',.6);
      else q('M0 -7L2 -2 6 0 2 2 0 7 -2 2 -6 0 -2 -2Z','#fffbd1','#e69142',1);
      c.restore();
    }
  }
  // Coruja da Soneca. Respiração, asas, pálpebras e guizo têm fases diferentes.
  function coruja(c,x,y,t,acordada=false,tam=1,olhar=0){
    const {o,q,g,r}=pincel(c),contorno='#30223e',ouro='#ffe39b',leite='#fff4d9';
    const f=floor(t*(acordada?19:13))%36*PI/18,a=sin(f),b=cos(f),pulso=sin(f-.8);
    const abre=acordada?1-.95*max(0,cos(f-4))**30:0;
    c.save();c.translate(x,y);c.scale(tam,tam);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      q('M2 -13Q12 -16 17 -10L22 0L8 -3Z','#684764',contorno,2);
      for(let j=0;j<3;j++)o(6+4*j,-3+abs(j-1),3,4.2,'#fbb557',contorno,1.3);
      c.restore();
    }
    c.save();c.translate(0,1.8*a);
    o(0,-26,28,22,g(-48,-8,'#513661','#cb794c','#ffdfa7'),contorno,2.4);
    o(0,-22,19,15,g(-35,-6,'#ffda88',leite));
    for(let j=-1;j<=1;j++)for(let i=0;i<2;i++){
      c.save();c.translate(j*9+i*2,-22+i*7);q('M-3 0L0 3L3 0',null,'#db8c60',1.8);c.restore();
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(20,-39);c.rotate(acordada?-.42-.32*b:.06*pulso);
      q('M0 -1Q14 -1 12 17L8 30Q-1 25 -4 11Z',g(0,26,'#80516b','#482c56','#252648'),contorno,1.9);
      q('M-1 8Q2 14 5 11L9 15L12 13 M2 16Q3 21 7 18L10 21',null,'#c78866',1.4);
      c.restore();
    }
    q('M-22 -34L-34 -22L-27 -22L-29 -12L-12 -30Z','#238fa0',contorno,1.8);
    q('M-25 -41Q0 -33 24 -42L21 -32Q0 -23 -22 -33Z',g(-40,-29,'#64ebe1','#0c6786'),contorno,1.8);
    o(0,-30,5.2,5.2,ouro,'#54324a',1.4);
    q('M0 -34L1 -31L4 -30L1 -29L0 -26L-1 -29L-4 -30L-1 -31Z','#c46d3c');
    c.translate(0,-55+2*pulso);c.rotate(acordada?.08*sin(f-.4):.14+.08*b);
    q('M-33 -25Q-21 -22 -14 -16Q0 -21 13 -17Q25 -21 33 -26L30 -6Q42 21 10 24Q0 27 -15 23Q-43 19 -30 -8Z',g(-22,23,'#392745','#ad5c4b','#f0a658'),contorno,2.1);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      q('M21 -11L30 -21L28 -7Z','#ec9761');
      q('M-1 -7C10 -19 29 -14 30 3Q33 14 26 16L28 18Q12 27 -1 20',g(-10,19,'#ffe4ac',leite,'#ffc488'));
      q('M20 12L31 9L27 14L32 14L23 18Z','#ffd28c');
      o(20,11,6,2.4,'#ff957c');
      c.save();c.translate(13,3);
      if(abre>.18){
        c.scale(1,abre);o(0,0,9,10,'#fffdf0',contorno,1.5);
        c.translate(olhar*d*1.4,0);o(0,0,7,9,g(-8,9,'#442050','#ae544c','#ffbc3a'),contorno,1);
        o(0,-1,4.6,6,contorno);o(-2*d,-4,2.9,3,leite);o(3*d,3,1.2,1.2,'#fff');
      }else q('M-8 0Q-1 9 9 -1L11 -3',null,contorno,2.6);
      c.restore();
      q('M2 -5Q11 -18 27 -9Q19 -10 16 -6L14 -8L8 -4Z',leite,'#c27b57',.9);
      c.restore();
    }
    q('M-5 7Q0 2 5 7L0 15Z','#ffa633','#6d3443',1.5);q('M-2 7L2 7L0 9Z',ouro);
    // Gorro de veludo com lua crescente e pompom.
    c.save();c.rotate(-.13);
    q('M-23 -18Q-11 -54 28 -34Q38 -29 40 -16Q32 -24 20 -18Z',g(-39,-17,'#718bd8','#3f468a','#222549'),contorno,2);
    q('M-7 -34A8 8 0 1 0 4 -26Q-6 -25 -7 -34',ouro);
    q('M10 -34L12 -30L16 -29L12 -28L10 -25L9 -28L6 -29L9 -30Z',leite);
    r(-25,-23,49,10,4,g(-23,-13,'#fff7cf','#ffcd7c','#cf7142'),contorno,1.9);
    o(39+2*pulso,-16+b*2,6.4,6.4,leite,contorno,1.7);c.restore();
    c.restore();c.restore();
  }
  function lampiaoDaLua(c,x,y,t,cor,aceso,progresso){
    const {o,q,g,r}=pincel(c);
    c.save();c.translate(x,y);
    o(0,0,23,7,'#25334570');
    r(-14,-10,28,12,4,g(-10,1,'#b6b3bf','#555570'),'#3f3656',1.5);
    r(-6,-39,12,34,3,g(-36,-4,'#7d644f','#54354b'),'#432f47',1.6);
    for(const dy of [-28,-11])r(-8,dy,16,4,2,'#ebaf62','#402740',1.3);
    r(-13,-56,26,25,6,g(-56,-31,'#fff9d3',cor,'#8b596c'),'#4b3051',2);
    for(const dx of [-9,9])q('M'+dx+' -54v22',null,'#663950',2.5);
    q('M-18 -53Q-9 -56 0 -70Q7 -58 18 -53Q0 -50 -18 -53Z',g(-70,-50,'#93add8','#434e80','#333357'),'#302641',2);
    o(0,-68,3,4,'#f9cf74','#412f49',1.4);
    q('M0 -51L6 -43L0 -34L-6 -43Z',aceso?'#fffee5':'#43335f','#945850',1.1);
    if(aceso||progresso>0){
      luz(c,0,-42,57+5*sin(t*3),cor+'62');luz(c,0,-43,15,'#fff9cbee');
      for(let j=0;j<6;j++){
        const u=(j/6+t*.46)%1;
        c.save();c.globalAlpha=sin(u*PI);
        o(16*sin(j+u*6),-46-u*53,1.5,2.3,'#fffddb',cor,.68);c.restore();
      }
    }
    c.restore();
  }
  // Tartarugas-de-flor. A braçada parte do ombro, a ponta da nadadeira
  // acompanha com atraso. Cabeça e patas traseiras compensam o balanço.
  function tartaruga(c,x,y,t,lado=1,tam=1,i=0,mergulho=0){
    const {q,o,g}=pincel(c),fase=floor(t*24)%36*PI/18;
    const tinta='#10384b',ouro='#ffdf88',cor=['#ff645b','#bd85ff','#ffb02e'][i];
    c.save();c.translate(x,y+sin(fase)*2+mergulho*17);
    c.scale(lado*tam,tam);c.globalAlpha*=1-.66*mergulho;
    c.rotate(.055*sin(fase-.5)+mergulho*.38);
    const pele=g(-16,18,'#b1ffd6','#58d7ae','#258790');
    q('M-31 2Q-47 3 -50 10Q-41 13 -27 9',pele,tinta,2);
    for(const d of [-1,1]){
      c.save();c.translate(-23,10*d);c.scale(1,d);
      c.rotate(-.3+.29*cos(fase+d*.5));
      q('M-2 -4Q-22 1 -19 17Q-7 22 7 2Z',pele,tinta,2);
      q('M-17 14Q-12 6 -6 5Q-6 12 -17 14','#1e8588');
      c.restore();
    }
    function nadadeira(d){
      const a=fase+.26*d,b=sin(a-.68);
      c.save();c.translate(15,d*13);c.scale(1,d*(.81+.14*cos(a)));
      c.rotate(.48*sin(a)-.18);
      q('M-9 0C-11 11 '+(-3+7*b)+' 30 '+(21+5*b)+' 36Q'+(35+6*b)+' 38 25 20Q18 -1 5 -4Z',
        g(0,35,'#319a97','#6de0ac','#ffefad'),tinta,2.1);
      q('M-6 3Q1 25 '+(22+5*b)+' 33Q10 23 8 1','#15718791');
      q('M9 5Q19 8 23 22Q16 15 9 5','#cdffd6');
      for(let k=0;k<4;k++)o(5+k*5+b*k,9+k*6,3.1-k*.31,2.8-k*.3,'#207980');
      c.restore();
    }
    nadadeira(-1);
    c.save();c.translate(35+cos(fase-1)*3,-2+sin(fase+.7)*3);
    c.rotate(.095*sin(fase-1));
    q('M-21 -9Q-10 -11 -5 -16C14 -24 27 -9 21 6Q16 21 -8 14L-21 10Z',pele,tinta,2.3);
    q('M-11 9Q7 8 21 2Q16 19 -7 13','#fff1b3');
    q('M11 5Q15 9 21 4',null,tinta,1.4);o(18,-2,1.1,1.4,tinta);
    for(let k=0;k<3;k++)o(-6+4*k,-10-3*sin(k),1.7,1.25,'#298486');
    o(2,5,4,1.8,'#ffa68b');
    if(t%4.5<.14)q('M-1 0Q4 -5 10 -1',null,tinta,2.4);
    else{
      o(5,-3,6.1,7.7,'#fffbdc',tinta,1.6);
      o(6,-3,4.8,6.8,g(-6,4,'#142341','#275b75','#48dcdf'));
      o(6,-4,3.3,4.3,'#0b2033');o(4,-6,2.1,2.1,'white');o(8,-1,1,1,'white');
      q('M-3 -9L1 -8Q7 -14 11 -6Q5 -10 0 -5Z',tinta);
    }
    c.restore();
    o(-4,2,35,24,g(-18,26,'#fffaad','#e7a54b','#ffea99'),tinta,2.5);
    for(let k=0;k<14;k++){
      const a=k*PI/7;
      o(-4+31*cos(a),2+21*sin(a),2.4,1.62,'#b07342');
    }
    o(-4,-2,31,22,g(-24,16,'#7df6d5','#147b77','#122d4e'),tinta,1.6);
    q('M-32 -9L-19 -7 -12 -15 -14 -22M-19 -7L-20 4 -31 8M-20 4L-9 12 -9 19M-9 12L6 10 13 16M6 10L13 -2 25 0M13 -2L6 -14 12 -20M6 -14L-12 -15',null,'#ffd880',1.5);
    q('M-16 -6L-10 -12 4 -11 10 -2 4 7 -8 9 -17 3Z',g(-14,9,'#51e5af','#1b8883','#214e66'));
    q('M-26 -14Q-12 -28 7 -20L-8 -17Q-16 -19 -26 -14','#d1ffda');
    q('M-5 -10Q-4 -3 5 -2Q-4 -1 -5 7Q-6 -1 -14 -2Q-6 -3 -5 -10',ouro);
    nadadeira(1);
    c.translate(22,-14);c.rotate(sin(fase)*.23);
    for(let k=0;k<5;k++){
      c.rotate(.4*PI);
      q('M0 0C-13 -9 1 -16 4 -9Q6 -6 0 0',cor,'#75394b',1.1);
      o(0,-7,1.6,2.5,'#ffedbd88');
    }
    o(0,0,4,4,'#ffdc57','#aa562c',1);o(-1,-1,1.6,1.6,'#fff8d3');
    c.restore();
  }
  // Leques de coral, ervas e bolhas sobre manchas irregulares de areia clara.
  function jardimCoral(c,x,y,t,i,mar){
    c.save();c.translate(x,y);
    const {o,q,g}=pincel(c),semente=51+i*97;
    for(let k=0;k<14;k++){
      const a=2*PI*k/14,r=74+42*sorte(k+semente);
      const u=r*cos(a),v=r*sin(a)*.81;
      if(!mar(x+u,y+v))continue;
      luz(c,u,v,74,'#85ecc586');
      o(u,v,24+27*sorte(k+56),21,'#61cfbc5c');
      for(let j=0;j<7;j++){
        const z=semente+8*k+j;
        o(u+sorte(z)*62-31,v+sorte(-z)*36-18,1+sorte(z)*4,1.3,j%2?'#21698155':'#fff0b765');
      }
      if(k%2!==i%2)continue;
      c.save();c.translate(u,v);c.globalAlpha*=.78;
      const tam=.5+sorte(k*17+semente)*.7;c.scale(tam,tam);
      o(0,7,33,12,'#08486466');
      for(let j=-3;j<=3;j++){
        c.save();c.rotate(j*.41+.16*sin(2*t+j+k));c.scale(.78,.47+.54*sorte(k*8+j));
        q('M0 5Q-18 -13 -3 -40Q12 -22 0 5',g(-40,4,'#ddf67a','#36b884','#116785'),'#186f7e',1);
        q('M0 1Q-4 -13 -3 -32',null,'#c5ffb4a8',1);c.restore();
      }
      for(let j=-1;j<=1;j++){
        c.save();c.translate(8*j,4);c.rotate(j*.69+sin(t+k)*.05);
        const tr='M0 1Q2 -11 -2 -25M0 -10Q10 -14 9 -21M0 -6Q-10 -9 -10 -15';
        q(tr,null,'#79465f',6);q(tr,null,g(-27,1,'#ffeda0',['#ff7472','#da91ff','#ffa252'][i],'#b54868'),4);
        c.restore();
      }
      for(let j=-2;j<=2;j++)o(9*j,8+cos(j)*3,7,4,g(4,13,'#97deb7','#21658a'));
      c.restore();
      const f=(t*.48+sorte(k))%1;
      c.save();c.globalAlpha*=sin(PI*f);
      o(u+7*sin(6*f),v-56*f,3+2*f,3+2*f,'#8ff5ff49','#dfffff',1);
      o(u+7*sin(6*f)-1,v-56*f-2,1,1,'#faffe6');c.restore();
    }
    c.restore();
  }
  // Guardião da oficina. A ponta da cauda segue o quadril com atraso.
  function jaglion(c,x,y,t,lado=1,tam=1,salto=0,acordado=false){
    const {q,o,g}=pincel(c),a=floor(t*20)%40*PI/20;
    const pelo='#ffbd54',linha='#4d2932',creme='#fff1bf',sombra='#a6452f';
    const ar=sin(a)*1.5,olhos=acordado&&t%3.85>.14;
    c.save();c.translate(x,y);c.scale(lado*tam,tam);
    const curva=sin(a-.5)*9;
    const cauda='M-15 -11C-52 -2 '+(-59+salto*14)+' '+(-42+curva)+' -47 '+(-43+curva)+' Q-33 '+(-46+curva)+' -39 '+(-34+curva);
    q(cauda,null,linha,10);q(cauda,null,pelo,6);
    c.save();c.translate(-39,-34+curva);c.rotate(.42*sin(a));
    q('M-3 -3Q-10 0 -3 9L-1 6 2 10Q10 2 3 -4Z',sombra,linha,1.9);
    q('M-3 -1L0 5 1 0','#ff9e3b');c.restore();
    c.save();c.rotate(-salto*.16);
    o(-8,-18,22+salto*6,16,g(-34,0,'#fdb748','#d97438'),linha,2.6);
    o(-12,-9,12,6,creme);
    for(let k=0;k<3;k++)o(-24+k*5,-20+4*sin(k*3.8),2.4,2.6,'#883738');
    for(const d of [-1,1]){
      c.save();c.translate(-14+d*7,-10);c.rotate(salto*(1.13+d*.21));
      q('M-8 -5Q-13 2 -7 6L3 9Q14 10 8 0L5 -5',pelo,linha,2);
      o(3,4,7,4,creme);c.restore();
    }
    for(const d of [-1,1]){
      c.save();c.translate(9+d*7,-19);
      c.rotate(-salto*(1.35+d*.33));
      q('M-6 0L-6 12Q-9 19 -1 19L8 19Q15 17 9 10L5 -1',pelo,linha,2.2);
      o(3,14,7.5,4.2,creme);
      for(const k of [2,6])q('M'+k+' 15v3',null,'#b47152',1);c.restore();
    }
    c.restore();
    c.translate(2+6*salto,ar-1-4*salto);
    c.save();c.translate(-9,-26);c.rotate(.1*sin(a)+salto*.48);
    q('M4 0Q-16 4 -32 -5L-28 1 -39 5Q-29 16 3 8Z','#009b9a','#113952',2.2);
    q('M1 5Q-16 11 -31 3Q-10 6 1 2','#5df0cd');c.restore();
    q('M-15 -29Q3 -20 22 -29L20 -20Q3 -13 -14 -22Z','#0db5a2','#163844',2);
    o(8,-18,5,5,'#ffce47',linha,1.4);o(7,-20,2,1.3,creme);o(9,-16,1,1,linha);
    c.translate(1,-47+ar*.32);c.rotate(.048*sin(a-.6)-salto*.1);
    q('M-24 -18L-31 -6 -27 -6 -35 7 -30 6Q-31 14 -24 22L-23 17 -13 28 -10 22 0 26 9 21 16 25 21 16 28 20 27 11 32 12 28 -5 23 -17Z',
      g(-22,26,'#ffb32d','#d96728','#9b3534'),linha,2.4);
    for(const d of [-1,1]){
      c.save();c.translate(d*21,-16);c.scale(d,1);c.rotate(.11*sin(a+d)-.25*salto);
      o(0,0,11,12,g(-12,10,'#6e2e32','#ffb139'),linha,2.1);
      o(0,1,7,8,'#a34744',linha,1.5);o(0,3,5,5,'#ff9670');
      q('M-7 7L-1 1 -1 6 4 4 1 10',creme);c.restore();
    }
    q('M-25 1Q-28 -15 -12 -20L-16 -25Q-8 -27 -4 -24L-6 -30Q4 -30 8 -22L14 -25 13 -20Q28 -15 26 3L30 8 25 9Q24 21 2 22Q-16 23 -25 12L-30 10 -26 7 -31 5Z',
      g(-30,21,'#fff199','#ffbc46','#f79538'),linha,2.1);
    q('M-15 -18Q-8 -23 0 -19L-8 -15 0 -16 -4 -12Q-11 -17 -15 -18','#fff095');
    q('M-23 9Q-12 11 -7 6Q0 1 7 7Q14 12 25 8Q20 21 2 21Q-17 21 -23 9',creme);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      for(const [u,w,b] of [[20,-9,2.3],[16,-14,2],[22,4,1.7],[19,8,1.2],[5,-15,1.8]])o(u,w,b,b*.82,'#974134');
      if(olhos){
        o(11,0,7.8,9.6,'#fffbe0',linha,1.6);
        o(10,0,6,8.9,g(-7,8,'#0d2137','#115769','#45ead1'));
        o(10,-1,4,6.5,'#112536');o(8,-4,2.8,2.7,'white');o(13,3,1.4,1.4,'#bcffff');
        q('M3 -4Q8 -12 20 -8L18 -5Q12 -10 3 -4',linha);
      }else q('M4 1Q10 8 18 1L20 0',null,linha,2.5);
      o(16,10,4,1.6,'#f28d68');c.restore();
    }
    q('M-3 7Q0 5 4 7Q1 13 -3 7',linha,linha,1);
    q('M-5 12Q-3 15 0 11Q3 15 6 12',null,linha,1.5);
    c.restore();
  }

  // Cada meia-ponte corre por dentro do próprio apoio. A cremalheira,
  // os dentes das rodas e a sombra acompanham o curso do tabuleiro.
  function ponteMovel(c,a,t,f){
    const {o,q,g,r}=pincel(c);
    c.save();c.translate(a.x,a.y);
    if(a.vertical)c.rotate(PI/2);
    const metal='#3d2634',bronze=g(-10,10,'#ffe989','#c87333','#774033');
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      o(56,6,22,16,'#0b3a5255');
      o(57,3,20+sin(t*3)*2,15,null,'#cdffff92',1);
      if(f>.03){
        c.save();c.globalAlpha*=f;
        for(let i=0;i<5;i++){
          const u=(t*.58+i*.2)%1;
          q('M'+(10+32*u)+' -20q-4 9 0 15t0 18',null,'#b4fff296',1.3);
        }
        c.restore();
      }
      c.save();c.beginPath();c.rect(-.5,-13,49,27);c.clip();
      c.translate(48*f,0);
      r(-.2,-9,50,20,1,'#613136',metal,1.4);
      for(let j=0;j<8;j++){
        const x=j*6;
        r(x,-8,6,16,1,g(-8,8,'#ffe3a0',j%2?'#d78947':'#ffc169','#8f472f'),metal,.7);
        q('M'+(x+2)+' -6q2 5 0 11',null,'#9a4e36',.7);
      }
      for(const y of [-9,6]){
        r(0,y,49,3,.4,'#25747d','#342735',.9);
        for(let x=3;x<=48;x+=6)o(x,y+1,1,1,'#ffdf81');
      }
      r(-.3,-10,4,20,1,bronze,metal,1);c.restore();
      r(47,-13,18,27,3,g(-14,14,'#77dcd3','#096273','#103247'),metal,1.7);
      r(49,-11,14,22,2,bronze,metal,1);
      for(const y of [-11,11]){
        c.save();c.translate(56,y);c.rotate(f*PI*(y>0?-1:1));
        for(let j=0;j<8;j++){c.rotate(PI/4);r(-2,4,4,4,.5,'#fdca64',metal,.8)}
        o(0,0,6,6,'#ec9740',metal,1);o(0,0,4,4,'#077183',metal,1);o(-1,-1,1.7,1.7,'#b6fff4');
        c.restore();
      }
      o(56,0,6,6,metal);o(56,0,4,4,f>.98?'#70ffde':'#ffc464');o(55,-1,2,2,'white');
      c.restore();
    }
    c.restore();
  }
  return {jaglion,ponteMovel,tartaruga,jardimCoral,coruja,lampiaoDaLua,festejar,andorinha,flamula,pelicano,arraia,baixio,sirizinho,bigode,panorama,jubarte,golfinho,caleb,recife,nadar,passo,marcas,impacto,ataque,derrubar,folhas,susto,sarue};
})();
