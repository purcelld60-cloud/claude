// As poses são indexadas por ação e rumo. O ciclo de passos avança pela distância percorrida.
const Armaduras=(()=>{
  const classes=['Paladino da Palha','Ladino dos Esgotos','Mago da Batata'];
  const herois=['paladino','ladino','mago'];
  const rumos=['s','se','e','ne','n','nw','w','sw'];
  function lancar(c,face,x,y,h,ataque){
    const linha=rumos.indexOf(face),angulo=Math.min(linha,8-linha),a=(2-angulo)*Math.PI/4;
    const nome='paladino',d=linha>4?-1:1;
    if(!Arte.folhas[nome].img.naturalWidth)return;
    Arte.ciclo(c,'golpe/paladino/'+angulo,Math.min(.999,1-ataque),x,y,h*1.54,d,(ctx,f)=>{
      // Recuo, abertura do braço, disparo e retorno. Os efeitos vão até a mão da frente.
      const onda=Math.sin(f*Math.PI),preparo=f<.25?Math.sin(4*Math.PI*f):0;
      const alcance=Math.sin(Math.max(0,f-.25)*Math.PI/.75);
      const passo=11*alcance-5*preparo;
      const cor='#fff0ab';
      ctx.save();ctx.translate(Math.cos(a)*passo,Math.sin(a)*passo*.73);
      ctx.rotate((.15*alcance-.10*preparo)*Math.cos(a));
      Arte.altura(ctx,nome,angulo,0,0,80-4*preparo+2*onda);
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
  // A arena só tem um chefe. Use as poses grandes diretamente, sem ampliar
  // os recortes de 96 px. Os adereços cruzam o corpo em duas camadas.
  function guardiao(c,j,x,y,h,d,acao,tempo){
    if(!Arte.folhas.chefes.img.naturalWidth)return;
    const {floor}=Math;
    const cor=['#db85ff','#ff994a','#a5f6ff','#ffdb61'][j];
    const f=floor(tempo*24)%24/24,escala=h*1.55/128;
    c.save();c.translate(x,y);c.scale(d*escala,escala);
    desenharGuardiao(c,j,acao,cor,f);
    c.restore();
  }
  function desenharGuardiao(a,j,acao,cor,f){
    const {sin,cos,PI}=Math;
    const {q,o,g}=Paisagem.pincel(a);
    const ang=f*PI*2,onda=sin(f*PI);
    const ataque=acao===3,prepara=acao===2;
    const fase=ataque?(f<.125?2:f<.84?3:1):prepara?2:1;
    const carga=ataque?1-f:prepara?f:.1;
    const golpe=ataque?sin(PI*Math.pow(f,.64)):0;
    const passo=ataque?golpe*[13,15,10,19][j]-5*(1-f):prepara?-5*f:2*cos(ang);
    const sobe=ataque?golpe*(j===1?2:7):prepara?onda*(j===2?12:4):sin(ang)*(j===1?1:3);
    const tam=[77,81,76,79][j];
    function magia(frente){
      // Marcos escreve com três penas, o Gigante atrai fragmentos de basalto,
      // Dedé guia fitas de vento e Reeis reúne os elos da coroa.
      const n=[3,6,3,5][j];
      for(let k=0;k<n;k++){
        const u=ang+k*PI*2/n,baixo=sin(u);
        if((baixo>0)!==frente)continue;
        const r=46-carga*18;
        const x=cos(u)*r+17*carga,y=-40+baixo*22-sobe;
        a.save();a.translate(x,y);a.globalAlpha=frente?.78+.22*carga:.57;
        const s=.62+.36*carga+.14*baixo;
        a.scale(s,s);
        if(j===0){
          a.rotate(cos(u)*.5+.67);
          q('M0 -17Q13 -8 2 6L-3 9 -4 -1 -7 1Q-7 -12 0 -17Z',g(-15,8,'#fff3fd','#c181ff','#502092'),'#441858',1.5);
          q('M0 -10L-2 14M-1 0L4 -6',null,'#ffefa9',1.6);
          o(-2,17,1.6,2,'#c937ef');
        }else if(j===1){
          a.rotate(u*2);
          q('M-6 -1L-3 -6 5 -5 7 2 0 7 -7 4Z',g(-6,6,'#ffb84d','#7f3021','#261635'),'#fb6921',1.3);
          q('M-3 -5L1 -1 -2 3 1 6',null,'#fff6ae',1.6);
          o(0,-11,1.4,3,cor);
        }else if(j===2){
          a.rotate(Math.atan2(22*cos(u),-r*baixo));
          q('M-25 6Q-6 -9 11 -2Q17 2 10 4Q-10 0 -25 6',g(-4,7,'#f6ffff','#79e7ff','#3a8ed0'));
          q('M-23 1Q-6 -11 8 -6',null,'#e8feff',1.3);
        }else{
          a.rotate(u);
          q('M0 -11L6 -1 0 11 -6 -1Z',g(-11,11,'#fffdd4','#ffca4a','#f57218'),'#743121',1.4);
          q('M0 -8L0 4 -4 0Z','white');
        }
        a.restore();
      }
    }
    magia(false);
    a.save();a.translate(passo,-sobe);
    a.rotate(ataque?.095*sin(ang):prepara?-.11*f:.045*cos(ang));
    Arte.altura(a,'chefes',j*4+fase,0,0,tam);
    a.restore();
    magia(true);
    if(ataque){
      a.globalAlpha=onda;
      for(let k=0;k<3;k++){
        a.save();a.translate(-18-6*k,-23-12*k);
        q('M0 0Q-13 -1 -23 4Q-12 2 1 4Z',cor);a.restore();
      }
      a.save();a.translate(30+14*f,-46);
      a.scale(.24+.69*f,.4+.57*f);
      o(0,0,12,30,null,cor,2.7);o(0,0,9,24,null,'#fff6cb',1.8);
      a.restore();
    }else if(prepara){
      Paisagem.luz(a,21,-55,12+18*f,cor+'a9');
      a.save();a.translate(21,-55);a.rotate(ang);
      const r=17-11*f;
      for(let i=0;i<6;i++){
        a.rotate(PI/3);o(r,0,2+f,1.4,'#fffbea');
      }
      a.restore();
    }
  }
  // O capuz e o chapéu têm cinco ângulos pintados na prancha do nado.
  // O contorno termina no colarinho, acima da espuma. As mãos e os pés
  // mudam de plano conforme o rumo, mantendo a arma na mesma mão.
  const golas=[
    'M40 0H280V183L250 209 174 245 83 202 40 180Z',
    'M50 0H285V186L214 240 113 214 50 186Z',
    'M39 0H263V202L227 236 122 202 39 191Z',
    'M40 0H251V196L203 222 70 206 40 189Z',
    'M39 0H275V189L191 227 78 201 39 185Z',
    'M21 0H324V191L257 212 187 248 105 210 23 200Z',
    'M13 0H315V183L235 238 110 208 12 216Z',
    'M2 0H282V200L229 235 142 207 2 222Z',
    'M15 0H294V196L222 234 64 225 15 190Z',
    'M8 0H302V196L177 245 39 213 8 195Z'
  ].map(d=>new Path2D(d));
  function dupla(c,j,x,y,h,face,acao,fase){
    const {img,caixas}=Arte.folhas.paladino;
    if(!img.naturalWidth)return;
    const rumo=rumos.indexOf(face),ang=Math.min(rumo,8-rumo);
    const lado=rumo>4?-1:1,indice=5*(j-1)+ang;
    const [u,v,w,b]=caixas[175+indice];
    const mago=j===2,corre=acao==='correr',anda=acao==='andar',golpe=acao==='golpe';
    const {sin,cos,PI,abs,max,atan2}=Math;
    const perfil=sin(ang*PI/4),frente=cos(ang*PI/4);
    const ouro='#ffdb80',tinta='#351e31',gema=mago?'#cbff54':'#5ee9c5';
    const cores=mago?['#300e4d','#883691','#c65eac','#512363']:['#10283a','#22665f','#5daca1','#194144'];
    Arte.ciclo(c,'traje/'+j+face+acao,fase,x,y,h*1.33,lado,(a,f)=>{
      const {q,o,g,r}=Paisagem.pincel(a);
      const ciclo=2*PI*f,ritmo=sin(ciclo),avanco=cos(ciclo);
      const arranque=golpe?sin(PI*f):0;
      const impulso=golpe?sin(PI*f)*sin((f-.2)*PI*1.35):0;
      const passo=corre?1:anda?.63:0;
      const salto=corre?(mago?6:7)*avanco**2:anda?3*ritmo**2:0;
      const quadril=-34-salto+3*arranque;
      const inclina=perfil*(corre?(mago?.19:.34):anda?.115:.02)+.15*impulso;
      const ombro=quadril-18+ritmo*(passo?.5:1.25);
      const centro=inclina*18+1.6*ritmo*passo;
      a.translate(impulso*perfil*8,impulso*frente*3);
      function membro(x,y,X,Y,largura,cor){
        a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);
        a.strokeStyle=tinta;a.lineWidth=largura+2.2;a.stroke();
        a.strokeStyle=cor;a.lineWidth=largura;a.stroke();
      }
      function perna(l){
        const apoio=l*avanco*passo-(golpe?l*.42:0);
        const recolhe=max(0,-ritmo*l)*passo,atras=max(0,-apoio);
        const raiz=l*(7*abs(frente)+1);
        const pe=raiz+perfil*((corre?23:20)*apoio-10*recolhe-4*passo);
        const solo=-7-4*abs(frente)+5*frente*apoio-recolhe*(corre?16:10)-(corre?8*atras*atras:0);
        const joelho=(pe+raiz)/2+perfil*(4+9*recolhe+5*max(0,apoio))+l*2;
        const altura=(quadril+solo)/2-4*recolhe-6*max(0,apoio)+1;
        membro(raiz,quadril,joelho,altura,12,g(quadril,altura+3,'#63393b','#d6a177','#f6d9aa','#87583e'));
        membro(joelho,altura,pe,solo,9,g(altura,solo,'#552736','#a5572c','#532938'));
        a.save();a.translate(joelho,altura);a.rotate(atan2(joelho-pe,solo-altura));
        q('M-7 -3L0 -5 6 -3 5 2 0 5 -6 3Z',g(-5,5,'#ca8242','#79392e','#351e28'),tinta,1);
        q('M-6 -2L0 -4 6 -2M-5 1L0 4 5 1',null,ouro,1);
        o(0,0,1.6,1.8,gema);a.restore();
        a.save();a.translate(pe,solo);a.rotate(perfil*(.84*atras+.65*recolhe)-.14*apoio);
        a.translate(3*perfil+l*abs(frente),0);
        o(0,2,6+2*perfil,5,tinta);
        o(0,0,5.7+2*perfil,5,g(-5,5,'#f8b762','#96502c','#4b2326'),tinta,1);
        q('M-4 -6Q0 -4 4 -6M-3 -1Q0 -3 4 -1',null,'#f5c682',1);a.restore();
      }
      function capa(){
        a.save();a.translate(centro,ombro-1);
        const vento=perfil*(passo+arranque*.5);
        const ponta=-vento*33+4*sin(ciclo-.8),fim=33+(mago?5:0)-21*vento+4*sin(ciclo*2-.7);
        const arco='Q'+(ponta-13)+' '+(fim+6)+' '+ponta+' '+(fim+1)+' T'+(ponta+22)+' '+fim;
        q('M-13 -3Q-20 4 '+(ponta-23)+' '+fim+' '+arco+' Q15 8 13 -3Z',g(-3,fim,...cores),tinta,1.25);
        for(const l of [-1,1]){
          q('M'+l*8+' 1Q'+(ponta*.34+l*12)+' 15 '+(ponta+l*18)+' '+(fim-1)+'L'+(ponta+l*9)+' '+(fim-2)+'Z',l<0?'#fff9d54a':'#170b3859');
        }
        a.translate(0,-2);q('M'+(ponta-23)+' '+fim+' '+arco,null,ouro,1.5);
        for(let i=-3;i<=3;i++)o(ponta+i*5,fim-2.5-1.55*sin(i),.82,1.05,ouro);
        a.translate(ponta*.63,fim*.57);a.rotate(vento*.63);
        q('M0 -7Q2 -1 6 0Q1 2 0 7Q-1 2 -6 0Q-1 -1 0 -7Z',gema,ouro,.95);
        o(0,0,7,7,null,ouro,.72);a.restore();
      }
      function arma(k,sinal){
        if(mago){
          a.rotate(sinal*(.37+.10*k+impulso*.32));
          r(-2,-29,4,56,2,g(-30,23,'#ffe98d','#8e4b24','#fdd36b','#682634'),tinta,1.25);
          a.translate(0,-30);
          Paisagem.luz(a,0,0,13+arranque*5,'#bcfd61ae');
          o(0,0,8,9,'#98622a',ouro,1);
          o(0,0,6.3,6.6,g(-6,6,'#feffad','#caff26','#419633'),tinta,.85);
          o(2,-2,2.2,2.3,'#fffcd4');
          q('M-7 0L-10 -7 -4 -5 M7 0L10 -7 4 -5',ouro,tinta,.8);
        }else{
          a.rotate(.17-.62*perfil+.25*k-.72*impulso);
          q('M-3 3L-2 16 0 23 3 14 2 3Z','#e7fff7',tinta,1);
          q('M0 3L0 22 3 14 2 3Z','#6391ad');
          q('M-7 6L-4 2 0 0 5 2 7 6 0 4Z',ouro,tinta,.9);
          o(0,3,1.7,1.7,gema);
        }
      }
      function braco(l){
        const k=l*cos(ciclo-.25)*passo;
        const maodearma=l===(mago?lado:-lado);
        const sinal=l*frente>.1?1:l*frente<-.1?-1:1;
        const base=centro+l*frente*14;
        const cotovelo=mago&&maodearma?base+sinal*(8+5*perfil+4*k):
          base+l*frente*4-perfil*(k*14+5*passo);
        const altura=ombro+12-4*abs(k)-impulso*5;
        const mao=mago&&maodearma?centro+sinal*(20+6*perfil+3*k+6*impulso):
          cotovelo+perfil*(6-7*k+impulso*(maodearma?9:-8))+l*frente*(1-5*k);
        const fim=altura+8-7*passo+6*k+impulso*(maodearma?-9:3);
        membro(base,ombro+1,cotovelo,altura,8,cores[1]);
        o(base,ombro+1,6,5,g(ombro-4,ombro+5,ouro,cores[2],cores[0]),tinta,.9);
        membro(cotovelo,altura,mao,fim,7,g(altura-5,fim+5,'#6c3233','#e49b58','#7a432f'));
        o(cotovelo,altura,4.6,2,'#a15a33',ouro,.85);
        a.save();a.translate(mao,fim);
        if(maodearma)arma(k,sinal);
        r(-4,-4,8,8,3,'#995534',tinta,1.3);
        q('M-3 -2L-1 0 2 -2',null,ouro,.88);
        a.restore();
      }
      if(ang<3)capa();
      const perto=frente*avanco>0?1:-1;
      perna(-perto);perna(perto);
      if(ang>0)braco(1);
      a.save();a.translate(0,quadril);a.rotate(inclina);
      q('M-16 -19L0 -25 16 -19 12 -6 17 5 4 7 0 4 -6 7 -17 5 -12 -7Z',g(-24,6,...cores),tinta,1.25);
      q('M-12 -15L0 -8 12 -15M-16 4L-6 6 0 3 6 6 16 4',null,ouro,1.25);
      r(-14,-5,28,5,1,'#7a4122',tinta,1);r(-4,-6,8,7,1,ouro,tinta,.9);
      o(0,-2,2,2,cores[0]);a.restore();
      if(!ang)braco(1);
      braco(-1);
      if(ang>=3)capa();
      a.save();a.translate(centro+perfil*(corre?5:2),ombro+6);
      a.rotate(inclina*.68+.047*ritmo*frente+.042*sin(ciclo*2));
      const tam=mago?.185:.192;
      a.scale(tam,tam);a.translate(-162, -235);
      a.clip(golas[indice]);a.drawImage(img,u,v,w,b,0,0,324,324);a.restore();
      if(golpe){
        a.save();a.translate(0,-39);a.rotate((2-ang)*PI/4);
        const alcance=27+19*impulso;
        a.globalAlpha=arranque;
        Paisagem.luz(a,alcance,0,15,gema+'de');
        for(let i=0;i<5;i++){
          const z=i*1.257+f*6;
          o(alcance+8*cos(z),10*sin(z),2,1.4,'#ffffd4');
        }
        a.restore();
      }
    },20);
  }
  function vestir(c,j,x,y,t,face='s',mov=false,ataque=0,grau=0,escala=1,passos=t*2.8,acao=t,correndo=false){
    const d=face.includes('w')?-1:1,h=escala*69;
    if(grau>2&&j<3)Paisagem.luz(c,x,y-h*.5,h*.85,'#f7db7077');
    if(j===1||j===2){
      const acao=ataque>0?'golpe':!mov?'repouso':correndo?'correr':'andar';
      const fase=ataque>0?Math.min(.999,1-ataque):mov?passos:t*.53;
      dupla(c,j,x,y,h,face,acao,fase);
    }else if(j===0){
      if(ataque>0)return lancar(c,face,x,y,h,ataque);
      const linha=rumos.indexOf(face),angulo=Math.min(linha,8-linha);
      if(!mov)return Arte.repouso(c,'paladino',5+angulo,x,y,h,d,t);
      const k=(correndo?Arte.corrida:10)+linha*20+Math.floor(passos*20)%20;
      Arte.altura(c,'paladino',k,x,y+h*.13,h*1.2);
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
