// Materiais do chão e objetos com base compartilhada de luz e sombra.
const Natureza=(()=>{
  const mundo=new Image(),grama=new Image(),pisos=new Image();
  mundo.src='natureza.png';grama.src='campo.png';pisos.src='terreno.png';
  const caixas=[[0,2,445,375],[453,25,349,342],[865,6,371,385],[4,399,445,413],
    [461,442,373,318],[935,463,283,274],[0,830,405,370],[426,827,402,383],[932,794,219,431]];
  const {oval,luz}=Paisagem;
  function item(c,j,x,y,w,d=1){
    if(!mundo.naturalWidth)return;
    const [a,b,l,h]=caixas[j];c.save();c.translate(x,y);c.scale(d,1);
    c.drawImage(mundo,a,b,l,h,-w/2,-w*h/l,w,w*h/l);c.restore();
  }
  const padroes=new Map();
  function textura(c,j){
    const img=j===4?grama:pisos;
    if(!img.naturalWidth)return null;
    if(!padroes.has(j)){
      const cv=document.createElement('canvas');
      const t=[176,341,256,156,289][j];cv.width=cv.height=t*4;
      const a=cv.getContext('2d'),l=img.width/(j===4?1:2);
      for(let x=0;x<2;x++)for(let y=0;y<2;y++){
        a.save();a.translate(x*cv.width,y*cv.height);a.scale(1-x*2,1-y*2);
        a.drawImage(img,j%2*l+2,j===4?2:Math.floor(j/2)*l+2,l-4,l-4,0,0,t*2,t*2);a.restore();
      }
      const pad=c.createPattern(cv,'repeat');pad.setTransform(new DOMMatrix().scale(.5));padroes.set(j,pad);
    }
    return padroes.get(j);
  }
  function carro(c,x,y,t,d,voando,farol){
    const altura=voando?18+Math.sin(t*6)*2:0;
    oval(c,x,y,34,7,'#10254055');
    if(farol)luz(c,x+37*d,y-altura-13,69,'#ffda71a8');
    if(voando){
      for(let j=0;j<10;j++){
        const p=(t*2.1+.1*j)%1;
        oval(c,x-d*(32+p*65),y-altura-24+Math.sin(j+t)*p*9,2+6*p,2+4*p,'rgba(218,255,235,'+(.6-p*.6)+')');
      }
    }
    item(c,0,x,y-altura,74,d);
  }
  function lampiao(c,x,y,t){
    oval(c,x,y,8,3,'#412a3550');item(c,8,x,y,23);luz(c,x,y-34,28+Math.sin(6*t),'#ffe36e7c');
  }
  return {item,textura,carro,lampiao,grama,pisos};
})();
