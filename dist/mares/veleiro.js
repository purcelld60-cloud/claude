// Navegação manual. A direção do vento e o tempo da prova dependem do relógio do mundo.
const Veleiro=(()=>{
  const {sin,cos,atan2,hypot,round,max,min,PI}=Math;
  const {oval,luz,pincel}=Paisagem;
  const portos=Array.from({length:5},(_,i)=>{
    let u=96*i+47;
    while(Ilhas.solo(u,17)==='mar')u--;
    return {x:16*u+24,y:280,nome:['Cais de Edilson','Cais da Tinta','Cais de Brasa','Cais da Névoa','Cais do Farol'][i]};
  });
  const boias=[[920,255],[1090,137],[1240,265],[1130,439],[976,591],[1055,838],[913,1020],[784,1190]].map(([x,y])=>({x,y}));
  const garrafas=[[825,540],[1140,780],[850,1230],[1130,1610],[859,1960]].map(([x,y])=>({x,y}));
  const setas=['→','↘','↓','↙','←','↖','↑','↗'];
  const vento=seg=>sin(seg*.065)*1.4+seg*.038;
  const direcao=a=>((round(a*4/PI)%8)+8)%8;
  const seta=(o,p)=>setas[direcao(atan2(o.y-p.y,o.x-p.x))];
  const inicial=()=>({ativo:false,x:portos[0].x+57,y:280,vx:0,vy:0,angulo:0,folego:100,milhas:0,recorde:0});
  // Procura o primeiro ponto navegável na margem, sem atravessar uma faixa de terra.
  function margem(p,mar,alcance){
    if(mar(p.x,p.y))return {x:p.x,y:p.y};
    for(let r=8;r<=alcance;r+=8)for(let j=0;j<16;j++){
      const x=p.x+cos(j*PI/8)*r,y=p.y+sin(j*PI/8)*r;
      if(mar(x,y))return {x,y};
    }
  }
  // A pena do moinho só ajuda se a proa estiver apontando a favor do vento.
  const favoravel=(v,seg)=>Math.cos(vento(seg)-v.angulo)>.70;
  function mover(v,dt,dx,dy,teclas,seg,mar,bonus,pena=false,sarue=false,pipa=false,cautela=false){
    const forca=hypot(dx,dy);
    const a=forca?atan2(dy,dx):v.angulo;
    const dif=atan2(sin(a-v.angulo),cos(a-v.angulo));
    v.angulo+=dif*min(1,dt*11);
    const rajada=forca&&teclas.jump&&!teclas.attack&&v.folego>0&&!v.exausto;
    v.vela=!!rajada;
    v.carpa=!!(pipa&&rajada&&cos(vento(seg)-v.angulo)<0);
    v.embalo=!!(pena&&rajada&&favoravel(v,seg));
    const freio=teclas.attack;
    const brisa=v.carpa?0:cos(vento(seg)-v.angulo)*28;
    // O bote acrescenta arrasto e demora mais para ganhar velocidade.
    // A frenagem é a mesma para manter a precisão entre as boias.
    const carga=!!v.marca?.cabo&&!v.corrida;
    // Só junto à tartaruga marcada, leme + freio permite avançar a passo lento.
    const velocidade=cautela&&freio&&forca?48*min(1,forca):forca&&!freio?(carga?.81:1)*(158+bonus+brisa+(rajada?135:0))*min(1,forca):0;
    v.folego=max(0,min(100,v.folego+dt*(v.embalo?-9:rajada?-18:sarue?20:10)));
    if(!v.folego)v.exausto=true;
    if(v.folego>28)v.exausto=false;
    const k=min(1,(freio?16:forca?carga?4.5:6.5:3.1)*dt);
    v.vx+=(velocidade*cos(v.angulo)-v.vx)*k;
    v.vy+=(velocidade*sin(v.angulo)-v.vy)*k;
    const x=v.x+dt*v.vx,y=v.y+dt*v.vy;
    if(mar(x,v.y))v.x=x;else v.vx=0;
    if(mar(v.x,y))v.y=y;else v.vy=0;
    v.milhas+=hypot(v.vx,v.vy)*dt/8;
  }
  const rastro=[];
  function espuma(v,dt){
    for(const a of rastro)a.d-=dt;
    while(rastro.length&&rastro[0].d<=0)rastro.shift();
    const ultimo=rastro.at(-1);
    if(hypot(v.vx,v.vy)>19&&(!ultimo||hypot(ultimo.x-v.x,ultimo.y-v.y)>6)){
      rastro.push({x:v.x,y:v.y,d:1,a:v.angulo});
      if(rastro.length>62)rastro.shift();
    }
  }
  // Casco em planta, projetado no plano da água. O mastro permanece vertical
  // nas curvas. O pano infla com a vela e a flâmula acompanha a brisa.
  const tecidos=[
    ['Cacau','#c84135','#ff9b62','#732745'],
    ['Enseada','#1277a7','#59ecdf','#30326e'],
    ['Poente','#833eae','#f591da','#35234c'],
    ['Sol de Brasa','#dd8128','#fff78a','#923345']
  ];
  function nau(c,v,t,escuro,piloto,tempo=t){
    const {q,o,r,g}=pincel(c);
    const a=v.angulo,dx=cos(a),dy=sin(a);
    const f=Math.floor(t*24)%32*PI/16;
    const eixo=vento(tempo),ventoX=cos(eixo),ventoY=sin(eixo);
    const cheia=v.vela?1:.28,marola=sin(f)*1.8;
    const [,base,clara,sombra]=tecidos[v.tecido]||tecidos[0];
    const ouro='#ffd680',borda='#392139',laca='#103856';
    const casco='M-42 -12Q-16 -25 16 -18Q38 -14 55 0Q38 14 16 18Q-16 25 -42 12Q-48 0 -42 -12Z';
    function plano(z){
      c.save();c.translate(0,z);c.scale(1,.56);c.rotate(a);
    }
    plano(1);q(casco,'#0a375775','#bbfffa98',3);c.restore();
    c.save();c.translate(0,marola);c.rotate(sin(f-.62)*.028);
    const perfil=new Path2D(casco);
    for(let z=-4;z>=-16;z--){
      const faixa=z===-4?borda:z===-7||z===-16?ouro:z>-7?'#9b422c':z>-13?laca:'#853932';
      plano(z);q(perfil,z===-16?'#a35439':faixa,faixa,2.4);
      if(z===-16){
        c.save();c.clip(perfil);
        for(let j=-17;j<=18;j+=6)r(-45,j,99,5,1,(j+17)%12?'#dc8a51':'#bb6240','#ffcb7f',.6);
        for(let k=0;k<15;k++){
          const x=-41+(k*23)%72,y=-15+k*2;
          q('M'+x+' '+y+'q6 -1 13 0',null,'#90432e92',.8);
        }
        c.restore();
        q('M-36 -10Q-39 0 -36 10M30 -12Q26 0 30 12',null,borda,2);
        for(const lado of [-1,1]){
          q('M-38 '+(lado*10)+'Q4 '+(lado*25)+' 38 '+(lado*7),null,'#84402b',1.2);
          for(let j=-1;j<=1;j++)o(25*j, lado*(17-4*j*j),2,2,ouro,borda,1);
        }
      }
      c.restore();
    }
    // O piloto ocupa a popa e se desloca para o lado do mastro ao virar.
    const mx=9*dx,my=-16+5*dy;
    function tripulante(){
      if(!v.ativo||piloto===undefined)return;
      const x=-23*dx+12*max(0,dy),y=-16-12*dy;
      o(x,y,10,3,'#50293788');
      Armaduras.vestir(c,piloto,x,y,t,['e','se','s','sw','w','nw','n','ne'][direcao(a)],false,0,0,.43);
    }
    function mastro(){
      c.save();c.translate(mx,my);
      for(const d of [-1,1]){
        const x=d*18*dy-7*dx,y=d*10*dx-4*dy;
        q('M0 -58Q'+x*.4+' -24 '+x+' '+y,null,'#503346',1.3);
      }
      r(-2.6,-72,5.2,72,2,'#b56238',borda);
      r(-2,-68,1.5,65,1,ouro);
      o(0,-71,3.6,3.6,ouro,borda,1.3);
      const comprimento=ventoX*(32+cheia*7)-dx*9;
      c.save();c.translate(1,-67);c.rotate(.22*ventoY);
      const b=sin(f-.82)*4+ventoY*10;
      q('M0 -2 Q'+comprimento*.32+' 3 '+comprimento*.56+' '+b+' T'+comprimento+' '+(b+2)+' l'+(-comprimento*.21)+' 4 5 6 Q'+comprimento*.5+' '+b+' 0 8Z',base,borda,1.1);
      c.restore();
      c.translate(0,-57);
      c.rotate(.06*dx*sin(f)+ventoX*.08);
      const k=.76+.28*Math.abs(dy),p=cheia*dx*11+ventoX*3+sin(f)*1.8;
      c.scale(k,1);
      r(-31,-2,62,4,2,'#b2693a',borda);
      for(const d of [-1,1])o(d*30,0,2.5,2.5,ouro,borda,1);
      const h=24+cheia*10+sin(f-.7)*1.8;
      const tela=new Path2D('M-27 0Q'+(-33+p)+' 16 '+(-29+p*.5)+' '+h+'Q0 '+(h+6)+' '+(29+p*.5)+' '+h+' Q'+(24+p)+' 16 27 0Z');
      q(tela,g(0,h,sombra,clara,base,sombra),borda,2);
      c.save();c.clip(tela);
      q('M-19 0Q'+(-23+p)+' 18 -18 40H19Q'+(14+p)+' 15 19 0Z',g(0,h,'#ffca83','#fffce0','#ffe8a4'));
      for(const d of [-1,1]){
        q('M'+(22*d)+' 0q'+(p-3)+' 20 1 40',null,ouro,1.2);
        q('M'+(11*d)+' 0q'+p+' 19 0 42',null,'#bc79384a',1);
      }
      c.save();c.translate(p*.54,h*.51);c.rotate(.55);
      q('M0 -11C12 -7 10 7 0 12C-11 6 -9 -8 0 -11Z',base,sombra,1.5);
      q('M0 -10Q-6 0 0 11Q5 0 0 -10',null,ouro,1.6);
      q('M0 -9Q-3 -17 -13 -13Q-9 -6 0 -9','#368b67',borda,1);
      c.restore();c.restore();
      q('M'+(-29+p*.5)+' '+h+'Q0 '+(h+6)+' '+(29+p*.5)+' '+h,null,ouro,2);
      c.restore();
    }
    mastro();
    tripulante();
    const x=48*dx,y=-18+27*dy;
    c.save();c.translate(x,y);c.rotate(.14*sin(f));
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      q('M1 1Q4 -9 13 -10L11 -6 16 -7Q12 1 1 1',ouro,borda,1.1);
      q('M4 -2L10 -6',null,'#c37a31',1);c.restore();
    }
    if(escuro)luz(c,0,-7,74,'#ffcb5dbb');
    q('M0 5L-6 -6 0 -16 6 -6Z',ouro,borda,1.4);
    o(0,-6,3.2,4.3,escuro?'#fffde0':clara,sombra,1);
    c.restore();c.restore();
    // Espuma da proa. As gotas seguem a tangente da curva.
    if(v.ativo&&hypot(v.vx,v.vy)>36){
      plano(0);
      for(const d of [-1,1]){
        c.save();c.scale(1,d);
        q('M49 1Q34 23 -4 23Q14 25 24 22Q37 18 49 1','#e1ffffc9');
        for(let i=0;i<9;i++){
          const u=(t*1.8+i/9)%1;
          o(41-74*u,11+u*24+4*sin(i*14),3.5*(1-u),1.7,'#e6fffe');
        }
        c.restore();
      }
      c.restore();
    }
  }
  function desenhar(c,v,t,escuro,piloto,tempo){
    const {q,o}=pincel(c);
    for(const p of rastro){
      c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=p.d*.68;
      for(const lado of [-1,1]){
        const y=lado*(8+(1-p.d)*29);
        o(0,y,6+p.d*3,.5+p.d*2,'#e2fff9');
        o(-2,y*1.23,3,1,'#80fdf8');
      }
      c.restore();
    }
    c.save();c.translate(v.x,v.y);
    const largura=47+48*Math.abs(cos(v.angulo));
    if(v.ativo&&v.embalo){
      c.save();c.rotate(v.angulo);
      for(const lado of [-1,1])for(let i=0;i<7;i++){
        const u=(t*1.4+i/7)%1,x=-11-u*78,y=lado*(9+16*u+4*sin(6*u+t*3));
        c.globalAlpha=1-u;
        luz(c,x,y,10,'#65fdda');
        o(x,y,3+3*u,1,'#fff5bc');
      }
      c.restore();
    }
    oval(c,1,1,largura*.47,9,'#0a416c77');
    for(let i=0;i<3;i++){
      const f=(t*.83+i/3)%1;
      o(0,0,largura*(.43+.21*f),9+f*8,null,'rgba(195,255,251,'+(1-f)*.71+')',1.4);
    }
    nau(c,v,t,escuro,piloto,tempo);
    c.restore();
  }
  function sinal(c,p,t,garrafa){
    const {o}=pincel(c),y=p.y+sin(t*3+p.x)*2;
    o(p.x,p.y,15,5,null,'#fffed582',1.1);
    luz(c,p.x,y-9,40,garrafa?'#84fffadb':'#ffe787cc');
    Arte.por(c,'barcos',garrafa?7:6,p.x,y,garrafa?25:24);
  }
  // Uma carpa de papel com cinco fileiras de escamas. A rabiola fica
  // atrasada em relação às barbatanas quando o vento muda.
  function carpa(c,x,y,escala,lado,t,coral=false){
    const {q,o,g}=pincel(c);
    const a=2*Math.PI*(Math.floor(t*24)%20)/20;
    const ouro='#ffde84',linha='#48263b',escura=coral?'#9b2730':'#243465';
    const clara=coral?'#ff8653':'#42efde',base=coral?'#ea4930':'#2397bb';
    c.save();c.translate(x,y);c.scale(escala*lado,escala);c.rotate(.11*sin(a));
    for(const l of [-1,1]){
      const y=l*7+5*cos(a-.86),fim=13*l+sin(a-1.25)*9;
      q('M-15 0Q-34 '+y+' -45 '+y+' T-66 '+fim+' Q-55 '+(fim+5*l)+' -46 '+(y+4*l)+' T-15 3',l>0?'#f76551':ouro,linha,.84);
    }
    c.save();c.translate(-20,0);c.rotate(.29*sin(a-.5));
    q('M0 1Q-12 -4 -19 -16 Q-4 -14 3 -7L8 0 2 9 Q-8 16 -21 15 Q-9 4 0 1',g(-15,15,clara,escura,base,clara),linha,1.1);
    q('M-17 -14L-3 -6M-17 13L-3 6',null,ouro,1.3);c.restore();
    q('M-14 -8Q-10 -19 4 -18L11 -11Z',base,linha,1.2);
    const corpo=new Path2D('M-24 0 C-8 -18 15 -19 23 -9 Q28 0 23 9 C12 17 -9 15 -24 0Z');
    q(corpo,g(-15,16,escura,base,clara,'#fff1cb'),linha,1.5);
    c.save();c.clip(corpo);
    for(let j=0;j<5;j++)for(let k=-2;k<=2;k++){
      const u=-18+5*j,v=k*8+(j%2)*4;
      q('M'+u+' '+(v-4)+'q-7 4 0 8q-3 -4 0 -8',j%2?ouro:'#fff7c3',null);
    }
    c.restore();
    q('M7 -12Q-3 1 9 13Q20 12 24 7Q28 -1 22 -9Q16 -13 7 -12',g(-12,13,base,clara,'#fff9d4'),ouro,1.3);
    o(15,-3,6,6,'#fffbea',linha,1.25);
    o(16,-3,4.2,4.3,'#212042');o(17,-5,1.6,1.7,'white');
    o(24,1,2.6,7,escura,ouro,1.4);
    c.save();c.translate(6,5);c.rotate(.25*sin(a));
    q('M0 0Q-9 2 -15 15Q-4 15 1 5Z',base,ouro,1.35);c.restore();
    c.restore();
  }
  function pipaNoMar(c,v,t){
    const d=cos(v.angulo)<0?-1:1;
    const x=v.x-d*(56+7*cos(t*3)),y=v.y-86+sin(t*3.6)*7;
    const {q}=pincel(c);
    q('M'+v.x+' '+(v.y-42)+'Q'+(x+18*d)+' '+(y+46)+' '+x+' '+y,null,'#fff4cfc9',1.25);
    carpa(c,x,y,.56,d,t,true);
  }
  // O traçado é só uma indicação. Nenhum passo da busca mexe no leme.
  // A* usa a mesma grade de 16 px da física. Cada fatia expande até 240 casas.
  function cartografo(mar){
    const {floor,abs,sign}=Math;
    const largura=Ilhas.fim,altura=250,n=largura*altura;
    const id=(u,v)=>(v+63)*largura+u;
    // Nos extremos sobram quatro pixels navegáveis da célula. Use o meio
    // desse trecho tanto na busca de rotas como na consulta dos trapiches.
    const cx=u=>u===0?14:u===largura-1?largura*16-14:16*u+8;
    const cy=v=>v===-63?-996:v===186?2978:16*v+8;
    const centro=k=>({x:cx(k%largura),y:cy(floor(k/largura)-63)});
    const bloco=a=>id(floor(a.x/16),floor(a.y/16));
    let agua,custo,pai,fechado;
    function livre(u,v){
      if(u<0||u>=largura||v< -63||v>=altura-63)return false;
      const k=id(u,v);
      if(!agua[k])agua[k]=mar(cx(u),cy(v))?1:-1;
      return agua[k]===1;
    }
    // Percorre cada célula cruzada pelo segmento, incluindo os dois lados
    // de uma quina. Uma ponte construída pelo jogador também fecha o canal.
    function visada(a,b){
      let u=floor(a.x/16),v=floor(a.y/16);
      const fimX=floor(b.x/16),fimY=floor(b.y/16);
      const dx=b.x-a.x,dy=b.y-a.y,sx=sign(dx),sy=sign(dy);
      const tx=dx?abs(16/dx):Infinity,ty=dy?abs(16/dy):Infinity;
      let x=dx?(16*(u+(sx>0?1:0))-a.x)/dx:Infinity;
      let y=dy?(16*(v+(sy>0?1:0))-a.y)/dy:Infinity;
      while(u!==fimX||v!==fimY){
        if(u===fimX||y<x&&v!==fimY){v+=sy;y+=ty}
        else if(v===fimY||x<y){u+=sx;x+=tx}
        else{
          if(!livre(u+sx,v)||!livre(u,v+sy))return false;
          u+=sx;v+=sy;x+=tx;y+=ty;
        }
        if(!livre(u,v))return false;
      }
      return true;
    }
    // A carta e a bússola aceitam os mesmos pontos de atracação.
    // Uma ponte pode dividir a água da frente e a de trás do trapiche.
    function faces(a){
      const lados=[];
      for(const [dx,dy] of [[0,16],[16,0],[0,-16],[-16,0]]){
        const x=cx(floor((a.x+dx)/16)),y=cy(floor((a.y+dy)/16));
        if(mar(x,y))lados.push({x,y});
      }
      return lados;
    }
    // Só ao consultar os trapiches a bordo. Compartilhe uma varredura entre
    // todos os destinos até editar o terreno ou embarcar em outro canal.
    let canal,filaCanal,proxima,limite;
    function visitar(u,v){
      if(u<0||u>=largura||v< -63||v>=altura-63)return;
      const k=id(u,v);
      if(canal[k])return;
      if(!mar(cx(u),cy(v))){canal[k]=-1;return}
      canal[k]=1;filaCanal[limite++]=k;
    }
    function acessos(p){
      if(!canal||canal[bloco(p)]!==1){
        canal=new Int8Array(n);
        filaCanal??=new Int32Array(n);
        proxima=limite=0;
        visitar(floor(p.x/16),floor(p.y/16));
      }
      return (a,ate=Infinity)=>{
        const metas=faces(a).map(bloco);
        if(!metas.length)return false;
        // Retome a fila na próxima consulta, sem percorrer o oceano inteiro
        // para mostrar um único trapiche ao lado do veleiro.
        if(metas.some(k=>canal[k]===1))return true;
        while(proxima<limite){
          // null = consulta ainda aberta. Prossiga na mesma fila no próximo quadro.
          if((proxima&63)===0&&performance.now()>=ate)return null;
          const k=filaCanal[proxima++],u=k%largura,v=floor(k/largura)-63;
          visitar(u+1,v);visitar(u-1,v);visitar(u,v+1);visitar(u,v-1);
          if(metas.includes(k))return true;
        }
        return false;
      };
    }
    function* calcular(origem,destino){
      const inicio=bloco(origem);
      if(!agua){
        agua=new Int8Array(n);fechado=new Uint8Array(n);
        custo=new Int32Array(n);pai=new Int32Array(n);
      }
      agua.fill(0);
      // Em terra firme a rota termina na face da praia voltada ao veleiro.
      // Um trapiche pode se estender bem além da praia original.
      const opcoes=destino.costa?faces(destino):null;
      if(opcoes){
        if(canal?.[inicio]===1&&proxima===limite&&!opcoes.some(a=>canal[bloco(a)]===1))return [];
        opcoes.sort((a,b)=>hypot(a.x-origem.x,a.y-origem.y)-hypot(b.x-origem.x,b.y-origem.y));
        for(const a of opcoes)if(visada(origem,a))return [a];
        if(!opcoes.length)return [];
      }
      let fim=opcoes?opcoes[0]:destino;
      if(!mar(fim.x,fim.y)){
        const rumo=atan2(origem.y-fim.y,origem.x-fim.x);
        const ilha=Ilhas.vizinha(floor(fim.x/16),floor(fim.y/16));
        // A Rajada encosta na Praia do Biscoito. Se a faixa de terra
        // continuar em outra ilha, procure uma praia lateral no destino.
        for(let i=0;i<32&&fim===destino;i++){
          const a=rumo+(i%2?1:-1)*((i+1)>>1)*PI/16;
          for(let r=8;r<820;r+=8){
            const x=fim.x+cos(a)*r,y=fim.y+sin(a)*r;
            if(mar(x,y)){fim={x,y};break}
            if(Ilhas.vizinha(floor(x/16),floor(y/16))!==ilha)break;
          }
        }
        if(fim===destino)return [];
      }
      if(!opcoes&&visada(origem,fim))return [fim];
      const meta=bloco(fim),gx=meta%largura,gy=floor(meta/largura)-63;
      if(meta<0||meta>=n||inicio<0||inicio>=n)return [];
      const alvos=opcoes?new Map(opcoes.map(a=>[bloco(a),a])):null;
      fechado.fill(0);custo.fill(0);
      const fila=[];
      function inserir(k,peso){
        let i=fila.length;
        while(i>0){
          const j=(i-1)>>1;
          if(fila[j].peso<=peso)break;
          fila[i]=fila[j];i=j;
        }
        fila[i]={k,peso};
      }
      function retirar(){
        const k=fila[0].k,ultimo=fila.pop();
        if(!fila.length)return k;
        let i=0;
        while(2*i+1<fila.length){
          let j=2*i+1;
          if(j+1<fila.length&&fila[j+1].peso<fila[j].peso)j++;
          if(fila[j].peso>=ultimo.peso)break;
          fila[i]=fila[j];i=j;
        }
        fila[i]=ultimo;return k;
      }
      inserir(inicio,0);
      let passos=0;
      while(fila.length){
        if(++passos%240===0)yield;
        const k=retirar();
        if(fechado[k])continue;
        if(k===meta||alvos?.has(k)){
          const pontos=[alvos?.get(k)||fim];
          for(let l=pai[k];l!==inicio;l=pai[l])pontos.push(centro(l));
          pontos.reverse();
          // Pula os vértices intermediários apenas se o trecho for todo água.
          const rota=[];let a=origem;
          for(let i=0;i<pontos.length;i++){
            while(i+1<pontos.length&&visada(a,pontos[i+1]))i++;
            a=pontos[i];rota.push(a);
          }
          return rota;
        }
        fechado[k]=1;
        const u=k%largura,v=floor(k/largura)-63;
        for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
          const x=u+du,y=v+dv,l=id(x,y);
          if(fechado[l]||!livre(x,y))continue;
          if(du&&dv&&(!livre(x,v)||!livre(u,y)))continue;
          const beira=!livre(x-1,y)||!livre(x+1,y)||!livre(x,y-1)||!livre(x,y+1);
          const g=custo[k]+(du&&dv?14:10)+(beira?8:0);
          if(custo[l]&&custo[l]<=g)continue;
          const a=abs(gx-x),b=abs(gy-y);
          custo[l]=g;pai[l]=k;
          inserir(l,g+10*max(a,b)+4*min(a,b));
        }
      }
      return [];
    }
    let busca,alvo,rota=[],ultima,origem,chegou=false;
    // Uma enseada pode oferecer várias praias. Se o barco chegar a outra
    // face do destino, não mande voltar ao ponto de atracação original.
    function atracou(p,a){
      if(hypot(p.x-a.x,p.y-a.y)>28)return false;
      // Uma quina fechada por duas pranchas impede o salto na diagonal.
      const u=floor(p.x/16),v=floor(p.y/16);
      return faces(a).some(b=>abs(floor(b.x/16)-u)+abs(floor(b.y/16)-v)<=1);
    }
    function praia(p,a){
      if(a.costa)return atracou(p,a);
      if(hypot(p.x-a.x,p.y-a.y)>610||mar(a.x,a.y))return false;
      const ang=atan2(a.y-p.y,a.x-p.x);
      const x=p.x+48*cos(ang),y=p.y+48*sin(ang);
      if(mar(x,y))return false;
      const costa=Ilhas.vizinha(floor(x/16),floor(y/16));
      return costa===Ilhas.vizinha(floor(a.x/16),floor(a.y/16));
    }
    function atualizar(p,a){
      if(!a){alvo=busca=null;rota.length=0;chegou=false;return}
      chegou=praia(p,a);
      if(chegou){alvo=busca=null;rota.length=0;return}
      if(a!==alvo){
        alvo=a;origem={x:p.x,y:p.y};ultima=origem;rota=[];busca=calcular(origem,a);
      }
      if(busca){
        const r=busca.next();
        if(!r.done)return;
        busca=null;rota=r.value;
      }
      // Reavalie também ao chegar a uma curva antes de andar outros 10 px.
      const curva=rota.length>1&&hypot(p.x-rota[0].x,p.y-rota[0].y)<12;
      if(!curva&&hypot(p.x-ultima.x,p.y-ultima.y)<10)return;
      ultima={x:p.x,y:p.y};
      while(rota.length>1&&visada(p,rota[1]))rota.shift();
      if(rota.length&&visada(p,rota[0]))return;
      // Para um alvo na água o canal só pode reabrir com uma edição
      // do terreno ou com o motor de uma ponte. Ambos invalidam a carta.
      if(!rota.length&&(a.costa||mar(a.x,a.y)||hypot(p.x-origem.x,p.y-origem.y)<96))return;
      alvo=null;rota=[];
    }
    const bloqueado=a=>!!a&&alvo===a&&!chegou&&!busca&&!rota.length&&(!!a.costa||mar(a.x,a.y));
    return {atualizar,atracou,acessos,bloqueado,invalidar(){canal=null;atualizar(null,null)},pontos:()=>rota,buscando:()=>!!busca,desembarque:()=>chegou};
  }

  function trilha(c,p,pontos,t,escala=1){
    if(!pontos.length)return;
    c.save();
    c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.moveTo(p.x,p.y);
    for(const a of pontos)c.lineTo(a.x,a.y);
    c.setLineDash([3/escala,11/escala]);c.lineDashOffset=-((t*28)%14)/escala;
    c.lineWidth=5/escala;c.strokeStyle='#06345f9c';c.stroke();
    c.lineWidth=2.8/escala;c.strokeStyle='#fff3b6';c.stroke();
    c.setLineDash([]);
    const {o}=pincel(c);
    for(const a of pontos)o(a.x,a.y,4/escala,4/escala,'#ffbb45','#503048',1/escala);
    c.restore();
  }
  return {tecidos,nau,cartografo,trilha,carpa,pipaNoMar,portos,boias,garrafas,seta,inicial,vento,setas,direcao,margem,favoravel,mover,espuma,desenhar,sinal};
})();

// A posição do chapéu usa o relógio salvo. Pausar ou reabrir mantém o rumo da perseguição.
function criarRajada({s,v,c,dist,painel,fechar,marcar,descobrir,ganha,salvar,legenda,som,tipo,noite}){
  const {sin,cos,PI,floor,hypot,min}=Math;
  const {luz,oval,sorte,pincel}=Paisagem;
  const ilha=Ilhas.moinho,ventilador={x:ilha.x+93,y:ilha.y+28};
  const chapeu={nome:'Chapéu ao vento',movel:true};
  let captura=0;
  function posicao(){
    chapeu.x=991+104*sin(s.tempo*.29);
    chapeu.y=-158+48*sin(s.tempo*.51);
    return chapeu;
  }
  const alvo=()=>s.feito.chapeu?ilha:posicao();
  const seguindo=()=>v.marca?.movel&&!s.feito.chapeu&&!v.busca&&!v.corrida;
  function diario(){
    if(s.feito.segredo6)return painel('Pena da Rajada',
      'A pena reduz pela metade o gasto da vela quando o vento sopra a favor. Procure o brilho verde no rastro do barco.<p>'+(
        s.feito.segredo7?'O ventilador da sala voltou a funcionar!':'Kaua deixou uma caixa de peças a leste do moinho.')+'</p>',
      [['Marcar ilha',()=>marcar(ilha)]]);
    painel('Orelhas ao vento',s.feito.chapeu?
      'O chapéu de palha está a salvo. Desembarque na Ilha da Rajada, ao norte do porto, e leve o chapéu à porta do moinho.':
      'Ollyan testou uma hélice na Ilha da Rajada. Foi só ligar e lá se foi o chapéu reserva de Da Roça!<p>Pilote o veleiro até o círculo de espuma ao norte do primeiro cais. Segure Freio ou J perto da sombra do chapéu por um segundo. Depois leve-o ao moinho.</p>',
      [[s.feito.chapeu?'Marcar moinho':'Seguir chapéu',()=>marcar(alvo())]]);
  }
  function atualizar(dt,teclas){
    if(!v.ativo||v.corrida||s.feito.chapeu){captura=0;return}
    const perto=dist(posicao())<68;
    if(!perto||!teclas.attack||hypot(v.vx,v.vy)>48){captura=0;return}
    captura+=dt;
    if(captura<1)return;
    captura=0;s.feito.chapeu=true;
    if(v.marca?.movel)v.marca=null;
    som(570,.44,'triangle',1380);
    painel('Chapéu a bordo!','Uma pena azul presa na fita aponta para o norte. Leve o chapéu ao moinho na Ilha da Rajada.',
      [['Seguir para o moinho',()=>marcar(ilha)],['Guardar para depois',fechar]]);
    salvar();
  }
  function objetivo(){
    if(v.corrida||v.busca)return;
    if(v.ativo&&!s.feito.chapeu&&dist(posicao())<110)
      return captura?'Recolhendo · '+floor(captura*100)+'%':dist(chapeu)<68?'Segure Freio ou J':'Entre no círculo';
    if(!v.ativo&&dist(ilha)<223)return s.feito.segredo6?ilha.nome:s.feito.chapeu?'Devolva o chapéu':'Visite o moinho';
  }
  function moinho(){
    if(!s.feito.chapeu||s.feito.segredo6)return diario();
    if(v.marca?.nome===ilha.nome)v.marca=null;
    descobrir(6);ganha({cristal:3});salvar();
    painel('Orelhas ao vento!','“Se ventar forte, tu decola!”, disse Da Roça. Dessa vez, Ollyan conseguiu ficar no chão. Só o chapéu precisou de resgate.<p><em>Pena da Rajada</em> · A favor do vento, a vela gasta metade da energia. A esteira verde indica quando a pena está ajudando.</p>',
      [['Guardar a pena',fechar]]);
  }
  function oficina(){
    if(s.feito.segredo7)return painel('Quarenta e sete peças','O ventilador da sala está girando de novo. Kaua jura que o parafuso que sobrou é de outra coisa.',[['Sair',fechar]]);
    const contar=(a,b)=>painel('A caixa de Kaua','“KAUA! CADÊ O VENTILADOR DA SALA?!”<p>Você contou '+a+' parafusos e '+b+' outras peças na caixa. Quantas peças Kaua precisa montar?</p>',
      [37,47,67].map(n=>[n+' peças',()=>{
        if(n!==47)return painel('A conta não fechou','Kaua revirou os bolsos. Todas as peças já estão na caixa.',[['Contar de novo',oficina]]);
        descobrir(7);som(180,.64,'sawtooth',570,.018);
        painel('Quarenta e sete pedaços!','O ventilador voltou a funcionar. Kaua já está de olho no moinho inteiro.',[['Fechar a caixa',fechar]]);
      }]));
    contar(29,18);
  }
  function contexto(){
    if(v.ativo)return;
    if(dist(ventilador)<42)return ['Ventilador de Kaua',oficina];
    if(dist(ilha)<62)return [s.feito.chapeu&&!s.feito.segredo6?'Entregar chapéu':'Moinho da Rajada',moinho];
  }
  function girarHelice(x,y,t){
    // O eixo fica à direita do suporte. A grade de bronze permanece imóvel.
    c.save();c.translate(x+3.2,y-24.9);c.scale(.91,1);
    const {q,o,g}=pincel(c);
    o(0,0,11.4,11.4,'#4f4436','#d79548',.65);
    const pa=g(-11,0,'#b9fff2','#52c9be','#14746f');
    c.save();c.rotate(t*13);
    for(let j=0;j<4;j++){
      q('M0 0C-1 -5 -6 -9 -1 -10.7Q6 -11 3 -5L1 0Z',pa,'#b3e6cc',.35);
      c.rotate(PI/2);
    }
    c.restore();
    for(let j=0;j<8;j++){
      q('M0 -11L0 -2',null,'#996234',.57);c.rotate(PI/4);
    }
    o(0,0,2.7,2.7,'#ecb860','#79461c',.63);
    o(0,0,1.2,1.2,'#64ccbe');
    c.restore();
  }
  function desenhar(lista,dentro,t,p){
    if(!dentro(ilha,330))return;
    const {x,y}=ilha;
    for(let j=1;j<=64;j++){
      const u=x+(sorte(17*j)-.5)*392,z=y+(sorte(29*j)-.5)*303;
      if(tipo(floor(u/16),floor(z/16))!=='terra'||hypot(u-x,z-y)<71||hypot(u-ventilador.x,z-ventilador.y)<38)continue;
      lista.push([z,()=>{
        c.save();c.translate(u,z);c.rotate(.14*sin(t*3+j));
        Arte.por(c,'mata',[4,5,11,12,13,14][j%6],0,0,15+13*sorte(j));c.restore();
      }]);
    }
    lista.push([y,()=>{
      c.save();
      if(p.y<y&&p.y>y-157&&Math.abs(p.x-x)<72)c.globalAlpha=.36;
      oval(c,x,y,57,12,'#23395259');
      Arte.por(c,'pets',32,x,y+4,115);
      c.save();c.translate(x,y-83);c.rotate(t*1.28+.31*sin(t*1.7));
      const [,,w,h]=Arte.folhas.pets.caixas[33];
      Arte.por(c,'pets',33,0,55*h/w,110);c.restore();
      if(noite())luz(c,x,y-37,54,'#ffbd57aa');
      c.restore();
    }]);
    lista.push([ventilador.y,()=>{
      const {x,y}=ventilador;
      oval(c,x,y,18,4,'#1b283b54');
      Arte.altura(c,'pets',34,x,y,40);
      if(s.feito.segredo7){
        girarHelice(x,y,t);
        for(let j=0;j<3;j++){
          const f=(t*1.4+j/3)%1;
          Paisagem.linha(c,x-12-32*f,y-23+j*4,-12,2*sin(f*6),'#edfffacc',1.4);
        }
      }else if(dist(ventilador)<121)legenda(x,y-44,'?','#fff184');
    }]);
    for(const lado of [-1,1])Natureza.lampiao(c,x+lado*48,y+36,t);
    if(dist(ilha)>118)legenda(x,y-148,ilha.nome);
    for(let j=0;j<26;j++){
      const f=(t*.23+sorte(j))%1;
      const u=x+446*f-223,z=y+268*(sorte(j+3)-.5)+sin(f*9+j)*11;
      c.save();c.translate(u,z);c.rotate(3*f+j);c.globalAlpha=.85*sin(f*PI);
      oval(c,0,0,4,1.6,j%3?'#fff2bf':'#6fbd50');c.restore();
    }
  }
  function sobreMar(t){
    if(s.feito.chapeu||v.corrida||dist(posicao())>540)return;
    const {x,y}=chapeu;
    const {o}=pincel(c);
    c.save();c.translate(x,y);
    c.setLineDash([13,5,4,5]);c.lineDashOffset=-t*18;
    o(0,0,68,68,'#7cebd528','#f1ffeda8',1.5);
    c.setLineDash([]);
    o(0,0,17,5,'#103e5966');
    if(captura>0){
      c.beginPath();c.arc(0,0,65,-PI/2,-PI/2+2*PI*min(captura,1));
      c.strokeStyle='#fff391';c.lineWidth=4;c.stroke();
    }
    const altura=39+sin(t*3)*8-21*captura;
    luz(c,0,-altura,45,'#ffd564b8');
    Arte.por(c,'pets',28+floor(t*5)%4,0,-altura+13,41);
    c.restore();
  }
  return {atualizar,diario,contexto,objetivo,desenhar,sobreMar,alvo,seguindo};
}
