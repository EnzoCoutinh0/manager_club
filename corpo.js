// Bonecos: um corpo 3D simples (cilindros, cápsulas e esfera) desenhado ponto a ponto em baixa resolução.
// Por isso cada pessoa sai em qualquer direção, movimento e tamanho, com o uniforme real, número, cabelo, barba e sombra.
'use strict';
const CORPO=(()=>{
const {sin,cos,max,min,abs,sqrt,PI,hypot,round,floor,ceil}=Math, cl=(x,a,b)=>x<a?a:x>b?b:x, mis=(a,b,t)=>a+(b-a)*t;
const SE=.46, CE=.888; // câmera inclinada 27 graus
const PELE=['f6d3b3','e9b98f','d29a69','a86c42','7b4b2c','4e2f1e'].map(rgb), CAB=['17110e','3a2417','6b4423','b98a4a','2a2a2c','d9d6cf','a33d1c'].map(rgb), CHUT=['15181a','f4f4f1','e6ff3c','ff6a2b','38d6ff','ff4fa3','2f55ff'].map(rgb);
function rgb(x){ const n=parseInt(x,16); return [n>>16,n>>8&255,n&255]; }
const pac=(r,g,b)=>(255<<24|(b>255?255:b<0?0:b)<<16|(g>255?255:g<0?0:g)<<8|(r>255?255:r<0?0:r))>>>0;

// ---------- movimentos ----------
// alt: altura do quadril. r: giro do corpo inteiro [frente/trás, lado]. inc, lad, tor: inclinação, lado e torção do tronco.
// p: pernas [quadril, abertura, joelho]. b: braços [ombro, abertura, cotovelo, para dentro]. O primeiro é o direito. c: cabeça [cima/baixo, lado]
const B=(o)=>({alt:.9,r:[0,0],inc:.04,lad:0,tor:0,p:[[.05,.09,.1],[-.03,.09,.06]],b:[[.08,.14,.3,.1],[.08,.14,.3,.1]],c:[0,0],...o});
const mistura=(a,b,t)=>{ const m=(x,y)=>Array.isArray(x)?x.map((v,i)=>m(v,y[i])):mis(x,y,t), o={}; for (const k in a) o[k]=m(a[k],b[k]); return o; };
const chaves=(l,q)=>{ for (let i=1;i<l.length;i++) if (q<=l[i][0]){ const t=(q-l[i-1][0])/(l[i][0]-l[i-1][0]||1); return mistura(l[i-1][1],l[i][1],t); } return l[l.length-1][1]; };
const espelho=o=>({...o,r:[o.r[0],-o.r[1]],lad:-o.lad,tor:-o.tor,p:[o.p[1],o.p[0]],b:[o.b[1],o.b[0]],c:[o.c[0],-o.c[1]]});
function correr(q,v){ const A=.5+.4*v, K=.95+.85*v, h=2*PI*q, perna=f=>[.1+.14*v+A*cos(f),.05,.16+K*Math.pow(max(0,-sin(f)),.8)], bra=f=>[-A*.95*cos(f)+.05,.14,1.15+.35*v,.22]; return B({alt:.875+.045*abs(sin(h)),inc:.09+.17*v,tor:.2*cos(h),p:[perna(h),perna(h+PI)],b:[bra(h),bra(h+PI)]}); }
const CH=[[0,B({inc:.12,tor:-.35,p:[[-.75,.12,1.45],[.18,.08,.35]],b:[[-.6,.45,.5,0],[.75,.55,.4,0]]})],[.34,B({inc:.16,tor:.05,p:[[.3,.1,.28],[-.08,.08,.22]],b:[[-.1,.5,.4,0],[.1,.6,.4,0]]})],[.62,B({inc:-.1,tor:.4,p:[[1.2,.06,.14],[-.2,.08,.12]],b:[[.55,.4,.4,0],[-.65,.55,.4,0]]})],[1,B({})]];
const POSE={
 parado:q=>{ const s=sin(q*2*PI)*.03; return B({alt:.9+s*.2,b:[[.08+s,.14,.3,.1],[.08+s,.14,.3,.1]]}); },
 trote:q=>correr(q,.12), corrida:q=>correr(q,.95),
 chute:q=>chaves(CH,q), chute2:q=>espelho(chaves(CH,q)),
 cabeca:q=>chaves([[0,B({inc:-.22,p:[[-.2,.08,.95],[-.3,.08,1.15]],b:[[.5,.85,.9,0],[.5,.85,.9,0]],c:[-.25,0]})],[.55,B({inc:.32,p:[[.15,.08,.5],[.3,.08,.75]],b:[[-.3,.8,.8,0],[-.3,.8,.8,0]],c:[.35,0]})],[1,B({})]],q),
 carrinho:()=>B({alt:.2,r:[-.95,0],inc:.2,p:[[1.1,.05,.1],[1.45,.22,1.75]],b:[[-.95,.55,.25,0],[.4,.9,.5,0]],c:[.45,0]}),
 queda:q=>chaves([[0,B({inc:.4,r:[.35,0],alt:.75,p:[[.3,.1,.9],[-.4,.1,.8]],b:[[1.1,.4,.5,0],[1.1,.4,.5,0]]})],[.25,B({r:[1.38,0],alt:.16,inc:.05,p:[[-.05,.12,.25],[.1,.12,.5]],b:[[2.1,.5,1.1,0],[2.1,.5,1.1,0]],c:[-.5,0]})],[.78,B({r:[1.38,0],alt:.16,inc:.05,p:[[-.05,.12,.4],[.25,.12,.9]],b:[[2.1,.5,1.1,0],[2.1,.5,1.1,0]],c:[-.4,0]})],[1,B({alt:.55,r:[.5,0],inc:.3,p:[[1.3,.1,1.7],[.1,.1,1.4]],b:[[.8,.2,.4,0],[.8,.2,.4,0]]})]],q),
 // barreira: parado protegendo a frente e, na hora do chute, o pulo de corpo reto
 muro:q=>B({alt:.89+sin(q*2*PI)*.008,inc:.07,p:[[.1,.07,.16],[.06,.07,.14]],b:[[.42,.02,.52,.72],[.42,.02,.52,.72]],c:[.12,0]}),
 salta:q=>chaves([[0,B({alt:.76,inc:.24,p:[[.62,.07,1.16],[.62,.07,1.16]],b:[[.3,.06,.7,.5],[.3,.06,.7,.5]]})],[.2,B({alt:.95,p:[[-.06,.05,.12],[-.12,.05,.2]],b:[[.4,.03,.6,.7],[.4,.03,.6,.7]],c:[-.18,0]})],[.7,B({alt:.93,p:[[.1,.06,.4],[-.05,.06,.5]],b:[[.4,.03,.6,.7],[.4,.03,.6,.7]],c:[-.1,0]})],[1,B({alt:.74,inc:.26,p:[[.68,.09,1.25],[.6,.09,1.2]],b:[[.2,.3,.6,.2],[.2,.3,.6,.2]]})]],q),
 peito:q=>chaves([[0,B({alt:.86,inc:-.34,p:[[.42,.14,.62],[-.1,.14,.42]],b:[[-.5,.85,.75,0],[-.5,.85,.75,0]],c:[.42,0]})],[.45,B({alt:.8,inc:-.1,p:[[.5,.15,.95],[.12,.15,.7]],b:[[-.2,.75,.8,0],[-.2,.75,.8,0]],c:[.5,0]})],[1,B({inc:.14,c:[.3,0]})]],q),
 // voleio: corpo deitando para o lado do pé de apoio, a perna sobe de lado e varre a bola no ar
 voleio:q=>chaves([[0,B({alt:.86,lad:-.42,inc:.05,tor:-.3,p:[[.1,1.02,.75],[.05,.12,.3]],b:[[-.5,.75,.4,0],[.5,1.2,.3,0]],c:[.05,-.2]})],[.3,B({alt:.88,lad:-.66,tor:.25,p:[[.85,1.12,.12],[-.05,.16,.18]],b:[[-.35,.8,.4,0],[.2,1.35,.3,0]],c:[.05,.2]})],[.62,B({alt:.86,lad:-.4,tor:.62,p:[[1.42,.42,.3],[-.12,.12,.24]],b:[[.3,.7,.5,0],[-.5,.95,.4,0]]})],[1,B({inc:.1})]],q),
 // bicicleta: de costas no ar, uma perna passa pela outra acima da cabeça, e a queda é de costas
 bici:q=>chaves([[0,B({alt:.92,r:[-1.02,0],inc:.12,p:[[1.05,.1,1.15],[1.72,.12,.42]],b:[[-.35,1.05,.35,0],[-.35,1.05,.35,0]],c:[.25,0]})],[.2,B({alt:.96,r:[-1.52,0],inc:.2,p:[[2.02,.08,.08],[.82,.14,1.05]],b:[[-.6,1.15,.3,0],[-.6,1.15,.3,0]],c:[.35,0]})],[.42,B({alt:.7,r:[-1.66,0],inc:.22,p:[[1.72,.1,.5],[.66,.16,.9]],b:[[-.85,.9,.35,0],[-.85,.9,.35,0]],c:[.4,0]})],[.62,B({alt:.17,r:[-1.5,0],inc:.12,p:[[.92,.14,.95],[.62,.2,1.05]],b:[[-.3,1.15,.3,0],[-.3,1.15,.3,0]],c:[.35,0]})],[.86,B({alt:.17,r:[-1.42,0],inc:.2,p:[[.7,.14,1.15],[.5,.2,1.0]],b:[[-.2,.9,.4,0],[-.2,.9,.4,0]],c:[.4,0]})],[1,B({alt:.4,r:[-.62,0],inc:.6,p:[[1.55,.12,1.9],[1.25,.2,1.85]],b:[[-.45,.5,.2,0],[-.45,.5,.2,0]]})]],q),
 // peixinho: mergulho de frente, corpo esticado, e escorrega de barriga
 peixe:q=>chaves([[0,B({alt:.8,r:[.82,0],inc:.05,p:[[-.3,.07,.25],[.1,.08,.75]],b:[[.9,.55,.4,0],[.9,.55,.4,0]],c:[-.55,0]})],[.2,B({alt:.74,r:[1.3,0],inc:-.04,p:[[-.12,.1,.2],[-.02,.1,.42]],b:[[.7,.95,.35,0],[.7,.95,.35,0]],c:[-.75,0]})],[.42,B({alt:.34,r:[1.44,0],inc:-.12,p:[[-.1,.12,.35],[0,.12,.6]],b:[[1.7,.6,.35,0],[1.7,.6,.35,0]],c:[-.8,0]})],[.75,B({alt:.15,r:[1.42,0],inc:-.14,p:[[0,.13,.55],[.06,.13,.8]],b:[[1.95,.55,.85,0],[1.95,.55,.85,0]],c:[-.75,0]})],[1,B({alt:.42,r:[.75,0],inc:.2,p:[[1.25,.1,1.75],[.35,.1,1.5]],b:[[1.05,.25,.35,0],[1.05,.25,.35,0]],c:[-.3,0]})]],q),
 // dribles: o corte finca um pé e joga o corpo para o outro lado; a pedalada passa um pé por cima da bola e depois o outro; o lençol levanta a bola com o bico
 corte:q=>chaves([[0,B({alt:.8,lad:.3,inc:.24,tor:.2,p:[[.3,.52,.62],[.1,-.02,.95]],b:[[.1,.85,.6,0],[-.35,.6,.7,0]],c:[.15,.2]})],[.4,B({alt:.84,lad:-.36,inc:.26,tor:-.25,p:[[-.1,.42,.3],[.66,.36,.92]],b:[[.35,.5,.8,0],[.15,1.0,.5,0]],c:[.1,-.25]})],[1,B({alt:.86,inc:.24,lad:-.08,p:[[-.5,.08,.5],[.55,.1,.6]],b:[[.4,.2,1.2,.2],[-.5,.2,1.2,.2]]})]],q),
 pedala:q=>chaves([[0,B({alt:.82,inc:.2,lad:.16,p:[[.7,-.06,.42],[-.1,.12,.4]],b:[[-.1,.7,.6,0],[.3,.75,.6,0]],c:[.35,0]})],[.25,B({alt:.8,inc:.22,lad:-.2,p:[[.68,.52,.3],[-.08,.14,.5]],b:[[.2,.8,.6,0],[-.1,.7,.6,0]],c:[.35,0]})],[.5,B({alt:.82,inc:.2,lad:-.16,p:[[-.1,.12,.4],[.7,-.06,.42]],b:[[.3,.75,.6,0],[-.1,.7,.6,0]],c:[.35,0]})],[.75,B({alt:.8,inc:.22,lad:.2,p:[[-.08,.14,.5],[.68,.52,.3]],b:[[-.1,.7,.6,0],[.2,.8,.6,0]],c:[.35,0]})],[1,B({alt:.86,inc:.22,p:[[.4,.08,.4],[-.3,.08,.5]]})]],q),
 lencol:q=>chaves([[0,B({alt:.82,inc:.2,p:[[.12,.08,.6],[.12,.12,.5]],b:[[-.2,.6,.5,0],[.3,.6,.5,0]],c:[.4,0]})],[.4,B({alt:.88,inc:-.16,p:[[1.05,.06,.72],[-.08,.1,.3]],b:[[.5,.75,.4,0],[-.3,.8,.4,0]],c:[-.1,0]})],[1,B({inc:.18,p:[[.4,.08,.4],[-.3,.08,.5]],c:[-.45,0]})]],q),
 // marcador batido: pernas trançando, braços procurando apoio, cabeça virada para onde a bola foi
 vendido:q=>chaves([[0,B({alt:.8,inc:.3,lad:.34,p:[[.5,.4,.75],[-.45,.3,.4]],b:[[.7,1.05,.4,0],[-.3,1.15,.4,0]],c:[-.1,.5]})],[.45,B({alt:.7,inc:.46,lad:-.3,tor:.3,p:[[.95,.2,1.35],[-.3,.38,.9]],b:[[1.0,.9,.4,0],[.35,1.25,.3,0]],c:[-.2,.7]})],[1,B({alt:.84,inc:.2,p:[[.2,.2,.45],[-.15,.2,.4]],b:[[.1,.5,.6,0],[.1,.5,.6,0]],c:[0,.6]})]],q),
 goleiro:q=>B({alt:.77+sin(q*2*PI)*.012,inc:.3,p:[[.62,.24,1.08],[.62,.24,1.08]],b:[[.72,.55,.75,.05],[.72,.55,.75,.05]],c:[-.2,0]}),
 salto:q=>chaves([[0,B({alt:.8,r:[0,.5],p:[[.2,.4,.9],[-.1,.05,.2]],b:[[2.2,.3,.3,0],[2.2,.3,.3,0]]})],[.3,B({alt:.62,r:[0,1.28],p:[[.15,.12,.55],[-.12,.22,.18]],b:[[2.95,.12,.08,0],[2.75,.2,.1,0]],c:[-.1,0]})],[.75,B({alt:.3,r:[0,1.45],p:[[.2,.12,.8],[-.05,.25,.3]],b:[[2.95,.12,.1,0],[2.7,.2,.15,0]]})],[1,B({alt:.22,r:[0,1.45],p:[[.5,.12,1.1],[.2,.2,.7]],b:[[2.4,.2,.5,.2],[2.2,.2,.6,.2]]})]],q),
 segura:()=>B({inc:.1,b:[[.62,.02,1.25,.62],[.62,.02,1.25,.62]]}),
 lateral:q=>B({inc:-.1+q*.35,p:[[.18,.09,.2],[-.2,.09,.15]],b:[[2.95-q*.9,.02,.55-q*.4,.12],[2.95-q*.9,.02,.55-q*.4,.12]],c:[-.12,0]}),
 aviao:q=>{ const o=correr(q,.6); o.b=[[.1,1.5,.05,0],[.1,1.5,.05,0]]; o.lad=.16*sin(q*2*PI); return o; },
 joelhos:()=>B({alt:.5,r:[-.16,0],p:[[.12,.14,1.72],[.12,.14,1.72]],b:[[.5,1.35,.35,0],[.5,1.35,.35,0]],c:[-.35,0]}),
 soco:q=>{ const o=correr(q,.5); o.b=[[2.75+.25*sin(q*4*PI),.1,.35,0],[.5,.2,1.6,.2]]; o.c=[-.2,0]; return o; },
 bracos:q=>{ const o=correr(q,.4); o.b=[[2.75,.32,.12,0],[2.75,.32,.12,0]]; o.c=[-.3,0]; return o; },
 ceu:()=>B({b:[[2.8,.1,.05,0],[2.8,.1,.05,0]],c:[-.5,0],inc:-.08}),
 triste:()=>B({inc:.12,b:[[2.25,.55,2.25,.3],[2.25,.55,2.25,.3]],c:[.3,0]}),
 maos:()=>B({inc:.05,b:[[-.25,.62,1.25,1.05],[-.25,.62,1.25,1.05]]}),
 sentado:q=>B({alt:.46,inc:.16+.03*sin(q*2*PI),p:[[1.5,.14,1.5],[1.5,.14,1.5]],b:[[.62,.08,.62,.1],[.62,.08,.62,.1]]}),
 cruzado:q=>B({inc:0,b:[[.62,-.4,1.0,1.4],[.9,-.45,.75,1.5]],c:[0,.25*sin(q*2*PI)]}),
 palmas:q=>B({b:[[1.0,.05+.16*abs(sin(q*2*PI)),1.05,.42],[1.0,.05+.16*abs(sin(q*2*PI)),1.05,.42]]}),
 aponta:q=>B({b:[[1.45+.1*sin(q*2*PI),.1,.05,0],[-.2,.6,1.3,1]],inc:.06}),
 grita:q=>B({inc:.12+.05*sin(q*4*PI),b:[[1.55,.18,2.05,.5],[1.55,.18,2.05,.5]],c:[-.1,0]}),
 festa:q=>B({alt:.9+.02*sin(q*4*PI),b:[[2.7+.25*sin(q*4*PI),.25,.5,0],[2.7-.25*sin(q*4*PI),.25,.5,0]],p:[[.05,.16,.1],[-.03,.16,.06]]}),
 apito:()=>B({b:[[1.15,.1,2.2,.55],[.08,.14,.3,.1]]}),
 cartao:()=>B({b:[[2.95,.06,.05,0],[.1,.2,.3,.1]]}),
 // árbitro na revisão do VAR: mão no ouvido e a outra pedindo calma, a tela desenhada no ar com as duas mãos, de olho no monitor e os braços que cortam o ar para anular
 ouvido:q=>B({alt:.9,inc:.04,p:[[.05,.13,.06],[-.03,.13,.05]],b:[[1.36,.98,2.62,.6],[1.3+.05*sin(q*2*PI),.24,.34,0]],c:[.06,.14*sin(q*2*PI)]}),
 telaVar:q=>chaves([[0,B({b:[[2.02,-.1,.3,.05],[2.02,-.1,.3,.05]],c:[-.08,0]})],[.3,B({b:[[2.0,.4,.16,0],[2.0,.4,.16,0]],c:[-.06,0]})],[.58,B({b:[[1.2,.4,.16,0],[1.2,.4,.16,0]],c:[0,0]})],[.86,B({b:[[1.2,-.1,.3,.05],[1.2,-.1,.3,.05]],c:[.05,0]})],[1,B({b:[[1.2,-.1,.3,.05],[1.2,-.1,.3,.05]],c:[.05,0]})]],q),
 monitor:q=>B({alt:.87,inc:.34,p:[[.32,.15,.3],[.06,.15,.3]],b:[[-.2,.62,1.3,1.05],[1.0,.3,.75,.1]],c:[.1+.05*sin(q*2*PI),.08*sin(q*4*PI)]}),
 corta:q=>{ const k=.5-.5*cos(q*4*PI); return B({alt:.89,inc:.06,b:[[.95,-.42+1.25*k,.3,0],[1.05,-.42+1.25*k,.3,0]]}); },
 bandAlta:()=>B({b:[[3.0,.05,.02,0],[.08,.14,.3,.1]]}), bandFrente:()=>B({b:[[1.5,.05,.02,0],[.08,.14,.3,.1]]}),
 bandCorre:q=>{ const o=correr(q,.45); o.b[0]=[-.15,.2,.1,0]; return o; },
 // comemorações. O primeiro braço é o direito; quem olha de frente vê o direito à esquerda
 siu:()=>B({alt:.84,inc:-.16,p:[[.12,.42,.16],[.12,.42,.16]],b:[[-.42,.62,.12,-.1],[-.42,.62,.12,-.1]],c:[-.3,0]}),
 siuPulo:q=>B({alt:.92,inc:.02,p:[[.5-.3*q,.16,.95-.6*q],[-.2+.2*q,.14,.8-.5*q]],b:[[2.5-2.2*q,.3,.7,.1],[2.1-1.9*q,.4,.9,.1]],c:[-.1,0]}),
 muque:q=>B({alt:.885+.006*sin(q*2*PI),inc:-.05,p:[[.1,.24,.14],[.02,.24,.12]],b:[[1.5,1.2,1.62+.14*sin(q*2*PI),.05],[1.5,1.2,1.62+.14*sin(q*2*PI),.05]],c:[-.06,.18*sin(q*2*PI)]}),
 cruza:q=>B({alt:.9,inc:-.07,p:[[.06,.2,.08],[-.02,.2,.06]],b:[[.62,-.4,1.0,1.4],[.9,-.45,.75,1.5]],c:[-.1+.05*sin(q*2*PI),0]}),
 zen:q=>B({alt:.17+.006*sin(q*2*PI),inc:-.02,p:[[1.42,.92,1.5,1.12],[1.34,.92,1.25,1.0]],b:[[.7,.56,.5,.02],[.7,.56,.5,.02]],c:[.06,0]}),
 apontaCeu:q=>B({alt:.9,inc:-.08,p:[[.04,.12,.06],[-.02,.12,.05]],b:[[2.86+.05*sin(q*2*PI),.12,.06,0],[2.86+.05*sin(q*2*PI),.12,.06,0]],c:[-.42,0]}),
 umBraco:q=>{ const o=correr(q,.45); o.b[0]=[2.92,.1,.06,0]; o.c=[-.14,0]; return o; },
 punho:q=>B({alt:.9,inc:-.05,p:[[.05,.15,.06],[-.02,.15,.05]],b:[[2.72+.08*sin(q*2*PI),.14,.34,0],[.02,.16,.16,.02]],c:[-.12,0]}),
 embala:q=>{ const s=sin(q*2*PI); return B({alt:.88+.015*abs(s),inc:.02,lad:.09*s,tor:.42*s,p:[[.1+.08*s,.14,.24],[.1-.08*s,.14,.24]],b:[[.42,.12,1.28,1.02],[.5,.12,1.2,1.02]],c:[.2,.1*s]}); },
 coracao:q=>B({alt:.9,inc:-.02,p:[[.05,.13,.06],[-.02,.13,.05]],b:[[1.42+.05*sin(q*2*PI),.04,1.05,1.42],[1.42+.05*sin(q*2*PI),.04,1.05,1.42]],c:[-.06,0]}),
 ouvidos:q=>B({alt:.9,inc:.03,p:[[.05,.18,.06],[-.02,.18,.05]],b:[[2.02,.92,2.1,.22],[2.02,.92,2.1,.22]],c:[.02,.34*sin(q*2*PI)]}),
 ouvido:q=>{ const o=correr(q,.4); o.b[0]=[2.0,.86,2.12,.2]; o.b[1]=[.2,.8,.3,0]; o.c=[-.05,.2]; return o; },
 beijo:q=>chaves([[0,B({b:[[1.28,.16,2.28,.62],[.06,.16,.3,.1]],c:[.12,0]})],[.42,B({b:[[1.28,.16,2.28,.62],[.06,.16,.3,.1]],c:[.12,0]})],[.58,B({inc:-.06,b:[[2.9,.12,.05,0],[.06,.2,.3,.1]],c:[-.36,0]})],[.94,B({inc:-.06,b:[[2.9,.12,.05,0],[.06,.2,.3,.1]],c:[-.36,0]})],[1,B({b:[[1.28,.16,2.28,.62],[.06,.16,.3,.1]],c:[.12,0]})]],q),
 arco:q=>{ const p=q<.7?min(1,q/.4):0; return B({alt:.5,inc:-.06,tor:.12*p,p:[[-.12,.1,1.5],[1.46,.16,1.5]],b:[[1.5,.5+.55*p,.9+1.3*p,.5-.4*p],[1.5,1.4,.04,0]],c:[-.06,-.5]}); },
 danca:q=>{ const s=sin(q*2*PI), d=sin(q*4*PI); return B({alt:.85+.02*d,inc:.08,lad:.17*s,tor:-.4*s,p:[[.24+.2*s,.17,.48+.26*s],[.24-.2*s,.17,.48-.26*s]],b:[[.7+.55*s,.4,1.5,.1],[.7-.55*s,.4,1.5,.1]],c:[0,.22*s]}); },
 peitoral:q=>{ const s=sin(q*4*PI), a=max(0,s), b=max(0,-s); return B({alt:.88,inc:-.1+.03*s,p:[[.08,.26,.14],[.02,.26,.12]],b:[[.78,.52+.4*b,2.05-.35*b,.75-.5*b],[.78,.52+.4*a,2.05-.35*a,.75-.5*a]],c:[-.32,.08*s]}); },
 robo:q=>{ const k=(q*4|0)%4, u=[1.55,.12,-1.1,.12], v=[-1.1,.12,1.55,.12], f=a=>a>1?[.05,1.18,1.55,0]:a<-1?[.05,1.18,-.0,0]:[1.5,.1,.05,0]; return B({alt:.88,tor:[.25,0,-.25,0][k],lad:[.06,0,-.06,0][k],p:[[.1,.15,.16],[.02,.15,.14]],b:[u[k]>1?[1.5,1.2,1.55,0]:u[k]<-1?[.1,.9,1.5,0]:[1.5,.1,.05,0],v[k]>1?[1.5,1.2,1.55,0]:v[k]<-1?[.1,.9,1.5,0]:[1.5,.1,.05,0]],c:[0,[.5,0,-.5,0][k]]}); },
 boxe:q=>{ const s=sin(q*4*PI), a=max(0,s), b=max(0,-s); return B({alt:.84+.02*abs(s),inc:.18,tor:.4*s,p:[[.42,.14,.62],[-.24,.16,.5]],b:[[1.0+.55*a,.18,2.0-1.85*a,.3-.2*a],[1.0+.55*b,.18,2.0-1.85*b,.3-.2*b]],c:[.06,0]}); },
 sujud:q=>chaves([[0,B({alt:.5,r:[.05,0],inc:.1,p:[[.12,.12,1.68],[.12,.12,1.68]],b:[[.4,.2,.6,.1],[.4,.2,.6,.1]],c:[.1,0]})],[.22,B({alt:.36,r:[.66,0],inc:.95,p:[[1.72,.14,2.3],[1.72,.14,2.3]],b:[[2.5,.2,.9,.1],[2.5,.2,.9,.1]],c:[-.1,0]})],[.8,B({alt:.36,r:[.66,0],inc:.95,p:[[1.72,.14,2.3],[1.72,.14,2.3]],b:[[2.5,.2,.9,.1],[2.5,.2,.9,.1]],c:[-.1,0]})],[1,B({alt:.5,inc:-.06,p:[[.12,.12,1.68],[.12,.12,1.68]],b:[[2.5,.5,.4,0],[2.5,.5,.4,0]],c:[-.4,0]})]],q),
 frio:q=>{ const s=sin(q*8*PI); return B({alt:.88,inc:.1,lad:.015*s,p:[[.1,.08,.18],[.04,.08,.16]],b:[[.66+.1*s,.1,1.85,1.12],[.66-.1*s,.1,1.85,1.12]],c:[.14,.05*s]}); },
 mascara:q=>B({alt:.9,inc:-.03,p:[[.05,.16,.06],[-.02,.16,.05]],b:[[1.42,.42,2.1,.66],[.1,.3,.5,.05]],c:[.02,.16*sin(q*2*PI)]}),
 mascara2:q=>B({alt:.9,inc:-.03,p:[[.05,.16,.06],[-.02,.16,.05]],b:[[1.36,.2,1.7,1.12],[1.36,.2,1.7,1.12]],c:[.04,.1*sin(q*2*PI)]}),
 tempora:q=>B({alt:.9,p:[[.05,.13,.06],[-.02,.13,.05]],b:[[1.86,.76,2.22,.34],[.04,.16,.3,.1]],c:[.02+.05*sin(q*2*PI),-.12]}),
 abertos:q=>B({alt:.9,inc:-.1,p:[[.05,.2,.08],[-.02,.2,.06]],b:[[.3,1.34+.05*sin(q*2*PI),.12,-.05],[.3,1.34+.05*sin(q*2*PI),.12,-.05]],c:[-.2,0]}),
 estatua:q=>B({alt:.91,inc:-.12,p:[[.04,.2,.05],[-.02,.2,.05]],b:[[-.1,.4,.2,0],[-.1,.4,.2,0]],c:[-.16,.5*sin(q*2*PI)]}),
 reverencia:q=>{ const h=.5-.5*cos(q*2*PI); return B({alt:.9-.05*h,inc:1.0*h,p:[[.05+.3*h,.1,.08+.4*h],[-.02-.1*h,.1,.06+.2*h]],b:[[.7,.12,1.3,.75],[-.2-.5*h,.7,.2,0]],c:[.2*h,0]}); },
 grito:q=>{ const o=correr(q,.6), s=sin(q*4*PI); o.b=[[.86+.14*s,.72,1.7,-.15],[.86-.14*s,.72,1.7,-.15]]; o.c=[-.22,.34*sin(q*2*PI)]; return o; },
 mortal:q=>{ const t=min(1,q/.86), g=chaves([[0,B({alt:.8,p:[[.3,.1,.8],[.3,.1,.8]],b:[[2.3,.2,.4,0],[2.3,.2,.4,0]]})],[.3,B({alt:.92,p:[[1.5,.1,1.9],[1.5,.1,1.9]],b:[[.9,.2,1.2,.2],[.9,.2,1.2,.2]],c:[.4,0]})],[.7,B({alt:.92,p:[[1.4,.1,1.8],[1.4,.1,1.8]],b:[[1.0,.3,1.0,.2],[1.0,.3,1.0,.2]],c:[.3,0]})],[1,B({alt:.78,inc:.2,p:[[.6,.14,1.1],[.6,.14,1.1]],b:[[1.2,.9,.3,0],[1.2,.9,.3,0]]})]],t); g.r=[2*PI*t%(2*PI),0]; if (g.r[0]>PI) g.r[0]-=2*PI; return g; },
 dedao:q=>{ const o=correr(q,.4); o.b[0]=[1.28,.16,2.28,.62]; o.c=[.05,0]; return o; },
 // pombo: mãos na cintura feito asas e a cabeça ciscando para a frente
 pombo:q=>{ const s=sin(q*2*PI), h=max(0,s); return B({alt:.76+.03*s,inc:.5-.1*h,p:[[.72+.2*s,.16,1.0+.1*s],[.72-.2*s,.16,1.0-.1*s]],b:[[-.55+.2*h,.95,1.75,.75],[-.55+.2*h,.95,1.75,.75]],c:[-.5+.42*h,0]}); },
 dab:q=>{ const k=q<.18?q/.18:q>.86?(1-q)/.14:1; return B({alt:.88,inc:.08+.1*k,lad:.16*k,tor:.2*k,p:[[.12,.22,.2],[.02,.22,.16]],b:[[.4+1.35*k,.3+.25*k,.4+1.75*k,.1+.55*k],[.4+1.9*k,.4+.5*k,.4-.36*k,0]],c:[.42*k,.5*k]}); },
 // de bruços depois do mergulho, apoiado nos cotovelos e olhando para a torcida
 deita:q=>B({alt:.15,r:[1.42,0],inc:-.42,p:[[0,.12,.7+.35*sin(q*2*PI)],[.04,.12,.7-.35*sin(q*2*PI)]],b:[[1.25,.35,1.2,.3],[1.25,.35,1.2,.3]],c:[-.72,0]}),
 // colega ao lado de quem marcou: um braço por trás dos ombros e o outro para o alto
 abraco:q=>B({alt:.9+.015*abs(sin(q*2*PI)),lad:-.1,inc:.03,p:[[.05,.12,.08],[-.02,.16,.08]],b:[[2.7+.2*sin(q*2*PI),.28,.3,0],[1.5,1.15,.35,.35]],c:[-.1,.42]}),
 // gol contra o ex-clube: as mãos abertas pedindo desculpa
 desculpa:q=>B({alt:.9,inc:.03,b:[[1.32+.09*sin(q*2*PI),.36,1.3,0],[1.32+.09*sin(q*2*PI),.36,1.3,0]],c:[.14,.16*sin(q*2*PI)]}),
 respeito:q=>B({alt:.9,inc:.05,b:[[.95,.3,1.55,.05],[.95,.3,1.55,.05]],c:[.24,.12*sin(q*2*PI)]}),
 agacha:()=>B({alt:.48,inc:.35,p:[[1.35,.2,1.9],[.3,.1,1.75]],b:[[1.1,.1,1.5,.5],[1.1,.1,1.5,.5]]})
};

// ---------- pintura ----------
let W=0,H=0,cor=null,prof=null,quem=null,LUZ=[-.42,-.62,.66],TOM=[1,1,1],LISO=false,GRAVA=null; // GRAVA: em vez de pintar, anota as peças do corpo para virarem uma malha de três dimensões
const f3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function luz(c,nx,ny,nz){ const t=nx*LUZ[0]+ny*LUZ[1]+nz*LUZ[2], f=LISO?.7+.38*max(-.3,t):t>.72?1.13:t>.22?1:t>-.12?.83:.68; return pac(c[0]*f*TOM[0],c[1]*f*TOM[1],c[2]*f*TOM[2]); }
// braçadeira vista de perto: a letra C fica do lado de fora do braço, com a abertura para as costas
const comC=c=>{ const esc=c[0]+c[1]+c[2]>390?[20,22,28]:[248,248,246], bei=c.map(z=>z*.74), f=(t,ex,ey,nz)=>{ if (t<.07||t>.93) return bei; const X=Math.atan2(nz,-ex)/.33, Y=(t-.5)/.33, r=hypot(X,Y), s=v=>max(0,min(1,v/.16+.5)), a=s(r-.55)*s(1-r)*(1-s(X-.12)*s(.42-abs(Y))); return a?c.map((z,i)=>z+(esc[i]-z)*a):c; }; f.hd=1; return f; };
function capsula(a,ra,b,rb,id,tinta){ if (GRAVA) return void GRAVA.push({t:'c',id,a,b,ra,rb,c:tinta}); const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],dd=dx*dx+dy*dy,rm=max(ra,rb); const x0=max(0,floor(min(a[0],b[0])-rm)),x1=min(W-1,ceil(max(a[0],b[0])+rm)),y0=max(0,floor(min(a[1],b[1])-rm)),y1=min(H-1,ceil(max(a[1],b[1])+rm)); const f=typeof tinta==='function';
  for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++){ const px=x+.5-a[0],py=y+.5-a[1]; let t=dd>.2?(px*dx+py*dy)/dd:dz>0?1:0; t=t<0?0:t>1?1:t; const r=ra+(rb-ra)*t, ex=px-dx*t, ey=py-dy*t, d2=ex*ex+ey*ey; if (d2>=r*r) continue; const nz=sqrt(r*r-d2), z=a[2]+dz*t+nz, i=y*W+x; if (z<=prof[i]) continue; const c=f?tinta(t,ex/r,ey/r,nz/r):tinta; if (!c) continue; prof[i]=z; quem[i]=id; cor[i]=luz(c,ex/r,ey/r,nz/r); } }
// tronco e quadril: cilindro achatado, com a coordenada do tecido em cada ponto
function cilindro(a,b,S,F,a0,b0,a1,b1,id,tinta){ if (GRAVA) return void GRAVA.push({t:'t',id,a,b,S,F,a0,b0,a1,b1,c:tinta}); let ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2]; const n=hypot(ax,ay,az)||1; ax/=n;ay/=n;az/=n; const rm=max(a0,a1,b0,b1); const x0=max(0,floor(min(a[0],b[0])-rm)),x1=min(W-1,ceil(max(a[0],b[0])+rm)),y0=max(0,floor(min(a[1],b[1])-rm)),y1=min(H-1,ceil(max(a[1],b[1])+rm));
  for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++){ const ox=x+.5-a[0],oy=y+.5-a[1], os=ox*S[0]+oy*S[1],of=ox*F[0]+oy*F[1],oa=ox*ax+oy*ay; let t=.5,k=0,ra=0,rb=0,ok=true; for (let q=0;q<2;q++){ ra=mis(a0,a1,t);rb=mis(b0,b1,t); const A=S[2]*S[2]/(ra*ra)+F[2]*F[2]/(rb*rb),Bq=os*S[2]/(ra*ra)+of*F[2]/(rb*rb),C=os*os/(ra*ra)+of*of/(rb*rb)-1; const D=Bq*Bq-A*C; if (D<0||A<1e-6){ ok=false; break; } k=(-Bq+sqrt(D))/A; t=(oa+k*az)/n; if (t<-.35||t>1.35){ ok=false; break; } t=cl(t,0,1); } if (!ok) continue; const tt=(oa+k*az)/n; if (tt<-.02||tt>1.02) continue;
    const i=y*W+x, z=a[2]+k; if (z<=prof[i]) continue; const ls=(os+k*S[2])/ra, lf=(of+k*F[2])/rb; let nx=ls/ra*S[0]+lf/rb*F[0],ny=ls/ra*S[1]+lf/rb*F[1],nz=ls/ra*S[2]+lf/rb*F[2]; const m=hypot(nx,ny,nz)||1; const c=tinta(ls,lf,t); if (!c) continue; prof[i]=z; quem[i]=id; cor[i]=luz(c,nx/m,ny/m,nz/m); } }
function cabeca(c,r,Fh,Sh,Uh,id,v){ if (GRAVA) return void GRAVA.push({t:'o',id,o:c,ax:[r,r,r*1.12],A:[Sh,Fh,Uh],c:(s,f,u)=>v(f,s,u)}); const ry=r*1.12, x0=max(0,floor(c[0]-r)),x1=min(W-1,ceil(c[0]+r)),y0=max(0,floor(c[1]-ry)),y1=min(H-1,ceil(c[1]+ry)); for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++){ const ex=(x+.5-c[0])/r,ey=(y+.5-c[1])/ry,d=ex*ex+ey*ey; if (d>=1) continue; const nz=sqrt(1-d), z=c[2]+nz*r, i=y*W+x; if (z<=prof[i]) continue; const nf=ex*Fh[0]+ey*Fh[1]+nz*Fh[2], ns=ex*Sh[0]+ey*Sh[1]+nz*Sh[2], nu=ex*Uh[0]+ey*Uh[1]+nz*Uh[2], co=v(nf,ns,nu); if (!co) continue; prof[i]=z; quem[i]=id; cor[i]=luz(co,ex,ey,nz); } }
// cabeça de perto: um ovo de raios ax [lado, frente, alto], visto de qualquer direção. v(lado, frente, alto) devolve a cor daquele ponto, ou nada.
// corta [frente, alto]: tira o pedaço da frente abaixo daquela altura, como a linha do cabelo em volta do rosto
function ovo(c,ax,A,id,v,brando,corta){ if (GRAVA) return void GRAVA.push({t:'o',id,o:c,ax,A,c:v,corta}); const b=A.map((a,i)=>a[2]/ax[i]), B=b[0]*b[0]+b[1]*b[1]+b[2]*b[2], ext=e=>hypot(ax[0]*A[0][e],ax[1]*A[1][e],ax[2]*A[2][e]), rx=ext(0), ry=ext(1), n=[0,0,0]; for (let y=max(0,floor(c[1]-ry)),y1=min(H-1,ceil(c[1]+ry));y<=y1;y++) for (let x=max(0,floor(c[0]-rx)),x1=min(W-1,ceil(c[0]+rx));x<=x1;x++){ const ex=x+.5-c[0], ey=y+.5-c[1]; let C=0,D=-1; for (let i=0;i<3;i++){ n[i]=(ex*A[i][0]+ey*A[i][1])/ax[i]; C+=n[i]*b[i]; D+=n[i]*n[i]; } const q=C*C-B*D; if (q<=0) continue; let z=(sqrt(q)-C)/B, s=n[0]+b[0]*z, f=n[1]+b[1]*z, u=n[2]+b[2]*z, sb=1; if (corta&&f>corta[0]&&u<corta[1]){ if (b[1]<=0) continue; z=(corta[0]-n[1])/b[1]; s=n[0]+b[0]*z; f=corta[0]; u=n[2]+b[2]*z; if (s*s+u*u+f*f>1) continue; sb=.72; } const i=y*W+x; if (c[2]+z<=prof[i]) continue; let co=v(s,f,u); if (!co) continue; if (sb<1) co=[co[0]*sb,co[1]*sb,co[2]*sb]; let nx=0,ny=0,nz=0; for (const [k,w] of [[0,s],[1,f],[2,u]]){ const t=w/ax[k]; nx+=t*A[k][0]; ny+=t*A[k][1]; nz+=t*A[k][2]; } const m=hypot(nx,ny,nz)||1; prof[i]=c[2]+z; quem[i]=id; if (brando){ const l=.84+.24*max(-.3,(nx*LUZ[0]+ny*LUZ[1]+nz*LUZ[2])/m); cor[i]=pac(co[0]*l*TOM[0],co[1]*l*TOM[1],co[2]*l*TOM[2]); } else cor[i]=luz(co,nx/m,ny/m,nz/m); } }
// espessura do cabelo de cada corte, no alto e dos lados, em pontos do retrato
const ESPESSO=[[2,.9],[.6,.35],[3.4,.8],[.6,.1],[2.8,2.2],[0,0],[1.6,.6],[0,0],[3,1.1],[3.6,2],[.2,.7],[1.6,.8],[2.8,2.4],[3,.4],[3,.4],[2.6,2],[1,.4],[3,1.8],[2.6,1.3],[1.6,.8],[2.4,.4],[.6,.35],[1.5,.7]];
const grao=(x,y)=>{ let h=Math.imul(x*374761393+y*668265263|0,1274126177); h^=h>>>13; h=Math.imul(h,1103515245); return ((h^h>>>16)>>>0)/4294967296; };
// ponto do retrato que cai em cada lugar da cabeça, na grade de 52: 11,4 de meia largura e 15,6 de meia altura, com o centro em 26 por 23,1.
// De longe usa o retrato pela metade, para não cintilar
const LR=11.4, AR=15.6, CX=26, CY=23.1;
const menor=m=>m.menor||(m.menor=(()=>{ const n=m.T/2, c=new Uint8Array(n*n); for (let i=0;i<n*n;i++){ const j=(i/n|0)*4*n+i%n*2; c[i]=m.cabelo[j]&&m.cabelo[j+2*n+1]||m.cabelo[j+1]&&m.cabelo[j+2*n]; } return {T:n,tudo:ROSTO.metade(m.tudo),cabelo:c}; })());
function cor2(m,T,X,Y,ok){ X=X*T/52-.5; Y=Y*T/52-.5; const x0=floor(X), y0=floor(Y), fx=X-x0, fy=Y-y0; let r=0,g=0,b=0,p=0; for (const [i,j,w] of [[0,0,(1-fx)*(1-fy)],[1,0,fx*(1-fy)],[0,1,(1-fx)*fy],[1,1,fx*fy]]){ const k=(y0+j)*T+x0+i, c=m[k]; if (!c||w<.01||ok&&!ok(k)) continue; r+=(c&255)*w; g+=(c>>>8&255)*w; b+=(c>>>16&255)*w; p+=w; } return p>.05?[r/p,g/p,b/p]:null; }
// cabelo: 0 curto, 1 raspado, 2 topete, 3 moicano, 4 comprido, 5 black power, 6 coque, 7 careca, 8 repartido, 9 cacheado, 10 calvo em cima, 11 rabo de cavalo, 12 chanel,
// 13 cacheado com lados raspados, 14 liso com lados raspados, 15 dreads, 16 tranças, 17 médio para trás, 18 franja, 19 entradas, 20 twists curtos, 21 meia-lua na frente, 22 gomalina. Devolve 2 onde o cabelo é raspado
function temCabelo(e,f,s,u){ const lado=abs(s); if (e===7) return false; if (e===21) return f>.3&&u>.42&&lado<.46?1:u>.46||f<-.02&&u>-.25?2:0; if (e===13||e===14||e===20) return u>.46||f<-.25&&u>.36?1:f<.04&&u>-.32||lado>.84&&u>0?2:0; if (e===15) return u>.42||f<.1&&u>-.95||lado>.76&&u>-.45; if (e===17) return u>.47||f<.06&&u>-.85||lado>.82&&u>-.25; if (e===18) return u>.22+.05*sin(s*17)||f<.02&&u>-.35||lado>.8&&u>-.05; if (e===22) return u>.52-.1*lado||f<.02&&u>-.32||lado>.84&&u>.04; if (e===19) return u>(lado<.17?.47:.64)||f<.02&&u>-.35||lado>.84&&u>.02; if (e===10) return u<.5&&u>-.35&&(f<.06||lado>.8&&u>0); if (e===12) return u>.4||f<.16&&u>-.95||lado>.72&&u>-.62; if (e===3) return u>.1&&lado<.3||u>.55&&lado<.4; if (e===2) return u>.42||f<-.05&&u>-.3||lado>.82&&u>.1; if (e===4) return u>.4||f<.12&&u>-.95||lado>.78&&u>-.4; if (e===8) return u>.44+.16*s||f<-.05&&u>-.35||lado>.82&&u>0; if (e===1) return u>.46||f<-.02&&u>-.25; return u>.45||f<.02&&u>-.35||lado>.84&&u>.02; }

// v (aparência): pele, cab, est, barba 0 a 3, kit {cam,lar,alt,me,md,cal,mei}, num, chut, manga 0/1, luva, faixa, traje
function desenhar(v,pose,ang,k,o={}){
  const se=o.se??SE, ce0=o.ce??CE, fx=cos(ang),fy=sin(ang), F0=[fx,fy*se,fy*ce0], S0=[-fy,fx*se,fx*ce0], U0=[0,-ce0,se], esc=v.esc||1, lg=v.lg||1; k*=esc; const q=typeof pose==='string'?POSE[pose](o.q||0):pose;
  const m=2, larg=ceil(k*(abs(q.r[0])>.6||abs(q.r[1])>.6?2.5:1.75))+m*2, altu=ceil(k*(q.b[0][0]>1.8||q.b[1][0]>1.8||abs(q.r[0])>.6?2.42:2.02)*.95)+m*2; W=larg; H=altu; const ox=W/2|0, oy=H-m-ceil(k*(abs(q.r[0])>.6?.42:.22)); cor=new Uint32Array(W*H); prof=new Float32Array(W*H).fill(-1e9); quem=new Uint8Array(W*H); LISO=o.perto||k>58; TOM=o.tom||[1,1,1]; if (o.luz) LUZ=o.luz;
  // giro do corpo inteiro e do tronco
  const rx=(p,a)=>{ const c=cos(a),s=sin(a); return [p[0],p[1]*c+p[2]*s,-p[1]*s+p[2]*c]; }, ry=(p,a)=>{ const c=cos(a),s=sin(a); return [p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]; }, rz=(p,a)=>{ const c=cos(a),s=sin(a); return [p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]]; };
  const corpo=p=>ry(rx(p,q.r[0]),q.r[1]), tronco=p=>corpo(ry(rx(rz(p,q.tor),q.inc),q.lad)), soma=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], vez=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
  const cam=p=>[p[0]*S0[0]+p[1]*F0[0]+p[2]*U0[0],p[0]*S0[1]+p[1]*F0[1]+p[2]*U0[1],p[0]*S0[2]+p[1]*F0[2]+p[2]*U0[2]], proj=p=>{ const c=cam(p); return [ox+c[0]*k,oy+c[1]*k,c[2]*k]; };
  const quad=[0,0,q.alt], K=v.kit, fino=LISO&&K?.fina?K.fina():null, pele=v.pele, linhas=[], R=x=>max(x*k,o.fino||1.05), traje=v.traje||0; // traje: 0 jogo, 1 terno, 2 agasalho, 3 polo e calça
  const calca=traje>0, tecP=calca?v.calca:null;
  // pernas
  for (const l of [0,1]){ const sg=l?-1:1, [h,ab,j,dn]=q.p[l]; const qd=soma(quad,corpo([sg*.095*lg,0,-.02])), d1=corpo([sg*sin(ab),sin(h)*cos(ab),-cos(h)*cos(ab)]), jo=soma(qd,vez(d1,.42)), d2=corpo(dn?[-sg*sin(dn),sin(h-j)*cos(dn),-cos(h-j)*cos(dn)]:[sg*sin(ab)*.5,sin(h-j)*cos(ab*.5),-cos(h-j)*cos(ab*.5)]), to=soma(jo,vez(d2,.4)), pt=h-j+1.45-(h<-.2?.5:0), dp=corpo([sg*.12,sin(pt),-cos(pt)]), bi=soma(to,vez(dp,.17)), ca=soma(to,vez(dp,-.05)); const A=proj(qd),J=proj(jo),T=proj(to),P1=proj(bi),P0=proj(ca);
    if (v.curta){ capsula(A,R(.112*lg),J,R(.1*lg),2+l,t=>t<.88?tecP:pele); capsula(J,R(.068*lg),T,R(.05),4+l,t=>t>.8?v.curta:pele); }
    else if (calca){ if (v.saia) capsula(A,R(.128*lg),J,R(.118*lg),2+l,t=>t<.93?v.saia:null); capsula(A,R(.1*lg),J,R(.082*lg),2+l,tecP); capsula(J,R(.082*lg),T,R(.07),4+l,tecP); }
    else { capsula(A,R(.092*lg),J,R(.07*lg),2+l,pele); const meia=proj(soma(jo,vez(d2,.03))), tex=(fino||K).mei; capsula(meia,R(.068*lg),T,R(.05),4+l,tex?(t=>tex[min(tex.length-1,t*tex.length|0)]):pele); const cc=proj(soma(qd,vez(d1,.27))), cx=K.cal; if (fino) capsula(A,R(.125*lg),cc,R(.118*lg),2+l,(t,ex,ey,nz)=>fino.cal[min(30,t*31|0)*46+min(45,max(0,23-sg*(1+sg*(ex*S0[0]+ey*S0[1]+nz*S0[2]))*11.4|0))]); else capsula(A,R(.125*lg),cc,R(.118*lg),2+l,(t,ex,ey)=>cx[min(3,t*4|0)*4+(ex<-.4?0:ex<0?1:ex<.4?2:3)]); }
    capsula(P0,R(.055),P1,R(.05),6+l,v.chut); linhas.push([qd,jo,.09],[jo,to,.065],[to,bi,.06]); }
  // tronco
  const S=cam(tronco([1,0,0])),F=cam(tronco([0,1,0])), cint=proj(soma(quad,corpo([0,0,-.03]))), peito=proj(soma(quad,tronco([0,0,.53]))), gola=soma(quad,tronco([0,0,.56])), bar=proj(soma(quad,tronco([0,0,.06]))); const a1=.2*lg*k,b1=.115*lg*k,a0=.158*lg*k,b0=.108*lg*k;
  if (calca) cilindro(cint,bar,S,F,a0*1.02,b0*1.02,a0*1.02,b0*1.02,8,()=>tecP); else cilindro(cint,bar,S,F,a0*1.1,b0*(LISO?.96:1.12),a0*1.05,b0*(LISO?.98:1.05),8,(s,f)=>K.cal[f<0?1:s<0?1:2].map(x=>LISO?min(255,x*1.12):x));
  const T1=fino||K, L=T1?.lar||12, HT=T1?.alt||14, px=T1?.cam, nas=LISO&&v.num&&!traje?estampa(String(v.num)):null;
  const roupa=traje?(s,f,t)=>v.roupa(s,f,t):(s,f,t)=>{ if (nas&&f<0&&nas(s,t)) return v.corN; const u=f>=0?(1-s)/2:(1+s)/2; return px[min(HT-1,(1-t)*HT|0)*L+min(L-1,max(0,u*L|0))]; };
  cilindro(bar,peito,S,F,a0*1.04,b0*1.04,a1,b1,9,roupa); // ombros arredondados
  const om=[1,-1].map(sg=>soma(quad,tronco([sg*.165*lg,0,.5]))), omP=om.map(proj); capsula(omP[0],R(.075*lg),omP[1],R(.075*lg),9,(t,ex,ey,nz)=>traje?v.roupa(t<.5?.8:-.8,ex*F[0]+ey*F[1]+nz*F[2],.97):px[min(L-1,max(0,((ex*F[0]+ey*F[1]+nz*F[2]>=0?t:1-t)*.84+.08)*L|0))]);
  linhas.push([quad,gola,.17]);
  // braços
  const maos=[]; for (const l of [0,1]){ const sg=l?-1:1, [h,ab,e,dn]=q.b[l], og=soma(quad,tronco([sg*.215*lg,0,.49])), d1=tronco([sg*sin(ab),sin(h)*cos(ab),-cos(h)*cos(ab)]), co=soma(og,vez(d1,.27)); let d2=[sg*sin(ab)*cos(e),sin(h+e)*cos(ab),-cos(h+e)*cos(ab)]; d2=[d2[0]-sg*sin(dn)*.9,d2[1]*cos(dn*.6),d2[2]]; const nd=hypot(...d2)||1; d2=tronco(vez(d2,1/nd)); const pu=soma(co,vez(d2,.24)), O=proj(og),C=proj(co),M=proj(pu), id=10+l; maos.push(pu);
    const mg=traje===3?.7:1, pano=traje?v.manga:null, tx=l?K?.me:K?.md; capsula(O,R(.062*lg),C,R(.05*lg),id,traje===1||traje===2?pano:pele); if (!traje||traje===3){ const cm=proj(soma(og,vez(d1,.2*mg))); capsula(O,R(.08*lg),cm,R(.074*lg),id,traje?pano:fino?(t,ex,ey)=>l===1&&v.faixa&&t>.45&&t<.8?v.faixa:(l?fino.me:fino.md)[min(13,t*14|0)*7+min(6,max(0,(1+(l?ex:-ex))*3.5|0))]:t=>l===1&&v.faixa&&t>.45&&t<.8?v.faixa:tx[min(2,t*3|0)]); if (GRAVA&&fino&&l===1&&v.faixa&&!traje) capsula(proj(soma(og,vez(d1,.092))),R(.0815*lg),proj(soma(og,vez(d1,.162))),R(.0792*lg),id,comC(v.faixa)); }
    capsula(C,R(.048*lg),M,R(.04),12+l,traje===1||traje===2?pano:v.manga1&&!traje?tx[1]:pele); capsula(M,R(v.luva?.068:.046),proj(soma(pu,vez(d2,.05))),R(v.luva?.062:.042),14+l,v.luva||pele); linhas.push([og,co,.05],[co,pu,.045]); }
  // pescoço e cabeça
  const olha=q.c[0]-.34*se/SE*max(0,fy)*(1-min(1,abs(q.r[0])+abs(q.r[1]))), cb=p=>tronco(rz(rx(p,olha),q.c[1])), ce=soma(gola,cb([0,.02,.17])), r=(v.cabecao||.142)*k, cc=proj(ce); capsula(proj(soma(quad,tronco([0,0,.52]))),R(.06),proj(soma(gola,cb([0,.01,.06]))),R(.055),16,v.gola||pele);
  const Fh=cam(cb([0,1,0])),Sh=cam(cb([1,0,0])),Uh=cam(cb([0,0,1])), est=v.est||0, cab=v.cab, ras=est===1?f3(pele,cab,.55):cab, deg=f3(pele,cab,.42), tra=f3(cab,pele,.4), brb=v.barba?f3(pele,v.cabB||cab,v.barba===1?.38:v.barba===6?.6:.8):null;
  const fm=LISO&&!o.semCabeca&&v.face?(typeof v.face==='function'?v.face(v.fino):v.face):null, chap=!!(v.bone||v.gorro); if (fm) deperto(fm); const hx=fm?.8:1, hy=fm?.9:1;
  // rosto do retrato na frente, cabelo com volume, orelhas e o nariz saindo de perfil
  function deperto(m){ if (m.T>52&&r<18&&!GRAVA) m=menor(m); const T=m.T, crespo=est===9||est===13||est===5||est===20||est===15, kx=r/.158*.94, pl=f3(pele,[255,243,224],pele[0]<150?.08:.13), ax=[.131*kx,.15*kx,.176*kx], A=[Sh,Fh,Uh], [et,el]=ESPESSO[est]||[1,.5], naCara=(s,f)=>f>0&&abs(s)<.985, tem=k=>m.cabelo[k], P=(s,f,u)=>proj(soma(ce,cb([s*.131*kx/k,f*.15*kx/k,u*.176*kx/k]))), hb=est===1||est===21?f3(pl,cab,.7):cab, tufo=(s,f,u)=>{ const a=Math.atan2(s,f), n=crespo?ROSTO.cacho(a*8.5,u*8.5,3)*.9+.12:ROSTO.onda(a*17+ROSTO.onda(a*4,u*3,5)*1.6,u*2.2,2); return n>.5?f3(hb,[255,236,214],(n-.5)*(crespo?.4:.34)):f3(hb,[6,4,6],(.5-n)*(crespo?1.1:.8)); };
    // atrás, o corte curto sobe perto da orelha e clareia até a nuca: de 2 a 3 é a mistura de pele e cabelo
    const longo=[3,4,5,11,12,15,17].includes(est), tras=(s,f,u)=>{ const h=temCabelo(est,f,s,u); if (!h||longo||f>.02||u>.3) return h; const x=min(1,max(0,(abs(s)-.35)/.55)), q=(u+.37-.25*x*x*(3-2*x))/.33; return q<=0?0:q>=1?h:2+q*(h===2?.5:.92); };
    if (est===5&&!chap) ovo(proj(soma(ce,cb([0,-.022,.022]))),[ax[0]*1.42,ax[1]*1.3,ax[2]*1.18],A,18,tufo,0,[.27,.36]);
    ovo(cc,ax,A,17,(s,f,u)=>{ const t=tras(s,f,u), b=t>=2?f3(pl,cab,t===2?.5:t-2):t?tufo(s,f,u):v.barba>2&&v.barba!==4&&f>-.2&&f<.5&&u<-.3?f3(pl,v.cabB||cab,.7):pl; if (!naCara(s,f)) return b; const c=cor2(m.tudo,T,CX+s*LR*.985,CY-u*AR); return !c?u>.2&&est!==7?hb:pl:f<.42?f3(b,c,f/.42):c; },1);
    if (chap){ if (v.gorro&&!v.chapeu) ovo(cc,[ax[0]*1.09,ax[1]*1.08,ax[2]*1.07],A,19,(s,f,u)=>u<.3?null:u<.47?v.gorro:v.bone); }
    else if (est!==7&&est!==5&&et>.3) ovo(proj(soma(ce,cb([0,-.004,.004]))),[ax[0]*(1+el/LR),ax[1]*(1+el/LR*.9),ax[2]*(1+et/AR)],A,18,(s,f,u)=>{ if (f>.02&&abs(s)<.97){ const X=CX+s*(LR+el*.7), Y=CY-u*(AR+et*.7)+et*.12, k0=floor(Y*T/52)*T+floor(X*T/52); if (est===10||Y<0||!m.cabelo[k0]||m.cabelo[k0]===2) return null; const c=cor2(m.tudo,T,X,max(1,Y),tem), b=tufo(s,f,u); return c?f<.42?f3(b,c,f/.42):c:b; } const t=est===3?(u>.1&&abs(s)<.3?1:0):tras(s,f,u); return t===1||t===true?tufo(s,f,u):null; });
    if (![4,12,15,17,5].includes(est)) for (const l of [-1,1]){ const c=GRAVA?P(l*1.015,-.1,-.11):P(l*1.03,-.06,-.12); if (GRAVA) ovo(c,[.0165*kx,.0265*kx,.04*kx],A,17,(s,f,u)=>f3(pl,[90,40,24],u>-.55&&hypot((f-.12)/.52,(u-.02)/.6)<1?.34:u>-.6&&hypot((f-.02)/.8,u/.84)<1?.02:.13)); else ovo(c,[.02*kx,.032*kx,.05*kx],A,17,(s,f,u)=>f3(pl,[90,40,24],hypot(f,u)<.5?.26:.08)); }
    if (Fh[2]<.84) capsula(P(0,.95,-.02),R(.012),P(0,1.03,-.25),R(.021),17,f3(pl,[255,240,220],.06)); }
  if (!o.semCabeca){
  if (!fm) cabeca(cc,r,Fh,Sh,Uh,17,(f,s,u)=>{ if (v.gorro&&!v.chapeu&&u>.24) return u<.4?v.gorro:v.bone; if (v.fa&&u>.3&&u<.5&&est!==5) return v.fa; const tc=temCabelo(est,f,s,u); if (tc) return tc===2?deg:est===16&&(floor((s+1)*5.5+(f<0?.5:0))&1)?tra:ras; if (v.tiara&&u>.26&&u<.44) return v.tiara; if (brb&&f>-.05&&(v.barba===4?u<-.17&&u>-.36&&abs(s)<.42&&f>.4:v.barba===3||v.barba>4?u<-.02&&f>.0&&!(u>-.42&&abs(s)<.45&&f>.6)||u<-.45:v.barba===2?u<-.4&&f>.2:u<-.18)) return brb; return pele; });
  const vol=(p,ra,id=18)=>capsula(proj(soma(ce,cb(p))),ra,proj(soma(ce,cb(p))),ra,id,cab);
  function vol2(p,ra){ capsula(proj(soma(ce,cb(p))),ra,proj(soma(ce,cb(p))),ra,18,v.gorro); }
  // peça fina e curva presa à cabeça, como a aba do boné: p(a,t) devolve o ponto e a direção de fora; a dá a volta, t vai do encaixe à borda
  function folha(p,a0,a1,R1,c,esp=.013,id=20){ if (GRAVA) return void GRAVA.push({t:'f',id,p:(a,t)=>proj(soma(ce,cb(p(a,t)[0]))),a0,a1,c,esp}); const na=ceil((a1-a0)*R1*k*2.2)+2, nt=ceil(R1*k*1.1)+2, N=esp?2:1; for (let i=0;i<=na;i++) for (let j=0;j<=nt;j++){ const [q,no]=p(a0+(a1-a0)*i/na,j/nt); let n=cam(cb(no)); const m=hypot(...n), baixo=n[2]<0; n=n.map(x=>x/(baixo?-m:m)); for (let e=0;e<N;e++){ const A=proj(soma(ce,cb([q[0],q[1],q[2]-e*esp]))), x=floor(A[0]),y=floor(A[1]); if (x<0||y<0||x>=W||y>=H) continue; const w=y*W+x; if (A[2]<=prof[w]) continue; prof[w]=A[2]; quem[w]=id; cor[w]=luz(baixo||e?[c[0]*.62,c[1]*.62,c[2]*.62]:c,...n); } } }
  if (v.bone&&(v.chapeu||!v.gorro)){ const c=v.bone, e6=c.map(x=>x*.8), marca=v.marca;
    if (est===4) capsula(proj(soma(ce,cb([0,-.07,-.03]))),r*.8,proj(soma(gola,tronco([0,-.1,-.04]))),r*.6,18,cab); if (est===12) capsula(proj(soma(ce,cb([0,-.055,-.01]))),r*.86,proj(soma(ce,cb([0,-.09,-.08]))),r*.62,18,cab); if (est===11) capsula(proj(soma(ce,cb([0,-.15,.0]))),r*.3,proj(soma(ce,cb([0,-.2,-.13]))),r*.19,18,cab); if (est===5) cabeca([cc[0],cc[1]+r*.1,cc[2]-r*.35],r*1.3,Fh,Sh,Uh,18,(f,s,u)=>u<.42&&f<.34&&u>-.72+.55*max(0,f+.35)?cab:null);
    if (!v.chapeu){ // boné: copa com costuras, botão, escudo na frente, fecho atrás e a aba curva
      const pano=(f,s,u)=>{ const lin=.26+.18*f; if (u<lin||LISO&&f<-.75&&u<lin+.2&&u>lin+.07&&abs(s)<.3) return null; if (LISO){ if (marca&&f>.35&&(s*s)/.045+(u-.66)**2/.026<1) return marca; const g=(Math.atan2(s,f)/(PI/3)+9)%1; if (u<.95&&(g<.03||g>.97)||u<lin+.06) return e6; } return c; }; if (fm){ const kx=r/.158*.94; ovo(proj(soma(ce,cb([0,-.004,.006]))),[.131*kx*1.1,.15*kx*1.09,.176*kx*1.06],[Sh,Fh,Uh],19,(s,f,u)=>pano(f,s,u)); } else cabeca([cc[0],cc[1],cc[2]],r*(LISO?1.07:1.03),Fh,Sh,Uh,19,pano);
      if (LISO){ const bt=proj(soma(ce,cb([0,0,fm?.176:.168]))); capsula(bt,r*.12,bt,r*.12,19,e6); }
      folha((a,t)=>{ const x=sin(a),y=cos(a),g=.14+.105*t*Math.pow(max(0,cos(a*1.8)),.55); return [[x*g*(LISO?hx:.55),y*g*(fm?.97:1),.08-.012*t-.012*x*x*t],[x*.45,.2,1]]; },-.86,.86,.245,c.map(z=>z*(LISO?.78:.7))); }
    else { // chapéu: aba inteira com a frente baixa e os lados altos, copa, fita e o vinco em cima
      const fita=v.gorro||e6, b0=proj(soma(ce,cb([0,-.004,.068]))), b1=proj(soma(ce,cb([0,-.004,.212]))); cilindro(b0,b1,Sh,Fh,r*1.08*hx,r*1.12*hy,r*.8*hx,r*.96*hy,19,(s,f,t)=>t<.32?fita:c);
      folha((a,t)=>{ const x=sin(a),y=cos(a); return [[x*.114*t*hx,y*.137*t*hy-.004,.212-.03*(1-t*t)*(1-abs(x)*t*.4)],[x*.2,y*.2,1]]; },-PI,PI,.14,c,0,19);
      folha((a,t)=>{ const x=sin(a),y=cos(a),g=.143+.075*t; return [[x*g*(hx+.05*t),y*g*1.04*hy-.004,.076-.018*t*y*y*(y>0?1.2:.3)+.02*t*x*x],[-x*.3,y*.2,1]]; },-PI,PI,.24,c); } }
  if (fm&&chap){ if (v.gorro&&!v.chapeu) vol2([0,0,.195],r*.24); }
  else if (fm){ const cre=[5,9,13,20].includes(est), fio=(t,ex,ey)=>{ const n=cre?ROSTO.cacho(ex*4+9,ey*4+t*7+7,4)*.9+.1:ROSTO.onda(ex*7+ROSTO.onda(ex*2,ey+t*3,6)*1.5,ey*1.4+t*2.4,4); return n>.5?f3(cab,[255,236,214],(n-.5)*.36):f3(cab,[6,4,6],(.5-n)*.9); }, vk=(p,ra)=>{ const a=proj(soma(ce,cb([p[0]*.86,p[1]*.96,p[2]]))); capsula(a,ra,a,ra,18,fio); };
    if (est===2){ vk([0,.1,.17],r*.36); vk([.05,.085,.165],r*.32); vk([-.05,.085,.165],r*.32); } if (est===3) for (const p of [[0,.08,.16],[0,.03,.185],[0,-.03,.185],[0,-.09,.155]]) vk(p,r*.27); if (est===6) vk([0,-.1,.185],r*.36); if (est===9) for (const p of [[.07,.07,.14],[-.07,.07,.14],[0,.05,.185],[.09,-.03,.14],[-.09,-.03,.14],[0,-.09,.14]]) vk(p,r*.3);
    if (est===13||est===20) for (const p of [[.055,.07,.15],[-.055,.07,.15],[0,.085,.16],[0,.02,.19],[.06,-.02,.16],[-.06,-.02,.16],[0,-.07,.16]]) vk(p,r*(est===13?.29:.2)); if (est===14){ vk([0,.07,.165],r*.34); vk([.05,.05,.165],r*.3); vk([-.05,.05,.165],r*.3); }
    if (est===11){ vol([0,-.15,.08],r*.3); capsula(proj(soma(ce,cb([0,-.16,.07]))),r*.3,proj(soma(ce,cb([0,-.23,-.12]))),r*.18,18,fio); } if (est===12) capsula(proj(soma(ce,cb([0,-.07,-.02]))),r*.84,proj(soma(ce,cb([0,-.09,-.13]))),r*.72,18,fio);
    if (est===4) capsula(proj(soma(ce,cb([0,-.07,-.04]))),r*.84,proj(soma(gola,tronco([0,-.11,-.05]))),r*.62,18,fio); if (est===17) capsula(proj(soma(ce,cb([0,-.07,-.02]))),r*.8,proj(soma(ce,cb([0,-.1,-.12]))),r*.6,18,fio); if (est===16) capsula(proj(soma(ce,cb([0,-.14,-.03]))),r*.24,proj(soma(ce,cb([0,-.18,-.16]))),r*.13,18,fio);
    if (est===15) for (let a=1.15;a<5.2;a+=.3){ const x=sin(a),y=cos(a); capsula(proj(soma(ce,cb([x*.122,y*.135,.05]))),r*.2,proj(soma(ce,cb([x*.14,y*.15-.01,-.17]))),r*.13,18,(a/.3|0)&1?fio:tra); } }
  else if (!v.bone){ if (est===5){ const c5=proj(soma(ce,cb([0,-.035,.055]))); cabeca(c5,r*1.34,Fh,Sh,Uh,18,()=>cab); // black power: a cara fica na frente
      cabeca([cc[0],cc[1],cc[2]+r*.62],r*.94,Fh,Sh,Uh,17,(f,s,u)=>f>.3&&u<.46?brb&&u<-.3?brb:pele:cab); }
    if (est===2){ vol([.0,.07,.12],r*.5); vol([.05,.05,.12],r*.45); vol([-.05,.05,.12],r*.45); } if (est===3) for (const p of [[0,.07,.12],[0,.0,.145],[0,-.07,.12]]) vol(p,r*.33); if (est===6) vol([0,-.1,.11],r*.42); if (est===9) for (const p of [[.06,.06,.1],[-.06,.06,.1],[0,.03,.13],[.08,-.03,.09],[-.08,-.03,.09],[0,-.07,.1]]) vol(p,r*.42);
    if (est===11){ vol([0,-.13,.06],r*.36); capsula(proj(soma(ce,cb([0,-.15,.05]))),r*.33,proj(soma(ce,cb([0,-.21,-.12]))),r*.2,18,cab); } if (est===12) capsula(proj(soma(ce,cb([0,-.065,.03]))),r*.9,proj(soma(ce,cb([0,-.1,-.075]))),r*.62,18,cab);
    if (est===4) capsula(proj(soma(ce,cb([0,-.07,.0]))),r*.86,proj(soma(gola,tronco([0,-.1,-.04]))),r*.6,18,cab);
    if (est===13) for (const p of [[.055,.06,.1],[-.055,.06,.1],[0,.075,.105],[0,.02,.135],[.055,-.02,.115],[-.055,-.02,.115],[0,-.06,.115]]) vol(p,r*.4);
    if (est===14){ vol([0,.06,.112],r*.46); vol([.045,.045,.112],r*.4); vol([-.045,.045,.112],r*.4); vol([0,0,.128],r*.42); }
    if (est===20) for (const p of [[.06,.06,.105],[.02,.075,.11],[-.02,.075,.11],[-.06,.06,.105],[.045,.01,.13],[0,.02,.138],[-.045,.01,.13],[.03,-.05,.125],[-.03,-.05,.125]]) vol(p,r*.25);
    if (est===15) for (let a=1.15;a<5.2;a+=.36){ const x=sin(a),y=cos(a); capsula(proj(soma(ce,cb([x*.128,y*.12,.06]))),r*.27,proj(soma(ce,cb([x*.15,y*.135-.01,-.15]))),r*.17,18,(a/.36|0)&1?cab:tra); }
    if (est===16) capsula(proj(soma(ce,cb([0,-.13,-.03]))),r*.26,proj(soma(ce,cb([0,-.17,-.14]))),r*.14,18,cab);
    if (est===17) capsula(proj(soma(ce,cb([0,-.06,.03]))),r*.93,proj(soma(ce,cb([0,-.1,-.06]))),r*.64,18,cab); }
  if (fm){ if (v.barba===5) capsula(proj(soma(ce,cb([0,.085,-.14]))),r*.34,proj(soma(ce,cb([0,.09,-.19]))),r*.22,17,brb); }
  else { if (v.barba===5) capsula(proj(soma(ce,cb([0,.07,-.12]))),r*.4,proj(soma(ce,cb([0,.075,-.15]))),r*.3,17,brb);
  else if (v.gorro&&!v.chapeu) vol2([0,0,.19],r*.26);
  // olhos, óculos e boca
  const pto=(p,c,t)=>{ const n=cam(cb(p)); if (n[2]<.2) return; const a=proj(soma(ce,cb([p[0]*.135,p[1]*.135,p[2]*.151]))); if (t<1.1){ const x=floor(a[0]),y=floor(a[1]); if (x>=0&&y>=0&&x<W&&y<H&&quem[y*W+x]===17){ cor[y*W+x]=pac(...c); } } else for (let y=floor(a[1]-t);y<=a[1]+t;y++) for (let x=floor(a[0]-t);x<=a[0]+t;x++) if (x>=0&&y>=0&&x<W&&y<H&&quem[y*W+x]>=17&&quem[y*W+x]<19&&hypot(x+.5-a[0],(y+.5-a[1])*(c.f||1))<t) cor[y*W+x]=pac(...c); };
  if (LISO){ const br=[250,250,248]; for (const s of [.36,-.36]){ pto([s,.9,.05],Object.assign([...br],{f:1.45}),r*.165); pto([s*.98,.92,.05],v.iris||[38,26,20],r*.105); const so=Object.assign(f3(cab,pele,.15),{f:2.6}); pto([s,.86,.32],so,r*.2); } pto([0,.99,-.14],f3(pele,[90,40,20],.25),r*.1); pto([0,.88,-.44],Object.assign([150,70,62],{f:2.4}),r*.2); if (v.oculos) for (const s of [.36,-.36]) anel([s,.92,.05],r*.27); }
  else for (const s of [.4,-.4]) pto([s,.88,.04],v.oculos?[12,12,14]:[24,18,16],1); }
  function anel(p,t){ const n=cam(cb(p)); if (n[2]<.15) return; const a=proj(soma(ce,cb([p[0]*.14,p[1]*.14,p[2]*.151]))); for (let y=floor(a[1]-t-1);y<=a[1]+t+1;y++) for (let x=floor(a[0]-t-1);x<=a[0]+t+1;x++){ const d=hypot(x+.5-a[0],y+.5-a[1]); if ((v.oculos===2?d<t*1.12:abs(d-t)<max(.7,r*.035))&&x>=0&&y>=0&&x<W&&y<H&&quem[y*W+x]>=17&&quem[y*W+x]<19) cor[y*W+x]=pac(20,20,24); } }
  }
  if (GRAVA) return null;
  // número nas costas
  if (v.num&&!LISO&&F[2]<-.35&&abs(q.r[0])<.6&&abs(q.r[1])<.6) numero(proj(soma(quad,tronco([0,-.12,.36]))),v.num,v.corN);
  // dobras de contorno entre partes e contorno externo
  const base=cor.slice(), lim=.075*k; for (let y=1;y<H-1;y++) for (let x=1;x<W-1;x++){ const i=y*W+x; if (quem[i]){ for (const j of [i-1,i+1,i-W,i+W]) if (quem[j]&&quem[j]!==quem[i]&&prof[j]-prof[i]>lim){ cor[i]=escuro(base[i],.66); break; } } else { let c=0; for (const j of [i+W,i-1,i+1,i-W]) if (quem[j]){ c=base[j]; break; } if (c&&!o.semBorda) cor[i]=escuro(c,.3); } }
  return {w:W,h:H,ox,oy,px:cor,mao:maos.map(p=>{ const a=proj(p); return [a[0]-ox,a[1]-oy]; }),cab:[cc[0]-ox,cc[1]-oy],som:o.sol?sombra(linhas,ce,S0,F0,k,o.sol):null}; }
const escuro=(c,f)=>pac((c&255)*f,(c>>8&255)*f,(c>>16&255)*f);
const DIG=['757','262','717','71747','55711','74717','74757','71122','75757','75717'];
const FONTE=[[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,1,2,2],[7,5,7,5,7],[7,5,7,1,7]];
function numero(a,n,c){ const s=String(n), x0=round(a[0]-(s.length*4-1)/2), y0=round(a[1]-2.5); [...s].forEach((d,q)=>FONTE[+d].forEach((b,l)=>{ for (let t=0;t<3;t++) if (b>>(2-t)&1){ const x=x0+q*4+t, y=y0+l, i=y*W+x; if (x>=0&&y>=0&&x<W&&y<H&&quem[i]===9) cor[i]=pac(c[0]*TOM[0],c[1]*TOM[1],c[2]*TOM[2]); } })); }
// de perto o número é estampado no tecido: algarismos de 5 por 7, que acompanham a curva das costas
const ALG=['0e1b1b1b1b1b0e','060e060606060f','0e1b03060c181f','0e1b0306031b0e','070f1b1b1f0303','1f181e03031b0e','0e18181e1b1b0e','1f030306060c0c','0e1b1b0e1b1b0e','0e1b1b0f03030e'].map(h=>h.match(/../g).map(x=>parseInt(x,16)));
function estampa(n){ const l=n.length, larg=l>1?1.5:.74, tot=l*6-1; return (s,t)=>{ const x=(s/larg+.5)*tot, y=(.9-t)/.54*7; if (x<0||x>=tot||y<0||y>=7) return false; const q=x/6|0, i=x-q*6|0; return i<5&&(ALG[+n[q]][y|0]>>(4-i)&1)===1; }; }
// sombra no chão, para cada luz [dx, dy, força]: o corpo deitado na direção contrária à luz
function sombra(linhas,ce,S0,F0,k,luzes){ const pts=[]; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; const chao=(p,l)=>{ const h=max(0,p[2]), x=(p[0]*S0[0]+p[1]*F0[0]+h*l[0])*k, y=(p[0]*S0[1]+p[1]*F0[1]+h*l[1])*k; return [x,y]; }; luzes.forEach((l,n)=>{ const g=(a,b,r)=>{ const A=chao(a,l),C=chao(b,l); r=max(1,r*k); pts.push([n,A,C,r]); x0=min(x0,A[0]-r,C[0]-r);x1=max(x1,A[0]+r,C[0]+r);y0=min(y0,A[1]-r,C[1]-r);y1=max(y1,A[1]+r,C[1]+r); }; for (const [a,b,r] of linhas) g(a,b,r); g(ce,ce,.13); });
  const X=floor(x0)-1,Y=floor(y0)-1,w=ceil(x1)-X+2,h=ceil(y1)-Y+2,m=new Uint8Array(w*h), u=new Uint8Array(w*h); luzes.forEach((l,n)=>{ const b=1<<n; for (const [z,A,C,r] of pts){ if (z!==n) continue; const dx=C[0]-A[0],dy=C[1]-A[1],dd=dx*dx+dy*dy; for (let y=max(0,floor(min(A[1],C[1])-r)-Y);y<=min(h-1,ceil(max(A[1],C[1])+r)-Y);y++) for (let x=max(0,floor(min(A[0],C[0])-r)-X);x<=min(w-1,ceil(max(A[0],C[0])+r)-X);x++){ const i=y*w+x; if (u[i]&b) continue; const px=x+X+.5-A[0],py=y+Y+.5-A[1], t=dd>.1?cl((px*dx+py*dy)/dd,0,1):0, ex=px-dx*t,ey=(py-dy*t)*1.5; if (ex*ex+ey*ey<r*r){ u[i]|=b; m[i]=min(255,m[i]+l[2]); } } } }); return {w,h,x:X,y:Y,a:m}; }
// as peças do corpo em repouso, em metros: [lado, frente, alto] a partir do chão embaixo do quadril
const REPOUSO=B({alt:.9,inc:0,p:[[0,0,0],[0,0,0]],b:[[0,.1,0,0],[0,.1,0,0]]});
function pecas(v){ const l=GRAVA=[]; let ox=0; try { desenhar({...v,esc:1},REPOUSO,-PI/2,1,{perto:true,fino:1e-9,se:0,ce:1}); ox=W/2|0; } finally { GRAVA=null; } const oy=H-2-ceil(.22); return {l,ponto:p=>[p[0]-ox,-p[2],-(p[1]-oy)],dir:p=>[p[0],-p[2],-p[1]]}; }
const luzPadrao=()=>{ LUZ=[-.42,-.62,.66]; };
// a cor da cara num ponto da cabeça: s para o lado e u para cima, de -1 a 1. m: um mapa de ROSTO
const daCara=(m,s,u)=>cor2(m.tudo,m.T,CX+s*LR*.985,CY-u*AR);
return {desenhar,pecas,daCara,REPOUSO,luzPadrao,POSE,PELE,CAB,CHUT,rgb,pac,f3,escuro,B,espelho,FONTE,SE,CE};
})();
if (typeof module!=='undefined') module.exports=CORPO;
