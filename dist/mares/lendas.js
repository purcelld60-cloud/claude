// Monumentos dos cinco reinos e interior do farol.
const Lendas=(()=>{
  const {ret,oval,luz,linha,sorte}=Paisagem;
  const {sin,cos}=Math;
  const fundo=new Image();
  fundo.src="salao.webp";
  const memoria=[
    ['O moinho de Edilson','O primeiro motor rodava com vento de verdade. Aí Da Roça comeu feijão na festa de Itabuna e o pai descobriu uma fonte de energia bem mais barata.','Correia de palha','Aumenta a velocidade da corrida em 12%.'],
    ['O tinteiro de Marcos','Marcos desenhou uma porta no caderno. Jorge abriu. Desde então, ninguém deixa os dois sozinhos perto de uma caixa de lápis.','Pena de saruê','Cada golpe tem chance de causar dano dobrado.'],
    ['A forja do Gigante','Fred e Jorge tentaram forjar o biscoito perfeito. A massa virou pedra. O Gigante ainda usa uma das fornadas como bigorna.','Luva do Topete','Os ataques comuns ficam mais rápidos.'],
    ['O sino da serra','Dizem que toda mentira acorda Dedé. Alguém disse que nunca furou a fila do bolo. O sino tocou até amanhecer.','Guizo da verdade','O poder de classe recarrega mais rápido.'],
    ['O observatório','No vidro da luneta, três nomes riscados. Da Roça, Jorge e Reeis. Embaixo, uma promessa de criança. “Amanhã, no mesmo lugar.”','Lente do trio','O bolo recupera mais vida.']
  ];
  function marco(c,x,y,i,t){
    oval(c,x,y,39,9,'#31223a50');
    Arte.altura(c,'porto',8+i,x,y+3,i===2?84:78);
    if(i===2||i===1)luz(c,x,y-23,41+6*sin(7*t),i===2?'#ff9e26ac':'#c86df597');
    if(i===4)luz(c,x-19,y-61,25+4*sin(4*t),'#9deaff99');
  }
  const runas=[[300,155],[508,155],[404,346]];
  function salao(c,x,t,ativos){
    c.save();c.translate(x,0);
    if(fundo.naturalWidth){
      c.drawImage(fundo,84,22,640,480);
      // Esmaece só as bordas da pintura para a sombra do lado de fora.
      for(const [a,b,dx,dy] of [[84,22,39,0],[724,22,-39,0],[84,22,0,32],[84,502,0,-32]]){
        const g=c.createLinearGradient(a,b,a+dx,b+dy);
        g.addColorStop(0,'#151126');g.addColorStop(1,'#15112600');
        ret(c,83,21,642,482,g);
      }
    }else ret(c,174,97,462,317,'#234357');
    // Os fachos convergem para o motor conforme cada herói acende a própria runa.
    for(const j of ativos){
      const [a,b]=runas[j];
      linha(c,a,b,404-a,242-b,'#36fce856',6);
      linha(c,a,b,404-a,242-b,'#e8ffdd',1);
      for(let k=0;k<3;k++){
        const f=(t*.5+k/3)%1;
        luz(c,a+(404-a)*f,b+(242-b)*f,10,'#adffcf');
      }
    }
    luz(c,404,242,32+ativos.length*16+sin(t*3)*6,ativos.length===3?'#fff4ac':'#8ff8fc88');
    for(let j=0;j<3;j++){
      const [a,b]=runas[j],acesa=ativos.includes(j);
      const cor=acesa?'#75ffd8':['#ffb744','#37e89c','#c58bff'][j];
      oval(c,a,b,25,13,'#181b39dc');oval(c,a,b-3,23,11,cor);oval(c,a,b-4,21,9,'#191d3f');
      luz(c,a,b-7,37+sin(4*t+j)*6,cor+'b0');
      for(let k=0;k<6;k++){
        const ang=k*Math.PI/3+t*(acesa?2:.6);
        oval(c,a+17*cos(ang),b-4+7*sin(ang),1.6,1,cor);
        const f=(t*.6+sorte(k*9+j))%1;
        luz(c,a+12*sin(k*7+t),b-3-32*f,4*(1-f),cor);
      }
    }
    for(let j=0;j<45;j++){
      const f=(sorte(15*j)+t*.085)%1;
      luz(c,140+526*sorte(j+8)+sin(t+j)*8,410-f*340,3.4*sin(f*Math.PI),'#fff5abcb');
    }
    c.restore();
  }
  return {marco,memoria,salao,runas};
})();
