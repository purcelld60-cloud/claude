'use strict';
// Gerador 5. A chave do mundo determina tanto as dobras quanto as espécies.
const serrano=()=>s?.geracao===5;
function cordilheira(g,x,z,rio,costa,natural){
 if([10,11,22].includes(g.b))return;
 const n=(e,k)=>campo(x,z,e,k),u=x+43*(n(91,310)-.5),v=z+37*(n(77,311)-.5);
 const crista=1-abs(campo(u,v,139,312)*2-1);
 const dobra=1-abs(campo(u,v,44,313)*2-1);
 const forte=rampa(.36,.86,n(177,314))*(1-.57*g.erosao);
 const contraforte=rampa(.17,.94,crista)*forte;
 const colinas=n(46,315)*n(29,316)*(1-g.erosao);
 const chapada=rampa(.48,.59,n(42,317))*rampa(.28,.78,forte);
 const falha=abs(campo(u,v,57,318)-.52);
 const ravina=rampa(.012,.073,falha)*.76+.24;
 const interior=rampa(.02,.16,costa),leito=mix(1,rampa(.02,.147,rio),rampa(.26,.49,g.erosao)*rampa(.71,.60,g.terra));
 // Bacia local com margem rasa. A lâmina do lago coincide com o nível do mar.
 const lago=n(36,319)+.075*colinas;
 if(lago<.085&&forte<.18){g.y=-.52;g.b=22;return}
 const baixo=forte<.18?rampa(.09,.17,lago):1;
 let h=(.45+1.35*n(53,320)+6*colinas+contraforte*(29+26*dobra+6*n(19,321))+chapada*9)*interior*leito*ravina*baixo;
 if(!natural&&s.cidades){
  const c=centro(regiaoDe(x,z)),d=hypot(x-c.x,z-c.z);
  // Proteger acessos sem nivelar o trajeto entre vilas.
  h=mix(.43,h,rampa(18,56,d)*rampa(2,19,hypot(x-c.x+41,z-c.z)))
 }
 g.y=.25*round(max(.25,h)*4);
 if(h>19+12*g.calor)g.b=8;
 else if(h>10&&dobra>.58||h>15)g.b=7;
 else if(h>6&&g.umidade>.46)g.b=6;
 else if(h<3&&g.erosao>.55&&g.umidade<.64&&g.calor>.3)g.b=g.mata>.72?12:0;
 g.riacho=h>1&&g.umidade>.4&&abs(campo(u,v,58,322)-.5)<.015
}
function quedaDagua(a){
 const {x,y,z}=a;
 cubo(x,y+.034,z,1,.06,1,0x3eafc9,12);
 for(const [u,v] of viz4){
  const q=terreno(x+u,z+v),h=y-q.y;
  if(h<.24||(!q.riacho&&!q.agua))continue;
  cubo(x+.52*u,y-h/2+.03,z+.52*v,u?.09:.96,h+.08,v?.09:.96,0x57c6df,12);
  cubo(x+.62*u,q.y+.09,z+.62*v,u?.28:.88,.12,v?.28:.88,0xb2ffff,14)
 }
}


// A sola, a bacia e o alto da cabeça seguem a escala de pessoa().
const estatura=2.22,degrauLivre=estatura*.15,saltoLivre=estatura*.5;
const apoios=[[0,0],[-.153,-.153],[.153,-.153],[-.153,.153],[.153,.153]];
function passagem(x,z){
 const origem=cel(s.x,s.z);
 const limite=origem.agua?.25:mov.ar?min(mov.base+saltoLivre,s.y+.012):min(s.y+.36,origem.y+degrauLivre);
 for(const [dx,dz] of apoios){
  const a=cel(x+dx,z+dz);
  if(a.parede||a.y>limite+.001&&!a.agua||a.teto<max(a.y,s.y)+estatura)return false
 }
 return true
}
function bordaLivre(p){
 // Verificar o volume varrido, inclusive os cantos e o teto sobre a decolagem.
 for(let j=0;j<=10;j++)for(const [dx,dz] of apoios){
  const x=mix(p.x,p.alvo.x,j/10)+dx,z=mix(p.z,p.alvo.z,j/10)+dz,a=cel(x,z);
  if(a.agua||ocupado(x,z)||a.y>p.alvo.y+.01||a.teto<p.alvo.y+estatura+.075)return false
 }
 return cel(p.alvo.x,p.alvo.z).y===p.alvo.y
}
function tentarBorda(ang){
 const base=cel(s.x,s.z);
 for(let i=1;i<=11;i++){
  const a=cel(s.x+.09*i*sin(ang),s.z+.09*i*cos(ang));
  if(a===base)continue;
  const h=a.y-base.y;
  if(a.parede||a.agua||h<=saltoLivre||dist(a,s)>1.21)return false;
  const p={x:s.x,z:s.z,y:s.y,alvo:a,t:0,duracao:.39+.064*h};
  if(h>estatura||!bordaLivre(p)){
   gestos.frustrado=.41;somCurto('pedra');return false
  }
  mov.borda=p;mov.fila=null;encarar(a);gestos.acao=null;gestos.guarda=gestos.carga=0;
  somCurto('vento');salpico(s,'poeira',4,.04);return true
 }
 return false
}
function trepar(dt){
 const p=mov.borda,ant=p.t;
 p.t=min(1,ant+dt/p.duracao);
 const f=p.t,g=gestos;
 if(!bordaLivre(p)){
  s.x=p.x;s.z=p.z;s.y=p.y;mov.borda=null;g.trepa=0;g.frustrado=.4;return
 }
 const subir=.3*rampa(0,.24,f)+.7*rampa(.24,.62,f);
 const passar=rampa(.62,.94,f);
 s.y=mix(p.y,p.alvo.y,subir)+.07*sin(PI*passar);
 s.x=mix(p.x,p.alvo.x,passar);s.z=mix(p.z,p.alvo.z,passar);
 if(ant<.25&&f>=.25){somCurto('pedra');salpico(p.alvo,'poeira',3,.03)}
 g.trepa=f;g.apoio=.23*rampa(.62,.9,f);g.acel=0;g.ar=0;
 vel=0;moverCapa(dt);
 if(f>=1){
  mov.borda=null;g.trepa=0;mov.apoio=.39;mov.vx=mov.vz=0;
  atualizarCamada();somCurto('madeira');salpico(s,'poeira',6,.02)
 }
}

// Categoria, resistência em pontos de impacto, nível e resultado não usam dano de combate.
const estratos=Object.create(null);
function definirEstrato(ids,uso,resistencia,nivel,som,produto,tempo=.58){
 for(const k of ids.split(' '))estratos[k]={uso,resistencia,nivel,som,produto:produto||k,tempo,manual:nivel===0}
}
definirEstrato('arvore tora cerca porta alcapao degrau bancada bauCampo','machado',7,0,'madeira');
definirEstrato('terra grama areia argila cascalho neve','pa',3,0,'pedra');
definirEstrato('folha','tesoura',2,1,'folha');
definirEstrato('pedra','picareta',6,1,'pedra','rocha');
definirEstrato('rocha laje carvao hulha muro tijolo mosaico fornalha','picareta',6,1,'pedra');
definirEstrato('ferro','picareta',8,2,'metal','ferroBruto');
definirEstrato('cobre ferroBruto estanho metal','picareta',8,2,'metal');
definirEstrato('prata','picareta',9,3,'metal');
definirEstrato('ouroBruto cristal diamante','picareta',11,4,'cristal',null,.63);
definirEstrato('gema','picareta',14,6,'cristal');
definirEstrato('basalto','picareta',18,9,'pedra',null,.71);
definirEstrato('vidro tocha','martelo',2,0,'cristal');
matas.forEach((_,i)=>definirEstrato('tronco'+i+' tabua'+i,'machado',5,0,'madeira'));
function regraBloco(a){return estratos[a.construcao||a.material||a.obj]||estratos.pedra}
function prepararExtracao(a){
 const t=ferramentaAtual(),r=regraBloco(a),compativel=t?.uso===r.uso;
 const colher=r.manual||compativel&&t.nivel>=r.nivel;
 const mao=!t;
 if(dist(s,a)>(mao?1.79:2.44)||abs(a.y-s.y)>2.32){recarga=.23;return aviso('Aproxime-se do bloco')}
 if(!colher){
  const nome=r.uso==='tesoura'?'Tesoura':nomes['picareta'+(r.nivel===9?10:r.nivel)];
  aviso('Sem recurso · use '+nome+' ou melhor')
 }
 const duracao=compativel?max(.29,r.tempo-.075*t.velocidade):r.tempo+.03;
 const forca=compativel&&colher?t.forca||2.6:r.manual?1:compativel?.83:.42;
 encarar(a);gestos.minerar++;recarga=duracao;
 ataque={item:mao?'':s.item,slot:s.slots[s.slot],mao,forca,
  tipo:2,ang:s.ang,duracao,f:0,recurso:a,regra:r,colher,pisoAnterior:s.pocos[a.id]?.y,variacao:gestos.minerar%2,diagonal:t?.uso==='machado'||t?.uso==='espada'}
}
function quebrarRecurso(a,g){
 const k=g.colher?g.regra.produto:null;
 if(k&&g.regra.uso==='picareta')registrarNoDiario('minerais',nomes[k]);
 if(a.obj==='veio'||a.obj==='solo')return cavar(a,k);
 if(a.construcao)return desmontarCampo(a,g.colher);
 if(a.obj==='arvore')espalhar(a,{['tronco'+especie(a)]:[3,1],fibra:[2,1],cacau:[1,1]});
 else if(k)soltarNoChao(a,k,2);
 editar(a.x,a.z,'');salvar()
}
function espalhar(a,tabela){
 let i=0;
 for(const [k,[n,chance]] of Object.entries(tabela)){
  if(k==='la'&&s.coletas[a.k]>s.tempo)continue;
  if(ruido(round(a.x)+floor(s.tempo*10),round(a.z),s.seed+37*i++)<chance)soltarNoChao(a,k,n)
 }
}
function trabalhoRural(){
 const a=naFrente(),uso=ferramentaAtual()?.uso;
 if(!['tesoura','espada','enxada'].includes(uso)||a.obj||a.construcao||a.agua||abs(a.y-s.y)>1.1)return;
 const plantar=uso==='enxada'&&s.bolsa.semente&&(s.dentro?s.cultura==='fungo'&&!a.aberta&&!a.parede:s.cultura!=='fungo'&&a.tipo==='grama'&&!a.grota?.aberta);
 const cortar=['folha','erva','fibra','galho'].includes(a.coleta);
 if(!plantar&&!cortar)return;
 encarar(a);recarga=plantar?.61:.36;
 ataque={tipo:plantar?2:0,ang:s.ang,duracao:recarga,f:0,item:s.item,slot:s.slots[s.slot],recurso:a,rural:plantar?'plantar':'cortar'};
 return true
}
function cultivar(g){
 const a=g.recurso;
 if(a!==cel(a.x,a.z)||g.slot!==s.slots[s.slot]||dist(s,a)>2.38)return;
 if(g.rural==='plantar'){
  if(!s.bolsa.semente)return;
  semear(a)
 }else{
  s.colhidos[chave(a.x,a.z)]=true;soltarNoChao(a,a.coleta,classe(g.item)==='tesoura'?2:1);invalidar(a)
 }
 desgastar(g.item);impacto(a,'folha','',.19);salvar()
}


// A lista serializável é a fonte única. O conjunto ativo muda na troca de setor,
// de plano ou ao entrar/sair um item. Nenhum temporizador apaga objetos.
function proximosDoSolo(){
 const id=zona()+':'+!!s.dentro+':'+floor(s.x/8)+':'+floor(s.z/8);
 if(mov.setorItens!==id||mov.totalItens!==s.solo.length||mov.listaItens!==s.solo){
  mov.setorItens=id;mov.totalItens=s.solo.length;mov.listaItens=s.solo;
  mov.itens=s.solo.filter(a=>a.sub===zona()&&!!a.interna===!!s.dentro&&dist(a,s)<34)
 }
 return mov.itens
}
function novoDrop(origem,k,n,esperar=false){
 const ang=s.solo.length*2.4+s.tempo,base=cel(origem.x,origem.z);
 const piso=base.agua?-.21:base.y;
 const a=mov.reservaItens?.pop()||{};
 Object.assign(a,{x:origem.x,z:origem.z,y:piso+.56,k,n,sub:zona(),interna:!!s.dentro,esperar,
  vx:.81*sin(ang),vz:.81*cos(ang),vy:2.24,coletar:s.tempo+.57,ang});
 s.solo.push(a)
}
function passoDoItem(a,dt){
 const x=a.x+(a.vx||0)*dt,z=a.z+(a.vz||0)*dt,b=cel(x,z);
 if(!b.parede&&b.y<=a.y+.04&&!ocupado(x,z)){a.x=x;a.z=z}
 else{a.vx=0;a.vz=0}
 const q=cel(a.x,a.z),h=q.agua?-.21:q.y;
 if(a.y==null){a.y=h;a.vy=a.vx=a.vz=0}
 if(a.y>h||a.vy){
  a.vy-=15*dt;a.y+=a.vy*dt;
  if(a.y>h)return;
  a.vy=a.vy< -1.6?-a.vy*.29:0;a.vx*=.32;a.vz*=.32
 }
 a.y=h
}
function recolherCampo(dt){
 const proximos=proximosDoSolo();
 let mudou=false;
 const agrupar=(mov.juntar??0)<=s.tempo;
 if(agrupar)mov.juntar=s.tempo+.33;
 const pilhas=agrupar?new Map():null;
 for(const a of proximos){
  const d=dist(a,s);
  if(d>1.45)a.esperar=false;
  if(d>16)continue;
  passoDoItem(a,dt);
  if(a.coletar>s.tempo||a.esperar||a.vy)continue;
  const limite=limitePilha(a.k);
  if(agrupar&&a.n<limite){
   const x=floor(a.x),z=floor(a.z),id=a.k+':'+x+':'+z;
   let b=pilhas.get(id);
   if(!b)for(let dx=-1;dx<=1&&!b;dx++)for(let dz=-1;dz<=1&&!b;dz++){
    const p=pilhas.get(a.k+':'+(x+dx)+':'+(z+dz));
    if(p&&dist(a,p)<.86&&abs(a.y-p.y)<.4)b=p
   }
   if(b&&dist(a,b)<.86&&abs(a.y-b.y)<.4){
    const n=min(a.n,limite-b.n);b.n+=n;a.n-=n;
    if(!a.n){mudou=true;continue}
   }
   pilhas.set(id,a)
  }
  if(d>1.45||abs(a.y-s.y)>1.35||!s.slots.some((o,i)=>!vestido(i)&&(!o||o.k===a.k&&o.n<limite)))continue;
  const q=cel((s.x+a.x)/2,(s.z+a.z)/2);
  if(q.parede||q.y>max(s.y,a.y)+.47||q.obj==='abrir'&&!q.aberta)continue;
  const u=1-Math.exp(-dt*12);
  a.x=mix(a.x,s.x,u);a.z=mix(a.z,s.z,u);
  if(d>.19)continue;
  const antes=a.n;a.n=guardarPilha(a.k,a.n);
  if(antes===a.n)continue;
  mudou=true;sincronizar();somCurto('encaixe');aviso('+'+(antes-a.n)+' '+nomes[a.k]);
  if(!ataque&&!gestos.acao&&!mov.acao&&!mov.borda)gesto('receber',.32,a)
 }
 if(mudou){
  const reserva=mov.reservaItens??=[];
  s.solo=s.solo.filter(a=>{
   if(a.n>0)return true;
   if(reserva.length<96)reserva.push(a);
   return false
  })
 }
 if(!s.dentro&&!s.sub&&!mov.borda&&!mov.ar&&!molhado()&&s.tempo>=(mov.coletaNatural||0)){
  mov.coletaNatural=s.tempo+.16;
  const a=vizinho(q=>q.coleta&&abs(q.y-s.y)<.5&&q!==ataque?.recurso,1.05);
  if(a&&s.slots.some((o,i)=>!vestido(i)&&(!o||o.k===a.coleta&&o.n<64))){
   s.colhidos[chave(a.x,a.z)]=true;novoDrop(a,a.coleta,1);invalidar(a)
  }
 }
}
function desenharDrop(a,t,luz){
 const q=cel(a.x,a.z),chao=q.agua?-.2:q.y,altura=max(a.y??chao,chao);
 const f=t*1.91+(a.ang||0),h=altura+.31+.048*sin(f*1.42);
 const raro=['diamante','gema','reliquia','chave','fragmento'].includes(a.k);
 const tam=resistencia[a.k]?.69:1;
 if(!q.agua)cubo(a.x,chao+.014,a.z,.33,.012,.27,0x54453c,0,0,.35);
 local(a.x,h,a.z,.17,f,-.19,()=>ferramenta(a.k,t,0,gestoArco(0)),tam);
 if(raro){
  luz(a.x,h,a.z,coresItem[a.k],.76);
  for(let i=0;i<3;i++)cubo(a.x+.28*cos(f+i*2),h+.24*sin(2*f+i),a.z+.3*sin(f+i*2),.045,.09,.045,0xeafffa,14,0,0,.47)
 }
}


// Núcleo da manada e companheiros usam o mesmo sorteio, mesmo na borda do setor.
const crias={
 vaca:[17,'bovina',[0x6b4333,0x382c38,0xa96742]],
 ovelha:[10,'cordeiro',[0xf5edde,0xd1bda9,0xada5a1]],
 porco:[13,'suina',[0xe99491,0xc47760,0xffb9a4]],
 galinha:[5,'frango',[0xfbeecf,0xc48659,0xffdf96]],
 cavalo:[24,'',[0x904c30,0x62413f,0xb79977]],
 coelho:[5,'',[0xb67b4c,0xdfc8bb,0x8c7b76]]
};
function rebanho(x,z,k,tipo,n,anteriores){
 const perfil=crias[tipo],b=terreno(x,z);
 const total=perfil?2+floor(2*ruido(x,z,s.seed+753)):1;
 for(let j=0;j<total;j++){
  const u=x+(j===1?2:j===2?-2:0),v=z+(j===2?1:0),a=terreno(u,v);
  const id=j?k+':'+j:k;
  if(a.obj||a.agua||a.grota?.aberta||a.construcao||abs(a.y-b.y)>.77||s.cacas[id]>s.tempo)continue;
  const f=ruido(u,v,s.seed+439),variante=floor(f*3);
  fauna.push(anteriores.get(id)||{x:u,z:v,k:id,grupo:k,tipo,origem:{x:u,z:v},ang:n*6+f,fase:17*f,
   passo:0,fuga:0,vida:perfil?.[0]||10,variante,tinta:perfil?.[2][variante],susto:0})
 }
}
function animalNaMira(ang){
 return maisPerto(fauna.filter(a=>{
  const d=max(.001,dist(a,s));
  if(d>2.42||abs(cel(a.x,a.z).y-s.y)>1.42)return false;
  return ((a.x-s.x)*sin(ang)+(a.z-s.z)*cos(ang))/d>.46&&!ocupado((s.x+a.x)/2,(s.z+a.z)/2)
 }),2.42)
}
function atingirAnimal(a,g){
 const y=cel(a.x,a.z).y;
 if(g.item==='tesoura'&&a.tipo==='ovelha'){
  if(s.coletas[a.k]>s.tempo)return false;
  s.coletas[a.k]=s.tempo+96;soltarNoChao(a,'la',2);somCurto('serra');salpico(a,'poeira',6,.53);salvar();return true
 }
 a.vida-=round((g.dano||4)*(1+(g.carga||0)*.92)*[1,1.18,1.84][g.tipo]);
 a.susto=.25;
 for(const b of fauna)if(b.grupo===a.grupo)b.fuga=1.79;
 somCurto(a.tipo);impacto({...a,y},'golpe','POF!',.5);
 if(a.vida<=0){
  s.cacas[a.k]=s.tempo+360;fauna=fauna.filter(b=>b!==a);
  const itens={...bestiario[a.tipo][4]},carne=crias[a.tipo]?.[1];
  if(carne&&itens.carne){itens[carne]=itens.carne;delete itens.carne}
  espalhar(a,itens);salvar()
 }
 return true
}

function dicaBorda(){
 if(mov.borda)return 'Apoiando as mãos…';
 const a=cel(s.x+.8*sin(s.ang),s.z+.8*cos(s.ang)),h=a.y-altura();
 if(a.agua||a.parede||h<=degrauLivre||ocupado(a.x,a.z))return '';
 if(h>estatura||a.teto-a.y<estatura)return 'Procure apoio ou outra rota';
 return nomeTecla('l')+(h>saltoLivre?' · escalar a borda':' · saltar')
}
