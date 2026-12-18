const Mundo=(()=>{
  const {pincel,luz,linha,sorte}=Paisagem;
  const {cos,sin,PI}=Math;
  function icone(cv,n){
    cv.width=cv.height=120;
    const a=cv.getContext('2d');a.scale(5,5);
    const {q,r,o,g}=pincel(a),l='#1a1b34',ouro='#ffcb66',claro='#fff5b9';
    const prata=g(3,21,'#fffeec','#81bedb');
    if(n==='mapa'){
      q('M2 5L8 2 15 5 22 2V19L16 22 9 19 2 22Z',claro,l,1);
      q('M8 2L15 5 16 22 9 19Z','#e3a660');q('M3 17Q9 11 12 14T21 8',null,'#4bafbd',2);
      q('M15 6L19 10M15 10L19 6',null,'#cb3836',1.7);
    }else if(n==='diario'){
      r(4,3,16,19,3,claro,l,1.2);r(4,2,16,17,2,'#b9473f',ouro,1.3);
      q('M8 3V18M11 7H17M11 11H15',null,ouro,1.5);q('M14 17H18V23L16 21 14 23Z','#e95945');
    }else if(n==='oficina'){
      r(8,2,8,6,2,l,ouro,1.4);r(2,10,20,10,3,'#ac512b',l,1.3);
      r(5,5,14,17,3,g(6,20,'#ffc95b','#bb5925'),l,1);
      q('M5 6H19V11Q12 15 5 11Z','#f2a247','#914531',1.3);r(10,10,4,4,1,claro);
      r(7,16,10,3,1,'#86412b');
    }else if(n==='pausa'){r(5,4,5,16,2,ouro);r(14,4,5,16,2,claro)}
    else if(n===0){
      q('M3 19L9 13 11 16 5 22Z','#cb6b39',l,1);
      q('M7 14L17 3 23 1 21 7 11 17Z',prata,l,1);
      q('M10 15L21 4 11 17Z','#73baff');
      q('M3 11L6 11 14 18 13 22Z',ouro,l,.7);o(8,16,2,2,'#f29437');
    }else if(n===1){
      q('M2 19L16 5 19 8 5 22Z','#d9883d',l,1);
      q('M4 5Q20 -1 20 20L14 11Z',prata,l,1);
      q('M11 7L15 11',null,ouro,2);
    }else if(n===2){
      for(let k=0;k<3;k++){r(3,4+5*k,18,5,1,g(4+5*k,10+5*k,'#ffd377','#a7582d'),l,1);o(6,6+5*k,1,1,'#6d3829')}
    }else if(n===3){
      for(let k=0;k<3;k++)for(let j=0;j<2;j++)r(2+j*10,4+5*k,10,5,1.3,prata,l,.8);
    }else if(n===4){
      q('M4 21L12 8 16 11 7 23Z','#d47843',l,1);
      q('M12 13Q5 9 17 1L17 6 22 4Q20 17 12 13Z','#ff793b');o(15,10,3,3,claro);
    }else if(n===5){
      q('M12 20Q14 14 8 9M12 13Q15 5 19 7',null,'#9cda69',2);
      q('M12 13Q3 14 2 6Q12 4 12 13M13 10Q14 2 22 3Q21 11 13 10','#abe458',l,.8);o(12,19,9,2,'#de9959');
    }else{
      o(12,19,11,3,prata);r(4,9,16,10,2,'#8e422a',l,1);
      r(4,13,16,2,1,ouro);q('M4 12Q1 8 6 7H19Q22 8 20 12L16 10Q13 15 10 11L7 14Z',claro);o(12,6,3,3,'#ff5141',l,.6);
    }
  }
  function rato(c,x,y,d){
    c.save();c.translate(x,y);c.scale(d,1);
    const {q,o}=pincel(c);
    q('M-5 2Q-10 5 -16 -1',null,'#f4aaaa',1.4);
    o(-1,0,8,5,'#716484','#251e33',1);
    o(2,-4,3,3,'#d58e94','#352343',1);o(5,-1,1,1,'#fff');o(7,1,1,1,'#ff9990');c.restore();
  }
  function fruto(c,b,t){
    c.save();c.translate(b.x,b.y-10);
    const {q,o,g}=pincel(c);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.rotate(sin(t*17)*.46);
      q('M4 2Q8 -14 23 -9Q16 -6 20 1Q14 -2 11 6Z','#654664','#301531',1.2);c.restore();
    }
    o(0,0,10,13,b.hit>0?'#fff':g(-13,12,b.cor,'#7b2941'),'#512438',1.3);
    q('M0 -12Q2 -20 10 -16L0 -11 -7 -18Q-3 -19 0 -12Z','#7bb53a','#29564d',1);
    q('M-8 -5L-1 -2 8 -5 4 4H-6Z','#432233');o(-4,-1,1.5,2,'#ffe787');o(4,-1,1.5,2,'#ffe787');
    c.restore();
  }
  const ringues=new Image();
  ringues.src='arenas.png';
  function arena(c,x,i,t,cor,w,h,cx,cy){
    c.save();c.translate(x,272);
    const {q,o,g}=pincel(c);
    const sw=ringues.naturalWidth/2,sh=ringues.naturalHeight/2;
    const largura=Math.max(790,w+2*Math.abs(cx+w/2-x)+6),altura=Math.max(478,h+2*Math.abs(cy+h/2-272)+6);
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
