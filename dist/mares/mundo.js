const Mundo=(()=>{
  const {pincel,luz,linha,sorte}=Paisagem;
  const {cos,sin,PI}=Math;
  function icone(cv,n){
    cv.width=cv.height=120;
    const ctx=cv.getContext('2d');
    if(n==='pausa'){
      const {r}=pincel(ctx);
      for(const x of [28,69])r(x,22,23,76,7,'#ffdc88','#793b19',3);
      return;
    }
    const i=typeof n==='number'?n:{mapa:8,diario:9,oficina:10}[n];
    const {img,caixas}=Arte.folhas.itens;
    function pintar(){
      const [,,w,h]=caixas[i],m=112/Math.max(w,h);
      Arte.por(ctx,'itens',i,60,60+h*m/2,w*m);
    }
    if(img.complete&&img.naturalWidth)pintar();
    else img.addEventListener?.('load',pintar,{once:true});
  }
  function rato(c,x,y,d,t){Arte.animar(c,'rato',0,t*2.7,x,y+11,29,d||1)}
  function fruto(c,b,t){
    c.save();
    if(b.hit>0)c.globalAlpha=.64;
    const pulso=sin(t*18+b.idade);
    luz(c,b.x,b.y-10,23,b.cor+'70');
    Arte.animar(c,'fruto',0,t*2.2+b.idade,b.x,b.y+11-pulso*1.6,44);
    c.restore();
  }
  const ringues=new Image();
  ringues.src='arenas.webp';
  function arena(c,x,i,t,cor,w,h,cx,cy){
    c.save();c.translate(x,272);
    const {q,o,g}=pincel(c);
    const sw=ringues.naturalWidth/2,sh=ringues.naturalHeight/2;
    const largura=Math.max(790,w+(w<h?329:72)),altura=Math.max(478,h+(w<h?104:147));
    if(sw)c.drawImage(ringues,(i-1)%2*sw+1,Math.floor((i-1)/2)*sh+1,sw-2,sh-2,-largura/2,-altura/2,largura,altura);
    else o(0,0,650,510,g(-230,220,'#12162c',cor,'#110e27'));
    o(0,0,224,156,null,'#fff6b867',1.2);
    for(let j=0;j<38;j++){
      const a=j*2.4+t*.11;
      const ax=cos(a)*244,ay=sin(a)*163+sin(j+3*t)*17;
      luz(c,ax,ay,11,cor+'bb');o(ax,ay,1.5,1.5,'#fffad0');
    }
    c.restore();
  }
  function rosa(c,x,y,tam){
    c.save();c.translate(x,y);c.scale(tam,tam);
    const {o,q}=pincel(c);
    o(0,0,68,68,'#f4d292','#d5915d',2);
    o(0,0,63,63,null,'#c58852',1);
    o(0,0,37,37,null,'#c58852',1);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      q('M0 -51L10 -10 0 0 -10 -10Z',i%2?'#daaa69':'#bd8352');
      q('M0 -51L0 -1 -10 -10Z','#ffdea0');
      o(0,-58,1.7,1.7,'#be844d');
    }
    o(0,0,8,8,'#ffda90','#bf8450',2);c.restore();
  }
  // Água em três planos. Os quatro espelhos passam do fundo para a frente da fonte.
  function fonte(c,x,y,t,tempos,atras){
    const {o,q,r,g}=pincel(c),linha='#533353',ouro='#ffda82';
    const bronze=g(-109,-8,'#fbe694','#bf7545','#fff2c5','#775071','#edb65e');
    const agua=g(-60,13,'#94ffff','#37dfe1','#2785b1','#2c548d');
    const f=Math.floor(t*24)%32/32;
    c.save();c.translate(x,y);
    if(atras)c.globalAlpha*=.42;
    function reflexos(frente){
      for(let i=1;i<=4;i++){
        const a=t*.56+i*PI/2,z=sin(a),b=cos(a);
        if(frente!==(z>0))continue;
        const cor=['','#c896ff','#ff8653','#78f7ff','#ffcd58'][i];
        c.save();c.translate(77*b,z*44-42+3*cos(t*3+i));c.scale(1+z*.17,1+z*.17);
        luz(c,0,0,31,cor+(tempos?.[i]?'dd':'66'));
        q('M0 -29L17 0 0 29 -17 0Z',bronze,linha,1.6);
        o(0,0,16,20,g(-18,18,cor,'#24234d','#593e5d'),ouro,2);
        c.save();c.beginPath();c.ellipse(0,0,15,19,0,0,2*PI);c.clip();
        Arte.altura(c,'chefes',(i-1)*4,0,29,47,1);
        q('M-18 -6L5 -20 18 -20 -17 5Z','#fffed95a');c.restore();
        if(tempos?.[i])q('M-7 17L-2 22 8 12',null,'#98ffda',3);
        c.restore();
      }
    }
    function bacia(h,rx,ry){
      o(0,h+6,rx,ry,'#563f63',linha,2);
      o(0,h+3,rx,ry,'#bf7c46',ouro,1.5);
      o(0,h,rx,ry,agua,'#fff2ba',3);
      for(let j=0;j<3;j++){
        const k=(f+j/3)%1;
        c.save();c.globalAlpha*=1-k;
        o(0,h,rx*k,ry*k,null,'#e7ffff',1.5);c.restore();
      }
    }
    o(3,11,69,28,'#54314d59');reflexos(false);
    bacia(0,58,23);
    q('M-22 -1Q-9 -5 -13 -49H13Q9 -5 22 -1 Q0 11 -22 -1Z',bronze,linha);
    r(-17,-28,34,6,3,ouro,linha);
    bacia(-51,34,12);
    for(let j=-3;j<=3;j++){
      const x=j*10,s=2*sin(f*PI*2+j);
      const tr='M'+x+' -48q'+(x*.35+s)+' 4 '+(x*.48+s)+' '+(58-j*j*1.26);
      q(tr,null,'#49edff9a',6);q(tr,null,'#d5ffffb3',1.8);
      for(let k=0;k<4;k++){
        const u=(f+k/4+j*3.4+13)%1;
        o(x+x*.47+sin(j*11+k*6)*6,(9-j*j)-24*u*(1-u),1.6,1.1,'#e8ffff');
      }
    }
    q('M-9 -52L-17 -80 0 -70 17 -80 9 -52Z',bronze,linha);
    c.save();c.translate(0,-97+4*sin(2*t));
    luz(c,0,0,48,'#97fffcad');
    q('M0 -24L15 0 0 24 -15 0Z',g(-22,22,'#fffdb1','#64ffff','#6166db'),ouro,2);
    q('M0 -22L-12 0 0 6Z','white');q('M12 0L0 6V20Z','#383f8d');
    for(let i=0;i<8;i++){
      const a=i*PI/4+t;
      o(23*cos(a),11*sin(a),2,2,'#fff2ac');
    }
    c.restore();reflexos(true);c.restore();
  }

  // Os sinais acompanham a área da colisão e a contagem da simulação.
  function perigo(c,z,t){
    const {o,q,g}=pincel(c);
    const f=Math.min(1,1-z.espera/.93),ativo=z.espera<=0;
    const u=Math.floor(t*24)%24/24,onda=u*2*PI;
    c.save();c.translate(z.x,z.y);
    if(z.modo==='tinta'){
      const r=z.r+5;
      c.translate(0,272-z.y);
      c.beginPath();c.rect(-r,-182,2*r,364);c.clip();
      c.fillStyle=ativo?'#472060cf':'#a948de4d';c.fillRect(-r,-182,r*2,364);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        const x=r-1;
        q('M'+x+' -184V184',null,'#ffd8ec',2);
        for(let j=-6;j<=6;j++){
          const y=j*32+(ativo?32*u:0);
          c.save();c.translate(x-7,y);
          q('M0 -8L4 0 0 8 -4 0Z',ativo?'#ecc6ff':'#ffd696');
          c.restore();
        }
        const trilha=(1-f)*-345+165;
        q('M0 -183Q'+(d*9)+' -90 0 '+trilha,null,ativo?'#f0b7ff':'#4c155d',ativo?7:4);
        c.restore();
      }
    }else{
      const r=z.r+6;
      o(0,0,r,r,ativo?'#20385b9e':'#381a285c',z.cor,2);
      if(!ativo){
        c.strokeStyle='#fff5c4';c.lineWidth=3;c.beginPath();c.arc(0,0,r-3,-PI/2,f*2*PI-PI/2);c.stroke();
        for(let i=0;i<4;i++){
          c.rotate(PI/2);c.save();c.translate(0,-r);
          q('M-5 -6L0 3 5 -6Z','#ffe392','#4c2341',1);c.restore();
        }
      }
      if(z.modo==='pedra'){
        const y=-(1-f*f)*126;
        luz(c,0,y,42,'#ff941ca4');
        if(!ativo){
          c.save();c.translate(0,y);c.rotate(f*5);
          q('M-17 2Q-17 -17 -5 -15L10 -13 17 -1 9 14 -8 15Z',g(-16,15,'#ffd477','#ce471a','#431c31'),'#ffe4a2',1.6);
          q('M-13 -8L-3 -4 2 6 7 2 15 3M-3 -4L5 -12',null,'#ffec82',2.6);c.restore();
        }else for(let i=0;i<9;i++){
          c.rotate(2*PI/9);
          q('M0 0L-4 -11 2 -16 1 -29',null,i%2?'#fff6a9':'#ff582c',3);
        }
      }else{
        for(let i=0;i<6;i++){
          const a=i*PI/3+onda;
          const x=cos(a)*r*.48,y=sin(a)*r*.49;
          o(x,y,r*.49,r*.33,ativo?'#a6ecff73':'#a6ecff24');
        }
        if(ativo)for(let i=0;i<3;i++){
          c.save();c.rotate(onda+i*PI*2/3);
          q('M-28 -5Q-15 -43 20 -27Q-6 -34 -28 -5','#e5ffff');c.restore();
        }
      }
    }
    c.restore();
  }
  function investida(c,b){
    const {q,o}=pincel(c);
    const dx=b.impulso*.53,dy=b.impulsoY*.53;
    const d=Math.hypot(dx,dy),f=1-b.aviso/.72;
    c.save();c.translate(b.x,b.y-32);c.rotate(Math.atan2(dy,dx));
    const via='M0 0H'+d;
    q(via,null,'#ff64563b',70);q(via,null,'#ff6e53b3',4);
    for(const l of [-1,1]){
      q('M0 '+l*35+'H'+d,null,'#ffe9a6',1.5);
    }
    for(let x=f*32;x<d;x+=32){
      c.save();c.translate(x,0);q('M-8 -10L3 0 -8 10',null,'#fff5b7',3);c.restore();
    }
    o(d,0,12,12,null,'#ffdf73',2);
    c.restore();
  }
  // O tamanho do núcleo segue o raio do projétil. A cauda é apenas luz.
  function disparo(c,b,i,t){
    const {q,o,g}=pincel(c);
    const f=Math.floor(t*36)%24/24,a=f*2*PI;
    const cores=['','#cc8aff','#ff8736','#84fcff','#ffda68'];
    c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));c.scale(b.raio/6,b.raio/6);
    const cor=cores[i];
    luz(c,0,0,19,cor+'91');
    if(i===1){
      q('M6 0 Q-5 -11 -17 1 Q-9 0 -6 4 Q0 9 6 0','#8524ca','#f7c2ff',1.2);
      o(-14,4*sin(a),2,2,cor);q('M5 0L-5 -2 -3 2Z','white');
    }else if(i===2){
      const x=-19-6*cos(a);
      q('M'+x+' 0Q-14 -1 -18 -8Q-9 -4 -5 -6C9 -11 11 9 -3 6L-17 7 -10 4Z',g(-6,7,'#ffed6b','#ff6226','#ae2121'),'#fff1a4',1);
      q('M-10 0Q4 -8 5 0Q4 6 -10 0','#fff9c8');
    }else if(i===3){
      c.rotate(a);o(0,0,6,6,'#3574d3','#defaff',1);
      for(let j=0;j<3;j++){c.rotate(PI*2/3);q('M-11 0Q-6 -12 3 -5Q-6 -7 -11 0',cor)}
      o(0,0,3,3,'#edffff');
    }else{
      q('M-18 0L-2 -4 6 0 -2 4Z','#ff983e','#ffeb99',1);
      c.rotate(a);q('M0 -8L2 -2 8 0 2 2 0 8 -2 2 -8 0 -2 -2Z','white','#ffce53',1);
    }
    c.restore();
  }
  function poste(c,x,y,t){
    const {q,o,g,r}=pincel(c);
    c.save();c.translate(x,y);
    const bronze=g(-86,0,'#fff1ac','#f5a65d','#91483e','#ffc364'),linha='#42263d';
    o(0,2,21,6,'#28163460');r(-15,-10,30,12,4,bronze,linha,2);
    r(-11,-72,22,62,4,'#fff4de',linha,2);
    c.save();c.beginPath();c.rect(-10,-70,20,59);c.clip();
    c.translate(0,(t*16)%30);
    for(let k=-8;k<0;k++){
      q('M-11 '+(15*k)+'l22 -12v8l-22 12Z',k%2?'#d73247':'#24629d');
    }
    c.restore();
    r(-8,-69,4,57,2,'#ffffff91');r(5,-70,5,59,2,'#311e434d');
    r(-14,-78,28,10,4,bronze,linha,1.8);
    o(0,-88,12,12,g(-99,-75,'#fff','#ffeb92','#ff9446'),linha,2);
    luz(c,0,-88,34,'#ffda8199');c.restore();
  }
  function tesoura(c,x,y,t,tam){
    const {o,q,g}=pincel(c);
    c.save();c.translate(x,y);c.scale(tam,tam);
    for(const d of [-1,1]){
      c.save();c.rotate(d*(.51+.19*sin(3*t)));c.scale(d,1);
      q('M0 20L-3 -2Q-7 -30 1 -43L4 4Z',g(-38,17,'#fff','#b2edef','#4a6e9d','#ffc65e'),'#312643',2);
      o(0,22,9,12,null,'#492336',7);o(0,22,9,12,null,'#ffbf52',3.7);
      c.restore();
    }
    o(0,0,5,5,'#ffec9f','#6d3644',1.8);c.restore();
  }
  // O piso fica numa única camada. A borda interna coincide com a elipse de movimento.
  let pisoSalao;
  function salao(){
    if(pisoSalao)return pisoSalao;
    const cv=document.createElement('canvas');cv.width=1320;cv.height=980;
    const c=cv.getContext('2d'),{o,g,q}=pincel(c);
    c.scale(2,2);c.translate(330,245);
    const ouro='#ffdf94',linha='#563045';
    o(0,9,264,191,'#0334538a');
    o(0,4,259,187,'#422044',linha,3);
    o(0,0,257,185,g(-170,170,'#edbc78','#88405c','#fcac5b'),ouro,2);
    c.save();c.scale(1,.717);
    for(let i=0;i<84;i++){
      c.rotate(PI/42);
      q('M-9 -254L9 -254 8 -232 -8 -232Z',['#dd5354','#fff2c1','#2580a5','#fff2c1'][i%4],linha,1.4);
      o(0,-243,2.3,2.3,'#ffd778');
    }
    c.restore();
    o(0,0,231,164,'#133c5a',ouro,2);
    o(0,0,223,156,g(-154,150,'#65b7bb','#76ccd0','#4587a1'),ouro,3);
    c.save();c.beginPath();c.ellipse(0,0,222,155,0,0,2*PI);c.clip();
    c.globalAlpha=.29;o(0,0,225,159,Natureza.textura(c,5)||'#bad9ba');
    c.globalAlpha=1;
    c.save();c.scale(1,.7);
    for(let i=0;i<24;i++){
      c.rotate(PI/12);
      q('M0 -219C-33 -209 -34 -145 0 -90Q46 -174 0 -219Z','#ffffff16','#ffface6e',1.4);
      q('M0 -216L7 -197 0 -168 -7 -197Z','#f6edbd69');
    }
    for(let i=0;i<3;i++)o(0,0,98+i*6,98+i*6,null,'#ffffc766',2);
    c.globalAlpha=.26;tesoura(c,0,6,1,1.92);c.restore();
    for(let j=0;j<380;j++)o(450*sorte(j*19)-225,320*sorte(j*47)-160,1+2*sorte(j),1,j%3?'#fafffc44':'#19435929');
    c.restore();
    for(let i=0;i<8;i++){
      const a=i*PI/4,x=244*cos(a),y=175*sin(a);
      o(x,y,10,8,'#2b4b70',ouro,2);o(x,y,5,5,'#85fff3');o(x-2,y-2,2,2,'white');
    }
    pisoSalao=cv;return cv;
  }
  function arenaBigode(c,b,t,w,h,cx,cy){
    const {o,r,g,q}=pincel(c);
    c.save();c.translate(b.base,272);
    r(cx-b.base,cy-272,w,h,0,g(-210,241,'#0b335f','#15738f','#10315a'));
    c.save();c.globalAlpha=.47;c.translate(5*sin(t*.6),6*cos(t*.37));
    r(cx-b.base-10,cy-282,w+20,h+20,0,Natureza.textura(c,1)||'#1d8998');
    c.restore();
    for(let k=0;k<3;k++){
      const u=(t*.47+k/3)%1;
      c.save();c.globalAlpha=1-u;
      o(0,5,259+u*51,188+u*39,null,'#a4fff1',1.6);c.restore();
    }
    c.drawImage(salao(),-330,-245,660,490);
    for(const d of [-1,1]){
      poste(c,d*240,-62,t);poste(c,d*246,92,t);
    }
    for(let i=0;i<34;i++){
      const a=2*PI*i/34+t*.14,x=277*cos(a),y=207*sin(a)+sin(i+t)*8;
      luz(c,x,y,14,b.fase?'#ff98cd99':'#65fff599');o(x,y,2,2,'#ffefb2');
    }
    if(b.linhas){
      c.save();c.beginPath();c.ellipse(0,0,223,156,0,0,2*PI);c.clip();
      for(const l of b.linhas){
        c.save();c.translate(l.x-b.base,l.y-272);c.rotate(l.ang);
        const risco=b.cortando;
        r(-510,-l.r,1020,2*l.r,0,risco?'#ff475ac7':'#96144685','#fff0a4',1.5);
        if(risco){
          q('M-510 0H510',null,'#fff7d5',7);
          for(const d of [-1,1])tesoura(c,d*(1-b.cortando/.38)*212,0,t,.55);
        }else{
          for(let j=-11;j<=11;j++){
            c.save();c.translate(j*42+(t*73)%42,0);
            q('M-6 -8L3 0 -6 8',null,'#fff4b7',2.5);c.restore();
          }
        }
        c.restore();
      }
      c.restore();
    }
    c.restore();
  }
  function bolha(c,b,t){
    const {o,g}=pincel(c);
    c.save();c.translate(b.x,b.y);
    o(0,0,b.raio,b.raio,g(-9,9,'#fff6be','#ff7592','#991755'),'#59204c',1.4);
    o(-2,-3,2.6,2.2,'#fffde1');o(3,3,1.5,1.5,'#ffc0f3');c.restore();
  }
  return {arenaBigode,poste,tesoura,bolha,icone,rato,fruto,arena,rosa,fonte,perigo,investida,disparo};
})();
