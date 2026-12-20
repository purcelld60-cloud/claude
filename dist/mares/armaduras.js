// As poses são indexadas por ação e rumo. O ciclo de passos avança pela distância percorrida.
const Armaduras=(()=>{
  const classes=['Paladino da Palha','Ladino dos Esgotos','Mago da Batata'];
  const herois=['paladino','ladino','mago'];
  const rumos=['s','se','e','ne','n','nw','w','sw'];
  function lancar(c,j,face,x,y,h,ataque){
    const linha=rumos.indexOf(face),angulo=Math.min(linha,8-linha),a=(2-angulo)*Math.PI/4;
    const nome=herois[j],d=linha>4?-1:1;
    if(!Arte.folhas[nome].img.naturalWidth)return;
    Arte.ciclo(c,'golpe/'+j+'/'+angulo,Math.min(.999,1-ataque),x,y,h*1.54,d,(ctx,f)=>{
      // Recuo, abertura do braço, disparo e retorno. Os efeitos vão até a mão da frente.
      const onda=Math.sin(f*Math.PI),preparo=f<.25?Math.sin(4*Math.PI*f):0;
      const alcance=Math.sin(Math.max(0,f-.25)*Math.PI/.75);
      const passo=11*alcance-5*preparo;
      const k=j===0?angulo:angulo>=3?15:angulo===0?12:f<.32?13:14;
      const cor=['#fff0ab','#75ffb3','#b8f754'][j];
      ctx.save();ctx.translate(Math.cos(a)*passo,Math.sin(a)*passo*.73);
      ctx.rotate((.15*alcance-.10*preparo)*Math.cos(a));
      Arte.altura(ctx,nome,k,0,0,(j===0?80:77)-4*preparo+2*onda);
      ctx.restore();
      const {o,q}=Paisagem.pincel(ctx);
      ctx.save();ctx.translate(0,-39);ctx.rotate(a);
      ctx.globalAlpha=.25+.75*onda;
      const ponta=23+alcance*23;
      Paisagem.luz(ctx,ponta,0,12+8*onda,cor+'be');
      for(let i=0;i<5;i++){
        const rot=f*7+i*1.257;
        o(ponta+7*Math.cos(rot),Math.sin(rot)*(6+5*onda),1+onda,1.2,cor);
      }
      ctx.translate(ponta,0);ctx.rotate(f*4);
      q('M-7 0L-2 -2 0 -9 2 -2 7 0 2 2 0 9 -2 2Z','#fffce0');
      ctx.restore();
    });
  }
  function guardiao(c,j,x,y,h,d,acao,tempo){
    if(!Arte.folhas.vila.img.naturalWidth)return;
    const cor=['#d27aff','#ff8747','#9beaff','#ffde6a'][j];
    Arte.ciclo(c,'guardiao/'+j+'/'+acao,tempo,x,y,h*1.55,d,(a,f)=>{
      const {q,o}=Paisagem.pincel(a);
      const ang=f*Math.PI*2;
      const ataque=acao===3,prepara=acao===2;
      const fase=ataque?12+Math.floor(f*4):prepara?8+Math.floor(f*4):Math.floor(f*8);
      const impulso=ataque?Math.sin(f*Math.PI)*9:prepara?-6*f:0;
      const tam=(j===1?102:111)*(1-.06*Math.sin(ang));
      a.save();a.translate(impulso,-Math.sin(ang)*2);
      a.rotate(ataque?.12*Math.sin(ang):prepara?-.10*f:.038*Math.cos(ang));
      Arte.animar(a,'chefe',j,fase/16,0,tam*.055,tam);
      a.restore();
      if(ataque){
        for(let k=0;k<4;k++){
          const z=(f+k*.25)%1;
          a.globalAlpha=1-z;
          a.save();a.translate(impulso-24-z*14,-22-12*k);
          q('M0 0Q-15 0 -26 2Q-15 4 0 3Z',cor);a.restore();
        }
      }else if(prepara){
        Paisagem.luz(a,26,-49,15+19*f,cor+'ab');
        for(let i=0;i<10;i++){
          const r=8+21*(1-f),k=i*Math.PI/5+ang;
          o(26+Math.cos(k)*r,-49+Math.sin(k)*r,1.7,1.7,cor);
        }
      }
    });
  }
  function vestir(c,j,x,y,t,face='s',mov=false,ataque=0,grau=0,escala=1,passos=t*2.8,acao=t,correndo=false){
    const d=face.includes('w')?-1:1,h=escala*69;
    if(grau>2&&j<3)Paisagem.luz(c,x,y-h*.5,h*.85,'#f7db7077');
    if(j<3){
      if(ataque>0)return lancar(c,j,face,x,y,h,ataque);
      const linha=rumos.indexOf(face),angulo=Math.min(linha,8-linha);
      const vista=angulo>=3?2:angulo>0?1:0;
      if(!mov)return Arte.repouso(c,herois[j],j===0?5+angulo:4*vista,x,y,h,d,t);
      if(j===0){
        const k=(correndo?Arte.corrida:10)+linha*20+Math.floor(passos*20)%20;
        // Pés ancorados em (60,107) no molde de 120 unidades.
        Arte.altura(c,'paladino',k,x,y+h*.13,h*1.2);
      }else{
        const k=16+vista*16+Math.floor(passos*16)%16;
        if(correndo){
          // O corpo se projeta ao apoiar o pé e sobe durante a fase aérea.
          const fase=(k%16)*Math.PI/8;
          c.save();c.translate(x,y-3*escala*Math.cos(fase)**2);
          c.rotate(d*(vista===1?.17+.04*Math.sin(fase):.065*Math.sin(fase)));
          c.scale(1+.045*Math.sin(2*fase),1-.045*Math.sin(2*fase));
          Arte.altura(c,herois[j],k,0,h*.06,h*1.2,d);c.restore();
        }else Arte.altura(c,herois[j],k,x,y+h*.06,h*1.2,d);
      }
    }else if(j<8){
      if(mov&&!ataque)return Arte.animar(c,'morador',j-3,t*1.32+j/5,x,y+h*.045,h*1.18,d);
      Arte.repouso(c,'vila',(j-3)*3+(ataque?2:0),x,y,h,d,ataque?t*2:t+j);
    }else guardiao(c,j-8,x,y,h,d,ataque,acao);
  }
  function retrato(c,j){
    const {img,caixas}=Arte.folhas[herois[j]], [u,v,w,h]=caixas[j===0?5:0];
    const lado=h*.52;
    c.clearRect(0,0,168,168);
    if(img.naturalWidth)c.drawImage(img,u+(w-lado)/2,v,lado,lado,0,0,168,168);
  }
  return {vestir,retrato,classes,rumos,pronta:()=>herois.every(k=>Arte.folhas[k].img.naturalWidth)};
})();
