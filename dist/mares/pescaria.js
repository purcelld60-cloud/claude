// Pesca das marés. Todas as durações usam o relógio da simulação, inclusive no celular.
const Pescaria=(()=>{
  const {sin,cos,min,max,abs,PI}=Math;
  const limitar=n=>max(0,min(1,n));
  function iniciar(p,dx,dy,noite){
    return {x:p.x,y:p.y,dx,dy,fase:'mira',noite,seg:0,mira:0,espera:5,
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
    f.peixe=.5+.265*sin(f.seg*1.96)+.075*sin(f.seg*4);
    f.vel+=((segurar||f.impulso>0?.65:-.65)-f.vel)*min(1,dt*10);
    f.vara=limitar(f.vara+f.vel*dt);
    const dentro=abs(f.peixe-f.vara)<(f.preciso?.205:.17);
    f.captura=limitar(f.captura+dt*(dentro?.32:-.10));
    if(f.captura>=1)return 'pegou';
    if(!f.captura||f.seg>21)return 'soltou';
  }
  function desenhar(c,f,t){
    const {q,r,o}=Paisagem.pincel(c);
    const dx=f.dx||1,dy=f.dy,arremesso=f.fase==='mira'?0:min(1,f.seg/.32);
    const x=f.x+f.dx*54,y=f.y+dy*54+sin(t*4)*1.4;
    const a=f.x+dx*18,b=f.y-46;
    const u=a+(x-a)*arremesso,v=b+(y-b)*arremesso-sin(arremesso*PI)*21;
    q('M'+f.x+' '+(f.y-18)+' Q'+(a-dx*9)+' '+(b-3)+' '+a+' '+b,null,'#703b26',2.9);
    q('M'+a+' '+b+' Q'+((a+u)*.5)+' '+(b+6)+' '+u+' '+v,null,'#fff7cb',.86);
    if(arremesso===1){
      o(x,y,9+4*sin(t*6),3+sin(t*6),null,'#d8fff3',1.2);
      if(f.fase==='fisgada')Arte.por(c,'oceano',Math.floor(t*8)%4,x+sin(t*5)*12,y+6,19);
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
      Arte.por(c,'oceano',1,(f.peixe-.5)*130,5,21);
      r(-69,7,138,4,2,'#213943');r(-69,7,138*f.captura,4,2,'#57f2b7');
    }
    c.restore();
  }
  return {iniciar,passo,acao,desenhar};
})();
