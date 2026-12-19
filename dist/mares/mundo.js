const Mundo=(()=>{
  const {pincel,luz,linha,sorte}=Paisagem;
  const {cos,sin,PI}=Math;
  function icone(cv,n){
    cv.width=cv.height=120;
    const ctx=cv.getContext('2d');
    if(n==='pausa'){
      const {r}=pincel(ctx);
      for(const x of [28,69])r(x,22,23,76,7,'#ffdc88','#793b19',3);
      return;
    }
    const i=typeof n==='number'?n:{mapa:8,diario:9,oficina:10}[n];
    const {img,caixas}=Arte.folhas.itens;
    function pintar(){
      const [,,w,h]=caixas[i],m=112/Math.max(w,h);
      Arte.por(ctx,'itens',i,60,60+h*m/2,w*m);
    }
    if(img.complete&&img.naturalWidth)pintar();
    else img.addEventListener?.('load',pintar,{once:true});
  }
  function rato(c,x,y,d,t){Arte.animar(c,'rato',0,t*2.7,x,y+11,29,d||1)}
  function fruto(c,b,t){
    c.save();
    if(b.hit>0)c.globalAlpha=.64;
    const pulso=sin(t*18+b.idade);
    luz(c,b.x,b.y-10,23,b.cor+'70');
    Arte.animar(c,'fruto',0,t*2.2+b.idade,b.x,b.y+11-pulso*1.6,44);
    c.restore();
  }
  const ringues=new Image();
  ringues.src='arenas.webp';
  function arena(c,x,i,t,cor,w,h,cx,cy){
    c.save();c.translate(x,272);
    const {q,o,g}=pincel(c);
    const sw=ringues.naturalWidth/2,sh=ringues.naturalHeight/2;
    const largura=Math.max(790,w+(w<h?329:72)),altura=Math.max(478,h+(w<h?104:147));
    if(sw)c.drawImage(ringues,(i-1)%2*sw+1,Math.floor((i-1)/2)*sh+1,sw-2,sh-2,-largura/2,-altura/2,largura,altura);
    else o(0,0,650,510,g(-230,220,'#12162c',cor,'#110e27'));
    o(0,0,224,156,null,'#fff6b867',1.2);
    for(let j=0;j<38;j++){
      const a=j*2.4+t*.11;
      const ax=cos(a)*244,ay=sin(a)*163+sin(j+3*t)*17;
      luz(c,ax,ay,11,cor+'bb');o(ax,ay,1.5,1.5,'#fffad0');
    }
    c.restore();
  }
  function rosa(c,x,y,tam){
    c.save();c.translate(x,y);c.scale(tam,tam);
    const {o,q}=pincel(c);
    o(0,0,68,68,'#f4d292','#d5915d',2);
    o(0,0,63,63,null,'#c58852',1);
    o(0,0,37,37,null,'#c58852',1);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      q('M0 -51L10 -10 0 0 -10 -10Z',i%2?'#daaa69':'#bd8352');
      q('M0 -51L0 -1 -10 -10Z','#ffdea0');
      o(0,-58,1.7,1.7,'#be844d');
    }
    o(0,0,8,8,'#ffda90','#bf8450',2);c.restore();
  }
  return {icone,rato,fruto,arena,rosa};
})();
