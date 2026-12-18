// Navegação manual. A direção do vento e o tempo da prova dependem do relógio do mundo.
const Veleiro=(()=>{
  const {sin,cos,atan2,hypot,round,max,min,PI}=Math;
  const {oval,luz,pincel}=Paisagem;
  const portos=Array.from({length:5},(_,i)=>{
    let u=96*i+47;
    while(Ilhas.solo(u,17)==='mar')u--;
    return {x:16*u+24,y:280,nome:['Cais de Edilson','Cais da Tinta','Cais de Brasa','Cais da Névoa','Cais do Farol'][i]};
  });
  const boias=[[920,255],[1090,137],[1240,265],[1130,439],[976,591],[1055,838],[913,1020],[784,1190]].map(([x,y])=>({x,y}));
  const garrafas=[[825,540],[1140,780],[850,1230],[1130,1610],[859,1960]].map(([x,y])=>({x,y}));
  const setas=['→','↘','↓','↙','←','↖','↑','↗'];
  const vento=seg=>sin(seg*.065)*1.4+seg*.038;
  const direcao=a=>((round(a*4/PI)%8)+8)%8;
  const seta=(o,p)=>setas[direcao(atan2(o.y-p.y,o.x-p.x))];
  const inicial=()=>({ativo:false,x:portos[0].x+57,y:280,vx:0,vy:0,angulo:0,folego:100,milhas:0,recorde:0});
  // Procura o primeiro ponto navegável na margem, sem atravessar uma faixa de terra.
  function margem(p,mar,alcance){
    if(mar(p.x,p.y))return {x:p.x,y:p.y};
    for(let r=8;r<=alcance;r+=8)for(let j=0;j<16;j++){
      const x=p.x+cos(j*PI/8)*r,y=p.y+sin(j*PI/8)*r;
      if(mar(x,y))return {x,y};
    }
  }
  function mover(v,dt,dx,dy,teclas,seg,mar,bonus){
    const forca=hypot(dx,dy);
    const a=forca?atan2(dy,dx):v.angulo;
    const dif=atan2(sin(a-v.angulo),cos(a-v.angulo));
    v.angulo+=dif*min(1,dt*11);
    const rajada=forca&&teclas.jump&&v.folego>0&&!v.exausto;
    const freio=teclas.attack;
    const velocidade=forca&&!freio?(158+bonus+cos(vento(seg)-v.angulo)*28+(rajada?135:0))*min(1,forca):0;
    v.folego=max(0,min(100,v.folego+dt*(rajada?-18:10)));
    if(!v.folego)v.exausto=true;
    if(v.folego>28)v.exausto=false;
    const k=min(1,(freio?16:forca?6.5:3.1)*dt);
    v.vx+=(velocidade*cos(v.angulo)-v.vx)*k;
    v.vy+=(velocidade*sin(v.angulo)-v.vy)*k;
    const x=v.x+dt*v.vx,y=v.y+dt*v.vy;
    if(mar(x,v.y))v.x=x;else v.vx=0;
    if(mar(v.x,y))v.y=y;else v.vy=0;
    v.milhas+=hypot(v.vx,v.vy)*dt/8;
  }
  const rastro=[];
  function espuma(v,dt){
    for(const a of rastro)a.d-=dt;
    while(rastro.length&&rastro[0].d<=0)rastro.shift();
    const ultimo=rastro.at(-1);
    if(hypot(v.vx,v.vy)>19&&(!ultimo||hypot(ultimo.x-v.x,ultimo.y-v.y)>6)){
      rastro.push({x:v.x,y:v.y,d:1,a:v.angulo});
      if(rastro.length>62)rastro.shift();
    }
  }
  function desenhar(c,v,t,escuro){
    const {q,o}=pincel(c);
    for(const p of rastro){
      c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=p.d*.68;
      for(const lado of [-1,1]){
        const y=lado*(8+(1-p.d)*29);
        o(0,y,6+p.d*3,.5+p.d*2,'#e2fff9');
        o(-2,y*1.23,3,1,'#80fdf8');
      }
      c.restore();
    }
    c.save();c.translate(v.x,v.y);
    const k=direcao(v.angulo),j=[0,1,2,1,0,3,4,3][k],d=k>=3&&k<=5?-1:1;
    const largura=[83,72,52,70,52][j];
    oval(c,1,1,largura*.47,9,'#0a416c77');
    for(let i=0;i<3;i++){
      const f=(t*.83+i/3)%1;
      o(0,0,largura*(.43+.21*f),9+f*8,null,'rgba(195,255,251,'+(1-f)*.71+')',1.4);
    }
    c.translate(0,sin(t*3)*2);c.rotate(sin(t*2.3)*.035);
    if(escuro)luz(c,0,-26,78,'#ffce7cad');
    Arte.por(c,'barcos',j,0,5,largura,d);
    c.restore();
  }
  function sinal(c,p,t,garrafa){
    const {o}=pincel(c),y=p.y+sin(t*3+p.x)*2;
    o(p.x,p.y,15,5,null,'#fffed582',1.1);
    luz(c,p.x,y-9,40,garrafa?'#84fffadb':'#ffe787cc');
    Arte.por(c,'barcos',garrafa?7:6,p.x,y,garrafa?25:24);
  }
  return {portos,boias,garrafas,seta,inicial,vento,setas,direcao,margem,mover,espuma,desenhar,sinal};
})();
