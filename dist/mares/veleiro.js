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
  function mover(v,dt,dx,dy,teclas,seg,mar,bonus,pena=false,sarue=false,pipa=false){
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
    const velocidade=forca&&!freio?(158+bonus+brisa+(rajada?135:0))*min(1,forca):0;
    v.folego=max(0,min(100,v.folego+dt*(v.embalo?-9:rajada?-18:sarue?20:10)));
    if(!v.folego)v.exausto=true;
    if(v.folego>28)v.exausto=false;
    const k=min(1,(freio?16:forca?6.5:3.1)*dt);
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
  function desenhar(c,v,t,escuro){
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
    const k=direcao(v.angulo),j=[0,1,2,1,0,3,4,3][k],d=k>=3&&k<=5?-1:1;
    const largura=[83,72,52,70,52][j];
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
    c.translate(0,sin(t*3)*2);c.rotate(sin(t*2.3)*.035);
    if(escuro)luz(c,0,-26,78,'#ffce7cad');
    Arte.por(c,'barcos',j,0,5,largura,d);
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
  return {carpa,pipaNoMar,portos,boias,garrafas,seta,inicial,vento,setas,direcao,margem,favoravel,mover,espuma,desenhar,sinal};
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
