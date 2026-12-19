// Pesca das marés. Todas as durações usam o relógio da simulação, inclusive no celular.
const Pescaria=(()=>{
  const {sin,cos,min,max,abs,PI}=Math;
  const limitar=n=>max(0,min(1,n));
  const recifes=[
    {i:0,x:1120,y:660,nome:'Recife do Sol',peixe:'Asa-de-fogo',cor:'#ffac51'},
    {i:1,x:2872,y:1272,nome:'Recife da Lua',peixe:'Véu-da-lua',cor:'#8eeaff'},
    {i:2,x:3750,y:2020,nome:'Recife das Flores',peixe:'Baiacu-flor',cor:'#ff9fca'}
  ];
  function iniciar(p,dx,dy,noite,recife=null){
    return {x:p.x,y:p.y,dx,dy,recife,fase:'mira',noite,seg:0,mira:0,espera:5,
      toques:0,toque:0,peixe:.5,vara:.5,vel:0,captura:.28};
  }
  function acao(f){
    if(f.fase==='mira'){
      f.preciso=abs(f.mira-.72)<.12;
      f.fase='isca';f.seg=0;f.espera=f.preciso?3.6:6;
    }else if(f.fase==='isca'&&f.toque<=0&&f.seg>.32){
      f.toques++;f.toque=.26;f.espera-=.91;
    }else if(f.fase==='fisgada')f.impulso=.14;
  }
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
    f.peixe=i===0?.5+.25*sin(f.seg*2.2)+.09*sin(f.seg*4.4):
      i===1?.5+.34*sin(f.seg*1.58):
      i===2?.5+.3*Math.tanh(2*sin(f.seg*1.54)):
      .5+.265*sin(f.seg*1.96)+.075*sin(f.seg*4);
    f.vel+=((segurar||f.impulso>0?.65:-.65)-f.vel)*min(1,dt*10);
    f.vara=limitar(f.vara+f.vel*dt);
    const dentro=abs(f.peixe-f.vara)<(f.preciso?.205:.17);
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
      const idx=16+4*a.i+Math.floor(t*7+j)%4;
      const [,,w,h]=Arte.folhas.oceano.caixas[idx],tam=28+j*2;
      Arte.por(c,'oceano',idx,x,y+tam*h/(2*w)-salto*18,tam,dy>0?-1:1);
      c.globalAlpha=1;
    }
    for(let j=0;j<20;j++){
      const f=(t*.63+j*.31)%1,x=99*sin(j*34)+4*sin(f*6),y=cos(j*23)*48-24*f;
      o(x,y,.6+1.8*f,.6+1.8*f,null,'#c0ffffa8',.8);
      if(j%3===0)Paisagem.luz(c,x,y,9*sin(PI*f),a.cor);
    }
    c.restore();
  }
  function desenhar(c,f,t){
    const {q,r,o}=Paisagem.pincel(c);
    const dx=f.dx||1,dy=f.dy,arremesso=f.fase==='mira'?0:f.fase==='fisgada'?1:min(1,f.seg/.32);
    const alcance=f.recife?76:54;
    const x=f.x+f.dx*alcance,y=f.y+dy*alcance+sin(t*4)*1.4;
    const a=f.x+dx*(f.recife?46:18),b=f.y-46;
    const quadro=f.recife?16+f.recife.i*4+Math.floor(t*7)%4:Math.floor(t*8)%4;
    const u=a+(x-a)*arremesso,v=b+(y-b)*arremesso-sin(arremesso*PI)*21;
    q('M'+(f.x+(f.recife?21*dx:0))+' '+(f.y-18)+' Q'+(a-dx*9)+' '+(b-3)+' '+a+' '+b,null,'#703b26',2.9);
    q('M'+a+' '+b+' Q'+((a+u)*.5)+' '+(b+6)+' '+u+' '+v,null,'#fff7cb',.86);
    if(arremesso===1){
      o(x,y,9+4*sin(t*6),3+sin(t*6),null,'#d8fff3',1.2);
      if(f.fase==='fisgada')Arte.por(c,'oceano',quadro,x+sin(t*5)*12,y+6,f.recife?27:19);
    }
    o(u,v,3.4,4.2,'#e84128','#783221',.83);o(u,v+1,3,2,'#fffbee');
    c.save();c.translate(f.x,f.y-78);
    r(-80,-10,160,24,9,'#102434f0','#efc272',1.2);
    if(f.fase==='mira'){
      r(-73,0,146,6,3,'#d28342');r(14,-1,35,8,3,'#40dc8f');
      o(146*f.mira-73,2,3.8,8,'#fff','#80371e',.9);
    }else if(f.fase==='isca'){
      for(let j=0;j<6;j++)o(-53+j*21,2,5,5,j<Math.ceil(f.espera)?'#ffe099':'#36586f');
    }else{
      const largo=f.preciso?53:44;
      r(-67,-6,134,10,5,'#2c617b');
      r(max(-73,min(73-largo,130*(f.vara-.5)-largo/2)),-6,largo,10,4,'#fff9df');
      Arte.por(c,'oceano',f.recife?quadro:1,(f.peixe-.5)*130,f.recife?9:5,f.recife?18:21);
      r(-69,7,138,4,2,'#213943');r(-69,7,138*f.captura,4,2,'#57f2b7');
    }
    c.restore();
  }
  return {iniciar,passo,acao,desenhar,recifes,cardume};
})();
