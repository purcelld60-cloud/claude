// Terreno em planta. A costa, os caminhos, as minas e os obstáculos compartilham a grade.
const Ilhas=(()=>{
  const {ret,oval,linha,luz,sorte,paletas}=Paisagem;
  const {sin,cos,abs,floor,max,min,round}=Math;
  const passo=96,fim=4*passo+64;
  const campos=[
    ['#77b64a','#80be50','#73b047','#9ad65a','#509543','#d2e664'],
    ['#389b65','#45a96a','#379661','#60c972','#22735b','#a4e84b'],
    ['#c97543','#d97e43','#bd6843','#f29e47','#924735','#ffd074'],
    ['#79a9ac','#8ebfc1','#70a5af','#b4d5be','#507c92','#fff6ca'],
    ['#a6679e','#b36da1','#9f5e9f','#db89a7','#773f82','#ffd785']
  ];
  const nomes=['Praia do Biscoito','Ponta da Caneta','Ilha da Panela','Pico do Jiló','Cais das Horas','Baía do Sapo','Enseada do Rato','Costa da Batata','Pedra da Chinela','Jardim do Trio'];
  const ilhotas=nomes.map((nome,j)=>{
    const i=j%5,norte=j<5;
    const u=passo*i+18+floor(sorte(j)*14),v=norte?-43+floor(sorte(j*2)*8):74+floor(sorte(j*3)*7);
    const ru=[19,24,25,26,22,19,25,26,27,25][j],rv=[18,17,18,17,18,21,16,19,20,20][j];
    return {nome,j,i,u,v,ru,rv,x:u*16+8,y:v*16+8};
  });
  // Uma segunda costa ao sul. O recorte visual e a colisão usam a mesma curva.
  const sul=['Campo do Intervalo','Morro do Eco','Praia da Quarta','Vale do Bolo','Pontal do Placar'].map((nome,i)=>{
    const u=passo*i+23,v=[150,144,157,147,151][i];
    return {nome,j:i+10,i,u,v,ru:[27,29,31,31,24][i],rv:[28,19,25,27,29][i],x:u*16+8,y:v*16+8};
  });
  const confeitaria={nome:'Ilha do Glacê',j:15,i:1,u:131,v:112,ru:20,rv:12,x:131*16+8,y:112*16+8};
  const moinho={nome:'Ilha da Rajada',j:16,i:0,u:60,v:-38,ru:15,rv:17,x:60*16+8,y:-38*16+8};
  const mangue={nome:'Mangue dos Pirilampos',j:17,i:1,u:90,v:-21,ru:19,rv:15,x:90*16+8,y:-21*16+8};
  const folego={nome:'Ilha do Fôlego',j:18,i:1,u:168,v:-16,ru:22,rv:20,x:2696,y:-248};
  // O mesmo traçado orienta o piso e as oito bandeiras da corrida.
  const pista={rx:180,ry:136};
  const largada={x:folego.x,y:folego.y+pista.ry,nome:folego.nome};
  const pipa={nome:'Ilha da Pipa',j:19,i:1,u:159,v:72,ru:13,rv:14,x:2552,y:1160};
  const sinos={nome:'Ilha dos Sinos',j:20,i:1,u:167,v:137,ru:18,rv:18,x:2680,y:2200};
  const espelho={nome:'Ilha dos Espelhos',j:21,i:2,u:258,v:-19,ru:21,rv:25,x:4136,y:-296};
  const borrifo={nome:'Ilha do Borrifo',j:22,i:0,u:71,v:164,ru:19,rv:16,x:1144,y:2632};
  const estaleiro={nome:'Ilha do Estaleiro',j:23,i:2,u:264,v:105,ru:20,rv:15,x:4232,y:1688};
  const tesoura={nome:'Ilha da Tesoura',j:24,i:3,u:360,v:-32,ru:23,rv:20,x:5768,y:-504};
  const soneca={nome:'Ilha da Soneca',j:25,i:3,u:363,v:146,ru:15,rv:17,x:5816,y:2344};
  const externas=[...ilhotas,...sul,confeitaria,moinho,mangue,folego,pipa,sinos,espelho,borrifo,estaleiro,tesoura,soneca];
  // As faixas sobrepostas são decididas pela distância à costa de cada ilha.
  const vizinhas=Array.from({length:5},(_,i)=>externas.filter(a=>a.u+a.ru*1.25>=i*passo&&a.u-a.ru*1.25<(i+1)*passo));
  function vizinha(u,v){
    if(u<0||u>=fim)return;
    let perto,menor=1.001;
    for(const a of vizinhas[floor(u/passo)]){
      const dx=(u-a.u)/a.ru,dy=(v-a.v)/a.rv;
      if(abs(dx)>1.22||abs(dy)>1.22)continue;
      const d=Math.hypot(dx,dy)/borda(a,Math.atan2(dy,dx));
      if(d<menor){perto=a;menor=d}
    }
    return perto;
  }
  function borda(a,ang){
    // A reentrância voltada ao norte vale também para colisão e navegação.
    if(a===soneca)return .97+.07*cos(5*ang)-.058*sin(8*ang)-.22*max(0,-sin(ang))**12;
    if(a===tesoura)return .94+.054*cos(6*ang)-.08*sin(3*ang)+.032*sin(11*ang);
    if(a===estaleiro)return .91+.06*sin(5*ang)+.04*cos(9*ang)-.29*max(0,-sin(ang))**12;
    if(a===borrifo)return .94+.07*cos(6*ang)+.04*sin(9*ang)-.42*max(0,-sin(ang))**16;
    return (a.j>=10?.92:1)+.095*sin(a.j+ang*4)+.07*cos(ang*7-a.j)+.04*sin(ang*11);
  }
  function costaExterna(u,v){
    const a=vizinha(u,v);
    if(!a||u<0||u>=fim)return 'mar';
    const dx=(u-a.u)/a.ru,dy=(v-a.v)/a.rv;
    const d=Math.hypot(dx,dy)/borda(a,Math.atan2(dy,dx));
    if(d>1)return 'mar';
    if(d>.83)return 'areia';
    if(a===soneca){
      const x=(u-a.u)*16,y=(v-a.v)*16;
      const anel=abs(Math.hypot(x,y*1.07)-127)<19&&y>=-24;
      return anel||abs(x)<20||abs(y+20)<19||Math.hypot(x,y*1.24)<71?'estrada':'terra';
    }
    if(a===tesoura){
      const x=(u-a.u)*16,y=(v-a.v)*16;
      return Math.hypot(x,y*1.26)<122||abs(abs(y)-abs(x)*.63)<28?'estrada':'terra';
    }
    if(a===estaleiro){
      const x=(u-a.u)*16,y=(v-a.v)*16;
      return abs(x)<29||abs(y-27*cos(x*.019))<23||Math.hypot(x,y*1.4)<102?'estrada':'terra';
    }
    if(a===borrifo){
      const x=(u-a.u)*16,y=(v-a.v)*16;
      return abs(x)<23||abs(y-26*cos(x*.017))<22||Math.hypot(x,y)<76?'estrada':'terra';
    }
    if(a===espelho){
      const x=16*(u-a.u),y=16*(v-a.v);
      return Math.hypot(x/142,y/109)<1||abs(x)<26||abs(y)<28?'estrada':'terra';
    }
    if(a===sinos){
      const rua=abs(dx-.065*sin(dy*6))<.089||abs(dy-.08*sin(dx*5))<.075;
      return rua||dx*dx+dy*dy<.17?'estrada':'terra';
    }
    if(a===pipa)return abs(dx+.065*sin(dy*6))<.14||abs(dy)<.12?'estrada':'terra';
    if(a===folego){
      const raio=Math.hypot((u-a.u)*16/pista.rx,(v-a.v)*16/pista.ry);
      return abs(raio-1)<.17||abs(u-a.u)<2&&v>a.v+8?'estrada':'terra';
    }
    if(abs(dx)<.18&&abs(dy)<.25)return 'estrada';
    if(a!==confeitaria&&a!==moinho&&a!==mangue&&dx>.38&&dy>.1&&sorte(u+v*177)>.4)return sorte(u*322+v)>.6?'cristal':'pedra';
    return 'terra';
  }
  // A cantaria e as flores são estáticas. O mapa e o mundo usam a mesma camada.
  let jardim;
  function jardimSinos(){
    if(jardim)return jardim;
    jardim=document.createElement('canvas');jardim.width=jardim.height=816;
    const c=jardim.getContext('2d'),{q,o,r}=pincel(c);
    c.setTransform(1.5,0,0,1.5,408,408);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18;
      c.save();c.translate(117*cos(a),87*sin(a));c.rotate(a);
      r(-5,-6,10,12,3,i%2?'#dab483':'#ffdfae','#bd8a5c88',1);
      c.restore();
    }
    for(let i=0;i<120;i++){
      const a=i*2.4,d=145+sorte(49*i)*106,u=d*cos(a),v=d*sin(a);
      if(abs(u)<35||abs(v)<35)continue;
      o(u,v,8,4,'#234f5350');
      for(let l=-1;l<=1;l++)q('M'+u+' '+v+'q'+(l*8-4)+' -5 '+(l*7)+' -10Z',l?'#b1d950':'#79bf68','#4d9358',1);
      if(i%3)for(let j=0;j<5;j++)o(u+3*cos(j*1.257),v-5+3*sin(j*1.257),2,2,i%2?'#fff4be':'#ff968f');
    }
    return jardim;
  }
  // As quatro cores dos guardiões voltam no mosaico da fonte.
  let mosaico;
  function patio(){
    if(mosaico)return mosaico;
    mosaico=document.createElement('canvas');mosaico.width=915;mosaico.height=1005;
    const c=mosaico.getContext('2d'),{q,o,r}=pincel(c);
    c.setTransform(1.5,0,0,1.5,457.5,502.5);
    for(let j=-11;j<=11;j++)for(const lado of [0,1]){
      c.save();c.rotate(lado*Math.PI/2);
      const x=j*28;
      if(abs(x)>105)for(let k=-1;k<=1;k++){
        const y=k*15;
        r(x-12,y-7,25,14,4,j%2?'#e8c88e55':'#ffffde38','#86513e66',1);
        if(sorte(j+18*k)>.65)o(x+4,y,5,2,'#a4693b33');
      }
      c.restore();
    }
    c.save();c.scale(1,.77);
    for(const d of [63,69,125,140])o(0,0,d,d,null,'#966448a1',2);
    for(let j=0;j<40;j++){
      c.save();c.rotate(j*Math.PI/20);
      q('M-8 -139L8 -139 7 -126 -7 -126Z',j%2?'#316686':'#267e85','#fae099',1);
      if(j%5===0){
        q('M0 -129L14 -98 0 -62 -14 -98Z','#ad795578','#83524488',1.1);
        q('M0 -125L10 -98 0 -75Z','#fff7c2bb');
        q('M0 -108L7 -98 0 -88 -7 -98Z',['#a279bf','#ec7941','#4cafbb','#e9ae39'][(j/5)%4],'#ffe8ae',1);
      }
      c.restore();
    }
    c.restore();
    for(let j=0;j<148;j++){
      const a=j*2.4,d=.58+sorte(j*31)*.39,x=295*cos(a)*d,y=334*sin(a)*d;
      if(abs(x)<37||abs(y)<39)continue;
      c.save();c.translate(x,y);
      o(0,0,14,6,'#553c384e');
      for(let k=-2;k<=2;k++){
        c.save();c.rotate(k*.64);
        q('M0 2Q-8 -7 0 -16Q6 -7 0 2',k%2?'#579061':'#699943','#41633d',.8);
        q('M0 0L0 -11',null,'#bbe07c',1);c.restore();
      }
      for(let k=0;k<6;k++)o(4*cos(k*1.047),-5+4*sin(k*1.047),2.8,2.8,j%3?'#ffd8aa':'#fc7672');
      o(0,-5,2.4,2.4,'#ffc543');c.restore();
    }
    return mosaico;
  }
  // Tufos de restinga, conchas e pétalas pintados uma vez para o mapa e a cena.
  let restinga;
  function jardimCosteiro(){
    if(restinga)return restinga;
    restinga=document.createElement('canvas');restinga.width=936;restinga.height=654;
    const c=restinga.getContext('2d'),{q,o}=pincel(c);
    c.setTransform(1.5,0,0,1.5,468,327);
    for(let i=1;i<=320;i++){
      const x=586*(sorte(i*29)-.5),y=390*(sorte(i*43)-.5);
      c.save();c.translate(x,y);
      if(abs(x)<29||abs(y-26*cos(x*.017))<29||Math.hypot(x,y)<83){
        c.rotate(i);c.scale(.5,.5);
        q('M0 5Q-9 -1 -5 -6Q0 -9 5 -6Q9 -1 0 5','#fff7dbac','#c4976d99',1);
        q('M0 3L-3 -4M0 3L2 -5',null,'#cc9974ab',1.4);
      }else{
        o(0,1,13,5,'#1749414a');
        for(let j=-2;j<=2;j++){
          c.save();c.rotate(j*.49+.3*sin(i));
          q('M0 2Q-7 -8 2 -15Q5 -3 0 2Z',j%2?'#228367':'#80bf54','#35744f',.65);
          q('M0 1Q-2 -3 1 -10',null,'#c7d954',.92);c.restore();
        }
        if(i%3)for(let j=0;j<5;j++){
          o(3.8*cos(j*1.257),-7+3.8*sin(j*1.257),2.7,2.7,i%2?'#f4bfff':'#fff4e3');
          o(0,-7,1.8,1.8,'#ffb653');
        }
      }
      c.restore();
    }
    return restinga;
  }
  let patioEstaleiro;
  function tablado(){
    if(patioEstaleiro)return patioEstaleiro;
    patioEstaleiro=document.createElement('canvas');
    patioEstaleiro.width=1280;patioEstaleiro.height=872;
    const c=patioEstaleiro.getContext('2d'),{q,o,r}=pincel(c);
    c.scale(2,2);c.translate(320,218);
    for(let i=0;i<160;i++){
      const x=596*sorte(i*79)-298,y=396*sorte(i*13)-198;
      if(abs(x)<29||abs(y-27*cos(x*.019))<24||Math.hypot(x,y*1.4)<112)continue;
      c.save();c.translate(x,y);c.rotate(sin(i)*.4);
      o(0,0,11,4,'#62324044');
      for(let j=-1;j<=1;j++){
        c.save();c.rotate(.72*j);
        q('M0 2Q-5 -8 2 -13Q5 -4 0 2',i%2?'#799146':'#cf5938','#813939',.6);
        c.restore();
      }
      if(i%3)o(0,-6,3,2.7,i%2?'#fee892':'#fff5ee');
      c.restore();
    }
    for(let j=-8;j<=9;j++){
      const y=j*13;
      c.save();c.translate(0,y);c.rotate(.024*cos(j*4));
      const w=abs(y)<54?79:24+2*sin(j);
      r(-w,0,w*2,12,2,j%2?'#bb6d49':'#d08751','#865043',1.2);
      q('M'+(2-w)+' 2h'+(2*w-4),null,'#ffcb81',1.7);
      for(const d of [-1,1])o(d*(w-4),6,1.2,1.2,'#5a3941');
      c.restore();
    }
    return patioEstaleiro;
  }
  let perola;
  function jardimPerola(){
    if(perola)return perola;
    perola=document.createElement('canvas');perola.width=1368;perola.height=1128;
    const c=perola.getContext('2d'),{q,o,g}=pincel(c);
    c.scale(2,2);c.translate(342,282);
    for(let j=0;j<324;j++){
      const x=sorte(17*j)*680-340,y=sorte(41*j)*548-274;
      c.save();c.translate(x,y);c.rotate(j*.73);
      if(abs(abs(y)-abs(x)*.63)<32){
        o(0,0,3+sorte(j)*6,2+sorte(j)*2,'#fff4c78c','#b89c805e',.7);
      }else{
        o(0,2,12,5,'#2926505c');
        for(let k=-2;k<=2;k++){
          c.save();c.rotate(.57*k);
          q('M0 2Q-7 -8 0 -16Q6 -5 0 2',k%2?'#4dbfa9':'#247891','#33446a',.7);
          q('M0 1L0 -11',null,'#a9ebba',.8);c.restore();
        }
        if(j%3)for(let k=0;k<5;k++)o(4*cos(1.256*k),4*sin(1.256*k),3,3,j%2?'#fff6d8':'#ffacc6');
        o(0,0,2,2,'#ffbc55');
      }
      c.restore();
    }
    o(0,4,130,103,'#4030577a');
    o(0,0,125,98,g(-95,95,'#bdfff7','#409bad','#263462'),'#ffe6a9',4);
    c.save();c.scale(1,.78);
    for(let i=0;i<40;i++){
      c.rotate(Math.PI/20);
      q('M-7 -122L7 -122 5 -102 -5 -102Z',['#ec725d','#fff9dc','#4bb8d7','#fff9dc'][i%4],'#674351',1);
    }
    o(0,0,102,102,g(-98,98,'#f7e5b7','#fff6da','#dbaf7e'),'#ffcf85',4);
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);
      q('M0 -99Q30 -82 0 -50Q-30 -82 0 -99','#e9cb9c','#b88765',1);
      q('M0 -96L4 -81 0 -68 -4 -81Z','#fff5e4');
    }
    c.restore();
    return perola;
  }
  // A alameda segue os três lampiões. Musgo e jasmins são pintados uma vez.
  let jardimDaLua;
  function jardimSoneca(){
    if(jardimDaLua)return jardimDaLua;
    const cv=jardimDaLua=document.createElement('canvas');
    cv.width=cv.height=1024;
    const c=cv.getContext('2d'),{q,r,o,g}=pincel(c);
    c.setTransform(2,0,0,2,512,512);
    for(let i=0;i<620;i++){
      const x=sorte(i+352)*500-250,y=sorte(5*i+123)*500-250;
      o(x,y,6+16*sorte(i),3+8*sorte(i*7),['#193e5652','#72c3a640','#52569938','#ffe49e38'][i%4]);
    }
    const via='M0 -245C-4 -128 28 -77 0 0S-10 141 0 243 M-266 19Q-173 -20 -119 -24Q-58 -32 0 0Q73 -32 119 -24T253 19 M-119 -24C-141 44 -82 115 0 115S141 44 119 -24';
    for(let j=0;j<6;j++){
      c.globalAlpha=[.1,.18,.25,.42,.63,.8][j];
      q(via,null,Natureza.textura(c,5)||'#efcf95',67-j*7);
    }
    c.globalAlpha=1;
    o(0,0,74,59,g(-56,59,'#637693','#3c4a6a'),'#38445f',3);
    for(let j=0;j<34;j++){
      const a=j*Math.PI/17;
      c.save();c.translate(69*cos(a),54*sin(a));c.rotate(a);
      r(-10,-6,18,12,3,j%3?'#c4bec3':'#e0d3bd','#605b76',1.3);
      r(-9,-5,16,2,1,'#fff1bb9e');c.restore();
    }
    o(0,0,58,44,g(-43,44,'#707d9d','#455482'),'#f9d694',2);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      o(49*cos(a),36*sin(a),2.1,1.9,'#ffebac');
    }
    q('M-10 -28A31 31 0 1 0 30 10A28 28 0 0 1 -10 -28Z','#edc376','#feecba',1.5);
    q('M12 -24L16 -12 26 -8 16 -5 12 6 8 -5 -2 -8 8 -12Z','#fff5c1');
    for(let j=0;j<145;j++){
      const a=sorte(j*911)*6.28,d=85+132*sorte(j*221);
      const x=d*cos(a),y=d*sin(a);
      if(Math.abs(x)<37||Math.abs(y+19)<32||Math.abs(Math.hypot(x,y*1.07)-127)<25&&y>0)continue;
      c.save();c.translate(x,y);
      const tam=.45+.55*sorte(j*67);c.scale(tam,tam);c.rotate(j*.7);
      o(0,1,10,4,'#15374366');
      for(let k=0;k<5;k++){
        c.rotate(1.257);
        q('M0 0Q-5 -7 0 -13Q6 -7 0 0',k%2?'#226c69':'#5fa874','#284d5b',.6);
        q('M0 0L0 -9',null,'#c7de967a',.8);
      }
      for(let k=0;k<5;k++){
        c.rotate(1.257);o(0,-4,2.6,4,j%3?'#fff5dc':'#debafb');
      }
      o(0,0,2,2,'#ffad4e');c.restore();
    }
    return cv;
  }
  function exterior(c,cx,cy,w,h,t){
    const {q,o,g}=pincel(c);
    for(const a of externas){
      if(a.x<cx-625||a.x>cx+w+625||a.y<cy-605||a.y>cy+h+605)continue;
      c.save();c.translate(a.x,a.y);
      const tr=new Path2D(),p=campos[a.i];
      for(let j=0;j<=144;j++){
        const ang=j*Math.PI/72,b=borda(a,ang)*16;
        tr.lineTo(cos(ang)*b*a.ru,sin(ang)*b*a.rv);
      }
      tr.closePath();
      q(tr,'#f8d793','#5bd9cc77',46);q(tr,'#f1c983','#86efda',19);q(tr,'#f6d58a','#ffefba',6);
      q(tr,Natureza.textura(c,5));
      c.setLineDash([12,6,23,9]);c.lineDashOffset=-8*t;
      q(tr,null,'#fffde5bc',7+sin(t*2));c.setLineDash([]);
      c.scale(.83,.83);q(tr,g(-140,150,p[3],p[0],p[2]),'#d3a559',3);
      c.save();c.globalAlpha=.74;q(tr,Natureza.textura(c,[6,6,7,8,8][a.i]));c.restore();
      c.save();c.clip(tr);
      if(a===soneca){
        c.save();c.scale(1/.83,1/.83);
        c.drawImage(jardimSoneca(),-256,-256,512,512);c.restore();
      }else if(a===tesoura){
        c.save();c.scale(1/.83,1/.83);
        const cruz='M-351 -221L351 221M351 -221L-351 221';
        for(let k=0;k<5;k++){
          c.globalAlpha=[.12,.23,.35,.61,1][k];
          q(cruz,null,Natureza.textura(c,5)||'#fcdaa0',83-9*k);
        }
        c.drawImage(jardimPerola(),-342,-282,684,564);
        c.restore();
      }else if(a===estaleiro){
        c.save();c.scale(1/.83,1/.83);
        // A trilha liga a praia à oficina. Bordas de pó de tijolo
        // e madeira de demolição se misturam ao solo da Caldeira.
        const tr='M0 -170V245M-340 27Q-250 -28 -164 -27T0 27T164 -27T340 27';
        for(let j=0;j<6;j++){
          c.globalAlpha=[.13,.2,.32,.56,.75,1][j];
          const cor=Natureza.textura(c,5)||'#ffe09c';
          q(tr,null,cor,81-7*j);o(0,0,132-j*6,91-j*4,cor);
        }
        c.drawImage(tablado(),-320,-218,640,436);
        c.restore();
      }else if(a===borrifo){
        c.save();c.scale(1/.83,1/.83);
        const d='M0 -235V279M-362 25Q-273 29 -184 -26T0 26Q92 25 184 -26T368 26';
        const areia=Natureza.textura(c,5)||'#f7de9a';
        for(let k=0;k<6;k++){
          c.globalAlpha=[.12,.18,.34,.49,.68,1][k];
          q(d,null,areia,76-7*k);
          o(0,0,99-k*4,82-k*4,areia);
        }
        c.drawImage(jardimCosteiro(),-312,-218,624,436);
        c.restore();
      }else if(a===espelho){
        c.save();c.scale(1/.83,1/.83);
        const rua='M0 -490V490M-420 0H420';
        const pedra=Natureza.textura(c,5)||'#f8d78c';
        for(let k=0;k<5;k++){
          c.globalAlpha=[.1,.25,.38,.61,1][k];
          q(rua,null,pedra,84-k*9);
          o(0,0,166-k*6,133-k*6,pedra);
        }
        c.drawImage(patio(),-305,-335,610,670);
        c.restore();
      }else if(a===sinos){
        c.save();c.scale(1/.83,1/.83);
        const rua='M-350 10 C-241 60 -95 -60 0 0 S217 -42 350 -8 M-11 -350 C39 -223 -56 -88 0 0 S-44 224 10 350';
        const areia=Natureza.textura(c,5)||'#ffe29c';
        for(let k=0;k<5;k++){
          c.globalAlpha=[.13,.19,.34,.59,1][k];
          q(rua,null,areia,76-k*9);
          o(0,0,147-k*6,112-k*5,areia);
        }
        c.drawImage(jardimSinos(),-272,-272,544,544);
        c.restore();
      }else if(a===pipa){
        const caminho='M-15 -272Q-29 -152 6 -80T-4 58Q-28 125 8 268 M-240 8Q-147 -10 -45 0T233 0';
        for(let j=0;j<5;j++){
          c.globalAlpha=[.11,.19,.4,.72,1][j];
          q(caminho,null,Natureza.textura(c,5)||'#f8d186',66-j*6);
        }
        q(caminho,null,'#ffeaa243',31);
        for(let j=0;j<53;j++){
          const ang=j*2.4,d=57+sorte(j+43)*98;
          const x=d*cos(ang),y=d*sin(ang);
          if(abs(x)<32||abs(y)<25)continue;
          o(x,y,11,5,p[1]+'9c');
          for(let k=0;k<6;k++)o(x+cos(k*1.047)*3,y+sin(k*1.047)*3,2,2,j%3?'#ffebcb':'#ff8592');
          o(x,y,1.8,1.8,'#ffa933');
        }
      }else if(a===folego){
        c.save();c.scale(1/.83,1/.83);
        const volta=new Path2D();
        volta.ellipse(0,0,pista.rx,pista.ry,0,0,Math.PI*2);
        const praia='M0 131Q-17 184 6 221T5 342';
        for(let i=0;i<5;i++){
          c.globalAlpha=[.13,.25,.35,.6,1][i];
          const areia=Natureza.textura(c,5)||'#fed595';
          q(praia,null,areia,54-5*i);q(volta,null,areia,76-6*i);
        }
        q(volta,null,'#ffe0a363',42);
        c.setLineDash([14,7,5,9]);
        for(const l of [-1,1])o(0,0,pista.rx+l*20,pista.ry+l*20,null,'#fff7c8c9',1.8);
        c.setLineDash([]);
        for(let j=0;j<230;j++){
          const a=j*2.4,r=(j%2?-1:1)*(26+15*sorte(j));
          o(cos(a)*(pista.rx+r),sin(a)*(pista.ry+r),1+5*sorte(j*7),.9+sorte(j*3),j%3?'#70753a6e':'#fff6a691');
        }
        c.restore();
      }else if(a.j>=10){
        const via=a===mangue?'M-275 88Q-60 21 -9 30T272 -22 M-12 241Q55 153 5 38T-8 -156':
          a===moinho?'M-250 48Q-117 -39 0 4T249 56 M0 4C104 61 -54 97 -30 213':
          a===confeitaria?'M-277 8Q-120 -59 0 0T275 -10 M0 0Q-53 89 24 236':'M-480 72C-270 127 -75 -8 0 19S197 103 447 -23 M-94 -390 Q-130 -86 -12 15 T46 390';
        q(via,null,'#e9ba7999',52);q(via,null,Natureza.textura(c,5),46);
        q(via,null,'#fff1bb47',38);
      }
      for(let j=0;j<155;j++){
        const x=700*(sorte(j+a.j)-.5),y=600*(sorte(j*29)-.5);
        o(x,y,7,3,p[2]+'66');
        linha(c,x,y,-3,-3,p[4]+'88',1.7);
        if(j%3===0)o(x,y-4,2,2,j%2?'#fffdd8':'#ffbc76');
      }
      c.restore();c.restore();
    }
  }
  function relevo(k,v,i){
    const a=(k-23.5)/23.8,b=(v-17)/16;
    const r=a*a+b*b+.046*sin(k*.83+v*.48)+.064*sin(v*.9-k*.31);
    return r+(i?sin(k*.45+i*3+v*.25)*.11+cos(v*.57+i*1.8)*.07:0)+(k>10&&k<32?max(0,(v-22)*.067)*sin((k-10)*.145):0);
  }
  function costa(k,v,i){
    // A enseada dos pescadores continua aberta. O resto da costa avança ao norte e ao sul.
    const fator=1+.58*(v<17?min(1,max(0,(k-8)/7)):1);
    return min(relevo(k,v,i),relevo(k,17+(v-17)/fator,i));
  }
  function solo(u,v,mina=false){
    const k=u%passo;
    if(mina){
      if(k<6||k>42||v<3||v>31||u<0||u>=fim)return 'base';
      if(abs(v-17)<=1||abs(k-25)<=1||abs(k-17)<=1&&v>=24||k===35&&v<=10)return 'caverna';
      const a=sin(k*.54+v*.29)+cos(v*.8)+sin(k*.39-v*.42);
      return a>.44?(sorte(u*93+v)<.23?'cristal':'pedra'):'caverna';
    }
    if(u<0||u>=fim)return 'mar';
    if(v< -13||v>47||k>=48)return costaExterna(u,v);
    const i=floor(u/passo);
    const r=costa(k,v,i);
    if(r>1.04)return costaExterna(u,v);
    if(r>.87)return 'areia';
    if(abs(v-17-sin(k*.32)*.72)<1.37||abs(k-25+sin(v*.53))<1.08&&v>=1&&v<=27||abs(k-14)<2&&v>=14&&v<=17)return 'estrada';
    if(v<13&&k>=32&&k<=37&&v>=9||k>7&&k<13&&v>21&&v<25){
      return sorte(u+v*421)<.24?'cristal':sorte(u*319+v)<.62?'pedra':'terra';
    }
    return 'terra';
  }
  const bosques=[[4,12],[8,6],[14,4],[16,-1],[20,10],[22,-5],[29,-3],[32,4],[39,6],[43,13],[4,21],[9,24],[13,28],[6,29],[14,34],[20,35],[24,26],[29,30],[31,38],[40,30],[44,23],[39,24],[20,1],[30,11],[12,14]];
  for(const a of externas){
    if(a===soneca){
      for(const [x,y] of [[-9,-6],[-6,-9],[-3,-10],[4,-9],[8,-7],[10,-5],[9,5],[6,9],[4,11],[-6,9],[-9,7],[-10,4]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===tesoura){
      for(const [x,y] of [[-16,-3],[-12,-4],[-7,-10],[0,-12],[6,-11],[14,-4],[16,1],[12,4],[6,10],[0,12],[-6,9],[-13,4]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===estaleiro){
      for(const [x,y] of [[-13,-5],[-7,-8],[-4,-5],[5,-6],[9,-8],[13,-5],[13,5],[6,8],[-6,8],[-12,5]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===borrifo){
      for(const [x,y] of [[-14,-5],[-9,-8],[-5,-6],[5,-7],[11,-7],[14,-5],[12,6],[6,9],[-6,9],[-12,6]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===espelho){
      for(const [x,y] of [[-13,-6],[-11,-10],[-5,-14],[6,-15],[11,-10],[13,-5],[13,6],[11,9],[6,14],[-5,14],[-10,11],[-13,6]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===sinos){
      for(const [x,y] of [[-12,-6],[-10,-8],[-6,-11],[6,-10],[9,-8],[12,-4],[13,4],[10,8],[6,11],[-6,10],[-9,8],[-11,6],[-9,-5],[9,5]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===pipa){
      for(const [x,y] of [[-8,-4],[-5,-8],[5,-8],[8,-4],[8,5],[5,8],[-6,7],[-9,4]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===folego){
      for(const [x,y] of [[-16,0],[-13,-8],[-7,-12],[1,-13],[9,-12],[13,-5],[17,5],[13,9],[-12,9]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    if(a===mangue){
      // As raízes acompanham a margem e deixam a clareira e o desembarque livres.
      for(const [x,y] of [[-12,-2],[-9,-6],[-5,-8],[4,-8],[10,-5],[12,1],[9,6],[-9,6]]){
        bosques.push([a.u-a.i*passo+x,a.v+y,a.i]);
      }
      continue;
    }
    for(let j=0;j<11;j++){
      const ang=j*6.28/11;
      const dx=round(cos(ang)*a.ru*.67),dy=round(sin(ang)*a.rv*.67);
      // Deixa livre a trilha que liga a praia ao moinho e à bancada de Kaua.
      if(a===moinho&&dy>0&&(Math.abs(dx)<3||Math.hypot(dx*16-93,dy*16-28)<72))continue;
      bosques.push([a.u-a.i*passo+dx,a.v+dy,a.i]);
    }
  }
  const cache=new Map(),{pincel}=Paisagem;
  // Contorno obtido das mesmas amostras usadas para determinar o nado.
  function contorno(i,limiar){
    const tr=new Path2D();
    const valores=[];
    for(let k=0;k<180;k++){
      const a=k*Math.PI/90,dx=cos(a)*23.8,dy=sin(a)*16*1.58;
      let r=0;
      for(;r<1.3;r+=.006){
        const u=23.5+dx*r,v=17+dy*r;
        const z=costa(u,v,i);
        if(z>limiar||u<-.5||u>47.5)break;
      }
      valores.push([384+dx*r*16,280+dy*r*16]);
    }
    tr.moveTo(...valores[0]);
    for(let j=1;j<=180;j++){
      const [x,y]=valores[j%180],[a,b]=valores[(j+1)%180];
      tr.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
    }
    tr.closePath();return tr;
  }
  Natureza.terras.onload=Natureza.grama.onload=Natureza.pisos.onload=()=>cache.clear();
  function criar(i){
    const cv=document.createElement('canvas');cv.width=1308;cv.height=1464;
    const c=cv.getContext('2d');c.scale(1.5,1.5);c.translate(52,208);
    const {q,o,g}=pincel(c),p=campos[i],playa=contorno(i,1.04),campo=contorno(i,.84);
    q(playa,'#4ed9cd','#30bac281',53);q(playa,'#5ae7d0','#78e8d68f',27);
    q(playa,'#ffe5a1','#f5ffdb',7);q(playa,Natureza.textura(c,0)||'#ffdf93','#edbb78',2);
    q(campo,g(0,520,p[3],p[0],p[2]),'#ceaf68',6);
    c.save();c.globalAlpha=.72;q(campo,Natureza.textura(c,[6,6,7,8,8][i]));c.restore();
    c.save();c.clip(campo);c.globalAlpha=.24;q(campo,Natureza.textura(c,4));
    for(let j=0;j<35;j++){
      const x=sorte(j*135+i)*769,y=sorte(j*731)*860-150;
      luz(c,x,y,39+76*sorte(j),j%2?'#ffd850a8':'#114839d9');
    }
    c.restore();
    for(let j=0;j<1630;j++){
      const x=sorte(j*13+i)*774,y=sorte(j*31)*872-154,k=solo(i*passo+floor(x/16),floor(y/16));
      if(k==='areia'){o(x,y,1.6,.9,'#c6794a57');continue}
      if(k==='mar')continue;
      if(j<240){o(x,y,6+sorte(j)*18,4+sorte(21*j)*8,p[j%4]+'45')}
      else if(j%2===0){
        c.save();c.translate(x,y);c.scale(.5+sorte(j),.7+sorte(j+1)*.5);
        q('M-4 1L-6 -2 -2 0 -1 -5 1 0 5 -3 3 1Z',j%4?p[4]+'61':p[5]+'aa');
        if(j%22===0){for(let a=0;a<5;a++)o(sin(a*1.26)*2,-3+cos(a*1.26)*2,1.6,1.6,j%3?'#fff9d6':'#ff9491');o(0,-3,1,1,'#ffae30')}
        c.restore();
      }
    }
    c.save();c.clip(playa);
    const vias=['M-28 267C108 259 147 292 235 270S359 297 443 283S565 259 619 274S738 290 817 267','M406 18C380 138 440 203 414 276S347 412 275 503','M411 281Q437 456 561 523','M207 208Q212 251 241 270M540 275Q579 209 556 140M140 440Q241 466 275 503Q360 567 559 522'];
    for(const v of vias){
      // Mescla a borda do caminho em várias passadas para evitar um contorno reto.
      c.save();
      for(let j=0;j<5;j++){
        c.globalAlpha=[.10,.19,.36,.62,1][j];q(v,null,Natureza.textura(c,5)||'#edbe75',57-j*5);
      }
      c.restore();q(v,null,'#ffe9ad42',35);
      q(v,null,'#fff1bc2f',21);
    }
    for(let j=0;j<285;j++){
      const x=774*sorte(j*19),y=275+sin(x*.042)*8+(j%2?-1:1)*(19+sorte(j*17)*12);
      if(solo(i*passo+floor(x/16),floor(y/16))!=='terra')continue;
      c.globalAlpha=.64;
      o(x,y,2.4+sorte(j)*6,1+2*sorte(j+1),j%3?'#b5bc52a6':'#e7b573ac');
    }
    c.globalAlpha=1;
    for(let j=0;j<75;j++){
      const x=774*sorte(j*43),y=275+sin(x*.04)*8+(sorte(j)-.5)*29;
      o(x,y,sorte(331*j)*4+1,1+sorte(j+8)*1.5,j%4?'#fce1a492':'#b9784463');
    }
    c.restore();return {cv,playa};
  }
  function mar(c,cx,cy,w,h,t){
    const {q,g}=pincel(c);
    ret(c,cx,cy,w,h,g(0,560,'#246b9a','#21a4b2','#1682ac'));
    c.save();c.globalAlpha=.58;c.translate(sin(t*.45)*3,cos(t*.45)*3);
    ret(c,cx-5,cy-5,w+10,h+10,Natureza.textura(c,1)||'#187f9e');c.restore();
    for(let j=0;j<82;j++){
      const x=cx+(sorte(j*33)*w+sin(t+j)*6-cx*.3+w*20)%w;
      const y=cy+sorte(j*87)*h;
      c.save();c.translate(x,y);c.scale(.6+sorte(j),.65);
      q('M-8 0Q-4 -3 1 0Q6 2 12 -1',null,j%3?'#9dedee54':'#abece5aa',1.3);c.restore();
    }
    exterior(c,cx,cy,w,h,t);
    for(let i=0;i<5;i++)if(cx<i*passo*16+832&&cx+w>i*passo*16-60){
      if(!cache.has(i))cache.set(i,criar(i));
      const {cv,playa}=cache.get(i);
      c.save();c.translate(i*passo*16,0);c.drawImage(cv,-52,-208,872,976);
      c.setLineDash([17,16,37,12]);c.lineDashOffset=-t*8;
      q(playa,null,'#fffde9b0',9+sin(t*2)*2);c.restore();
    }
  }
  function pisoDePonte(c,u,v,t,tipo){
    const {q,o,r,g}=pincel(c);
    const agua=(x,y)=>tipo(u+x,v+y)==='mar';
    const oeste=agua(-1,0),leste=agua(1,0),norte=agua(0,-1),sul=agua(0,1);
    const gira=Number(norte)+Number(sul)>Number(oeste)+Number(leste);
    if(sul){
      r(-.5,11,17,10,2,'#13345165');r(-.3,12,16.6,6,1,g(12,18,'#ae6337','#4c2e33'));
      q('M0 19q7 '+(sin(t*3+u)*2)+' 16 0',null,'#bdfbf0a3',1);
    }
    c.save();
    if(gira){c.translate(16,0);c.rotate(Math.PI/2)}
    const semente=(u*173+v*43);
    for(let j=0;j<3;j++){
      const y=5.33*j,clara=sorte(semente+j)>.45;
      r(-.1,y,16.2,5.4,.6,g(y,y+5.3,'#ffe4a2',clara?'#e8ae65':'#cc8751','#a55037'),'#5f3432',.68);
      q('M2 '+(y+1.4)+' Q8 '+(y+3*sorte(semente+5*j))+' 14 '+(y+1.3),null,'#ffdf96',.48);
      q('M3 '+(y+3.1)+' q5 -1 9 .5',null,'#a35536',.46);
      for(const x of [1.65,14.35])o(x,y+2.5,.56,.56,'#58373a');
    }
    c.restore();
    if(leste)q('M16 0v16',null,'#603534',1.2);
    if(sul)q('M0 16h16',null,'#603534',1.2);
    // Estacas e amarras ficam só nas bordas, nunca em cima de uma emenda.
    for(const d of [0,1]){
      if(!(gira?(d?sul:norte):(d?leste:oeste)))continue;
      c.save();
      const x=gira?8:d*16,y=gira?d*16:8;
      c.translate(x,y);
      if((gira?u:v)%2===0||(gira?leste:sul)){
        r(-2.2,-3,4.4,7,1,'#854635','#452634',.8);
        for(let k=0;k<2;k++)r(-2.7,-1+k*1.35,5.4,1.3,.5,'#ffcc70','#7b4b2a',.48);
        o(0,-3,2.8,1.9,'#fbd289','#61322b',.82);o(.2,-3,1.3,.8,'#ac683a');
      }
      c.restore();
    }
  }
  function piso(c,u,v,i,a,t,mina,modificado,tipo=solo){
    if(!mina&&!modificado&&!['muro','pedra','cristal','ponte'].includes(a))return;
    const x=u*16,y=v*16;
    if(a==='base')return;
    if(mina)ret(c,x,y,16.35,16.35,Natureza.textura(c,2)||'#473a59');
    if(a==='estrada'&&modificado)oval(c,x+8,y+8,11,10,'#daa869');
    if(!['muro','pedra','cristal','ponte'].includes(a))return;
    if(a==='pedra'||a==='cristal'){
      if(mina){
        const {r}=pincel(c);
        r(x-.45,y-3,17,21,3,'#201929');
        r(x-.45,y-5,17,21,3,Natureza.textura(c,3)||'#4e4861');
      }else if(a!=='cristal')Arte.por(c,'mata',(u+v)%2?8:9,x+8,y+17,23);
      if(a==='cristal'){
        luz(c,x+8,y+1,15,'#67fffba1');Arte.por(c,'destinos',15,x+8,y+14,23);
      }
      return;
    }
    c.save();c.translate(x,y);
    const {q,o,r,g}=pincel(c);
    if(a==='ponte'){
      pisoDePonte(c,u,v,t,tipo);
    }else if(a==='muro'){
      r(0,-4,16,20,2,'#594860','#36243a',1);r(0,-5,16,13,2,'#a3a2ad','#4e3f5a',1);r(1,-4,13,2,1,'#e4dcc8');
    }
    c.restore();
  }
  function ponteiro(c,x,y){Arte.por(c,'mata',15,x,y,28)}
  function cerca(c,x,y,n){Arte.por(c,'porto',13,x+(n-1)*7,y,14*n,1,27)}
  return {passo,fim,solo,piso,mar,bosques,ilhotas,externas,sul,confeitaria,moinho,mangue,folego,pipa,sinos,espelho,borrifo,estaleiro,tesoura,soneca,pista,largada,borda,vizinha,ponteiro,cerca};
})();
