// Por dentro do clube em três dimensões: a entrevista coletiva e a conversa no vestiário. Usa o palco de taca3.js, sem campo nem arquibancada,
// e fica por cima da cena desenhada de cenas.js, que vale quando não há placa de vídeo.
'use strict';
const SALA3=(()=>{
const {cl}=CAMPO, {B,POSE}=CORPO, {sin,cos,atan,atan2,max,min,abs,PI,hypot,floor,sqrt}=Math, P3=TACA3.sala, {sorte,mis,suave,cf,claro,entre,onda,X0,Y0,UM,VISAO,PALCO}=P3, FRENTE=PI/2, F='Archivo,Arial Black,Arial,sans-serif', LADO=2048;

// ---------- luz e materiais ----------
// m: o material e o lugar na folha ou no chão, em metros. 0 liso, 1 folha, 2 lâmpada, 3 folha acesa, 4 madeira, 5 piso, 6 pano e carpete, 7 parede
const TINTA3=[`in vec3 p,n,c,m; uniform mat4 V; out vec3 w,N,K,M; void main(){ w=p; N=n; K=c; M=m; gl_Position=V*vec4(p,1.); }`,
 `in vec3 w,N,K,M; out vec4 o; uniform sampler2D tx,ru; uniform vec3 C,tom; uniform vec4 L[4]; void main(){ int k=int(M.x+.5); vec3 b=K; float br=.12, du=26.;
  if(k==2){ o=vec4(K,1.); return; } if(k==1||k==3){ vec4 q=texture(tx,M.yz); if(q.a<.45) discard; b=q.rgb/q.a; br=.04; if(k==3){ o=vec4(b*K,1.); return; } b*=K; }
  else if(k==4){ float v=texture(ru,vec2(M.y*.9,M.z*.13)).r, z=texture(ru,vec2(M.y*4.,M.z*.35)).r; b*=.74+.32*v+.16*z; br=.22; }
  else if(k==5){ vec2 g=abs(fract(M.yz/.6)-.5); float j=smoothstep(.482,.497,max(g.x,g.y)), r=texture(ru,floor(M.yz/.6)*.137+.07).r; b*=(.92+.16*r)*mix(1.,.8,j); br=.42; du=70.; }
  else if(k==6){ float r=texture(ru,M.yz*.6).r*.5+texture(ru,M.yz*2.7).r*.5; b*=.8+.4*r; br=0.; }
  vec3 n=normalize(N), E=normalize(C-w); if(dot(n,E)<0.) n=-n; vec3 q=b*(.36+.1*n.z+.08*dot(n,E));
  for(int i=0;i<4;i++){ vec3 d=L[i].xyz-w; float r2=dot(d,d); d*=inversesqrt(r2); float a=L[i].w/(1.+.12*r2); q+=b*max(dot(n,d)*.82+.18,0.)*a; if(br>0.) q+=vec3(1.,.97,.9)*pow(max(dot(reflect(-E,n),d),0.),du)*br*a; }
  if(abs(N.z)<.5) q*=mix(.68,1.,smoothstep(0.,.4,w.z)); if(k==7) q*=mix(1.,.8,smoothstep(2.,3.4,w.z)); o=vec4(q*tom,1.); }`];
// monta peças numa malha só. vira(x,y,a): as próximas peças ficam em volta desse ponto, giradas
function oficina(){ const P=[], I=[]; let ox=0, oy=0, ca=1, sa=0; const pt=p=>[X0+ox+p[0]*ca-p[1]*sa,Y0+oy+p[0]*sa+p[1]*ca,p[2]], v=(p,n,c,m)=>{ P.push(...pt(p),n[0]*ca-n[1]*sa,n[0]*sa+n[1]*ca,n[2],...c,...m); return P.length/12-1; };
  const face=(q,n,c,m)=>{ const i=q.map((p,k)=>v(p,n,c,m[k]))[0]; I.push(i,i+1,i+2,i,i+2,i+3); };
  // um retângulo com um pedaço da folha: r é [x, y, largura, altura] em pontos
  const quadro=(q,n,r,c=[1,1,1],mat=1)=>{ const a=r[0]/LADO, b=r[1]/LADO, d=(r[0]+r[2])/LADO, e=(r[1]+r[3])/LADO; face(q,n,c,[[mat,a,e],[mat,d,e],[mat,d,b],[mat,a,b]]); };
  const caixa=(x0,y0,z0,x1,y1,z1,c,mat=0,topo=c)=>{ const u=(a,b)=>[mat,a,b]; face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],c,[u(x0,z0),u(x1,z0),u(x1,z1),u(x0,z1)]); face([[x1,y0,z0],[x0,y0,z0],[x0,y0,z1],[x1,y0,z1]],[0,-1,0],c,[u(x1,z0),u(x0,z0),u(x0,z1),u(x1,z1)]);
    face([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],[-1,0,0],c,[u(y0,z0),u(y1,z0),u(y1,z1),u(y0,z1)]); face([[x1,y1,z0],[x1,y0,z0],[x1,y0,z1],[x1,y1,z1]],[1,0,0],c,[u(y1,z0),u(y0,z0),u(y0,z1),u(y1,z1)]); face([[x0,y1,z1],[x1,y1,z1],[x1,y0,z1],[x0,y0,z1]],[0,0,1],topo,[u(x0,y1),u(x1,y1),u(x1,y0),u(x0,y0)]); face([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],c,[u(x0,y0),u(x1,y0),u(x1,y1),u(x0,y1)]); };
  // haste redonda de a até b, com um raio em cada ponta e tampa na de cima
  const haste=(a,b,r0,r1,c,k=8,mat=0)=>{ const d=b.map((x,i)=>x-a[i]), h=hypot(...d)||1, z=d.map(x=>x/h), x=abs(z[2])>.9?[1,0,0]:[0,0,1], e=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]], u0=e(x,z), l=hypot(...u0), u=u0.map(t=>t/l), w=e(z,u), i0=P.length/12; for (let j=0;j<=k;j++){ const t=j/k*2*PI, n=[0,1,2].map(q=>u[q]*cos(t)+w[q]*sin(t)); v(a.map((p,q)=>p+n[q]*r0),n,c,[mat,j/k,0]); v(b.map((p,q)=>p+n[q]*r1),n,c,[mat,j/k,h]); } for (let j=0;j<k;j++) I.push(i0+j*2,i0+j*2+2,i0+j*2+1,i0+j*2+1,i0+j*2+2,i0+j*2+3);
    const m=v(b,z,c,[mat,0,0]), j0=P.length/12; for (let j=0;j<=k;j++){ const t=j/k*2*PI; v(b.map((p,q)=>p+(u[q]*cos(t)+w[q]*sin(t))*r1),z,c,[mat,0,0]); } for (let j=0;j<k;j++) I.push(m,j0+j,j0+j+1); };
  const bola=(p,r,c,k=8)=>{ const i0=P.length/12, m=k>>1; for (let j=0;j<=m;j++) for (let i=0;i<=k;i++){ const a=j/m*PI, b=i/k*2*PI, n=[sin(a)*cos(b),sin(a)*sin(b),cos(a)]; v(p.map((x,q)=>x+n[q]*r),n,c,[0,0,0]); } for (let j=0;j<m;j++) for (let i=0;i<k;i++){ const a=i0+j*(k+1)+i; I.push(a,a+k+1,a+1,a+1,a+k+1,a+k+2); } };
  return {face,quadro,caixa,haste,bola,vira:(x=0,y=0,a=0)=>{ ox=x; oy=y; ca=cos(a); sa=sin(a); },pronta:()=>({v:new Float32Array(P),i:new Uint16Array(I)})}; }
const malha=(a,o)=>{ const f=o.pronta(); return a.malhaGL(f.v,f.i,12,[['p',3,0],['n',3,3],['c',3,6],['m',3,9]]); };
const css=(z,f=1)=>`rgb(${z.map(x=>min(255,x*f)|0)})`, cor=(z,f=1)=>cf(z.map(x=>min(255,x*f)));
// cor do clube que aguenta ficar numa parede ou numa mesa: nem apagada demais, nem clara demais
const firme=z=>{ const l=claro(z); return l<34?mis(z,[70,76,88],.45):l>190?mis(z,[90,96,108],.5):z; };

// ---------- o que acontece ----------
const ROTEIRO={coletiva:[['geral',6.4],['perto',7.2],['lado',5.6],['plateia',5.2]],vest:[['geral',7],['tecnico',6.4],['rostos',7.4],['tras',5.6]]};
let tipo='coletiva', d=null, total=1, G=null, T=0, agora=['geral',0,1], falava=false;
const plano=()=>{ let w=P3.t%total; for (const [n,D] of ROTEIRO[tipo]){ if (w<D) return [n,w,D]; w-=D; } return [ROTEIRO[tipo][0][0],0,ROTEIRO[tipo][0][1]]; };
const comeca=n=>{ let s=0; for (const [m,D] of ROTEIRO[tipo]){ if (m===n) return s; s+=D; } return 0; }, corta=n=>{ P3.t=comeca(n)+.01; };

// ---------- movimentos ----------
const S1=(o,q)=>({...o,c:[(o.c?.[0]||0)+.02*sin(q*1.7),(o.c?.[1]||0)]}), sentar=o=>B({alt:.47,p:[[1.5,.15,1.5],[1.5,.15,1.5]],...o});
const POSES={
  // na mesa: as mãos juntas, uma mão que explica, as duas abertas, ouvindo a pergunta
  mesa:q=>sentar({inc:.16+.012*sin(q),b:[[.72,-.1,.92,.62],[.7,-.1,.94,.62]],c:[-.02,.1*sin(q*.6)]}),
  ouvindo:q=>sentar({inc:.1+.012*sin(q),b:[[.62,-.06,1.02,.6],[.6,-.06,1.04,.6]],c:[.04+.05*max(0,sin(q*2.2)),-.12+.05*sin(q*.5)]}),
  explica:q=>sentar({inc:.13+.02*sin(q*1.3),lad:.02*sin(q),b:[[.92+.2*sin(q*2.1),.22+.08*sin(q*1.4),1.12+.2*cos(q*2.1),.1],[.7,-.08,.94,.6]],c:[-.03+.04*sin(q*3.1),.16*sin(q*.8)]}),
  abre:q=>sentar({inc:.14,b:[[.86+.14*sin(q*2),.34,1.05+.16*sin(q*2),-.05],[.86+.14*sin(q*2+.5),.34,1.05+.16*sin(q*2+.5),-.05]],c:[-.05+.03*sin(q*2.6),-.14*sin(q*.7)]}),
  // jornalistas: anotando, com o gravador ou o telefone na mão
  anota:q=>sentar({inc:.2,b:[[.62,-.02,1.2,.5+.03*sin(q*9)],[.55,.02,1.2,.45]],c:[.34+.1*sin(q*.7),.04]}),
  grava:q=>sentar({inc:.06,b:[[1.28+.02*sin(q),.02,.72,.1],[.6,.1,.7,.2]],c:[-.08,0]}),
  pergunta:q=>sentar({inc:.1,b:[[2.5,.1,.3,0],[.6,.1,.7,.2]],c:[-.1,.05*sin(q)]}),
  // no banco do vestiário
  ouve:q=>sentar({inc:.14+.015*sin(q),b:[[.66,.05,.66,.1],[.66,.05,.66,.1]],c:[-.12,0]}),
  curvo:q=>sentar({inc:.42+.015*sin(q),b:[[.92,.04,.72,.42],[.92,.04,.72,.42]],c:[-.3,0]}),
  triste:q=>sentar({inc:.52+.015*sin(q),b:[[1.05,.04,.9,.34],[1.05,.04,.9,.34]],c:[.46,0]}),
  encosta:q=>sentar({inc:-.14+.01*sin(q),b:[[.4,.1,.75,.35],[.4,.1,.75,.35]],c:[.02,0]}),
  bate:q=>sentar({inc:.08,b:[[.95,.14,1.02,.42+.22*sin(q*9)],[.95,.14,1.02,.42+.22*sin(q*9)]],c:[-.12,0]}),
  punho:q=>{ const s=max(0,sin(q*7)); return B({alt:.9,p:[[.1+.12*s,.1,.18+.3*s],[.02+.1*s,.1,.14+.24*s]],b:[[2.35+.3*s,.4,.5-.3*s,-.1],[.4,.2,1.3,.4]],c:[-.1,0]}); },
  // o técnico de pé, falando com o grupo
  fala:q=>B({inc:.05+.02*sin(q*1.4),p:[[.05,.13,.07],[-.03,.13,.06]],b:[[.74+.22*sin(q*2.2),.26,1.1+.18*sin(q*2.2+1),.05],[.7+.18*sin(q*2.2+.9),.26,1.12,.05]],c:[.02+.03*sin(q*3.3),.3*sin(q*.7)]}),
  aponta:q=>B({inc:.08,p:[[.1,.13,.08],[-.08,.13,.1]],b:[[1.42+.12*sin(q*3),.06,.14,0],[-.15,.5,1.25,1]],c:[0,.22*sin(q*.8)]}),
  forte:q=>{ const s=abs(sin(q*4.4)); return B({inc:.16-.05*s,p:[[.14,.14,.12],[-.1,.14,.12]],b:[[.6+.42*s,.3,1.4-.42*s,.06],[.6+.36*s,.3,1.4-.36*s,.06]],c:[-.08+.05*s,.16*sin(q*1.2)]}); },
  espera:q=>POSE.cruzado(q*.12), palmas:q=>POSE.palmas(q)
};
// passa de um movimento a outro: cada pessoa guarda o último
function troca(p,nome,q,dt){ if (p.mv!==nome){ p.de=p.pose3; p.mv=nome; p.k=p.de?0:1; } p.k=min(1,(p.k??1)+dt/.38); const a=POSES[nome](q); return p.pose3=p.k<1&&p.de?entre(p.de,a,suave(p.k)):a; }
// vira a cabeça de quem está em (x,y), virado para g, na direção de um ponto
const vira=(o,x,y,g,ax,ay,lim=.9)=>{ let a=atan2(ay-y,ax-x)-g; a=atan2(sin(a),cos(a)); return {...o,c:[o.c[0],cl(a,-lim,lim)+(o.c[1]||0)*.35]}; };

// ---------- folha da coletiva ----------
const AR={fundo:[0,0,2048,1024],saia:[0,1032,1600,320],placa:[[1620,1032,420,110],[1620,1150,420,110]],cubo:i=>[i*104,1364,96,96],saida:[700,1364,300,110],tv:[0,1480,900,520]};
function linha(g,s,x,y,h,w,c,peso=900){ g.font=`${peso} ${h}px ${F}`; g.textAlign='center'; g.textBaseline='middle'; const k=min(1,w/max(1,g.measureText(s).width)); g.save(); g.translate(x,y); g.scale(k,1); g.fillStyle=c; g.fillText(s,0,h*.04); g.restore(); }
function folhaColetiva(M){ const c=document.createElement('canvas'), g=(c.width=LADO,c.height=LADO,c.getContext('2d')), fd=firme(M.fd), tx=claro(fd)>150?[20,24,30]:[250,250,246], N=s=>String(s||'').toUpperCase();
  { const [x,y,w,h]=AR.fundo, l=g.createLinearGradient(0,y,0,y+h); l.addColorStop(0,css(fd,1.06)); l.addColorStop(1,css(fd,.72)); g.fillStyle=l; g.fillRect(x,y,w,h); g.fillStyle=css(tx); g.globalAlpha=.05; for (let i=-h;i<w;i+=170){ g.beginPath(); g.moveTo(i,h); g.lineTo(i+80,h); g.lineTo(i+80+h*.6,0); g.lineTo(i+h*.6,0); g.fill(); } g.globalAlpha=1;
    // escudo e nomes alternados, como nos painéis de patrocínio
    const dx=292, dy=170; for (let j=0;j<6;j++) for (let i=0;i<8;i++){ const X=i*dx+(j&1?0:dx/2)-dx*.02, Y=88+j*dy; if ((i+j)%2) P3.escudo(g,M.esc,X,Y,104); else if ((i+(j>>1))%2){ linha(g,'MODO',X,Y-19,40,210,css(tx)); linha(g,'CARREIRA',X,Y+21,40,210,css(tx)); } else linha(g,M.clube,X,Y,40,226,css(tx),800); } }
  { const [x,y,w,h]=AR.saia, l=g.createLinearGradient(0,y,0,y+h); l.addColorStop(0,css(fd,.96)); l.addColorStop(1,css(fd,.6)); g.fillStyle=l; g.fillRect(x,y,w,h); g.fillStyle=css(M.b); g.fillRect(x,y,w,12); g.fillStyle=css(tx); g.globalAlpha=.1; for (let i=0;i<w;i+=40) g.fillRect(x+i,y+12,3,h); g.globalAlpha=1; P3.escudo(g,M.esc,x+w/2,y+h/2+8,226); for (const s of [-1,1]) linha(g,M.clube,x+w/2+s*430,y+h/2+8,84,520,css(tx)); }
  [M.fala,M.lado].forEach((s,i)=>{ const [x,y,w,h]=AR.placa[i]; g.fillStyle='#f6f5ef'; g.fillRect(x,y,w,h); g.fillStyle=css(fd); g.fillRect(x,y+h-14,w,14); linha(g,N(s),x+w/2,y+h/2-6,62,w-40,'#14181e'); });
  [['TV','#d2282c','#fff'],['RÁDIO','#245abe','#fff'],['24H','#f4be1e','#141414'],['FM','#1e965a','#fff'],['NET','#17191c','#fff'],['JORNAL','#f3f3ee','#b01e24']].forEach(([s,a,b],i)=>{ const [x,y,w,h]=AR.cubo(i); g.fillStyle=a; g.fillRect(x,y,w,h); linha(g,s,x+w/2,y+h/2,46,w-14,b); });
  { const [x,y,w,h]=AR.saida; g.fillStyle='#0f8a4c'; g.fillRect(x,y,w,h); linha(g,'SAÍDA',x+w/2,y+h/2,70,w-40,'#f4fff8'); }
  { const [x,y,w,h]=AR.tv, l=g.createLinearGradient(x,y,x+w,y+h); l.addColorStop(0,css(fd,1.05)); l.addColorStop(1,css(fd,.55)); g.fillStyle=l; g.fillRect(x,y,w,h); P3.escudo(g,M.esc,x+w*.24,y+h/2,300); linha(g,'ENTREVISTA',x+w*.67,y+h*.4,74,460,css(tx)); linha(g,'COLETIVA',x+w*.67,y+h*.58,74,460,css(tx)); }
  return c; }

// ---------- sala da coletiva ----------
const CW=5.6, CF=8.2, CT=-2.5, CH=3.4, PISO=.2, TAMPO=PISO+.76;
function montaColetiva(x,mu){ const P=CENAS.gente, r=sorte(x.c.i*13+7), J=P3.J={P:[],B:{x:-500,y:0,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}, M=P3.M={...mu,fala:x.nome,lado:x.nj}; const poe=(g,o)=>J.P.push({id:-1,nome:'',s:0,gk:false,fora:0,g,f:r(),v:.92+r()*.2,h:.8,est:r(),x:0,y:0,z:0,...o});
  const kit=p=>p.p[0]===0?mu.kg:mu.k, dois=!!x.p&&!x.eu; M.xs=dois?[-.78,.78]:[0]; if (x.eu) poe(P.jogador(mu.S,x.eu,kit(x.eu),{luva:0,num:x.num}),{id:x.eu.i,nome:x.nome}); else poe(P.tecnico(x.tec,mu.k),{id:-9,tec:1}); if (dois) poe(P.jogador(mu.S,x.p,kit(x.p),{luva:0,num:x.num}),{id:x.p.i,nome:x.nj}); J.P.forEach((p,i)=>{ p.x=X0+M.xs[i]; p.y=Y0-.5; p.g.v.fino=1; });
  const S=P3.S=CENA.criar(mu.o); S.gente=[]; M.fotos=[]; M.cad=[]; const ve=(o)=>{ const v=CENA.visual({s:0,seed:(r()*1e9)|0,tr:2,o:S.o,solto:1}); return Object.assign(v,o); }, ES=[2,8,9,5,14,18,17,4,12,1,7,8,2,9,5,4];
  for (let j=0;j<3;j++) for (let i=0;i<5;i++){ const gx=(i-2)*1.02+(j&1?.3:-.12)+(r()-.5)*.1, gy=2.55+j*1.05+(r()-.5)*.1; const vaga=r()<.12; M.cad.push([gx,gy,vaga?null:j*5+i]); if (vaga) continue; const n=j*5+i, v=ve({est:ES[n],cab:CORPO.CAB[floor(r()*5)]}); S.gente.push({x:X0+gx,y:Y0+gy,v,tipo:'cer',s:-1,ang:-FRENTE,q:0,t:0,f:r()*9,pul:0,jor:1,mov:['anota','grava','anota','grava','anota'][n%5],pose:POSES.anota(0)}); }
  // fotógrafos agachados dos dois lados da mesa e um operador em cada câmera
  const pf=CHEGA3.POSES.foto(), pe=CHEGA3.POSES.empe(); for (const [gx,gy,pose] of [[-2.35,1.45,pf],[2.45,1.6,pf],[-2.95,2.3,pe],[3.05,2.5,pe]]){ const g={x:X0+gx,y:Y0+gy,v:ve({est:ES[M.fotos.length+3]}),tipo:'cer',s:-1,ang:atan2(-.5-gy,-gx),pose,q:0,t:0,f:r(),pul:0}; S.gente.push(g); M.fotos.push(g); }
  for (const s of [-1,1]) S.gente.push({x:X0+s*2.3+.05,y:Y0+6.5,v:ve({est:ES[8+s]}),tipo:'cer',s:-1,ang:-FRENTE-s*.24,pose:B({alt:.9,inc:.05,b:[[.95,.16,1.15,.35],[.85,.16,1.2,.3]],c:[.06,0]}),q:0,t:0,f:r(),pul:0}); P3.t=0; G=null; }
function malhasColetiva(a,M){ const fd=firme(M.fd), chao=oficina(), par=oficina(), mov=oficina(), pr=[.62,.64,.68], esc=[.13,.14,.16], alu=[.62,.65,.7], m5=(q)=>q.map(p=>[6,p[0],p[1]]), pq=(x0,y0,x1,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];
  { const q=pq(-CW,CT,CW,CF,0); chao.face(q,[0,0,1],[.27,.3,.35],m5(q)); }
  // paredes com painéis de espuma, teto com luminárias, porta e televisão
  const liso=(q,n,c,m=7)=>par.face(q,n,c,[[m,0,0],[m,1,0],[m,1,1],[m,0,1]]); liso([[-CW,CT,0],[CW,CT,0],[CW,CT,CH],[-CW,CT,CH]],[0,1,0],[.4,.43,.49]); liso([[CW,CF,0],[-CW,CF,0],[-CW,CF,CH],[CW,CF,CH]],[0,-1,0],pr); for (const s of [-1,1]){ liso([[s*CW,CT,0],[s*CW,CF,0],[s*CW,CF,CH],[s*CW,CT,CH]],[-s,0,0],pr); for (let y=CT+.35;y<CF-.9;y+=1.32) if (!(s>0&&y>3.2&&y<5)) par.caixa(min(s*CW,s*(CW-.06)),y,.5,max(s*CW,s*(CW-.06)),y+1.14,2.7,y*3%2<1?cor(fd,.62):[.33,.36,.42],6); }
  { const q=pq(-CW,CT,CW,CF,CH); par.face(q,[0,0,-1],[.8,.81,.83],q.map(p=>[5,p[0],p[1]])); for (const y of [.6,2.8,5,7]) for (const x of [-3.3,0,3.3]) par.face(pq(x-.75,y-.15,x+.75,y+.15,CH-.012),[0,0,-1],[1,.99,.95],Array(4).fill([2,0,0])); }
  par.caixa(CW-.05,3.5,0,CW,4.5,2.15,[.36,.28,.2],4); par.haste([CW-.05,4.36,1.02],[CW-.14,4.36,1.02],.02,.02,alu); par.quadro([[CW-.05,4.35,2.3],[CW-.05,3.65,2.3],[CW-.05,3.65,2.56],[CW-.05,4.35,2.56]],[-1,0,0],AR.saida,[1,1,1],3);
  par.caixa(-CW,3.2,1.2,-CW+.09,5.0,2.3,esc); par.quadro([[-CW+.1,3.25,1.25],[-CW+.1,4.95,1.25],[-CW+.1,4.95,2.25],[-CW+.1,3.25,2.25]],[1,0,0],AR.tv,[1,1,1],3);
  // tablado, painel e refletores
  par.caixa(-3.3,-2.2,0,3.3,1.05,PISO,[.2,.22,.26],6); par.caixa(-3.3,1.05,PISO-.05,3.3,1.07,PISO-.01,cor(M.b,1),2); par.caixa(-2.78,-1.72,PISO,2.78,-1.6,2.98,esc); par.quadro([[-2.7,-1.59,PISO+.03],[2.7,-1.59,PISO+.03],[2.7,-1.59,2.93],[-2.7,-1.59,2.93]],[0,1,0],AR.fundo);
  for (const s of [-1,1]){ par.haste([s*3.1,-1.2,PISO],[s*3.1,-1.2,2.5],.025,.02,esc); par.caixa(s*3.1-.24,-1.26,2.36,s*3.1+.24,-1.14,2.72,esc); par.face([[s*3.1-.21,-1.13,2.39],[s*3.1+.21,-1.13,2.39],[s*3.1+.21,-1.13,2.69],[s*3.1-.21,-1.13,2.69]],[0,1,0],[1,.98,.92],Array(4).fill([2,0,0])); }
  // mesa, placas, microfones, garrafas e telefones gravando
  const hw=M.xs.length>1?1.78:1.4; mov.caixa(-hw,-.12,TAMPO-.05,hw,.58,TAMPO,[.86,.84,.79],0,[.9,.88,.83]); mov.quadro([[-hw+.03,.56,PISO],[hw-.03,.56,PISO],[hw-.03,.56,TAMPO-.05],[-hw+.03,.56,TAMPO-.05]],[0,1,0],hw>1.5?AR.saia:[200,1032,1200,320]); for (const s of [-1,1]) mov.caixa(min(s*hw,s*(hw-.03)),-.1,PISO,max(s*hw,s*(hw-.03)),.56,TAMPO-.05,cor(fd,.8));
  const r=sorte(31); M.xs.forEach((x,i)=>{ mov.face([[x-.23,.53,TAMPO],[x+.23,.53,TAMPO],[x+.23,.49,TAMPO+.12],[x-.23,.49,TAMPO+.12]],[0,.95,.3],[1,1,1],(([a0,b0,w,h])=>[[1,a0/LADO,(b0+h)/LADO],[1,(a0+w)/LADO,(b0+h)/LADO],[1,(a0+w)/LADO,b0/LADO],[1,a0/LADO,b0/LADO]])(AR.placa[i])); mov.face([[x+.23,.45,TAMPO],[x-.23,.45,TAMPO],[x-.23,.49,TAMPO+.12],[x+.23,.49,TAMPO+.12]],[0,-.95,.3],[.9,.9,.88],Array(4).fill([0,0,0]));
    (i?[-.3,-.16,.15,.29]:[-.4,-.27,-.14,.13,.26,.39]).forEach((dx,n)=>{ const b=[x+dx,.36+.05*(n%2),TAMPO+.012], t=[x+dx*.86,.2,TAMPO+.165+.02*(n%3)], k=(n+i*3)%6, c=[t[0],t[1]-.012,t[2]-.055]; mov.haste([b[0],b[1],TAMPO],b,.055,.05,esc,10); mov.haste(b,t,.009,.009,esc,6); mov.haste(t,[t[0]-dx*.05,t[1]-.06,t[2]+.055],.021,.03,[.1,.1,.12]); mov.bola([t[0]-dx*.05,t[1]-.065,t[2]+.06],.031,[.09,.09,.11]); const e=.042, ru=AR.cubo(k); for (const [q,no] of [[[[c[0]-e,c[1]+e,c[2]-e],[c[0]+e,c[1]+e,c[2]-e],[c[0]+e,c[1]+e,c[2]+e],[c[0]-e,c[1]+e,c[2]+e]],[0,1,0]],[[[c[0]-e,c[1]-e,c[2]-e],[c[0]-e,c[1]+e,c[2]-e],[c[0]-e,c[1]+e,c[2]+e],[c[0]-e,c[1]-e,c[2]+e]],[-1,0,0]],[[[c[0]+e,c[1]+e,c[2]-e],[c[0]+e,c[1]-e,c[2]-e],[c[0]+e,c[1]-e,c[2]+e],[c[0]+e,c[1]+e,c[2]+e]],[1,0,0]],[[[c[0]+e,c[1]-e,c[2]-e],[c[0]-e,c[1]-e,c[2]-e],[c[0]-e,c[1]-e,c[2]+e],[c[0]+e,c[1]-e,c[2]+e]],[0,-1,0]],[[[c[0]-e,c[1]+e,c[2]+e],[c[0]+e,c[1]+e,c[2]+e],[c[0]+e,c[1]-e,c[2]+e],[c[0]-e,c[1]-e,c[2]+e]],[0,0,1]]]) mov.quadro(q,no,ru); });
    const g=x+(i?.5:-.5); mov.haste([g,.24,TAMPO],[g,.24,TAMPO+.16],.032,.032,[.72,.86,.94],10); mov.haste([g,.24,TAMPO+.05],[g,.24,TAMPO+.115],.0335,.0335,cor(fd),10); mov.haste([g,.24,TAMPO+.16],[g,.24,TAMPO+.205],.03,.013,[.72,.86,.94],10); mov.haste([g,.24,TAMPO+.205],[g,.24,TAMPO+.228],.015,.015,[.95,.95,.95]); mov.haste([g+(i?.12:-.12),.2,TAMPO],[g+(i?.12:-.12),.2,TAMPO+.1],.028,.034,[.8,.88,.92],10);
    for (let n=0;n<3;n++){ const X=x-.2+n*.17+(r()-.5)*.06, Y=.02+(r()-.5)*.08; mov.caixa(X-.035,Y-.07,TAMPO,X+.035,Y+.07,TAMPO+.009,[.07,.07,.09],0,[.22,.34,.5]); } });
  // cadeiras de quem responde, de quem pergunta e as câmeras no tripé
  const cad=(x,y,s,z=0,c=esc)=>{ mov.caixa(x-.22,y-.21,z+.42,x+.22,y+.21,z+.46,c,6); mov.caixa(x-.21,min(y+s*.2,y+s*.24),z+.56,x+.21,max(y+s*.2,y+s*.24),z+.92,c,6); for (const i of [-1,1]) for (const j of [-1,1]) mov.haste([x+i*.19,y+j*.18,z],[x+i*.19,y+j*.18,z+(j===s?.9:.43)],.012,.012,alu,5); };
  for (const x of M.xs) cad(x,-.56,-1,PISO,cor(fd,.7)); for (const [x,y,n] of M.cad){ cad(x,y+.03,1); if (n==null) continue; if (n%5===1||n%5===3){ const h=CORPO3.mao(CORPO3.ossos(POSES.grava(0),1),0); mov.vira(x,y,-PI); mov.caixa(h[0]-.036,h[1]-.004,h[2]-.02,h[0]+.036,h[1]+.006,h[2]+.125,[.08,.08,.1]); mov.face([[h[0]-.032,h[1]-.006,h[2]-.012],[h[0]+.032,h[1]-.006,h[2]-.012],[h[0]+.032,h[1]-.006,h[2]+.118],[h[0]-.032,h[1]-.006,h[2]+.118]],[0,-1,0],[.42,.6,.85],Array(4).fill([2,0,0])); } else { mov.vira(x,y,-PI); mov.caixa(-.11,.24,.585,.11,.42,.597,[.93,.92,.88],0,[.97,.96,.92]); } mov.vira(); }
  for (const s of [-1,1]){ const x=s*2.3, y=5.95, z=1.48; for (const [dx,dy] of [[-.42,.3],[.42,.3],[0,-.44]]) mov.haste([x+dx,y+dy,0],[x,y,z-.12],.018,.022,esc,6); mov.haste([x,y,z-.3],[x,y,z],.05,.06,esc); mov.caixa(x-.09,y-.28,z,x+.09,y+.26,z+.24,[.16,.17,.2]); mov.haste([x,y-.28,z+.12],[x,y-.52,z+.12],.055,.068,[.07,.07,.09],10); mov.caixa(x-.05,y-.12,z+.24,x+.05,y+.16,z+.31,esc); mov.caixa(x-.2,y+.12,z+.05,x-.09,y+.2,z+.2,[.25,.4,.6]); par.caixa(x+.06,y-.29,z+.2,x+.08,y-.28,z+.22,[1,.12,.1],2); }
  return {chao:malha(a,chao),par:malha(a,par),mov:malha(a,mov)}; }

// ---------- vestiário ----------
// lugares: sete no fundo e dois de cada lado; o goleiro no meio
const VW=4.3, VT=-3.3, VF=4.4, VH=3.05, FUNDO=[3,2,4,1,5,0,6], LUG=[...FUNDO.map(n=>[-3.0+n*1.0,VT+.02,0]),[-VW+.02,-1.62,-FRENTE],[VW-.02,-1.62,FRENTE],[-VW+.02,-.58,-FRENTE],[VW-.02,-.58,FRENTE]];
const AV={cam:i=>[(i%4)*512,floor(i/4)*365,512,365],tap:[0,1104,640,640],quadro:[650,1104,860,560],nome:i=>[1540,1104+i*62,500,56],faixa:[0,1800,2048,200]};
function folhaVest(M){ const c=document.createElement('canvas'), g=(c.width=LADO,c.height=LADO,c.getContext('2d')), fd=firme(M.fd), tx=claro(fd)>150?[20,24,30]:[250,250,246], base=[null,null];
  M.xi.forEach((p,i)=>{ const go=p.gk?1:0, k=go?M.kg:M.k, z=p.g.v.corN||[250,250,250], b=base[go]=base[go]||CHEGA3.texCamisa(k,'','',z), [x,y,w,h]=AV.cam(i), esc=claro(z)<128, bo=esc?'rgba(255,255,255,.85)':'rgba(10,14,20,.8)', l=(s,Y,H,W,peso,e)=>{ g.font=`${peso} ${H}px ${F}`; g.textAlign='center'; g.textBaseline='alphabetic'; g.lineJoin='round'; const q=min(1,W/max(1,g.measureText(s).width)); g.save(); g.translate(x+w/2,Y); g.scale(q,1); g.strokeStyle=bo; g.lineWidth=e; g.strokeText(s,0,0); g.fillStyle=css(z); g.fillText(s,0,0); g.restore(); };
    g.drawImage(b,x,y,w,h); l(p.nome.toUpperCase(),y+107,37,200,800,4); l(String(p.num??''),y+272,172,210,900,7); { const [X,Y,W,H]=AV.nome(i); g.fillStyle=css(fd,.9); g.fillRect(X,Y,W,H); linha(g,`${p.num??''}  ${p.nome.toUpperCase()}`,X+W/2,Y+H/2,40,W-30,css(tx),800); } });
  { const [x,y,w,h]=AV.tap; g.save(); g.beginPath(); g.arc(x+w/2,y+h/2,w/2-3,0,2*PI); g.clip(); g.fillStyle=css(fd,.95); g.fillRect(x,y,w,h); g.lineWidth=20; g.strokeStyle=css(M.b); g.beginPath(); g.arc(x+w/2,y+h/2,w/2-26,0,2*PI); g.stroke(); P3.escudo(g,M.esc,x+w/2,y+h/2,390); g.restore(); }
  // quadro tático: o esquema de verdade, com setas
  { const [x,y,w,h]=AV.quadro; g.fillStyle='#f4f6f4'; g.fillRect(x,y,w,h); g.fillStyle='#1f7a48'; g.fillRect(x+22,y+22,w-44,h-44); g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=4; const X=x+40, Y=y+40, W=w-80, H=h-80; g.strokeRect(X,Y,W,H); g.beginPath(); g.moveTo(X+W/2,Y); g.lineTo(X+W/2,Y+H); g.stroke(); g.beginPath(); g.arc(X+W/2,Y+H/2,H*.16,0,2*PI); g.stroke(); for (const s of [0,1]) g.strokeRect(s?X+W*.85:X,Y+H*.24,W*.15,H*.52);
    const pt=(d.fm||[]).map(([,px,py])=>[X+(100-py)/100*W,Y+px/100*H]); g.strokeStyle='#ffd21f'; g.fillStyle='#ffd21f'; g.lineWidth=5; for (const [a,b] of pt.slice(-3)){ g.beginPath(); g.moveTo(a+20,b); g.lineTo(a+92,b+(b>Y+H/2?-22:22)); g.stroke(); g.beginPath(); g.arc(a+92,b+(b>Y+H/2?-22:22),9,0,2*PI); g.fill(); } const cf0=claro(fd)<70||abs(claro(fd)-95)<24&&fd[1]>fd[0]?[250,250,246]:fd; for (const [a,b] of pt){ g.beginPath(); g.arc(a,b,17,0,2*PI); g.fillStyle=css(cf0); g.fill(); g.lineWidth=4; g.strokeStyle='#fff'; g.stroke(); } }
  { const [x,y,w,h]=AV.faixa, l=g.createLinearGradient(0,y,0,y+h); l.addColorStop(0,css(fd,1.08)); l.addColorStop(1,css(fd,.8)); g.fillStyle=l; g.fillRect(x,y,w,h); g.fillStyle=css(M.b); g.fillRect(x,y+h-12,w,12); linha(g,M.lema,x+w/2,y+h/2-4,112,1500,css(tx)); for (const X of [150,w-150]) P3.escudo(g,M.esc,x+X,y+h/2-4,150); }
  return c; }
function montaVest(x,mu){ const P=CENAS.gente, r=sorte(x.c.i*19+3), J=P3.J={P:[],B:{x:-500,y:0,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}, M=P3.M={...mu,fotos:[],xi:[],lema:x.lema||'AQUI É '+mu.clube}; const poe=(g,o)=>{ const p={id:-1,nome:'',s:0,gk:false,fora:0,g,f:r()*9,v:.9+r()*.25,h:.8,est:r(),x:0,y:0,z:0,...o}; J.P.push(p); return p; };
  poe(P.tecnico(x.tec,mu.k),{id:-9,tec:1,x:X0+.25,y:Y0+.75}).g.v.fino=1; x.xi.filter(p=>p).slice(0,11).forEach((p,i)=>{ const go=p.p[0]===0, [lx,ly,a]=LUG[i], num=x.xnum?.[p.i], g=P.jogador(mu.S,p,go?mu.kg:mu.k,{luva:0,num,cap:p.i===x.cap}), f=.62, q=poe(g,{id:p.i,nome:typeof MC!=='undefined'?MC.nomeCamisa(p.n):p.n,gk:go,num,lug:i,ang:a+FRENTE,x:X0+lx-sin(a)*f,y:Y0+ly+cos(a)*f,jeito:['ouve','curvo','ouve','encosta','ouve','curvo'][floor(r()*6)]}); M.xi.push(q); });
  const S=P3.S=CENA.criar(mu.o); S.gente=[]; P3.t=0; G=null; }
function malhasVest(a,M){ const fd=firme(M.fd), chao=oficina(), par=oficina(), mov=oficina(), mad=[.46,.33,.22], mad2=[.6,.45,.31], esc=[.12,.13,.15], alu=[.68,.71,.76], pr=[.84,.84,.82], pq=(x0,y0,x1,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]], n0=M.xi.length;
  { const q=pq(-VW,VT,VW,VF,0); chao.face(q,[0,0,1],[.6,.62,.65],q.map(p=>[5,p[0],p[1]])); chao.quadro([[-1.25,1.3,.004],[1.25,1.3,.004],[1.25,-1.2,.004],[-1.25,-1.2,.004]],[0,0,1],AV.tap); }
  const liso=(q,n,c,m=7)=>par.face(q,n,c,[[m,0,0],[m,1,0],[m,1,1],[m,0,1]]); liso([[-VW,VT,0],[VW,VT,0],[VW,VT,VH],[-VW,VT,VH]],[0,1,0],pr); liso([[VW,VF,0],[-VW,VF,0],[-VW,VF,VH],[VW,VF,VH]],[0,-1,0],pr); for (const s of [-1,1]) liso([[s*VW,VT,0],[s*VW,VF,0],[s*VW,VF,VH],[s*VW,VT,VH]],[-s,0,0],pr);
  // barra com a cor do clube até o meio da parede, o escudo grande na parede da frente e a televisão
  const bar=cor(fd,.92), fio3=cor(M.b); par.caixa(-VW,VF-.03,0,VW,VF,1.02,bar); par.caixa(-VW,VF-.035,1.02,VW,VF,1.07,fio3); for (const s of [-1,1]){ const a=s*VW, b=s*(VW-.03); par.caixa(min(a,b),0,0,max(a,b),VF,.92,bar); par.caixa(min(a,s*(VW-.035)),0,.92,max(a,s*(VW-.035)),VF,.965,fio3); }
  par.quadro([[2.3,VF-.04,1.3],[.9,VF-.04,1.3],[.9,VF-.04,2.7],[2.3,VF-.04,2.7]],[0,-1,0],AV.tap); par.caixa(-2.5,VF-.1,1.35,-.5,VF,2.5,esc); par.quadro([[-.55,VF-.105,1.4],[-2.45,VF-.105,1.4],[-2.45,VF-.105,2.45],[-.55,VF-.105,2.45]],[0,-1,0],[675,1129,810,510],[.82,.82,.82],3);
  { const q=pq(-VW,VT,VW,VF,VH); par.face(q,[0,0,-1],[.86,.87,.88],q.map(p=>[7,p[0],p[1]])); const l=(x0,y0,x1,y1)=>par.face(pq(x0,y0,x1,y1,VH-.01),[0,0,-1],[1,.99,.95],Array(4).fill([2,0,0])); l(-2.6,-1.9,2.6,-1.78); l(-2.6,1.9,2.6,2.02); l(-2.6,-1.78,-2.48,1.9); l(2.48,-1.78,2.6,1.9); l(-.6,-.1,.6,.18); }
  par.quadro([[-VW+.7,VT+.05,2.42],[VW-.7,VT+.05,2.42],[VW-.7,VT+.05,2.9],[-VW+.7,VT+.05,2.9]],[0,1,0],AV.faixa,[1,1,1]);
  // cada lugar: divisórias de madeira, prateleira com luz, a camisa no cabide, banco e chuteiras
  LUG.forEach(([x,y,g],i)=>{ mov.vira(x,y,g); par.vira(x,y,g); const L=.5, p=M.xi[i]; for (const s of [-1,1]) mov.caixa(s*L-.02,0,0,s*L+.02,.62,2.3,mad,4); mov.caixa(-L,0,0,L,.03,2.3,mad2,4); mov.caixa(-L,0,2.28,L,.62,2.33,mad,4); mov.caixa(-L,0,1.96,L,.5,1.99,mad,4); par.face([[-L+.04,.49,1.955],[L-.04,.49,1.955],[L-.04,.44,1.955],[-L+.04,.44,1.955]],[0,0,-1],[1,.95,.82],Array(4).fill([2,0,0]));
    mov.caixa(-L+.02,.03,.36,L-.02,.6,.41,mad,4); mov.caixa(-L+.04,.06,.41,L-.04,.58,.46,cor(fd,.92),6); mov.caixa(-L+.02,.03,.08,L-.02,.56,.11,mad,4); const c=[[.95,.3,.12],[.12,.45,.9],[.9,.88,.2],[.15,.75,.45],[.92,.92,.92],[.85,.15,.4]][i%6]; for (const s of [-1,1]){ mov.caixa(.18+s*.06-.045,.2,.11,.18+s*.06+.045,.48,.17,c); mov.caixa(.18+s*.06-.04,.2,.17,.18+s*.06+.04,.32,.21,c); }
    mov.caixa(-.34+(i%3)*.12,.1,1.99,-.08+(i%3)*.12,.4,2.16,[[.2,.22,.26],cor(fd,.8),[.9,.9,.88]][i%3],6);
    if (p){ mov.haste([-.06,.2,1.9],[.06,.2,1.9],.01,.01,alu,5); mov.haste([0,.2,1.89],[0,.2,1.96],.006,.006,alu,5); const [rx,ry,rw,rh]=AV.cam(i), W=.82, H=W*rh/rw, z1=1.9, nf=6; for (let k=0;k<nf;k++){ const u0=k/nf, u1=(k+1)/nf, y0=.16+.07*sin(u0*PI), y1=.16+.07*sin(u1*PI), an=(u0+u1-1)*-.5; mov.quadro([[(u0-.5)*W,y0,z1-H],[(u1-.5)*W,y1,z1-H],[(u1-.5)*W,y1,z1],[(u0-.5)*W,y0,z1]],[-an,1,0],[rx+rw*u0,ry,rw/nf,rh]); }
      par.quadro([[-.4,.505,1.99],[.4,.505,1.99],[.4,.505,2.08],[-.4,.505,2.08]],[0,1,0],AV.nome(i),[1,1,1],1); } });
  mov.vira(); par.vira();
  // o quadro na parede da direita, a porta, o bebedouro, as bolas e a mesa de massagem
  par.caixa(VW-.05,.55,.98,VW,2.55,2.24,alu); par.quadro([[VW-.055,2.5,1.02],[VW-.055,.6,1.02],[VW-.055,.6,2.2],[VW-.055,2.5,2.2]],[-1,0,0],AV.quadro);
  par.caixa(-VW,1.7,0,-VW+.05,2.75,2.15,mad,4); par.haste([-VW+.05,2.6,1.02],[-VW+.13,2.6,1.02],.02,.02,alu); mov.caixa(-VW+.12,.62,0,-VW+.5,1.0,1.02,[.88,.9,.92]); mov.haste([-VW+.31,.81,1.02],[-VW+.31,.81,1.34],.14,.14,[.55,.75,.9],12);
  for (const [x,y,z] of [[3.5,.55,.11],[3.72,.78,.11],[3.46,.95,.11],[3.58,.76,.29]]) mov.bola([x,y,z],.11,[.94,.94,.92],12);
  mov.caixa(-3.3,2.9,.66,-1.35,3.6,.78,cor(fd,.8),6); for (const x of [-3.2,-1.45]) for (const y of [2.98,3.52]) mov.haste([x,y,0],[x,y,.66],.025,.025,alu,6);
  return {chao:malha(a,chao),par:malha(a,par),mov:malha(a,mov)}; }

// ---------- desenho ----------
const LUZES={coletiva:[-1.6,1.6,3.1,.62, 1.6,1.6,3.1,.62, 0,5.4,3.2,.4, 0,-.9,3.1,.34],vest:[-2,-1.2,2.8,.46, 2,-1.2,2.8,.46, 0,1.6,2.9,.5, 0,-2.2,2.7,.3]};
function recursos(a){ const M=P3.M; if (G?.gl===a.gl&&G.M===M) return G; const mq=P3.malhaMaquina(), m=(tipo==='vest'?malhasVest:malhasColetiva)(a,M), l=LUZES[tipo].map((x,i)=>x+(i%4===0?X0:i%4===1?Y0:0)); return P3.G=G={gl:a.gl,M,L:new Float32Array(l),tx:a.textura((tipo==='vest'?folhaVest:folhaColetiva)(M),{aniso:8,pre:1}),...m,maq:a.malhaGL(mq.v,mq.i,9,[['p',3,0],['n',3,3],['m',3,6],['b',1,8]])}; }
const comeco=a=>{ const g=recursos(a); a.poeTx(4,g.tx); a.usa('sala',{C:[a.cam.x,a.cam.y,a.cam.z],tom:P3.S.o.sala.tom,L:g.L,tx:4,ru:0}); return g; };
function chao(a){ P3.peca(a.gl,comeco(a).chao); }
function solidos(a){ const g=comeco(a), M=P3.M; P3.peca(a.gl,g.par); P3.peca(a.gl,g.mov); if (M.fotos.length) P3.maquinas(a,a.usa('metal',{C:[a.cam.x,a.cam.y,a.cam.z],ca:cf(M.fd),cb:cf(M.b),tom:P3.S.o.sala.tom,t:T,ru:0,cor:P3.MATERIAL.prata}),g.maq); }
function arruma(x,mu){ d=x; tipo=x.tipo3; falava=false; total=ROTEIRO[tipo].reduce((s,l)=>s+l[1],0); mu.titulo=''; Object.assign(mu.o,{tam:1,lot:.1,cl:{t:'sol',temp:20,noite:true,tarde:false,v:[0,0]},sala:{fundo:[.1,.11,.13],tom:[1,1,1],sol:tipo==='vest'?[-.12,.42,.9]:[.1,.62,.78],ceu:[.55,.6,.68],noite:0,sombras:tipo==='vest'?[[.10,-.16,78],[-.16,.05,44]]:[[.06,-.22,70],[-.1,-.1,40]],usa:['sala','som','bon','metal']}}); }

// ---------- câmeras ----------
function camera(n,w,D){ const as=PALCO.w/max(1,PALCO.h), v=cl(w/D,0,1), e=v*.4+suave(v)*.6, M=P3.M, fx=M.xs?.[0]||0, pe=tipo==='vest'&&d.reage>=2&&!(d.fala>0)?.36:0;
  const q=(tipo==='coletiva'?{ geral:[[-2.1,6.1,2.25],[.5,5.2,1.95],[0,-.4,1.12],[0,-.4,1.2],5.4,4.1,2.5,1.95], perto:[[fx+.95,2.55,1.52],[fx+.35,2.15,1.5],[fx,-.45,1.4],[fx,-.45,1.42],1.25,1.05,1.02,.86],
      lado:[[-3.7,.55,1.72],[-3.35,1.62,1.68],[.35,.0,1.14],[.5,.35,1.16],3.8,3.7,1.8,1.75], plateia:[[1.75,-1.42,2.1],[.5,-1.45,1.95],[-.3,3,.95],[-.1,3.2,.95],3.9,4.4,2,2.1] }
    :{ geral:[[-2.9,3.7,2.05],[1.5,3.9,1.75],[.2,-1.5,1.12],[0,-1.7,1.15],7.4,6.4,3.1,2.8], tecnico:[[-1.35,-2.05,1.28],[-.55,-1.75,1.4],[.25,.75,1.42],[.25,.75,1.46],1.7,1.45,1.35,1.12], rostos:[[-2.6,-.55+pe,1.32+pe],[1.7,-.55+pe,1.32+pe],[-2.8,-2.6,1.02+pe],[2.2,-2.6,1.02+pe],2,2,1.25+pe*.5,1.25+pe*.5], tras:[[-2.1,2.5,1.72],[-1.0,2.75,1.78],[.45,-1.5,1.1],[.35,-1.5,1.12],4.4,4.2,2.2,2.05] })[n];
  const p=mis(q[0],q[1],e), o=mis(q[2],q[3],e), dx=o[0]-p[0], dy=o[1]-p[1], dz=o[2]-p[2], la=mis(q[4],q[5],e), al=mis(q[6],q[7],e); return {x:X0+p[0],y:Y0+p[1],z:p[2],th:atan2(dy,dx)+sin(T*.8)*.003,fi:atan2(dz,hypot(dx,dy))+sin(T*1.1+1)*.0025,fov:min(as<1?1.35:1.2,2*atan(max(al/2,la/2/as)/hypot(dx,dy,dz)))}; }

// ---------- em cada quadro ----------
function gestoColetiva(p,i,dt,fala){ p.hu=''; p.fa=i===0&&fala?1:0; const nome=i===0?fala?(floor(T*.42)%3===1?'abre':'explica'):d.fala!=null?'mesa':'ouvindo':floor(T*.16+1)%3?'mesa':'ouvindo', q=T*(nome==='explica'||nome==='abre'?1.25:.8)+p.f, o=troca(p,nome,q,dt), h=i===0&&!fala?.35*sin(T*.31):i?-.42+.3*sin(T*.23):0; return [{...o,c:[o.c[0],(o.c[1]||0)+h]},0,FRENTE,PISO,0,p.x,p.y]; }
function gestoVest(p,i,dt,fala,rea){ p.fa=p.tec?fala?1:0:rea>=2&&p.est<.42?1:0; p.hu=p.tec?fala?d.reage<0||d.diz&&/RAÇA/.test(d.diz)?'b':'':rea>=2?'r':'':rea!=null?rea>=0?'r':'t':fala?'':d.clima<0?'t':d.clima>0&&p.est<.6?'r':''; if (p.tec){ const nome=fala?(d.reage<0||d.diz&&/RAÇA/.test(d.diz)?'forte':floor(T*.6)%2?'aponta':'forte'):rea>=2?'palmas':floor(T*.13)%3===2?'espera':floor(T*.13)%3?'fala':'aponta', x=.25+.45*sin(T*.21), g=-FRENTE+.5*sin(T*.33); return [troca(p,nome,T*(nome==='palmas'?1.6:1)+p.f,dt),0,g,0,0,X0+x,p.y]; }
  const de=p.est; let nome=p.jeito; if (rea!=null){ if (rea>=2) nome=de<.42?'punho':'palmas'; else if (rea>=0) nome=de<.62?'bate':'ouve'; else nome=de<.65?'triste':'curvo'; } else if (!fala&&d.clima<0) nome=de<.55?'triste':de<.8?'curvo':nome; else if (!fala&&d.clima>0) nome=de<.3?'bate':nome; else if (fala) nome=de<.5?'ouve':'curvo';
  const pe=nome==='punho'||nome==='palmas', t=P3.J.P[0], o=troca(p,nome,T*p.v*(nome==='palmas'?1.7:1)+p.f,dt), c=nome==='triste'?o:vira(o,p.x,p.y,p.ang,X0+.25+.45*sin(T*.21),t.y), f=pe?.2:0; return [c,0,p.ang,0,0,p.x+cos(p.ang)*f,p.y+sin(p.ang)*f]; }
const OP={cine:1,bola:false,chao,solidos};
function desenha(dt){ const {S,J,M}=P3; T=P3.t; if (d.fala>0) d.fala=max(0,d.fala-dt); const fala=d.fala>0; if (falava&&!fala&&tipo==='vest'){ corta('geral'); T=P3.t; } falava=fala; agora=plano(); const [n,w,D]=agora, c=camera(n,w,D), rea=tipo==='vest'&&d.reage!=null&&!fala?d.reage:null, nome=d.tecn||d.nome;
  if (tipo==='coletiva') for (const g of S.gente) if (g.jor){ const alto=!fala&&d.fala==null&&g===S.gente[floor(T/3.1)*5%S.gente.length]; g.pose=troca(g,alto?'pergunta':g.mov,T*.7+g.f,dt); }
  OP.pose=i=>tipo==='vest'?gestoVest(J.P[i],i,dt,fala,rea):gestoColetiva(J.P[i],i,dt,fala); OP.marcas=[]; if (tipo==='coletiva') M.fotos.forEach((p,i)=>{ if (p.lente&&(T*(.7+p.f*.5)+p.f*7+i*.37)%1<(fala?.09:.04)) OP.marcas.push({f:4,p:p.lente,t:1.5,c:[1,1,1,.9],e:'tela'}); });
  const g=VISAO.AJ.gl?recursos(VISAO.AJ):null; OP.sombras=g?[{f:g.mov,k:UM}]:[]; OP.foco=tipo==='coletiva'&&n!=='plateia'?[X0+(M.xs?.[0]||0),Y0-.45,1.4]:null; PALCO.desenha(dt,c,OP);
  P3.diz(fala&&d.diz?[d.diz,nome||'Técnico']:(n==='perto'||n==='tecnico')&&w>.5&&w<4.6&&nome?[nome,d.eu?'Entrevista coletiva':'Técnico']:null); }

for (const n in ROTEIRO) TACA3.roteiro(n,{sh:{sala:TINTA3},som:.2,arruma:(x,mu)=>arruma(Object.assign(x,{tipo3:n}),mu),monta:n==='vest'?montaVest:montaColetiva,desenha,plano,get prova(){ tipo=n; return 1; },
  // a pessoa respondeu ou escolheu a conversa: a câmera vai para quem fala
  muda(q){ if (P3.J&&q?.fala>0) corta(tipo==='vest'?'tecnico':'perto'); }});
// as peças servem também à sala de negociação, em mesa3.js
return {ROTEIRO,POSES,plano,comeca,peca:{oficina,malha,css,cor,firme,linha,LADO,TINTA3,sentar,vira}};
})();
if (typeof module!=='undefined') module.exports=SALA3;
