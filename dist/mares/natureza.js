// Materiais do chão e objetos com base compartilhada de luz e sombra.
const Natureza=(()=>{
  const grama=new Image(),pisos=new Image();
  grama.src='campo.webp';pisos.src='terreno.webp';
  const {oval,luz}=Paisagem;
  function item(c,j,x,y,w,d=1){
    if(j===0)return Arte.por(c,'destinos',11,x,y,w,d);
    if(j<=5)return Arte.por(c,'pets',(j-1)*4,x,y,w,d);
    if(j===8)return Arte.altura(c,'porto',14,x,y,55,d);
    Arte.por(c,'mata',j===6?8:5,x,y,w,d);
  }
  const terras=new Image();
  terras.src='terras.webp';
  const padroes=new Map();
  function textura(c,j){
    const img=j>=5?terras:j===4?grama:pisos;
    if(!img.naturalWidth)return null;
    if(!padroes.has(j)){
      const cv=document.createElement('canvas');
      const t=[176,341,256,156,289,157,234,264,250][j];cv.width=cv.height=t*4;
      const a=cv.getContext('2d'),l=img.width/(j===4?1:2),n=j>=5?j-5:j;
      for(let x=0;x<2;x++)for(let y=0;y<2;y++){
        a.save();a.translate(x*cv.width,y*cv.height);a.scale(1-x*2,1-y*2);
        a.drawImage(img,n%2*l+4,j===4?4:Math.floor(n/2)*l+4,l-8,l-8,0,0,t*2,t*2);a.restore();
      }
      const pad=c.createPattern(cv,'repeat');pad.setTransform(new DOMMatrix().scale(.5));padroes.set(j,pad);
    }
    return padroes.get(j);
  }
  function carro(c,x,y,t,d,voando,farol,vx,vy){
    const altura=voando?18+Math.sin(t*6)*2:0;
    oval(c,x,y,34,7,'#10254055');
    if(farol)luz(c,x+37*d,y-altura-13,69,'#ffda71a8');
    if(voando){
      for(let j=0;j<10;j++){
        const p=(t*2.1+.1*j)%1;
        oval(c,x-d*(32+p*65),y-altura-24+Math.sin(j+t)*p*9,2+6*p,2+4*p,'rgba(218,255,235,'+(.6-p*.6)+')');
      }
    }
    const mov=Math.hypot(vx,vy)>10;
    const vista=!mov?11:Math.abs(vy)>1.8*Math.abs(vx)?vy<0?9:10:Math.abs(vy)>32?11:8;
    Arte.por(c,'destinos',vista,x,y-altura+(mov?Math.sin(t*19):0),vista===9||vista===10?51:73,d);
  }
  function lampiao(c,x,y,t){
    oval(c,x,y,8,3,'#412a3550');item(c,8,x,y,23);luz(c,x,y-34,28+Math.sin(6*t),'#ffe36e7c');
  }
  // O ciclo de crescimento usa o mesmo relógio da colheita, inclusive com o coelho.
  function cacaueiro(c,x,y,idade,t){
    const fase=Math.min(15,Math.floor(Math.max(0,idade)*15));
    oval(c,x,y,10,3,'#21311c60');
    c.save();c.translate(x,y);c.rotate(.05*Math.sin(t*2+x));
    Arte.ciclo(c,'cacau',fase/16,0,0,45,1,(a,f)=>{
      const {q,o,g}=Paisagem.pincel(a),h=16+f*73;
      q('M-4 0Q2 -20 -1 '+(-h)+'Q7 -20 4 0Z','#925326','#472b1d',1.5);
      for(let k=0;k<2+Math.floor(6*f);k++){
        const l=(k%2?1:-1),u=15+f*20+6*Math.cos(k*3.1);
        a.save();a.translate(0,-h*(1-.09*k));a.scale(l*u/32,u/32);a.rotate(.32*k-.7);
        q('M0 0Q13 -22 35 -3Q18 15 0 0Z',g(-10,8,'#e1ed69','#62b140','#11613d'),'#205731',1.2);
        q('M0 0Q14 -4 30 -3',null,'#d2e66c',1.4);a.restore();
      }
      if(f>.57){
        const r=3+(f-.57)*21;
        for(const l of [-1,1]){
          a.save();a.translate(8*l,l===1?-44:-26);a.rotate(.35*l);
          o(0,0,r,r*1.6,g(-r,r, f>.9?'#fff279':'#b7d543',f>.9?'#ff8116':'#438935'),'#703319',1.9);
          o(-1,0,r*.48,r*1.38,null,'#ffe36b',1.8);a.restore();
        }
      }
    });
    c.restore();
  }
  // O vento desloca as copas sem tirar as raízes do chão.
  function copa(c,folha,indice,x,y,tamanho,lado,fase){
    const {img,caixas}=Arte.folhas[folha];
    if(!img.naturalWidth)return;
    const [,,w,h]=caixas[indice];
    const alt=folha==='porto'?tamanho:tamanho*h/w;
    Arte.ciclo(c,'copa/'+folha+indice,fase,x,y,alt*128/100,lado,(a,f)=>{
      const ang=2*Math.PI*f,vento=Math.sin(ang);
      const {o}=Paisagem.pincel(a);
      a.rotate(.035*vento);
      Arte.por(a,folha,indice,0,0,tamanho*100/alt,1,100);
      a.globalCompositeOperation='source-atop';
      // Manchas de sol atravessam as folhas com atraso em cada galho.
      for(let i=0;i<17;i++){
        const z=i*2.39,px=39*Math.cos(z)+6*Math.sin(ang+z),py=-77+19*Math.sin(z*3)+3*Math.cos(ang+z);
        o(px,py,8,4,'#fff39d24');
        o(px-2,py,4,1.7,'#fffba541');
      }
    });
  }
  return {item,cacaueiro,copa,textura,carro,lampiao,grama,pisos,terras};
})();
