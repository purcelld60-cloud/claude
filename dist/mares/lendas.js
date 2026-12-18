// Monumentos dos cinco reinos e interior do farol.
const Lendas=(()=>{
  const {ret,oval,luz,linha,sorte}=Paisagem;
  const {floor,abs,round,sin,cos}=Math;
  const memoria=[
    ['O moinho de Edilson','O primeiro motor rodava com vento de verdade. Aí Da Roça comeu feijão na festa de Itabuna e o pai descobriu uma fonte de energia bem mais barata.','Correia de palha','O voo gasta menos magia.'],
    ['O tinteiro de Marcos','Marcos desenhou uma porta no caderno. Jorge abriu. Desde então, ninguém deixa os dois sozinhos perto de uma caixa de lápis.','Pena de saruê','Cada golpe tem chance de causar dano dobrado.'],
    ['A forja do Gigante','Fred e Jorge tentaram forjar o biscoito perfeito. A massa virou pedra. O Gigante ainda usa uma das fornadas como bigorna.','Luva do Topete','Os ataques comuns ficam mais rápidos.'],
    ['O sino da serra','Dizem que toda mentira acorda Dedé. Alguém disse que nunca furou a fila do bolo. O sino tocou até amanhecer.','Guizo da verdade','O poder de classe recarrega mais rápido.'],
    ['O observatório','No vidro da luneta, três nomes riscados. Da Roça, Jorge e Reeis. Embaixo, uma promessa de criança. “Amanhã, no mesmo lugar.”','Lente do trio','O bolo recupera mais vida.']
  ];
  function marco(c,x,y,i,t){
    c.save();c.translate(x,y);
    const r=(x,y,w,h,k)=>ret(c,x,y,w,h,k);
    oval(c,0,0,44,10,'#31223a50');
    if(!i){
      for(let j=0;j<15;j++){
        r(-24+j*.5,-5*j,48-j,5,'#aa623e');r(-23+j*.5,-5*j,42-j,4,'#ffcd84');
      }
      for(let k=0;k<21;k++)r(-24+k,-70-k,48-k*2,1,k%5?'#b03c32':'#f49349');
      r(-7,-20,14,24,'#5b342f');
      c.translate(0,-56);c.rotate(t*.75);
      for(let a=0;a<4;a++){
        c.rotate(Math.PI/2);r(0,-1,44,3,'#693932');r(13,-10,30,9,'#fff4c6');
        for(let j=0;j<5;j++)r(13+j*6,-10,1,10,'#b37852');
      }
      oval(c,0,0,6,6,'#5e3438');oval(c,0,0,4,4,'#f8a948');
    }else if(i===1){
      for(let j=0;j<3;j++)oval(c,0,-j*5,38-j*5,9,j===1?'#433150':'#917697');
      r(-16,-34,32,20,'#583567');r(-12,-34,21,20,'#93539a');r(-9,-31,5,15,'#fc98ff');
      oval(c,0,-34,19,5,'#f8ad62');oval(c,0,-35,15,3,'#38163c');
      c.rotate(.37);r(-9,-92,10,55,'#603652');r(-7,-92,6,55,'#cf8bf7');r(-9,-93,10,9,'#ffa67c');
      luz(c,0,-51,38,'#dc71fe9d');
    }else if(i===2){
      for(const d of [-1,1]){
        r(21*d-8,-54,16,54,'#543344');r(21*d-10,-54,20,6,'#985051');r(21*d-7,-46,5,46,'#bb6150');
      }
      oval(c,0,-2,26,9,'#733740');oval(c,0,-5,22,7,'#ff953b');
      for(let j=-11;j<=11;j++)r(j*2,-7,2,-15-14*sin(t*6+j*.4)-6*cos(j*1.3),j%2?'#ffb82f':'#ff7734');
      luz(c,0,-16,45,'#ff9b1cbd');r(-8,-33,16,16,'#38344c');r(-18,-38,36,9,'#555065');r(-18,-38,36,3,'#edd8b2');
    }else if(i===3){
      for(let j=0;j<2;j++){r(-25+j*43,-69,8,69,'#493049');r(-23+j*43,-69,3,69,'#995062')}
      r(-34,-70,68,7,'#694051');r(-33,-71,66,3,'#f8b576');
      c.translate(0,-62);c.rotate(.14*sin(t*2));
      oval(c,0,35,5,5,'#f8b461');
      for(let j=0;j<31;j++){const w=round(9+j*j*.012);r(-w,j,w*2,1,j%10?'#d78739':'#ffee8b');r(-w+4,j,4,1,'#ffcf61')}
      r(-23,30,46,4,'#ffdd89');
    }else{
      oval(c,0,-4,38,9,'#392842');oval(c,0,-7,34,7,'#edb062');
      for(const d of [-1,1])linha(c,0,-32,d*18,29,'#753b35',4);
      c.translate(0,-35);c.rotate(-.55+.13*sin(t));
      r(-20,-5,52,10,'#8d4047');r(0,-9,36,17,'#ffc048');r(0,-6,36,3,'#ffee97');
      r(32,-12,6,23,'#703551');r(37,-9,4,17,'#9cfbff');luz(c,42,0,26,'#9deaffaf');
    }
    c.restore();
  }
  const runas=[[300,155],[508,155],[404,346]];
  function salao(c,x,t,ativos){
    c.save();c.translate(x,0);
    ret(c,150,35,510,413,'#181329');
    for(let j=0;j<30;j++)for(let k=0;k<23;k++){
      const a=164+j*16,b=56+k*16;
      ret(c,a,b,15,15,((j+k)%2)?'#423753':'#514465');
      ret(c,a,b,14,1,'#6b5c76');
    }
    for(let j=0;j<11;j++){
      const a=178+j*44;
      ret(c,a,33,28,57,'#251b38');ret(c,a+3,31,22,49,'#876588');ret(c,a+7,33,6,47,'#bc8293');
      ret(c,a-2,25,32,12,'#edbc70');
      if(j%2===1){ret(c,a+5,39,17,36,'#b13556');ret(c,a+12,45,3,17,'#ffd165');ret(c,a+8,50,11,3,'#ffd165')}
    }
    ret(c,356,87,96,337,'#e7ae6e');ret(c,359,87,90,337,'#772c4a');ret(c,364,87,80,337,'#9f3452');
    for(let j=0;j<32;j++){
      const a=j*Math.PI/16;
      ret(c,404+cos(a)*105,242+sin(a)*106,5,5,'#ecb469');
    }
    for(let j=0;j<3;j++){
      const [a,b]=runas[j],cor=ativos.includes(j)?'#75ffd8':['#ffb744','#37e89c','#c58bff'][j];
      oval(c,a,b,25,13,'#191b39');oval(c,a,b-3,22,10,cor);oval(c,a,b-4,18,8,'#372941');
      luz(c,a,b-16,43,cor+'99');
      if(ativos.includes(j))linha(c,a,b,404-a,242-b,'#84ffca',2);
    }
    c.restore();
  }
  return {marco,memoria,salao,runas};
})();
