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
  // Medalha do treino. As asas emolduram o haltere no mapa e na praça.
  function insignia(c){
    const {q,o,g,r}=Paisagem.pincel(c);
    const ouro=g(-19,18,'#fff4ab','#ffc04e','#bb561e','#ffd681');
    for(const lado of [-1,1]){
      c.save();c.scale(lado,1);
      q('M9 3 Q20 -16 32 -15 Q30 -7 25 -4 L29 -5 Q26 2 20 3 L23 4 Q18 11 9 8Z',ouro,'#6e341b',1.5);
      q('M15 1Q24 -6 30 -13M11 6Q20 4 26 -2',null,'#fff4bc',1.4);
      q('M3 10L11 24L15 19L21 20L13 5Z','#d73d30','#702330',1.3);
      c.restore();
    }
    o(0,0,18,18,ouro,'#713121',1.5);o(0,0,14,14,'#233f5a','#fff7b3',1.5);
    c.save();c.rotate(-.54);
    r(-11,-2,22,4,1,ouro,'#5a2935',1);
    for(const x of [-9,6]){
      r(x,-7,4,14,1.5,ouro,'#ffedb4',.85);
      r(x+(x<0?-3:4),-4,2,8,1,'#fcb83e','#fff9c8',.65);
    }
    c.restore();
    q('M7 -15L9 -20L10 -15L15 -14L10 -13L9 -8L7 -13L3 -14Z','#ffffdc');
  }
  function bandeira(c,x,y,n,t,cor,brilha){
    const {q,o,g,r}=Paisagem.pincel(c);
    const a=2*Math.PI*Math.floor((t*.86+n*.18)*16)/16;
    const onda=Math.sin(a)*3,dobra=Math.cos(a)*3;
    c.save();c.translate(x,y);
    o(2,0,10,3,'#35213868');
    r(-2,-41,4,41,1,'#b26933','#593025',1);
    r(-4,-7,8,7,2,'#86472e','#4c3023',.8);
    r(-4,-6,8,2,1,'#ffcd68');
    if(brilha)luz(c,0,-42,31,cor+'aa');
    o(0,-42,3,3,'#ffd86c','#80401c',.9);
    c.translate(1,-38);
    q('M0 0Q10 '+onda+' 17 0T30 '+dobra+'L25 9L30 '+(18+dobra)+' Q21 15 14 18T0 18Z',cor,'#732f28',1.2);
    q('M1 2Q10 '+(onda+2)+' 17 2T28 '+(dobra+2)+' M1 16Q11 '+(onda+16)+' 19 16',null,'#fff3ba',1);
    q('M16 0Q21 6 18 17L28 17L24 9L28 1Z',g(0,17,'#7b202556','#ffffc555','#5d272577'));
    c.textAlign='center';c.font='bold 13px Space, sans-serif';c.fillStyle='#492337';c.fillText(n,10,14+onda*.38);
    c.restore();
  }
  function portico(c,x,y,t,escuro){
    const {q,r,o,g}=Paisagem.pincel(c);
    c.save();c.translate(x,y);
    const ouro=g(-65,0,'#fff1a2','#cb7741','#ffbf54','#804131');
    o(0,3,47,6,'#31243941');
    for(let i=-3;i<3;i++)for(let j=0;j<2;j++)r(j*5-5,i*5,5,5,.5,(i+j)%2?'#463953aa':'#fff8ddc9');
    for(const lado of [-1,1]){
      c.save();c.scale(lado,1);
      r(30,-61,8,60,3,'#a9382d','#572637',1.4);
      r(31,-58,2,52,1,'#f97b40');
      r(27,-9,14,12,3,'#79505b','#432638',1);
      for(const h of [-54,-14,-8])r(28,h,12,3,1,ouro,'#602729',1);
      q('M38 -54Q42 -49 45 -47L44 -27L39 -31 38 -48Z','#de502d','#792838',1);
      if(escuro)luz(c,24,-38,48,'#ffb538cc');
      c.translate(24,-52);c.rotate(.11*Math.sin(2*t+lado));
      r(-.8,0,1.6,8,1,'#623537');o(0,13,5.7,7,'#f06530','#843329',1);
      o(0,13,3,6,'#ffe387');r(-3,19,6,2,1,'#8f4932');
      c.restore();
    }
    q('M-46 -64 Q0 -54 46 -64 L39 -53 Q0 -45 -39 -53Z','#b33831','#672034',1.4);
    q('M-48 -68 Q0 -56 48 -68 L45 -62 Q0 -52 -45 -62Z',ouro,'#64302b',1.4);
    c.translate(0,-57);c.scale(.62,.62);insignia(c);
    c.restore();
  }
  return {insignia,bandeira,portico,item,cacaueiro,copa,textura,carro,lampiao,grama,pisos,terras};
})();
