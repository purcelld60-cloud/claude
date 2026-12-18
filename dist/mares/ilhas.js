// Terreno em planta. A costa, os caminhos, as minas e os obstáculos compartilham a grade.
const Ilhas=(()=>{
  const {ret,oval,linha,luz,sorte,paletas}=Paisagem;
  const {sin,cos,abs,floor,max,min,round}=Math;
  const passo=96,fim=4*passo+48;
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
    const ru=17+j%5,rv=12+j%6;
    return {nome,j,i,u,v,ru,rv,x:u*16+8,y:v*16+8};
  });
  const vizinha=(u,v)=>ilhotas[floor(u/passo)+(v<0?0:5)];
  function borda(a,ang){
    return 1+.095*sin(a.j+ang*4)+.07*cos(ang*7-a.j)+.04*sin(ang*11);
  }
  function costaExterna(u,v){
    const a=vizinha(u,v);
    if(!a||u<0||u>=fim)return 'mar';
    const dx=(u-a.u)/a.ru,dy=(v-a.v)/a.rv;
    const d=Math.hypot(dx,dy)/borda(a,Math.atan2(dy,dx));
    if(d>1)return 'mar';
    if(d>.83)return 'areia';
    if(abs(dx)<.18&&abs(dy)<.25)return 'estrada';
    if(dx>.38&&dy>.1&&sorte(u+v*177)>.4)return sorte(u*322+v)>.6?'cristal':'pedra';
    return 'terra';
  }
  function exterior(c,cx,cy,w,h,t){
    const {q,o,g}=pincel(c);
    for(const a of ilhotas){
      if(a.x<cx-425||a.x>cx+w+425||a.y<cy-335||a.y>cy+h+335)continue;
      c.save();c.translate(a.x,a.y);
      const tr=new Path2D(),p=campos[a.i];
      for(let j=0;j<=144;j++){
        const ang=j*Math.PI/72,b=borda(a,ang)*16;
        tr.lineTo(cos(ang)*b*a.ru,sin(ang)*b*a.rv);
      }
      tr.closePath();
      q(tr,'#f8d793','#5bd9cc77',46);q(tr,'#f1c983','#86efda',19);q(tr,'#f6d58a','#ffefba',6);
      c.scale(.84,.82);q(tr,g(-140,150,p[3],p[0],p[2]),'#d3a559',3);
      c.save();c.globalAlpha=.47;q(tr,Natureza.textura(c,4));c.restore();
      c.save();c.clip(tr);
      for(let j=0;j<260;j++){
        const x=520*(sorte(j+a.j)-.5),y=380*(sorte(j*29)-.5);
        o(x,y,7,3,p[2]+'66');
        linha(c,x,y,-3,-3,p[4]+'88',1.7);
        if(j%3===0)o(x,y-4,2,2,j%2?'#fffdd8':'#ffbc76');
      }
      c.restore();c.restore();
    }
  }
  function costa(k,v){
    const a=(k-23.5)/23.8,b=(v-17)/16;
    const r=a*a+b*b+.046*sin(k*.83+v*.48)+.064*sin(v*.9-k*.31);
    return r+(k>10&&k<32?max(0,(v-22)*.067)*sin((k-10)*.145):0);
  }
  function solo(u,v,mina=false){
    const k=u%passo;
    if(mina){
      if(k<6||k>42||v<3||v>31||u<0||u>=fim)return 'base';
      if(abs(v-17)<=1||abs(k-25)<=1||abs(k-17)<=1&&v>=24||k===35&&v<=10)return 'caverna';
      const a=sin(k*.54+v*.29)+cos(v*.8)+sin(k*.39-v*.42);
      return a>.44?(sorte(u*93+v)<.23?'cristal':'pedra'):'caverna';
    }
    if(v<0||v>36)return costaExterna(u,v);
    if(k>=48||u<0||u>=fim)return 'mar';
    const i=floor(u/passo);
    const r=costa(k,v)+(i?sin(k*.45+i*3+v*.25)*.11+cos(v*.57+i*1.8)*.07:0);
    if(r>1.04)return 'mar';
    if(r>.87)return 'areia';
    if(abs(v-17-sin(k*.32)*.72)<1.37||abs(k-25+sin(v*.53))<1.08&&v>=7&&v<=25||abs(k-14)<2&&v>=14&&v<=17)return 'estrada';
    if(v<13&&k>=32&&k<=37&&v>=9||k>7&&k<13&&v>21&&v<25){
      return sorte(u+v*421)<.24?'cristal':sorte(u*319+v)<.62?'pedra':'terra';
    }
    return 'terra';
  }
  const bosques=[[5,13],[8,10],[10,12],[15,8],[18,9],[21,6],[29,7],[31,10],[36,8],[40,12],[44,15],[4,20],[7,24],[12,28],[13,24],[29,24],[36,22],[40,25],[44,21],[9,21],[36,13],[20,10]];
  for(const a of ilhotas)for(let j=0;j<11;j++){
    const ang=j*6.28/11;
    bosques.push([a.u%passo+round(cos(ang)*a.ru*.67),a.v+round(sin(ang)*a.rv*.67),a.i]);
  }
  const cache=new Map(),{pincel}=Paisagem;
  // Contorno obtido das mesmas amostras usadas para determinar o nado.
  function contorno(i,limiar){
    const tr=new Path2D();
    const valores=[];
    for(let k=0;k<180;k++){
      const a=k*Math.PI/90,dx=cos(a)*23.8,dy=sin(a)*16;
      let r=0;
      for(;r<1.3;r+=.006){
        const u=23.5+dx*r,v=17+dy*r;
        const z=costa(u,v)+(i?sin(u*.45+i*3+v*.25)*.11+cos(v*.57+i*1.8)*.07:0);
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
  Natureza.grama.onload=Natureza.pisos.onload=()=>cache.clear();
  function criar(i){
    const cv=document.createElement('canvas');cv.width=1744;cv.height=1400;
    const c=cv.getContext('2d');c.scale(2,2);c.translate(52,68);
    const {q,o,g}=pincel(c),p=campos[i],playa=contorno(i,1.04),campo=contorno(i,.84);
    q(playa,'#4ed9cd','#30bac281',53);q(playa,'#5ae7d0','#78e8d68f',27);
    q(playa,'#ffe5a1','#f5ffdb',7);q(playa,Natureza.textura(c,0)||'#ffdf93','#edbb78',2);
    q(campo,g(0,520,p[3],p[0],p[2]),'#ceaf68',6);
    c.save();c.globalAlpha=i===0?.76:.43;q(campo,Natureza.textura(c,4));c.restore();
    for(let j=0;j<1060;j++){
      const x=sorte(j*13+i)*774,y=sorte(j*31)*557,k=solo(i*passo+floor(x/16),floor(y/16));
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
    const vias=['M-28 267C108 259 147 292 235 270S359 297 443 283S565 259 619 274S738 290 817 267','M406 108C398 173 440 203 414 276S333 370 275 411','M411 281Q448 426 561 431','M207 208Q212 251 241 270'];
    for(const v of vias){
      q(v,null,'#84733438',49);q(v,null,'#e7b06f99',44);
      q(v,null,Natureza.textura(c,0)||'#edbe75',39);
      q(v,null,'#ffe3a936',31);
      q(v,null,'#fff1bc2f',21);
    }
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
      c.save();c.translate(i*passo*16,0);c.drawImage(cv,-52,-68,872,700);
      c.setLineDash([17,16,37,12]);c.lineDashOffset=-t*8;
      q(playa,null,'#fffde9b0',9+sin(t*2)*2);c.restore();
    }
  }
  function piso(c,u,v,i,a,t,mina,modificado){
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
      }else Natureza.item(c,6,x+8,y+17,26);
      if(a==='cristal'){
        luz(c,x+8,y+1,15,'#67fffba1');
        for(let k=0;k<3;k++){
          const xx=x+4+k*4,yy=y+7;
          const h=6+(k%2)*6;
          linha(c,xx,yy,k-1,-h,'#209caa',4);
          linha(c,xx-1,yy-2,k-1,-h,'#91ffee',2);
          oval(c,xx+k-2,yy-h-2,1,1,'#fff');
        }
      }
      return;
    }
    c.save();c.translate(x,y);
    const {q,o,r,g}=pincel(c);
    if(a==='ponte'){
      for(let k=0;k<3;k++)r(0,k*5.3,16,5.3,1,'#d3925d','#894230',.8);
      for(const dx of [2,14])o(dx,3,1,1,'#754436');
    }else if(a==='muro'){
      r(0,-4,16,20,2,'#594860','#36243a',1);r(0,-5,16,13,2,'#a3a2ad','#4e3f5a',1);r(1,-4,13,2,1,'#e4dcc8');
    }
    c.restore();
  }
  function ponteiro(c,x,y){
    c.save();c.translate(x,y);const {q,r}=pincel(c);
    r(-2,-26,5,27,2,'#a45e36','#6b3633');
    q('M-14 -28H8L17 -21 8 -15H-14Z','#c67837','#813f33');q('M-6 -22H7M2 -25L7 -22 2 -19',null,'#fff5b9',2);
    c.restore();
  }
  function cerca(c,x,y,n){
    const {q,r}=pincel(c);
    r(x,y-13,(n-1)*14,8,2,'#cc844c','#80413a',1.5);
    for(let j=0;j<n;j++){
      c.save();c.translate(x+14*j,y);q('M-3 0V-17L0 -20 3 -17V0Z','#e49657','#80413a',1.3);c.restore();
    }
  }
  function mina(c,x,y){
    c.save();c.translate(x,y);
    const {q,r}=pincel(c);
    q('M-33 0Q-36 -35 0 -40Q35 -36 34 0Z','#675567','#493449',2.2);
    q('M-31 -13Q-20 -46 17 -34L6 -26 -14 -28Z','#aa98a0');
    q('M-17 0V-10Q-16 -27 0 -27Q17 -25 17 -9V0','#1d152b');
    for(const d of [-1,1])r(16*d-2,-22,5,23,1,'#9e603a','#402b39');
    r(-23,-26,46,6,1,'#c27746','#513540');
    for(let j=0;j<4;j++)r(-9-j,-9+3*j,18+2*j,2,1,'#8e6d6a');
    c.restore();
  }
  return {passo,fim,solo,piso,mar,bosques,ilhotas,vizinha,ponteiro,cerca,mina};
})();
