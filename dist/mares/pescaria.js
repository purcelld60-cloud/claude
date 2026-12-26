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
  function iniciar(p,dx,dy,noite,recife=null){
    if(recife?.rede)return {x:p.x,y:p.y,dx,dy,recife,fase:'fisgada',seg:0,toque:0,
      preciso:true,impulso:0,peixe:.5,vara:.5,vel:0,captura:0};
    return {x:p.x,y:p.y,dx,dy,recife,fase:'mira',noite,seg:0,mira:0,espera:5,
      toques:0,toque:0,peixe:.5,vara:.5,vel:0,captura:.28};
  }
  function acao(f){
    if(f.fase==='mira'){
      f.preciso=abs(f.mira-.72)<.12;
      f.fase='isca';f.seg=0;f.espera=(f.preciso?3.6:6)*(f.golfinho?.6:1);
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
      Arte.animar(c,'recife',a.i,t*1.75+j*.25,x,y+tam*.5-salto*18,tam,dy>0?-1:1);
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
      }else Arte.animar(c,f.recife?'recife':'mar',f.recife?.i||0,t*1.75,x,f.recife?9:5,f.recife?21:24);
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
    const alcance=f.recife?76:54;
    const x=f.x+f.dx*alcance,y=f.y+dy*alcance+sin(t*4)*1.4;
    const a=f.x+dx*(f.recife?46:18),b=f.y-46;
    const peixe=(u,z,tam)=>Arte.animar(c,f.recife?'recife':'mar',f.recife?.i||0,t*1.75,u,z,tam*1.17);
    const u=a+(x-a)*arremesso,v=b+(y-b)*arremesso-sin(arremesso*PI)*21;
    q('M'+(f.x+(f.recife?21*dx:0))+' '+(f.y-18)+' Q'+(a-dx*9)+' '+(b-3)+' '+a+' '+b,null,'#703b26',2.9);
    q('M'+a+' '+b+' Q'+((a+u)*.5)+' '+(b+6)+' '+u+' '+v,null,'#fff7cb',.86);
    if(arremesso===1){
      o(x,y,9+4*sin(t*6),3+sin(t*6),null,'#d8fff3',1.2);
      if(f.fase==='fisgada')peixe(x+sin(t*5)*12,y+6,f.recife?27:19);
    }
    o(u,v,3.4,4.2,'#e84128','#783221',.83);o(u,v+1,3,2,'#fffbee');
  }
  return {iniciar,passo,acao,desenhar,regua,recifes,cardume,baixios,perto};
})();
