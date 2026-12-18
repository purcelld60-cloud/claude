// Recortes individuais das pranchas de animação. A origem de cada quadro fica nos pés.
const Armaduras=(()=>{
  const classes=['Paladino da Palha','Ladino dos Esgotos','Mago da Batata'];
  const heroi=new Image(),aliados=new Image(),turma=new Image();
  heroi.src='heroi.png';aliados.src='aliados.png';turma.src='turma.png';
  const pessoas=[
    [2,0,328,339],[373,0,336,339],[735,0,348,339],
    [16,342,325,367],[382,344,326,368],[733,344,345,370],
    [8,712,333,360],[376,713,336,362],[739,718,338,357],
    [0,1076,357,372],[361,1083,352,365],[729,1078,357,370]
  ];
  function recorte(c,img,box,x,y,tam,lado,offset=0){
    if(!img.naturalWidth)return;
    const [u,v,w,h]=box;
    c.save();c.translate(x,y);c.scale(lado,1);
    c.drawImage(img,u,v,w,h,-tam*w/h*.5+offset,-tam,tam*w/h,tam);c.restore();
  }
  function vestir(c,j,x,y,t,face='s',mov=false,ataque=0,grau=0,escala=1){
    const lateral=face.includes('e')||face.includes('w'),atras=face.includes('n');
    const d=face.includes('w')?-1:1,pulso=t*13,pisada=Math.sin(pulso);
    const salto=mov?Math.abs(pisada)*2.6:Math.sin(t*3+j)*.6;
    const h=escala*69;
    y-=salto*escala;
    if(grau>2&&j<3)Paisagem.luz(c,x,y-h*.5,h*.85,'#f7db7077');
    if(j===0&&heroi.naturalWidth){
      const row=atras?2:lateral?face.length===1?1:3:0;
      const col=ataque>.25?3:mov?(pisada>=0?1:2):0;
      const xs=[1,310,610,922,1254],ys=[0,311,619,932,1254];
      const w=xs[col+1]-xs[col];
      const meio=col===0?155:col===1?459:col===2?778:1087;
      const box=[xs[col],ys[row]+1,w,ys[row+1]-ys[row]-3];
      recorte(c,heroi,box,x,y,h,d,(xs[col]+w/2-meio)*h/box[3]);
    }else if((j===1||j===2)&&aliados.naturalWidth&&(mov||atras||ataque>.22||lateral)){
      const row=(j===2?2:0)+(atras?1:0);
      const col=ataque>.22?3:mov&&(lateral||atras)?pisada>=0?1:2:!atras&&lateral?1:0;
      const xs=j===1?[0,301,610,914,1246]:[0,281,593,882,1246],ys=[0,310,608,921,1260];
      recorte(c,aliados,[xs[col],ys[row],xs[col+1]-xs[col],ys[row+1]-ys[row]-1],x,y,h,!lateral&&mov&&col===0&&pisada<0?-1:d);
    }else{
      recorte(c,turma,pessoas[j],x+d*ataque*4*escala,y,h,d);
    }
  }
  function retrato(c,j){
    const [u,v,w,h]=pessoas[j],crop=[.52,.55,.57][j]*h;
    c.clearRect(0,0,168,168);
    if(turma.naturalWidth)c.drawImage(turma,u+w/2-crop*.5,v,crop,crop,0,0,168,168);
  }
  return {vestir,retrato,classes,pronta:()=>!!turma.naturalWidth};
})();
