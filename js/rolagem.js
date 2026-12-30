/* ==========================================================================
   Cenas que prendem na tela enquanto a página rola (anel de cartões do sobre mim, que abre numa grade,
   roda das skills e carrossel dos projetos).
   Com "reduzir movimento" ligado, nada disso é criado e o site segue normal.
   ========================================================================== */
(function(){
'use strict';
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))}, lerp=function(a,b,t){return a+(b-a)*t}, sai=function(t){return 1-Math.pow(1-t,3)};
var root=document.documentElement,vh=innerHeight;

/* suave 0..1; passo(): anda de 0 a n-1 desacelerando em cada número (tempo de ler), sem nunca parar: a rolagem sempre mexe algo. */
var macio=function(t){t=clamp(t,0,1);return t*t*(3-2*t)};
function passo(p,n){var t=clamp(p*(n-.84)-.08,0,n-1),k=Math.floor(t),f=t-k;return k+lerp(f,macio(f),.72)}
function novo(classe,html){var e=document.createElement('div');e.className=classe;if(html)e.innerHTML=html;return e}

/* ========================= Sobre mim: a rolagem gira o anel cartão por cartão e depois o abre aos poucos numa grade; subindo, faz o caminho de volta ========================= */
/* A grade é o layout de verdade (CSS); o anel é só a animação de chegada, calculada antes e entregue à placa de vídeo.
   A tela segura enquanto a rolagem conduz a volta e a abertura. No celular é uma pilha: cada cartão sobe e cobre o anterior.
   Em telas médias os cartões entram direto na grade. */
var about=$('.about'),anel=novo('anel','<div class="anel__palco"><ul class="anel__roda"></ul></div>'),aRoda=$('.anel__roda',anel),cartoes=[];
(function(){
  var cria=function(rotulo){var li=document.createElement('li');li.className='anel__c is-in';if(rotulo){var s=document.createElement('span');s.className='lbl';s.textContent=rotulo;li.appendChild(s)}return li};
  var ways=$$('.ways li',about).map(function(e){var li=cria('como eu trabalho');li.appendChild($('h3',e));li.appendChild($('p',e));return li});
  var faz=$$('.deliver li',about).map(function(e){var li=cria('o que eu entrego'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=$('span',e).textContent;p.textContent=$('em',e).textContent;li.appendChild(h);li.appendChild(p);return li});
  var forma=$$('.b-edu,.b-now',about).map(function(e){var li=cria('');while(e.firstChild)li.appendChild(e.firstChild);e.remove();return li});
  cartoes=ways.concat(forma,faz);cartoes.forEach(function(c){aRoda.appendChild(c)});
  $$('.about__blk',about).forEach(function(e){e.remove()});
  var baixo=novo('bento');baixo.appendChild($('.b-he4rt',about));about.classList.add('about--anel');about.appendChild(anel);anel.firstChild.appendChild(baixo);$$('.bento',about).forEach(function(e){if(!e.children.length)e.remove()});$('.b-he4rt',baixo).classList.add('is-in');   /* a comunidade anda junto com os cartões: a distância é sempre a mesma */
})();
var aAnim=[],aAberto=false,aP=0,aCurso=1,aTopo=0,aPilha=false,MIL=1000,aPalco=$('.anel__palco',anel);
function medirAnel(){
  var cabe=root.clientWidth>=1100&&vh>=600;
  aAnim.forEach(function(a){a.cancel()});aAnim=[];
  if(aPilha!==(aPilha=innerWidth<=760)&&!aPilha){aRoda.style.height='';cartoes.forEach(function(c){c.style.cssText=''})}
  anel.classList.toggle('anel--pilha',aPilha);if(aPilha)return medirPilha();
  anel.classList.toggle('anel--preso',cabe);anel.classList.toggle('anel--gira',cabe&&!aAberto);
  var alto=aPalco.offsetHeight;aCurso=vh*1.3;aTopo=Math.max(84,(vh-alto)/2+30);aPalco.style.perspectiveOrigin='50% '+aRoda.offsetHeight/2+'px';
  aPalco.style.top=aTopo+'px';anel.style.height=cabe?alto+aCurso+'px':'';
  if(!cabe)return;
  var passoX=cartoes[1].offsetLeft-cartoes[0].offsetLeft,desceY=(cartoes[5].offsetTop-cartoes[0].offsetTop)/2,R=passoX/2/Math.tan(Math.PI/10),zAnel=1400-1400/clamp(1.28-(740-vh)*.004,.9,1.28)-R;   /* tela baixa: anel menor, para as duas fileiras caberem */
  var GIRA=.52,N=300,op={duration:MIL,easing:'linear',fill:'both'},kr=[],kc=cartoes.map(function(){return[]});
  for(var i=0;i<=N;i++){
    var t=i/N,u=10*clamp(t/GIRA,0,1),ang=-36*(u-Math.sin(u*6.2832)*.05),o=clamp((t-GIRA)/(1-GIRA),0,1);   /* segura um pouco em cada cartão */
    /* Abertura encadeada: as duas metades se separam na vertical, a de trás dá meia volta para a frente, e as duas se desenrolam. */
    var separa=macio(o/.36),vira=macio((o-.12)/.5),plano=Math.min(.998,macio((o-.42)/.58)),ro=R*(1+(passoX/(R*.6283)-1)*plano)/(1-plano);
    kr.push({transform:'translateZ('+lerp(zAnel,-R,separa).toFixed(2)+'px) rotateX('+(-8*(1-separa)).toFixed(2)+'deg)'});
    cartoes.forEach(function(c,n){
      var cima=n<5,f=n%5-2,g=f*36*(1-plano)+ang+(cima?180-180*vira:0);
      kc[n].push({transform:'translate3d('+(-f*passoX).toFixed(1)+'px,'+((cima?1:-1)*desceY*(1-separa)).toFixed(1)+'px,'+(R-ro).toFixed(2)+'px) rotateY('+g.toFixed(4)+'deg) translateZ('+ro.toFixed(2)+'px)',
        opacity:lerp(.3+.7*macio(Math.cos(g*Math.PI/180)+.3),1,plano).toFixed(3)});
    });
  }
  aAnim=[aRoda.animate(kr,op)].concat(cartoes.map(function(c,n){return c.animate(kc[n],op)}));
  aAnim.forEach(function(a){a.pause()});poeAnel();
}
/* Aberto de todo, vale o layout puro da grade (texto nítido, nada em 3D); voltando, o anel retoma de onde estava. */
function poeAnel(){
  var abriu=aP===1;
  if(abriu!==aAberto){aAberto=abriu;anel.classList.toggle('anel--gira',!abriu)}
  aAnim.forEach(function(a){if(abriu)a.cancel();else a.currentTime=aP*MIL});
}
/* Pilha do celular. Medidas em px fixos (nada de altura da tela): a barra do navegador aparece e some sem mexer no trecho. */
function medirPilha(){
  var H=0;cartoes.forEach(function(c){c.style.minHeight='';H=Math.max(H,c.offsetHeight)});
  cartoes.forEach(function(c){c.style.minHeight=H+'px'});aRoda.style.height=H+PILHA_TOPO+'px';
  anel.classList.add('anel--preso');anel.classList.remove('anel--gira');
  aCurso=(cartoes.length-1)*PILHA_PASSO+70;aTopo=80;aPalco.style.top=aTopo+'px';anel.style.height=aPalco.offsetHeight+aCurso+'px';poePilha();
}
var PILHA_TOPO=24,PILHA_PASSO=95;   /* bordas dos anteriores que aparecem em cima; rolagem gasta por cartão */
function poePilha(){
  empilha(cartoes,aP*(cartoes.length-1),aRoda.offsetHeight);
}
/* Posição de cada cartão da pilha: t = quantos já subiram. Usada aqui e nos projetos. */
function empilha(lista,t,H){
  var k=Math.floor(t),f=t-k,s=k+lerp(f,macio(f),.8);
  lista.forEach(function(c,i){
    var falta=clamp(i-s,0,1),tras=clamp(s-i,0,3);   /* quanto falta para chegar; quantos já estão por cima */
    c.style.translate='0 '+(falta*H+PILHA_TOPO-tras*8).toFixed(1)+'px';c.style.scale=(1-tras*.045).toFixed(4);
    c.style.visibility=falta===1||s-i>=3?'hidden':'';
  });
}
/* A rolagem dá o destino, descendo ou subindo; o anel chega nele com inércia, então cada giro da rodinha do mouse vira um deslize contínuo. */
function conduz(dt){
  if(!aAnim.length&&!aPilha)return;
  var alvo=aPilha?clamp((rolou-anel.y+aTopo)/(aCurso-70),0,1):clamp((rolou-anel.y+aTopo+vh*.45)/(aCurso*.96+vh*.45),0,1);
  if(alvo===aP)return;
  aP=Math.abs(alvo-aP)>.6?alvo:lerp(aP,alvo,1-Math.exp(-dt*(aPilha?12:6.5)));if(Math.abs(alvo-aP)<.0015)aP=alvo;
  if(aPilha)poePilha();else poeAnel();
}

/* ========================= Skills: os ícones formam uma roda em volta do título ========================= */
var skills=$('#skills'),orbita=novo('orbita'),oTela=novo('orbita__tela'),icones=$$('.kit .tile img').map(function(im,i){
  var c=im.cloneNode();c.removeAttribute('width');c.removeAttribute('height');c.className='orbita__ic';
  c.sem=[Math.sin(i*12.9)*.5+(i%2?.75:-.75),Math.cos(i*7.7)*.42];return c});
$('.wrap',skills).before(orbita);orbita.appendChild(oTela);oTela.appendChild($('.head',skills));icones.forEach(function(c){oTela.appendChild(c)});
function cenaOrbita(y){
  /* Os ícones só surgem quando a seção chega (metade da tela), sem invadir o sobre mim; pelo menu a roda já aparece formada. */
  var p=(y-orbita.y+vh*.65)/(orbita.h-vh*.35),surge=clamp((y-orbita.y+vh*.45)/(vh*.2),0,1),junto=macio((y-orbita.y+vh*.45)/(vh*.35)),solta=macio((p-.8)/.24);
  var w=innerWidth,n=icones.length,rx=Math.min(w*.4,600),ry=vh*(w<=900?.3:.33),giro=p*4;
  icones.forEach(function(c,i){
    var a=i/n*Math.PI*2+giro,X=Math.cos(a)*rx*(1+solta*.5),Y=Math.sin(a)*ry+solta*vh*.75,k=.82+Math.sin(a)*.2;
    X=lerp(c.sem[0]*w*.8,X,junto);Y=lerp(c.sem[1]*vh,Y,junto);
    c.style.transform='translate3d('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px,0) rotate('+((1-junto)*(i%2?220:-220)+Math.cos(a)*8).toFixed(1)+'deg) scale('+(lerp(1.7,k,junto)*(1-solta*.5)).toFixed(3)+')';
    c.style.opacity=(surge*(1-solta)).toFixed(3);
  });
}

/* ========================= Projetos: carrossel no computador, pilha no celular ========================= */
var stack=$('#stack'),pjs=$$('.pj'),palco=novo('palco'),carrossel=false,barra=novo('conta conta--pj','<b>01</b>/0'+pjs.length+'<i><em></em></i>');
barra.setAttribute('aria-hidden','true');stack.appendChild(palco);pjs.forEach(function(e){palco.appendChild(e)});palco.appendChild(barra);
var pConta=$('b',barra),pBarra=$('em',barra),pS=-1,pN=0,pMexe=0;
/* As imagens são decodificadas antes de o carrossel chegar, para a primeira passada não engasgar. */
var pImgs=$$('.shot img',stack);
new IntersectionObserver(function(es,o){if(!es[0].isIntersecting)return;o.disconnect();
  pImgs.forEach(function(im){im.loading='eager';if(im.decode)im.decode().catch(function(){})})},{rootMargin:'250% 0px'}).observe(stack);
/* Enquanto os cartões andam, luzes e efeitos do mouse esperam: assim a placa de vídeo só move, sem repintar. */
function mexendo(){if(!pMexe)palco.classList.add('mexe');clearTimeout(pMexe);pMexe=setTimeout(function(){pMexe=0;palco.classList.remove('mexe')},160)}
/* Pilha do celular: cada projeto sobe e cobre o anterior. O cartão precisa caber inteiro na tela: a imagem cede altura; se nem assim couber, fica em lista. */
var pPilha=false,PJ_PASSO=300,PJ_TOPO=74,regua=novo('regua');regua.setAttribute('aria-hidden','true');document.body.appendChild(regua);
function medirPjs(){
  var era=pPilha,telas=$$('.shot',stack),H=0;pPilha=innerWidth<=760;
  stack.classList.toggle('stack--pilha',pPilha);
  if(pPilha||era){telas.forEach(function(e){e.style.cssText=''});pjs.forEach(function(e){e.style.height=''})}
  if(pPilha){
    pjs.forEach(function(e){H=Math.max(H,e.firstElementChild.offsetHeight)});
    var cabe=(regua.offsetHeight||vh)-PJ_TOPO-PILHA_TOPO-10,tela=telas[0].offsetHeight-Math.max(0,Math.ceil(H-cabe));
    if(tela<96){pPilha=false;stack.classList.remove('stack--pilha')}
    else{
      if(H>cabe){H=cabe;telas.forEach(function(e){e.style.cssText='aspect-ratio:auto;height:'+tela+'px'})}
      pjs.forEach(function(e){e.style.height=H+'px'});palco.style.height=H+PILHA_TOPO+'px';palco.style.top=PJ_TOPO+'px';
      stack.style.height=H+PILHA_TOPO+(pjs.length-1)*PJ_PASSO+90+'px';
    }
  }
  if(era&&!pPilha){stack.style.height=palco.style.height=palco.style.top='';pjs.forEach(function(e){['translate','scale','visibility','height'].forEach(function(k){e.style[k]=''})})}
}
function cenaProjetos(y){
  if(pPilha)return empilha(pjs,clamp((y-stack.y+PJ_TOPO)/PJ_PASSO,0,pjs.length-1),palco.offsetHeight);
  if(!carrossel)return;
  var p=(y-stack.y)/(stack.h-vh),s=passo(clamp(p,0,1),pjs.length),chega=1-sai(clamp((y-stack.y+vh*.75)/(vh*.75),0,1));
  if(s!==pS||chega>0&&chega<1){pS=s;mexendo()}
  pjs.forEach(function(e,i){
    var d=i-s,a=Math.abs(d),st=e.style;
    st.translate=(d*innerWidth*.62).toFixed(1)+'px '+(i?0:chega*90).toFixed(1)+'px '+(-Math.min(a,1.5)*620-(i?0:chega*260)).toFixed(1)+'px';
    st.rotate=i||!chega||a?'0 1 0 '+(-clamp(d,-1.5,1.5)*48).toFixed(2)+'deg':'1 0 0 '+(chega*34).toFixed(2)+'deg';
    st.opacity=clamp(1.55-a*1.1,0,1).toFixed(3);st.zIndex=10-Math.round(a*4);st.pointerEvents=a<.35?'':'none';
  });
  var n=Math.round(s)+1;if(n!==pN){pN=n;pConta.textContent='0'+n}pBarra.style.transform='scaleX('+clamp(p,0,1).toFixed(4)+')';
}
/* Navegando com Tab: leva a rolagem até o projeto focado. */
pjs.forEach(function(e,i){e.addEventListener('focusin',function(ev){if(carrossel&&ev.target.matches(':focus-visible'))scrollTo({top:stack.y+(stack.h-vh)*((i+.08)/(pjs.length-.84)),behavior:'auto'})})});

/* ========================= Controle: cada cena só trabalha perto da tela ========================= */
var cenas=[[anel,function(){}],[orbita,cenaOrbita],[stack,cenaProjetos]];
function medir(){
  vh=innerHeight;var antes=carrossel;carrossel=innerWidth>900&&vh>=600;root.classList.toggle('carrossel',carrossel);
  if(antes!==carrossel)pjs.forEach(function(e){['translate','rotate','opacity','zIndex','pointerEvents','transform','filter'].forEach(function(k){e.style[k]=''})});
  medirAnel();medirPjs();
  cenas.forEach(function(c){var y=0,e=c[0];while(e){y+=e.offsetTop;e=e.offsetParent}c[0].y=y;c[0].h=c[0].offsetHeight});  ult=-1;
}
/* Posição guardada pelo evento de rolagem: ler scrollY no meio do quadro obrigaria o navegador a refazer o layout. */
var rolou=scrollY;addEventListener('scroll',function(){rolou=scrollY},{passive:true});
var suave=scrollY,ult=-1,ant=0,id=0;
function quadro(now){
  var perto=cenas.some(function(c){return c[0].perto});id=perto?requestAnimationFrame(quadro):0;
  var dt=clamp((now-ant)/1000,.001,.05);ant=now;
  suave=Math.abs(rolou-suave)>vh*1.5?rolou:lerp(suave,rolou,1-Math.exp(-dt*16));   /* salto pelo menu: vai direto */
  if(Math.abs(rolou-suave)<.3)suave=rolou;
  if(suave!==ult){ult=suave;cenas.forEach(function(c){if(c[0].perto)c[1](suave)})}   /* parado não gasta nada */
  if(anel.perto)conduz(dt);
}
addEventListener('resize',medir);addEventListener('load',medir);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(medir);
medir();cenas.forEach(function(c){c[1](c[0].y-vh*.6)});
if(window.ResizeObserver)new ResizeObserver(medir).observe($('#main'));
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){e.target.perto=e.isIntersecting});ult=-1;
  var perto=cenas.some(function(c){return c[0].perto});root.classList.toggle('em-cena',perto);
  if(perto&&!id){suave=rolou=scrollY;ant=performance.now();id=requestAnimationFrame(quadro)}
},{rootMargin:'10% 0px'});
cenas.forEach(function(c){io.observe(c[0])});
/* Seção fora da tela: as animações em repetição dela pausam (antes dezenas rodavam sem ninguém ver). */
var pausa=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('longe',!e.isIntersecting)})},{rootMargin:'15% 0px'});
$$('#main > section').forEach(function(s){pausa.observe(s)});
})();
