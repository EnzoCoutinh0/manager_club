// Entrega da taça em três dimensões: o pódio no meio do campo, o capitão com a taça, papel picado, fitas, fogos e o técnico para o alto.
// Fica por cima da cena desenhada de cenas.js. Sem placa de vídeo, com a imagem em pixel art ou com menos movimento, vale a cena desenhada.
'use strict';
const TACA3=(()=>{
// um palco só das cenas: no intervalo, o da partida continua montado por baixo
const VISAO=novaVISAO(), PALCO=novoPALCO(VISAO);
const {L,GY,cl}=CAMPO, {B,rgb,POSE}=CORPO, {sin,cos,tan,atan,atan2,max,min,abs,sqrt,PI,hypot,floor,round,ceil,exp}=Math;
const sorte=s=>{ let t=s>>>0; return ()=>{ t=t+0x6D2B79F5|0; let r=Math.imul(t^t>>>15,1|t); r=r+Math.imul(r^r>>>7,61|r)^r; return ((r^r>>>14)>>>0)/4294967296; }; };
const mis=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>mis(v,b[i]??v,t)):a+(b-a)*t, suave=x=>{ x=cl(x,0,1); return x*x*(3-2*x); }, cf=c=>[c[0]/255,c[1]/255,c[2]/255], claro=c=>.299*c[0]+.587*c[1]+.114*c[2];
// passa de um movimento para o outro sem tranco
const entre=(a,b,t)=>{ if (t<=0) return a; if (t>=1) return b; const o={}; for (const k in a) o[k]=mis(a[k],b[k],t); return o; };
const X0=L/2, Y0=GY, FRENTE=PI/2;
// a primeira vez que a taça sobe, quanto tempo passa até a próxima e, dentro de cada vez, a hora de baixar e de passar para o colega
const SOBE=2.5, VOLTA=8.8, BAIXA=5.7, PASSA=6.35, PASSOU=7.4, TAMBOR=1.55;

// ---------- movimentos ----------
const onda=(q,n=1)=>sin(q*2*PI*n);
const POSES={
  // a taça na altura da barriga, embaixo antes de subir, e no alto
  leva:q=>B({alt:.89,inc:.03,b:[[.74,.06,1.02,.42],[.74,.06,1.02,.42]],c:[.16,0]}),
  baixa:q=>B({alt:.8+.012*onda(q,3),inc:.36,p:[[.56,.15,.98],[.5,.15,.92]],b:[[.62+.05*onda(q,3),.06,.42,.24],[.62+.05*onda(q,3),.06,.42,.24]],c:[-.3,0]}),
  ergue:q=>{ const h=max(0,onda(q)); return B({alt:.94-.03*h,inc:-.05,p:[[.06+.1*h,.17,.09+.2*h],[-.02+.1*h,.17,.07+.2*h]],b:[[2.98,.13,.1+.34*h,.2],[2.98,.13,.1+.34*h,.2]],c:[-.34,0]}); },
  // todos inclinados, com as mãos tremendo, até a hora
  tambor:q=>B({alt:.84,inc:.3+.03*onda(q),p:[[.42,.13,.78],[.36,.13,.7]],b:[[1.2+.12*onda(q,3),.1,.32,.08],[1.2-.12*onda(q,3),.1,.32,.08]],c:[-.28,0]}),
  // pulando com os braços para cima, um punho no ar, cantando e abraçado com quem está do lado
  pula:q=>{ const h=max(0,onda(q)), a=onda(q,2); return B({alt:.9-.06*max(0,-onda(q)),p:[[.12+.3*h,.1,.24+.72*h],[.02+.24*h,.1,.16+.62*h]],b:[[2.72+.2*a,.3,.4,0],[2.72-.2*a,.34,.4,0]],c:[-.2,0]}); },
  punho:q=>{ const h=max(0,onda(q)), a=onda(q,2); return B({alt:.9-.05*max(0,-onda(q)),p:[[.1+.24*h,.1,.2+.6*h],[.02+.2*h,.1,.14+.5*h]],b:[[2.5+.36*a,.18,.5-.3*a,.05],[.5+.2*a,.3,1.3,.3]],c:[-.16,0]}); },
  canta:q=>{ const a=onda(q); return B({alt:.9+.012*a,inc:-.03,b:[[2.15+.32*a,.62,.35,0],[2.15+.32*a,.62,.35,0]],p:[[.05,.13,.08],[-.02,.13,.06]],c:[-.26,0]}); },
  abraco:q=>{ const h=max(0,onda(q)); return B({alt:.9-.05*max(0,-onda(q)),lad:.05*onda(q,.5),p:[[.08+.18*h,.1,.18+.46*h],[.02+.14*h,.1,.12+.4*h]],b:[[.14,1.42,.34,0],[.14,1.42,.34,0]],c:[-.14,0]}); },
  palmas:q=>POSE.palmas(q), alto:q=>B({alt:.9,b:[[2.9,.2,.1,0],[2.9,.2,.1,0]],p:[[.05,.14,.08],[-.02,.14,.06]],c:[-.3,0]}),
  foto:()=>B({alt:.5,inc:.12,p:[[1.42,.12,1.46],[.04,.12,1.62]],b:[[1.34,.1,1.9,.62],[1.34,.1,1.9,.62]],c:[-.1,0]}),
  joga:q=>{ const h=.5+.5*cos(q*2*PI); return B({alt:.9-.13*h,inc:.1*h,p:[[.32*h,.12,.62*h+.08],[.28*h,.12,.56*h+.06]],b:[[2.6-.75*h,.14,.2+.8*h,.1],[2.6-.75*h,.14,.2+.8*h,.1]],c:[-.4,0]}); },
  voa:q=>B({alt:.2,r:[-1.42,0],inc:-.12,p:[[.3+.16*onda(q),.2,.4],[.12-.16*onda(q),.24,.34]],b:[[1.2,1.05,.3,0],[1.2,1.05,.3,0]],c:[.35,0]})
};

// ---------- taças ----------
// cada uma é uma peça torneada, com alças quando tem. São desenhos próprios, os mesmos de copas_telas.js
// perfil: [raio, altura, quina]. m: 0 metal, 1 madeira ou pedra escura, 2 fita, 3 pedra verde, 4 pedra azul
const PERFIS={
  taca:{h:.6,p:.14,m:.4,t:[[1,[[0,0],[.115,0,1],[.115,.085,1],[.09,.098,1]]],[0,[[.09,.098,1],[.095,.11],[.082,.125],[.045,.15],[.028,.19],[.026,.225],[.045,.245],[.045,.262],[.028,.28],[.04,.302],[.1,.338],[.138,.392],[.15,.46],[.152,.54],[.162,.585],[.172,.6,1],[.16,.6,1],[.145,.5],[.11,.41],[0,.36]]]],a:[[[.146,.52],[.2,.545],[.25,.52],[.262,.45],[.225,.375],[.165,.345],[.1,.338]]],r:.013},
  orelhas:{h:.745,p:.12,m:.42,t:[[0,[[0,0],[.112,0,1],[.112,.02,1],[.1,.032],[.06,.056],[.05,.09],[.062,.13],[.1,.22],[.134,.33],[.143,.42],[.126,.5],[.102,.55],[.098,.6],[.124,.68],[.148,.73],[.154,.745,1],[.14,.745,1],[.1,.66],[.08,.58],[0,.5]]]],a:[[[.128,.69],[.2,.735],[.272,.72],[.305,.63],[.292,.52],[.235,.41],[.17,.345],[.12,.29]]],r:.016},
  coluna:{h:.655,p:.14,m:.44,g:8,t:[[1,[[0,0],[.12,0,1],[.12,.05,1],[.1,.055,1]]],[0,[[.1,.055,1],[.1,.07],[.056,.1],[.045,.16],[.05,.24],[.07,.36],[.1,.48],[.125,.58],[.136,.64],[.138,.655,1],[.126,.655,1],[.09,.52],[0,.44]]]]},
  libertadores:{h:.88,p:.13,m:.42,t:[[1,[[0,0],[.15,0,1],[.15,.09,1],[.131,.1,1],[.131,.19,1],[.112,.2,1],[.112,.29,1],[.085,.3,1]]],[0,[[.085,.3,1],[.07,.32],[.035,.36],[.03,.42],[.05,.45],[.1,.48],[.142,.54],[.15,.62],[.145,.68],[.152,.7,1],[.13,.703,1],[.1,.745],[.05,.778],[.02,.79],[.016,.815],[.03,.838],[.028,.862],[0,.88]]]],a:[[[.146,.655],[.185,.675],[.215,.64],[.205,.575],[.16,.53],[.12,.505]]],r:.011,placas:[[.151,.045,12],[.132,.145,10],[.113,.245,9]]},
  mundo:{h:.5,p:.16,m:.5,t:[[1,[[0,0],[.095,0,1],[.095,.05,1],[.07,.055,1]]],[0,[[.07,.055,1],[.045,.08],[.03,.14],[.034,.2],[.055,.26],[.078,.3],[.06,.315]]]],bola:[.39,.098],aro:[.39,.128]},
  copa:{h:.47,p:.14,m:.4,t:[[3,[[0,0],[.08,0,1],[.08,.022,1]]],[0,[[.08,.022,1],[.082,.034,1]]],[3,[[.078,.034,1],[.076,.056,1]]],[0,[[.078,.056,1],[.066,.07],[.05,.12],[.045,.17],[.056,.23],[.078,.29],[.088,.325],[.07,.36]]]],giro:[.07,.31],bola:[.39,.09]},
  rimet:{h:.46,p:.16,m:.4,oito:1,t:[[4,[[0,0],[.075,0,1],[.068,.07,1],[.05,.075,1]]],[0,[[.05,.075,1],[.04,.09],[.026,.14],[.03,.22],[.045,.29],[.05,.31,1],[.07,.33],[.098,.4],[.105,.46,1],[.092,.46,1],[.06,.36],[0,.34]]]],a:[[[.035,.28],[.09,.27],[.14,.3],[.165,.36],[.17,.43]]],r:.012},
  prato:{h:.5,p:.5,m:.5,plano:1,t:[[0,[[0,.021],[.053,.02,1],[.059,.011,1],[.072,.011,1],[.077,.018,1],[.083,.012,1],[.16,.015,1],[.165,.024,1],[.172,.024,1],[.178,.016,1],[.222,.021,1],[.229,.031],[.241,.033],[.25,.026,1],[.25,.012,1],[.2,.006],[.12,-.006],[0,-.008]]]]}
};
const MATERIAL={ouro:[1,.74,.30],prata:[.93,.94,.96]};
// torno, alças em tubo, bola e plaquinhas. Pontos com lugar, normal, material e quanto de risco fino
function malhaTaca(forma){ const f=PERFIS[forma]||PERFIS.taca, P=[], I=[], ns=f.oito?8:f.plano?72:40, v=(p,n,m,u=0)=>{ P.push(p[0],p[1],p[2],n[0],n[1],n[2],m,u,0); return P.length/9-1; };
  const raio=(r,a,z)=>f.g&&z>.1?r*(1+.05*cos(a*f.g)*min(1,(z-.1)*9)):f.giro&&z>f.giro[0]&&z<f.giro[1]?r*(1+.13*sin(a*3+z*26)*sin((z-f.giro[0])/(f.giro[1]-f.giro[0])*PI)):r;
  const pt=(r,z,a)=>{ const q=raio(r,a,z); return [q*cos(a),q*sin(a),z]; };
  for (const [m,l] of f.t){ const S=[]; for (let i=0;i<l.length;i++){ const [r,z,q]=l[i], a=l[i-1], b=l[i+1], n=(p,o)=>{ const dr=o[0]-p[0], dz=o[1]-p[1], k=hypot(dr,dz)||1; return [dz/k,-dr/k]; }, na=a&&n(a,l[i]), nb=b&&n(l[i],b); if (q&&na&&nb){ S.push([r,z,na],[r,z,nb]); } else { const x=na&&nb?[na[0]+nb[0],na[1]+nb[1]]:na||nb, k=hypot(...x)||1; S.push([r,z,[x[0]/k,x[1]/k]]); } }
    let ant=-1; for (const [r,z,n] of S){ const b=P.length/9; for (let i=0;i<=ns;i++){ const a=(i+(f.oito?.5:0))/ns*2*PI; let N=[cos(a)*n[0],sin(a)*n[0],n[1]]; if ((f.g||f.giro)&&r>.02){ const e=.02, p=pt(r,z,a-e), q=pt(r,z,a+e), t=[q[0]-p[0],q[1]-p[1],0], k=hypot(...t); if (k>1e-6){ const w=[t[1]/k,-t[0]/k]; N=[w[0]*n[0],w[1]*n[0],n[1]]; } } v(pt(r,z,a),N,m,f.plano&&n[1]>.2?2:n[0]>.9?1:0); } if (ant>=0) for (let i=0;i<ns;i++) I.push(ant+i,ant+i+1,b+i,ant+i+1,b+i+1,b+i); ant=b; } }
  const tubo=(l,R)=>{ const nk=26, nr=8, C=[]; for (let k=0;k<=nk;k++){ const t=k/nk*(l.length-1), i=min(l.length-2,t|0), u=t-i, g=j=>l[cl(j,0,l.length-1)], c=[0,1].map(d=>{ const a=g(i-1)[d],b=g(i)[d],e=g(i+1)[d],h=g(i+2)[d]; return .5*(2*b+(e-a)*u+(2*a-5*b+4*e-h)*u*u+(3*b-a-3*e+h)*u*u*u); }); C.push(c); } for (const s of [1,-1]){ const b=P.length/9; C.forEach((c,k)=>{ const p=C[max(0,k-1)], q=C[min(nk,k+1)], d=[q[0]-p[0],q[1]-p[1]], h=hypot(...d)||1, n=[d[1]/h,-d[0]/h], r=R*(1+.25*sin(k/nk*PI)); for (let j=0;j<=nr;j++){ const a=j/nr*2*PI, x=cos(a), y=sin(a); v([s*(c[0]+n[0]*x*r),y*r,c[1]+n[1]*x*r],[s*n[0]*x,y,n[1]*x],0,0); } }); for (let k=0;k<nk;k++) for (let j=0;j<nr;j++){ const a=b+k*(nr+1)+j, c=a+nr+1; I.push(a,a+1,c,a+1,c+1,c); } } };
  for (const l of f.a||[]) tubo(l,f.r);
  if (f.bola){ const [z,r]=f.bola, b=P.length/9, nj=20, ni=30; for (let j=0;j<=nj;j++) for (let i=0;i<=ni;i++){ const la=(.5-j/nj)*PI, lo=i/ni*2*PI, n=[cos(lo)*cos(la),sin(lo)*cos(la),sin(la)], t=sin(lo*3+la*2)*sin(la*4+lo)>.18?1.035:1; v([n[0]*r*t,n[1]*r*t,z+n[2]*r*t],n,0,t>1?0:1); } for (let j=0;j<nj;j++) for (let i=0;i<ni;i++){ const a=b+j*(ni+1)+i, c=a+ni+1; I.push(a,a+1,c,a+1,c+1,c); } }
  if (f.aro){ const [z,r]=f.aro, b=P.length/9, ni=40, nr=6; for (let i=0;i<=ni;i++) for (let j=0;j<=nr;j++){ const a=i/ni*2*PI, w=j/nr*2*PI, n=[cos(a)*cos(w),sin(a)*cos(w)*.9,sin(w)]; const q=r+.009*cos(w); v([q*cos(a),q*sin(a)*.92,z+.009*sin(w)+.05*cos(a)],n,0,0); } for (let i=0;i<ni;i++) for (let j=0;j<nr;j++){ const a=b+i*(nr+1)+j, c=a+nr+1; I.push(a,a+1,c,a+1,c+1,c); } }
  for (const [r,z,n] of f.placas||[]) for (let i=0;i<n;i++){ const a=i/n*2*PI, c=[cos(a),sin(a),0], s=[-sin(a),cos(a),0], w=.026, h=.03, e=r+.003, b=P.length/9; for (const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) v([c[0]*e+s[0]*w*x*(y<0?.55:1),c[1]*e+s[1]*w*x*(y<0?.55:1),z+h*y],[c[0]+s[0]*x*.25,c[1]+s[1]*x*.25,y*.2],0,0); I.push(b,b+1,b+2,b,b+2,b+3); }
  return {v:new Float32Array(P),i:new Uint16Array(I),f}; }
// a medalha, presa ao tronco: duas pontas de fita no pescoço e o disco no peito
function malhaMedalha(){ const P=[], I=[], v=(p,n,m,u)=>{ P.push(...p,...n,m,u,1); return P.length/9-1; }; for (const s of [1,-1]){ const l=[[.075,.0,.535],[.085,.085,.5],[.062,.135,.44],[.012,.158,.33]], b=P.length/9; l.forEach(([x,y,z],k)=>{ const w=.013; for (const e of [-1,1]) v([s*x+e*w,y+.004,z+(k<1?0:e*s*.004)],[s*.25,.95,.2],2,e>0?1:0); }); for (let k=0;k<3;k++) I.push(b+k*2,b+k*2+1,b+k*2+2,b+k*2+1,b+k*2+3,b+k*2+2); }
  const c=[0,.166,.298], R=.036, n=18, b=v([c[0],c[1]+.006,c[2]],[0,1,0],0,0); for (let i=0;i<=n;i++){ const a=i/n*2*PI; v([c[0]+R*cos(a),c[1]+.004,c[2]+R*sin(a)],[cos(a)*.35,.93,sin(a)*.35],0,0); } for (let i=0;i<=n;i++){ const a=i/n*2*PI; v([c[0]+R*cos(a),c[1]-.006,c[2]+R*sin(a)],[cos(a),0,sin(a)],0,0); } for (let i=0;i<n;i++){ I.push(b,b+1+i,b+2+i,b+1+i,b+2+n+i,b+2+i,b+2+i,b+2+n+i,b+3+n+i); } return {v:new Float32Array(P),i:new Uint16Array(I)}; }
// a máquina de quem fotografa
function malhaMaquina(){ const P=[], I=[], v=(p,n)=>{ P.push(...p,...n,1,0,0); return P.length/9-1; }, cx=(a,b)=>{ for (let e=0;e<3;e++) for (const s of [0,1]){ const u=(e+1)%3, w=(e+2)%3, q=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{ const p=[]; p[e]=s?b[e]:a[e]; p[u]=i?b[u]:a[u]; p[w]=j?b[w]:a[w]; const n=[0,0,0]; n[e]=s?1:-1; return v(p,n); }); I.push(q[0],q[1],q[2],q[0],q[2],q[3]); } }; cx([-.085,-.04,-.055],[.085,.04,.055]); cx([-.04,.04,-.042],[.04,.26,.042]); cx([-.035,-.03,.055],[.035,.03,.085]); return {v:new Float32Array(P),i:new Uint16Array(I)}; }

// ---------- programas ----------
const SHT={
 // pódio e painéis. m.x: 0 fosco, 1 painel de luz, 2 pano, 3 fio de luz na beirada
 pod:[`in vec3 p,n,c,m; uniform mat4 V; out vec3 w,N,K,M; void main(){ w=p; N=n; K=c; M=m; gl_Position=V*vec4(p,1.); }`,
 `in vec3 w,N,K,M; out vec4 o; uniform vec3 tom,sol,C; uniform float t; uniform sampler2D tx,ru;
 void main(){ vec3 n=normalize(N),E=normalize(C-w),c=K; float f=.36+.16*n.z+.42*max(0.,dot(n,sol))+.1*max(0.,dot(n,E));
  if(M.x>2.5){ float k=fract(M.y*.55-t*.8); o=vec4(K*(.62+.7*smoothstep(.5,.0,k)),1.); return; }
  if(M.x>1.5){ c=texture(tx,M.yz).rgb; f=mix(1.,f,.5); }
  else if(M.x>.5){ float h=t/4.6, s=floor(h), l=mod(s+(M.y<fract(h)*9.?1.:0.),2.); vec2 z=vec2(M.y,M.z+l*.21875), g=fract(z*vec2(640.,320.)), e=fwidth(z*vec2(640.,320.)); c=mix(texture(tx,z).rgb,vec3(1.,.95,.8),smoothstep(.13,.05,abs(M.y-fract(h)*9.+.06))); float a=clamp(1.5-length(e)*1.1,0.,1.); g=smoothstep(0.,.3,g)*smoothstep(1.,.7,g); o=vec4(c*mix(1.12,1.55*g.x*g.y,a*.45),1.); return; }
  else { c*=.93+.14*texture(ru,w.xy*.6).g; c+=pow(max(0.,dot(reflect(-E,n),sol)),26.)*.16; }
  o=vec4(c*f*1.3*tom,1.); }`],
 // metal: reflete um estádio inventado, com céu, torcida nas cores do clube, gramado e refletores
 metal:[`in vec3 p,n,m; uniform mat4 V; uniform vec4 O[3]; out vec3 N,w,l; out vec2 k; void main(){ vec4 a=vec4(p,1.); w=vec3(dot(O[0],a),dot(O[1],a),dot(O[2],a)); N=vec3(dot(O[0].xyz,n),dot(O[1].xyz,n),dot(O[2].xyz,n)); l=p; k=m.xy; gl_Position=V*vec4(w,1.); }`,
 `in vec3 N,w,l; in vec2 k; out vec4 o; uniform vec3 C,cor,ca,cb,tom; uniform float t; uniform sampler2D ru;
 vec3 volta(vec3 d){ float z=d.z, a=atan(d.y,d.x); vec3 c=mix(vec3(.17,.19,.27),vec3(.025,.035,.08),clamp((z-.4)*1.7,0.,1.)); float g=texture(ru,vec2(a*.95,z*1.6)).g; vec3 pu=(mix(ca,cb,smoothstep(.42,.6,texture(ru,vec2(a*.8,z*2.1)).b))*.55+.2)*(.3+.8*g); pu=mix(vec3(dot(pu,vec3(.3,.59,.11))),pu,.5); c=mix(c,pu,smoothstep(.5,.3,z)); c=mix(c,vec3(.13,.18,.145)*(.7+.4*g),smoothstep(.05,-.12,z)); c+=vec3(.75,.78,.85)*smoothstep(.05,.01,abs(z-.02)); float s=abs(fract(a*1.2732+.5)-.5)*2.; return c+vec3(4.6,4.4,4.)*smoothstep(.34,.06,s)*smoothstep(.09,.03,abs(z-.48)); }
 void main(){ vec3 n=normalize(N),E=normalize(C-w); if(dot(n,E)<0.) n=-n; float v=max(0.,dot(n,E)), f=pow(1.-v,5.); vec3 r=reflect(-E,n), c; int m=int(k.x+.5);
  if(m==2){ c=mix(ca,cb,step(.28,abs(k.y-.5)))*(.55+.3*max(0.,n.z)+.25*v); o=vec4(c*tom,1.); return; }
  if(m>0){ vec3 b=m==3?vec3(.03,.27,.15):m==4?vec3(.06,.13,.42):vec3(.06,.05,.045); c=b*(.55+.6*max(0.,n.z)+.35*v)+min(volta(r),vec3(1.4))*(.05+.4*f); o=vec4(c,1.); return; }
  float g=1.; if(k.y>1.5){ float R=length(l.xy), a=atan(l.y,l.x);
   if(R<.053){ float s=abs(fract(a*.7958+.75)-.5)*2.; g=R<mix(.017,.047,s*s)?1.3:.5; }
   else if(R>.083&&R<.16) g=.9+.34*sin(a*44.);
   else if(R>.178&&R<.222){ float q=fract(a*3.8197), y=(R-.18)/.04, b=smoothstep(.02,.06,q)*smoothstep(.98,.94,q)*smoothstep(0.,.08,y)*smoothstep(1.,.92,y), t=step(.3,fract(y*3.))*step(abs(q-.5),.36)*step(.35,fract(sin(floor(q*22.)+floor(y*3.)*7.+floor(a*3.8197)*13.)*4375.85)); g=mix(.45,1.15-.5*t,b); }
   g=mix(1.,g,clamp(1.3-fwidth(R)*90.,0.,1.)); }
  else if(k.y>.5){ float a=.05*sin(l.z*620.)*clamp(1.4-fwidth(l.z)*420.,0.,1.); r=normalize(r+vec3(0.,0.,a)); }
  c=volta(r)*mix(cor,vec3(1.),f*.8)*1.15+cor*(.27+.26*max(0.,n.z)+.16*v*v); c*=g; o=vec4(1.-exp(-c*1.45),1.); }`],
 // papel picado: sai do canhão, perde força no ar, cai girando e fica no chão ou no degrau. p: lugar e hora; k: força, volta (inteiro) e sorteio (fração)
 papel:[`in vec2 q; in vec4 p,k; in vec3 c; uniform mat4 V; uniform vec3 C; uniform float t; uniform vec4 d0,d1; out vec3 z;
 float chao(vec2 q){ float x=abs(q.x-52.5); return x<d0.x&&q.y>d0.y&&q.y<d0.z?d0.w+.012:x<d1.x&&q.y>d1.y&&q.y<d1.z?d1.w+.012:.012; }
 void main(){ float s=fract(k.w), per=floor(k.w), T=t-p.w, vida=1.; if(T<0.){ gl_Position=vec4(3.,3.,3.,1.); return; } if(per>0.){ T=mod(T,per); vida=smoothstep(0.,.3,T)*smoothstep(per,per-.6,T); }
  float kd=1.7+s*.9; vec3 vt=vec3(.3*sin(s*50.),.3*cos(s*70.),-.95-.65*fract(s*7.3)), d=(k.xyz-vt)/kd; float tl=(p.z-.012+d.z)/-vt.z, g=chao(p.xy+d.xy+vt.xy*tl); tl=(p.z-g+d.z)/-vt.z;
  float a=min(T,tl); vec3 w=p.xyz+d*(1.-exp(-kd*a))+vt*a; float r=s*61.+a*(6.+7.*fract(s*13.)), al=s*37.+a*1.3; vec2 h=vec2(cos(al),sin(al)); w.xy+=h.yx*sin(r*.5)*.13; bool ar=T<tl; w.z=ar?max(w.z,g):g+.004*fract(s*91.);
  vec3 e1=vec3(h,0.), e2=ar?vec3(-h.y*cos(r),h.x*cos(r),sin(r)):vec3(-h.y,h.x,0.), n=cross(e1,e2), E=normalize(C-w); float tm=max(1.,distance(w,C)/15.)*vida*smoothstep(1.,2.8,distance(w,C)); w+=(e1*q.x*.064+e2*(q.y-.5)*.036)*tm;
  float b=.6+.42*abs(n.z)+(ar?pow(abs(dot(n,normalize(E+vec3(0.,0.,1.)))),24.)*.7:0.); z=c*b; gl_Position=V*vec4(w,1.); }`,
 `in vec3 z; out vec4 o; uniform vec3 tom; void main(){ o=vec4(z*tom,1.); }`],
 // fita: cada ponto dela passa por onde a ponta já passou
 fita:[`in vec2 q; in vec4 p,k; in vec3 c; uniform mat4 V; uniform vec3 C; uniform float t; out vec3 z;
 void main(){ float s=fract(k.w); if(t<p.w||t>p.w+13.){ gl_Position=vec4(3.,3.,3.,1.); return; } float a=max(0.,t-p.w-q.x*.62), kd=1.15+s*.3; vec3 vt=vec3(0.,0.,-1.25-s*.5), d=(k.xyz-vt)/kd; a=min(a,(p.z-.02+d.z)/-vt.z); float e=exp(-kd*a); vec3 w=p.xyz+d*(1.-e)+vt*a, v=k.xyz*e+vt*(1.-e); w.xy+=.2*vec2(sin(q.x*15.+a*4.+s*9.),cos(q.x*12.+a*3.5+s*5.))*min(1.,a*.8); w.z=max(w.z,.02);
  vec3 E=normalize(C-w), l=cross(normalize(v+vec3(1e-3)),E); w+=l/max(length(l),.05)*(q.y-.5)*.055*max(1.,distance(w,C)/13.)*smoothstep(1.,2.8,distance(w,C)); z=c*(.72+.4*abs(sin(q.x*15.+a*4.+s*9.))); gl_Position=V*vec4(w,1.); }`,
 `in vec3 z; out vec4 o; uniform vec3 tom; void main(){ o=vec4(z*tom,1.); }`],
 // faíscas: fogos no céu (modo 0) e chafariz de luz ao lado do pódio (modo 1). F: lugar e idade, ou lugar e força
 fogo:[`in vec4 p,k; uniform mat4 V; uniform vec4 F; uniform float t,modo,px; uniform vec3 cor; out vec4 z;
 void main(){ vec3 w; float a,l,r; if(modo<.5){ a=F.w-k.x*.45; float e=(1.-exp(-1.9*max(a,0.)))/1.9; w=F.xyz+p.xyz*(17.+7.*k.y)*e-vec3(0.,0.,1.5*a*a); l=a<0.?0.:pow(max(0.,1.-a/2.4),1.2)*(1.-k.x*.86)*(.78+.22*sin(t*46.+k.y*90.)); r=.42*(1.-k.x*.45); }
  else { a=fract(t*1.3+k.y); float T=a*.95; w=F.xyz+vec3(p.xy*T,(7.2+p.z*1.8)*T-5.4*T*T); l=F.w*(1.-a)*(.7+.3*sin(t*60.+k.y*50.)); r=.085; }
  if(l<.012){ gl_Position=vec4(3.,3.,3.,1.); return; } gl_Position=V*vec4(w,1.); gl_PointSize=clamp(r*px/max(.5,gl_Position.w),1.6,30.); z=vec4(mix(cor,vec3(1.),pow(l,2.5)*.85),l); }`,
 `in vec4 z; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; o=vec4(z.rgb*z.a*pow(1.-r,1.5)*1.25,1.); }`],
 feixe:[`in vec3 p; in vec2 m; in vec4 c; uniform mat4 V; out vec2 z; out vec4 k; void main(){ z=m; k=c; gl_Position=V*vec4(p,1.); }`,`in vec2 z; in vec4 k; out vec4 o; void main(){ o=vec4(k.rgb*k.a*pow(max(0.,1.-abs(z.x)),1.6)*pow(max(0.,1.-z.y),1.4),1.); }`]
};

// ---------- pódio ----------
// o da frente e o de trás: [começo, fim, altura], a partir do meio do campo. Sem taça, no acesso, a festa é no gramado
const DEGRAUS=[[-.16,1.62,.46],[-1.78,-.16,.9]];
let u=null, el=null, cvs=null, d=null, S=null, J=null, G=null, M=null, t=0, raf=0, ult=0, some=0, on=false, falhou=false, pede=0, salto=0, legenda='';
// folha dos painéis: dois recados de 2048 por 224 e o pano dos totens
function folha(m){ const c=document.createElement('canvas'); c.width=2048; c.height=1024; const g=c.getContext('2d'), css=(z,f=1)=>`rgb(${z.map(x=>min(255,x*f)|0)})`, F='Archivo,Arial Black,Arial,sans-serif', fd=m.fd, tx=m.tx, ouro='#ffd24a';
  const linha=(s,x,y,h,w,cor,peso=900)=>{ g.font=`${peso} ${h}px ${F}`; g.textAlign='center'; g.textBaseline='middle'; const k=min(1,w/g.measureText(s).width); g.save(); g.translate(x,y); g.scale(k,min(1,k*1.3)); g.fillStyle=cor; g.fillText(s,0,h*.05); g.restore(); };
  [[m.titulo,m.nome],[m.clube,m.ano]].forEach(([a,b],i)=>{ const y=i*224; const l=g.createLinearGradient(0,y,0,y+224); l.addColorStop(0,css(fd,1.12)); l.addColorStop(1,css(fd,.66)); g.fillStyle=l; g.fillRect(0,y,2048,224); g.fillStyle=css(tx); g.globalAlpha=.08; for (let x=-200;x<2048;x+=112){ g.beginPath(); g.moveTo(x,y+224); g.lineTo(x+56,y+224); g.lineTo(x+190,y); g.lineTo(x+134,y); g.fill(); } g.globalAlpha=1; g.fillStyle=ouro; g.fillRect(0,y,2048,7); g.fillRect(0,y+217,2048,7); linha(a,1024,y+(b?88:114),b?122:150,1430,css(tx)); if (b) linha(b,1024,y+176,54,1400,ouro,800); for (const x of [150,1898]) escudo(g,m.esc,x,y+112,172); });
  { const y=448, w=192, h=576, k=g.createLinearGradient(0,y,w,y); k.addColorStop(0,css(fd,.8)); k.addColorStop(.5,css(fd,1.1)); k.addColorStop(1,css(fd,.74)); g.fillStyle=k; g.fillRect(0,y,w,h); g.fillStyle=css(m.b); g.fillRect(0,y,14,h); g.fillRect(w-14,y,14,h); g.fillStyle=ouro; g.fillRect(14,y,3,h); g.fillRect(w-17,y,3,h); escudo(g,m.esc,w/2,y+118,140); g.save(); g.translate(w/2,y+388); g.rotate(-PI/2); linha(m.titulo,0,0,74,330,css(tx)); g.restore(); }
  return c; }
function escudo(g,e,x,y,h){ if (!e?.im) return; const {im,f}=e; if (f.n!=null){ const l=im.naturalWidth/f.cols; g.drawImage(im,f.n%f.cols*l,floor(f.n/f.cols)*l,l,l,x-h/2,y-h/2,h,h); } else { const W=im.naturalWidth||200, H=im.naturalHeight||228, k=min(h/H,h*1.1/W); g.drawImage(im,x-W*k/2,y-H*k/2,W*k,H*k); } }
// monta caixas, paredes e fios de luz numa malha só
function oficina(){ const P=[], I=[], v=(p,n,c,q)=>{ P.push(X0+p[0],Y0+p[1],p[2],...n,...c,...q); return P.length/12-1; };
  const face=(a,b,c,e,n,cor,q=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]])=>{ const i=v(a,n,cor,q[0]); v(b,n,cor,q[1]); v(c,n,cor,q[2]); v(e,n,cor,q[3]); I.push(i,i+1,i+2,i,i+2,i+3); };
  const caixa=(x0,y0,z0,x1,y1,z1,c,topo=c)=>{ face([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0],c); face([x1,y0,z0],[x0,y0,z0],[x0,y0,z1],[x1,y0,z1],[0,-1,0],c); face([x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[-1,0,0],c); face([x1,y1,z0],[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[1,0,0],c); face([x0,y1,z1],[x1,y1,z1],[x1,y0,z1],[x0,y0,z1],[0,0,1],topo); };
  const fio=(a,b,h=.045)=>{ const l=hypot(b[0]-a[0],b[1]-a[1]), n=[(b[1]-a[1])/l,-(b[0]-a[0])/l,0].map(x=>-x), z=[1,.80,.32]; face([a[0]+n[0]*.012,a[1]+n[1]*.012,a[2]-h],[b[0]+n[0]*.012,b[1]+n[1]*.012,b[2]-h],[b[0]+n[0]*.012,b[1]+n[1]*.012,b[2]],[a[0]+n[0]*.012,a[1]+n[1]*.012,a[2]],n,z,[[3,0,0],[3,l,0],[3,l,1],[3,0,1]]); };
  return {face,caixa,fio,cinza:cf([38,42,50]),pronta:()=>({v:new Float32Array(P),i:new Uint16Array(I)})}; }
function malhaPodio(m){ const W=m.W, {face,caixa,fio,cinza,pronta}=oficina(), piso=cf([58,62,72]), saia=cf(m.fd.map(x=>x*.62));
  { const [a,b]=DEGRAUS; caixa(-W,a[0],0,W,a[1],a[2],saia,piso); caixa(-W,b[0],0,W,b[1],b[2],saia,cf([70,75,86])); fio([-W,a[1],a[2]],[W,a[1],a[2]]); fio([-W,a[0]+.001,b[2]],[W,a[0]+.001,b[2]]); fio([W,b[0],b[2]],[-W,b[0],b[2]]); for (const s of [-1,1]) for (const [k,z] of [[0,.3],[1,.6]]) caixa(s*W+(s<0?-.62+k*.31:0),b[0]+.25,0,s*W+(s<0?0:.62-k*.31),b[1]-.2,z,cinza,piso); }
  // painel na frente, um pouco deitado, com as costas de metal
  { const w=W+.35, y=2.12, h=.86; face([-w,y+.12,.04],[w,y+.12,.04],[w,y,h],[-w,y,h],[0,.99,.14],[1,1,1],[[1,0,.2165],[1,1,.2165],[1,1,.002],[1,0,.002]]); face([w,y-.03,.02],[-w,y-.03,.02],[-w,y-.03,h],[w,y-.03,h],[0,-1,0],cinza); face([-w,y,h],[w,y,h],[w,y-.03,h],[-w,y-.03,h],[0,0,1],cinza); for (const s of [-1,1]) face([s*w,y-.03,.02],[s*w,y+.12,.04],[s*w,y,h],[s*w,y-.03,h],[s,0,0],cinza); for (let x=-w+.5;x<w;x+=1.4) caixa(x,y-.5,0,x+.05,y-.03,.05,cinza); }
  // totens dos dois lados, com o escudo
  for (const s of [-1,1]){ const x=s*(W+1.15), y=-1.5, w=.6, h=3.75; caixa(x-w-.05,y-.16,0,x+w+.05,y+.16,.09,cinza); caixa(x-w,y-.09,.09,x+w,y+.09,.09+h,cinza); for (const e of [1,-1]) face([x-e*w,y+e*.1,.09],[x+e*w,y+e*.1,.09],[x+e*w,y+e*.1,.09+h],[x-e*w,y+e*.1,.09+h],[0,e,0],[1,1,1],[[2,.0,.999],[2,.09375,.999],[2,.09375,.4385],[2,0,.4385]]); }
  // canhões de papel
  for (const [x,y] of m.can){ caixa(x-.2,y-.2,0,x+.2,y+.2,.24,cf([24,26,30])); caixa(x-.09,y-.09,.24,x+.09,y+.09,.62,cf([150,156,166]),cf([14,14,16])); }
  return pronta(); }
// a sombra do conjunto no gramado: só as caixas grandes
function malhaVulto(m){ const P=[], I=[], cx=(x0,y0,x1,y1,z)=>{ const b=P.length/4; for (const h of [0,z]) for (const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]) P.push(X0+x,Y0+y,h,0); I.push(b+4,b+5,b+6,b+4,b+6,b+7); for (let i=0;i<4;i++){ const j=(i+1)%4; I.push(b+i,b+j,b+4+j,b+i,b+4+j,b+4+i); } }; const W=m.W; for (const [a,b,z] of DEGRAUS) cx(-W,a,W,b,z); cx(-W-.35,2.08,W+.35,2.2,.86); for (const s of [-1,1]) cx(s*(W+1.15)-.6,-1.6,s*(W+1.15)+.6,-1.4,3.84); return {v:new Float32Array(P),i:new Uint16Array(I)}; }

// ---------- quem está na festa ----------
function monta(dados,mu){ d=dados; const c=d.c, ano=u.anoK(), P=CENAS.gente, k=mu.k, kg=mu.kg, xi=d.xi.filter(p=>p), fora=(d.fora||[]).filter(p=>p), cap=xi.find(p=>p.i===d.cap)||xi.find(p=>p.p[0]!==0)||xi[0], eu=d.eu!=null&&xi.concat(fora).find(p=>p.i===d.eu), alt=p=>u.look(p).al||181, r=sorte(c.i*31+ano+7);
  const roupa=p=>P.jogador(mu.S,p,p.p[0]===0?kg:k,{cap:p===cap,luva:0,num:d.num?.[p.i]});
  let l=xi.filter(p=>p!==cap&&p!==eu); const extra=fora.filter(p=>p!==eu), joga=d.tec&&extra.length>7?extra.slice(4,10):extra.length>3&&d.tec?extra.slice(-4):[], sobra=extra.filter(p=>!joga.includes(p)).slice(0,4); l=l.concat(sobra).sort((a,b)=>alt(a)-alt(b));
  const nf=min(6,ceil(l.length/2.2))-(eu&&eu!==cap?1:0), frente=l.slice(0,nf), tras=l.slice(nf), N=[], taca=!d.acesso; if (eu&&eu!==cap) frente.unshift(eu);
  J={P:[],B:{x:-500,y:0,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}; const poe=(p,o)=>{ const g=roupa(p), q={id:p.i,nome:p.n,s:0,gk:p.p[0]===0,fora:0,g,f:r(),v:.92+r()*.28,h:.7+r()*.45,est:r(),...o}; J.P.push(q); return q; };
  poe(cap,{n:0,x:0,y:.74,z:DEGRAUS[0][2]}); frente.forEach((p,i)=>{ const n=(i&1?-1:1)*(1+(i>>1)); poe(p,{n,x:n*.93,y:.74-abs(n)*.02,z:DEGRAUS[0][2]}); }); tras.forEach((p,i)=>{ const x=(i-(tras.length-1)/2)*.9; poe(p,{x,y:-.88,z:DEGRAUS[1][2],tras:1}); });
  const W=max(3.4,(tras.length-1)/2*.9+.75,ceil(frente.length/2)*.93+.75); M={...mu,W,taca,can:[[-W-.75,1.35],[W+.75,1.35]],fila:[0]}; { const ns=J.P.filter(p=>p.n!=null).map(p=>p.n), a=max(...ns), b=min(...ns), f=[0]; for (let n=1;n<=a;n++) f.push(n); for (let n=a-1;n>=0;n--) f.push(n); for (let n=-1;n>=b;n--) f.push(n); for (let n=b+1;n<0;n++) f.push(n); M.fila=f.length>1?f:[0]; }
  // o técnico e quem joga ele para o alto, de um lado; quem fotografa, na frente
  if (d.tec){ const [gx,gy]=joga.length?[W+4.1,2.3]:[(frente.length/2+1)*.93,.74], g=P.tecnico(d.tec,k); M.tec={x:gx,y:gy,joga:joga.length>0}; joga.forEach((p,i)=>{ const a=i/joga.length*2*PI+.5; poe(p,{roda:a,x:gx+cos(a)*.92,y:gy+sin(a)*.78,z:0}); }); J.P.push({id:-9,nome:'',s:0,gk:false,fora:0,g,f:r(),v:1,h:.8,est:.5,tec:1,x:gx,y:gy,z:joga.length?0:DEGRAUS[0][2]}); }
  J.P.forEach(q=>{ q.x+=X0; q.y+=Y0; q.fx=0; q.fy=1; }); const lado=mu.S.lado, o=mu.o; S=CENA.criar(o); S.gente=[]; S.Emin=[.4,.4];
  M.fotos=[]; for (let i=0;i<6;i++){ const s=i&1?1:-1, n=i>>1, x=s*(2.7+n*1.15), y=4.5+n*.35+(s>0?.25:0), a=atan2(.4-y,-x*.8); const g={x:X0+x,y:Y0+y,v:CENA.visual({s:0,seed:(r()*1e9)|0,tr:2,o:S.o,solto:1}),tipo:'cer',s:-1,ang:a,pose:POSES.foto(),q:0,t:0,f:r(),pul:0}; g.v.est=[2,8,9,14,18,17][i]; g.v.cab=CORPO.CAB[i*3%5]; S.gente.push(g); M.fotos.push(g); }
  t=0; }
// em que vez da taça estamos: [quantas já foram, segundos desde que ela subiu]
const vez=t=>{ const k=max(0,floor((t-SOBE-PASSOU)/VOLTA)+1); return [k,t-SOBE-k*VOLTA]; };
const quem=k=>J.P.find(p=>p.n===M.fila[k%M.fila.length])||J.P[0];
// lista de [começo, movimento]: acha o de agora e passa macio a partir do anterior
function segue(l,f,q){ let j=0; while (j<l.length-1&&f>=l[j+1][0]) j++; const at=l[j], w=j?suave((f-at[0])/(at[2]||.3)):1, a=POSES[at[1]](q), pulo=n=>/pula|punho|abraco/.test(n)?max(0,onda(q))*(n==='abraco'?.12:.27):0; if (w>=1) return [a,pulo(at[1])]; const p=l[j-1]; return [entre(POSES[p[1]](q),a,w),mis(pulo(p[1]),pulo(at[1]),w)]; }
const FESTAS=[['pula','canta'],['pula','abraco'],['punho','pula'],['pula','palmas'],['alto','pula'],['pula','punho'],['canta','abraco']];
function gesto(p){ p.hu='r'; p.fa=p.est>.35?1:0; const q=t*1.5*p.v+p.f, [k,f]=vez(t); let ps,pul=0,ang=FRENTE,x=p.x,y=p.y,z=p.z;
  if (p.tec&&M.tec.joga){ const ini=SOBE+VOLTA*.72, w=suave((t-ini)/.5), c=((t+.2)%1.75)/1.75, h=c<.12||c>.88?0:sin((c-.12)/.76*PI), [a,b]=segue([[-9,'palmas'],[0,'pula']],f,q); if (w<=0) return [a,0,ang,z+b,0,x,y]; ps=entre(a,POSES.voa(t*.9),w); return [ps,0,FRENTE-w*1.2+t*.12*w,mis(z+b,1.18+h*.95,w),0,x,y]; }
  if (p.roda!=null){ const ini=SOBE+VOLTA*.72, w=suave((t-ini)/.5), c=((t+.2)%1.75)/1.75, [a,b]=segue([[-9,'palmas'],[0,FESTAS[(p.est*7)|0][0]]],f,q); return [entre(a,POSES.joga(c),w),0,atan2(M.tec.y+Y0-p.y,M.tec.x+X0-p.x),z+b*(1-w),0,x,y]; }
  if (!M.taca){ const e=FESTAS[(p.est*7)|0], c=(t*.21+p.f)%2|0; [ps,pul]=segue([[-1,e[c]]],0,q); return [ps,0,ang,z+pul*p.h,0,x,y]; }
  const dono=quem(k), prox=quem(k+1), ant=k?quem(k-1):null;
  if (p===dono){ const g=f<0?q*.9:f*1.1; ps=f<-TAMBOR?POSES.leva(g):f<-.32?entre(POSES.leva(g),POSES.baixa(g),suave((f+TAMBOR)/.42)):f<BAIXA?entre(POSES.baixa(g),POSES.ergue(g),suave((f+.32)/.34)):entre(POSES.ergue(g),POSES.leva(g),suave((f-BAIXA)/.5)); if (f>-.1&&f<.5) pul=.24*sin(cl((f+.1)/.6,0,1)*PI); else if (f>=.5&&f<BAIXA) pul=.05*max(0,onda(g)); if (f>PASSA-.4) ang+=(prox.x>p.x?-1:1)*.62*suave((f-PASSA+.4)/.4); else if (ant&&f<-TAMBOR+.4) ang+=(ant.x>p.x?-1:1)*.62*(1-suave((f+TAMBOR)/.4)); return [ps,0,ang,z+pul,0,x,y]; }
  if (p===prox&&f>PASSA-.6){ const w=suave((f-PASSA+.6)/.45); ps=entre(POSES.palmas(q),POSES.leva(q),w); ang+=(dono.x>p.x?-1:1)*.62*w; return [ps,0,ang,z,0,x,y]; }
  const e=FESTAS[(p.est*7+k*3|0)%7].map(n=>n==='abraco'&&[dono,prox].some(z=>hypot(z.x-x,z.y-y)<1.4)?'canta':n), seq=[[-9,'palmas'],[-TAMBOR+p.f*.25,'tambor',.35],[-.08-p.f*.05,e[0],.2],[2.7+p.est*1.8,e[1],.4],[BAIXA+p.f*.6,'palmas',.4]]; [ps,pul]=segue(seq,f,q);
  // olha para a taça
  const m=taca.p, rel=cl(atan2(m[1]-y,m[0]-x)-FRENTE,-1,1); ps={...ps,c:[ps.c[0]-(m[2]>z+1.8?.1:0),cl(ps.c[1]-rel*.62,-.8,.8)]}; return [ps,0,ang-rel*.16,z+pul*p.h,0,x,y]; }
// lugar e giro da taça: entre as mãos de quem está com ela
const taca={p:[0,0,2],k:new Float32Array(12)};
function maosDe(p){ const e=gesto(p), o=CORPO3.ossos(e[0],p.g.v.lg||1), s=p.g.v.esc||1, fx=cos(e[2]), fy=sin(e[2]), w=h=>[e[5]+(fx*h[1]-fy*h[0])*s,e[6]+(fy*h[1]+fx*h[0])*s,e[3]+h[2]*s], a=w(CORPO3.mao(o,0)), b=w(CORPO3.mao(o,1)); return {m:mis(a,b,.5),ang:e[2],a,b}; }
function poeTaca(){ if (!M.taca) return; const [k,f]=vez(t), D=quem(k), h=maosDe(D), F=PERFIS[M.forma]||PERFIS.taca; let m=h.m, ang=h.ang; const alto=f<BAIXA?suave((f+.32)/.34):1-suave((f-BAIXA)/.5), baixo=f<BAIXA?(1-alto)*suave((f+TAMBOR)/.42):0; let pega=mis(F.m,F.p,alto); if (F.plano) pega=.5-.42*alto; let tomba=-baixo*.55+alto*(.05+.05*onda(f*1.1));
  if (f>PASSA){ const w=suave((f-PASSA)/(PASSOU-PASSA)), n=maosDe(quem(k+1)); m=mis(h.m,n.m,w); m[2]+=.05*sin(w*PI); m[1]+=.1*sin(w*PI); ang=mis(h.ang,n.ang,w); } const e=M.esc3, fx=cos(ang), fy=sin(ang), s=[-fy,fx,0]; let fr=[fx*cos(tomba),fy*cos(tomba),sin(tomba)], up=[-fx*sin(tomba),-fy*sin(tomba),cos(tomba)]; const q=F.h*e; let base=m.map((x,i)=>x-up[i]*q*pega);
  if (F.plano){ base=m.map((x,i)=>x+up[i]*q*(.5-pega)+fr[i]*(.1-.07*alto)); [fr,up]=[up,fr]; } for (let i=0;i<3;i++){ taca.k[i*4]=s[i]*e; taca.k[i*4+1]=fr[i]*e; taca.k[i*4+2]=up[i]*e; taca.k[i*4+3]=base[i]; } taca.p=F.plano?base:base.map((x,i)=>x+up[i]*q*.6); taca.alto=alto; }

// a cena é no estádio do clube; seleção, ou clube sem ficha, fica com o estádio geral
const casa=(c,ano)=>{ try{ return c.nac?undefined:ARENAS.doClube(c,ano>1800?{ano:+ano}:{}); }catch(x){ return undefined; } };

// ---------- desenho ----------
const UM=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]), sorteia=(i,n)=>{ const x=sin(i*12.9898+n*78.233)*43758.5453; return x-floor(x); };
// muitos papéis de uma vez: q é a forma de um, x traz de cada um o lugar, a hora, a força, o giro e a cor
function porcao(gl,q,x){ const bs=[gl.createBuffer(),gl.createBuffer()], cheio=(b,x)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x),gl.STATIC_DRAW); }, vao=gl.createVertexArray(); gl.bindVertexArray(vao); cheio(bs[0],q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); cheio(bs[1],x); for (const [l,n,o] of [[1,4,0],[7,4,16],[3,3,32]]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o); gl.vertexAttribDivisor(l,1); } gl.bindVertexArray(null); return {vao,bs,n:x.length/11,nq:q.length/2}; }
const PAPEL=[-.5,0,.5,0,-.5,1,.5,1], FITA=[]; for (let i=0;i<=20;i++) FITA.push(i/20,0,i/20,1);
function recursos(a){ const gl=a.gl; if (G?.gl===gl&&G.M===M) return G; const at=[['p',3,0],['n',3,3],['m',3,6],['b',1,8]], f=x=>a.malhaGL(x.v,x.i,9,at), pd=malhaPodio(M), vt=malhaVulto(M), r=sorte(5), A=[], Fi=[], meio=PALCO.fraco?.5:1;
  const cor=l=>l[r()*l.length|0], vivas=M.cores.filter(x=>max(...x)>.5), tiro=(l,h,n,v0,v1,abre)=>{ for (let i=0;i<n;i++){ const s=i&1, [x,y]=M.can[s], e=(s?-1:1)*(.06+r()*abre), v=v0+r()*(v1-v0), b=(r()-.42)*.8; l.push(X0+x,Y0+y,.62,h+r()*.2,sin(e)*v,b*v*.42,cos(e)*v*(.8+.2*r()),r()*.998+.001,...cor(l===Fi?vivas:M.cores)); } };
  for (let k=0;k<6;k++){ tiro(A,SOBE-.05+k*VOLTA,(k?360:1500)*meio|0,12,33,.68); tiro(Fi,SOBE-.05+k*VOLTA,k?8:28,16,29,.6); } for (let i=0;i<1000*meio;i++) A.push(X0+(r()-.5)*32,Y0-10+r()*26,9+r()*7,SOBE+r()*15,0,0,0,15+r()*.998+.001,...cor(M.cores));
  const pt=[], ch=[]; for (let i=0;i<96;i++){ const z=1-2*(i+.5)/96, w=i*2.39996, q=sqrt(1-z*z), v=.84+r()*.2, s=r(); for (let j=0;j<5;j++) pt.push(q*cos(w)*v,q*sin(w)*v,z*v,0,j/5,s,0,0); } for (let i=0;i<200;i++) ch.push((r()-.5)*1.5,(r()-.5)*1.5,r(),0,0,r(),0,0);
  const vb=gl.createBuffer(), vf=gl.createVertexArray(); gl.bindVertexArray(vf); gl.bindBuffer(gl.ARRAY_BUFFER,vb); for (const [l,n,o] of [[1,3,0],[4,2,12],[3,4,20]]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o); } gl.bindVertexArray(null);
  return G={gl,M,tx:a.textura(folha(M),{aniso:8}),pod:a.malhaGL(pd.v,pd.i,12,[['p',3,0],['n',3,3],['c',3,6],['m',3,9]]),vulto:a.malhaGL(vt.v,vt.i,4,[['p',3,0],['b',1,3]]),taca:M.taca?f(malhaTaca(M.forma)):null,med:f(malhaMedalha()),maq:f(malhaMaquina()),papel:porcao(gl,PAPEL,A),fita:porcao(gl,FITA,Fi),fogo:a.malhaGL(new Float32Array(pt),null,8,[['p',4,0],['k',4,4]]),chaf:a.malhaGL(new Float32Array(ch),null,8,[['p',4,0],['k',4,4]]),vf,vb}; }
// devolve à placa de vídeo tudo o que a cena guardou nela
function devolve(g){ const gl=g?.gl; if (!gl||gl.isContextLost()) return; for (const f of [...Object.values(g),...(g.piso||[])]){ if (!f||typeof f!=='object') continue; if (f instanceof WebGLTexture) gl.deleteTexture(f); else if (f instanceof WebGLBuffer) gl.deleteBuffer(f); else if (f instanceof WebGLVertexArrayObject) gl.deleteVertexArray(f); else if (f.vao){ gl.deleteVertexArray(f.vao); for (const b of f.bs||[f.vb,f.ib]) if (b) gl.deleteBuffer(b); if (f.tex) gl.deleteTexture(f.tex); } } }
const peca=(gl,f)=>{ gl.bindVertexArray(f.vao); gl.drawElements(gl.TRIANGLES,f.n,gl.UNSIGNED_SHORT,0); };
// a máquina na mão de cada fotógrafo
function maquinas(a,mt,maq){ const gl=a.gl, C=[a.cam.x,a.cam.y,a.cam.z]; for (const p of M.fotos){ if (hypot(p.x-C[0],p.y-C[1])<1.3) continue; p.o??=CORPO3.ossos(p.pose,p.v.lg||1); const e=p.v.esc||1, h=mis(CORPO3.mao(p.o,0),CORPO3.mao(p.o,1),.5), fx=cos(p.ang), fy=sin(p.ang), q=[p.x+(fx*(h[1]+.03)-fy*h[0])*e,p.y+(fy*(h[1]+.03)+fx*h[0])*e,h[2]*e+.03], c=.98, s=.2; p.lente=[q[0]+fx*.27,q[1]+fy*.27,q[2]+.06]; a.val(mt,'O',new Float32Array([-fy,fx*c,-fx*s,q[0],fx,fy*c,-fy*s,q[1],0,s,c,q[2]])); peca(gl,maq); } }
function solidos(a,l,sombras){ const gl=a.gl, g=recursos(a), Q=S.cl, C=[a.cam.x,a.cam.y,a.cam.z], sol=[-.18,.3,.94]; a.poeTx(4,g.tx); a.usa('pod',{tom:Q.tom,sol,C,t,tx:4,ru:0}); peca(gl,g.pod);
  const mt=a.usa('metal',{C,ca:cf(M.fd),cb:cf(M.b),tom:Q.tom,t,ru:0,cor:MATERIAL[M.metal]}); if (g.taca){ a.val(mt,'O',taca.k); peca(gl,g.taca); }
  // medalhas de quem ganhou e as máquinas de quem fotografa
  if (M.taca){ a.val(mt,'cor',MATERIAL.ouro); const meus=new Set(J.P.filter(p=>!p.tec).map(p=>VISAO.figura(p.g.v))); for (const [f,k,,,,,vs] of l) if (meus.has(f)&&vs>.5){ a.val(mt,'O',CORPO3.tronco(k)); peca(gl,g.med); } }
  maquinas(a,mt,g.maq);
  // papel e fitas
  const [d0,d1]=DEGRAUS.map(([y0,y1,z])=>[M.W,Y0+y0,Y0+y1,z]); for (const n of ['papel','fita']){ a.usa(n,{C,t,d0,d1,tom:Q.tom}); gl.bindVertexArray(g[n].vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,g[n].nq,g[n].n); }
  noDegrau(a,g,l,sombras); }
// as sombras em cima do pódio: cada degrau recebe a sua, sem passar da beirada
function noDegrau(a,g,l,sombras){ const gl=a.gl; gl.enable(gl.STENCIL_TEST); gl.stencilMask(255); gl.clear(gl.STENCIL_BUFFER_BIT); if (!g.piso){ g.piso=DEGRAUS.map(([y0,y1,z])=>a.malhaGL(new Float32Array([[-1,y0],[1,y0],[1,y1],[-1,y1]].flatMap(([x,y])=>[X0+x*M.W,Y0+y,z+.004,0])),new Uint16Array([0,1,2,0,2,3]),4,[['p',3,0],['b',1,3]])); }
  const plano=a.usa('feixe'); gl.colorMask(false,false,false,false); gl.depthMask(false); g.piso.forEach((f,i)=>{ gl.stencilMask(16<<i); gl.stencilFunc(gl.ALWAYS,255,255); gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE); peca(gl,f); }); gl.colorMask(true,true,true,true); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const gs=a.usa('som'); DEGRAUS.forEach(([,,z],i)=>{ a.val(gs,'ch',z); sombras.forEach(([dx,dy,f],n)=>{ gl.stencilMask(1<<n); gl.stencilFunc(gl.EQUAL,16<<i,(16<<i)|(1<<n)); gl.stencilOp(gl.KEEP,gl.KEEP,gl.INVERT); a.val(gs,'s',[dx,dy]); a.val(gs,'a',f/256*1.05); for (const [q,k,,x,y] of l){ if (abs(x-X0)>M.W+1||abs(y-Y0)>3) continue; gl.uniform4fv(gs.u.O[0],k); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES,q.n1,gl.UNSIGNED_SHORT,q.n0*2); } if (g.taca){ a.val(gs,'O',taca.k); peca(gl,g.taca); } }); }); a.val(gs,'ch',0);
  gl.disable(gl.STENCIL_TEST); gl.stencilMask(255); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); }
// o que é luz: fogos, chafarizes e canhões de luz que varrem o céu
function luzes(a){ const gl=a.gl, g=recursos(a), px=a.H*a.cam.ay/2, [k,f]=vez(t); gl.blendFunc(gl.ONE,gl.ONE);
  const u=a.usa('fogo',{t,px,modo:0}); gl.bindVertexArray(g.fogo.vao); const alt=16+S.o.tam*6.4; for (let i=0;i<500;i++){ const ini=SOBE+.45+(i<18?i*.4:7.2+(i-18)*1.3); if (ini>t) break; const id=t-ini; if (id>2.9) continue; const sul=i%4===3; a.val(u,'F',[X0+(sorteia(i,1)-.5)*92,sul?128+sorteia(i,2)*14:-56-sorteia(i,2)*20,alt+sorteia(i,3)*19,id]); a.val(u,'cor',M.brilho[i%M.brilho.length]); gl.drawArrays(gl.POINTS,0,g.fogo.n); }
  const forca=M.taca?f>-.05?suave((f+.05)/.15)*(1-suave((f-4.4)/1)):0:t>SOBE?1-suave(((t-SOBE)%VOLTA-4.4)):0; if (forca>.02){ a.val(u,'modo',1); a.val(u,'cor',[1,.72,.26]); gl.bindVertexArray(g.chaf.vao); for (const x of [-M.W-1.95,M.W+1.95]){ a.val(u,'F',[X0+x,Y0+.9,.1,forca]); gl.drawArrays(gl.POINTS,0,g.chaf.n); } }
  const A=[], C=[a.cam.x,a.cam.y,a.cam.z], ac=t<SOBE?.45:1; for (const s of [-1,1]) for (const n of [0,1,2]){ const o=[X0+s*(M.W+1.15+n*.5),Y0-1.5-n*1.6,n?.3:3.95], w=t*(.5+.13*n)+n*2.1+(s>0?1.3:0), v=[s*(.12+.34*sin(w)),-.5+.42*sin(w*.7+1),1], h=hypot(...v), L0=34, b=o.map((x,i)=>x+v[i]/h*L0), e=C.map((x,i)=>x-o[i]), q=[v[1]*e[2]-v[2]*e[1],v[2]*e[0]-v[0]*e[2],v[0]*e[1]-v[1]*e[0]], m=hypot(...q)||1, c=n===1?M.brilho[0]:[.82,.9,1], p=(z,r,i,j)=>A.push(z[0]+q[0]/m*r*i,z[1]+q[1]/m*r*i,z[2]+q[2]/m*r*i,i,j,c[0],c[1],c[2],.2*ac); p(o,.12,-1,0);p(o,.12,1,0);p(b,2.3,1,1);p(o,.12,-1,0);p(b,2.3,1,1);p(b,2.3,-1,1); }
  a.usa('feixe'); gl.bindVertexArray(g.vf); gl.bindBuffer(gl.ARRAY_BUFFER,g.vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES,0,A.length/9); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); }
// clarões das máquinas e o brilho que corre pela taça
function clareia(){ const l=[]; M.fotos.forEach((p,i)=>{ if (p.lente&&(t*(.8+p.f*.5)+p.f*7+i*.37)%1<(taca.alto>.5?.07:.035)) l.push({f:4,p:p.lente,t:2.2,c:[1,1,1,1],e:'tela'}); }); if (M.taca&&taca.alto>.8){ const n=floor(t*2.6), q=t*2.6-n, F=PERFIS[M.forma]||PERFIS.taca, z=F.plano?(sorteia(n,2)-.5)*.3:F.h*(sorteia(n,1)-.6)*.8, a=sin(q*PI); if (sorteia(n,3)<.7) l.push({f:4,p:[taca.p[0]+(sorteia(n,2)-.5)*.22,taca.p[1]+.16,taca.p[2]+z],t:.34*a,c:[1,1,.94,.95*a],e:'tela'}); } return l; }

// ---------- câmeras ----------
// de cada vez que a taça sobe há dois planos: o da taça e, enquanto ela troca de mãos, um da festa em volta
const DUPLAS=[['ergue','grua'],['perto','tecnico'],['tras','fila'],['ergue','alto']], CORTE=4.7;
function plano(){ if (!M.taca){ const c=floor(t/5.4)%5; return [['ergue','grua','tecnico','fila','alto'][c],t%5.4,5.4]; } const [k,f]=vez(t); if (!k&&f<-.12) return ['chega',t,SOBE-.12]; const dk=f>=PASSOU-.02?k+1:k, D=DUPLAS[dk%4]; if (f>=-.12&&f<CORTE) return [D[0],f+.12,CORTE+.12]; const e=DUPLAS[(f<0?k-1:k)%4], x=f<0?f+VOLTA:f; return [e[1],x-CORTE,VOLTA-.12-CORTE]; }
function camera(){ const as=PALCO.w/max(1,PALCO.h), [n,w,D]=plano(), v=cl(w/D,0,1), e=v*.45+suave(v)*.55, zf=DEGRAUS[0][2], W=M.W, k=vez(t)[0], h=M.taca?quem(k).x-X0:0, tc=M.tec?.joga?[M.tec.x,M.tec.y]:[0,0], pe=as<1;
  const P={ chega:[[-1.5,7,zf+1.3],[-.35,4.9,zf+1.2],[0,.74,zf+1.1],[0,.74,zf+1.08],3,3,2,1.75], ergue:[[.3,4.7,zf+.45],[-1.9,8.4,zf+.95],[0,.6,zf+1.62],[0,0,zf+2.5],3.2,9,2.7,5.7], perto:[[h+1.2,3.7,zf+1.45],[h-.45,3.3,zf+1.6],[h,.74,zf+1.78],[h,.74,zf+1.8],1.5,1.4,1.62,1.5],
    tras:[[4.4,-7.4,zf+2.9],[-3.2,-6.3,zf+2.2],[0,1.2,zf+1.5],[0,1.4,zf+1.6],8,8,4.2,4.2], grua:[[-15,19,9.6],[5,13.5,4.9],[0,0,1.9],[0,0,1.8],12,12,7,6], tecnico:[[tc[0]+3.4,tc[1]+5.4,1.3],[tc[0]+.9,tc[1]+5.9,1.6],[tc[0],tc[1],1.75],[tc[0],tc[1],1.75],3.6,3.6,3.7,3.7],
    fila:[[-W*.78,4.35,zf+1.35],[W*.78,4.35,zf+1.35],[-W*.78+.3,.6,zf+1.08],[W*.78-.3,.6,zf+1.08],2.5,2.5,2.05,2.05], alto:[[25,31,19],[7,35,23],[2,-16,12],[-2,-18,13],44,46,27,28] };
  const q=P[n], p=mis(q[0],q[1],e), o=mis(q[2],q[3],e), dx=o[0]-p[0], dy=o[1]-p[1], dz=o[2]-p[2], dist=hypot(dx,dy,dz), la=mis(q[4],q[5],e), al=mis(q[6],q[7],e), balanco=[sin(t*.9)*.004,sin(t*1.27+1)*.003]; legenda=n; const c={x:X0+p[0],y:Y0+p[1],z:p[2],th:atan2(dy,dx)+balanco[0],fi:atan2(dz,hypot(dx,dy))+balanco[1],fov:min(pe?1.3:1.15,2*atan(max(al/2,la/2/as)/dist))}; return c; }

// ---------- na tela ----------
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches, serve=()=>!falhou&&!calmo()&&TV3.opcao==='3d'&&VISAO.da();
const imagem=f=>new Promise(ok=>{ const i=new Image(), z=()=>ok(i.naturalWidth||f.svg?{im:i,f}:null); i.onload=z; i.onerror=()=>ok(null); setTimeout(()=>ok(null),2500); i.src=f.src||CENAS.gente.desenho(f.svg,f.larga?200:240,f.larga?136:274); });
let canto=null; const canta=()=>{ const f=canto; canto=null; f?.(); };
function abre(caixa,dados,som,rot){ fecha(); if (!serve()||!CENAS.gente||rot&&!ROT[rot]) return false; R=ROT[rot]||null; canto=som; const n=++pede, c=dados.c, G0=CENAS.gente; u={look:G0.look,anoK:G0.anoK}; el=document.createElement('div'); el.className='tc3'; el.innerHTML='<i class="tela"></i><p class="tcl" aria-hidden="true"><b></b><span></span></p><button class="tcb" type="button" aria-label="Trocar a câmera" title="Trocar a câmera"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5h9.500a1.500 1.500 0 0 1 1.500 1.500v6a1.500 1.500 0 0 1-1.500 1.500H4.500A1.500 1.500 0 0 1 3 16zM14 12l6-3v8l-6-3M6 5.500h5"/></svg></button>'; caixa.append(el); el.addEventListener('click',proxima);
  const ano=u.anoK(), k=UNI.doTime({...UNI.kit(c,ano,0)},c), kg=UNI.doTime({...UNI.goleiro(c,ano,k.a)},c), Z={tx:new Map(),sp:new Map(),suja:0}, a=rgb(k.a), b=rgb(k.b), fd=claro(a)>200?b:a, vivo=x=>{ const m=max(...x,1); return x.map(v=>claro(x)<60?min(1,v/m*.9+.12):v/255); }, N=s=>String(s).toUpperCase(), tk=G0.tecido(Z,k), tg=G0.tecido(Z,kg), ini=performance.now();
  const mu={S:Z,k,kg,fd,b:claro(a)>200?a:b,tx:claro(fd)>200?[24,26,30]:abs(claro(fd)-claro(b))>70&&fd!==b?b:claro(fd)>140?[16,20,24]:[250,250,246],titulo:N(dados.acesso?'Subimos':dados.grito||'É campeão'),nome:N(dados.nome||''),clube:N(c.nb||c.n),ano:dados.ano?String(dados.ano):'',forma:dados.forma?.[0]||'taca',metal:dados.forma?.[1]||'ouro',esc3:{copa:1.15,rimet:1.15,mundo:1.1}[dados.forma?.[0]]||1.06,cores:[a,b,[255,206,64],[250,250,246]].map((x,i)=>cf(i<2&&claro(x)<40?[70,72,84]:x)),brilho:[vivo(a),[1,.8,.34],vivo(b),[1,1,1]]};
  imagem(G0.escudo(c)).then(e=>{ mu.esc=e; const vai=()=>{ if (n!==pede||!el) return; if (!(tk.ok&&tg.ok)&&performance.now()-ini<1800) return void setTimeout(vai,60); if (!el.isConnected) return fecha(); k.tx=tk.t; kg.tx=tg.t; const q={k,g:kg,rad:k.a}; mu.o={Z:3,esc:1,kits:[q,q],cl:{t:'sol',temp:20,noite:true,tarde:false,v:[.4,0]},sem:UNI.hash(c.n),corte:[0,0,1,2,0,3,1,4][UNI.hash(c.n)%8],tam:dados.tam??5,arena:dados.arena||casa(c,dados.ano),lot:.98,neutro:false,festa:true,placas:[c.n,dados.nome||'Modo Carreira',mu.titulo,c.n],faixas:[mu.titulo,mu.clube,N(dados.nome||mu.clube),'OBRIGADO, TIME','A FESTA É NOSSA'],id:mu,semBanco:true}; try{ R?.arruma(dados,mu); if (J) for (const p of J.P) if (p.g?.v?.fino) VISAO.esquece(p.g.v); (R?R.monta:monta)(dados,mu); if (!R) J.P.forEach((p,i)=>{ if (!i||p.tec||d.eu!=null&&p.id===d.eu) p.g.v.fino=1; }); PALCO.abre(el,{S:()=>S,J:()=>J,prova:()=>{ t=R?R.prova:SOBE+.6; desenha(0); },boneco:i=>J.P[i].g,epoca:()=>c.ka||c.era||ano,def:()=>{ try{ return localStorage.getItem('modoc:definicao')||''; }catch{ return ''; } }}); cvs=PALCO.cv; Object.assign(VISAO.AJ.SH,SHT,R?.sh); on=false; ult=performance.now(); raf=requestAnimationFrame(quadro); }catch(x){ console.warn('taça',x); desiste(); } }; vai(); });
  return true; }
const desiste=()=>{ falhou=true; canta(); fecha(); };
function fecha(){ pede++; canto=null; cancelAnimationFrame(raf); raf=0; if (cvs&&PALCO.cv===cvs) PALCO.fecha(); for (const n in {...SHT,...R?.sh}) delete VISAO.AJ.SH[n]; devolve(G); el?.remove(); el=cvs=S=J=G=M=d=R=null; on=false; }
// outras cenas no mesmo palco (chega3.js): cada roteiro arruma o estádio, monta, desenha e diz os planos dela
const ROT={}; let R=null;
const sala={VISAO,PALCO,get S(){ return S; },set S(v){ S=v; },get J(){ return J; },set J(v){ J=v; },get M(){ return M; },set M(v){ M=v; },get G(){ return G; },set G(v){ G=v; },get t(){ return t; },set t(v){ t=v; },get u(){ return u; },
  sorte,mis,suave,cf,claro,entre,onda,POSES,MATERIAL,X0,Y0,UM,porcao,PAPEL,FITA,peca,maquinas,malhaMaquina,oficina,folha,escudo,diz:q=>diz(q)};
const OP={cine:1,bola:false,pose:i=>gesto(J.P[i]),solidos,luzes};
function desenha(dt,c=null,tam=null){ if (R) return R.desenha(dt); c=c||camera(); S.Emin=t<SOBE-.1?[.42,.42]:[1,1]; S.canto=.5; poeTaca(); OP.sombras=[{f:null,k:UM}]; const a=VISAO.AJ; if (a.gl){ const g=recursos(a); OP.sombras=[{f:g.vulto,k:UM}]; if (g.taca) OP.sombras.push({f:g.taca,k:taca.k}); } OP.marcas=clareia(); PALCO.desenha(dt,c,tam?{...OP,...tam}:OP); if (!tam) rotulo(); }
// o nome de quem está com a taça, como na televisão
let dito=''; function diz(q){ const p=el.querySelector('.tcl'), x=q?q.join('|'):''; if (x===dito&&p.dataset.x===x) return; dito=p.dataset.x=x; p.classList.toggle('on',!!q); if (q){ p.firstChild.textContent=q[0]; p.lastChild.textContent=q[1]; } }
function rotulo(){ const [n,w]=plano(), D=M.taca?quem(vez(t)[0]):null, q=(n==='perto'||n==='chega')&&w>.35&&D?[D.nome,D===J.P[0]?'Capitão':d.eu===D.id?'Você':D.g.v.num!=null?`Camisa ${D.g.v.num}`:'']:n==='tecnico'&&w>.35&&M.tec&&d.tecn?[d.tecn,'Técnico']:null; diz(q); }
function quadro(agora){ raf=requestAnimationFrame(quadro); if (!el?.isConnected||!cvs||PALCO.cv!==cvs) return fecha(); const dt=min(.1,max(0,(agora-ult)/1000)); ult=agora; const r=el.getBoundingClientRect(); if (document.hidden) return; if (r.width<2){ if ((some+=dt)>.6) fecha(); return; } some=0; if (r.bottom<0||r.top>innerHeight) return;
  if (!on){ PALCO.morno(11); if (!PALCO.da||PALCO.fraco&&PALCO.custa>95) return desiste(); if (PALCO.quente){ on=true; t=0; PALCO.mostra(true); el.classList.add('on'); } return; } t+=dt; if (t>(R?R.som:SOBE-.3)) canta(); desenha(dt); if (!PALCO.da) desiste(); }
// pula para o próximo plano
function proxima(){ if (!on) return; const [n,w,D]=(R?R.plano:plano)(); t+=D-w+.02; }
return {abre,fecha,proxima,serve,SHT,PERFIS,malhaTaca,vez,get on(){ return on; },get vem(){ return !!el&&!on; },dentro:x=>!!el&&x.contains(el),get caixa(){ return el?.parentElement; },get t(){ return t; },
  // para os testes: a festa num instante exato
  em(x){ if (!on) return false; t=x; cancelAnimationFrame(raf); desenha(1/60); return (R?R.plano:plano)()[0]; },
  // a foto do jornal (foto3.js): a taça no alto, vista por quem fotografa na frente do pódio. Sem tam, só vai para o instante x; com ele, desenha dt segundos depois
  posa(x,q={},tam){ if (!on||R) return false; if (!tam){ cancelAnimationFrame(raf); t=x; return true; } t+=x; const z=DEGRAUS[0][2], y0=q.taca??.045, h=1.95/((q.y1??.585)-y0), D=max(5.6,h*2.2), a=PI/2+.13, pz=z+.72, zc=z+(M.taca?2.54:2.4)-(.5-y0)*h; desenha(x,{x:X0+(M.taca?quem(0).x-X0:0)+cos(a)*D,y:Y0+.74+sin(a)*D,z:pz,th:atan2(-sin(a),-cos(a)),fi:atan2(zc-pz,D),fov:2*atan(h/2/D)},tam); return true; },
  // chega3.js põe os roteiros dele aqui, e muda o que já está na tela
  sala,roteiro(n,r){ ROT[n]=r; },muda(d){ if (el&&R?.muda) R.muda(d); }};
})();
if (typeof module!=='undefined') module.exports=TACA3;
