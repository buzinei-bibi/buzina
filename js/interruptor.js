/* Interruptor de tema: uma pista em pixel art dentro de uma cápsula, com uma lente de vidro que desliza.
   Vermelho = noite, com a lente na esquerda; roxo = dia, com a lente na direita. A Carlinha dirige para o lado livre e troca de cor.
   Uso: Interruptor(botao, aoTrocar) devolve {ir(claro, semAnimar)}. */
window.Interruptor=(function(){
'use strict';
var AW=48,AH=20,PX=2;                                   /* cena em pixels de arte; cada um vale 2 px de tela */
var W=AW*PX,H=AH*PX,R=18;                               /* tamanho interno e raio da lente (px de tela) */
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
var CARRO=['CC......CCCCC.....','.C....CCOPOPCC....','.CCCCCCCOOOOCCCC..','CCCCCCCCCCCCCCCCCC','CVCCCCCCCCCCCCCCFF','EEPPPEEEEEEEPPPEEE','..PAP.......PAP...','..PPP.......PPP...'];
var CORES=[
  {ceu:['#14040a','#26060d','#430a13'],astro:'#ff5a45',astro2:'#ffc2a3',predio:'#0c0305',janela:'#ffb454',pista:'#1d1012',faixa:'#e60c19',C:'#f01522',E:'#8a0610',O:'#fff',P:'#050203',V:'#ff8a5c',F:'#ffe9b0',A:'#b9a5a3'},
  {ceu:['#b9a2ff','#cdbcff','#e6dcff'],astro:'#fff6d8',astro2:'#ffffff',predio:'#8f6ce6',janela:'#d9ccff',pista:'#4d2f96',faixa:'#f1ebff',C:'#782bf1',E:'#4a15a8',O:'#fff',P:'#1d0d40',V:'#ff7ab8',F:'#ffffff',A:'#d8ccf5'}];
var PREDIOS=[[0,7],[5,4],[9,9],[14,5],[19,8],[24,4],[28,7],[33,10],[38,5],[42,8]];
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
function tela(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}

/* Desenha a cena de um tema (0 vermelho, 1 roxo) e devolve os pixels. */
function cena(g,tema,t,s){
  var c=CORES[tema],r=function(cor,x,y,w,h){g.fillStyle=cor;g.fillRect(Math.round(x),Math.round(y),w,h)};
  r(c.ceu[0],0,0,AW,6);r(c.ceu[1],0,6,AW,4);r(c.ceu[2],0,10,AW,6);
  for(var i=0;i<AW;i+=2){r(c.ceu[1],i,5,1,1);r(c.ceu[2],i+1,9,1,1)}
  var ax=tema?38:9;                                     /* sol ou lua atrás da posição de descanso da lente */
  r(c.astro,ax-3,4,7,5);r(c.astro,ax-2,3,5,7);r(c.astro2,ax-1,4,3,3);
  if(tema){[[17,3],[32,5],[44,2]].forEach(function(n,k){var x=(n[0]+s*(.8+k*.3))%(AW+10)-6;r('#fff',x,n[1],6,1);r('#fff',x+1,n[1]-1,3,1)})}
  else [[3,2],[11,4],[18,1],[24,3],[30,2],[46,3]].forEach(function(n,k){if(Math.sin(s*2+k*2.1)>-.5)r(k%2?'#ffd9cf':'#ff8a7a',n[0],n[1],1,1)});
  PREDIOS.forEach(function(p,k){r(c.predio,p[0],15-p[1],5,p[1]);
    for(var y=0;y<p[1]-1;y+=2)for(var x=0;x<2;x++)if((k*7+y*3+x*5)%4<2)r(c.janela,p[0]+1+x*2,16-p[1]+y,1,1)});
  r(c.pista,0,15,AW,5);
  var cx=28-t*25,desl=Math.round(cx*2);
  for(i=-6;i<AW+6;i+=6)r(c.faixa,i-((desl%6)+6)%6+6,18,3,1);
  CARRO.forEach(function(l,y){for(var x=0;x<l.length;x++)if(l[x]!=='.')r(c[l[x]],cx+17-x,9+y,1,1)});
  r(c.A,cx+4-(desl%2),15,1,1);r(c.A,cx+14-(desl%2),15,1,1);
  if(!tema){g.globalAlpha=.5;for(var y=0;y<4;y++)for(var x=0;x<8+y;x++)if((x+y)%2===0)r('#ffd98a',cx-1-x,13+y,1,1);g.globalAlpha=1}
  return g.getImageData(0,0,AW,AH).data;
}

return function(btn,aoTrocar){
  var cv=btn.querySelector('canvas'),ctx=cv.getContext('2d'),REDUZ=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ga=tela(AW,AH).getContext('2d',{willReadFrequently:true}),gb=tela(AW,AH).getContext('2d',{willReadFrequently:true});
  var t=0,de=0,para=0,t0=-1,DUR=850,img=null,dpr=0,vis=true,ultimo=0,arrasto=null;

  function desenhar(s){
    var d=Math.min(3,Math.max(1,Math.round(devicePixelRatio||1)));
    if(d!==dpr){dpr=d;cv.width=W*d;cv.height=H*d;img=ctx.createImageData(W*d,H*d)}
    var a=cena(ga,0,t,s),b=cena(gb,1,t,s),o=img.data,w=W*d,h=H*d,lx=2+R+(W-4-2*R)*t,ly=H/2,p=0;
    var ac=[230+(120-230)*t,30+(43-30)*t,30+(241-30)*t];
    for(var y=0;y<h;y++)for(var x=0;x<w;x++,p+=4){
      var X=(x+.5)/d,Y=(y+.5)/d,u=(X-lx)/R,v=(Y-ly)/R,q=u*u+v*v,dentro=q<1,sx=X,sy=Y;
      if(dentro){var m=.52+.5*q*q;sx=lx+u*R*m;sy=ly+v*R*m}     /* centro ampliado, borda curva */
      var i=clamp(sx/PX|0,0,AW-1),j=clamp(sy/PX|0,0,AH-1),k=(j*AW+i)*4,by=(BAYER[(j&3)*4+(i&3)]+.5)/16;
      /* O tema novo aparece em pontilhado, da esquerda para a direita, junto com a lente. */
      var f=t*1.7-i/AW*.7,f1=f>by?b:a,r=f1[k],g=f1[k+1],z=f1[k+2];
      if(dentro){
        var luz=clamp(1.15-Math.hypot(u+.3,v+.35)*.8,0,1);
        if(luz*.55>by){r+=(ac[0]-r)*.5;g+=(ac[1]-g)*.5;z+=(ac[2]-z)*.5}
        var e=Math.pow(q,5),br=Math.exp(-((u+.34)*(u+.34)*9+(v+.46)*(v+.46)*26))*.95+Math.pow(q,9)*.4*clamp(-v-u*.3+.25,0,1),esc=1-e*.45;
        r=r*esc+255*br;g=g*esc+255*br;z=z*esc+255*br;
      }else{var sb=Math.hypot(X-lx,Y-ly-1.5)-R;if(sb<5){var n=.45+.55*clamp(sb/5,0,1);r*=n;g*=n;z*=n}}
      o[p]=r;o[p+1]=g;o[p+2]=z;o[p+3]=255;
    }
    ctx.putImageData(img,0,0);
  }
  function quadro(now){
    requestAnimationFrame(quadro);
    if(!vis)return;
    if(t0>=0){var u=Math.min(1,(now-t0)/DUR),k=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;t=de+(para-de)*k;if(u>=1)t0=-1}
    else if(!arrasto&&(REDUZ||now-ultimo<125))return;     /* parado: 8 quadros por segundo bastam para estrelas e nuvens */
    ultimo=now;desenhar(now/1000);
  }
  function ir(claro,semAnimar){
    para=claro?1:0;btn.setAttribute('aria-checked',!!claro);
    if(semAnimar||REDUZ){t=para;t0=-1;desenhar(performance.now()/1000)}else{de=t;t0=performance.now()}
  }
  /* Clique alterna; arrastar leva a lente e ela encaixa no lado mais próximo. */
  btn.addEventListener('pointerdown',function(e){if(e.button)return;arrasto={x:e.clientX,t:t,moveu:false};btn.setPointerCapture(e.pointerId)});
  btn.addEventListener('pointermove',function(e){if(!arrasto)return;var dx=e.clientX-arrasto.x;if(Math.abs(dx)>4)arrasto.moveu=true;
    if(arrasto.moveu){t0=-1;t=clamp(arrasto.t+dx/(W-4-2*R),0,1)}});
  function soltar(cancelado){if(!arrasto)return;var m=arrasto.moveu;arrasto=null;if(!m)return;
    btn.dataset.arrastou='1';setTimeout(function(){delete btn.dataset.arrastou},0);
    var claro=cancelado?para===1:t>.5;if(claro!==(para===1))aoTrocar();else ir(claro)}
  btn.addEventListener('pointerup',function(){soltar(false)});btn.addEventListener('pointercancel',function(){soltar(true)});
  btn.addEventListener('click',function(){if(!btn.dataset.arrastou)aoTrocar()});
  new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(btn);
  requestAnimationFrame(quadro);
  return{ir:ir};
};
})();
