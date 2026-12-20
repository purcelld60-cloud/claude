// Recortes em pixels das pranchas pintadas. Coordenadas relativas ao pé de cada figura.
const Arte=(()=>{
  const folhas={};
  function registrar(nome,url,caixas){
    const img=new Image();
    folhas[nome]={img,caixas};
    img.src=url;
  }
  registrar('barcos','barcos.webp',[
    [14,22,402,347],[449,21,333,383],[908,7,268,404],
    [53,431,308,383],[473,429,241,398],[842,475,404,314],
    [85,850,303,384],[457,882,307,340],[864,895,363,306],
  ]);
  // Oito faixas a partir do sul, passando pelo sudeste. Vinte poses inteiras por passada.
  const caminhada=Array.from({length:160},(_,i)=>[144*(i%20),671+144*Math.floor(i/20),144,144]);
  registrar('paladino','paladino.webp',[
    // Lançamento e repouso em cinco ângulos. Os três rumos à esquerda usam o espelho.
    [15,0,297,317],[327,1,271,316],[619,0,313,317],[969,5,303,312],[1304,8,282,309],
    [33,318,258,352],[339,318,245,352],[659,319,221,351],[985,319,260,351],[1331,318,247,352],
    ...caminhada,
    // Nado. O recorte é comum aos três trajes e acompanha o sentido das braçadas.
    ...Array.from({length:15},(_,i)=>[324*(i%5),1823+Math.floor(i/5)*324,324,i<10?324:323]),
  ]);
  registrar('ladino','ladino.webp',[
    [48,12,219,295],[345,16,237,291],[663,28,232,273],[967,22,249,288],
    [77,321,145,298],[333,325,252,280],[657,328,211,276],[957,328,267,275],
    [86,639,158,287],[339,639,216,272],[671,641,190,268],[983,635,224,291],
    [23,956,274,285],[336,944,261,300],[638,963,323,274],[995,939,239,305],
  ]);
  registrar('mago','mago.webp',[
    [54,5,226,301],[354,6,230,299],[673,16,227,286],[979,6,225,296],
    [50,315,199,303],[335,318,260,293],[666,323,231,286],[973,316,247,284],
    [66,632,195,295],[351,630,230,298],[672,639,203,286],[982,630,218,295],
    [30,947,258,298],[339,947,257,298],[631,962,306,270],[962,946,267,298],
  ]);
  registrar('chefes','chefes.webp',[
    [39,8,218,287],[327,33,288,256],[641,11,258,285],[931,31,320,263],
    [10,316,263,277],[338,337,255,253],[619,318,261,271],[894,332,359,260],
    [15,625,256,292],[290,650,277,266],[580,607,288,310],[874,640,376,277],
    [1,934,248,310],[274,957,267,285],[540,933,278,312],[850,951,398,293],
  ]);
  registrar('vila','vila.webp',[
    [52,8,241,296],[387,7,241,299],[721,7,265,299],
    [69,304,213,307],[382,306,255,306],[710,307,288,305],
    [40,614,233,295],[349,618,278,292],[706,616,279,293],
    [63,912,195,299],[347,913,278,297],[707,912,267,299],
    [41,1216,241,316],[338,1216,281,315],[697,1218,276,314],
  ]);
  registrar('pets','pets.webp',[
    [30,54,213,218],[272,71,278,166],[599,92,211,178],[837,76,265,191],
    [23,324,218,226],[273,343,297,174],[593,337,219,203],[839,332,261,218],
    [14,573,231,279],[256,662,320,152],[568,662,283,176],[859,616,250,215],
    [16,876,232,204],[256,888,295,165],[586,914,230,154],[825,888,272,180],
    [28,1125,194,224],[269,1130,269,177],[593,1150,208,189],[846,1131,242,205],
    // Gato da oficina, chapéu e peças do moinho. A segunda prancha começa em y=1402.
    [30,1456,255,245],[335,1504,282,197],[653,1422,277,286],[960,1405,290,267],
    [14,1729,282,289],[319,1800,306,210],[626,1796,315,211],[949,1779,296,227],
    [9,2061,299,211],[323,2052,295,228],[632,2050,302,242],[959,2052,283,242],
    [8,2312,289,344],[315,2335,300,299],[650,2337,257,311],[966,2324,280,322],
    // Saruê (36–43), mangue, toca, bromélia, lampião, ninfeias, altar, bússola e vaga-lume.
    [3,2689,304,208],[316,2686,301,183],[632,2702,305,200],[953,2706,290,196],
    [18,2969,255,286],[337,3035,289,206],[650,2979,233,267],[951,2966,259,298],
    [0,3276,316,299],[317,3316,313,240],[633,3291,307,282],[961,3287,275,290],
    [2,3599,309,284],[317,3589,300,310],[634,3599,305,287],[942,3618,305,242],
  ]);
  registrar('porto','porto.webp',[
    [27,1,270,303],[330,6,282,299],[632,5,301,281],[952,16,296,275],
    [5,312,306,307],[353,312,238,310],[634,313,296,307],[944,337,307,269],
    [53,629,220,301],[346,633,233,302],[633,629,301,300],[951,633,291,285],
    [35,944,236,306],[318,999,302,208],[692,939,177,311],[948,999,296,212],
  ]);
  registrar('destinos','destinos.webp',[
    [11,45,377,216],[396,17,376,257],[786,11,369,258],[1189,16,326,269],
    [26,321,384,198],[488,305,208,208],[855,275,223,248],[1178,299,325,222],
    [15,528,373,225],[461,529,249,230],[818,528,253,227],[1150,536,369,222],
    [20,776,370,216],[417,783,270,210],[734,789,359,212],[1163,767,333,243],
  ]);
  registrar('mata','mata.webp',[
    [2,1,288,298],[292,6,301,297],[596,1,300,302],[900,4,298,292],
    [2,314,295,308],[301,327,286,294],[577,378,321,237],[901,331,294,281],
    [3,642,291,281],[294,653,301,260],[589,682,309,232],[903,634,289,279],
    [25,1010,244,267],[294,957,268,320],[578,937,303,347],[891,935,294,350],
  ]);
  registrar('itens','itens.webp',[
    [25,17,278,283],[362,22,246,279],[642,55,279,222],[959,35,277,238],
    [51,319,215,298],[340,348,260,252],[656,323,255,285],[964,321,254,289],
    [11,647,296,250],[332,641,269,279],[637,630,291,285],[949,631,298,288],
    [14,941,271,294],[341,942,253,297],[633,940,290,291],[952,958,286,256],
  ]);
  registrar('oceano','oceano.webp',[
    [72,34,287,189],[441,38,293,185],[825,37,293,186],[1203,37,294,186],
    [17,291,364,156],[410,282,348,144],[792,278,345,146],[1161,286,355,142],
    [53,474,304,234],[440,470,297,240],[828,486,294,207],[1204,505,289,168],
    [32,708,326,292],[414,739,322,254],[792,751,325,236],[1162,740,327,237],
    // Recifes e confeiteiro, na metade inferior da prancha do oceano.
    [3,1026,308,307],[315,1057,309,261],[632,1080,308,251],[955,1030,297,303],
    [4,1339,309,308],[314,1360,311,250],[628,1394,312,247],[942,1338,310,297],
    [5,1682,284,192],[320,1661,284,237],[628,1651,310,266],[955,1673,281,225],
    [6,1958,300,316],[317,1958,298,316],[632,1960,300,314],[947,1957,301,317],
  ]);
  registrar('gramado','gramado.webp',[
    [13,12,1508,997],
  ]);
  // Faixas com 16 sprites completos por ciclo. O ponto de apoio fica no eixo dos pés.
  function faixas(nome,y,lado,n){
    for(let i=0;i<16*n;i++)folhas[nome].caixas.push([i%16*lado,y+Math.floor(i/16)*lado,lado,lado]);
  }
  faixas('ladino',1254,144,3);
  faixas('mago',1254,144,3);
  faixas('vila',1536,96,26);
  // Corrida do paladino. As áreas livres ao lado dos retratos e do nado
  // comportam 12 colunas sem ampliar a textura na memória do celular.
  const corrida=folhas.paladino.caixas.length;
  for(let i=0;i<160;i++){
    const y=i<72?15:1834;
    folhas.paladino.caixas.push([1626+(i%12)*104,y+Math.floor((i<72?i:i-72)/12)*104,104,104]);
  }
  const elenco={morador:0,chefe:5,pet:9,mar:15,recife:19,confeiteiro:22,fruto:23,rato:24,pirilampo:25};
  function animar(c,grupo,i,fase,x,y,tamanho,lado=1){
    const coluna=Math.floor(fase*16)&15;
    const indice=15+16*(elenco[grupo]+i)+coluna;
    por(c,'vila',indice,x,y,tamanho,lado);
  }
  function por(c,nome,i,x,y,w,lado=1,h=null){
    const {img,caixas}=folhas[nome];
    if(!img.naturalWidth)return;
    const [u,v,a,b]=caixas[i];
    h=h||w*b/a;
    w=w||h*a/b;
    c.save();c.translate(x,y);c.scale(lado,1);
    c.drawImage(img,u,v,a,b,-w/2,-h,w,h);c.restore();
  }
  function altura(c,nome,i,x,y,h,lado=1){por(c,nome,i,x,y,null,lado,h)}
  // Cada ação monta sua própria tira de sprites. Só pintamos os quadros necessários.
  // As tiras mais antigas são recicladas para limitar o uso de memória no celular.
  const ciclos=new Map();
  function ciclo(c,chave,tempo,x,y,largura,lado,desenhar,n=16){
    const f=(Math.floor(tempo*n)%n+n)%n;
    const tamanho=128;
    let tira=ciclos.get(chave);
    if(!tira){
      if(ciclos.size>=24)ciclos.delete(ciclos.keys().next().value);
      const imagem=document.createElement('canvas');
      imagem.width=tamanho*n;imagem.height=tamanho;
      tira={imagem,prontos:new Set()};
    }else ciclos.delete(chave);
    ciclos.set(chave,tira);
    if(!tira.prontos.has(f)){
      const a=tira.imagem.getContext('2d');
      a.save();a.translate(f*tamanho,0);a.beginPath();a.rect(0,0,tamanho,tamanho);a.clip();
      a.translate(64,108);
      desenhar(a,f/n);
      a.restore();
      tira.prontos.add(f);
    }
    c.save();c.translate(x,y);c.scale(lado,1);
    c.drawImage(tira.imagem,f*tamanho,0,tamanho,tamanho,-largura/2,-largura*108/128,largura,largura);
    c.restore();
  }
  // Uma inspiração, um pequeno balanço e a expiração. A base continua apoiada.
  function repouso(c,nome,indice,x,y,h,lado,t){
    const {img,caixas}=folhas[nome];
    if(!img.naturalWidth)return;
    const [,,w,alt]=caixas[indice],base=Math.min(92,113*alt/w);
    ciclo(c,'parado/'+nome+indice,t*.53,x,y,h*128/base,lado,(a,f)=>{
      const ang=f*2*Math.PI;
      a.rotate(.024*Math.cos(ang));
      altura(a,nome,indice,0,0,base*(1+.027*Math.sin(ang)));
    });
  }
  return {por,altura,folhas,animar,elenco,corrida,ciclo,repouso};
})();
