// Chegada ao clube em três dimensões. O reforço entra em campo com o nome nas costas, acena, faz embaixadinhas, ergue o cachecol e mostra a camisa ao lado do técnico.
// O treinador novo é recebido pela torcida e pelo elenco. Usa o palco de taca3.js e fica por cima da cena desenhada de cenas.js, que vale quando não há placa de vídeo.
'use strict';
const CHEGA3=(()=>{
const {cl}=CAMPO, {B,POSE}=CORPO, {sin,cos,atan,atan2,max,min,abs,sqrt,PI,hypot,floor,ceil}=Math, P3=TACA3.sala, {sorte,mis,suave,cf,entre,onda,X0,Y0,UM,VISAO,PALCO}=P3, FRENTE=PI/2, COSTAS=-PI/2;

// ---------- movimentos ----------
const bra=(o,d,e)=>({...o,b:[d||o.b[0],e||o.b[1]]});
const POSES={
  anda:q=>{ const h=2*PI*q, pe=f=>[.06+.42*cos(f),.05,.1+.66*Math.pow(max(0,-sin(f)),.8)], br=f=>[-.4*cos(f)+.04,.13,.36,.1]; return B({alt:.888+.022*abs(sin(h)),inc:.05,tor:.1*cos(h),p:[pe(h),pe(h+PI)],b:[br(h),br(h+PI)]}); },
  andaAcena:q=>({...bra(POSES.anda(q),[2.6,.3+.22*sin(4*PI*q),.3,0]),c:[-.1,.18*sin(q*1.6)]}),
  acena:q=>B({alt:.9,p:[[.05,.12,.06],[-.02,.12,.05]],b:[[2.6,.32+.22*onda(q),.3,0],[.12,.16,.35,.12]],c:[-.06,.12*onda(q,.2)]}),
  abre:q=>{ const s=onda(q); return B({alt:.9+.008*s,inc:-.03,p:[[.05,.14,.07],[-.02,.14,.06]],b:[[2.42+.12*s,.62+.1*s,.22,0],[2.42-.12*s,.62-.1*s,.22,0]],c:[-.12,.14*onda(q,.17)]}); },
  // a mão bate no escudo do peito e a outra aponta para a torcida
  escudo:q=>{ const s=max(0,onda(q)); return B({alt:.9,p:[[.04,.12,.06],[-.02,.12,.05]],b:[[.62+.12*s,-.1,2.02-.2*s,.86-.3*s],[2.75,.26,.1,0]],c:[-.1,.12]}); },
  // o cachecol na altura do peito e no alto, balançando de um lado para o outro
  peito:()=>B({alt:.9,p:[[.05,.12,.06],[-.02,.12,.05]],b:[[.78,.22,1.12,0],[.78,.22,1.12,0]],c:[.12,0]}),
  cachecol:q=>{ const s=onda(q,.5); return B({alt:.905,lad:.055*s,inc:-.02,p:[[.05,.13,.07],[-.02,.13,.06]],b:[[2.98,.3,.1,0],[2.98,.3,.1,0]],c:[-.14,0]}); },
  // a camisa na mão: embaixo e na altura do peito
  camisa0:()=>B({alt:.9,p:[[.05,.11,.06],[-.02,.11,.05]],b:[[.42,.06,.62,0],[.42,.06,.62,0]],c:[.32,0]}),
  camisa:q=>B({alt:.9+.004*onda(q),p:[[.05,.11,.06],[-.02,.11,.05]],b:[[.86,.05,1.06,0],[.86,.05,1.06,0]],c:[-.02,.05*onda(q,.3)]}),
  parado:q=>POSE.parado(q), palmas:q=>POSE.palmas(q),
  foto:()=>B({alt:.5,inc:.12,p:[[1.42,.12,1.46],[.04,.12,1.62]],b:[[1.34,.1,1.9,.62],[1.34,.1,1.9,.62]],c:[-.1,0]}),
  empe:()=>B({alt:.89,inc:.06,p:[[.1,.13,.12],[-.06,.13,.08]],b:[[1.3,.1,1.9,.62],[1.3,.1,1.9,.62]],c:[0,0]})
};

// ---------- o que acontece ----------
// planos de cada chegada: [nome, segundos]. A entrada vai de INICIO até o meio do campo
const ROTEIRO={apres:[['costas',5.7],['vira',4.2],['bola',5.9],['cachecol',5.4],['camisa',6.6],['geral',4]],chegada:[['costas',5.7],['vira',4.4],['cachecol',6.2],['geral',4.2],['perto',4.4]]};
const INICIO=7.4, PASSO=1.5, CHEGOU=INICIO/PASSO;
let d=null, tipo='apres', T=0, total=1, G=null;
const plano=()=>{ let w=P3.t%total; for (const [n,D] of ROTEIRO[tipo]){ if (w<D) return [n,w,D]; w-=D; } return [...ROTEIRO[tipo][0].slice(0,1),0,ROTEIRO[tipo][0][1]]; };
const comeca=n=>{ let s=0; for (const [m,D] of ROTEIRO[tipo]){ if (m===n) return s; s+=D; } return 0; };
// movimentos em sequência, sem tranco: [hora, movimento, tempo da passagem]
function segue(l,w,q){ let j=0; while (j<l.length-1&&w>=l[j+1][0]) j++; const x=j?suave((w-l[j][0])/(l[j][2]||.3)):1, a=POSES[l[j][1]](q); return x>=1?a:entre(POSES[l[j-1][1]](q),a,x); }
const eAndando=w=>w<CHEGOU, onde=w=>max(0,INICIO-PASSO*w);

// embaixadinhas: hora de cada toque e o pé, 0 é o direito. O último toque é o chute para a torcida
const TOQUES=[[.12,0],[.76,1],[1.4,0],[2.04,1],[2.68,0],[3.32,1],[4.62,0]], CHUTE=TOQUES.at(-1)[0], GRAV=9.8;
function embaixa(w){ const k=[0,0]; for (const [h,l] of TOQUES.slice(0,-1)){ const e=abs(w-h); if (e<.3) k[l]=max(k[l],cos(e/.3*PI/2)**2); } const z=bolaEm(w)[2], s=k[0]-k[1];
  const o=B({alt:.888-.02*max(k[0],k[1]),inc:.1,lad:.05*s,tor:.06*s,p:[0,1].map(l=>[mis(.07,.9,k[l]),mis(.1,.04,k[l]),mis(.2,.92,k[l])]),b:[[.12-.25*s,.66,.55,0],[.12+.25*s,.66,.55,0]],c:[cl(.5-.62*(z-.3),-.5,.5),0]}), x=(w-CHUTE+.4)/.8; if (x<=0) return o; const c=POSE.chute(cl(x,0,1)); return x>1?entre(c,POSES.palmas(w*1.6),suave((x-1)/.4)):entre(o,c,suave(x/.22)); }
// peito do pé, onde a bola encosta, nas contas do corpo
const doPe=(o,l)=>{ const [a,,f,z]=o[7+l]; return [0,1,2].map(i=>a[i]-z[i]*.1+f[i]*.05); };
let pes=null; const acha=()=>pes||(pes=[0,1].map(l=>doPe(CORPO3.ossos(B({alt:.868,inc:.1,lad:.05*(l?-1:1),tor:.06*(l?-1:1),p:[0,1].map(i=>i===l?[.9,.04,.92]:[.07,.1,.2])})),l)).concat([doPe(CORPO3.ossos(POSE.chute(.5)),0)]));
// onde está a bola, nas contas do corpo: de um toque ao outro ela sobe e cai; depois do chute, vai embora
let calc=null; function bolaEm(w){ const p=acha(), P=(i)=>p[i===TOQUES.length-1?2:TOQUES[i][1]]; if (w>=CHUTE){ const s=w-CHUTE, a=P(TOQUES.length-1); return [a[0]+1.1*s,a[1]+12.5*s,max(0,a[2]+9.4*s-GRAV*s*s/2)]; } let i=0; while (i<TOQUES.length-2&&w>=TOQUES[i+1][0]) i++; const a=P(i), b=P(i+1), D=TOQUES[i+1][0]-TOQUES[i][0], s=w-TOQUES[i][0], x=s/D; if (s<0) return [a[0],a[1],a[2]+2*-s]; return [mis(a[0],b[0],x),mis(a[1],b[1],x)+.05*sin(x*PI),a[2]+((b[2]-a[2])/D+GRAV*D/2)*s-GRAV*s*s/2]; }

// quem chega, em cada plano: [movimento, giro, x, y, pulo]
function astro(n,w){ const q=T*1.1; if (n==='costas'){ const y=onde(w), f=(INICIO-y)/1.36; let p=segue([[0,'anda'],[1.3,'andaAcena',.4],[3.7,'anda',.4]],w,f); if (w>CHEGOU-.35) p=entre(p,POSES.abre(q),suave((w-CHEGOU+.35)/.5)); return [p,COSTAS,0,y,0]; }
  if (n==='vira'){ const g=suave((w-.1)/.85), p=entre(entre(POSES.abre(q),POSES.anda(w*1.15),suave(w/.18)*(1-suave((w-.75)/.3))),POSES.escudo(w*1.9),suave((w-2.45)/.35)); return [p,COSTAS+PI*g,0,0,0]; }
  if (n==='bola') return [embaixa(w),FRENTE-.28,0,0,0];
  if (n==='cachecol') return [entre(POSES.peito(),POSES.cachecol(w*.9),suave((w-.35)/.4)),FRENTE+.05*sin(w*.8),0,0,0];
  if (n==='camisa') return [entre(POSES.camisa0(),POSES.camisa(w*.7),suave((w-.5)/.5)),FRENTE-.05,-.36,0,0];
  if (n==='perto') return [entre(POSES.escudo(w*1.6),POSES.acena(w*1.2),suave((w-2.1)/.35)),FRENTE,0,0,0];
  return [POSES.cachecol(w*.9),FRENTE,0,0,0]; }
// o técnico ao lado do reforço, ou o elenco atrás do treinador novo: batem palmas e olham para quem chega
function gesto(p,n,w){ p.hu='r'; const a=P3.J.P[0]; if (p===a){ const [o,g,x,y,z]=astro(n,w); return [o,0,g,z,0,X0+x,Y0+y]; } let x=p.x, y=p.y; if (p.tec){ x=n==='camisa'?.72:2.5; y=n==='camisa'?-.16:-1.5; } const [,,ax,ay]=astro(n,w), g=n==='camisa'?FRENTE+.16:atan2(ay-y,ax-x), v=n==='camisa'?cl(g,FRENTE-.6,FRENTE+.6):g; return [POSES.palmas(T*1.7*p.v+p.f),0,v,0,0,X0+x,Y0+y]; }

// ---------- quem está em campo e o estádio ----------
function arruma(x,mu){ d=x; tipo=x.tipo3; total=ROTEIRO[tipo].reduce((s,l)=>s+l[1],0); const N=s=>String(s||'').toUpperCase(), star=x.p?cl((x.p.o-62)/20,0,1):.7; mu.titulo='BEM-VINDO'; mu.nome=N(tipo==='apres'?x.nome:x.tecn); mu.ano=tipo==='apres'?`CAMISA ${x.num}`:'NOVO TÉCNICO';
  Object.assign(mu.o,{cl:{t:'sol',temp:24,noite:false,tarde:true,v:[.5,0]},lot:.5+.46*star,tam:x.tam??4,placas:[x.c.n,mu.nome||mu.titulo,mu.titulo,x.c.n],faixas:[mu.titulo,mu.nome||mu.clube,mu.clube,'ESTAMOS COM VOCÊ','AQUI É '+mu.clube]}); }
function monta(x,mu){ const P=CENAS.gente, r=sorte(x.c.i*17+(x.p?.i||0)+5), J=P3.J={P:[],B:{x:-500,y:0,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}, M=P3.M={...mu,W:4.4,can:[[-5.1,-2.1],[5.1,-2.1]]}; const poe=(g,o)=>J.P.push({id:-1,nome:'',s:0,gk:false,fora:0,g,f:r(),v:.92+r()*.28,h:.8,est:r(),x:0,y:0,z:0,...o});
  const kit=x.p?.p[0]===0?mu.kg:mu.k; if (tipo==='apres'){ poe(P.jogador(mu.S,x.p,kit,{luva:0,num:x.num}),{id:x.p.i,nome:x.nome}); if (x.tec) poe(P.tecnico(x.tec,kit),{id:-9,tec:1}); }
  else { poe(P.tecnico(x.tec,mu.k),{id:-9,nome:x.tecn}); const l=(x.xi||[]).filter(p=>p).slice(0,10); l.forEach((p,i)=>{ const s=i&1?1:-1, n=i>>1; poe(P.jogador(mu.S,p,p.p[0]===0?mu.kg:mu.k,{cap:p.i===x.cap,luva:0,num:x.xnum?.[p.i]}),{id:p.i,nome:p.n,x:s*(1.75+n*.82),y:-1.35-n*.1+(n&1?-.34:0)}); }); }
  M.kit=kit; J.P.forEach((p,i)=>{ if (!i||p.tec) p.g.v.fino=1; }); const S=P3.S=CENA.criar(mu.o); S.gente=[]; S.Emin=[.75,.75]; M.fotos=[]; const poseF=[POSES.foto(),POSES.empe()]; for (let i=0;i<8;i++){ const s=i&1?1:-1, n=i>>1, gx=s*(2.05+(n%2)*.55+r()*.2), gy=1.9+n*1.18+(s>0?.4:0), g={x:X0+gx,y:Y0+gy,v:CENA.visual({s:0,seed:(r()*1e9)|0,tr:2,o:S.o,solto:1}),tipo:'cer',s:-1,ang:atan2(-gy,-gx),pose:poseF[n&1],q:0,t:0,f:r(),pul:0}; g.v.est=[2,8,9,14,18,17,4,12][i]; g.v.cab=CORPO.CAB[i*3%5]; S.gente.push(g); M.fotos.push(g); }
  P3.t=0; G=null; }

// ---------- panos ----------
// textura do cachecol: listras, o nome do clube no meio, o escudo nas pontas e a franja
function texCachecol(M){ const c=document.createElement('canvas'), W=c.width=2048, H=c.height=192, g=c.getContext('2d'), css=(z,f=1)=>`rgb(${z.map(x=>min(255,x*f)|0)})`, fr=46, F='Archivo,Arial Black,Arial,sans-serif'; g.fillStyle=css(M.fd); g.fillRect(fr,0,W-fr*2,H); g.fillStyle=css(M.b); for (const y of [10,H-30]) g.fillRect(fr,y,W-fr*2,20); for (const x of [fr+34,fr+76]) for (const e of [0,1]) g.fillRect(e?W-x-24:x,0,24,H);
  g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=css(M.tx); g.font=`900 112px ${F}`; g.letterSpacing='4px'; const k=min(1,880/g.measureText(M.clube).width); g.save(); g.translate(W/2,H/2+6); g.scale(k,min(1,k*1.35)); g.fillText(M.clube,0,0); g.restore(); for (const s of [-1,1]){ g.save(); g.translate(W/2+s*730,H/2); g.rotate(-s*PI/2); P3.escudo(g,M.esc,0,0,124); g.restore(); }
  g.globalAlpha=.1; g.fillStyle='#000'; for (let x=fr;x<W-fr;x+=8) g.fillRect(x,0,3,H); g.globalAlpha=1; for (let y=2;y<H;y+=12) for (const e of [0,1]){ g.fillStyle=css((y/12|0)&1?M.b:M.fd); g.fillRect(e?W-fr:0,y,fr,6); } return c; }
// textura da camisa vista de costas, com o nome e o número
function texCamisa(k,nome,num,cor){ const c=document.createElement('canvas'), W=c.width=640, H=c.height=456, g=c.getContext('2d'), F='Archivo,Arial Black,Arial,sans-serif'; c.dataset.u=(/data-u="([^"]*)"/.exec(UNI.tela(k,{w:80}))||[])[1]||''; UNI.pintar(c); g.setTransform(1,0,0,1,0,0); const lim=CORPO3.costas(k.tx); if (lim){ g.save(); g.globalCompositeOperation='source-atop'; g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(lim,.5,.5,lim.width-1,lim.height-1,W*21/80+4,H*5/57,W*38/80-8,H*48/57); g.restore(); } g.textAlign='center'; g.lineJoin='round'; const esc=.299*cor[0]+.587*cor[1]+.114*cor[2]<128, cs=`rgb(${cor.map(x=>x|0)})`, bo=esc?'rgba(255,255,255,.85)':'rgba(10,14,20,.8)';
  const linha=(s,y,h,w,peso,l)=>{ g.font=`${peso} ${h}px ${F}`; const z=min(1,w/g.measureText(s).width); g.save(); g.translate(W/2,y); g.scale(z,1); g.strokeStyle=bo; g.lineWidth=l; g.strokeText(s,0,0); g.fillStyle=cs; g.fillText(s,0,0); g.restore(); }; g.letterSpacing='2px'; linha(String(nome||'').toUpperCase(),134,46,250,800,5); g.letterSpacing='0px'; linha(String(num??''),340,216,262,900,9); return c; }
const PANO=[`in vec3 p,n; in vec2 u; uniform mat4 V; out vec3 w,N; out vec2 z; void main(){ w=p; N=n; z=u; gl_Position=V*vec4(p,1.); }`,
 `in vec3 w,N; in vec2 z; out vec4 o; uniform sampler2D tx; uniform vec3 tom,sol,C; void main(){ vec4 c=texture(tx,z); if(c.a<.5) discard; vec3 n=normalize(N), E=normalize(C-w); if(dot(n,E)<0.) n=-n; float f=.46+.14*n.z+.4*max(0.,dot(n,sol))+.2*dot(n,E); o=vec4(c.rgb/c.a*f*1.22*tom,1.); }`];
// grade que muda de forma a cada quadro. lugar(u,v) diz onde cada ponto está; a luz sai da própria grade
function grade(a,nx,ny,im){ const I=[]; for (let j=0;j<ny;j++) for (let i=0;i<nx;i++){ const k=j*(nx+1)+i, m=k+nx+1; I.push(k,k+1,m,k+1,m+1,m); } const v=new Float32Array((nx+1)*(ny+1)*8), f=a.malhaGL(v,new Uint16Array(I),8,[['p',3,0],['n',3,3],['u',2,6]]); return Object.assign(f,{v,nx,ny,tex:a.textura(im,{aniso:8,pre:1})}); }
function molda(gl,f,lugar){ const {v,nx,ny}=f; for (let j=0;j<=ny;j++) for (let i=0;i<=nx;i++){ const k=(j*(nx+1)+i)*8, p=lugar(i/nx,j/ny); v[k]=p[0]; v[k+1]=p[1]; v[k+2]=p[2]; v[k+6]=i/nx; v[k+7]=j/ny; }
  for (let j=0;j<=ny;j++) for (let i=0;i<=nx;i++){ const at=(x,y)=>(cl(y,0,ny)*(nx+1)+cl(x,0,nx))*8, a=at(i-1,j), b=at(i+1,j), c=at(i,j-1), e=at(i,j+1), x=[0,1,2].map(q=>v[b+q]-v[a+q]), y=[0,1,2].map(q=>v[e+q]-v[c+q]), n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]], h=hypot(...n)||1, k=(j*(nx+1)+i)*8; for (let q=0;q<3;q++) v[k+3+q]=n[q]/h; }
  gl.bindBuffer(gl.ARRAY_BUFFER,f.vb); gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW); }
// as mãos de quem segura o pano, no campo: a direita dele fica à esquerda da tela
function maos(n,w){ const p=P3.J.P[0], e=gesto(p,n,w), o=CORPO3.ossos(e[0],p.g.v.lg||1), s=p.g.v.esc||1, fx=cos(e[2]), fy=sin(e[2]); return [0,1].map(l=>{ const h=CORPO3.mao(o,l); return [e[5]+(fx*h[1]-fy*h[0])*s,e[6]+(fy*h[1]+fx*h[0])*s,e[3]+h[2]*s]; }).concat([[fx,fy]]); }
// cachecol: esticado entre as mãos, com as pontas caindo por fora
function poeCachecol(gl,f,n,w){ const [A,E,[fx,fy]]=maos(n,w), D=hypot(E[0]-A[0],E[1]-A[1],E[2]-A[2])||1, L=1.96, meio=D*1.03, ponta=(L-meio)/2, s=[(E[0]-A[0])/D,(E[1]-A[1])/D,(E[2]-A[2])/D], a0=ponta/L, NP=26, linhas=[0,1].map(l=>{ const o=[[0,0]]; for (let i=1;i<=NP;i++){ const x=(i-.5)/NP*ponta, g=PI/2*suave(x/.16)*1.04, q=o[i-1], h=ponta/NP; o.push([q[0]+cos(g)*h,q[1]-sin(g)*h,g]); } o[0][2]=0; return o; });
  molda(gl,f,(u,v)=>{ const larg=.2, y=(.5-v)*larg; if (u>=a0&&u<=1-a0){ const x=(u-a0)/(1-2*a0), b=4*x*(1-x), ap=.55+.45*suave(min(x,1-x)/.13), on=sin(x*11+T*4.2)*.014+sin(x*5-T*2.6)*.012; return [A[0]+(E[0]-A[0])*x+fx*(.04+on*b),A[1]+(E[1]-A[1])*x+fy*(.04+on*b),A[2]+(E[2]-A[2])*x-.05*b+.02+y*ap]; }
    const l=u<a0?0:1, x=(l?u-1+a0:a0-u)/a0, i=min(NP-1,x*NP|0), k=x*NP-i, c=linhas[l], q=mis(c[i],c[i+1],k), g=q[2], ap=.55+.45*suave(x/.4), lado=l?1:-1, bal=sin(T*2.3+l*2+x*2.4)*.05*x, h=lado*(q[0]+sin(g)*y*ap)+bal, z=q[1]+cos(g)*y*ap, M=l?E:A, fr=.04+sin(x*7+T*3+l)*.02*x; return [M[0]+s[0]*h+fx*fr,M[1]+s[1]*h+fy*fr,M[2]+.02+z]; }); }
// camisa: presa pelos ombros, com as mangas e a barra soltas
function poeCamisa(gl,f,n,w){ const [A,E,[fx,fy]]=maos(n,w), u0=.255, v0=.085, K=1/(1-2*u0), D=hypot(E[0]-A[0],E[1]-A[1])||1, H=D*K*456/640; molda(gl,f,(u,v)=>{ const x=(u-u0)*K, fora=max(0,-x,x-1)*D, b=x>0&&x<1?4*x*(1-x):0, c=max(0,v-v0), on=(sin(u*13+v*4+T*2.6)*.012+sin(u*5-v*6-T*1.9)*.014)*min(1,c*2.6), fr=.05+.05*b*(1-v)-.07*c+on; return [A[0]+(E[0]-A[0])*x*(1-(fora?fora*.12:0))+fx*fr,A[1]+(E[1]-A[1])*x+fy*fr,mis(A[2],E[2],x)-(v-v0)*H-.03*b*(1-v)-fora*.5]; }); }

// ---------- desenho ----------
// atrás de quem chega: o painel de luz com os recados, os totens e os canhões de papel
function malhaPalco(M){ const {face,caixa,cinza,pronta}=P3.oficina(), w=M.W, y=-2.7, h=1.02; caixa(-w-.06,y-.16,0,w+.06,y-.02,h+.05,cinza); face([-w,y,.05],[w,y,.05],[w,y,h],[-w,y,h],[0,1,0],[1,1,1],[[1,0,.2165],[1,1,.2165],[1,1,.002],[1,0,.002]]); for (let x=-w+.5;x<w;x+=1.6) caixa(x,y-.7,0,x+.06,y-.16,.06,cinza);
  for (const s of [-1,1]){ const x=s*(w+1.7), z=-2.9, l=.6, a=3.75; caixa(x-l-.05,z-.16,0,x+l+.05,z+.16,.09,cinza); caixa(x-l,z-.09,.09,x+l,z+.09,.09+a,cinza); for (const e of [1,-1]) face([x-e*l,z+e*.1,.09],[x+e*l,z+e*.1,.09],[x+e*l,z+e*.1,.09+a],[x-e*l,z+e*.1,.09+a],[0,e,0],[1,1,1],[[2,0,1],[2,.09375,1],[2,.09375,.4375],[2,0,.4375]]); }
  for (const [x,z] of M.can){ caixa(x-.2,z-.2,0,x+.2,z+.2,.24,cf([24,26,30])); caixa(x-.09,z-.09,.24,x+.09,z+.09,.62,cf([150,156,166]),cf([14,14,16])); } return pronta(); }
function recursos(a){ const gl=a.gl, M=P3.M; if (G?.gl===gl&&G.M===M){ if (G.troca){ G.troca=0; gl.deleteTexture(G.tx); G.tx=a.textura(P3.folha(M),{aniso:8}); if (G.cam){ gl.deleteTexture(G.cam.tex); G.cam.tex=a.textura(texCamisa(M.kit,d.nome,d.num,P3.J.P[0].g.v.corN),{aniso:8,pre:1}); } } return G; }
  const pd=malhaPalco(M), mq=P3.malhaMaquina(), r=sorte(8), A=[], cor=()=>M.cores[r()*M.cores.length|0], k=PALCO.fraco?.5:1; for (const [ini,n] of [[comeca('cachecol')+.45,900],[comeca('geral')+.1,420]]) for (let i=0;i<n*k;i++){ const s=i&1, [x,y]=M.can[s], e=(s?-1:1)*(.1+r()*.5), v=9+r()*15, b=(r()-.32)*.7; A.push(X0+x,Y0+y,.62,ini+r()*.2,sin(e)*v,b*v*.42,cos(e)*v*(.8+.2*r()),r()*.998+.001,...cor()); }
  return P3.G=G={gl,M,tx:a.textura(P3.folha(M),{aniso:8}),pod:a.malhaGL(pd.v,pd.i,12,[['p',3,0],['n',3,3],['c',3,6],['m',3,9]]),maq:a.malhaGL(mq.v,mq.i,9,[['p',3,0],['n',3,3],['m',3,6],['b',1,8]]),cach:grade(a,56,3,texCachecol(M)),cam:tipo==='apres'?grade(a,18,14,texCamisa(M.kit,d.nome,d.num,P3.J.P[0].g.v.corN)):null,papel:P3.porcao(gl,P3.PAPEL,A),troca:0}; }
let agora=['',0,1];
const comCachecol=n=>n==='cachecol'||n==='geral', comCamisa=n=>n==='camisa';
function solidos(a){ const gl=a.gl, g=recursos(a), M=P3.M, S=P3.S, Q=S.cl, C=[a.cam.x,a.cam.y,a.cam.z], sol=[-.18,.3,.94], [n]=agora; a.poeTx(4,g.tx); a.usa('pod',{tom:Q.tom,sol,C,t:T,tx:4,ru:0}); P3.peca(gl,g.pod);
  P3.maquinas(a,a.usa('metal',{C,ca:cf(M.fd),cb:cf(M.b),tom:Q.tom,t:T,ru:0,cor:P3.MATERIAL.prata}),g.maq); const f=comCachecol(n)?g.cach:comCamisa(n)?g.cam:null; if (f){ a.poeTx(4,f.tex); a.usa('pano3',{tom:Q.tom,sol,C,tx:4}); P3.peca(gl,f); }
  a.usa('papel',{C,t:P3.t%total,d0:[0,0,0,0],d1:[0,0,0,0],tom:Q.tom}); gl.bindVertexArray(g.papel.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,g.papel.nq,g.papel.n); }
// clarões das máquinas: mais quando ele se vira e quando mostra a camisa
function clareia(n,w){ const forca=n==='vira'&&w>.7?.13:n==='camisa'&&w>.8?.12:n==='bola'?.03:.05, l=[]; P3.M.fotos.forEach((p,i)=>{ if (p.lente&&(T*(.8+p.f*.5)+p.f*7+i*.37)%1<forca) l.push({f:4,p:p.lente,t:1.9,c:[1,1,1,1],e:'tela'}); }); return l; }

// ---------- câmeras ----------
// de cada plano: lugar no começo e no fim, para onde olha, e quanto precisa caber na largura e na altura
function camera(n,w,D){ const as=PALCO.w/max(1,PALCO.h), v=cl(w/D,0,1), e=v*.45+suave(v)*.55, y=n==='costas'?onde(w):0;
  const q={ costas:[[.5,y+2.15,1.5],[1.25,y+4.6,1.8],[0,y,1.3],[-.25,y-1.6,1.42],.95,1.9,1.15,2.6], vira:[[-1.3,5,1.15],[.3,3.7,1.42],[0,0,1.04],[0,0,1.24],1.7,1.25,2.3,1.5], bola:[[-2.7,4.4,.7],[-1.3,4.9,.8],[0,.1,1.04],[.15,.1,1.24],1.9,2.1,2.5,2.9],
    cachecol:[[1,3.4,.95],[-.55,3.1,1.45],[0,0,1.6],[0,0,1.7],2.1,1.9,1.95,1.6], camisa:[[1.05,3.9,1.3],[-.35,3.2,1.32],[.2,0,1.14],[-.12,0,1.16],2.1,1.65,1.95,1.5], geral:[[8.5,13.5,3.3],[-3,10.6,2.3],[0,-2,2.5],[0,-2.4,2.7],10.5,9,6.6,5.2], perto:[[.75,2.5,1.55],[.15,2.1,1.6],[0,0,1.5],[0,0,1.53],.95,.85,1.1,.92] }[n];
  const p=mis(q[0],q[1],e), o=mis(q[2],q[3],e), dx=o[0]-p[0], dy=o[1]-p[1], dz=o[2]-p[2], la=mis(q[4],q[5],e), al=mis(q[6],q[7],e); return {x:X0+p[0],y:Y0+p[1],z:p[2],th:atan2(dy,dx)+sin(T*.9)*.004,fi:atan2(dz,hypot(dx,dy))+sin(T*1.27+1)*.003,fov:min(as<1?1.3:1.15,2*atan(max(al/2,la/2/as)/hypot(dx,dy,dz)))}; }
const OP={cine:1,bola:false,solidos};
function desenha(dt){ const {S,J,M}=P3, a=VISAO.AJ; T=P3.t; agora=plano(); const [n,w,D]=agora, c=camera(n,w,D), eu=astro(n,w), g=recursosJa(a); S.canto=n==='cachecol'||n==='geral'?.6:.35; S.E&&(S.Emin=n==='cachecol'?[1,1]:[.75,.75]);
  for (const p of M.fotos){ p.ang=atan2(Y0+eu[3]-p.y,X0+eu[2]-p.x); } J.P[0].x=X0+eu[2]; J.P[0].y=Y0+eu[3];
  if (n==='bola'){ const b=bolaEm(w), s=J.P[0].g.v.esc||1, fx=cos(eu[1]), fy=sin(eu[1]); J.B.x=X0+(fx*b[1]-fy*b[0])*s; J.B.y=Y0+(fy*b[1]+fx*b[0])*s; J.B.z=b[2]*s; } else { J.B.x=-500; J.B.y=0; J.B.z=0; }
  OP.bola=n==='bola'; OP.pose=i=>gesto(J.P[i],n,w); OP.some=p=>n==='bola'&&!!p.tec; OP.sombras=[]; if (g){ OP.sombras.push({f:g.pod,k:UM}); const f=comCachecol(n)?g.cach:comCamisa(n)?g.cam:null; if (f){ (f===g.cach?poeCachecol:poeCamisa)(a.gl,f,n,w); OP.sombras.push({f,k:UM}); } }
  OP.marcas=clareia(n,w); PALCO.desenha(dt,c,OP); P3.diz((n==='vira'||n==='camisa'||n==='perto')&&w>.45?tipo==='apres'?[d.p.n,`Camisa ${d.num}`]:d.tecn?[d.tecn,'Novo técnico']:null:null); }
const recursosJa=a=>a.gl?recursos(a):null;

for (const n in ROTEIRO) TACA3.roteiro(n,{sh:{pano3:PANO},som:.2,arruma:(x,mu)=>arruma(Object.assign(x,{tipo3:n}),mu),monta,desenha,plano,get prova(){ tipo=n; return comeca(n==='apres'?'camisa':'cachecol')+1; },
  // número novo: a camisa muda e a cena vai para a hora em que ele a mostra
  muda(){ const {J,M}=P3; if (!J||tipo!=='apres') return; J.P[0].g=CENAS.gente.jogador(M.S,d.p,M.kit,{luva:0,num:d.num}); M.ano=`CAMISA ${d.num}`; if (G) G.troca=1; P3.t=comeca('camisa')+.35; }});
return {ROTEIRO,POSES,TOQUES,plano,comeca,bolaEm,texCamisa};
})();
if (typeof module!=='undefined') module.exports=CHEGA3;
