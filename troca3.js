// A substituição como na televisão: o quarto árbitro levanta a placa com os dois números, e quem sai bate na mão de quem entra.
// Só com a imagem em 3D e com a bola parada. Um toque, uma tecla ou o botão pula.
'use strict';
const TROCA3=(()=>{
const {L}=CAMPO, {B,POSE}=CORPO, {sin,cos,atan2,max,min,abs,hypot,tan,atan,ceil,PI}=Math, {mis,suave,entre,onda,peca}=TACA3.sala, FRENTE=PI/2, cl=(v,a,b)=>v<a?a:v>b?b:v;

// ---------- movimentos ----------
const P={
  // a placa sobe do peito até passar da cabeça
  baixa:q=>B({alt:.9+.002*onda(q),p:[[.04,.1,.05],[-.02,.1,.05]],b:[[.86,.1,1.02,0],[.86,.1,1.02,0]],c:[.06,0]}),
  alta:q=>B({alt:.905+.002*onda(q),p:[[.04,.12,.05],[-.02,.12,.05]],b:[[2.72,.2,.42,0],[2.72,.2,.42,0]],c:[-.04,0]}),
  // quem entra solta as pernas enquanto espera, e depois estende a mão
  solta:q=>{ const s=sin(q*2*PI), a=max(0,s), b=max(0,-s); return B({alt:.9+.03*abs(s),p:[[.06+.5*a,.1,.1+.95*a],[.06+.5*b,.1,.1+.95*b]],b:[[.12+.35*b,.18,.75,.1],[.12+.35*a,.18,.75,.1]],c:[-.02,0]}); },
  mao:q=>B({alt:.9,inc:.05,p:[[.14,.1,.12],[-.1,.1,.1]],b:[[1.42,.02,.46,0],[.05,.14,.4,.1]],c:[.02,0]})
};
// corre batendo palmas para a torcida
const palmas=(q,w)=>({...POSE.trote(q),b:POSE.palmas(w*1.7).b});

// ---------- a placa ----------
const HW=.4, HH=.235, HT=.035, LEDS=[52,30];
const SH=[`in vec3 p,n; in vec2 u; uniform mat4 V; out vec3 N; out vec2 z; void main(){ N=n; z=u; gl_Position=V*vec4(p,1.); }`,
 `in vec3 N; in vec2 z; out vec4 o; uniform sampler2D tx; uniform vec3 tom,sol; void main(){ if(z.x>=0.){ o=vec4(texture(tx,z).rgb,1.); return; } float f=.5+.5*max(0.,dot(normalize(N),sol))+.12*N.z; o=vec4(vec3(.105,.115,.125)*f*tom,1.); }`];
// os números em pontos de luz: vermelho para quem sai, verde para quem entra
function luzes(a,b){ const [W,H]=LEDS, c=document.createElement('canvas'), k=16; c.width=W*k; c.height=H*k; const g=c.getContext('2d'), m=document.createElement('canvas'); m.width=W; m.height=H; const q=m.getContext('2d',{willReadFrequently:true}); g.fillStyle='#07090a'; g.fillRect(0,0,c.width,c.height); q.textAlign='center'; q.textBaseline='alphabetic'; q.fillStyle='#fff';
  [a,b].forEach((n,i)=>{ const s=String(n??''); q.font='900 25px Archivo,"Arial Black",Arial,sans-serif'; const z=min(1,21/max(1,q.measureText(s).width)); q.save(); q.translate(W*(i?.76:.24),24); q.scale(z,1); q.fillText(s,0,0); q.restore(); }); const d=q.getImageData(0,0,W,H).data;
  for (let y=0;y<H;y++) for (let x=0;x<W;x++){ const on=d[(y*W+x)*4+3]>118, X=(x+.5)*k, Y=(y+.5)*k; if (on){ g.fillStyle=x<W/2?'rgba(255,52,38,.34)':'rgba(38,255,104,.3)'; g.beginPath(); g.arc(X,Y,k*.72,0,7); g.fill(); } g.fillStyle=on?x<W/2?'#ff4a36':'#3dff7c':'#15191b'; g.beginPath(); g.arc(X,Y,k*(on?.42:.3),0,7); g.fill(); } return c; }
let G=null;
function recursos(a){ const n=par().nums.join('|'); if (G?.gl!==a.gl){ const I=[]; for (let i=0;i<6;i++) I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3); G={gl:a.gl,n:'',tx:null,v:new Float32Array(24*8)}; G.m=a.malhaGL(G.v,new Uint16Array(I),8,[['p',3,0],['n',3,3],['u',2,6]]); } if (G.n!==n){ if (G.tx) a.gl.deleteTexture(G.tx); G.tx=a.textura(luzes(...par().nums),{aniso:8}); G.n=n; } return G; }
// entre as duas mãos do quarto árbitro, um pouco deitada para trás
function molda(gl,g,A,E,ang,deita){ const D=hypot(E[0]-A[0],E[1]-A[1],E[2]-A[2])||1, r=[0,1,2].map(i=>(E[i]-A[i])/D), n=[cos(ang)*cos(deita),sin(ang)*cos(deita),sin(deita)], u=[r[1]*n[2]-r[2]*n[1],r[2]*n[0]-r[0]*n[2],r[0]*n[1]-r[1]*n[0]], s=u[2]<0?-1:1, c=[0,1,2].map(i=>(A[i]+E[i])/2+s*u[i]*(HH-.02)+n[i]*.05), v=g.v; let k=0;
  const po=(x,y,z,N,U)=>{ for (let i=0;i<3;i++){ v[k+i]=c[i]+r[i]*x*HW+s*u[i]*y*HH+n[i]*z*HT; v[k+3+i]=N[i]; } v[k+6]=U[0]; v[k+7]=U[1]; k+=8; }, no=(a,b)=>a.map(x=>x*b), S=u.map(x=>x*s), X=[-1,-1], b=.94, h=.9;
  // a frente acesa fica dentro de uma moldura: a face de trás é maior
  po(-b,-h,1.02,n,[0,1]); po(b,-h,1.02,n,[1,1]); po(b,h,1.02,n,[1,0]); po(-b,h,1.02,n,[0,0]);
  po(-1,-1,1,n,X); po(1,-1,1,n,X); po(1,1,1,n,X); po(-1,1,1,n,X); po(1,-1,-1,no(n,-1),X); po(-1,-1,-1,no(n,-1),X); po(-1,1,-1,no(n,-1),X); po(1,1,-1,no(n,-1),X);
  po(-1,1,1,S,X); po(1,1,1,S,X); po(1,1,-1,S,X); po(-1,1,-1,S,X); po(-1,-1,-1,no(r,-1),X); po(-1,-1,1,no(r,-1),X); po(-1,1,1,no(r,-1),X); po(-1,1,-1,no(r,-1),X); po(1,-1,1,r,X); po(1,-1,-1,r,X); po(1,1,-1,r,X); po(1,1,1,r,X);
  gl.bindBuffer(gl.ARRAY_BUFFER,g.m.vb); gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW); }

// ---------- o roteiro ----------
// cada troca tem dois planos: a placa e o encontro na linha. TOCA: quando as mãos se batem
const TOCA=1.5, placa=k=>k?1.5:2.3, ENCONTRO=3.15;
let x=null, el=null, t=0, on=false, planos=[], dura=0, juiz=null, saem=[], C=null, dito=-1, palma=-1;
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches, pode=()=>TV3.on&&PALCO.quente&&!PALCO.fraco&&!calmo();
const plano=()=>{ let w=t; for (const [n,D,k] of planos){ if (w<D) return [n,w,D,k]; w-=D; } const [n,D,k]=planos.at(-1); return [n,D,D,k]; }, par=()=>x.pares[plano()[3]];
// ctx: S(), pares: [{i: lugar de quem entra, s: lado, v: boneco de quem sai, nums: [sai, entra], nomes: [sai, entra]}], time, escudo: html, som(), fim()
function abre(arena,ctx){ fecha(); x=ctx; t=0; dito=palma=-1; planos=x.pares.flatMap((_,k)=>[['placa',placa(k),k],['troca',ENCONTRO,k]]); dura=planos.reduce((s,l)=>s+l[1],0); const S=x.S(); VISAO.AJ.SH.led3=SH; juiz=S.gente.find(g=>g.tipo==='quarto')||S.gente.find(g=>g.tipo==='aux'&&g.y<9); saem=x.pares.map(p=>({v:p.v,nome:PALCO.camisa({nome:p.nomes[0],s:p.s}),tipo:'cer',s:-1,x:-60,y:-60,ang:0,pose:POSE.parado(0),q:0,t:0,f:0,pul:0})); S.gente.push(...saem);
  el=document.createElement('div'); el.className='fil tro3'; el.innerHTML='<i></i><div class="tro" aria-hidden="true"></div><button class="bt" type="button">Pular</button>'; arena.append(el); arena.classList.add('perto'); el.addEventListener('click',pula); on=true; }
function fecha(){ if (x){ const S=x.S(); if (S) S.gente=S.gente.filter(g=>!saem.includes(g)); el?.parentElement?.classList.remove('perto'); } el?.remove(); el=x=juiz=null; saem=[]; on=false; }
function pula(){ if (!on) return; const f=x?.fim; fecha(); f?.(); }
function quadro(dt){ if (!on) return; t+=dt; const v=el.firstChild, [n,w,D,k]=plano(); v.style.opacity=w<.14&&t>.2?1-w/.14:t>dura-.16?1:0; if (n==='troca'&&w>TOCA-.9&&palma!==k){ palma=k; x.som?.(); } if (dito!==k){ dito=k; const p=x.pares[k], q=el.querySelector('.tro'); q.replaceChildren(); const c=document.createElement('b'); c.innerHTML=x.escudo||''; c.append(x.time); q.append(c); ['Sai','Entra'].forEach((r,i)=>{ const l=document.createElement('span'), e=document.createElement('em'); e.textContent=r; l.className=i?'en':'sa'; l.append(e,p.nomes[i]+(p.nums[i]!=null?`, ${p.nums[i]}`:'')); q.append(l); }); } el.querySelector('.tro').classList.toggle('on',t>.35&&t<dura-.35); if (t>=dura||!TV3.on) pula(); }

// ---------- quem fica onde ----------
const X0=L/2;
// quem sai chega correndo, encosta a mão e segue andando para fora
function deSai(w){ if (w<TOCA){ const f=TOCA-w, d=f*3.1, e=suave(f/1.5), X=X0-.29-e*1.5, q=-d/2.1, p=w<TOCA-.32?palmas(q,w):entre(palmas(q,w),{...POSE.trote(q),b:P.mao(0).b},suave((w-TOCA+.32)/.2)); return {x:X,y:.56+d,ang:-FRENTE+.22*e,pose:p,q:0}; }
  const d=(w-TOCA)*1.75, q=d/1.75, a=suave((w-TOCA-.12)/.3); return {x:X0-.29-.1*d,y:.56-d,ang:-FRENTE-.06*d,pose:entre({...POSE.trote(q),b:P.mao(0).b},palmas(q,w),a),q:0}; }
// quem entra espera na linha e, depois do toque, entra correndo
function deEntra(w){ const z=w-TOCA-.12; if (z<0){ const a=suave((w-TOCA+.42)/.28); return [entre(P.solta(w*1.5),P.mao(0),a),0,FRENTE,0,0,X0+.29,.06]; } const d=1.9*z*z/(1+.22*z)+.5*z, q=d/2.5; return [entre(P.mao(0),POSE[z>.5?'corrida':'trote'](q),suave(z/.25)),0,FRENTE-.3*suave(z/1.2),0,0,X0+.29+d*.18,.06+d]; }
function doJuiz(n,w){ const sobe=n==='placa'?suave((w-.12)/.42):0; return {x:X0+(n==='placa'?-.1:1.36),y:-.85,ang:n==='placa'?FRENTE:FRENTE+.16,pose:entre(P.baixa(t),P.alta(t),sobe),q:0,sobe}; }
function gesto(i,n,w,k){ const p=x.pares[k]; if (i!==p.i) return null; return n==='placa'?[P.solta(w*1.4+.3),0,FRENTE-.1,0,0,X0+.96,-.3]:deEntra(w); }
function gente(g,n,w,k){ if (g===juiz) return doJuiz(n,w); const s=saem.indexOf(g); if (s>=0) return s===k&&n==='troca'?deSai(w):{x:-60,y:-60,ang:0,pose:g.pose,q:0}; return g.tipo==='aux'&&abs(g.x-X0)<9&&g.y<9?{x:X0-15,y:g.y,ang:FRENTE,pose:POSE.parado(t*.4),q:0}:null; }

// ---------- desenho ----------
// de cada plano: lugar no começo e no fim, para onde olha, e quanto precisa caber na largura e na altura
function camera(n,w,D){ const as=PALCO.w/max(1,PALCO.h), v=cl(w/D,0,1), e=v*.5+suave(v)*.5, q=n==='placa'?[[-.9,4.9,1.5],[-.2,4.2,1.62],[.2,-.8,1.62],[.24,-.8,1.72],2.75,2.05]:[[3,5.3,1.42],[2.2,4.7,1.5],[-.1,.5,1.06],[.05,.35,1.1],2.7,2.25], p=mis(q[0],q[1],e), o=mis(q[2],q[3],e), dx=o[0]-p[0], dy=o[1]-p[1], dz=o[2]-p[2]; return {x:X0+p[0],y:p[1],z:p[2],th:atan2(dy,dx)+sin(t*.9)*.003,fi:atan2(dz,hypot(dx,dy))+sin(t*1.3)*.002,fov:min(as<1?1.2:.9,2*atan(max(q[5]/2,q[4]/2/as)/hypot(dx,dy,dz)))}; }
let agora=['',0,1,0];
function solidos(a){ if (!juiz) return; const g=recursos(a), z=doJuiz(agora[0],agora[1]), o=CORPO3.ossos(z.pose,juiz.v.lg||1), s=juiz.v.esc||1, fx=cos(z.ang), fy=sin(z.ang), [A,E]=[0,1].map(l=>{ const h=CORPO3.mao(o,l); return [z.x+(fx*h[1]-fy*h[0])*s,z.y+(fy*h[1]+fx*h[0])*s,h[2]*s]; }); molda(a.gl,g,A,E,z.ang,.05+.5*(1-z.sobe)); a.poeTx(4,g.tx); a.usa('led3',{tom:x.S().cl.tom,sol:[-.18,.3,.94],tx:4}); peca(a.gl,g.m); }
const OP={cine:1,bola:false,solidos,some:p=>p!==OP.quem};
function desenha(J,dt){ if (!on) return false; agora=plano(); const [n,w,D,k]=agora; C=camera(n,w,D); OP.quem=J.P[x.pares[k].i]; OP.pose=i=>gesto(i,n,w,k); OP.gente=g=>gente(g,n,w,k); return PALCO.desenha(dt,C,OP); }
return {abre,fecha,pula,quadro,desenha,pode,get on(){ return on; },get plano(){ return on?plano()[0]:''; },get t(){ return t; },get dura(){ return dura; },em(v){ t=v; }};
})();
if (typeof module!=='undefined') module.exports=TROCA3;
