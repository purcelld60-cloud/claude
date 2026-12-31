'use strict';
// Gerador 5. A chave do mundo determina tanto as dobras quanto as espécies.
const serrano=()=>s?.geracao>=5;
// Gerador 10. Uma camada resistente se conserva no alto das chapadas.
// Os cortes sinuosos dividem o tampo em mesas e morros-testemunho.
// Todos os campos são mundiais, inclusive o divisor de águas.
function chapadas(g,x,z,h,forca){
 const seco=rampa(.47,.71,g.calor)*rampa(.57,.31,g.umidade);
 if(!seco||!forca||h>21)return h;
 const u=x+13*(campo(x,z,31,1001)-.5),v=z+15*(campo(x,z,28,1002)-.5);
 const deposito=seco*forca*rampa(21,9,h)*rampa(.84,.35,g.erosao);
 const banco=.74*campo(u,v,32,1003)+.26*campo(u,v,11,1004);
 const corte=abs(campo(u,v,41,1005)-.49);
 const sulco=rampa(.013,.094,corte);
 const bordo=banco-.11*(1-sulco);
 const talude=rampa(.29,.54,bordo),parede=rampa(.505,.592,bordo);
 const mesa=deposito*talude*sulco;
 if(mesa>.10)g.arenito=mesa;
 return h+mesa*(3.4+parede*(6+6*campo(x,z,87,1006)))
}
// Uma mesma dobra atravessa as colunas e reaparece ao escavar.
function pedraDoChao(a,g){
 if(g.arenito&&a.y>1.5&&a.bioma!==8){
  const dobra=campo(a.x,a.z,24,1007)*3;
  return (a.y+dobra)%5.5<2.05?'arenito':'rubro'
 }
 if(a.bioma===7&&!a.manto?.neve&&a.y>3&&campo(a.x,a.z,16,1008)>.46)return 'ardosia'
}
function cordilheira(g,x,z,rio,costa,natural,curso){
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
 const interior=rampa(.02,.16,costa),leito=s.geracao>=8?(curso?.vale??1):mix(1,rampa(.02,.147,rio),rampa(.26,.49,g.erosao)*rampa(.71,.60,g.terra));
 // Bacia local com margem rasa. A lâmina do lago coincide com o nível do mar.
 const lago=n(36,319)+.075*colinas;
 if(lago<.085&&forte<.18){g.y=-.52;g.b=22;return}
 const baixo=forte<.18?rampa(.09,.17,lago):1;
 let h=(.45+1.35*n(53,320)+6*colinas+contraforte*(29+26*dobra+6*n(19,321))+chapada*9)*interior*leito*ravina*baixo;
 if(s.geracao>=7){
  const agulhas=rampa(.46,.89,contraforte)*rampa(.26,.88,dobra);
  h+=agulhas*(8+19*campo(u,v,23,326))*interior*leito*ravina*baixo
 }
 if(s.geracao>=8){
  // Patamares rochosos no litoral e ombros baixos do vale. O fundo
  // plano acompanha as curvas do rio, o desfiladeiro segue a rocha dura.
  const escarpa=rampa(.49,.78,n(72,848))*rampa(.67,.29,g.erosao);
  const duna=.38+1.55*n(19,849)*n(8,850);
  h+=(duna+escarpa*(5+10*(1-abs(n(68,5)*2-1))))*rampa(.16,.05,costa)*leito;
  if(curso)h+=rampa(0,6,curso.margem)*(.22+.55*g.umidade)*(1-leito)
 }
 if(s.geracao>=9&&h>7){
  // A camada dura acompanha as dobras. A erosão cava um patamar no
  // lado abrigado da serra, conservando as bordas dos rios e baixadas.
  const rocha=rampa(.31,.75,n(84,971))*rampa(7,19,h);
  const estrato=h+7*(campo(u,v,46,972)-.5);
  h+=rocha*(4.8*rampa(13,16,estrato)-2.8*rampa(17,26,estrato)
   +6*rampa(28,31,estrato)-3*rampa(32,43,estrato))
 }
 if(s.geracao>=10)h=chapadas(g,x,z,h,interior*leito*baixo*ravina);
 if(!natural&&s.cidades){
  const c=centro(regiaoDe(x,z)),d=hypot(x-c.x,z-c.z);
  // Proteger acessos sem nivelar o trajeto entre vilas.
  h=mix(c.y??.43,h,rampa(18,56,d)*rampa(2,19,hypot(x-c.x+(s.geracao>=6?42:41),z-c.z)))
 }
 g.y=.25*round(max(.25,h)*4);
 if(h>19+12*g.calor)g.b=8;
 else if(h>10&&dobra>.58||h>15)g.b=7;
 else if(h>6&&g.umidade>.46)g.b=6;
 else if(h<3&&g.erosao>.55&&g.umidade<.64&&g.calor>.3)g.b=g.mata>.72?12:0;
 if(s.geracao>=8&&curso?.umida>.54&&h<2.25){
  g.b=g.umidade>.68?5:g.calor>.63?9:0
 }
 g.riacho=h>1&&g.umidade>.4&&abs(campo(u,v,58,322)-.5)<(s.geracao>=8?.023:.015)
}
function quedaDagua(a){
 const {x,y,z}=a;
 const cascata=s.geracao>=8;
 cubo(x,y+.034,z,1,.06,1,cascata?0x2996af:0x3eafc9,cascata?16:12);
 for(const [u,v] of viz4){
  const q=terreno(x+u,z+v),base=cascata&&q.agua?-.22:q.y,h=y-base;
  if(h<.24||(!q.riacho&&!q.agua))continue;
  cubo(x+.52*u,y-h/2+.03,z+.52*v,u?.09:.96,h+.08,v?.09:.96,0x57c6df,cascata?17:12);
  if(!cascata||h>=.5)cubo(x+.62*u,base+.09,z+.62*v,u?.28:.88,.12,v?.28:.88,0xb2ffff,cascata?0:14);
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
  if(a.parede||a.teto<max(a.y,s.y)+estatura)return false;
  if(a.y>limite+.001&&!a.agua){
   // Na descida a sola pode ainda tocar o piso anterior. Permitir só
   // que a interseção diminua, sem entrar de novo no degrau alto.
   if(!direto()||!dx||a!==cel(s.x+dx,s.z+dz))return false;
   const afastandoX=abs(x-a.x)>=abs(s.x-a.x)&&abs(x-a.x)>.5;
   const afastandoZ=abs(z-a.z)>=abs(s.z-a.z)&&abs(z-a.z)>.5;
   if(!afastandoX&&!afastandoZ)return false
  }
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
definirEstrato('arvore tora cerca porteira porta alcapao degrau bancada bauCampo','machado',7,0,'madeira');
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
const alcanceExtracao=t=>t?2.44:1.79;
// A caixa de seleção é tolerante. Para a marca e os estilhaços usamos
// os cubos da célula já montada, uma única vez no início da pancada.
function faceDoGolpe(a){
 if(!direto()||s.dentro)return;
 const u=floor(a.x/8),v=floor(a.z/8),m=setores.get(chave(u,v));
 if(!m?.faixas)return;
 const indice=(a.x-u*8)*8+a.z-v*8;
 const origem=new T.Vector3(s.x,s.y+1.34,s.z);
 const mira=new T.Raycaster();
 if(emPrimeira())mira.setFromCamera(centroDaMira,cam);
 else if(ponteiro.ativo)mira.setFromCamera(ponteiro,cam);
 const caixa=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5));
 const modelo=new T.Matrix4(),inversa=new T.Matrix4(),raio=new T.Ray(),p=new T.Vector3();
 function buscar(r){
  let melhor=Infinity,face;
  for(let i=m.faixas[indice];i<m.faixas[indice+1];i++){
   m.getMatrixAt(i,modelo);
   const h=modelo.elements[13]-a.y;
   if(a.obj==='solo'?h>0:a.camadas?h< -1:h<0||h>6)continue;
   if(m.geometry.attributes.dados.getY(i)>0)continue;
   raio.copy(r).applyMatrix4(inversa.copy(modelo).invert());
   if(!raio.intersectBox(caixa,p))continue;
   const normal=new T.Vector3();
   if(abs(p.y)>.49999)normal.y=Math.sign(p.y);
   else if(abs(p.x)>.49999)normal.x=Math.sign(p.x);
   else normal.z=Math.sign(p.z);
   normal.transformDirection(modelo);
   p.applyMatrix4(modelo);
   const d=p.distanceToSquared(r.origin);
   if(d>=melhor||p.y>a.y+2.55||normal.dot(r.direction)>=0)continue;
   melhor=d;
   face={p:p.clone().addScaledVector(normal,.012),normal,inversa:inversa.clone()}
  }
  return face
 }
 const alvo=(emPrimeira()||ponteiro.ativo)&&buscar(mira.ray);
 if(alvo)return alvo;
 const y=a.obj==='arvore'?1.14:a.obj==='solo'?0:a.camadas?-.42:.34;
 const centro=new T.Vector3(a.x,a.y+y,a.z);
 return buscar(new T.Ray(origem,centro.sub(origem).normalize()))
}
const podeExtrair=(r,t)=>r.manual||t?.uso===r.uso&&t.nivel>=r.nivel;
const ferramentaMinima=r=>r.uso==='tesoura'?'Tesoura':nomes['picareta'+(r.nivel===9?10:r.nivel)];
function prepararExtracao(a){
 const t=ferramentaAtual(),r=regraBloco(a),compativel=t?.uso===r.uso;
 const colher=podeExtrair(r,t);
 const mao=!t;
 if(dist(s,a)>alcanceExtracao(t)||abs(a.y-s.y)>2.32){recarga=.23;return aviso('Aproxime-se do bloco')}
 if(!colher)aviso('Sem recurso · use '+ferramentaMinima(r)+(r.uso==='tesoura'?'':' ou melhor'));
 const duracao=compativel?max(.29,r.tempo-.075*t.velocidade):r.tempo+.03;
 const forca=compativel&&colher?t.forca||2.6:r.manual?1:compativel?.83:.42;
 encarar(a);gestos.minerar++;recarga=duracao;
 ataque={item:mao&&(!direto()||s.item==='arco')?'':s.item,slot:s.slots[s.slot],indice:s.slot,mao,forca,
  tipo:2,ang:s.ang,duracao,f:0,recurso:a,face:faceDoGolpe(a),regra:r,colher,pisoAnterior:s.pocos[a.id]?.y,variacao:gestos.minerar%2,diagonal:t?.uso==='machado'||t?.uso==='espada'}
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
function trabalhoRural(a=naFrente()){
 const uso=ferramentaAtual()?.uso;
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
function novoDrop(origem,k,n,esperar=false,original=null){
 const ang=s.solo.length*2.4+s.tempo,base=cel(origem.x,origem.z);
 const piso=base.agua?-.21:base.y;
 const a=mov.reservaItens?.pop()||{};
 Object.assign(a,{hp:original?.hp,x:origem.x,z:origem.z,y:piso+.56,k,n,sub:zona(),interna:!!s.dentro,esperar,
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
  const antes=a.n;a.n=guardarPilha(a.k,a.n,s.slots,a);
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
 const raro=['diamante','gema','reliquia','chave','fragmento','maresioBruto','maresio'].includes(a.k);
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
 vaca:[17,'bovina',[0x6b4333,0x302934,0xa96742,0xfff1da]],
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
  if(s.criacao[id]||a.obj||a.agua||a.grota?.aberta||a.construcao||abs(a.y-b.y)>.77||s.cacas[id]>s.tempo)continue;
  const f=ruido(u,v,s.seed+439),variante=floor(f*(perfil?.[2].length||3));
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
 if(filhote(a))return false;
 if(g.item==='tesoura'&&a.tipo==='ovelha'){
  if(s.coletas[a.k]>s.tempo)return false;
  s.coletas[a.k]=s.tempo+96;soltarNoChao(a,'la',2);somCurto('serra');salpico(a,'poeira',6,.53);salvar();return true
 }
 if(a.vinculo){a.fuga=1.1;return false}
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
 return nomeTecla(direto()?' ':'l')+(h>saltoLivre?' · escalar a borda':' · saltar')
}

// Animais vinculados têm identidade estável. A fauna local usa as próprias
// entradas do salvamento, sem uma segunda cópia da posição ou do parentesco.
const dieta={
 vaca:['trigo','fibra'],ovelha:['trigo','fibra'],galinha:['milho','semente','fibra'],
 porco:['cenoura','batata','cacau'],coelho:['cenoura','erva'],cavalo:['cenoura','trigo','cacau']
};
const limiteCurral=48;
const filhote=a=>a.adulto>s.tempo;
const gosta=(a,k)=>dieta[a.tipo]?.includes(k)??(bestiario[a.tipo][2]===k);
const tituloAnimal=a=>a.apelido||a.tipo[0].toUpperCase()+a.tipo.slice(1);
function carregarCriacao(){
 for(const a of Object.values(s.criacao)){
  if(abs(a.x-s.x)>32||abs(a.z-s.z)>32)continue;
  fauna.push(a)
 }
}
function pertoDoAnimal(a){
 if(!a||s.dentro||s.sub||s.barco||molhado()||dist(a,s)>2.22||abs(terreno(a.x,a.z).y-s.y)>1.2)return false;
 for(const t of [.25,.5,.75]){
  const x=mix(s.x,a.x,t),z=mix(s.z,a.z,t);
  if(ocupado(x,z)||cel(x,z).y>s.y+1.17)return false
 }
 return true
}
function manejo(escolhido){
 // Preferir o adulto visado. Um animal já alimentado não deve
 // interceptar a próxima porção quando há outro adulto esperando.
 let b,melhor=Infinity;
 for(const a of fauna){
  if(escolhido&&a!==escolhido||!dieta[a.tipo]||!pertoDoAnimal(a))continue;
  const atrair=gosta(a,s.item)&&!filhote(a);
  if(!atrair&&!a.vinculo)continue;
  const d=dist(a,s),dot=((a.x-s.x)*sin(s.ang)+(a.z-s.z)*cos(s.ang))/max(.01,d);
  const valor=d-2.18*dot+(atrair?(a.cortejo>s.tempo||a.descanso>s.tempo?6:0):7);
  if(valor<melhor){melhor=valor;b=a}
 }
 if(!b)return;
 const servir=gosta(b,s.item)&&!filhote(b)&&!(b.cortejo>s.tempo||b.descanso>s.tempo);
 return {obj:'manejo',b,servir,nome:(servir?'Alimentar ':'Cuidar de ')+tituloAnimal(b)}
}
function acaoAnimal({b,servir}){
 if(!fauna.includes(b)||!pertoDoAnimal(b)||mov.acao||mov.ar||gestos.acao?.tipo==='oferta')return;
 if(!servir)return fichaAnimal(b);
 if(!gosta(b,s.item)||filhote(b)||b.cortejo>s.tempo||b.descanso>s.tempo)return;
 if(!b.vinculo&&Object.keys(s.criacao).length>=limiteCurral)return aviso('Criação cheia · deixe um animal livre primeiro');
 encarar(b);gesto('oferta',.69,b);gestos.acao.item=s.item;
 b.fuga=0
}
function contatoRacao(g){
 const a=g.alvo;
 if(ataque||mov.acao||mov.ar||s.item!==g.item||!s.bolsa[g.item]||!fauna.includes(a)||!pertoDoAnimal(a))return;
 if(!a.vinculo){
  s.criacao[a.k]=a;a.origem={x:a.x,z:a.z};a.vinculo=0
 }
 consumir(g.item,1);a.vinculo=min(3,a.vinculo+1);
 a.vida=crias[a.tipo][0];a.cortejo=s.tempo+45;a.mastiga=s.tempo+.86;
 gestos.humor=.84;somCurto('gole');salpico(a,'folha',4,.48);
 const candidatos=fauna.filter(p=>p!==a&&p.tipo===a.tipo&&p.cortejo>s.tempo&&p.vinculo&&dist(a,p)<=5);
 const par=maisPerto(candidatos.filter(p=>mesmoCurral(a,p)),5,a);
 if(Object.keys(s.criacao).length>=limiteCurral){
  aviso('Criação cheia · libere espaço antes de criar filhotes')
 }else if(par)nascer(a,par);
 else{
  balao(a,'♥','#ff91a3',1.83);
  aviso(candidatos.length?'Aproxime os dois adultos em terreno livre':'Alimente outro adulto da mesma espécie perto daqui · 45 s')
 }
 salvar()
}
function mesmoCurral(a,b){
 // Não cruzar cercas, paredes ou cursos de água para formar um par.
 const n=Math.ceil(dist(a,b)*4),h=cel(a.x,a.z).y;
 for(let j=1;j<=n;j++){
  const x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n),q=cel(x,z);
  if(q.agua||q.grota?.aberta||ocupado(x,z)||abs(q.y-h)>.64)return false
 }
 return true
}
function nascer(a,b){
 const tipo=a.tipo,k='cria-'+(++s.nascimentos),f=ruido(s.nascimentos,171,s.seed);
 const origem={x:mix(a.x,b.x,.5),z:mix(a.z,b.z,.5)};
 const c={...origem,origem,k,tipo,grupo:k,ang:a.ang+.54,fase:f*15,passo:0,fuga:0,susto:0,
  vida:crias[tipo][0],variante:floor(f*3),tinta:f<.5?a.tinta:b.tinta,
  pais:[a.k,b.k],adulto:s.tempo+360,vinculo:1};
 for(const p of [a,b]){p.cortejo=0;p.descanso=s.tempo+360}
 s.criacao[k]=c;fauna.push(c);somCurto(tipo);salpico(c,'folha',8,.34);
 balao(c,'♥','#ffe593',1.58);aviso('Nasceu um filhote! Veja sua criação no caderno.');
 return true
}
function fichaAnimal(a){
 if(!a.vinculo||!s.criacao[a.k])return;
 const jovem=filhote(a),estado=jovem?'Cresce em '+Math.ceil(a.adulto-s.tempo)+' s':a.descanso>s.tempo?
  'Descansa por '+Math.ceil(a.descanso-s.tempo)+' s':a.cortejo>s.tempo?
  'Espera outro adulto por '+Math.ceil(a.cortejo-s.tempo)+' s':'Pode receber alimento';
 const k=bestiario[a.tipo][3],op=[];
 if(k&&!jovem){
  const faltam=Math.ceil((s.coletas[a.k]||0)-s.tempo);
  op.push(['Coletar '+nomes[k]+(faltam>0?' · '+faltam+' s':''),()=>{
   fechar();agir({obj:'coleta',b:a})
  },faltam<=0])
 }
 op.push(['Guardar nome',()=>{a.apelido=$('nomeBicho').value.trim().slice(0,18);fechar()}]);
 op.push([a.seguir?'Ficar aqui':'Seguir por terra',()=>{
  a.seguir=!a.seguir;a.origem={x:a.x,z:a.z};fechar()
 }]);
 op.push(['Deixar livre…',()=>painel('Deixar livre','<p>O animal deixará a criação. Seus filhotes continuam com você.</p>',[
  ['Voltar',()=>fichaAnimal(a)],['Confirmar',()=>{
   delete s.criacao[a.k];delete a.vinculo;delete a.cortejo;delete a.seguir;
   if(a.pais)fauna=fauna.filter(p=>p!==a);
   else{a.origem={x:a.x,z:a.z};ultimoSetor=''}
   fechar()
  }]
 ])]);
 painel(tituloAnimal({tipo:a.tipo}),'<p>'+estado+' · Confiança '+a.vinculo+'/3</p><p>Com confiança maior, este animal acompanha seu passo mais de perto.</p><p>Come '+dieta[a.tipo].map(k=>nomes[k]).join(', ')+'.</p><input id="nomeBicho" maxlength="18" placeholder="Dê um nome" aria-label="Nome do animal">',op);
 $('nomeBicho').value=a.apelido||''
}
function caderneta(){
 painel('Minha criação','<p>Com alimento na mão, use E perto de dois adultos da mesma espécie em até 45 segundos. Sem comida, use E para cuidar, nomear ou pedir que sigam você. Filhotes crescem em um dia de jogo. Na superfície, selecione um animal para segui-lo no radar.</p>',[['Voltar',caderno]]);
 for(const a of Object.values(s.criacao)){
  const e=document.createElement('button');
  e.disabled=!!(s.sub||s.dentro);
  e.onclick=()=>{
   mov.destino={x:a.x,z:a.z,nome:tituloAnimal(a),animal:a.k,andar:'superfície'};
   fechar();aviso('Siga o losango dourado até '+tituloAnimal(a))
  };
  e.textContent=tituloAnimal(a)+' · '+a.tipo+(filhote(a)?' jovem':a.seguir?' seguindo':'')+' · '+chave(a.x,a.z);
  $('folha').append(e)
 }
}

// A cada décimo de segundo, consultar só os vizinhos dos nove quadrados
// mais próximos. O impulso lateral evita concentrar o bando num único ponto.
function espacamentoDaFauna(){
 if(mov.proximaManada>s.tempo)return;
 mov.proximaManada=s.tempo+.1;
 const grade=new Map();
 for(const a of fauna){
  if(dist(a,s)>s.ajustes.raio)continue;
  const x=floor(a.x/2),z=floor(a.z/2);
  a.dxGrupo=a.dzGrupo=0;
  const raio=bestiario[a.tipo][1]*(filhote(a)?.35:.6);
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
   const local=grade.get(chave(i,j));if(!local)continue;
   for(const b of local){
    const d=dist(a,b),r=raio+bestiario[b.tipo][1]*(filhote(b)?.35:.6);
    if(d>=r)continue;
    const v=min(.85,(r-d)*2),dx=v*(d?(a.x-b.x)/d:1),dz=v*(d?(a.z-b.z)/d:0);
    a.dxGrupo+=dx;a.dzGrupo+=dz;b.dxGrupo-=dx;b.dzGrupo-=dz
   }
  }
  const id=chave(x,z);
  if(!grade.has(id))grade.set(id,[]);
  grade.get(id).push(a)
 }
}
function cercaEm(x,z,interna){
 const k=s.obras[chaveObra({x,z},interna)]?.at(-1);
 return k==='cerca'||k==='porteira'
}
function atualizarCercas(a){
 for(const [dx,dz] of viz4){
  const x=a.x+dx,z=a.z+dz;
  if(cercaEm(x,z,s.dentro))invalidar({x,z})
 }
}
function cercaDeCampo(a,d){
 const b=cubo,k=a.construcao;
 const lados=viz4.filter(([u,v])=>cercaEm(a.x+u,a.z+v,d));
 if(k==='porteira'){
  const vertical=lados.some(([u,v])=>v)&&!lados.some(([u])=>u);
  return local(0,0,0,0,vertical?PI/2:0,0,()=>pecaCampo(k,a.aberta))
 }
 b(0,.52,0,.19,1.04,.19,0x8b5533,5);
 b(0,1.03,0,.22,.09,.22,0xe7a556,6);
 for(const [u,v] of lados.length?lados:viz4.slice(0,2))
  for(const y of [.33,.78])b(u*.25,y,v*.25,u?.52:.11,.15,v?.52:.11,0xc98a4b,6)
}

// Gerador 6. Candidatos independentes no espaço mundial. A posição inicial
// do jogador não participa da seleção e a consulta não precisa carregar setores.
function vilasDoInterior(){
 const candidatas=[],escolhidas=[];
 const afinidades=[[0,1,12,21],[1,2,9,13,18],[3,4,15,19],[6,7,8,16,20],[10,12,0]];
 const agua=b=>b===11||b===22;
 for(let faixa=0;candidatas.length<34||escolhidas.length<5;faixa++){
  for(let u=-faixa;u<=faixa;u++)for(let v=-faixa;v<=faixa;v++){
   if(max(abs(u),abs(v))!==faixa)continue;
   const n=i=>ruido(u,v,s.seed+7117+i);
   if(n(3)<.25)continue;
   const x=u*112+floor(n(1)*94),z=v*112+floor(n(2)*94);
   const g=geografia(x,z,true);
   if(agua(g.b)||g.riacho||g.y>24)continue;
   let inclinacao=0,espaco=true,margem=0;
   for(const [dx,dz] of [[14,0],[-12,0],[0,10],[0,-10],[-9,8],[9,-8],[-9,-8],[9,8]]){
    const a=geografia(x+dx,z+dz,true);
    if(agua(a.b)){espaco=false;break}
    inclinacao=max(inclinacao,abs(a.y-g.y))
   }
   if(!espaco||inclinacao>max(3,g.y*.68))continue;
   if(s.geracao>=8){
    // Recusar fundos de rio no miolo da vila e no eixo das duas bocas.
    // A busca prossegue em outras regiões, sem criar uma ilha de aterro.
    for(let dx=-43;dx<=11&&espaco;dx+=3){
     const h=geografia(x+dx,z,true);
     if(agua(h.b)||abs(h.y-g.y)>max(3,g.y*.48))espaco=false
    }
    if(!espaco)continue
   }
   for(const [dx,dz] of viz4)if(agua(geografia(x+32*dx,z+32*dz,true).b))margem++;
   candidatas.push({x,z,b:g.b,y:max(.43,g.y),margem,inclinacao})
  }
  if(candidatas.length<34)continue;
  // Classificação global por afinidade e raridade. Separação mínima para
  // não sobrepor entradas, praças ou as galerias das duas povoações.
  while(escolhidas.length<5){
   const i=escolhidas.length;
   let melhor,pontos=-Infinity;
   for(const p of candidatas){
    if(escolhidas.some(q=>dist(p,q)<100))continue;
    const nota=ruido(p.x,p.z,s.seed+7130+i)*2.6+(afinidades[i].includes(p.b)?1.35:0)
     +p.margem*(i===0||i===4?.46:.12)-p.inclinacao*.094;
    if(nota>pontos){melhor=p;pontos=nota}
   }
   if(!melhor)break;
   const {x,z,b,y}=melhor;
   escolhidas.push({x,z,b,y,estilo:floor(ruido(x,z,s.seed+909)*4)})
  }
 }
 return escolhidas
}
function pontoDeChegada(){
 // Clareira independente do porto. Só usar dados naturais e a posição
 // determinística dos pontos de interesse, sem reservar estrada até a vila.
 for(let r=0;s.geracao>=7||r<80;r++){
  const faixa=s.geracao>=7?840+floor(r/128)*240:630;
  const x=round((ruido(r,1,s.seed+910)-.5)*faixa),z=round((ruido(r,2,s.seed+910)-.5)*faixa);
  const g=geografia(x,z,true);
  if(![0,1,2,3,6,9,12,21].includes(g.b)||g.y>6||s.cidades.some(c=>dist(c,{x,z})<25))continue;
  const p=distrito(floor(x/48),floor(z/48));
  if(p&&dist(p,{x,z})<8)continue;
  let aberto=true;
  for(const [dx,dz] of viz4){
   const q=geografia(x+dx,z+dz,true);
   if([11,22].includes(q.b)||abs(g.y-q.y)>.25)aberto=false
  }
  if(aberto&&s.geracao>=7){
   if(g.riacho||s.cidades.some(c=>dist(c,{x,z})<58))continue;
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
    const viz=distrito(floor(x/48)+u,floor(z/48)+v);
    if(viz&&dist(viz,{x,z})<20)aberto=false
   }
   let lenha=false;
   for(let i=-7;aberto&&i<=7&&!lenha;i++)for(let j=-7;j<=7;j++){
    if(hypot(i,j)<2||hypot(i,j)>7)continue;
    const q=geografia(x+i,z+j,true),h=ruido(x+i,z+j,s.seed+802);
    if(q.riacho||q.arenito&&q.y>1.5||abs(q.y-g.y)>1||[11,22].includes(q.b)||h>=natureza[q.b][3])continue;
    let arvore=true;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(ruido(x+i+u,z+j+v,s.seed+802)<h)arvore=false;
    if(arvore){lenha=true;break}
   }
   if(!lenha)continue
  }
  if(aberto)return {x,z}
 }
 // Semente excepcionalmente inóspita. O centro da praça é sempre seco.
 return {x:centro(0).x,z:centro(0).z}
}
