/* Cartoon balloons positioned in the empty sky, outside the actors' action area. */
(() => {
'use strict';const viewport=document.getElementById('gameViewport'),canvas=document.getElementById('gameCanvas'),normal=document.getElementById('dialogBox'),film=document.querySelector('.cinematic-caption');if(!viewport||!canvas||!normal)return;
let controls=document.getElementById('dialogControls');
if(!controls){controls=document.createElement('div');controls.id='dialogControls';controls.className='speech-controls';controls.hidden=true;viewport.append(controls);}
let next=document.getElementById('dialogNext');
if(!next){next=document.createElement('button');next.id='dialogNext';next.className='primary-btn';next.textContent='Próximo';controls.append(next);}
next.type='button';next.setAttribute('aria-label','Avançar ou concluir a conversa');
const close=document.createElement('button');close.id='dialogClose';close.type='button';close.className='dialog-close';close.textContent='Fechar · Esc';close.setAttribute('aria-label','Fechar a conversa sem confirmar ações');controls.prepend(close);
const style=document.createElement('style');style.id='dialogue-controls-style';style.textContent=`
#gameShell #dialogControls{gap:8px;right:max(12px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));max-width:calc(100% - 24px);flex-wrap:nowrap;z-index:39}
#gameShell #dialogControls button{min-width:0;min-height:42px;max-width:100%;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#gameShell #dialogControls #dialogClose{min-width:88px;padding:5px 10px;background:#e7ddbc;color:#796142;border-color:#9a8059;font:10px Space,Arial,sans-serif}
#gameShell #dialogControls #dialogNext{min-width:min(180px,calc(100vw - 140px));max-width:calc(100vw - 140px);padding:5px 12px;white-space:normal;text-align:center;font-size:8px;line-height:1.5}
@media(orientation:landscape) and (max-height:360px){#gameShell #dialogControls button{min-height:38px}#gameShell #dialogControls #dialogNext{font-size:7px}}
`;document.head.append(style);
// Finish the tap on the original button before replacing the dialogue with the
// next screen. Otherwise a synthesized click can land on its newly exposed controls.
function bindControl(button,activate){
  button.addEventListener('touchend',event=>{
    if(!event.cancelable)return;
    event.preventDefault();
    const touch=event.changedTouches[0];
    if(!event.touches.length&&touch&&button.contains(document.elementFromPoint(touch.clientX,touch.clientY)))activate();
  },{passive:false});
  button.addEventListener('click',event=>{event.preventDefault();activate();});
  button.addEventListener('contextmenu',event=>event.preventDefault());
}
bindControl(next,()=>window.Game?.advanceDialogue?.());bindControl(close,()=>window.Game?.closeDialogue?.(false));
let prior='';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function bounds(){const v=viewport.getBoundingClientRect(),r=canvas.getBoundingClientRect(),contain=getComputedStyle(canvas).objectFit==='contain',scale=contain?Math.min(r.width/960,r.height/540):r.width/960,w=960*scale,h=540*scale;return{v,scale,ox:r.left-v.left+(r.width-w)/2,oy:r.top-v.top+(r.height-h)/2};}
function position(el,anchor,cinematic){
 const b=bounds(),vw=b.v.width,vh=b.v.height;
 const leftGutter=Math.max(0,b.ox),rightGutter=Math.max(0,vw-b.ox-960*b.scale);
 const onLeft=(anchor.x??480)<480,gutter=onLeft?leftGutter:rightGutter;
 // Short landscape screens have roomy side margins. Use those for the balloon
 // so even the tallest boss keeps its face and animation completely visible.
 const sideBalloon=cinematic&&vh<280&&gutter>=200;
 const wanted=(anchor.width||380)*b.scale;
 const width=sideBalloon?Math.min(230,gutter-18):clamp(wanted,Math.min(210,vw-24),Math.min(370,vw*.67));
 el.dataset.placement=sideBalloon?(onLeft?'gutter-left':'gutter-right'):'sky';
 el.style.width=Math.round(width)+'px';el.style.maxWidth='calc(100% - 24px)';
 el.style.left='0px';el.style.top='0px';el.style.bottom='auto';el.style.right='auto';
 const h=el.getBoundingClientRect().height;
 let x=sideBalloon?(onLeft?leftGutter/2:vw-rightGutter/2):b.ox+(anchor.x??480)*b.scale;
 let y=cinematic?b.oy+(anchor.y??65)*b.scale:b.oy+(anchor.y??330)*b.scale-h-18;
 const header=cinematic?document.querySelector('.cinematic-heading')?.getBoundingClientRect().height||20:0;
 const controlsSpace=cinematic?47:Math.max(47,controls.getBoundingClientRect().height+22);
 if(cinematic&&b.oy>30)y=Math.max(header+22,b.oy-h-12);
 y=clamp(y,cinematic?header+18:10,Math.max(12,vh-h-controlsSpace));
 x=clamp(x,8+width/2,vw-8-width/2);
 el.style.left=Math.round(x-width/2)+'px';el.style.top=Math.round(y)+'px';
 const speakerX=b.ox+(anchor.speakerX??anchor.x??480)*b.scale;
 const speakerY=b.oy+(anchor.speakerY??300)*b.scale;
 el.style.setProperty('--tail-left',Math.round(clamp(speakerX-(x-width/2),20,width-20))+'px');
 el.style.setProperty('--tail-top',Math.round(clamp(speakerY-y,20,h-20))+'px');
 el.dataset.tail=anchor.tail||(speakerX<x?'left':'right');el.dataset.speaker=anchor.type||anchor.speaker||'';
}
function tick(){if(window.Campanha2?.aberto?.()||window.MotorCampanha?.aberto?.()||window.Fliperama?.isOpen?.()){requestAnimationFrame(tick);return;} /* a Campanha 2 tem as falas dela: não trabalha à toa */const state=window.Game?.getDialogueView?.()||window.Game?.getState?.();if(state){const active=!!state.dialog&&!state.paused&&!state.cutscene;normal.hidden=!active;controls.hidden=!active;if(active){const a=window.Game.getDialogueAnchor?.()||{x:480,y:300,speakerX:480};position(normal,a,false);}if(film&&state.cutscene&&!state.paused){const a=window.Cinematics?.anchor?.(state.cutscene)||{x:300,y:65,width:400,speakerX:300};position(film,a,true);}const key=(active?'d':'')+(state.cutscene&&!state.paused?'c':'');if(key!==prior){prior=key;viewport.classList.toggle('has-speech',!!key);}}else{normal.hidden=true;controls.hidden=true;}requestAnimationFrame(tick);}requestAnimationFrame(tick);
})();

/* O MESMO balão de conversa da campanha 1 (a mesma caixa, o nome, a setinha e os botões Fechar/Próximo) para as
   campanhas do motor novo (Ilhéus, Origens). O CSS do #dialogBox da C1 é copiado trocando os ids por classes.
   BalaoC1.criar(raiz, seletorRaiz, canvas, {proximo, fechar}) → {mostrar({nome, texto, ultimo, anchor}), esconder()} */
(()=>{if(window.BalaoC1)return;const css=new Set();
 const TROCA=[[/#dialogBox/g,'.c1f-box'],[/#dialogName/g,'.c1f-nome'],[/#dialogText/g,'.c1f-texto'],[/#dialogNext/g,'.c1f-prox'],[/#dialogClose/g,'.c1f-fechar'],[/#dialogControls/g,'.c1f-ctrl']];
 const QUER=/speech-bubble|dialog-box|dialog-top|#dialog(Box|Name|Text|Next|Close|Controls)|speech-controls|dialog-close/;
 function copiar(sel){if(css.has(sel))return;css.add(sel);let txt='';
  const troca=x=>{let y=x.replace(/#gameShell(?![\w-])/g,sel);for(const [a,b] of TROCA)y=y.replace(a,b);return y;};
  const regra=r=>{if(r.selectorText!==undefined){if(!QUER.test(r.selectorText)||/cinematic/.test(r.selectorText))return '';const parts=r.selectorText.split(',').map(p=>p.trim()).filter(p=>QUER.test(p)&&!/cinematic/.test(p)).map(p=>{const q=troca(p);return q.startsWith(sel)?q:sel+' '+q;});return parts.length?parts.join(',')+'{'+r.style.cssText+'}\n':'';}
   if(r.cssRules&&r.conditionText!==undefined){const d=[...r.cssRules].map(regra).join('');return d?'@media '+r.conditionText+'{'+d+'}\n':'';}return '';};
  for(const sheet of document.styleSheets){try{for(const r of sheet.cssRules)txt+=regra(r);}catch{}}
  txt+=sel+' .c1f-box{position:absolute;z-index:6}'+sel+' .c1f-ctrl{position:absolute;display:flex;z-index:6}'+sel+' .c1f-box[hidden],'+sel+' .c1f-ctrl[hidden]{display:none!important}';
  const st=document.createElement('style');st.textContent=txt;document.head.append(st);}
 function criar(raiz,sel,canvas,acoes={}){copiar(sel);
  const box=document.createElement('div');box.className='dialog-box speech-bubble c1f-box';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Conversa');
  box.innerHTML='<div class="dialog-top"><b class="c1f-nome"></b></div><p class="c1f-texto" aria-live="polite"></p>';
  const ctrl=document.createElement('div');ctrl.className='speech-controls c1f-ctrl';ctrl.hidden=true;
  const fechar=document.createElement('button');fechar.type='button';fechar.className='dialog-close c1f-fechar';fechar.textContent='Fechar · Esc';
  const prox=document.createElement('button');prox.type='button';prox.className='primary-btn c1f-prox';prox.textContent='Próximo  ↵';ctrl.append(fechar,prox);
  const liga=(b,f)=>{b.addEventListener('touchend',e=>{if(!e.cancelable)return;e.preventDefault();e.stopPropagation();f?.();},{passive:false});b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();f?.();});b.addEventListener('pointerdown',e=>e.stopPropagation());};
  liga(prox,()=>acoes.proximo?.());liga(fechar,()=>acoes.fechar?.());
  raiz.append(box,ctrl);let ultimo='';
  function limites(){const v=raiz.getBoundingClientRect(),r=canvas.getBoundingClientRect(),fit=getComputedStyle(canvas).objectFit,k=fit==='cover'?Math.max(r.width/960,r.height/540):fit==='contain'?Math.min(r.width/960,r.height/540):r.width/960,w=960*k,h=540*k;const pos=getComputedStyle(canvas).objectPosition.split(' ');const py=parseFloat(pos[1]);const fy=isNaN(py)?.5:py/100;return{v,scale:k,ox:r.left-v.left+(r.width-w)/2,oy:r.top-v.top+(r.height-h)*fy};}
  function posicionar(a){const b=limites(),vw=b.v.width,vh=b.v.height,width=Math.max(Math.min(210,vw-24),Math.min(380*b.scale,370,vw*.67));
   box.dataset.placement='sky';box.style.width=Math.round(width)+'px';box.style.maxWidth='calc(100% - 24px)';box.style.left='0px';box.style.top='0px';box.style.bottom='auto';box.style.right='auto';
   const h=box.getBoundingClientRect().height,cs=Math.max(47,ctrl.getBoundingClientRect().height+22);let x=b.ox+(a.x??480)*b.scale,y=b.oy+(a.y??330)*b.scale-h-18;
   y=Math.max(10,Math.min(y,Math.max(12,vh-h-cs)));x=Math.max(8+width/2,Math.min(x,vw-8-width/2));box.style.left=Math.round(x-width/2)+'px';box.style.top=Math.round(y)+'px';
   const sx=b.ox+(a.speakerX??a.x??480)*b.scale,sy=b.oy+(a.speakerY??300)*b.scale;box.style.setProperty('--tail-left',Math.round(Math.max(20,Math.min(sx-(x-width/2),width-20)))+'px');box.style.setProperty('--tail-top',Math.round(Math.max(20,Math.min(sy-y,h-20)))+'px');box.dataset.tail=a.tail||(sx<x?'left':'right');box.dataset.speaker=a.type||'';
   ctrl.style.right='max(12px,env(safe-area-inset-right))';ctrl.style.bottom='max(8px,env(safe-area-inset-bottom))';}
  return{mostrar(o){const chave=o.nome+'\u0001'+o.texto+'\u0001'+!!o.ultimo;if(chave!==ultimo){ultimo=chave;box.querySelector('.c1f-nome').textContent=o.nome||'';box.querySelector('.c1f-texto').textContent=o.texto||'';prox.textContent=o.ultimo?'Concluir  ↵':'Próximo  ↵';}box.hidden=false;ctrl.hidden=false;posicionar(o.anchor||{});},
   esconder(){if(!box.hidden||!ctrl.hidden){box.hidden=true;ctrl.hidden=true;ultimo='';}},el:box};}
 window.BalaoC1=Object.freeze({criar});})();
