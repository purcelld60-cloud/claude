'use strict';
const atores=iniciarLote(6500),alvoCam=new T.Vector3(),vetorTela=new T.Vector3();
let alcance=15;
function dimensionar(){
 $('lupa').setAttribute('aria-pressed',zoom);
 const proporcao=innerWidth/innerHeight;
 const h=emEnsaio&&cenaAtiva===9&&zoom?max(3.7,5.4/proporcao):emEnsaio&&cenaAtiva===8&&zoom?max(2.95,3.7/proporcao):emEnsaio&&cenaAtiva===7&&zoom?max(2.2,2.06/proporcao):max(8.25,7.5/proporcao)*(zoom?.64:1),w=h*proporcao;
 alcance=min(s?.distancia||34,Math.ceil((w+h*1.58)*.71+3.4));
 Object.assign(vista.orbita,{left:-w,right:w,top:h,bottom:-h});vista.orbita.updateProjectionMatrix();
 vista.lente=null;
 const p=vista.perspectiva;
 const graus=s?.ajustes?.campoVisao??72;
 p.aspect=proporcao;p.fov=zoom?graus*.68:graus;p.updateProjectionMatrix();
 render.setPixelRatio(min(1.5,devicePixelRatio,1600/max(innerWidth,innerHeight)));render.setSize(innerWidth,innerHeight);ajustarSombra()
}
function anel(a,r,tom,y,t,n=24){
 for(let j=0;j<n;j++){
  const f=t+j*PI*2/n;
  cubo(a.x+r*sin(f),y,a.z+r*cos(f),4.36*r/n,.054,.074,tom,14,0,f)
 }
}
// A matriz da ferramenta já inclui os movimentos do corpo, punho e cabo.
// Apenas a mão do jogador registra amostras, nunca o armamento dos guardiões.
let pontaAtual=null;
function registrarPonta(tipo,t){
 if(typeof visor==='undefined'||typeof matriz==='undefined'||!matriz?.elements||typeof lote==='undefined'||lote!==visor.heroi)return;
 if(!ataque&&!gestos.carga&&!gestos.guarda&&!gestos.rebater)return;
 if(tipo!=='espada'&&tipo!=='machado'&&tipo!=='picareta')return;
 const m=matriz.elements,h=tipo==='espada'?.96:.46,z=tipo==='espada'?0:tipo==='machado'?.32:.37;
 pontaAtual={t,x:m[12]+m[4]*h+m[8]*z,y:m[13]+m[5]*h+m[9]*z,z:m[14]+m[6]*h+m[10]*z}
}
function rastroDaMao(t){
 const p=pontaAtual,g=gestos;
 if(!p)return;
 if(!ataque){
  const carga=min(1,g.carga/.92),cheio=carga>=1;
  const cor=g.rebater?0x8affbf:g.guarda?0x70faff:cheio?0xffdc57:0xff8c39;
  const pulso=.84+.16*sin(t*18);
  brilhar(p.x,p.y,p.z,(.53+carga)*pulso,cor,.8);
  if(cheio||g.rebater||g.guarda&&g.defesa>.83){
   for(let i=0;i<2;i++)cubo(p.x,p.y,p.z,(i?.33:.53)*pulso,.052,.058,i?cor:0xfff5bf,14,0,.785,.22+i*PI/2)
  }
  return
 }
 const a=ataque;
 if(a.f<.26||a.f>.78)return;
 const amostras=a.trilha??=[];
 if(a.f<.6&&amostras[amostras.length-1]?.t!==t)amostras.push(p);
 const vida=a.carga?.16:a.recurso?.093:.127;
 while(amostras.length&&(t-amostras[0].t>vida||amostras.length>24))amostras.shift();
 const cor=a.contra?0x77ffb7:a.item==='machado'?0xffcb73:a.recurso?0xccedff:a.tipo===2?0xffac41:0x55defa;
 for(let i=1;i<amostras.length;i++){
  const u=amostras[i-1],v=amostras[i],x=v.x-u.x,y=v.y-u.y,z=v.z-u.z;
  const d=hypot(x,y,z),peso=1-(t-v.t)/vida;
  if(d<.001||d>2.7)continue;
  const largura=(a.recurso?.065:.103+.059*(a.carga||0))*peso;
  cubo((u.x+v.x)/2,(u.y+v.y)/2,(u.z+v.z)/2,largura,largura,d+largura*.55,
   peso>.84?0xfff9d9:cor,14,-atan2(y,hypot(x,z)),atan2(x,z))
 }
 if(a.f>.31&&a.f<.58)brilhar(p.x,p.y,p.z,a.recurso?.42:.89,cor,.51)
}
function marcaDeExtracao(a,t){
 const q=a.recurso,madeira=q.obj==='arvore';
 const cor=madeira?0xffbc62:q.obj==='ferro'?0xff924b:q.obj==='cristal'?0x55ffff:0xe2ddcf;
 const p=a.face?.p,r=madeira?.29:.49;
 const h=p?.y??q.y+(madeira?1.03:.64);
 const x=p?.x??q.x-r*sin(a.ang),z=p?.z??q.z-r*cos(a.ang);
 // O retículo e as fendas já indicam o contato na vista próxima.
 if(p&&emPrimeira())return;
 if(!a.aplicado){
  // A mira se fecha na face que recebe a ferramenta.
  const raio=.28-.16*rampa(.07,.46,a.f);
  const n=a.face?.normal;
  local(x,h,z,n?-atan2(n.y,hypot(n.x,n.z)):0,n?atan2(n.x,n.z):a.ang,0,()=>{
   for(const d of [-1,1]){
    cubo(raio*d,0,0,.104,.052,.066,cor,14);
    cubo(0,raio*d,0,.052,.104,.066,cor,14)
   }
  });
  return
 }
 // Um golpe fora de alcance também cruza o instante de aplicação.
 const idade=t-q.abalado;
 if(!(idade>=0&&idade<.23&&idade<=(a.f-.48)*a.duracao+.001))return;
 const quebrou=q.hp<=0,f=idade/.23,tam=quebrou?1.43:1;
 brilhar(x,h,z,tam*(1.6-f),cor,.93*(1-f));
 if(quebrou)anel(q,.43+.72*f,cor,q.y+.11+.35*f,a.ang,12);
 for(let i=0;i<(quebrou?10:6);i++){
  const ang=i*2.4+a.ang,raio=tam*(.08+f*(i%2?.66:.42)),w=.061*(1-f);
  cubo(x+raio*sin(ang),h+f*(i%3-.68),z+raio*cos(ang),w,w,.26*tam*(1-f),
   i%2?cor:0xfff6ce,14,.68-i%3,ang)
 }
}
function besouro(b,t,tam){
 const prepara=b.preparo||0,morde=b.impacto||0,dor=max(0,b.hit||0)/.19;
 const impulso=tam*(.18*morde-.11*prepara-.14*dor);
 const y=.4+sin(t*5+b.id)*.065+tam*(.09*morde+.16*dor-.073*prepara);
 local(b.x+sin(b.ang)*impulso,y,b.z+cos(b.ang)*impulso,.21*morde-.2*prepara,b.ang,.26*dor,()=>{
  cubo(0,0,0,.83,.53,.92,0x352740,9);
  for(const d of [-1,1]){
   // As duas metades da carapaça se erguem antes da mordida.
   local(.19*d,.24+.046*prepara,-.07,0,d*.18*prepara,d*.29*prepara,()=>{
    cubo(0,0,0,.356,.25,.77,dor>.65?0xff9060:0xa94035,9);
    cubo(.047*d,.124,.11,.095,.025,.143,ouro,9)
   });
   cubo(.21*d,.12,.48,.21,.12-.054*prepara,.09,prepara>.5?0xff6025:0xffd242,14);
   local(.26*d,.04,.49,0,d*(.66*prepara-.54-.32*morde),0,()=>{
    cubo(0,0,.16,.102,.16,.34,ouro,9);
    cubo(-d*.051,.028,.32,.164,.104,.083,0xffefb2,9)
   });
   for(let i=-1;i<2;i++)cubo(.46*d,-.18,.29*i,.36,.12,.108,0x412136,9,0,sin(t*9+i)*.48,-d*(.68-.36*prepara))
  }
 },tam)
}
function guardiaoEmAcao(b,t){
 const i=localAtual(),p=b.preparo||0,m=b.impacto||0,recuo=max(0,b.hit||0)/.19;
 const frente=.21*m-.13*p-.18*recuo;
 local(b.x+sin(b.ang)*frente,.09*m,b.z+cos(b.ang)*frente,.14*m-.103*p,b.ang,.09*recuo,()=>{
  pessoa(7+i,0,0,0,-.29*p+.18*m,t,b.passo,.72*(1-p),.83*p+.13*m,['','machado','martelo','cristal','espada'][i],1.47)
 })
}
function sinalInimigo(b,t,alvo){
 const y=cel(b.x,b.z).y,preparo=b.preparo||0;
 if(b.hit>0)brilhar(b.x,y+(b.boss?1.42:.87),b.z,2,0xff4a23,min(1,b.hit*8));
 if(alvo||preparo>.04){
  const r=(b.boss?1.04:.66)+.044*sin(t*7)-.12*preparo;
  const cor=preparo>.04?0xff6338:0xffde7e;
  for(let i=0;i<4;i++){
   const a=i*PI/2+.785;
   cubo(b.x+r*sin(a),y+.102,b.z+r*cos(a),.32,.064,.082,cor,14,0,a)
  }
 }
 if(!b.boss&&b.hp<b.max){
  const f=limita(b.hp/b.max,0,1);
  local(b.x,y+(b.noturno?2.24:1.16),b.z,0,PI/4,0,()=>{
   cubo(0,0,0,1.07,.133,.107,0x291934,8);
   cubo((f-1)*.5,.036,.035,f,.08,.087,b.hit>.1?0xffe6a8:brasa,14)
  })
 }
}
// Só a hora da iluminação é acelerada. Física, vento e animações seguem em tempo real.
function horaDaCena(){
 return emEnsaio&&cenaAtiva===6?(11+relogioEnsaio*1.5)%24:hora()
}
function desenhar(t){
 const luzes=[],diaAtual=limita(.24+.97*sin((horaDaCena()-6)*PI/12),0,1),nado=tocaAgua();
 const detalhe=emEnsaio&&cenaAtiva===7&&zoom;
 alvoCam.set(s.x,s.y,s.z);
 if(emEnsaio&&cenaAtiva===9&&zoom)alvoCam.x+=2.4;
 if(detalhe)alvoCam.add(vetorTela.set(.47,.59,-.32));
 const primeira=emPrimeira();
 cam=primeira?vista.perspectiva:vista.orbita;
 orientarVista();
 if(!primeira){
  const d=Math.sqrt(1425),r=d*cos(vista.elevacao);
  cam.position.copy(alvoCam).add(vetorTela.set(r*sin(vista.azimute),detalhe?18:.6+d*sin(vista.elevacao),r*cos(vista.azimute)));
  cam.lookAt(alvoCam.x,alvoCam.y+.6,alvoCam.z);
  if(interlocutor&&$('painel').open){
   const q=interlocutor;
   const x=mix(s.x,q.x,.5),z=mix(s.z,q.z,.5);
   // Coloque a dupla no centro da área livre acima das legendas, inclusive
   // quando a largura pequena empurra a fala para várias linhas.
   const visivel=limita($('painel').getBoundingClientRect().top/innerHeight,.28,1);
   const lado=anguloDaConversa;
   cam.position.set(x+28*sin(lado),s.y+20,z+28*cos(lado));
   cam.lookAt(x,s.y+1.28,z);
   cam.zoom=min(cam.top*visivel/1.84,cam.right/2.65);
   cam.translateY(-cam.top*(1-visivel)/cam.zoom)
  }else{
   const sala=s.dentro&&direto()?mov.sala?.length||0:0;
   const mira=sala?1.22+.43*(1-rampa(18,85,sala)):1;
   cam.zoom=mix(cam.zoom,mira,.13)
  }
  cam.updateProjectionMatrix();
  if(gestos.impulso)cam.translateY((s.ajustes?.tremor??1)*.064*gestos.impulso);
  // Durante o golpe, o tremor do metal e o atraso da câmera não devem
  // deslocar o raio para o bloco ao lado. A mira ainda segue o mouse.
  const mirando=direto()&&pressionado;
  if(gestos.abalo&&!(mirando&&ataque?.recurso))cam.translateX((s.ajustes?.tremor??1)*.56*sin(138*t)*gestos.abalo);
  if(direto()&&!interlocutor){
   if(!mirando){
    ponteiro.px=mix(ponteiro.px,ponteiro.ativo?ponteiro.x:0,.12);
    ponteiro.py=mix(ponteiro.py,ponteiro.ativo?ponteiro.y:0,.12)
   }
   cam.translateX(.5*ponteiro.px);cam.translateY(.32*ponteiro.py)
  }
  cam.updateMatrixWorld();
 }
 const miraBloco=acaoPad?.bloco?mostrarAlvoPad(acaoPad.bloco):apontado();
 mov.extracao=alvoDeExtracao(miraBloco);
 const raio=primeira?s.distancia||34:min(s.distancia||34,max(alcance,Math.ceil(cam.top/(sin(vista.elevacao)*cam.zoom)+4)));
 vizinhanca(raio);
 moverCopa();
 function luz(x,y,z,cor,raio=1.8){
  luzes.push({x,y,z,cor,d:hypot(s.x-x,s.z-z)});brilhar(x,y,z,raio,cor,.63)
 }
 preencher(atores,()=>{
  if(!s.dentro)for(const l of locais){
   if(dist(s,l)>alcance)continue;
   const {x,z,tipo}=l,y=cel(x,z).y;
   if(tipo==='npc'){
    const fala=l===interlocutor&&$('painel').open;
    pessoa(l.id,x,y,z,dist(l,s)<3?atan2(s.x-x,s.z-z)+(fala?.094*sin(3*t):0):.61,t);
    if(!s.feito[l.i?l.i+1:l.id-3]){
     const h=y+2.72+.13*sin(3*t+x);
     cubo(x,h,z,.21,.32,.21,0xffda42,14,0,t,.78);brilhar(x,h,z,.84,ouro,.5)
    }
   }
   if(tipo==='poste'||tipo==='braseiro'){
    const h=y+(tipo==='poste'?1.74:.32);
    local(x,h,z,0,0,0,()=>chama(0,0,0,t+x),tipo==='poste'?1:1.86);luz(x,h+.15,z,0xff972f)
   }
   if(tipo==='estacao'&&l.id===1){
    const fogo=s.fornos[chave(x,z)];
    if(fogo&&fogo.fim>s.tempo)brasasDaFornalha(x,y,z,t,luz)
   }
   if(tipo==='estacao'&&l.id===9){
    const f=anguloTampa(chave(x,z));
    local(x,y,z,0,0,0,()=>desenharBau(f))
   }
   if(tipo==='memoria')luz(x,y+2,z,copas[l.i][3],2.8);
   if(tipo==='farol')luz(x,y+8,z-1,0xffdc89,5);
   if(tipo==='runa'&&s.runas[l.id]||tipo==='altar'||tipo==='cristal'&&cel(x,z).obj)luz(x,y+1,z,tipo==='altar'?ouro:0x66faff)
  }
  if(!s.dentro)for(const k in s.edicoes)if(k.startsWith(zona()+':')&&s.edicoes[k]==='tocha'){
   const [x,z]=k.split(':')[1].split(',').map(Number);if(hypot(x-s.x,z-s.z)>alcance)continue;
   const y=cel(x,z).y+1.75;chama(x,y,z,t);luz(x,y,z,0xff9d32)
  }
  if(!s.dentro)gatoDaOficina(t);
  if(livreCampo())desenharCampo(t,luz);
  if(continental()&&!s.sub&&!s.dentro)vidaSilvestre(t,luz);
  if(serrano()&&!s.sub&&!s.dentro)atmosfera(t);
  if(serrano()&&!s.sub)desenharHorta(t);
  if(!s.dentro)for(const p of peixes)if(dist(s,p)<alcance&&!(s.pescados[p.id]>s.tempo))peixeNaAgua(p,t);
  const mira=!plano&&forja<=0&&!nado&&!ataque?.recurso&&(s.item==='arco'?(ataque?.alvo||alvoArco()):maisPerto(bichos,2.85));
  if(!s.dentro)for(const b of bichos)if(dist(s,b)<alcance){
   if(b.boss)luz(b.x,2.1,b.z+.8,0xffad54,.8);
   if(b.noturno)sombraDoCacau(b,t);
   else if(!b.boss||!localAtual())besouro(b,t,b.boss?2.45:1);
   else guardiaoEmAcao(b,t);
   sinalInimigo(b,t,mira===b)
  }
  for(const r of riscos){
   const chao=cel(r.x,r.z).y;anel(r,r.r,brasa,chao+.09,t*1.4);
   if(r.t<0){brilhar(r.x,chao+.6,r.z,3.5,0xff4133,.74);anel(r,r.r*.68,0xffb344,chao+.54,t)}
   else anel(r,r.r*(1-r.t),0xff9945,chao+.08,-t)
  }
  detalhes(t,luz);
 folhasDoCorte();
  for(const p of partes){
   // Limitar a altura projetada das gotas ao nadar de frente para a espuma.
   let d=p.gota?.045+.013*min(2,abs(p.vy)):p.tipo==='serragem'?.044:p.tipo==='vapor'?.082+(1-p.t)*.136:p.tipo==='poeira'?.067:.093;
   if(primeira&&(p.tipo==='agua'||p.lasca)){
    const m=cam.matrixWorldInverse.elements;
    const profundidade=-(m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14]);
    if(profundidade<=.14)continue;
    d=min(d,.054*(profundidade-.14)/cam.projectionMatrix.elements[5])
   }
   cubo(p.x,p.y,p.z,d,p.tipo==='metal'?.193:p.tipo==='serragem'?.113:d,d*.72,p.tom,p.atlas??(['vapor','poeira','folha','madeira','serragem'].includes(p.tipo)?8:14),t*5,t*3)
  }
  for(const p of mov.rastro){
   for(const d of [-1,1]){
    cubo(p.x+d*.47*cos(p.ang),p.y+d*.22,p.z-d*.47*sin(p.ang),.022,.14*p.t,8*p.t,0x99fff9,14,0,p.ang)
   }
  }
  for(const p of mov.tiros){
   local(p.x,p.y,p.z,0,p.ang,0,()=>{
    flecha();
    for(let i=0;i<4;i++)cubo(0,0,-1.04-i*.186,.032-i*.007,.032-i*.007,.136,0x7ffff5,14)
   });
   luz(p.x,p.y,p.z,0x57fff0,.7)
  }
  for(const a of serrano()?proximosDoSolo():s.solo)if(a.sub===zona()&&!!a.interna===!!s.dentro&&dist(a,s)<min(20,alcance)){
   if(serrano()){if(lote.count<lote.instanceMatrix.count-1900)desenharDrop(a,t,luz);continue}
   local(a.x,cel(a.x,a.z).y+.46+.09*sin(t*3),a.z,.13,t,0,()=>ferramenta(a.k,t,0,gestoArco(0)),1.07)
  }
  if(s.barco)barquinho(s.x,-.1+sin(t*3)*.05,s.z,s.ang,t);
  if(!serrano()&&molhado())anel(s,s.barco?1.56:.78+.06*cos(t*6),0xbefbf3,-.13,t*.28,14);
  const g=gestos,of=g.oficio,etapa=of?faseForja(of.f):-1;
  let item=ataque?ataque.item:forja>0?'martelo':golpe>0?arma:plano&&catalogo[plano]?.bloco?plano:plano&&sobrevivencia()?s.item:plano?({bloco:'pedra',ponte:'madeira',tocha:'tocha',agua:'agua'})[plano]||'martelo':s.item;
  if(mov.borda)item='';
  if(item==='espada'&&!ataque&&!golpe&&!g.espada)item='';
  if(of?.metal)item=etapa<4?'tenaz':etapa<7?'martelo':etapa===7?'tenaz':etapa===8||of.k==='colete'?'':of.k;
  if(!ataque&&!of){
   if(g.acao?.refeicao)item=g.acao.refeicao.k;
   else if(g.acao?.tipo==='comer')item='lanche';
   else if(g.acao?.tipo==='bau'||g.acao?.tipo==='beber')item='';
   if(g.acao?.tipo==='pescar')item='vara';
   if(g.acao?.tipo==='regar')item='agua'
  }
  const golpeAtual=of?.metal?pulsoMartelo(of.f):golpe>0?sin(PI*golpe/.33):0;
  if(item==='tocha')luz(s.x,s.y+1.62,s.z,0xff9729);
  if(imune>.01&&s.pv<maxPV())brilhar(s.x,s.y+1,s.z,2,0xff8561,.41);
  pontaAtual=null;gestos.pontaVara=null;
  preencher(visor.heroi,()=>pessoa(s.hero,s.x,s.y+(s.barco?1:g.nado)*.064*sin(t*5)-g.nado*.38,s.z,g.rumo,t,passo,s.barco?0:g.vel,golpeAtual,nado&&!golpeAtual&&item!=='vara'?'':item,1,mov.acao?.tipo==='rolar'?rampa(0,1,mov.acao.t/manobras.rolar.tempo):0,protecao(),nado,ataque,g),true);
  visor.heroi.visible=!primeira;
  if(primeira)punho.preparar(t,item);else rastroDaMao(t);
  linhaDePesca(t);
  if(ataque?.recurso)marcaDeExtracao(ataque,t);
  if(!sobrevivencia()&&continental()&&!plano&&!s.sub&&!ataque&&!of&&['machado','picareta'].includes(s.item)){
   const a=vizinho(q=>recursos.includes(q.obj),2.36);
   if(a)for(const d of [-1,1]){
    cubo(a.x+d*.48,a.y+.045,a.z,.038,.041,1,0xfee9a5,14);
    cubo(a.x,a.y+.045,a.z+d*.48,1,.041,.038,0xfee9a5,14)
   }
  }
  if(plano){
   const a=naFrente(),c=valido(a)?0x4dffbd:0xff4330,r=plano==='abrigo'?1.5:.5,h=a.agua?0:a.y+.08;
   for(const d of [-1,1]){
    cubo(a.x+d*r,h,a.z,.084,.09,2*r,c,14);cubo(a.x,h,a.z+d*r,2*r,.09,.084,c,14)
   }
   brilhar(a.x,h+.28,a.z,1.4,c,.61)
  }
  if(s.sub&&!luzes.some(l=>l.d<3))luz(s.x,s.y+2.5,s.z,0x8db5ff,.01);
  if(!s.sub&&!s.dentro)for(let j=0;j<30;j++){
   const x=floor(s.x/12)*12+ruido(j,3)*30-9+cos(j+t*.61),z=floor(s.z/12)*12+ruido(j,5)*30-9+sin(j+t*.83);
   const y=(continental()?cel(x,z).y+.87:1.3)+sin(t+j)*.69;
   if(dist(s,{x,z})<10&&!cel(x,z).agua){
    cubo(x,y,z,.052,.055,.08,0xffe774,14,t,j);
    if(diaAtual<.42)brilhar(x,y,z,.7,0xffcc43,.52)
   }
  }
 },true);
 ambiente(t,diaAtual,s.sub||s.dentro,alvoCam,luzes,horaDaCena());
 horizonte();enquadrarSetores();visor.mostrar();
 if(primeira)punho.mostrar();
 letras()
}
const faiscas=()=>s.selos.filter(i=>i>0&&i<4).length;
function objetivo(){
 if(s.expedicao){
  const tipo=s.expedicao.acesa?'altar':'runa';
  return {dest:locais.find(l=>l.tipo===tipo),txt:tipo==='runa'?'Encontre o selo lateral':'Volte ao altar'}
 }
 if(continental()&&!s.sub&&s.feito[0]){
  const i=proximaVila(),perto=dist(s,centro(i))<17;
  return {dest:s.guia||perto||s.cartas[i]?locais.find(l=>l.i===i&&['arco','farol'].includes(l.tipo)):null,
   txt:s.fim?'Explore os territórios':perto?i===4?'Entre no farol':'Entre no arco':ilhas[i]+' · '+direcao(centro(i))}
 }
 let dest,txt;
 if(s.sub){
  const runa=locais.find(a=>a.tipo==='runa'&&!s.runas[a.id]);
  const voltar=s.selos.includes(localAtual())&&(s.sub!==5||s.fim);
  dest=chefao||runa||locais.find(l=>l.tipo===(voltar?'saida':'altar'));
  txt=chefao?'Vença o guardião':voltar?'Volte à superfície':runa?runa.nome:'Alcance o altar'
 }else if(!s.feito[0]&&s.geracao>=6&&dist(s,centro(0))>15){
  return {dest:s.guia?locais[0]:null,txt:'Porto do Cacau · '+direcao(centro(0))+' · '+natureza[centro(0).b][0]}
 }else if(!s.feito[0]){dest=locais[0];txt='Fale com Seu Edilson'}
 else{
  const i=[1,2,3,4].find(i=>!s.selos.includes(i))||4;
  dest=locais.find(l=>l.i===i&&['arco','farol'].includes(l.tipo));
  txt=s.fim?'Explore as cinco ilhas':(localAtual()===i?'Entre no arco':'Viaje até '+ilhas[i]);
  if(i===4&&localAtual()===4)txt='Entre no farol'
 }
 return {dest,txt}
}
function radar(dest){
 const norte=$('bussola').querySelector('b');
 norte.style.left=50+38*sin(vista.azimute)+'%';norte.style.top=50-38*cos(vista.azimute)+'%';
 norte.style.translate='-50% -50%';
 if(sobrevivencia())return radarCampo();
 const c=$('radar').getContext('2d');
 c.fillStyle=s.sub?'#191d30':'#217e92';c.fillRect(0,0,250,250);c.save();c.translate(125,125);c.rotate(PI/4);c.scale(7,7);c.translate(-s.x,-s.z);
 for(let x=round(s.x)-18;x<=round(s.x)+18;x++)for(let z=round(s.z)-18;z<=round(s.z)+18;z++){
  const a=terreno(x,z);if(a.agua||a.parede)continue;
  c.fillStyle=corCarta(a);
  c.fillRect(x-.5,z-.5,1.12,1.12);
  if(interacoes.includes(a.obj)){c.fillStyle='#17283e';c.fillRect(x-.8,z-.8,1.6,1.6);c.fillStyle=a.obj==='npc'?'#fff3cb':'#66ece5';c.fillRect(x-.5,z-.5,1,1)}
 }
 for(const l of locais)if(dist(l,s)<18&&sinais[l.tipo]&&cel(l.x,l.z).obj===l.tipo){
  c.save();c.translate(l.x,l.z);c.rotate(-PI/4);marcador(c,0,0,l.tipo,1.84);c.restore()
 }
 for(const b of bichos){c.fillStyle='#ff6351';c.fillRect(b.x-.7,b.z-.7,1.4,1.4)}
 c.translate(s.x,s.z);
 if(dest){
  c.save();c.rotate(-atan2(dest.x-s.x,dest.z-s.z));c.translate(0,min(15,dist(dest,s)));c.rotate(.78);
  c.fillStyle='#513522';c.fillRect(-1.48,-1.48,2.96,2.96);c.fillStyle='#ffcd41';c.fillRect(-1,-1,2,2);c.restore()
 }
 c.rotate(-s.ang);c.fillStyle='white';c.strokeStyle='#152736';c.lineWidth=.5;
 c.beginPath();c.moveTo(0,1.75);c.lineTo(-1.28,-1.28);c.lineTo(0,-.79);c.lineTo(1.28,-1.28);c.closePath();c.fill();c.stroke();c.restore()
}
function retrato(){
 const c=$('rosto').getContext('2d');c.clearRect(0,0,144,144);
 function b(x,y,w,h,tom){c.fillStyle=tom;c.fillRect(x,y,w,h)}
 const camisa=['#d14432','#26a293','#7454bd'][s.hero],pele=['#dd915a','#aaa3b7','#eda358'][s.hero];
 b(24,99,96,48,'#233247');b(32,103,80,31,camisa);b(63,119,18,14,'#ffc753');
 b(31,38,82,72,'#39242b');b(36,55,72,51,pele);b(40,62,63,37,s.hero===1?'#d6ced4':'#ffbd75');
 for(const d of [-1,1]){
  b(63+d*20,68,18,16,'#fff4db');b(66+d*18,67,12,17,'#261c28');b(67+d*18,68,5,5,'white');b(60+d*20,60,23,5,'#412933')
 }
 b(63,94,18,4,'#8f3f38');
 if(!s.hero){
  b(8,40,128,15,'#ac5c28');b(8,36,128,12,'#ffda7a');b(33,12,78,27,'#ffcd67');b(40,6,64,8,'#ffe496');b(32,27,80,10,camisa);
  b(91,25,13,13,'#ffb743');b(95,28,7,7,'#21878a')
 }else if(s.hero===1){
  for(const x of [13,96]){b(x,24,35,32,pele);b(x+7,29,21,20,'#e48c87')}b(63,84,18,10,'#39242b');b(67,98,10,8,'white')
 }else{b(22,36,100,16,camisa);b(35,16,74,22,camisa);b(50,4,44,16,camisa);b(23,42,98,6,'#ffba47');b(62,79,37,12,pele)}
}
function hud(){
 const {dest,txt}=objetivo();
 if(mov.destino?.animal){
  const a=s.criacao[mov.destino.animal];
  if(a){mov.destino.x=a.x;mov.destino.z=a.z;mov.destino.nome=tituloAnimal(a)}
  else mov.destino=null
 }
 if(mov.destino&&dist(s,mov.destino)<1.9){mov.destino=null;aviso('Você chegou ao destino')}
 radar(mov.destino||dest);
 const defesa=defesaMetais();
 $('nome').textContent=herois[s.hero];$('nivel').textContent=defesa?'Def. '+defesa+'%':['Palha','Ferro','Aço','Cristal','Maré'][min(protecao(),4)];$('vida').style.width=100*s.pv/maxPV()+'%';
 $('pv').textContent=Math.ceil(s.pv)+' / '+maxPV();$('mana').style.width=s.pm+'%';
 const horaLocal=horaDaCena();
 $('hora').textContent=(horaLocal<6||horaLocal>18?'☾  ':'☀  ')+[floor(horaLocal),floor(horaLocal*60)%60].map(v=>String(v).padStart(2,'0')).join(':');
 if(serrano()&&!s.sub&&!s.dentro){
  const clima=tempoLocal(),noite=horaLocal<6||horaLocal>18;
  $('hora').title=clima.nome+' · '+faseDaLua();
  const simbolo=noite?['●','☽','◑','◕','○','◔','◐','☾'][(dia()+s.seed)%8]:'☀';
  $('hora').textContent=(clima.chuva>.8?'ϟ':clima.chuva>.1?'☂':clima.neve>.1?'❄':simbolo)+' '+$('hora').textContent.slice(-5)
 }
 const tarefa=gestos.oficio;
 document.body.classList.toggle('ocupado',!!tarefa);
 if(tarefa){
  const receita=receitasAnimadas[tarefa.k];
  $('missao').style.setProperty('--andamento',(100*tarefa.f)+'%');
  $('capitulo').textContent=tarefa.produto?nomes[tarefa.produto]:tarefa.metal?'Forja':receita.nome;
  const passos=tarefa.produto&&tarefa.produto!==tarefa.k?
    ({3:['Medir ervas','Misturar a infusão','Envasar'],5:['Alinhar madeira','Serrar cabos','Separar cabos'],6:['Aquecer panela','Temperar','Servir'],7:['Esticar fibras','Fechar costura','Ajustar alças'],8:['Juntar fragmentos','Cravar cobre','Examinar chave']})[tarefa.posto]||['Apoiar peças','Ajustar encaixe','Examinar']:receita?.passos;
  $('objetivo').textContent=tarefa.metal?etapas[faseForja(tarefa.f)]:passos[tarefa.f<.15?0:tarefa.f<.76?1:2]
 }else{
  $('capitulo').textContent=emEnsaio?'Ensaio  ·  '+(cenaAtiva+1)+'/'+cenasDeEnsaio.length:s.sub?ilhas[localAtual()]:s.fim?'Maré de Cacau':s.feito[0]?'Faíscas  '+faiscas()+'/3':'A maré de cacau';
  $('objetivo').textContent=gestos.rebater?'Contra-ataque  ·  J':emEnsaio?cenaAtiva===9?'Arco na vigília  ·  J':cenaAtiva===6?'Luz e marés  ·  24 h em 16 s':'Pausa para escolher outra cena':mov.destino?(mov.destino.nome||'Marca')+' · '+Math.ceil(dist(s,mov.destino))+' blocos':txt;
 }
 if(!tarefa&&continental()){
   const f=formulas[s.fixar];
   if(f)$('objetivo').textContent=nomes[f.k]+' · '+saldo(f);
   $('capitulo').textContent=s.expedicao?.nome||(s.sub?ilhas[localAtual()]:natureza[cel(s.x,s.z).bioma][0]);
  }
 if(livreCampo()&&!tarefa){
  if(serrano()&&!s.dentro&&s.y>4)$('capitulo').textContent+=' · '+round(s.y)+' m';
  if(s.dentro)$('capitulo').textContent=fundos[cel(s.x,s.z).tema]?.[0]||'Subsolo';
  if(!mov.destino&&s.fixar==null){
   if(serrano()&&classe(s.item)==='enxada')$('objetivo').textContent='U · escolher   J · '+nomes[s.cultura];
   else if(s.dentro)$('objetivo').textContent='J · escavar a parede   M · mapa';
   else if(serrano()&&!plano&&!mov.ar&&!molhado()&&!ataque&&dicaBorda())$('objetivo').textContent=dicaBorda();
   else if(serrano()&&s.bolsa.rocha&&!s.bolsa.pedra)$('objetivo').textContent='I · Pedregulho → Pedra';
   else if(!s.slots.slice(0,36).some(Boolean)&&s.geracao<6)$('objetivo').textContent='J · golpear árvore   E · colher';
   else if(s.slots.some(o=>o?.k.startsWith('tronco')))$('objetivo').textContent='I · Grade 2 × 2 → Tábuas'
  }
 }
 $('saciedade').hidden=!continental();
 if(continental()){
  $('saciedade').value=s.fome;
  $('saciedade').title='Saciedade · '+round(s.fome)+'%';
 }
 if(direto()&&!tarefa){
  const dica=livreCampo()&&!mov.destino&&s.fixar==null&&dicaDeExtracao(mov.extracao);
  if(dica)$('objetivo').textContent=dica;
  else $('objetivo').textContent=$('objetivo').textContent.replace('I ·',porToque.matches?'Mochila ·':nomeTecla('e')+' ·').replace('J ·',porToque.matches?'Segure ·':'Clique esquerdo ·').replace('U · escolher',porToque.matches?'Sementes · toque':'Sementes · clique direito')
 }
 const a=proximo=tarefa||direto()?null:contexto();$('acao').hidden=!a;
 if(a){$('acao').innerHTML='<span class="e">'+nomeTecla('e')+'　</span>';$('acao').append(legenda(a))}
 $('chefe').hidden=!chefao;document.body.classList.toggle('duelo',!!chefao);
 if(chefao){$('chefe').firstChild.textContent=chefes[localAtual()]+(innerWidth<541?'  ·  Você '+Math.ceil(s.pv)+' PV':'');$('chefe').querySelector('span span').style.width=100*chefao.hp/chefao.max+'%'}
 $('magia').disabled=magia>0||s.pm<24;for(const k of ['rolar','dash']){
  $(k).disabled=mov[k]>.18||molhado();$(k).style.setProperty('--carga',100*mov[k]/manobras[k].espera+'%')
 }
 $('pular').disabled=molhado();
 if(direto()&&porToque.matches){
  $('puloToque').disabled=$('pular').disabled;
  $('dashToque').disabled=$('dash').disabled;
  $('dashToque').style.setProperty('--carga',$('dash').style.getPropertyValue('--carga'))
 }
 barra();$('obra').classList.toggle('ativo',!!plano);
 $('balde').hidden=!s.balde;
 $('etiqueta').style.display='none'
}

function trocar(i){s.hero=i;retrato();fechar();aviso(herois[i])}
function turma(){
 painel('Turma de Itabuna','<p>Melhore a espada, o colete e as ferramentas na forja. O equipamento acompanha a turma. Use K para a magia.</p>',
 herois.map((n,i)=>[n+'  ·  '+['Peidão sísmico','Drible de esgoto e imunidade','Pão podre e cura'][i],()=>trocar(i)]))
}
function diario(){
 painel('Maré de Cacau','<p>Na festa de Itabuna, Seu Edilson ligou o carro ao farol. Reeis puxou a alavanca de pausa e o mar virou cacau.</p><em>'+objetivo().txt+'</em><p>Recupere as três faíscas em qualquer ordem. Entre nos arcos de pedra a leste das vilas e encontre os guardiões.</p>'+
 [1,2,3,4].map(i=>'<p class="cartao">'+(s.selos.includes(i)?'✓ ':'◇ ')+chefes[i]+' · '+ilhas[i]+'</p>').join('')+
 (s.fim?'<em>'+s.fim+'</em>':''),[...(serrano()?[['Caderno de campo',caderno]]:[]),['Abrir mapa',mapa],['Turma de Itabuna',turma],['Como jogar',ajuda]])
}
function ajuda(){
 if(direto()&&porToque.matches)return painel('Controles de toque',
  '<p><strong>Câmera</strong>　Arraste o cenário para girar. Segure a lupa para alternar entre a vista elevada e a primeira pessoa. Toque rápido para ajustar o zoom. Em primeira pessoa, a cruz central indica o alvo.</p>'+
  '<p><strong>Movimento</strong>　Arraste para andar. Para correr, toque duas vezes e arraste no segundo toque ou leve até a borda. Solte para parar.</p>'+
  '<p><strong>Manobras</strong>　A seta para cima pula ou escala. As setas duplas dão um dash. Toque na seta para baixo para agachar e toque de novo para levantar.</p>'+
  '<p><strong>Exploração</strong>　Toque na espada para atacar. Segure a espada para quebrar o bloco à frente ou segure o próprio bloco. Toque no cenário para colocar um bloco, usar ou interagir.</p>'+
  '<p><strong>Mochila</strong>　Toque no último botão da barra, depois dos nove itens. Na mochila, arraste ingredientes para a grade e toque no resultado.</p>');
 if(direto())return painel('Guia de campo',
  '<p>'+nomeTecla('v')+' · trocar câmera. Arraste com o botão do meio ou Alt e o botão esquerdo para girar. Em primeira pessoa mova o mouse para olhar. Esc libera o cursor. Clique para capturá-lo de novo.</p>'+
  '<p>'+['w','a','s','d'].map(nomeTecla).join(' ')+' · andar　 '+nomeTecla('control')+' · correr　 '+nomeTecla('shift')+' · agachar　 '+nomeTecla(' ')+' · pular ou escalar. Dois toques na tecla de corrida dão impulso e dois na de agachar fazem rolar.</p>'+
  '<p>Segure o clique esquerdo no alvo para golpear. Use o direito para interagir, comer ou colocar na face indicada. Agache para priorizar o bloco. Use a roda para selecionar. '+nomeTecla('q')+' solta uma unidade. Combine com a tecla de corrida para soltar a pilha.</p>'+
  '<p>'+nomeTecla('e')+' abre e fecha a mochila. Arraste para a grade e clique no resultado. Clique direito divide ou deposita uma unidade. Shift transfere ou fabrica em lote.</p>'+
  '<p>'+nomeTecla('m')+' · mapa　 '+nomeTecla('z')+' · zoom　 '+nomeTecla('escape')+' · pausa</p>');
 const guia=serrano()?'<p><strong>Cordilheiras</strong>　Aproxime-se dos recursos para recolher. Corra em direção à borda e pressione '+nomeTecla('l')+' para pular ou escalar. Acima de dois blocos, construa um apoio ou procure outra rota. Se faltar espaço para a cabeça, a escalada é bloqueada.</p><p><strong>Ferramentas</strong>　Só picaretas do nível certo dão minério. Converta pedregulho em pedra na grade. Use a tesoura nas ovelhas com J.</p><p><strong>Lavoura</strong>　Com sementes na mochila e a enxada na mão, escolha a cultura com U e plante na grama com J. Use V perto da água para encher o balde. Vire para a planta e use E para regar ou colher. A chuva também rega. Use a fogueira para cozinhar.</p><p><strong>Criação</strong>　Ofereça alimento a dois adultos da mesma espécie com E. Consulte a dieta no bestiário. Guarde o alimento e use E para escolher um nome ou pedir companhia.</p><p><strong>Viagem</strong>　Marque o retorno num saco de dormir. A pausa dá acesso ao caderno de campo e às opções de som e clima visual.</p>':'';
 painel('Guia da guilda',guia+(sobrevivencia()?'<p><strong>Primeiros passos</strong>　E recolhe o que estiver no chão. Segure J perto de uma árvore. Em I → Grade 2 × 2 faça tábuas, gravetos e bancada. Quatro tábuas formam uma bancada. Use U para preparar o bloco e E para colocar. Use B para desmontar ou escavar o chão. A oeste da vila há uma descida natural. Leve picareta, comida e luz.</p>':'')+'<p><strong>Andar</strong>　WASD, setas ou analógico. Segure Shift ou empurre até a borda para correr. Entre no mar para nadar. Toque no chão para caminhar.</p><p><strong>Interagir</strong>　E ou botão central. A placa junto à casa azul recebe pedidos da guilda. Use a bancada de madeira para forjar.</p><p><strong>Atacar</strong>　Segure J ou a espada para lutar, derrubar árvores, minerar ou pescar perto dos cardumes. K ativa a magia, '+nomeTecla(' ')+' rola e H come bolo.</p><p><strong>Guarda</strong>　F bloqueia. Ao aparar no instante certo, use J para contra-atacar. Segure e solte R para um ataque pesado. X saca ou guarda a espada e C examina a lâmina.</p><p><strong>Construir</strong>　B ou martelo. Aponte o herói e confirme com E ou toque num bloco próximo. B encerra. Use V com o balde na praia e de novo perto da grama.</p><p><strong>Explorar</strong>　M abre o mapa, '+nomeTecla('i')+' abre a mochila, Z muda a câmera. Use o retrato para trocar de herói. Selecione com 1–9 ou a roda. U usa o item. '+nomeTecla(' ')+' rola, '+nomeTecla('q')+' dá um impulso e '+nomeTecla('l')+' salta. Personalize as teclas na pausa.</p>',[['Voltar ao jogo',fechar]])
}
// A sala de ensaios usa um mundo temporário. A simulação e os desenhos
// continuam os do jogo. Uma nova cena começa com o relógio limpo.
const cenasDeEnsaio=['Praça e controles','Corrida pela trilha','Forja da espada','Combate na mina','Extração de ferro','Vigília noturna','Luz e marés  ·  24 h em 16 s','Serrote, balde e moqueca','Passos, capa e impulso','Arco na vigília'];
let cenaAtiva=-1,relogioEnsaio=0,marcasEnsaio=[];
function menuEnsaios(){
 painel('Sala de ensaios','<p>Escolha uma cena. A pausa abre esta lista de novo. Estes ensaios não alteram a sua partida.</p>',
  [...cenasDeEnsaio.map((nome,i)=>[nome,()=>iniciarEnsaio(i)]),
   ['Voltar à partida',()=>{const url=new URL(location.href);url.searchParams.delete('ensaio');location.replace(url.href)}]])
}
function iniciarEnsaio(i){
 fechar();carregar(i===9?2066:1978);cenaAtiva=i;relogioEnsaio=0;marcasEnsaio=[];
 passo=sequencia=0;zoom=i!==0&&i!==6;dimensionar();
 if(i===3||i===4){viajar(0,true);bichos=[]}
 if(i===1){
  s.x=13;s.ang=PI/2;
  tecla.shift=tecla.d=tecla.s=true;
  marcasEnsaio=[[1.5,soltar]]
 }else if(i===2){
  s.x=2;s.z=-1;s.ang=PI;
  s.espada=1;trabalhar(cel(2,-2),'espada')
 }else if(i===3){
  s.x=47;s.z=s.ang=0;
  inimigo(47,2.27,1,false);
  bichos[0].hp=bichos[0].max=85;bichos[0].rec=1.4;
  marcasEnsaio=[.18,.78,1.38].map(t=>[t,()=>atacar()])
 }else if(i===4){
  s.x=2;s.z=7.72;s.ang=0;
  marcasEnsaio=[.12,.78,1.44].map(t=>[t,()=>{const a=cel(2,9);if(a.obj==='ferro')atacar(a)}])
 }else if(i===7){
  const bancada=cel(2,-2);
  s.x=1.04;s.z=-1.34;
  const fazer=k=>{if(!gestos.oficio&&dist(s,bancada)<1.46&&!ataque)trabalhar(bancada,k)};
  fazer('tocha');
  marcasEnsaio=[[3.45,()=>fazer('balde')],[6.45,()=>fazer('bolo')]]
 }else if(i===9){
  s.tempo=305;s.x=14;s.ang=PI/2;escolher(3);
  editar(13,1,'tocha');editar(18,-1,'tocha');
  inimigo(20,0,1,false);bichos[0].noturno=true;
  gestos.proxima=s.tempo+12;
  marcasEnsaio=[[.4,()=>atacar()],[1.34,()=>atacar()]]
 }else if(i===8){
  // Clareira de ensaio, sem tocar nas edições do mundo salvo.
  for(let x=12;x<=30;x++)for(let z=1;z<=7;z++)if(cel(x,z).obj==='arvore')editar(x,z,'');
  s.x=12;s.ang=PI/2;tecla.shift=tecla.s=tecla.d=true;
  marcasEnsaio=[[.4,rolar],[.96,()=>pedir('dash')],[1.33,()=>pedir('pular')],
   [1.98,()=>{tecla.d=tecla.s=false;tecla.a=tecla.w=true}],
   [2.42,()=>pedir('golpe')],[2.82,soltar]]
 }else if(i===5){
  s.tempo=303;s.x=16;s.z=0;s.ang=0;
  inimigo(16,4.1,1,false);bichos[0].noturno=true
 }
 gestos.rumo=s.ang;s.y=altura();antes=performance.now();
 if(i===9)aviso('','area');else if(i!==7)aviso(cenasDeEnsaio[i],'area')
}
function passoEnsaio(dt){
 relogioEnsaio+=dt;
 while(marcasEnsaio.length&&marcasEnsaio[0][0]<=relogioEnsaio)marcasEnsaio.shift()[1]()
}
function pausa(){
 if(emEnsaio)return menuEnsaios();
 salvar();
 painel('Maré de Cacau','<em>Itabuna  ·  Mundo '+s.seed+'</em><p>'+(erroSave?'Armazenamento indisponível neste navegador.':'O progresso fica neste navegador. Cada semente tem seu próprio salvamento. Digite o número de um mundo anterior para voltar.')+'</p><input id="semente" type="number" aria-label="Semente do mundo" min="1" max="99999999" value="'+s.seed+'">',
 [['Continuar',fechar],...(direto()?[[vista.olhos?'Câmera · voltar à vista elevada':'Câmera · entrar em primeira pessoa',()=>{vista.retomar=false;fechar();alternarVista()}],
 ['Restaurar ângulo da câmera',()=>{reiniciarVista();fechar();dimensionar()}]]:[]),...(porToque.matches?[['Posição dos botões',editarPosicoes]]:[]),['Teclas e atalhos',preferencias],['Como jogar',ajuda],
 ['Novo mundo aberto · manter este salvo',novoMundo],['Minhas partidas',escolherMundo],...(serrano()?[['Caderno de campo',caderno],['Ambiente e conforto',conforto]]:[]),['Alcance · '+(s.distancia||34)+' blocos',()=>{s.distancia=({34:18,18:24,24:34})[s.distancia||34];dimensionar();pausa()}],['Sala de ensaios',()=>{
  if(erroSave)return aviso('Salve a partida antes de sair');
  const url=new URL(location.href);url.searchParams.set('ensaio','1');location.assign(url.href)
 }],[s.mudo?'Ativar efeitos sonoros':'Silenciar efeitos',()=>{s.mudo=!s.mudo;salvar();pausa()}],['Sortear semente',()=>{$('semente').value=1+floor(Math.random()*99999998)}],['Abrir mundo da semente',()=>{
  const n=Number($('semente').value);if(n>0&&n<1e8&&Number.isInteger(n)){fechar();carregar(n)}else $('semente').reportValidity()
 }]])
}
function aproximar(){
 zoom=!zoom;
 if(!emPrimeira())return dimensionar();
 $('lupa').setAttribute('aria-pressed',zoom);
 vista.lente={inicio:vista.perspectiva.fov,fim:s.ajustes.campoVisao*(zoom?.68:1),t:0}
}
// Nas duas perspectivas, testar caixas das colunas jogáveis em vez de
// triangular todas as instâncias da floresta a cada movimento do mouse.
const direto=()=>s?.geracao>=6;
const ponteiro={x:0,y:0,ativo:false,px:0,py:0},toques={};
const miraRaio=new T.Raycaster(),caixaMira=new T.Box3(),pontoMira=new T.Vector3();
const bordaMira=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry()),new T.LineBasicMaterial({color:0xffefac}));
bordaMira.visible=false;cena.add(bordaMira);
function apontar(e){
 const r=tela.getBoundingClientRect();
 ponteiro.x=(e.clientX-r.left)*2/r.width-1;ponteiro.y=1-(e.clientY-r.top)*2/r.height;ponteiro.ativo=true
}
function passagemDaMao(a,y){
 const n=Math.ceil(dist(s,a)*8);
 for(let i=1;i<n;i++){
  const t=i/n,q=cel(mix(s.x,a.x,t),mix(s.z,a.z,t));
  if(q.x===round(a.x)&&q.z===round(a.z)||q.x===round(s.x)&&q.z===round(s.z))continue;
  const piso=q.agua?(q.leito??q.y):q.y;
  if(q.parede||piso+(q.obj==='arvore'||q.obj==='abrir'&&!q.aberta?2:q.construcao&&!q.camadas?1:0)>mix(s.y+1.38,y,t)+.03)return false
 }
 return true
}
function apontado(){
 bordaMira.visible=false;
 if(!direto()||!ponteiro.ativo&&!emPrimeira()||$('painel').open)return;
 if(emPrimeira())orientarVista();
 miraRaio.setFromCamera(emPrimeira()?centroDaMira:ponteiro,cam);
 let alvo,perto=Infinity;
 function testar(a,y,h,l=1,criatura=false){
  const {x,z}=a;
  caixaMira.min.set(x-l/2,y,z-l/2);caixaMira.max.set(x+l/2,y+h,z+l/2);
  if(!miraRaio.ray.intersectBox(caixaMira,pontoMira))return;
  const d=pontoMira.distanceToSquared(miraRaio.ray.origin);if(d>=perto)return;
  perto=d;
  const p=pontoMira,dx=abs(p.x-x)>l/2-.0001?Math.sign(p.x-x):0,dz=!dx&&abs(p.z-z)>l/2-.0001?Math.sign(p.z-z):0;
  alvo={a,criatura,dx,dz,y:p.y,base:y};
  bordaMira.position.set(x,y+h/2,z);bordaMira.scale.set(l+.012,h+.012,l+.012)
 }
 for(let x=round(s.x)-3;x<=round(s.x)+3;x++)for(let z=round(s.z)-3;z<=round(s.z)+3;z++){
  const a=cel(x,z);
  if(a.parede){testar(a,s.y,2.3);continue}
  if(a.agua)continue;
  if(a.obj||a.construcao&&!a.camadas||a.coleta)testar(a,a.y,a.obj==='arvore'?2.5:a.obj==='npc'||a.obj==='abrir'?1.8:a.obj||a.construcao?1:.32,a.obj==='arvore'?.74:a.coleta&&!a.obj?.57:1);
  if(a.camadas){
   const base=a.piso??a.y-a.camadas;
   for(let i=0;i<a.camadas;i++)testar(a,base+i,min(1,a.y-base-i))
  }else testar(a,a.y-1,1)
 }
 for(const lista of s.dentro?[]:s.sub?[bichos]:[bichos,fauna])for(const b of lista)if(dist(b,s)<2.8)testar(b,cel(b.x,b.z).y,b.boss?2.5:1.34,.91,true);
 if(!alvo||dist(s,alvo.a)>(alvo.criatura?2.76:2.44)||abs(alvo.y-s.y)>3||!passagemDaMao(alvo.a,alvo.y))return;
 if(!alvo.criatura&&recursos.includes(alvo.a.obj)&&dist(s,alvo.a)>alcanceExtracao(ferramentaAtual()))return;
 bordaMira.visible=!alvo.criatura;
 return alvo
}
// A borda, as fraturas e a dica usam a mesma coluna. Nunca consultar
// o minério por trás da primeira parede, nem além de uma galeria aberta.
function alvoDeExtracao(m){
 if(!m||m.criatura||!livreCampo())return;
 const a=m.a;
 if(a.camadas&&m.base<a.y-1.01)return;
 if(a.parede){
  if(!s.dentro||dist(s,a)>=1.6)return;
  const g=camada(s.x,s.z);
  if(abs(g.x-a.x)+abs(g.z-a.z)!==1||g.aberta||g.parede)return;
  const t=terreno(a.x,a.z);
  if(!t.grota&&!t.agua&&!t.local&&t.y-g.y>=2.64)return {...a,y:g.y,obj:'veio',material:paredeMineral(a.x,a.z,g.y,g.tema)};
  return
 }
 if(a.construcao||recursos.includes(a.obj)||a.obj==='veio'||a.obj==='solo')return a;
 if(!a.obj&&!a.coleta)return soloAlvo(a)
}
function dicaDeExtracao(a){
 if(molhado()||mov.borda||s.item==='arco'||classe(s.item)==='enxada')return;
 const inicio=!s.dentro&&!s.feito[0]&&!s.slots.slice(0,36).some(Boolean)&&dist(s,centro(0))>18;
 if(!a){
  if(inicio&&!ataque&&!dicaBorda()){
   if(proximosDoSolo().some(q=>!q.esperar&&dist(q,s)<3))return 'Aproxime-se para recolher';
   return 'Procure uma árvore para obter madeira'
  }
  return
 }
 const r=regraBloco(a),t=ferramentaAtual();
 const arvore=a.obj==='arvore',k=a.construcao||a.material||a.obj;
 const nome=arvore?matas[especie(a)][0]:nomes[k==='ferro'?'ferroBruto':k];
 if(!nome)return;
 const resto=s.fraturas[idCasa(a.x,a.z)+':'+a.obj];
 if(!resto&&!inicio&&!ataque?.recurso&&(a.construcao||a.obj==='solo'&&r.manual))return;
 if(dist(s,a)>alcanceExtracao(t)||abs(a.y-s.y)>2.32)return nome+' · Chegue mais perto';
 if(!podeExtrair(r,t))return nome+' · Sem coleta · Use '+ferramentaMinima(r).toLowerCase();
 if(resto>0)return nome+' · '+floor(100*(1-resto/r.resistencia))+'%';
 return nome+' · '+(porToque.matches?'Segure':'Segure o clique esquerdo')+' para '+(arvore?'cortar':a.obj==='solo'&&r.manual?'cavar':'quebrar')
}
function baterNaMira(){
 if(ataque||recarga>0||mov.borda||mov.acao||$('painel').open)return;
 const m=apontado(),a=m?.a;
 if(a)encarar(a);
 if(s.item==='arco'&&s.slots[s.slot]?.hp)return atacar(null,true,m?.criatura?a:null);
 if(a&&!m.criatura&&livreCampo()){
  if(a.camadas&&m.base<a.y-1.01)return aviso('Remova primeiro a camada superior');
  if(a.parede){
   const v=faceGaleria();if(v&&v.x===a.x&&v.z===a.z)return atacar(v,true)
  }else if(a.construcao||recursos.includes(a.obj))return atacar(a,true);
  else if(!a.obj){
   if(['tesoura','espada'].includes(classe(s.item))&&trabalhoRural(a))return;
   const solo=soloAlvo(a);if(solo)return atacar(solo,true)
  }
 }
 atacar(null,true,m?.criatura?a:null)
}
function usarNaMira(agachar){
 if(mov.borda||mov.acao||$('painel').open)return;
 const m=apontado(),a=m?.a,k=s.item,bloco=catalogo[k]?.bloco||k==='tocha';
 if(a)encarar(a);
 if(m?.criatura){
  if(fauna.includes(a)&&!s.sub){
   const b=manejo(a);
   if(b)return agir(b);
   if(bestiario[a.tipo]?.[3])return agir({obj:'coleta',b:a})
  }
  return
 }
 if((s.barco||molhado())&&k!=='balde')return agir();
 if(a&&!(bloco&&agachar)){
  if(interacoes.includes(a.obj)||['estacao','abrir','canteiro','pouso'].includes(a.obj))return agir(a);
  if(a.coleta&&!a.construcao&&!a.obj&&!bloco)return apanhar(a)
 }
 if(bloco){
  if(!a||a.parede||a.obj==='estacao'&&!agachar)return;
  const q=cel(a.x+m.dx,a.z+m.dz);
  if((m.dx||m.dz)&&abs(q.y-m.base)>.05)return;
  if(!passagemDaMao(q,q.y+.5))return;
  plano=k;try{instalar(q,agachar)}finally{plano=''}
  return
 }
 if(k==='agua'&&a&&!a.obj){
  plano='agua';try{if(valido(a))colocar(a)}finally{plano=''}
  return
 }
 if(k==='semente'&&a&&!agachar&&!a.obj&&!a.local&&!a.construcao&&!a.parede&&dist(s,a)<2.38&&abs(a.y-s.y)<1.1&&
   (s.dentro?s.cultura==='fungo'&&!a.aberta:s.cultura!=='fungo'&&a.tipo==='grama'&&!a.grota?.aberta)){
  semear(a);gesto('obra',.49,a);somCurto('encaixe');salvar();return
 }
 if(a&&classe(k)==='enxada'&&!ataque&&trabalhoRural(a))return;
 if(k==='arco')return;
 if(k==='semente'||k==='balde'||nutricao[k]||k==='garrafa'||k==='elixir')return usar()
}
function descartar(i,tudo){
 const o=s.slots[i];if(!o)return;
 const n=tudo?o.n:1;
 novoDrop(s,o.k,n,true,o);if(!(o.n-=n))s.slots[i]=null;
 sincronizar();barra();salvar()
}
function teclaDireta(e){
 const k=teclaReal(e);
 if(!k||e.altKey||e.metaKey||captura)return;
 if($('painel').open){
  if($('mesaDireta')&&(k==='e'||k==='q'))e.preventDefault();
  if($('mesaDireta')&&k==='control')tecla.control=true;
  if(!e.repeat&&k==='e'&&$('mesaDireta'))fechar();
  else if(!e.repeat&&k==='q'&&$('mesaDireta'))mesaTecla(modificadorPilha(e));
  else if(!e.repeat&&k==='m'&&$('carta'))fechar();
  return
 }
 e.preventDefault();
 if(e.repeat)return;
 tecla[k]=true;
 if(k==='control'||k==='shift'){
  if(e.timeStamp-toques[k]<265){pedir(k==='control'?'dash':'rolar');delete toques[k]}else toques[k]=e.timeStamp
 }else if(k===' ')pedir('pular');
 else if(k==='v')alternarVista();
 else if(k==='e')mochila();
 else if(k==='q')descartar(s.slot,modificadorPilha(e));
 else if(/^[1-9]$/.test(k))escolher(+k-1);
 else if(['escape','m','z','r','f','x','c','k'].includes(k))comandos[k]()
}
let esperaToque,dedoMundo=null;
function cancelarClique(){
 vista.arraste=null;dedoMundo=null;clearTimeout(esperaToque);esperaToque=null;pressionado=false
}
tela.addEventListener('pointermove',e=>{
 if(!direto()||$('painel').open||arrastarVista(e)||emPrimeira())return;
 if(!acaoPad&&(e.pointerType!=='touch'||dedoMundo===e.pointerId))apontar(e)
});
tela.oncontextmenu=e=>e.preventDefault();
function iniciarClique(e){
 e.preventDefault();if($('painel').open||dedoMundo!==null||vista.arraste)return;
 if(e.button===1||e.button===0&&e.altKey){if(!document.pointerLockElement)iniciarGiro(e);return}
 if(acaoPad)return;
 if(emPrimeira()&&e.pointerType==='mouse'&&!porToque.matches&&!document.pointerLockElement&&tela.requestPointerLock&&!vista.semCaptura){
  prenderMouse();return
 }
 apontar(e);
 if(e.pointerType!=='touch'&&!document.pointerLockElement)tela.setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'){
  iniciarGiro(e);dedoMundo=e.pointerId;esperaToque=setTimeout(()=>{esperaToque=null;pressionado=true;baterNaMira()},270)
 }else if(e.button===0){pressionado=true;baterNaMira()}
 else if(e.button===2)usarNaMira(agachado()||nomeFisico('shift')==='shift'&&e.shiftKey)
}
tela.onpointerup=e=>{
 if(e.pointerId===vista.arraste?.id)vista.arraste=null;
 if(e.pointerType==='touch'&&e.pointerId!==dedoMundo)return;
 dedoMundo=null;
 if(esperaToque){clearTimeout(esperaToque);esperaToque=null;usarNaMira(agachado())}
 pressionado=false
};
tela.onpointercancel=tela.onlostpointercapture=e=>{
 if(e.pointerId===vista.arraste?.id)vista.arraste=null;
 if(e.pointerType==='touch'&&e.pointerId!==dedoMundo)return;
 dedoMundo=null;clearTimeout(esperaToque);esperaToque=null;pressionado=false
};
tela.onpointerleave=()=>{if(!pressionado)ponteiro.ativo=false};

function soltar(){
 suspenderVista();soltarAcao();agacharPad(false);
 dedoMundo=null;clearTimeout(esperaToque);esperaToque=null;ponteiro.ativo=false;delete toques.shift;delete toques.control;
 if(mov){mov.fila=null;mov.vx=mov.vz=0}
 gestos.carga=gestos.guarda=0;tecla={};recolherDirecional();pressionado=false;alvoToque=null
}
const comandos={r:carregarGolpe,f:proteger,c:examinar,x:guardar,e:()=>agir(),k:feitico,' ':rolar,h:recuperar,m:mapa,i:mochila,b:construir,v:regar,z:aproximar,q:()=>pedir('dash'),l:()=>pedir('pular'),u:usar,escape:pausa};
addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return;
 if(direto())return teclaDireta(e);
 if($('painel').open&&!e.repeat&&!captura&&((teclaReal(e)==='i'&&$('inventario'))||(teclaReal(e)==='m'&&$('carta')))){fechar();return}
 if($('painel').open||e.ctrlKey&&!inverso.control||e.metaKey||e.altKey)return;
 const k=teclaReal(e);if(!k)return;
 if(/^[1-9]$/.test(k)){if(!e.repeat)escolher(+k-1);return}
 e.preventDefault();
 tecla[k]=true;if(!e.repeat){if(k==='j')pedir('golpe');else comandos[k]?.()}
});
addEventListener('keyup',e=>{const k=teclaReal(e);delete tecla[k];if(k==='r')soltarGolpe()});
addEventListener('resize',dimensionar);addEventListener('pagehide',salvar);addEventListener('blur',soltar);
$('painel').oncancel=e=>{e.preventDefault();fechar()};
$('acao').onclick=()=>agir();$('missao').onclick=diario;$('bussola').onclick=mapa;$('perfil').onclick=turma;
// Gravações em 16 × 16 dos quatro comandos de navegação.
const gravados={
 mapa:`<path fill="#ffdc8d" d="M1 4H3V3H5V2H7V3H9V4H11V3H13V2H15V13H13V14H11V15H9V14H7V13H5V14H3V15H1Z"/>
 <path fill="#fff2bc" d="M2 5H4V4H6V12H4V13H2ZM11 5H13V4H14V12H13V13H11Z"/>
 <path fill="#70af64" d="M2 6H5V7H6V9H4V11H2ZM11 10H14V12H11Z"/>
 <path fill="#3c90a1" d="M6 4H7V6H9V9H8V12H10V14H9V13H7V9H8V7H6Z"/>
 <path fill="#be4126" d="M10 5H11V6H12V5H13V6H12V7H13V8H12V7H11V8H10V7H11V6H10Z"/>`,
 bolsa:`<path fill="#ffdf88" d="M5 1H11V4H13V6H15V14H13V15H3V14H1V6H3V4H5ZM7 3V4H9V3Z" fill-rule="evenodd"/>
 <path fill="#7a3825" d="M3 5H13V8H14V13H12V14H4V13H2V8H3Z"/>
 <path fill="#de7434" d="M4 5H12V8H4ZM4 10H12V13H4Z"/>
 <path fill="#f9ac4f" d="M4 5H12V6H4ZM4 10H12V11H4Z"/>
 <path fill="#fff4ae" d="M7 8H9V11H7Z"/>`,
 lupa:`<path fill="#fff0b5" d="M4 1H10V2H12V4H13V10H12V11H13V12H14V13H15V15H13V14H12V13H11V12H10V13H4V12H2V10H1V4H2V2H4Z"/>
 <path fill="#1f566b" d="M4 3H10V4H11V10H10V11H4V10H3V4H4Z"/>
 <path fill="#36a6ae" d="M4 4H10V5H9V7H7V9H5V10H4Z"/>
 <path fill="#fffae5" d="M4 6H10V8H4Z"/><path class="mais" fill="#fffae5" d="M6 4H8V10H6Z"/>`,
 pausa:`<path fill="#e7a851" d="M3 3H7V14H3ZM10 3H14V14H10Z"/>
 <path fill="#fff0bd" d="M2 2H6V13H2ZM9 2H13V13H9Z"/>
 <path fill="#fffcdf" d="M2 2H6V4H2ZM9 2H13V4H9Z"/>`
};
const icones={
 guarda:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM12 3V21M4 9H20',
 forte:'M13 2L5 13H11L8 22L20 9H14L17 2Z',
 obra:'M3 20L12 10L15 13L6 22ZM7 5Q13 0 19 7L17 9L21 12L18 15L11 8L7 9Z',
 balde:'M4 9H20L18 21H6ZM6 9V7A6 6 0 1 1 18 7V9M5 15H19',
 bolo:'M4 10L11 5L21 10V20H4ZM4 10H21M4 15H21M12 5V2',
 dash:'M2 6H11M2 12H8M2 18H11M10 9L14 12L10 15M14 4L22 12L14 20',
 pular:'M4 12L12 4L20 12M12 4V18M5 21H19',
 rolar:'M19 6A9 9 0 1 0 20 16M20 2V8H14M16 12L10 8V16Z',
 magia:'M12 1L15 9L22 12L15 15L12 23L9 15L2 12L9 9ZM19 2V6M17 4H21',
 golpe:'M7 14L17 3L22 2L21 7L10 17ZM4 12L12 20M8 16L3 21M2 20L4 22'
};
for(const [id,k,n] of [['mapa','m'],['bolsa','i'],['lupa','z'],['pausa','escape'],['bolo','h','Comer bolo'],['obra','b','Construir'],['balde','v','Usar balde'],['guarda','f','Bloquear'],['forte','r','Carregar golpe'],['rolar',' ','Rolar'],['dash','q','Dash'],['pular','l','Saltar ou escalar'],['magia','k','Magia'],['golpe','j','Atacar ou coletar']]){
 const a=$(id)||document.createElement('button');
 if(n){a.id=id;a.title=n;$(['rolar','magia','golpe','dash','pular'].includes(id)?'luta':'atalhos').append(a)}
 a.setAttribute('aria-label',a.title);
 a.innerHTML=gravados[id]?'<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+gravados[id]+'</svg>':'<svg viewBox="0 0 24 24" stroke="'+(id==='magia'?'#72f5ff':'#ffde99')+'" stroke-width="1.7" fill="#ffdc981c" stroke-linecap="round" stroke-linejoin="round"><path d="'+icones[id]+'"/></svg>'+(n?'<kbd>'+(k===' '?'Espaço':k.toUpperCase())+'</kbd>':'');
 if(k==='j'){
  a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);pressionado=true;pedir('golpe')};
  a.onlostpointercapture=()=>pressionado=false;a.onclick=e=>{if(!e.detail)pedir('golpe')}
 }else if(k==='r'){a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);carregarGolpe()};a.onpointerup=soltarGolpe;a.onpointercancel=()=>gestos.carga=0}else a.onclick=comandos[k]
}
const pad=$('direcional'),manopla=pad.querySelector('span'),porToque=matchMedia('(pointer:coarse)');
let dedoPad=null,basePad,ultimoToquePad=null,corridaPad=false,agachadoPad=false;
const agachado=()=>direto()&&(tecla.shift||agachadoPad);
const correndoNoPad=()=>corridaPad&&!!(joy.x||joy.y)||hypot(joy.x,joy.y)>.87;
function indicarRitmo(){
 pad.classList.toggle('cautela',agachadoPad);
 pad.classList.toggle('correndo',!agachadoPad&&(corridaPad||correndoNoPad()))
}
function agacharPad(sim){
 agachadoPad=sim;
 if(sim){corridaPad=false;ultimoToquePad=null}
 $('baixoToque').setAttribute('aria-pressed',sim);indicarRitmo()
}
function recolherDirecional(e){
 if(e&&e.pointerId!==dedoPad)return;
 const id=dedoPad;
 // Só um toque curto, sem arraste, pode iniciar a sequência dupla.
 const breve=e?.type==='pointerup'&&!basePad.comando&&!basePad.arrastou&&e.timeStamp-basePad.inicio<=230;
 ultimoToquePad=breve&&!corridaPad?e.timeStamp:null;
 // Aceitar também dois toques no centro seguidos de um arraste.
 corridaPad=!!(breve&&basePad.duplo&&!joy.x&&!joy.y);
 dedoPad=null;joy={x:0,y:0};
 if(id!==null&&pad.hasPointerCapture(id))pad.releasePointerCapture(id);
 manopla.style.transform='';
 delete pad.dataset.rumo;
 pad.classList.remove('movendo');indicarRitmo()
}
pad.onpointerdown=e=>{
 if(dedoPad!==null||e.button!==0||$('painel').open)return;
 e.preventDefault();dedoPad=e.pointerId;
 const r=pad.getBoundingClientRect();
 const duplo=ultimoToquePad!==null&&e.timeStamp-ultimoToquePad<=300;
 ultimoToquePad=null;
 if(duplo){agacharPad(false);corridaPad=true}
 basePad={duplo,inicio:e.timeStamp,x0:e.clientX,y0:e.clientY,x:r.left+r.width/2,y:r.top+r.height/2,curso:(pad.clientWidth-manopla.offsetWidth)/2-4};
 pad.setPointerCapture(dedoPad);pad.classList.add('movendo');pad.onpointermove(e)
};
pad.onpointermove=e=>{
 if(e.pointerId!==dedoPad)return;
 if(hypot(e.clientX-basePad.x0,e.clientY-basePad.y0)>12)basePad.arrastou=true;
 const x=e.clientX-basePad.x,y=e.clientY-basePad.y;
 // Curso quadrado para o polegar. Normalizar a direção separadamente
 // mantém a velocidade diagonal igual à dos quatro eixos.
 const maior=max(abs(x),abs(y)),curso=basePad.curso;
 const forca=limita((maior/curso-.16)/.84,0,1);
 const escala=forca/max(1,hypot(x,y)),desvio=forca*curso/max(1,maior);
 joy={x:x*escala,y:y*escala};
 manopla.style.transform='translate('+round(x*desvio)+'px,'+round(y*desvio)+'px)';
 const horizontal=abs(x)>maior*.41?(x<0?'esquerda':'direita'):'';
 const vertical=abs(y)>maior*.41?(y<0?'cima':'baixo'):'';
 const rumo=forca?horizontal+' '+vertical:'';
 if(pad.dataset.rumo!==rumo)pad.dataset.rumo=rumo;
 indicarRitmo()
};
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=recolherDirecional;
addEventListener('resize',()=>recolherDirecional());
pad.oncontextmenu=e=>e.preventDefault();
tela.onpointerdown=e=>{
 if(direto())return iniciarClique(e);
 if(mov.borda)return;
 const ray=new T.Raycaster(),p=new T.Vector3();
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-s.y),p);
 let a=cel(p.x,p.z);
 if(continental()&&!s.dentro){
  // A primeira superfície visível ao longo do raio tem prioridade sobre o plano dos pés.
  const v=new T.Vector3();
  for(let h=s.y+4;h>=s.y-4;h-=.06){
   ray.ray.at((h-ray.ray.origin.y)/ray.ray.direction.y,v);
   const q=cel(v.x,v.z);
   if(h<=(q.agua?0:q.y)+.02){a=q;break}
  }
 }
 if(plano){const frente=naFrente();return colocar(frente.camadas&&dist(a,frente)<frente.camadas*.97?frente:a)}
 if(dist(s,a)<2.36){
  if(livreCampo()&&a.coleta&&dist(s,a)<1.7)return apanhar(a);
  if(interacoes.includes(a.obj)||a.obj==='abrir'||a.obj==='canteiro'||a.obj==='pouso')return agir(a);
  if(recursos.includes(a.obj))return atacar(a)
 }
 alvoToque=a
};
let antes=performance.now();
function frame(agora){
 musicaDoLugar();
 const dt=min(.15,max(0,(agora-antes)*.001));antes=agora;
 if(!$('painel').open&&!document.hidden){
  controlePad();
  atualizarLente(dt);
  for(let resto=dt;resto>0;resto-=.03){
   const passoTempo=min(.03,resto);
   if(emEnsaio)passoEnsaio(passoTempo);
   atualizar(passoTempo)
  }
  desenhar(s.tempo);
  if(s.tempo>=tempoHUD){hud();tempoHUD=s.tempo+.1}
 }
 if($('painel').open&&mesaAtiva&&!document.hidden)passoDaMesa(dt,agora);
 if($('painel').open&&$('armazem')&&gestos.tampa&&!gestos.tampa.abriu){
  desenhar(s.tempo);gestos.tampa.abriu=anguloTampa(gestos.tampa.k)>=1
 }
 if($('painel').open&&interlocutor&&!document.hidden)desenhar(s.tempo+.27*sin(agora*.004));
 requestAnimationFrame(frame)
}


let botoesPad=[];
function configurarEntradas(){
 iniciarPreferencias();instalarVista();
 tela.addEventListener('wheel',e=>{
  if(!$('painel').open&&e.deltaY){e.preventDefault();escolher((s.slot+9+Math.sign(e.deltaY))%9)}
 },{passive:false})
}
function controlePad(){
 let pad;try{pad=navigator.getGamepads?.()[0]}catch{return}
 if(!pad)return;
 const b=pad.buttons.map(o=>o.pressed);
 for(const i of [4,5])if(b[i]&&!botoesPad[i])escolher((s.slot+(i===4?8:1))%9);
 botoesPad=b
}


const sinais={recanto:['?','#ffc055'],estacao:['⚒','#ffb684'],guilda:['G','#ffd078'],bancada:['B','#ffa568'],tenda:['F','#ffb2b6'],arco:['M','#d8bbff'],
 memoria:['✦','#ffe670'],farol:['★','#fff3b8'],bau:['▣','#fdc073'],saida:['↑','#9dfcef'],runa:['◆','#db9cff'],
 altar:['★','#ff986a'],abrigo:['⌂','#9dfcef'],mesa:['B','#ffa568'],lagoa:['≈','#75e8ff'],marca:['+','#ffd859']};
function corCarta(a){
 if(a.bioma!=null&&!a.agua&&a.tipo!=='trilha'&&a.obj!=='arvore'&&a.obj!=='ponte')return '#'+natureza[a.bioma][1].toString(16).padStart(6,'0');
 if(a.agua)return a.y>-.7?'#419ba4':'#20677b';
 if(a.parede)return '#1e2a3f';
 if(s.sub)return a.obj==='ferro'?'#d58d69':a.obj==='cristal'?'#72fffa':'#786d82';
 if(a.obj==='arvore')return ['#347452','#19634d','#ad502f','#22525b','#90416b'][a.i];
 if(a.obj==='pedra'||a.obj==='ferro')return '#899b89';
 if(a.obj==='ponte'||a.tipo==='trilha')return '#ffdc98';
 if(a.tipo==='areia')return '#e5b877';
 if(a.y>1.2)return ['#a6c571','#7bbf87','#ebb458','#8dbfb2','#cbc371'][a.i];
 return ['#80ae69','#59996b','#d18747','#589496','#b69c65'][a.i]
}
function marcador(c,x,y,t,r){
 const [letra,tom]=sinais[t];c.save();c.translate(x,y);c.scale(r/12,r/12);
 c.fillStyle='#172638';c.fillRect(-12,-12,24,24);
 c.fillStyle=tom;c.fillRect(-10,-10,20,20);
 c.fillStyle='#102237';c.font='900 17px monospace';c.textAlign='center';c.fillText(letra,0,6);c.restore()
}
function mapa(i=localAtual()){
 if(sobrevivencia())return cartaCampo();
 if(continental()&&!s.sub)return atlas();
 if(!Number.isInteger(i))i=localAtual();
 const mina=!!s.sub,x0=mina?22:i*passoIlha,z0=0;
 const pontos=locais.filter(l=>l.i===i&&sinais[l.tipo]&&cel(l.x,l.z).obj===l.tipo);
 if(!mina&&lagoas[i])pontos.push({...lagoas[i],tipo:'lagoa',nome:'Lagoa de pesca'});
 const op=ilhas.map((n,i)=>[(s.selos.includes(i)?'✓  ':'')+n+'  ·  '+(!s.portos.includes(i)?'Viaje pelo mar':'Voltar à vila'),()=>viajar(i),s.portos.includes(i)&&!chefao]);
 if(mina)op.unshift(['Sair da mina',()=>viajar(localAtual(),false,true),!chefao]);
 op.push(['Escolher semente ou voltar a outro mundo',pausa]);
 painel(s.expedicao?.nome||(mina?'Galerias de '+ilhas[i]:ilhas[i]),'<section id="carta"><div><canvas id="ilha" width="584" height="584"></canvas></div>'+
  '<div class="legenda"><strong>SEMENTE '+s.seed+'　·　DIA '+dia()+'</strong><p>Marque um ponto no mapa ou escolha um lugar. O losango no radar guia você até lá.</p><div id="lugares"></div></div></section>'+
  (mina?'':'<canvas id="arquipelago" width="1140" height="222" aria-label="Escolha uma ilha"></canvas><p>Toque numa ilha acima para ampliar. Siga a estrada para leste e use E na água para navegar. Desembarque com E perto da praia.</p>')+
  '<div id="mundos"></div>',op);
 function pintar(el,u,raio,tam){
  const c=el.getContext('2d');c.imageSmoothingEnabled=false;
  const x=v=>el.width/2+(v-u)*tam,y=v=>el.height/2+v*tam;
  const h=floor(el.height/2/tam);
  for(let z=-h;z<=h;z++)for(let a=u-raio;a<=u+raio;a++){
   const q=terreno(a,z);c.fillStyle=corCarta(q);c.fillRect(x(a)-tam/2,y(z)-tam/2,tam+.5,tam+.5)
  }
  if(el.id==='ilha'){
   for(const l of pontos)marcador(c,x(l.x),y(l.z),l.tipo,14);
   if(mov.destino)marcador(c,x(mov.destino.x),y(mov.destino.z),'marca',16);
   c.fillStyle='#112e48';c.fillRect(12,12,37,47);c.fillStyle='#ffe0a1';c.font='bold 24px monospace';c.fillText('N',23,49);c.fillText('↑',23,30)
  }else{
   for(let j=0;j<5;j++){
    const px=x(j*passoIlha);
    c.fillStyle=j===i?'#ffda81':'#102e43';c.fillRect(px-94,175,188,35);
    c.fillStyle=j===i?'#172637':'#fff4cf';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText(ilhas[j],px,199,182)
   }
  }
  c.save();c.translate(x(s.x),y(s.z));c.rotate(-s.ang);
  c.fillStyle='#fff';c.lineWidth=4;c.strokeStyle='#0e2033';c.beginPath();c.moveTo(0,14);c.lineTo(10,-10);c.lineTo(0,-6);c.lineTo(-10,-10);c.closePath();c.stroke();c.fill();c.restore()
 }
 function apontar(p){
  mov.destino=p;fechar();aviso(p?'Destino · '+(p.nome||chave(p.x,p.z)):'Rota da missão')
 }
 pintar($('ilha'),x0,37,8);
 $('ilha').onclick=e=>{
  const r=e.target.getBoundingClientRect();
  const p={x:round((e.clientX-r.left)/r.width*73-36.5+x0),z:round((e.clientY-r.top)/r.height*73-36.5+z0)};
  apontar(maisPerto(pontos,1.88,p)||p)
 };
 function botao(id,n,fn){
  const b=document.createElement('button');b.textContent=n;b.onclick=fn;$(id).append(b);return b
 }
 for(const p of pontos){
  const b=botao('lugares',sinais[p.tipo][0]+'　'+p.nome,()=>apontar(p));b.style.color=sinais[p.tipo][1]
 }
 botao('lugares','◆　Seguir missão',()=>apontar(null));
 if(mina)return;
 pintar($('arquipelago'),152,191,3);
 $('arquipelago').onclick=e=>{const r=e.target.getBoundingClientRect();mapa(min(4,floor(5*(e.clientX-r.left)/r.width)))};
 if(!emEnsaio&&!chefao&&!erroSave){
  const abrir=n=>{salvar();if(erroSave)return;fechar();carregar(n);mapa()};
  botao('mundos','Novo mundo aberto · manter o atual salvo',()=>{
   let n;do n=1+floor(Math.random()*99999998);while(localStorage.getItem(prefixo+n));abrir(n)
  });
  try{
   for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefixo)&&Number.isInteger(+k.slice(prefixo.length)))){
    const n=+k.slice(prefixo.length);if(n&&n!==s.seed)botao('mundos','Retomar '+n,()=>abrir(n))
   }
  }catch{}
 }
}
const saciedade=document.createElement('meter');saciedade.id='saciedade';saciedade.max=100;saciedade.low=30;saciedade.optimum=100;saciedade.title='Saciedade';$('mana').parentElement.after(saciedade);
configurarEntradas();carregar();frame(performance.now());
if(emEnsaio)menuEnsaios();

function novoMundo(){
 salvar();if(erroSave)return;
 let n;do n=1+floor(Math.random()*99999998);while(localStorage.getItem(prefixo+n));
 fechar();carregar(n);hud()
}
function proximaVila(){return [1,2,3,4].find(i=>!s.selos.includes(i))||4}
function direcao(p){
 return ['N','NE','L','SE','S','SO','O','NO'][(round(4*atan2(p.x-s.x,s.z-p.z)/PI)+8)%8]
}
function rumor(i=s.geracao>=6&&!s.feito[0]?0:proximaVila()){
 const p=centro(i),d=dist(s,p);
 if(s.geracao>=6&&d>=16){
  const sinais=[];
  for(let j=1;j<24;j++){
   const g=geografia(round(mix(s.x,p.x,j/24)),round(mix(s.z,p.z,j/24)));
   if(!sinais.includes(g.b))sinais.push(g.b)
  }
  const paisagem=sinais.find(b=>[7,8,11,22,10,9,18].includes(b)&&b!==p.b);
  return 'Procure '+ilhas[i]+' a '+direcao(p)+', na região de '+natureza[p.b][0]+'.'+(paisagem!=null?' Em linha reta, o caminho cruza '+natureza[paisagem][0]+'.':'')
 }
 return d<16?'Na vila de '+ilhas[i]+', procure a passagem a leste da praça.':
 ilhas[i]+' fica a '+direcao(p)+', a uns '+round(d/10)*10+' blocos. Observe o relevo e siga a bússola. A vila fica em '+natureza[cel(p.x,p.z).bioma][0]+'.'
}
function atlas(amplo=false){
 const b=natureza[cel(s.x,s.z).bioma],i=proximaVila();
 const op=[[amplo?'Ver arredores':'Ver região',()=>atlas(!amplo)],[s.guia?'Desligar guia':'Ativar guia da missão',()=>{s.guia=!s.guia;mov.destino=null;fechar()}]];
 for(const j of s.portos)op.push(['Voltar a '+ilhas[j],()=>viajar(j)]);
 op.unshift(['Procurar praia',()=>orientar(10)],['Procurar gruta',()=>orientar(-1)]);
 op.push(['Mundos e sementes',pausa]);
 painel(b[0]+' · '+chave(s.x,s.z),'<section id="carta"><div><canvas id="ilha" width="584" height="584"></canvas></div><div class="legenda"><strong>SEMENTE '+s.seed+' · PERIGO '+b[4]+'/5</strong><p>'+rumor(i)+'</p><p>Norte acima · Toque no mapa para marcar.</p><div id="lugares"></div></div></section>',op);
 const el=$('ilha'),c=el.getContext('2d'),esc=amplo?4:1,px=4/esc,x=round(s.x),z=round(s.z);
 for(let u=-73;u<73;u++)for(let v=-73;v<73;v++){
  const a=x+u*esc,d=z+v*esc;
  if(!amplo)c.fillStyle=corCarta(terreno(a,d));
  else{
   const g=geografia(a,d);
   c.fillStyle='#'+natureza[g.b][1].toString(16).padStart(6,'0')
  }
  c.fillRect(292+4*u,292+4*v,4,4)
 }
 const X=p=>292+(p.x-x)*px,Z=p=>292+(p.z-z)*px;
 if(amplo){
  c.fillStyle='#edc586';
  for(const [k,e] of estradas)if(!e.d){const [a,b]=k.split(',');c.fillRect(292+(a-x)*px,292+(b-z)*px,2,2)}
 }
 const destinos=locais.filter(l=>(sinais[l.tipo]||l.tipo==='npc')&&(dist(s,l)<25||l.tipo==='arco'||l.tipo==='farol')&&(dist(s,l)<25||s.guia||s.cartas[l.i]||s.portos.includes(l.i)));
 for(const p of visitasAtivas)if(dist(p,s)<32||s.descobertas[p.k])destinos.push({...p,tipo:'recanto'});
 const marcar=p=>{mov.destino=p;fechar()};
 for(const p of destinos.sort((a,b)=>dist(s,a)-dist(s,b))){
  if((amplo&&dist(s,p)>26)||(!amplo&&p.tipo!=='estacao'&&p.tipo!=='npc'))marcador(c,X(p),Z(p),p.tipo==='npc'?'marca':p.tipo,9);
  const el=document.createElement('button');el.textContent=p.nome+' · '+round(dist(s,p))+' '+direcao(p);
  el.onclick=()=>marcar(p);$('lugares').append(el)
 }
 marcador(c,292,292,'marca',11);
 el.onclick=e=>{
  const r=el.getBoundingClientRect();
  const p={x:x+round(((e.clientX-r.left)/r.width-.5)*584/px),z:z+round(((e.clientY-r.top)/r.height-.5)*584/px)};
  marcar(maisPerto(destinos,10/px,p)||p)
 }
}

function escolherMundo(){
 const op=[];
 try{
  for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefixo)&&Number.isInteger(+k.slice(prefixo.length)))){
   const n=+k.slice(prefixo.length);if(!n)continue;
   const p=lerPartida(localStorage[k],n)||lerPartida(localStorage[k+'.anterior'],n);
   if(p?.seed===n)op.push([(n===s.seed?'◆ ':'')+(p.geracao>=10?'Chapadas':p.geracao===9?'Jazidas':p.geracao===8?'Vales':p.geracao>=6?'Interior':p.geracao===5?'Cordilheiras':p.geracao===4?'Sobrevivência':p.geracao===3?'Continentes':'Clássico')+' · '+n+' · Dia '+(1+floor(p.tempo/360)),()=>{fechar();carregar(n);hud()}])
  }
 }catch{aviso('Armazenamento indisponível')}
 painel('Minhas partidas','<p>Cada mundo guarda sua mochila, construções e jornada neste navegador.</p>',[['Novo mundo aberto',novoMundo],...op,['Voltar',pausa]])
}
function orientar(tipo){
 const gruta=tipo===-1,alvos=[],x=round(s.x),z=round(s.z);
 if(gruta){
  for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){
   const p=distrito(floor(x/48)+u,floor(z/48)+v);
   if(p&&p.tipo===4)alvos.push(p)
  }
 }else for(let r=3;r<=360&&!alvos.length;r+=3)for(let i=0;i<96;i++){
  const a=i*PI/48,u=x+round(r*sin(a)),v=z+round(r*cos(a));
  if(geografia(u,v).b!==tipo)continue;
  const q=terreno(u,v);if(!q.obj&&q.bioma===tipo&&!q.agua)alvos.push({x:u,z:v,nome:natureza[tipo][0]})
 }
 const p=maisPerto(alvos,510);
 if(!p)return painel('Cartografia','<p>Sem registros nesta região. Tente em outra vila.</p>',[['Voltar',mapa]]);
 mov.destino=p;fechar();aviso(p.nome+' · '+direcao(p)+' · '+round(dist(p,s))+' blocos')
}
