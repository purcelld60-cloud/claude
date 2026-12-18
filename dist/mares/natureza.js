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
  return {item,textura,carro,lampiao,grama,pisos,terras};
})();
