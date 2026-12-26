// Pesca das marés. Todas as durações usam o relógio da simulação, inclusive no celular.
const Pescaria=(()=>{
  const {sin,cos,min,max,abs,PI}=Math;
  const limitar=n=>max(0,min(1,n));
  const recifes=[
    {i:0,x:1120,y:660,nome:'Recife do Sol',peixe:'Asa-de-fogo',cor:'#ffac51'},
    {i:1,x:2872,y:1272,nome:'Recife da Lua',peixe:'Véu-da-lua',cor:'#8eeaff'},
    {i:2,x:3750,y:2020,nome:'Recife das Flores',peixe:'Baiacu-flor',cor:'#ff9fca'}
  ];
  // Os baixios não entram no álbum do Glacê. A vara aqui puxa apenas a rede.
  const baixios=[
    {x:5704,y:936,nome:'Baixio de Jade',cor:'#55eede'},
    {x:5928,y:1448,nome:'Baixio de Ametista',cor:'#efacff'},
    {x:5480,y:1800,nome:'Baixio de Âmbar',cor:'#ffbe65'}
  ].map((a,i)=>({...a,i,rede:true}));
  function perto(a,p){
    return Math.hypot((p.x-a.x)/100,(p.y-a.y)/75)<=1;
  }
  // Priorize água aberta. Em canais estreitos a boia fica no último trecho de água.
  function orla(u,v,tipo){
    let melhor=null;
    for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){
      let n=0;
      for(let j=1;j<=4;j++){
        const a=u+dx*j,b=v+dy*j;
        if(a<0||a>=Ilhas.fim||b< -64||b>=188||tipo(a,b)!=='mar')break;
        n++;
      }
      if(n&&(!melhor||n>melhor.n))melhor={dx,dy,n};
      if(n===4)break;
    }
    return melhor;
  }
  function iniciar(p,dx,dy,noite,recife=null){
    if(recife?.rede)return {x:p.x,y:p.y,dx,dy,recife,fase:'fisgada',seg:0,toque:0,
      preciso:true,impulso:0,peixe:.5,vara:.5,vel:0,captura:0};
    return {x:p.x,y:p.y,dx,dy,recife,fase:'mira',noite,seg:0,mira:0,espera:5,
      toques:0,toque:0,peixe:.5,vara:.5,vel:0,captura:.28};
  }
  function acao(f){
    if(f.fase==='mira'){
      f.preciso=abs(f.mira-.72)<.12;
      f.fase='isca';f.seg=0;f.espera=(f.preciso?3.6:6)*(f.golfinho?.6:f.papel?.75:1);
    }else if(f.fase==='isca'&&f.toque<=0&&f.seg>.32){
      f.toques++;f.toque=.26;f.espera-=.91;
    }else if(f.fase==='fisgada')f.impulso=.14;
  }
  const tolerancia=f=>f.recife?.rede ? .16 : f.preciso ? .205 : .17;
  function passo(f,dt,segurar){
    f.seg+=dt;f.toque-=dt;
    if(f.fase==='mira'){
      f.mira=(1-cos(f.seg*3.6))*.5;
      return f.seg>20?'soltou':null;
    }
    if(f.fase==='isca'){
      f.espera-=dt;
      if(f.espera<=0){f.fase='fisgada';f.seg=0;f.impulso=0;return 'mordeu'}
      return;
    }
    f.impulso-=dt;
    // Asas dão arrancadas, o véu faz arcos largos e o baiacu para antes de inverter.
    const i=f.recife?.i;
    const rede=f.recife?.rede;
    if(rede){
      // O primeiro nó flutua devagar. Os outros fazem uma pausa ou trocam de corrente.
      const z=max(0,f.seg-.55);
      f.peixe=i===0?.5+.32*sin(z*1.33):
        i===1?.5-.3*Math.tanh(1.8*sin(z*1.25)):.5+.29*sin(z*1.57)+.08*sin(z*3.14);
    }else f.peixe=i===0?.5+.25*sin(f.seg*2.2)+.09*sin(f.seg*4.4):
      i===1?.5+.34*sin(f.seg*1.58):
      i===2?.5+.3*Math.tanh(2*sin(f.seg*1.54)):
      .5+.265*sin(f.seg*1.96)+.075*sin(f.seg*4);
    f.vel+=((segurar||f.impulso>0?.65:-.65)-f.vel)*min(1,dt*10);
    f.vara=limitar(f.vara+f.vel*dt);
    const dentro=abs(f.peixe-f.vara)<tolerancia(f);
    if(rede){
      f.captura=limitar(f.captura+dt*(dentro?.235:-.09));
      if(f.captura>=1)return 'livre';
      if(f.seg>=20)return 'soltou';
      return;
    }
    f.captura=limitar(f.captura+dt*(dentro?.32:-.10));
    if(f.captura>=1)return 'pegou';
    if(!f.captura||f.seg>21)return 'soltou';
  }
  // Seis perfis em 32 poses. A cauda segue a curva da coluna com atraso.
  const paleta=[
    ['#276782','#49c8bf','#ddffed','#ff7850','#ffd669'],
    ['#ac4229','#ff981f','#fff4a6','#d83f32','#ffdb45'],
    ['#232459','#506aba','#c1eeff','#7361db','#63fffc'],
    ['#9e203e','#ff6331','#ffeb77','#e82a22','#ffa51a'],
    ['#303066','#9275da','#cefcff','#396ac5','#a5fff9'],
    ['#8e336f','#fc7198','#ffeed2','#db3370','#ffb94b']
  ];
  function retrato(c,i,f){
    const {q,o,g}=Paisagem.pincel(c);
    const [escuro,cor,luz,fin,dourado]=paleta[i];
    const tinta='#142343',branco='#fff9df',onda=sin(f),volta=cos(f),flor=i===5;
    const altura=[.8,.92,.87,1,1.05,1.43][i];
    const cauda=7*sin(f-1.25);
    const ponta=flor?-29:-34;
    function estrela(x,y,tam){
      c.save();c.translate(x,y);c.scale(tam,tam);
      q('M0 -6Q0 -1 5 0Q0 1 0 6Q0 1 -5 0Q0 -1 0 -6',branco);c.restore();
    }
    c.save();c.translate(0,1.7*volta);c.rotate(.042*onda);
    // Caudas em leque, bifurcada e de fita.
    c.save();c.translate(ponta,cauda);c.rotate(-.28*onda);c.scale(.89+.08*volta,.9+.08*onda);
    const membrana=g(-23,23,dourado,fin,escuro,fin,dourado);
    if(i===4){
      for(const d of [-1,1]){
        c.save();c.scale(1,d);
        q('M5 4 Q-15 0 -23 -26Q-13 -22 -8 -16Q5 -19 5 4Z',membrana,tinta,1.6);
        q('M-18 -21Q-4 -6 3 -10L1 -6Q-9 -5 -18 -21',luz);
        c.restore();
      }
    }else if(flor){
      for(let j=-1;j<=1;j++){
        c.save();c.rotate(j*.72);
        q('M2 2C-10 -20 -32 -9 -28 -1C-34 9 -14 17 2 2Z',g(-9,9,luz,fin,escuro),tinta);
        q('M-22 0Q-10 -2 0 2',null,dourado,1.4);c.restore();
      }
    }else{
      q('M6 2Q-7 -17 -25 -23Q-23 -9 -15 0L-25 21Q-9 19 6 2Z',membrana,tinta,2);
      for(const d of [-1,1]){
        c.save();c.scale(1,d);
        q('M-20 -17Q-6 -4 3 0L-11 -5Z',dourado);
        q('M-20 -12L-8 -3',null,branco,.9);c.restore();
      }
    }
    c.restore();
    // A crista, as meias-luas e o hibisco distinguem as espécies mesmo paradas.
    c.save();c.scale(1,altura);
    if(i===3){
      q('M-21 -8Q-21 -23 -42 -35Q-21 -38 -11 -29L-16 -39Q7 -34 25 -16Z',g(-40,-12,branco,dourado,fin),tinta,2);
      q('M-30 -33Q-12 -30 -6 -18L-12 -20ZM-9 -34L10 -19L5 -17Z',fin);
    }else if(i===4){
      q('M-23 -10C-35 -23 -48 -24 -50 -36Q-37 -30 -29 -34Q2 -43 25 -15Z',g(-38,-8,luz,cor,escuro),tinta,2);
      q('M-37 -30Q-4 -41 9 -21Q-12 -30 -37 -30',dourado);
    }else{
      q('M-16 -9Q-5 -17 -22 -29Q-6 -35 15 -16Z',g(-31,-10,dourado,fin,escuro),tinta,1.8);
      for(let k=0;k<3;k++)q('M'+(-15+k*6)+' -28l10 14',null,luz,1);
    }
    q('M-4 12Q-15 22 -22 25Q-3 29 13 16Z',fin,tinta,1.6);
    const z=cauda/altura;
    const d='M'+ponta+' '+(z-5)+' C-16 '+(z-7)+' -8 -25 19 -21 C39 -19 50 -8 49 4Q51 10 44 11 C30 27 1 22 -15 13 Q-22 8 '+ponta+' '+(z+5)+'Z';
    q(d,g(-22,19,escuro,cor,cor,luz,luz),tinta,2.3);
    c.save();c.clip(new Path2D(d));
    q('M-34 4 Q4 15 49 5L44 23H-36Z',luz);
    if(i===0||i===2){
      q('M-35 '+z+'Q-5 -7 17 -2L10 1Q-6 -1 -34 '+(z+3),escuro);
      q('M-34 '+(z-2)+'Q-5 -11 18 -5Q-6 -8 -34 '+z,branco);
      if(i===2)for(const x of [-14,-3,10])estrela(x,-10+4*cos(x),.67);
    }
    if(i===1||i===3)for(let k=0;k<4;k++){
      c.save();c.translate(-19+10*k,-14);
      q('M0 -8Q-4 5 1 14Q-8 10 -6 -6',i===3?luz:escuro);c.restore();
    }
    if(i===4){
      for(const x of [-12,3,16]){
        c.save();c.translate(x,-6);q('M0 -7A7 7 0 1 0 4 5Q-6 4 0 -7',dourado);c.restore();
      }
    }
    for(let j=0;j<5;j++){
      const x=-18+6*j;
      o(x,4+2*sin(j),flor?2:1.4,flor?2:1.1,flor?escuro:branco);
      if(flor)o(x,-9+3*cos(j),2.6,2.6,luz);
    }
    q('M-9 -12Q5 -23 23 -18Q4 -17 -9 -12',branco);
    q('M16 -8Q8 4 17 12',null,escuro,1.25);
    c.restore();c.restore();
    // A nadadeira peitoral recua durante o impulso.
    c.save();c.translate(12,5*altura);c.rotate(.22*sin(f-.4));
    if(i===3||i===4){
      q('M0 0 Q-24 -7 -53 9Q-41 16 -27 12L-36 20Q-12 20 0 0',g(-2,19,luz,dourado,fin),tinta,1.8);
      q('M-6 2Q-36 4 -43 10Q-19 6 -6 2',fin);
      q('M-7 4L-26 15L-16 8',branco);
    }else{
      q('M1 -2Q-8 -7 -24 10Q-8 18 1 -2',g(-4,13,luz,dourado,fin),tinta,1.6);
      q('M-4 1L-18 9',null,branco,1.1);
    }
    c.restore();
    o(32,7,6.5,2.5,'#ff9294');q('M40 5Q42 '+(9+onda)+' 47 5',null,tinta,1.6);
    const abrir=1-.94*Math.pow(max(0,cos(f-4)),66);
    c.save();c.translate(29,-3);c.scale(1,abrir);
    o(0,0,8.7,9.7,branco,tinta,1.6);
    o(1,0,7,8.7,g(-9,9,tinta,tinta,'#4ccbfc'),tinta,1);
    o(1,-1,4.6,5.9,'#0d183e');o(-1.2,-4.2,2.7,2.7,'#fff');o(4.2,2,1.4,1.4,branco);
    c.restore();
    if(flor){
      c.save();c.translate(15,-25);c.rotate(.13*onda);
      for(let k=0;k<5;k++){c.rotate(PI*.4);o(0,-7,5.2,7.5,g(-14,0,luz,fin),tinta,1.2)}
      o(0,0,4,4,dourado,tinta,1.1);o(-1,-1,1.5,1.5,branco);c.restore();
    }
    if(i===2||i===4)estrela(18,-17,.9+.3*onda);
    c.restore();
  }
  function peixe(c,i,x,y,t,tam,lado=1){
    const fase=t*[1.55,1.14,.92,1.3,.82,.94][i];
    if(tam>120){
      c.save();c.translate(x,y);c.scale(lado*tam/128,tam/128);
      retrato(c,i,Math.floor(fase*32)*PI/16);c.restore();
    }else Arte.ciclo(c,'peixe'+i,fase,x,y+tam*44/128,tam,lado,(ctx,k)=>{
      ctx.translate(0,-44);retrato(ctx,i,2*PI*k);
    },32);
  }
  // A vitrine do diário anima só enquanto o painel estiver aberto. O tempo da
  // aventura (e, portanto, o de uma eventual fisgada) permanece parado.
  function aquario(cv,escolha,achados){
    const c=cv.getContext('2d'),{q,o,g}=Paisagem.pincel(c);
    const {luz,sorte}=Paisagem;
    const fundo=document.createElement('canvas');
    fundo.width=cv.width;fundo.height=cv.height;
    const b=fundo.getContext('2d'),base=Paisagem.pincel(b);
    b.scale(2,2);
    b.fillStyle=base.g(0,220,'#7ef2dc','#179eb1','#12648b','#103066');b.fillRect(0,0,540,220);
    for(let j=0;j<56;j++){
      const x=sorte(j)*540,y=185+23*sin(j);
      base.o(x,y,47,12+52*sorte(j+90),'#08477645');
    }
    for(let j=0;j<22;j++){
      const x=sorte(51*j)*610-30;
      base.q('M'+x+' 0l-90 185h'+(5+27*sorte(j))+'l102 -185Z',base.g(0,185,'#edffda3a','#bdffee00'));
    }
    base.q('M0 163Q65 153 181 185T540 160V220H0Z',base.g(164,220,'#19a9a6','#83d7bb','#ffe69c'));
    for(let j=0;j<225;j++){
      const x=sorte(j*9)*540,y=182+sorte(j)*48;
      base.o(x,y,1+6*sorte(j*21),1,j%2?'#fff6b095':'#18898866');
    }
    for(const d of [-1,1]){
      b.save();b.translate(d<0?540:0,0);b.scale(d,1);
      for(let k=0;k<8;k++){
        const x=18*k,y=168+k*6;
        base.o(x,y,38,26,base.g(y-27,y+11,'#37ad9c','#1d5f7d','#172e60'));
        for(let j=0;j<6;j++)base.o(x-13+j*5,y-19+sin(j)*3,5,4,'#50d6a070');
      }
      for(let k=0;k<2;k++){
        b.save();b.translate(28+k*78,188+k*18);b.scale(1-k*.23,1-k*.34);
        const forma='M0 6C3 -20 -17 -34 -5 -78M-7 -28Q20 -44 16 -66M14 -50Q32 -49 33 -68M-8 -47Q-26 -48 -26 -65M-8 -59Q3 -60 2 -70';
        base.q(forma,null,'#4c3b69',12);
        base.q(forma,null,base.g(-78,0,'#fff29a',k?'#fcab35':'#ff7662','#b6356a'),9);
        for(let j=0;j<12;j++)base.o(-7+sin(j)*4,-5-j*6,1.5,2,'#ffefae99');
        b.restore();
      }
      b.restore();
    }
    const inicio=performance.now();
    let anterior=-100;
    function cena(agora){
      if(!cv.isConnected||!cv.closest('dialog')?.open)return;
      requestAnimationFrame(cena);
      if(agora-anterior<31)return;
      anterior=agora;
      const t=(agora-inicio)/1000,i=escolha();
      c.drawImage(fundo,0,0);c.save();c.scale(2,2);
      luz(c,260+54*sin(.75*t),23,240,'#b4fff654');
      for(let j=0;j<24;j++){
        const x=540*sorte(3*j)+8*cos(t+j);
        o(x,5+sin(j+t)*4,14+24*sorte(j+31),1.7,'#dcfff569');
      }
      // Os demais peixes já registrados atravessam o segundo plano.
      for(let j=0;j<6;j++)if(j!==i&&achados[j]){
        const a=t*.32+2.4*j,x=270+319*sin(a);
        c.globalAlpha=.72;
        peixe(c,j,x,51+j*21+8*sin(t*2+j),t+j,60,cos(a)>0?1:-1);
      }
      c.globalAlpha=1;
      const x=270+42*sin(.91*t),y=106+10*cos(1.6*t);
      o(x,195,78+3*cos(t),6,'#175a7849');
      if(i===2||i===4)luz(c,x,y,135,'#66ffee85');
      peixe(c,i,x,y,t,205);
      for(const d of [-1,1]){
        c.save();c.translate(d<0?540:0,224);c.scale(d,1);
        for(let j=0;j<12;j++){
          const u=j*8,v=-140+8*j,osc=15*sin(t+j);
          c.save();c.translate(u,6*sin(j*5));
          q('M-13 0 Q14 '+(v*.4)+' '+osc+' '+v+' Q'+(osc+27)+' '+(v*.43)+' 8 0Z',
            g(v,0,j%2?'#bdef72':'#54eed0','#128d89','#0c4567'),'#0b666c',1);
          q('M0 0Q'+(osc+9)+' '+(v*.55)+' '+osc+' '+v,null,'#c8ffac7d',1.3);
          c.restore();
        }
        c.restore();
      }
      for(let j=0;j<34;j++){
        const u=540*sorte(j*19)+8*sin(t+j),v=235-((t*(25+sorte(j)*26)+220*sorte(7*j))%255),r=1+4*sorte(j);
        o(u,v,r,r,'#b1ffff14','#ddffff77',.9);o(u-r*.33,v-r*.44,r*.32,r*.2,'#efffffaf');
      }
      c.restore();
    }
    cena(inicio);
  }
  // Barquinho dobrado da guerra de bolinhas da primeira campanha.
  function barquinho(c,x,y,t,tam){
    const {q}=Paisagem.pincel(c);
    c.save();c.translate(x,y);c.rotate(.16*sin(t*4));c.scale(tam,tam);
    q('M-7 0L0 -10 7 0Z','#fffad8','#413358',1.2);
    q('M0 -10L7 0H0Z','#86dce3');
    q('M-13 -4L0 0 13 -4 7 4H-7Z','#fff6cd','#403554',1.5);
    q('M0 0L8 -2 -5 4H-8Z','#f35c4f');
    c.restore();
  }
  function cardume(c,a,t){
    const {o}=Paisagem.pincel(c);
    c.save();c.translate(a.x,a.y);
    Paisagem.luz(c,0,0,144,a.cor+'7f');
    for(let j=0;j<8;j++){
      const ang=PI*j/4,r=108+sin(j*14)*18;
      c.globalAlpha=.58;
      Arte.por(c,'barcos',8,r*cos(ang),r*.67*sin(ang)+21,46+10*cos(j),j%2?-1:1);
      c.globalAlpha=1;
    }
    for(let j=0;j<6;j++){
      const f=t*.75+j*PI/3,dx=cos(f),dy=sin(f);
      const x=dx*(56+j*5),y=dy*35+sin(t*2+j)*5;
      const salto=Math.pow(max(0,sin(t*2+j*3)),6);
      o(x,y,12+salto*6,3,'#09476355');
      if(salto>.14)o(x,y,14+salto*6,4,null,'#dcffffa6',1);
      c.globalAlpha=.83+.17*salto;
      const tam=(28+j*2)*1.17;
      peixe(c,3+a.i,x,y-salto*18,t+j*.25,tam,dy>0?-1:1);
      c.globalAlpha=1;
    }
    for(let j=0;j<20;j++){
      const f=(t*.63+j*.31)%1,x=99*sin(j*34)+4*sin(f*6),y=cos(j*23)*48-24*f;
      o(x,y,.6+1.8*f,.6+1.8*f,null,'#c0ffffa8',.8);
      if(j%3===0)Paisagem.luz(c,x,y,9*sin(PI*f),a.cor);
    }
    c.restore();
  }
  // Move o centro da faixa até os extremos da régua, sem deslocar a área de acerto.
  function regua(c,f,t,w,h){
    const {o,r,q,g}=Paisagem.pincel(c);
    const rede=f.recife?.rede;
    const escala=min(1.43,w/220);
    c.save();c.translate(w*.5,h*.56-min(161,h*.347));c.scale(escala,escala);
    r(-98,-15,196,34,12,g(-15,19,'#1a4660','#0c223a'),'#ffda82',1.4);
    if(f.fase==='mira'){
      r(-79,-3,158,9,4,'#ca693e');
      r(158*.6-79,-4,158*.24,11,3,'#47efab','#edfff4',.8);
      o(158*f.mira-79,1.5,3.8,10,'#fff','#80371e',1);
    }else if(f.fase==='isca'){
      for(let j=0;j<6;j++)o(-65+j*26,2,6,6,j<Math.ceil(f.espera)?'#ffe099':'#36586f','#112133');
    }else{
      const largura=tolerancia(f);
      const x=142*(f.peixe-.5),u=142*(f.vara-.5),ok=abs(x-u)<142*largura;
      r(-90,-9,180,15,6,'#2e637c');
      c.save();c.beginPath();c.roundRect(-90,-9,180,15,6);c.clip();
      r(u-142*largura,-9,284*largura,15,4,ok?'#bdffe7':'#fff7e1');
      c.restore();
      if(rede){
        // Uma pérola é o ponto onde o nó cede. O fio dourado marca o tempo restante.
        r(-75,-13,150*(1-min(1,f.seg/20)),1.6,.8,'#ffce65');
        o(x,-2,6,6,f.recife.cor,'#15243c',1.4);o(x-1.5,-4,2,2,'#ffffff');
        q('M'+x+' 3l-3 3h6Z','#0b2845');
      }else peixe(c,especie(f),x,-2,t,24);
      r(-85,9,170,5,2,'#081729');r(-85,9,170*f.captura,5,2,ok?'#58fac3':'#ffc464');
    }
    c.restore();
  }
  function desenhar(c,f,t){
    const {q,o}=Paisagem.pincel(c);
    if(f.recife?.rede){
      const a=f.recife;
      const p='M'+(f.x+19*f.dx)+' '+(f.y-14)+' Q'+((f.x+a.x)*.5)+' '+(min(f.y,a.y)-25+9*sin(t*5))+' '+a.x+' '+a.y;
      q(p,null,'#233051',3);q(p,null,'#fff2ae',1.5);
      o(a.x,a.y,19+2*sin(t*8),12,null,a.cor,2);
      return;
    }
    const dx=f.dx||1,dy=f.dy,arremesso=f.fase==='mira'?0:f.fase==='fisgada'?1:min(1,f.seg/.32);
    const alcance=f.alcance??(f.recife?76:54);
    const x=f.x+f.dx*alcance,y=f.y+dy*alcance+sin(t*4)*1.4;
    const a=f.x+dx*(f.recife?46:18),b=f.y-46;

    const u=a+(x-a)*arremesso,v=b+(y-b)*arremesso-sin(arremesso*PI)*21;
    q('M'+(f.x+(f.recife?21*dx:0))+' '+(f.y-18)+' Q'+(a-dx*9)+' '+(b-3)+' '+a+' '+b,null,'#703b26',2.9);
    q('M'+a+' '+b+' Q'+((a+u)*.5)+' '+(b+6)+' '+u+' '+v,null,'#fff7cb',.86);
    if(arremesso===1){
      o(x,y,9+4*sin(t*6),3+sin(t*6),null,'#d8fff3',1.2);
      if(f.fase==='fisgada')peixe(c,especie(f),x+sin(t*5)*12,y+4,t,36,cos(t*5)>0?1:-1);
    }
    if(f.papel)barquinho(c,u,v,t,.85);
    else {o(u,v,3.4,4.2,'#e84128','#783221',.83);o(u,v+1,3,2,'#fffbee')}
  }
  const especie=f=>f.recife?3+f.recife.i:f.preciso?(f.noite?2:1):0;
  const nomes=['Lambari','Dourado','Robalo da Lua',...recifes.map(a=>a.peixe)];
  return {orla,peixe,especie,nomes,aquario,barquinho,iniciar,passo,acao,desenhar,regua,recifes,cardume,baixios,perto};
})();
