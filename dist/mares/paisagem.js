// Cenários em curvas vetoriais, com ateliê de formas compartilhado pelas construções.
const Paisagem=(()=>{
  const {sin,cos,PI,floor}=Math;
  const paletas=[
    ['#18473e','#347943','#76b742','#c7e85a','#73432f','#a7653c'],
    ['#144445','#237866','#55b963','#a8e774','#553345','#995961'],
    ['#803238','#b74323','#fa8735','#ffd660','#653139','#a34537'],
    ['#36345f','#495c8a','#729bbe','#b8f2e5','#3b3551','#63537b'],
    ['#642959','#9c3b7a','#e8759e','#ffd6a5','#432643','#794163']
  ];
  function sorte(n){const v=sin(n*12.9898+7.152)*43758.5453;return v-floor(v)}
  function oval(c,x,y,w,h,cor){
    c.fillStyle=cor;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill();
  }
  function ret(c,x,y,w,h,cor){c.fillStyle=cor;c.fillRect(x,y,w,h)}
  function linha(c,x,y,dx,dy,cor,r=1){
    c.lineCap='round';c.strokeStyle=cor;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
  }
  function luz(c,x,y,r,cor){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cor);g.addColorStop(1,cor.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function pincel(c){
    c.lineJoin='round';c.lineCap='round';
    function pintar(tr,f,l,w=1.6){
      if(f){c.fillStyle=f;c.fill(tr)}
      if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(tr)}
    }
    function q(d,...p){pintar(typeof d==='string'?new Path2D(d):d,...p)}
    function o(x,y,a,b,...p){const tr=new Path2D();tr.ellipse(x,y,a,b,0,0,PI*2);pintar(tr,...p)}
    function r(x,y,w,h,k,...p){const tr=new Path2D();tr.roundRect(x,y,w,h,k);pintar(tr,...p)}
    function g(y,z,...cores){const tr=c.createLinearGradient(0,y,0,z);cores.forEach((a,i)=>tr.addColorStop(i/(cores.length-1),a));return tr}
    return {q,o,r,g};
  }
  return {ret,oval,linha,luz,sorte,pincel,paletas};
})();
