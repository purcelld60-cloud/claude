'use strict';
// Gerador 9. Faixas de rocha dobradas em coordenadas globais.
// O corte de um filão atravessa mais de uma coluna, inclusive nas divisas.
function veioDaSerra(x,z,b,y){
 const montanha=[7,8,15,16,19].includes(b)||y>7;
 const faixa=campo(x,z,19,963);
 if(abs(faixa-.5)>(montanha?.14:.058))return;
 const lente=campo(x+faixa*4,z,6,964);
 if(ruido(x,z,s.seed+978)<.36||lente<(montanha?.52:.69))return;
 if(montanha&&lente>.75&&y>6)return 'cobaltoBruto';
 // Nas encostas expor fragmentos em vez de um tapete de rochas sólidas.
 if(ruido(x,z,s.seed+979)<.4)return;
 if(b===15||b===19||lente>.83)return 'ferroBruto';
 return campo(x,z,13,965)>.42?'cobre':'carvao'
}
function veioProfundo(x,z,y,tema){
 // O mesmo paredão deve ter a mesma composição visto de qualquer lado.
 // Usar sempre o primeiro vizinho natural na ordem fixa, nunca o da câmera.
 for(const [dx,dz] of viz4){
  const g=terreno(x+dx,z+dz).grota;
  if(g&&!g.aberta&&!s.pocos[chave(g.x,g.z)]){y=g.y;tema=g.tema;break}
 }
 const teto=terreno(x,z).y;
 const h=max(-y,teto-y),fenda=campo(x,z,12,969);
 const sal=campo(x+fenda*5,z-fenda*3,5,970);
 if(h>=5.4&&sal>(tema===1||tema===7?.68:.8))return 'maresioBruto';
 if(h>=3.6&&abs(fenda-.44)<.075&&sal>.34)return 'cobaltoBruto';
 return mineralDaGaleria(x,z,y,tema)
}
const ligasDaSerra={
 lingote:{nome:'cobre',cor:0xe9854c,luz:0xffdc93,sombra:0x98443b,detalhe:0x4be1af,vida:100,pontos:[4,9,7,4]},
 ferro:{nome:'ferro',cor:0xbbd2df,luz:0xf8ffff,sombra:0x596985,detalhe:0xe9a442,vida:170,pontos:[7,15,11,6]},
 ouroFino:{nome:'ouro',cor:0xffbd29,luz:0xfff9a7,sombra:0xa6541e,detalhe:0xe84850,vida:76,pontos:[5,11,8,5]},
 cobalto:{nome:'cobalto',cor:0x5185ed,luz:0xb9eaff,sombra:0x273470,detalhe:0xffb344,vida:240,pontos:[8,18,14,8]},
 diamante:{nome:'diamante',cor:0x38dadd,luz:0xcaffff,sombra:0x176183,detalhe:0xeaffff,vida:370,pontos:[10,20,16,9]},
 maresio:{nome:'marésio',cor:0x36c295,luz:0xc8ffac,sombra:0x164662,detalhe:0xffd069,vida:320,pontos:[10,22,18,10]}
};
const fundicaoSerra={ouroBruto:'ouroFino',cobaltoBruto:'cobalto',maresioBruto:'maresio'};
const metalBruto={cobre:'lingote',ferroBruto:'ferro',...fundicaoSerra};
for(const [bruto,metal] of Object.entries(fundicaoSerra)){
 const m=ligasDaSerra[metal];
 registrar(metal,'Lingote de '+m.nome,m.cor);
 if(bruto==='ouroBruto')continue;
 registrar(bruto,'Minério de '+m.nome,m.cor);
 const azul=metal==='cobalto';
 definirEstrato(bruto,'picareta',azul?9:13,azul?3:4,'metal',bruto,azul?.56:.65)
}
nomes.lingote='Lingote de cobre';nomes.ferro='Lingote de ferro';nomes.cobre='Minério de cobre';
const formasDeArmadura=[
 ['elmo','Capacete',39,['###','#.#']],
 ['peitoral','Peitoral',36,['#.#','###','###']],
 ['calcas','Calças',40,['###','#.#','#.#']],
 ['botas','Botas',41,['#.#','#.#']]
];
function receitaDeMetal(k,linhas,material){
 receitaCampo(k,1,linhas.map(l=>[...l].map(v=>v==='#'?material:v==='|'?'graveto':'.').join(' ')));
 // Apenas a bancada física dos controles diretos. Preservar os índices antigos.
 const f=formulas.at(-1);f.metal=true;f.campo=false
}
for(const [material,m] of Object.entries(ligasDaSerra)){
 formasDeArmadura.forEach(([parte,nome,casa,linhas],i)=>{
  const k=parte+'_'+material;
  registrar(k,nome+' de '+m.nome,m.cor,{parte,casa,material,defesa:m.pontos[i],hp:round(m.vida*[.83,1.27,1.13,.94][i])});
  receitaDeMetal(k,linhas,material)
 });
 const numero={lingote:3,ferro:4,ouroFino:9,diamante:10}[material];
 const raro=material==='maresio';
 for(const [uso,nome,linhas,ritmo,potencia,ataque] of [
  ['picareta','Picareta',['###','.|.','.|.'],1,1,.52],
  ['machado','Machado',['##','#|','.|'],1.18,1.1,.9],
  ['pa','Pá',['#','|','|'],.91,.9,.42],
  ['espada','Espada',['#','#','|'],.79,.82,1],
  ['enxada','Enxada',['##','.|','.|'],.92,.72,.38]
 ]){
  const k=uso+(numero||'_'+material);
  if(numero)catalogo[k].material=material;
  else registrar(k,nome+' de '+m.nome,m.cor,{uso,material,nivel:raro?9:5,hp:raro?405:240,
   velocidade:raro?4.7:2.65,forca:potencia*(raro?10.6:6.4),intervalo:ritmo*(raro?.96:1.14),dano:round(ataque*(raro?36:27))});
  receitaDeMetal(k,linhas,material)
 }
}
function insumoReparo(k){
 const p=catalogo[k];
 return p?.parte||p?.material==='cobalto'||p?.material==='maresio'?p.material:'pedra'
}
function encaixe(k){
 return catalogo[k]?.casa??(36+equipamento.indexOf(k))
}
function protecaoVestida(i){
 if(!direto())return null;
 const o=s.slots?.[i],p=catalogo[o?.k];
 return o?.hp>0&&p?.casa===i?p:null
}
function defesaMetais(){
 if(!direto())return 0;
 let total=0;
 for(const [,,i] of formasDeArmadura)total+=protecaoVestida(i)?.defesa||0;
 return total
}
function absorverImpacto(n){
 const defesa=defesaMetais();
 if(!defesa)return n;
 let quebrou=false;
 for(const [,,i] of formasDeArmadura){
  if(!protecaoVestida(i))continue;
  if(!--s.slots[i].hp)quebrou=true
 }
 if(quebrou){aviso('Armadura gasta · repare com o mesmo material');somCurto('metal')}
 return max(1,round(n*(100-defesa)/100))
}

// As peças acompanham os seis pivôs do corpo em jogo e no provador.
function capaceteDeMetal(p){
 const m=ligasDaSerra[p.material],b=cubo;
 b(0,.259,0,.78,.238,.764,m.cor,9);
 b(0,.375,0,.643,.062,.65,m.luz,9);
 b(0,.146,.007,.803,.075,.796,m.sombra,9);
 b(0,.176,.411,.119,.119,.04,m.detalhe,9,0,0,.785);
 for(const d of [-1,1]){
  b(.355*d,-.02,-.03,.093,.36,.69,m.cor,9);
  b(.338*d,-.074,.339,.119,.251,.057,m.sombra,9);
  if(p.material==='maresio'||p.material==='diamante')b(.343*d,.38,0,.09,.245,.155,m.detalhe,9,.37,0,-.46*d)
 }
}
function couraca(p){
 const m=ligasDaSerra[p.material];
 cubo(0,.038,0,.58,.504,.385,m.sombra,9);
 for(let j=0;j<3;j++)cubo(0,.111-.115*j,.21,.564-.05*j,.101,.063,m.cor,9);
 for(const d of [-1,1])cubo(.129*d,.09,.247,.27,.049,.025,m.luz,9,0,0,d*.43);
 cubo(0,.035,.27,.095,.095,.03,m.detalhe,9,0,0,.785)
}
function grevas(calcas,botas,d){
 if(calcas){
  const m=ligasDaSerra[calcas.material];
  cubo(0,-.25,0,.279,.473,.321,m.cor,9);
  cubo(.125*d,-.238,0,.049,.4,.199,m.sombra,9);
  cubo(0,-.413,.167,.22,.12,.043,m.luz,9)
 }
 if(botas){
  const m=ligasDaSerra[botas.material];
  cubo(0,-.651,.032,.285,.308,.38,m.sombra,9);
  cubo(0,-.672,.129,.289,.161,.23,m.cor,9);
  cubo(0,-.53,.022,.291,.09,.386,m.cor,9);
  cubo(0,-.535,.215,.084,.055,.033,m.detalhe,9)
 }
}
function pecaNaMao(p){
 local(0,0,0,0,-.42,0,()=>{
  if(p.parte==='elmo')return capaceteDeMetal(p);
  if(p.parte==='peitoral')return couraca(p);
  for(const d of [-1,1])local(.16*d,p.parte==='calcas'?.24:.64,0,0,0,0,()=>grevas(p.parte==='calcas'&&p,p.parte==='botas'&&p,d))
 },.62)
}
const pigmento=k=>ligasDaSerra[metalBruto[k]||k]||{cor:0x2d293b,luz:0x535267,sombra:0x1e1824};
function metalNaMao(k){
 const m=pigmento(k);
 if(metalBruto[k]){
  cubo(0,0,0,.32,.244,.27,0x4e4652,4);
  for(const d of [-1,1])cubo(.11*d,.08,.062*d,.17,.215,.2,d>0?m.luz:m.cor,9,.19,0,-d*.26);
  cubo(0,-.04,.12,.18,.157,.113,m.cor,9)
 }else{
  cubo(0,0,0,.447,.137,.275,m.sombra,9);
  cubo(0,.062,0,.418,.097,.248,m.cor,9);
  cubo(0,.118,.083,.367,.019,.05,m.luz,9)
 }
}
function minerioExposto(a){return a.obj==='ferro'?'ferroBruto':a.material}
function afloramento(a){
 const m=pigmento(minerioExposto(a));
 for(const d of [-1,1]){
  cubo(.399,.38+d*.096,-.116+.088*d,.038,.129,.178,m.cor,9);
  cubo(-.175+.091*d,.36+.071*d,.421,.191,.109,.033,m.cor,9);
  cubo(-.127+.096*d,.71,-.088+.075*d,.156,.031,.105,d<0?m.cor:m.luz,9);
  cubo(-.397,.36-.12*d,.082*d,.035,.141,.128,m.cor,9);
  cubo(.08*d,.38+.094*d,-.422,.153,.13,.033,m.cor,9)
 }
 cubo(.228,.235,.481,.177,.121,.024,m.luz,9)
}
function cristaisNaParede(u,v,y,dx,dz,k){
 const m=pigmento(k);
 // A câmera elevada vê antes o corte horizontal do paredão da frente.
 if(dx+dz>0)for(const j of [-1,0,1]){
  cubo(u-dx*.31+j*dz*.17,y+.618,v-dz*.31+dx*j*.17,.146,.034,.121,j===0?m.luz:m.cor,9)
 }
 for(const [i,j,w,c] of [[-.28,.19,.17,m.cor],[-.13,.29,.19,m.sombra],[.05,.35,.2,m.cor],[.21,.46,.13,m.luz],[.27,.18,.1,m.cor]]){
  cubo(u-dx*.505+dz*i,y+j,v-dz*.505+dx*i,dx?.035:w,w*.78,dz?.035:w,c,9)
 }
}

// Matrizes próprias. Recortar um contorno de um pixel depois de pintar a luz
// de cima à esquerda. O cache de iconeItem guarda o resultado final.
// Pequenos achados da mata. Mesma escala e contorno das peças da bancada.
// Gravuras da cozinha. A cor do caldo muda com a receita.
const tigelaIlustrada=[
 '....h..h....','...h....h...','....h..h....','..aaaaaaaa..','.ahhccchcca.',
 'ahhlchhhccca','saaaaaaaaaas','.saaahhaaas.','.assaaaaasa.','..aassssaa..','...ssssss...'
];
const pratosIlustrados={
 canjica:[0xffe89f,0xfff5d0,0x512938,0xb86c37,tigelaIlustrada],
 caldo:[0xee5c1a,0xffb536,0x512938,0xb86c37,tigelaIlustrada],
 ensopado:[0x96371e,0xeab353,0x512938,0xb86c37,tigelaIlustrada],
 chocolate:[0x964427,0xe18342,0x4a2429,0x642d23,[
  '....hhhhhhhs','...hcchaaccs','..hccchaaccs','.haaaassssss',
  '.hhhhhhhaaas','hccchccchaas','cccscccscccs','ssassassasss','..ssssssss..']],
 pao:[0xe68a32,0xffdc80,0x763333,0xb74b24,[
  '......hhhh..','....hhcchhh.','..hhcchcchhc','.hchhccchhcc','hccchhcchcca',
  'hcchchccccaa','hcccccaaass.','acccaasss...','.sssss......']],
 torta:[0xffb553,0xffecaa,0x6e312a,0xb3581f,[
  '..cccccccc..','.chhcchhcac.','ccahhhcahccc','cchcaahhcaac','cacchhccchac',
  'chhhcahhhhac','acccccccccca','saaaaaaaaaas','.ssaaaaaass.','...ssssss...']],
 leite:[0xe1eef0,0xfffbde,0x46658b,0x3a92bf,[
  '....ssss....','....haas....','....hhcs....','...hhcccs...','..hlhccccs..',
  '..hhcccccs..','..aaahaaas..','..aahhhaas..','..aaahaaas..','..hhcccccs..','..cccccccs..','...ssssss...']]
};
const achadosIlustrados={
 seixo:[0xa9aec1,0xf3edf2,0x60627a,0x838aa2,[
  '....hhhhc...','..hhlllccc..','.hllhcccccs.','hhcccccccaas','hccccccaasss','ccccaassssss','.aassssssss.','...ssssss...']],
 silex:[0x777d9c,0xd9e3ec,0x38334c,0x9288bf,[
  '........hh.','.......hhcs','.....hhcccs','....hlcccsc','....hccass.','..hhccasss.',
  '.hlcccsss..','hhcccssss..','hccasss....','ccssss.....','.sss.......']],
 carvao:[0x494558,0x9fa2be,0x242336,0x6c6981,[
  '....hhhcc...','..hhaccacc..','.hhacccscsc.','.accccsscscs','hcccssscscss','acschaccsscs','ccshcccsssss','.sscccsssss.','..sssssss...']],
 semente:[0xc39845,0xffe481,0x825037,0x89cd4f,[
  '...aaa......','....aa...ahh','.hh..a..ahhc','hhc....ahccs','ccs.hhh..ss.','.s.hhlcs....','...hccs..hh.','....ss..hhcs','.hh.....ccs.','hccs..hh.s..','css..hccs...','....ccss....']],
 fibra:[0xeacf86,0xfff4b2,0x946047,0xce7546,[
  '......h..hc.','.....hc.hhcc','.....hchcscs','...hchhccsh.','....chcschhs','...hcaaahcs.','..hhcaaass..','.hhcscaacs..','.hccschs....','hhcschs.....','hcsshs......','cs..s.......']],
 erva:[0x7abb4b,0xc7ec65,0x276256,0xffdb71,[
  '........hcc.','.......hccs.','..hh...hcs..','..hcc..cs...','...ccshs....','....ssh..hcc',
  '.....chhhccs','hhc..chccss.','hccschsss...','.sscch......','...aa.......','..aa........','..s.........']],
 cacau:[0xe36b2a,0xffca4e,0x90372b,0x8bc64a,[
  '....aa.....s','...aaaa..ss.','......aas...','.....hhccc..','...hhcchhcs.','..hlcchccss.','.hhcchccscs.',
  '.hcchccscs..','hcchccsccs..','schccsccs...','shccsccs....','cscssss.....','.sss........']],
 fruta:[0xf96031,0xffca49,0xa12b34,0x9ed247,[
  '...aaa.s....','....aaasaaa.','......sa....','....hhcc....','...hlhccc...','..hlhccccc..','..hhccccccs.',
  '.hhcccccccs.','.hcccccccss.','.cccssssss..','..sssh......','....hcs.....','.....ss.....']],
 fungo:[0xd84441,0xfbe5b9,0x833343,0xcf9262,[
  '....cccc....','..cchhcccc..','.ccchhcccsc.','.hhcccccchh.','chhcccshchhs','ccccshhsshss','sscsssssssss',
  '....ahha....','....lhha....','....lhha....','...lhhaaa...','...aaaaaa...']],
 graveto:[0xb67842,0xffc674,0x673343,0xe4994a,[
  '..........hh','.........hcs','........hcs.','.......hcs..','......hcs...','.....hcs....','....acs.....','...hcs......','..hcs.......','.hcs........','hcs.........','ss..........']],
 galho:[0x9a6142,0xe8ae63,0x543343,0x87b64d,[
  '..........aa','......h..aa.','......c.hc..','......chcs..','......hcs...','.....hcssccc','....hcs.....','...hcs......','..hcs.......','.hcs........','hcs.........','ss..........']],
 osso:[0xe7dab5,0xfff9de,0x9d7964,0xffe5ac,[
  '.......hh...','.......hcc..','.......cccch','.......hcccs','......hccss.','.....hccs...','....hccs....','hh.hccs.....','hchccs......','ccccs.......','.sccc.......','...ss.......']],
 concha:[0xf6a579,0xffedc8,0xab5860,0xe5806b,[
  '....hhhhh...','..hhchchchh.','.hhchchchchh','hhchchchchch','chchchchchcc','cachchchchca',
  '.cachchchca.','..caahchcs..','...cachcs...','....scss....','...caaaac...','...ssssss...']]
};
const gravuras={
 elmo:[
  '..hhhhhhcc..','.hhlccccccs.','hlccccccccss','hcccccacccss','ccssshahsscs','cs........ss','cs........ss','cs........ss','.s........s.'
 ],
 peitoral:[
  '.hh......cc.','hhcc....cccs','hlccs..sccss','hccchsschcss','csscchahcsss','..hccaaccs..','..cccsacss..','..cccssccs..','..shccccss..','..ccccccss..','..ssssssss..'
 ],
 calcas:[
  'hhhhhhcccc','sccaahccss','hcccccccss','hcclscccss','hcccssccss','hccs..hcss','cccs..ccss','shhs..shhs','hccs..ccss','ccss..csss','ssss..ssss'
 ],
 botas:[
  '.hhcc..hhcc.','.cacs..cacs.','.hccs..hccs.','.hccs..hccs.','.cccs..ccss.','hhccs..hhccs','hcccs..hccss','cccss..ccsss','sssss..sssss'
 ],
 bruto:[
  '....hhc...','...hllcs..','..shcccss.','.scccsdshc','hhcssdhccs','hccsdhhcss','ccsdshccsd','ssdhcsdsd.','.dscssdd..','..dsdd....'
 ],
 barra:[
  '.....hhhhhh.','....hlcccccs','...hlcccccsc','..hlcccacssc','.hlcccccscss','hhhhhhhscss.','cccccccsss..','cccccccss...','ssssssss....'
 ],
 gema:[
  '...hhhhhh...','.hhllhccchh.','hllchccccsch','hlchhccccscs','hchhhcccccss','.schhccccss.','..schcccss..','...scccss...','....scss....','.....ss.....'
 ]
};
function gravuraDoItem(k){
 const p=catalogo[k],nome=p?.parte||(metalBruto[k]?'bruto':k==='diamante'?'gema':ligasDaSerra[k]?'barra':null);
 if(p?.uso&&p.uso!=='tesoura')return gravuraFerramenta(p);
 const achado=achadosIlustrados[k]||pratosIlustrados[k];
 if(!nome&&!achado)return;
 const m=achado?{cor:achado[0],luz:achado[1],sombra:achado[2],detalhe:achado[3]}:pigmento(p?.material||k);
 const desenho=achado?.[4]||gravuras[nome];
 const cores={l:0xffffff,h:m.luz,c:m.cor,s:m.sombra,a:m.detalhe,d:0x514556};
 const tela=document.createElement('canvas');tela.width=tela.height=16;
 const ctx=tela.getContext('2d'),x0=floor((16-desenho[0].length)/2),y0=floor((16-desenho.length)/2);
 function ponto(x,y,cor){
  ctx.fillStyle='#'+cor.toString(16).padStart(6,'0');
  ctx.fillRect(x+x0,y+y0,1,1)
 }
 for(const borda of [true,false])desenho.forEach((linha,y)=>[...linha].forEach((letra,x)=>{
  if(letra==='.')return;
  if(borda)for(const [i,j] of viz4)ponto(x+i,y+j,0x1e1a2c);
  else ponto(x,y,cores[letra])
 }));
 if(nome==='elmo'&&['diamante','maresio'].includes(p.material)){
  for(const x of [0,11]){ponto(x,0,m.detalhe);ponto(x,1,m.cor)}
 }
 return tela.toDataURL()
}

// A cabeça da picareta fica perpendicular ao cabo, vista de lado.
// As garras dos metais mais duros se estendem para além do gume comum.
function gravuraFerramenta(p){
 const m=ligasDaSerra[p.material]||{
  cor:p.cor,luz:p.nivel===1?0xffe09a:0xf0f6ff,sombra:p.nivel===1?0x894321:0x444763,detalhe:0xffb744
 };
 const tela=document.createElement('canvas');tela.width=tela.height=20;
 const ctx=tela.getContext('2d'),pixels=new Map();
 const por=(x,y,cor)=>pixels.set(y*20+x,cor);
 const raro=p.nivel>=7,aco=p.nivel>=3,espada=p.uso==='espada';
 for(let i=0;i<(espada?5:12);i++){
  por(2+i,16-i,0xe9a058);por(3+i,16-i,0x8d452b);
  por(3+i,17-i,0x572937)
 }
 if(aco)for(const j of [0,4])for(let i=0;i<2;i++)por(2+j+i,16-j,m.detalhe);
 if(espada){
  for(let i=0;i<11;i++){
   por(6+i,12-i,m.luz);por(7+i,12-i,m.cor);por(7+i,13-i,m.sombra);
   if(aco&&i<9)por(8+i,13-i,m.sombra)
  }
  for(let i=0;i<7;i++)por(3+i,10+i,aco?0xffb94a:m.sombra);
  if(aco){por(3,9,m.luz);por(10,16,m.luz);por(6,13,m.detalhe)}
  if(raro)for(let j=0;j<3;j++)por(7+j,12-j,m.detalhe)
 }else if(p.uso==='pa'){
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
   if(i+j<2||i+j>9||abs(i-j)>4)continue;
   por(11+i,2+j,i+j<4?m.luz:i+j>7?m.sombra:m.cor)
  }
  if(aco)for(let i=0;i<4;i++)por(12+i,7-i,m.luz)
 }else{
  const machado=p.uso==='machado',picareta=p.uso==='picareta';
  const molde=machado?['..hhhhcc.','.hhlcccss','hhccccsss','hcccssss.','ccsscc...','ss...sc..','......s..']:
   picareta?['hhhcc......','.ccchhc....','...sshhc...','.....schc..','......schc.','.......sch.','........sc.','........sc.','.........c.']:
   ['hhhhc....','shhcch...','.ssschc..','....schc.','.....schc','......ss.'];
  const cores={h:m.luz,c:m.cor,s:m.sombra,l:0xffffff};
  molde.forEach((linha,j)=>[...linha].forEach((l,i)=>{
   if(l!=='.')por(i+(machado?7:6),j+2,cores[l])
  }));
  if(raro){por(6,2,m.detalhe);por(5,2,m.luz);if(picareta)por(15,11,m.luz)}
  if(aco){por(12,5,m.detalhe);por(13,6,m.sombra)}
 }
 ctx.fillStyle='#211829';
 for(const n of pixels.keys())for(const [x,y] of viz4)ctx.fillRect(n%20+x,floor(n/20)+y,1,1);
 for(const [n,cor] of pixels){ctx.fillStyle='#'+cor.toString(16).padStart(6,'0');ctx.fillRect(n%20,floor(n/20),1,1)}
 return tela.toDataURL()
}

// Acrescentar ao fim para manter os números de receitas já aprendidas.
const pedrasDaChapada=[
 ['arenito','Arenito de mel',0xf4bc70,18],
 ['rubro','Arenito rubro',0xd76a41,19],
 ['ardosia','Ardósia',0x647797,20],
 ['cantaria','Cantaria de mel',0xf4c784,21,'arenito'],
 ['tijoloRubro','Tijolos de arenito rubro',0xd96746,22,'rubro'],
 ['placasAzuis','Placas de ardósia',0x778cb1,23,'ardosia'],
 ['rosaVentos','Rosácea do cais',0xffffff,24,'arenito','ardosia'],
 ['faixaCacau','Trama de cacau',0xffffff,25,'rubro','arenito']
];
for(const [k,nome,cor,t,a,b] of pedrasDaChapada){
 registrar(k,nome,cor,{bloco:true,t,litico:true});
 definirEstrato(k,'picareta',k==='ardosia'?7:5,1,'pedra');
 if(!a)continue;
 receitaCampo(k,4,[a+' '+(b||a),(b||a)+' '+a]);
 formulas.at(-1).chapada=true
}
