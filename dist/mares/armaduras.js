// As poses são indexadas por ação e rumo. O ciclo de passos avança pela distância percorrida.
const Armaduras=(()=>{
  const classes=['Paladino da Palha','Ladino dos Esgotos','Mago da Batata'];
  const herois=['paladino','ladino','mago'];
  function vestir(c,j,x,y,t,face='s',mov=false,ataque=0,grau=0,escala=1,passos=t*2.8){
    const lateral=face.includes('e')||face.includes('w'),atras=face.includes('n');
    const d=face.includes('w')?-1:1, h=escala*69;
    const pulso=Math.abs(Math.sin(passos*Math.PI*2));
    const salto=mov?pulso*2.5:Math.sin(t*3+j)*.65;
    y-=salto*escala;
    if(grau>2&&j<3)Paisagem.luz(c,x,y-h*.5,h*.85,'#f7db7077');
    if(j<3){
      const linha=atras?2:lateral?1:0;
      const fase=Math.floor(passos*4)%4;
      const quadro=mov?[1,2,3,2][fase]:0;
      const golpe=ataque>0;
      const k=golpe?(atras?15:lateral?(ataque>.7?13:14):12):4*linha+quadro;
      const altura=h*(golpe&&k===14?.92:quadro===2?.965:1);
      const arranque=golpe?(ataque>.7?-2:Math.sin(ataque*3.14)*6):0;
      Arte.altura(c,herois[j],k,x+(lateral?arranque*d:0),y+(lateral?0:arranque*(atras?-1:1)),altura,d);
    }else if(j<8){
      const quadro=ataque?2:mov&&Math.sin(t*9+j)>-.13?1:0;
      Arte.altura(c,'vila',(j-3)*3+quadro,x,y,h,d);
    }else{
      const coluna=ataque||((t*1.9)%1<.6?1:0);
      const escalaGolpe=[1,.94,1.02,.91][coluna];
      Arte.altura(c,'chefes',4*(j-8)+coluna,x+(coluna===3?9*d:0),y,h*escalaGolpe,d);
    }
  }
  function retrato(c,j){
    const {img,caixas}=Arte.folhas[herois[j]], [u,v,w,h]=caixas[0];
    const lado=h*.52;
    c.clearRect(0,0,168,168);
    if(img.naturalWidth)c.drawImage(img,u+(w-lado)/2,v,lado,lado,0,0,168,168);
  }
  return {vestir,retrato,classes,pronta:()=>herois.every(k=>Arte.folhas[k].img.naturalWidth)};
})();
