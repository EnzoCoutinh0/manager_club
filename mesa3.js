// A negociação em três dimensões: a sala do clube, você de um lado da mesa e do outro o empresário com o jogador, ou o diretor do outro clube.
// Usa o palco de taca3.js e as peças de sala3.js. Fica por cima da cena desenhada de cenas.js, que vale quando não há placa de vídeo.
'use strict';
const MESA3=(()=>{
const {cl}=CAMPO, {B,POSE}=CORPO, {sin,cos,atan,atan2,max,min,abs,PI,hypot,floor}=Math, P3=TACA3.sala, {sorte,mis,suave,cf,claro,entre,X0,Y0,UM,VISAO,PALCO}=P3, {oficina,malha,css,cor,firme,linha,LADO,TINTA3,sentar,vira}=SALA3.peca;

// ---------- o que acontece ----------
// planos de cada acontecimento: [nome, segundos]. Depois dele a câmera volta a passear pela conversa
const ATOS={entra:[['porta',2.5],['chega',4.3]],conversa:[],pensa:[['agente',60]],contra:[['eles',2.2],['agente',3]],teto:[['tecnico',3.4]],sim:[['agente',1.2],['aperto',2.3],['maos',1.5]],nao:[['agente',.75],['levanta',1.15],['saida',4.4]]};
const VOLTA=[['geral',5.5],['eles',6],['tecnico',4.6],['agente',5],['jogador',4.6],['voce',5]], FIM=[['aperto',4],['jogador',4],['geral',5]], SO=[['sozinho',6],['tecnico',5]], ASSINA=[['assina',3.8]], ASSINO=[['assino',3.8]];
// último dia da janela: você e o diretor de futebol, com o céu mudando na janela e o relógio na parede
const ULTIMO=[['mesa',6.5],['vista',7],['eles',5.4],['tecnico',4.6],['agente',4.8]], VIRA=[['relogio',2.1],['mesa',5]];
const CONTRATO=new Set(['contrato','renova','pre','meu','craque']), MEU=new Set(['meu','craque']); // nesses dois, quem assina é você
let d=null, G=null, T=0, At={n:'entra',t0:0}, falava=false;
const dura=l=>l.reduce((s,x)=>s+x[1],0), ult=()=>d?.tipo==='ultimo', atos=n=>ult()?(n==='hora'?VIRA:[]):n==='sim'&&CONTRATO.has(d.tipo)?ATOS.sim.concat(MEU.has(d.tipo)?ASSINO:ASSINA):ATOS[n]||[], laco=n=>ult()?ULTIMO:(n==='sim'?FIM:n==='nao'?SO:VOLTA).filter(x=>x[0]!=='jogador'||!so);
const plano=()=>{ let w=P3.t-At.t0; for (const [n,D] of atos(At.n)){ if (w<D) return [n,w,D]; w-=D; } const l=laco(At.n); w=max(0,w)%dura(l); for (const [n,D] of l){ if (w<D) return [n,w,D]; w-=D; } return [...l[0].slice(0,1),0,l[0][1]]; };
const inicia=(n,t=P3.t)=>{ At={n,t0:t}; };

// ---------- onde cada um senta, fica de pé e anda ----------
const SENTA={t:[-.86,0,0],a:[.86,-.4,PI],j:[.86,.44,PI]}, DEPE={t:[-.6,-.05,-.12],a:[.6,-.31,PI-.12],j:[.72,.5,PI]}, PORTA=-1.78;
// quem vem sozinho senta bem na sua frente
let so=false; const senta=q=>so&&q==='a'?[.86,0,PI]:SENTA[q], depe=q=>so&&q==='a'?[.6,-.13,PI-.05]:so&&q==='t'?[-.6,-.05,-.05]:DEPE[q];
const IDA={a:[[.6,-.31],[.8,-1.02],[1.75,-1.5],[3.2,PORTA],[4.5,PORTA-.05]],j:[[.72,.5],[.86,1.1],[1.8,.7],[2.55,-1],[3.3,PORTA],[4.5,PORTA-.05]]}, PASSO=1.4;
const mede=l=>{ let s=0; const o=[0]; for (let i=1;i<l.length;i++) o.push(s+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])); return o; };
// o ponto a s metros do começo do caminho, com o rumo já virando um pouco antes da curva
function trilha(l,s){ const m=mede(l), em=q=>{ q=cl(q,0,m.at(-1)); let i=1; while (i<m.length-1&&m[i]<q) i++; const f=(q-m[i-1])/(m[i]-m[i-1]||1); return [mis(l[i-1][0],l[i][0],f),mis(l[i-1][1],l[i][1],f)]; }, p=em(s), a=em(s-.22), b=em(s+.3); return [p[0],p[1],atan2(b[1]-a[1],b[0]-a[0]),m.at(-1)]; }

// ---------- movimentos ----------
// leva a mão até um ponto do espaço do próprio boneco [lado, frente, alto], mexendo no ombro e no cotovelo daquele braço
function alcanca(o,k,alvo,lg=1){ const b=o.b.map(x=>[...x]), q={...o,b}, onde=()=>CORPO3.mao(CORPO3.ossos(q,lg),k), v=b[k]; let p=onde(); for (let n=0;n<14;n++){ const e=alvo.map((x,i)=>x-p[i]); if (hypot(...e)<.004) break; const J=v.map((x,i)=>{ v[i]=x+.02; const z=onde(); v[i]=x; return z.map((y,r)=>(y-p[r])/.02); }), A=[0,1,2].map(r=>[0,1,2].map(c=>J.reduce((s,j)=>s+j[r]*j[c],0)+(r===c?.0025:0)));
    const det=A[0][0]*(A[1][1]*A[2][2]-A[1][2]*A[2][1])-A[0][1]*(A[1][0]*A[2][2]-A[1][2]*A[2][0])+A[0][2]*(A[1][0]*A[2][1]-A[1][1]*A[2][0]), so=c=>{ const M=A.map((l,r)=>l.map((x,j)=>j===c?e[r]:x)); return (M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]))/det; }, w=[so(0),so(1),so(2)];
    v.forEach((x,i)=>{ v[i]=x+cl(J[i][0]*w[0]+J[i][1]*w[1]+J[i][2]*w[2],-.5,.5); }); v[2]=cl(v[2],.02,2.5); v[1]=cl(v[1],-.6,1.3); p=onde(); } return q; }
const TAMPO=.75, feitos=new Map(), uma=(id,f)=>{ let o=feitos.get(id); if (!o) feitos.set(id,o=f()); return o; };
// o ponto do mundo visto por quem está em (x,y) virado para g
const dele=(P,x,y,g,e)=>{ const X=P[0]-x, Y=P[1]-y, c=cos(g), s=sin(g); return [(Y*c-X*s)/e,(X*c+Y*s)/e,P[2]/e]; };
const QUEIXO=o=>{ const [p,a,b,c]=CORPO3.ossos(o,1)[2]; return [0,1,2].map(i=>p[i]+a[i]*.012+b[i]*.135+c[i]*.045); };
// o lado da cabeça, onde fica o telefone
const OUVIDO=o=>{ const [p,a,b,c]=CORPO3.ossos(o,1)[2]; return [0,1,2].map(i=>p[i]+a[i]*.098+b[i]*.03+c[i]*.075); };
const POSES={
  mesa:q=>sentar({inc:.2+.012*sin(q),b:[[.74,-.1,.98,.6],[.72,-.1,1,.6]],c:[-.04,.08*sin(q*.6)]}),
  encosta:q=>sentar({inc:-.1+.01*sin(q),b:[[.42,.12,1.05,.35],[.4,.12,1.08,.35]],c:[.04,.05*sin(q*.5)]}),
  cruza:q=>sentar({inc:-.08+.008*sin(q),b:[[.62,-.4,1.02,1.4],[.9,-.45,.78,1.5]],c:[-.02,.04*sin(q*.6)]}),
  explica:q=>sentar({inc:.22+.02*sin(q*1.3),lad:.02*sin(q),b:[[.98+.2*sin(q*2.1),.2+.08*sin(q*1.4),1.1+.2*cos(q*2.1),.1],[.74,-.08,.98,.6]],c:[-.03+.05*sin(q*3.1),.1*sin(q*.8)]}),
  abre:q=>sentar({inc:.16,b:[[.86+.14*sin(q*2),.38,1.1+.16*sin(q*2),-.08],[.86+.14*sin(q*2+.5),.38,1.1+.16*sin(q*2+.5),-.08]],c:[-.05+.03*sin(q*2.6),-.1*sin(q*.7)]}),
  // mão no queixo e os olhos no papel
  pensa:q=>{ const o=uma('pensa',()=>{ const o=sentar({inc:.16,b:[[1,.1,2,.6],[.55,-.16,1.2,1]],c:[.02,.05]}); return alcanca(o,0,QUEIXO(o)); }); return {...o,c:[.02+.05*sin(q*.9),.05+.07*sin(q*.55)]}; },
  // diz que não com a cabeça e com a mão
  nega:q=>sentar({inc:.02,b:[[.95,.18+.14*sin(q*5),1.5,.1],[.6,-.1,1.05,.6]],c:[-.02,.26*sin(q*4.4)]}),
  concorda:q=>sentar({inc:.2,b:[[.74,-.1,.98,.6],[.72,-.1,1,.6]],c:[.06+.13*sin(q*5.2),0]}),
  // cochicha com quem está do lado
  cochicha:q=>sentar({inc:.16,lad:.2,b:[[.74,-.1,.98,.6],[.72,-.1,1,.6]],c:[.04+.02*sin(q*4),.62]}),
  assina:q=>uma('assina'+floor((q*7)%8),()=>{ const f=floor((q*7)%8)/8*2*PI, o=sentar({inc:.36,b:[[.8,0,.9,.3],[.8,.02,1.05,.3]],c:[.36,.1]}); return alcanca(o,0,[-.03+.03*cos(f)+.016*f/PI,.52+.012*sin(f*2),TAMPO+.075]); }),
  pe:q=>B({inc:.03+.01*sin(q),p:[[.04,.11,.06],[-.02,.11,.05]],b:[[.12,.14,.35,.15],[.12,.14,.35,.15]],c:[0,.05*sin(q*.6)]}),
  ofende:q=>B({inc:.12,p:[[.08,.13,.1],[-.05,.13,.08]],b:[[1.25+.15*sin(q*6),.05,.35,0],[.3,.35,.9,.3]],c:[-.04,.08*sin(q*5)]}),
  lamenta:q=>B({inc:.02,p:[[.05,.13,.07],[-.02,.13,.06]],b:[[.62+.06*sin(q*2),.55,1.05,-.25],[.62+.06*sin(q*2+.4),.55,1.05,-.25]],c:[-.04,.1*sin(q)]}),
  desanima:q=>sentar({inc:.42+.012*sin(q),b:[[1.05,.04,1.3,.34],[1.05,.04,1.3,.34]],c:[.4,0]}),
  fone:q=>{ const o=uma('fone',()=>{ const o=sentar({inc:.08,b:[[1.1,.2,2.2,.3],[.72,-.1,1,.6]],c:[.02,.1]}); return alcanca(o,0,OUVIDO(o)); }), s=sin(q*1.7), b=o.b.map(x=>[...x]); b[1]=[.74+.16*sin(q*1.9),.02+.1*sin(q*1.1),1+.24*cos(q*1.9),.4]; return {...o,b,c:[.02+.05*s,.1+.08*sin(q*.7)]}; },
  fonePe:q=>{ const o=uma('fonePe',()=>{ const o=B({inc:.02,p:[[.04,.13,.06],[-.02,.12,.05]],b:[[1.1,.25,2.2,.3],[.35,.5,.95,-.2]],c:[.02,.05]}); return alcanca(o,0,OUVIDO(o)); }); return {...o,c:[.02+.05*sin(q*1.6),.05+.12*sin(q*.6)]}; },
  // cansado: as mãos no rosto e o corpo largado
  cansa:q=>sentar({inc:.3+.01*sin(q),b:[[1.05,-.04,1.75,.5],[.8,-.1,1.05,.6]],c:[.24+.03*sin(q*.8),.06]}),
  anda:q=>CHEGA3.POSES.anda(q), palmas:q=>POSE.palmas(q)
};
// o aperto de mão por cima da mesa: a mão de cada um vai ao mesmo ponto, subindo e descendo
const MAO=[0,-.18,1.07], aperta=(quem,s,e)=>uma('aperto'+quem+so+(s>0?1:0)+e.toFixed(3),()=>{ const [x,y,g]=depe(quem), o=B({inc:.3,p:[[.12,.1,.1],[-.1,.1,.1]],b:[[1.05,0,.35,.1],[.1,.14,.4,.15]],c:[-.2,0]}); return alcanca(o,0,dele([MAO[0]+(quem==='t'?-.03:.03),MAO[1],MAO[2]+(s>0?.035:-.03)],x,y,g,e)); }),
  falta=quem=>{ const o=aperta(quem,1,1), h=CORPO3.mao(CORPO3.ossos(o,1),0), [x,y,g]=depe(quem), a=dele([MAO[0]+(quem==='t'?-.03:.03),MAO[1],MAO[2]+.035],x,y,g,1); return hypot(...a.map((v,i)=>v-h[i])); };
function troca(p,nome,o,dt,D=.38){ if (p.mv!==nome){ p.de=p.pose3; p.mv=nome; p.k=p.de?0:1; } p.k=min(1,(p.k??1)+dt/D); return p.pose3=p.k<1&&p.de?entre(p.de,o,suave(p.k)):o; }

// ---------- a folha da sala ----------
const AR={vista:[0,0,1400,620],escudo:[1410,0,630,630],camisa:[0,640,560,420],livros:[580,640,820,300],papel:[1420,640,330,466],foto:i=>[1760,640+i*156,280,150],tv:[0,1080,900,506],nome:[920,1120,1100,170],caderno:[920,1300,300,400]};
function folha(M){ const c=document.createElement('canvas'), g=(c.width=LADO,c.height=LADO,c.getContext('2d')), fd=firme(M.fd), tx=claro(fd)>150?[20,24,30]:[250,250,246], N=s=>String(s||'').toUpperCase(), r=sorte(77);
  // a vista da janela: o campo de treino do clube, com árvores e o morro no fundo
  { const [x,y,w,h]=AR.vista, l=g.createLinearGradient(0,y,0,y+h*.62); l.addColorStop(0,'#5f9bd6'); l.addColorStop(.7,'#b9d8ee'); l.addColorStop(1,'#e6eee6'); g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.fillStyle=l; g.fillRect(x,y,w,h); for (let i=0;i<16;i++){ const X=x+r()*w, Y=y+30+r()*h*.3; for (let k=0;k<7;k++){ g.fillStyle=`rgba(255,255,255,${.1+r()*.16})`; g.beginPath(); g.ellipse(X+(r()-.5)*170,Y+(r()-.5)*26,34+r()*60,12+r()*16,0,0,2*PI); g.fill(); } }
    for (const [cr,Y,A,f] of [['#9db7bd',.5,34,.006],['#7f9f94',.55,26,.0105],['#5f8463',.6,14,.021]]){ g.fillStyle=cr; g.beginPath(); g.moveTo(x,y+h); for (let X=0;X<=w;X+=10) g.lineTo(x+X,y+h*Y-A*(sin(X*f+Y*9)+.5*sin(X*f*2.3+Y*4))); g.lineTo(x+w,y+h); g.fill(); }
    for (let X=0;X<w;X+=17){ const H=40+r()*34; g.fillStyle=['#2f5a36','#3a6a3c','#27502f'][floor(r()*3)]; g.beginPath(); g.ellipse(x+X,y+h*.66-H*.4,15+r()*10,H*.55,0,0,2*PI); g.fill(); }
    for (let i=0;i<9;i++){ const a=y+h*.68+(h*.32)*(i/9)**1.5, b=y+h*.68+(h*.32)*((i+1)/9)**1.5; g.fillStyle=i%2?'#4d9a44':'#5aa84f'; g.fillRect(x,a,w,b-a+1); } g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=5; g.beginPath(); g.moveTo(x,y+h*.735); g.lineTo(x+w,y+h*.735); g.stroke(); g.beginPath(); g.ellipse(x+w*.52,y+h*.86,190,38,0,0,2*PI); g.stroke();
    for (const X of [.13,.84]){ g.lineWidth=6; g.strokeStyle='#f6f6f2'; g.strokeRect(x+w*X,y+h*.6,120,72); g.lineWidth=1; g.strokeStyle='rgba(255,255,255,.55)'; for (let i=10;i<120;i+=10){ g.beginPath(); g.moveTo(x+w*X+i,y+h*.6); g.lineTo(x+w*X+i,y+h*.6+72); g.stroke(); } } for (let i=0;i<7;i++){ const X=x+w*(.24+i*.085), Y=y+h*(.79+.05*(i%3)), s=.8+.14*(i%3); g.fillStyle=css(i%2?fd:M.b); g.fillRect(X-6*s,Y-32*s,12*s,18*s); g.fillStyle='#2a2320'; g.fillRect(X-5*s,Y-14*s,4*s,14*s); g.fillRect(X+1*s,Y-14*s,4*s,14*s); g.beginPath(); g.arc(X,Y-38*s,5.5*s,0,2*PI); g.fill(); } g.restore(); }
  P3.escudo(g,M.esc,AR.escudo[0]+315,AR.escudo[1]+315,600); { const [x,y,w,h]=AR.nome; linha(g,N(M.clube),x+w/2,y+h/2,130,w-20,'#f4efe2'); }
  // a camisa 10 emoldurada
  { const [x,y,w,h]=AR.camisa, l=g.createLinearGradient(x,y,x+w,y+h); l.addColorStop(0,'#f4f1ea'); l.addColorStop(1,'#dcd7cc'); g.fillStyle=l; g.fillRect(x,y,w,h); const z=claro(M.fd)>150?[24,28,34]:[250,250,246]; try { g.drawImage(CHEGA3.texCamisa(M.k,'10','',z),x+16,y+22,w-32,(w-32)*365/512); } catch { P3.escudo(g,M.esc,x+w/2,y+h/2,h*.7); } }
  { const [x,y,w,h]=AR.livros; g.fillStyle='#2b1f17'; g.fillRect(x,y,w,h); let X=x+6; while (X<x+w-16){ const W=14+r()*24, H=h*(.62+r()*.32), C=[css(fd,.7+r()*.4),css(M.b,.55+r()*.4),'#7a2f28','#2f4a68','#c9b78f','#3c5a44','#d9d6cc','#54433a'][floor(r()*8)]; g.fillStyle=C; g.fillRect(X,y+h-H,W-2,H); g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(X+2,y+h-H*.86,W-6,4); g.fillRect(X+2,y+h-H*.8,W-6,2); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(X+W-5,y+h-H,3,H); X+=W; if (r()<.07) X+=18; } }
  // o contrato, com o lugar das assinaturas
  { const [x,y,w,h]=AR.papel; g.fillStyle='#fbfaf5'; g.fillRect(x,y,w,h); P3.escudo(g,M.esc,x+44,y+46,52); linha(g,d.tipo==='clube'||d.tipo==='venda'?'TRANSFERÊNCIA':'CONTRATO',x+w/2+26,y+46,34,220,'#1c2026'); g.fillStyle='#8d9096'; for (let i=0;i<19;i++) g.fillRect(x+26,y+94+i*14.500,(w-52)*(i%6===5?.5:.86+.14*r()),4.500); g.fillStyle='#2a2f38'; g.fillRect(x+26,y+h-54,120,3); g.fillRect(x+w-146,y+h-54,120,3); }
  // retratos pequenos: a taça, a arquibancada e o time
  for (let i=0;i<3;i++){ const [x,y,w,h]=AR.foto(i), l=g.createLinearGradient(0,y,0,y+h); l.addColorStop(0,i===1?'#0d1838':css(fd,.9)); l.addColorStop(1,i===1?'#1c4a2a':css(fd,.5)); g.fillStyle=l; g.fillRect(x,y,w,h); if (i===0){ g.fillStyle='#e9c14a'; g.beginPath(); g.moveTo(x+w/2-34,y+24); g.lineTo(x+w/2+34,y+24); g.quadraticCurveTo(x+w/2+30,y+84,x+w/2+8,y+92); g.lineTo(x+w/2+10,y+118); g.lineTo(x+w/2-10,y+118); g.lineTo(x+w/2-8,y+92); g.quadraticCurveTo(x+w/2-30,y+84,x+w/2-34,y+24); g.fill(); g.fillRect(x+w/2-28,y+118,56,12); } else if (i===1){ for (let k=0;k<420;k++){ g.fillStyle=css(k%3?fd:M.b,.6+r()*.7); g.fillRect(x+r()*w,y+18+r()*70,4,5); } g.fillStyle='#3f8f45'; g.fillRect(x,y+100,w,50); g.fillStyle='#fff'; g.fillRect(x,y+116,w,2); for (const X of [.12,.88]){ g.beginPath(); g.arc(x+w*X,y+16,9,0,2*PI); g.fill(); } } else for (let k=0;k<11;k++){ const X=x+34+(k%6)*42+(k>5?20:0), Y=y+(k>5?116:74); g.fillStyle='#5a3a26'; g.beginPath(); g.arc(X,Y-26,9,0,2*PI); g.fill(); g.fillStyle=css(M.b); g.fillRect(X-13,Y-17,26,34); g.fillStyle=css(fd,1.2); g.fillRect(X-13,Y-17,13,34); } }
  // a televisão com o relatório de quem está em negociação
  { const [x,y,w,h]=AR.tv, l=g.createLinearGradient(x,y,x+w,y+h); l.addColorStop(0,'#101c2c'); l.addColorStop(1,'#1d3350'); g.fillStyle=l; g.fillRect(x,y,w,h); g.fillStyle=css(fd); g.fillRect(x,y,14,h); P3.escudo(g,M.esc,x+w-92,y+86,116); const t=d.tela||[N(d.nome||M.clube)]; g.textAlign='left'; g.textBaseline='middle'; const e=(s,Y,H,C)=>{ g.font=`800 ${H}px Archivo,Arial,sans-serif`; const k=min(1,(w-(Y<130?250:90))/max(1,g.measureText(s).width)); g.save(); g.translate(x+48,y+Y); g.scale(k,1); g.fillStyle=C; g.fillText(s,0,0); g.restore(); }; e('RELATÓRIO',58,30,'#8fb4d8'); e(t[0],116,64,'#fff'); (t.slice(1)).forEach((s,i)=>e(s,196+i*58,38,'#d6e4f2')); g.strokeStyle='#ffd21f'; g.lineWidth=6; g.beginPath(); for (let i=0;i<9;i++) g[i?'lineTo':'moveTo'](x+48+i*98,y+h-46-(i*7+18*sin(i*1.7)+14)); g.stroke(); }
  { const [x,y,w,h]=AR.caderno; g.fillStyle='#f7f4ea'; g.fillRect(x,y,w,h); g.fillStyle='#b9c4d4'; for (let i=0;i<14;i++) g.fillRect(x+18,y+40+i*25,w-36,2); g.strokeStyle='#2a4a8a'; g.lineWidth=3; for (let i=0;i<6;i++){ g.beginPath(); for (let X=0;X<150+r()*90;X+=7) g[X?'lineTo':'moveTo'](x+24+X,y+34+i*25+(r()-.5)*9); g.stroke(); } }
  return c; }

// ---------- o que muda com a hora no último dia da janela ----------
const AV={vista:[0,0,1400,620],relogio:[1410,0,620,620],tv:[0,640,900,506]}, RELOGIO=[2.62,2.02,.33];
let HV=12, pintou=null;
// luz do dia de 0 a 1
const dia=h=>cl(h<16.5?1:h<20.5?1-suave((h-16.5)/4):0,0,1);
function pintaViva(g,M,h){ const {estrelas,topo,meio,base,luz}=CENAS.ceu(h), r=sorte(77), fd=firme(M.fd), rg=(c,a=1)=>`rgba(${c.map(x=>x|0)},${a})`, esc=(c,f=.16)=>c.map((x,i)=>x*(f+(1-f)*luz)+[6,9,20][i]*(1-luz));
  { const [x,y,w,H]=AV.vista, l=g.createLinearGradient(0,y,0,y+H*.62); l.addColorStop(0,rg(topo)); l.addColorStop(.66,rg(meio)); l.addColorStop(1,rg(base)); g.save(); g.beginPath(); g.rect(x,y,w,H); g.clip(); g.fillStyle=l; g.fillRect(x,y,w,H);
    if (estrelas>0){ const e=sorte(31); for (let i=0;i<130;i++){ g.fillStyle=rg([235,240,255],estrelas*(.25+e()*.75)); const s=1.2+e()*2; g.fillRect(x+e()*w,y+e()*H*.46,s,s); } g.fillStyle=rg([248,244,226],estrelas); g.beginPath(); g.arc(x+w*.76,y+H*.17,25,0,2*PI); g.fill(); g.fillStyle=rg(topo,estrelas); g.beginPath(); g.arc(x+w*.76+11,y+H*.17-7,22,0,2*PI); g.fill(); }
    if (h>15.5&&h<19.2){ const q=(h-15.5)/3.7, X=x+w*(.62+.16*q), Y=y+H*(.18+.4*q), s=g.createRadialGradient(X,Y,4,X,Y,230); s.addColorStop(0,'rgba(255,246,214,.95)'); s.addColorStop(.12,'rgba(255,214,140,.7)'); s.addColorStop(1,'rgba(255,170,90,0)'); g.fillStyle=s; g.fillRect(x,y,w,H*.66); }
    const nv=mis([255,255,255],base,1-luz).map(v=>v*(.3+.7*luz)); for (let i=0;i<16;i++){ const X=x+r()*w, Y=y+30+r()*H*.3; for (let k=0;k<7;k++){ g.fillStyle=rg(nv,(.1+r()*.16)*(.35+.65*luz)); g.beginPath(); g.ellipse(X+(r()-.5)*170,Y+(r()-.5)*26,34+r()*60,12+r()*16,0,0,2*PI); g.fill(); } }
    for (const [cr,Y,A,f] of [[[157,183,189],.5,34,.006],[[127,159,148],.55,26,.0105],[[95,132,99],.6,14,.021]]){ g.fillStyle=rg(esc(cr,.1)); g.beginPath(); g.moveTo(x,y+H); for (let X=0;X<=w;X+=10) g.lineTo(x+X,y+H*Y-A*(sin(X*f+Y*9)+.5*sin(X*f*2.3+Y*4))); g.lineTo(x+w,y+H); g.fill(); }
    // as luzes da cidade no morro
    { const n=cl((18.6-h)/-1.6,0,1); if (n>0){ const e=sorte(12); for (let i=0;i<150;i++){ const X=e()*w, z=e(); g.fillStyle=rg(z<.7?[255,206,120]:z<.9?[255,240,210]:[190,214,255],n*(.35+.65*e())); g.fillRect(x+X,y+H*(.515+.075*e()),2.6,2.6); } } }
    for (let X=0;X<w;X+=17){ const A=40+r()*34, c=[[47,90,54],[58,106,60],[39,80,47]][floor(r()*3)]; g.fillStyle=rg(esc(c,.12)); g.beginPath(); g.ellipse(x+X,y+H*.66-A*.4,15+r()*10,A*.55,0,0,2*PI); g.fill(); }
    // o campo de treino, com os refletores acesos de noite
    const ac=cl((h-17.4)/1.2,0,1); for (let i=0;i<9;i++){ const a=y+H*.68+(H*.32)*(i/9)**1.5, b=y+H*.68+(H*.32)*((i+1)/9)**1.5, c=i%2?[77,154,68]:[90,168,79], v=max(.12+.88*luz,ac*.8); g.fillStyle=rg(c.map((q,j)=>q*v+[0,2,10][j]*(1-luz))); g.fillRect(x,a,w,b-a+1); }
    const ln=max(.25+.75*luz,ac*.95); g.strokeStyle=rg([255,255,255],.9*ln); g.lineWidth=5; g.beginPath(); g.moveTo(x,y+H*.735); g.lineTo(x+w,y+H*.735); g.stroke(); g.beginPath(); g.ellipse(x+w*.52,y+H*.86,190,38,0,0,2*PI); g.stroke();
    for (const X of [.13,.84]){ g.lineWidth=6; g.strokeStyle=rg([246,246,242].map(v=>v*ln)); g.strokeRect(x+w*X,y+H*.6,120,72); g.lineWidth=1; g.strokeStyle=rg([255,255,255],.5*ln); for (let i=10;i<120;i+=10){ g.beginPath(); g.moveTo(x+w*X+i,y+H*.6); g.lineTo(x+w*X+i,y+H*.6+72); g.stroke(); } }
    if (h<18.9) for (let i=0;i<7;i++){ const X=x+w*(.24+i*.085)+sin(h*2+i)*26, Y=y+H*(.79+.05*(i%3)), s=.8+.14*(i%3), v=max(.4,ln); g.fillStyle=rg((i%2?fd:M.b).map(q=>q*v)); g.fillRect(X-6*s,Y-32*s,12*s,18*s); g.fillStyle=rg([42,35,32].map(q=>q*v)); g.fillRect(X-5*s,Y-14*s,4*s,14*s); g.fillRect(X+1*s,Y-14*s,4*s,14*s); g.beginPath(); g.arc(X,Y-38*s,5.5*s,0,2*PI); g.fill(); }
    for (const X of [.045,.36,.67,.965]){ const px=x+w*X, py=y+H*.3; g.strokeStyle=rg(esc([92,98,106],.25)); g.lineWidth=5; g.beginPath(); g.moveTo(px,y+H*.7); g.lineTo(px,py); g.stroke(); g.fillStyle=ac>.05?rg([255,252,232],.35+.65*ac):rg(esc([120,126,134])); g.fillRect(px-24,py-15,48,24); if (ac>0){ g.globalCompositeOperation='lighter'; const s=g.createRadialGradient(px,py,3,px,py,120); s.addColorStop(0,`rgba(255,246,214,${.75*ac})`); s.addColorStop(.25,`rgba(255,238,190,${.22*ac})`); s.addColorStop(1,'rgba(255,230,170,0)'); g.fillStyle=s; g.fillRect(px-120,py-120,240,240); const k=g.createLinearGradient(0,py,0,y+H*.86); k.addColorStop(0,`rgba(255,248,220,${.16*ac})`); k.addColorStop(1,'rgba(255,248,220,0)'); g.fillStyle=k; g.beginPath(); g.moveTo(px-14,py); g.lineTo(px+14,py); g.lineTo(px+170,y+H*.86); g.lineTo(px-170,y+H*.86); g.fill(); g.globalCompositeOperation='source-over'; } }
    g.restore(); }
  // o mostrador do relógio; os ponteiros são peças de verdade
  { const [x,y,w]=AV.relogio, X=x+w/2, Y=y+w/2, R=w/2-6; g.clearRect(x,y,w,w); g.fillStyle='#f7f5ee'; g.beginPath(); g.arc(X,Y,R,0,2*PI); g.fill(); for (let i=0;i<60;i++){ const a=i/60*2*PI, k=i%5?.035:.075; g.strokeStyle=i%5?'#6b7076':'#15191d'; g.lineWidth=i%5?4:12; g.beginPath(); g.moveTo(X+sin(a)*R*.94,Y-cos(a)*R*.94); g.lineTo(X+sin(a)*R*(.94-k),Y-cos(a)*R*(.94-k)); g.stroke(); } g.fillStyle='#15191d'; g.textAlign='center'; g.textBaseline='middle'; g.font='800 74px Archivo,Arial,sans-serif'; for (let i=1;i<=12;i++){ const a=i/12*2*PI; g.fillText(i,X+sin(a)*R*.72,Y-cos(a)*R*.72+4); } P3.escudo(g,M.esc,X,Y+R*.34,92); }
  // a televisão ligada no plantão
  { const [x,y,w,H]=AV.tv, t=d.tela||[], l=g.createLinearGradient(x,y,x+w,y+H); l.addColorStop(0,'#1b0d12'); l.addColorStop(1,'#3a0f18'); g.fillStyle=l; g.fillRect(x,y,w,H); g.fillStyle='#d8152c'; g.fillRect(x,y+H-112,w,112); g.fillStyle='#ffd21f'; g.fillRect(x,y+H-118,w,6); const tx=(s,X,Y,A,c,lim,al='left')=>{ g.textAlign=al; g.textBaseline='middle'; g.font=`900 ${A}px Archivo,Arial,sans-serif`; const k=min(1,lim/max(1,g.measureText(s).width)); g.save(); g.translate(X,Y); g.scale(k,1); g.fillStyle=c; g.fillText(s,0,0); g.restore(); }; tx('PLANTÃO DA JANELA',x+40,y+52,40,'#ffb9c1',560); tx(`${String(floor(h+.02)%24).padStart(2,'0')}:00`,x+w/2,y+216,236,'#fff',w-120,'center'); tx(t[1]||'',x+40,y+H-56,54,'#fff',w*.54); tx(t[2]||'',x+w-40,y+H-56,54,'#ffe9a0',w*.34,'right'); if (t[0]) tx(t[0],x+w/2,y+356,46,'#ffd21f',w-120,'center'); } }
function viva(a,g){ const M=P3.M, alvo=d.hora??12, k=PALCO.fraco?1024:2048, q=Math.round(HV*3)/3; if (pintou===`${q}|${(d.tela||[]).join()}`) return; const muda=pintou?.split('|')[0]!==String(q); if (pintou&&muda&&PALCO.fraco&&abs(HV-alvo)>.01) return; pintou=`${q}|${(d.tela||[]).join()}`;
  if (!g.cv){ g.cv=document.createElement('canvas'); g.cv.width=g.cv.height=k; g.g2=g.cv.getContext('2d'); g.g2.scale(k/LADO,k/LADO); } pintaViva(g.g2,M,q); if (g.txv) a.gl.deleteTexture(g.txv); g.txv=a.textura(g.cv,{aniso:8,pre:1}); }
// uma peça pequena posta em qualquer lugar da sala: t é o ponto, w para onde ela aponta e v o lado de cima
const VP=new Float32Array(16);
function poeEm(a,f,t,w,cima){ const n=x=>{ const l=hypot(...x)||1; return x.map(v=>v/l); }, vet=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]; w=n(w); const u=n(vet(cima,w)), v=vet(w,u); t=t.map((x,i)=>x-u[i]*X0-v[i]*Y0); const M4=[...u,0,...v,0,...w,0,...t,1], V=a.V; for (let c=0;c<4;c++) for (let r=0;r<4;r++) VP[c*4+r]=V[r]*M4[c*4]+V[4+r]*M4[c*4+1]+V[8+r]*M4[c*4+2]+V[12+r]*M4[c*4+3]; const q=a.usa('sala'); a.gl.uniformMatrix4fv(q.u.V[0],false,VP); P3.peca(a.gl,f); a.gl.uniformMatrix4fv(q.u.V[0],false,V); }
function ponteiros(a,g){ const [x,z]=RELOGIO, y=RT+.058, p=[X0+x,Y0+y,z], ang=v=>[sin(v),0,cos(v)], fr=[0,1,0]; poeEm(a,g.pH,p,ang(HV/12*2*PI),fr); poeEm(a,g.pM,p,ang(HV%1*2*PI),fr); poeEm(a,g.pS,p,ang(floor(T)/60*2*PI),fr); }
function telefone(a,g){ const p=P3.J.P.find(p=>/^fone/.test(p.mv||'')&&p.k>.6); if (!p){ poeEm(a,g.cel,[X0+.32,Y0-.545,TAMPO+.012],[0,1,0],[0,0,1]); return; } const h=CORPO3.mao(CORPO3.ossos(p.pose3,1),0), e=p.g.v.esc||1, c=cos(p.ang), s=sin(p.ang), lado=[s,-c,0]; poeEm(a,g.cel,[p.x+(c*h[1]-s*h[0])*e-lado[0]*.012,p.y+(s*h[1]+c*h[0])*e-lado[1]*.012,h[2]*e+.012],[c*.28,s*.28,1],lado); }

// ---------- quem está na sala ----------
const RW=3.5, RT=-2.75, RF=4.4, RH=2.95, JAN=[-2.05,1.55,.92,2.5];
function monta(x,mu){ const P=CENAS.gente, r=sorte(x.c.i*23+5), J=P3.J={P:[],B:{x:X0,y:9000,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}, M=P3.M={...mu,fotos:[]}, tem=x.p&&!/^(clube|venda|meu|craque|ultimo)$/.test(x.tipo), poe=(g,q)=>{ g.v.fino=1; const [sx,sy,a]=senta(q); J.P.push({id:-1,nome:'',s:0,gk:false,fora:0,g,q3:q,f:r()*9,v:.92+r()*.2,h:.8,est:r(),x:X0+sx,y:Y0+sy,z:0,ang:a}); };
  so=!tem; feitos.clear(); poe(x.eu?P.casual(x.eu,'blazer'):P.tecnico(x.tec,mu.k),'t'); poe({v:TECNICO.visual(x.emp)},'a'); if (tem) poe(P.casual(x.p,x.tipo==='renova'?'agasalho':'',x.tipo==='renova'?x.c.k:null),'j'); for (const p of J.P) p.g.v.brasao=null;
  const S=P3.S=CENA.criar(mu.o); S.gente=[]; P3.t=0; G=null; falava=false; HV=x.hora??12; pintou=null; inicia(x.ato||'entra',x.ato==='conversa'?-20:0); }

// ---------- a sala ----------
// a cor do clube na parede, mais calma do que na camisa
const calma=(c,k=.42)=>{ const m=claro(c)*.75+38, v=c.map(x=>x+(m-x)*k); return v; };
function malhas(a,M){ const fd=firme(M.fd), pc=calma(fd), chao=oficina(), par=oficina(), mov=oficina(), mad=[.34,.22,.14], mad2=[.52,.36,.24], mad3=[.62,.45,.31], esc=[.1,.1,.12], alu=[.64,.66,.7], pr=[.83,.81,.77], ouro=[.83,.66,.3], pq=(x0,y0,x1,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]], luz=(q,n,c)=>par.face(q,n,c,Array(4).fill([2,0,0]));
  { const q=pq(-RW,RT,RW,RF,0); chao.face(q,[0,0,1],[.5,.38,.28],q.map(p=>[4,p[1]*1.6,p[0]*3])); const t=(x0,y0,x1,y1,z,c)=>{ const q=pq(x0,y0,x1,y1,z); chao.face(q,[0,0,1],c,q.map(p=>[6,p[0],p[1]])); }; t(-2.15,-1.5,2.15,1.6,.006,cor(fd,.62)); t(-2.02,-1.37,2.02,1.47,.008,cor(M.b,.5)); t(-1.98,-1.33,1.98,1.43,.01,cor(fd,.78)); }
  const liso=(q,n,c,m=7)=>par.face(q,n,c,[[m,0,0],[m,1,0],[m,1,1],[m,0,1]]), [jx0,jx1,jz0,jz1]=JAN;
  // parede da janela, com a vista, a moldura e as cortinas
  liso([[-RW,RT,0],[RW,RT,0],[RW,RT,RH],[-RW,RT,RH]],[0,1,0],pr); const viv=oficina(), U=ult(); (U?viv:par).quadro([[jx0,RT+.012,jz0],[jx1,RT+.012,jz0],[jx1,RT+.012,jz1],[jx0,RT+.012,jz1]],[0,1,0],U?AV.vista:AR.vista,[1.02,1.02,1.02],3); if (U){ const [x,z,R]=RELOGIO, y=RT+.045; par.haste([x,RT,z],[x,y,z],R+.03,R+.03,esc,36); viv.quadro([[x-R,y+.004,z-R],[x+R,y+.004,z-R],[x+R,y+.004,z+R],[x-R,y+.004,z+R]],[0,1,0],AV.relogio,[1,1,1],1); } for (const x of [jx0,jx0+(jx1-jx0)/3,jx0+(jx1-jx0)*2/3,jx1]) par.caixa(x-.03,RT,jz0-.04,x+.03,RT+.06,jz1+.04,esc); for (const z of [jz0,jz1]) par.caixa(jx0-.03,RT,z-.035,jx1+.03,RT+.07,z+.035,esc);
  for (const [x,s] of [[jx0-.27,1],[jx1+.27,-1]]) for (let i=0;i<5;i++) par.haste([x+(i-2)*.095,RT+.11,.06],[x+(i-2)*.095,RT+.11,2.68],.06,.05,cor(fd,.8),8,6); par.haste([jx0-.6,RT+.11,2.7],[jx1+.6,RT+.11,2.7],.018,.018,ouro,8);
  // parede atrás de você: ripas de madeira, o escudo e o nome do clube
  liso([[-RW,RF,0],[-RW,RT,0],[-RW,RT,RH],[-RW,RF,RH]],[1,0,0],mad,4); for (let y=RT+.05;y<RF-.05;y+=.17) par.caixa(-RW,y,.1,-RW+.035,y+.12,RH-.06,mad2,4); par.quadro([[-RW+.05,.5,1.36],[-RW+.05,-.5,1.36],[-RW+.05,-.5,2.36],[-RW+.05,.5,2.36]],[1,0,0],AR.escudo); par.quadro([[-RW+.05,.75,1.05],[-RW+.05,-.75,1.05],[-RW+.05,-.75,1.28],[-RW+.05,.75,1.28]],[1,0,0],AR.nome); luz([[-RW+.06,.8,2.52],[-RW+.06,-.8,2.52],[-RW+.1,-.8,2.55],[-RW+.1,.8,2.55]],[1,0,0],[1,.95,.82]);
  for (const s of [-1,1]){ const y=s*1.62; par.caixa(-RW+.03,y-.44,1.18,-RW+.08,y+.44,1.96,s<0?esc:mad); par.quadro([[-RW+.085,y+.4,1.22],[-RW+.085,y-.4,1.22],[-RW+.085,y-.4,1.92],[-RW+.085,y+.4,1.92]],[1,0,0],s<0?AR.camisa:AR.foto(1)); }
  // parede atrás de quem negocia: a porta aberta para o corredor, a televisão e a estante
  const py0=PORTA-.5, py1=PORTA+.5, cz=.86; liso([[RW,RT,0],[RW,py0,0],[RW,py0,RH],[RW,RT,RH]],[-1,0,0],cor(pc,cz)); liso([[RW,py1,0],[RW,RF,0],[RW,RF,RH],[RW,py1,RH]],[-1,0,0],cor(pc,cz)); liso([[RW,py0,2.12],[RW,py1,2.12],[RW,py1,RH],[RW,py0,RH]],[-1,0,0],cor(pc,cz)); for (const y of [py0,py1]) par.caixa(RW-.05,y-.045,0,RW+.02,y+.045,2.16,mad3,4); par.caixa(RW-.05,py0-.045,2.1,RW+.02,py1+.045,2.19,mad3,4);
  { const x1=RW+1.7, q=pq(RW,py0-1,x1,py1+1.2,0); chao.face(q,[0,0,1],[.62,.6,.56],q.map(p=>[5,p[0],p[1]])); liso([[x1,py0-1,0],[x1,py1+1.2,0],[x1,py1+1.2,RH],[x1,py0-1,RH]],[-1,0,0],[.9,.89,.86]); liso([[RW+.03,py1+1.2,0],[x1,py1+1.2,0],[x1,py1+1.2,RH],[RW+.03,py1+1.2,RH]],[0,-1,0],[.86,.85,.82]); liso([[x1,py0-1,0],[RW+.03,py0-1,0],[RW+.03,py0-1,RH],[x1,py0-1,RH]],[0,1,0],[.86,.85,.82]); luz([[RW+.4,py0,RH-.3],[RW+1.2,py0,RH-.3],[RW+1.2,py1,RH-.3],[RW+.4,py1,RH-.3]],[0,0,-1],[1,.98,.93]); par.quadro([[x1-.02,py0+.12,1.25],[x1-.02,py1-.12,1.25],[x1-.02,py1-.12,1.8],[x1-.02,py0+.12,1.8]],[-1,0,0],AR.foto(2)); }
  { const y0=py1+.02; mov.vira(RW-.06,y0,PI-.24); mov.caixa(-.02,-.95,.02,.03,0,2.1,mad3,4); mov.haste([-.02,-.86,1.02],[-.1,-.86,1.02],.022,.022,alu); mov.vira(); }
  par.caixa(RW-.09,-.62,1.32,RW,.98,2.24,esc); (U?viv:par).quadro([[RW-.095,-.57,1.36],[RW-.095,.93,1.36],[RW-.095,.93,2.2],[RW-.095,-.57,2.2]],[-1,0,0],U?AV.tv:AR.tv,[1,1,1],3);
  { const y0=1.35, y1=3.2, x=RW-.34; mov.caixa(x,y0,0,RW,y0+.04,2.25,mad2,4); mov.caixa(x,y1-.04,0,RW,y1,2.25,mad2,4); mov.caixa(RW-.03,y0,0,RW,y1,2.25,mad,4); for (const z of [.06,.5,.94,1.38,1.82,2.21]) mov.caixa(x,y0,z,RW,y1,z+.035,mad2,4); [[.1,0],[.54,1],[.98,2],[1.42,0],[1.86,1]].forEach(([z,k])=>{ const a=y0+.06+k*.28, b=y1-.06-(2-k)*.24, [u,v,w,h]=AR.livros; mov.quadro([[x+.07,a,z],[x+.07,b,z],[x+.07,b,z+.3],[x+.07,a,z+.3]],[-1,0,0],[u+k*20,v,w-60,h]); }); mov.bola([x+.15,y0+.22,.66+.02],.1,[.94,.94,.92],12); mov.haste([x+.14,y1-.26,1.42],[x+.14,y1-.26,1.66],.05,.09,ouro,12); }
  // aparador embaixo da janela, com taças, retratos e planta
  mov.caixa(-1.75,RT+.02,.1,1.2,RT+.46,.74,mad2,4,mad3); for (const x of [-1.72,1.12]) mov.caixa(x,RT+.06,0,x+.06,RT+.42,.1,esc); for (let i=0;i<4;i++){ const x=-1.75+i*.7375; mov.caixa(x+.02,RT+.455,.14,x+.717,RT+.475,.7,mad3,4); mov.haste([x+.34,RT+.475,.44],[x+.34,RT+.5,.44],.016,.016,alu,8); }
  for (const [x,h,c] of [[-1.42,.3,ouro],[-1.08,.22,[.74,.76,.8]],[.86,.26,ouro]]){ const y=RT+.24, z=.74; mov.caixa(x-.07,y-.07,z,x+.07,y+.07,z+.05,esc); mov.haste([x,y,z+.05],[x,y,z+.05+h*.45],.022,.014,c,10); mov.haste([x,y,z+.05+h*.42],[x,y,z+.05+h],.022,.075,c,14); for (const s of [-1,1]) mov.haste([x+s*.072,y,z+.03+h*.92],[x+s*.03,y,z+.05+h*.55],.009,.007,c,6); }
  [[-.52,2],[.12,0],[.48,2]].forEach(([x,i])=>{ const y=RT+.2, z=.74, w=.15, h=.17; mov.caixa(x-w,y-.02,z,x+w,y+.015,z+h+.05,i?mad:esc); mov.quadro([[x-w+.02,y+.02,z+.02],[x+w-.02,y+.02,z+.02],[x+w-.02,y+.02,z+h+.03],[x-w+.02,y+.02,z+h+.03]],[0,1,0],AR.foto(i)); });
  { const x=2.15,y=RT+.42; mov.haste([x,y,0],[x,y,.42],.15,.2,[.9,.89,.86],14); const r=sorte(9); for (let i=0;i<15;i++){ const a=i*2.4, l=.34+r()*.3, z=.62+r()*.72, p=[x+cos(a)*l*.45,y+sin(a)*l*.3+.04,z], q=[x+cos(a)*l,y+sin(a)*l*.62+.05,z+.1-r()*.22]; mov.haste([x,y,.42],p,.008,.006,[.25,.4,.2],5); mov.haste(p,q,.05,.012,[.2+r()*.08,.46+r()*.14,.22],6); } }
  // teto, com a luminária sobre a mesa e pontos de luz
  { const q=pq(-RW,RT,RW,RF,RH); par.face(q,[0,0,-1],[.9,.89,.87],q.map(p=>[7,p[0],p[1]])); for (const x of [-2.4,0,2.4]) for (const y of [-1.6,1.9]) par.haste([x,y,RH-.004],[x,y,RH-.01],.1,.1,[1,.98,.92],14,2); par.haste([0,0,2.06],[0,0,RH],.008,.008,esc,5); par.caixa(-.09,-.62,2.02,.09,.62,2.08,esc); luz(pq(-.075,-.6,.075,.6,2.015),[0,0,-1],[1,.96,.86]); }
  // a mesa: tampo de madeira, pés de metal, o couro na frente de cada um e o que está em cima
  const TX=.47, TY=.92; mov.caixa(-TX,-TY,TAMPO-.045,TX,TY,TAMPO,mad,4,mad2); for (const s of [-1,1]){ mov.caixa(-.3,s*.7-.04,0,.3,s*.7+.04,.03,esc); mov.caixa(-.05,s*.7-.035,.03,.05,s*.7+.035,TAMPO-.045,esc); } mov.caixa(-.03,-.68,.38,.03,.68,.46,esc);
  const pla=(x,y,w,h,r,g,z=.004)=>{ const c=cos(g), s=sin(g), p=(u,v)=>[x+u*c-v*s,y+u*s+v*c,TAMPO+z]; mov.quadro([p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2)],[0,0,1],r); };
  mov.caixa(-.43,-.2,TAMPO,-.13,.2,TAMPO+.004,cor(fd,.42)); pla(-.27,0,.21,.297,MEU.has(d.tipo)?AR.papel:AR.caderno,-PI/2+.05,.008); pla(.27,.45,.21,.297,AR.papel,PI/2-.05); pla(.27,-.36,.21,.297,AR.papel,PI/2+.1); mov.haste([-.36,-.17,TAMPO+.015],[-.24,-.2,TAMPO+.015],.0055,.004,[.7,.56,.2],8);
  mov.haste([.06,-.8,TAMPO],[.06,-.8,TAMPO+.2],.045,.055,[.86,.93,.96],14); mov.haste([.06,-.8,TAMPO+.2],[.06,-.8,TAMPO+.235],.03,.03,esc,12); for (const [x,y] of [[-.26,.36],[.3,-.72],[.32,.72]]){ mov.haste([x,y,TAMPO],[x,y,TAMPO+.085],.024,.029,[.88,.94,.97],12); mov.haste([x,y,TAMPO+.085],[x,y,TAMPO+.0865],.025,.025,[.72,.84,.9],12); } mov.haste([-.2,-.42,TAMPO+.012],[-.2,-.42,TAMPO+.075],.026,.038,[.95,.95,.93],14); mov.haste([-.2,-.42,TAMPO],[-.2,-.42,TAMPO+.01],.07,.075,[.95,.95,.93],16); mov.haste([-.2,-.42,TAMPO+.07],[-.2,-.42,TAMPO+.0765],.034,.034,[.2,.12,.07],12); if (!U) mov.caixa(.28,-.62,TAMPO,.36,-.47,TAMPO+.009,[.07,.07,.09]); else { const r=sorte(5); for (let i=0;i<9;i++) pla(-.05+(r()-.5)*.5,-.1+(r()-.5)*1.3,.19,.27,i%3?AR.papel:AR.caderno,r()*6.28,.004+i*.0006); mov.caixa(.1,.5,TAMPO,.38,.72,TAMPO+.035,[.84,.7,.5]); } 
  // cadeiras de couro com encosto alto e rodízios
  for (const q of ['t','a','j']){ if (q==='j'&&!P3.J.P[2]) continue; const [x,y,g]=senta(q), c=q==='t'?cor(fd,.5):[.15,.13,.13]; mov.vira(x,y,g-PI/2); mov.caixa(-.25,-.23,.4,.25,.24,.465,c); mov.caixa(-.24,-.31,.5,.24,-.24,1.2,c); mov.caixa(-.2,-.24,.56,.2,-.225,1.14,c.map(v=>v*1.25)); for (const s of [-1,1]){ mov.caixa(min(s*.27,s*.32),-.2,.62,max(s*.27,s*.32),.12,.655,esc); mov.haste([s*.295,-.1,.42],[s*.295,-.1,.62],.014,.014,alu,6); } mov.haste([0,-.02,.1],[0,-.02,.4],.03,.03,alu,8); for (let i=0;i<5;i++){ const a=i/5*2*PI; mov.haste([0,-.02,.1],[cos(a)*.27,-.02+sin(a)*.27,.05],.022,.016,esc,6); mov.bola([cos(a)*.27,-.02+sin(a)*.27,.03],.028,esc,6); } mov.vira(); }
  const can=oficina(), lp=[2,0,0], tubo=(z0,z1,r0,r1,c)=>{ for (let i=0;i<8;i++){ const u=i/8*2*PI, v=(i+1)/8*2*PI; can.face([[cos(u)*r0,sin(u)*r0,z0],[cos(v)*r0,sin(v)*r0,z0],[cos(v)*r1,sin(v)*r1,z1],[cos(u)*r1,sin(u)*r1,z1]],[cos(u),sin(u),0],c.map(x=>x*(.7+.5*abs(cos(u*.5)))),Array(4).fill(lp)); } }; tubo(0,.014,.001,.005,[.72,.6,.3]); tubo(.014,.1,.0055,.006,[.09,.12,.24]); tubo(.1,.108,.0065,.0065,[.8,.66,.32]); tubo(.108,.145,.006,.005,[.09,.12,.24]);
  const peca=f=>{ const o=oficina(); f(o); return malha(a,o); }, vm=[.78,.1,.12], pt=[.07,.08,.09];
  return {chao:malha(a,chao),par:malha(a,par),mov:malha(a,mov),can:malha(a,can),...(U?{viv:malha(a,viv),pH:peca(o=>o.caixa(-.014,0,-.05,.014,.006,.17,pt)),pM:peca(o=>o.caixa(-.009,.007,-.06,.009,.012,.265,pt)),pS:peca(o=>{ o.caixa(-.003,.013,-.07,.003,.016,.27,vm); o.haste([0,.004,0],[0,.02,0],.014,.014,vm,12); }),cel:peca(o=>o.caixa(-.036,-.0045,-.075,.036,.0045,.075,[.06,.06,.08]))}:{})}; }
// a caneta deita na mesa até alguém assinar. Aí a ponta fica no papel e o corpo passa pela mão
const V2=new Float32Array(16);
function caneta(a,g){ const p=P3.J.P.find(p=>p.mv==='assina'&&p.k>.7); let t=[X0+.12,Y0+.3,TAMPO+.012], w=[.4,-.91,0]; if (p){ const h=CORPO3.mao(CORPO3.ossos(p.pose3,1),0), e=p.g.v.esc||1, c=cos(p.ang), s=sin(p.ang), x=p.x+(c*h[1]-s*h[0])*e, y=p.y+(s*h[1]+c*h[0])*e; t=[x+c*.035,y+s*.035,TAMPO+.008]; w=[x-t[0],y-t[1],h[2]*e+.03-t[2]]; }
  const n=x=>{ const l=hypot(...x)||1; return x.map(v=>v/l); }, vet=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]; w=n(w); const u=n(vet(w,abs(w[2])>.9?[1,0,0]:[0,0,1])), v=vet(w,u); t=t.map((x,i)=>x-u[i]*X0-v[i]*Y0); const M4=[...u,0,...v,0,...w,0,...t,1], V=a.V; for (let c=0;c<4;c++) for (let r=0;r<4;r++) V2[c*4+r]=V[r]*M4[c*4]+V[4+r]*M4[c*4+1]+V[8+r]*M4[c*4+2]+V[12+r]*M4[c*4+3];
  const q=a.usa('sala'); a.gl.uniformMatrix4fv(q.u.V[0],false,V2); P3.peca(a.gl,g.can); a.gl.uniformMatrix4fv(q.u.V[0],false,V); }

// ---------- desenho ----------
const LUZ=[0,.1,1.95,.52, -.3,RT+.7,2.1,.42, -1.9,1.6,2.7,.4, 1.9,1.6,2.7,.4];
function recursos(a){ const M=P3.M; if (G?.gl===a.gl&&G.M===M) return G; return P3.G=G={gl:a.gl,M,L:new Float32Array(LUZ.map((x,i)=>x+(i%4===0?X0:i%4===1?Y0:0))),tx:a.textura(folha(M),{aniso:8,pre:1}),...malhas(a,M)}; }
// de dia a janela ilumina; de noite quem manda são as lâmpadas
const luzHora=()=>{ const l=dia(HV); return {L:LUZ.map((x,i)=>x+(i%4===0?X0:i%4===1?Y0:0)).map((x,i)=>i===3?.42+.26*(1-l):i===7?.46*l+.04:i===11||i===15?.4-.1*(1-l):x),tom:[1+.02*(1-l),.9+.1*l,.8+.2*l].map(v=>v*(.92+.08*l))}; };
const comeco=a=>{ const g=recursos(a); a.poeTx(4,g.tx); a.usa('sala',{C:[a.cam.x,a.cam.y,a.cam.z],tom:P3.S.o.sala.tom,L:g.L,tx:4,ru:0}); return g; };
function vivas(a,g){ viva(a,g); a.poeTx(4,g.txv); a.usa('sala',{tx:4}); P3.peca(a.gl,g.viv); a.poeTx(4,g.tx); ponteiros(a,g); telefone(a,g); }
function chao(a){ P3.peca(a.gl,comeco(a).chao); }
function solidos(a){ const g=comeco(a); P3.peca(a.gl,g.par); P3.peca(a.gl,g.mov); caneta(a,g); if (g.viv) vivas(a,g); }
// a luz do rosto acompanha o lado que a câmera está vendo
const SOL={eles:[-.62,.42,.66],agente:[-.6,.5,.63],jogador:[-.62,.34,.7],assina:[-.45,.62,.64],assino:[.45,.62,.64],tecnico:[.6,.5,.63],voce:[.66,.3,.7],sozinho:[.4,.62,.68]};
function arruma(x,mu){ d=x; mu.titulo=''; Object.assign(mu.o,{tam:1,lot:.1,cl:{t:'sol',temp:20,noite:true,tarde:false,v:[0,0]},sala:{fundo:[.12,.11,.1],tom:[1,1,1],sol:[.08,.62,.78],ceu:[.6,.6,.62],noite:0,sombras:[[.05,-.12,78],[-.1,.06,46]],usa:['sala','som','bon']}}); }

// ---------- câmeras ----------
const CAM={mesa:[[-.5,3.75,1.72],[.3,3.5,1.66],[.32,-.2,1.2],[.36,-.2,1.24],3.7,3.4,2.2,2.02],relogio:[[1.3,.35,1.75],[1.55,-.1,1.82],[1.95,RT,1.98],[2.12,RT,2],2.7,2.2,1.5,1.24],vista:[[1.95,1.2,1.62],[1.6,.75,1.6],[.02,RT,1.62],[.12,RT,1.64],3.5,3.1,1.9,1.7],levanta:[[-.95,.72,1.42],[-.98,.76,1.44],[.7,-.36,1.36],[.62,-.33,1.5],1.9,2,1.05,1.1],chega:[[-1.75,2.5,1.72],[-1.6,2.35,1.68],[.12,-.2,1.08],[.1,-.2,1.05],3,2.8,1.75,1.6],geral:[[-.55,3.4,1.74],[.3,3.2,1.62],[.1,-.2,1],[.1,-.2,1.02],3.4,3,1.75,1.55],eles:[[-1.8,.72,1.46],[-1.66,.58,1.43],[.9,.02,1.19],[.9,.0,1.2],2.1,1.95,1.05,.98],voce:[[1.9,.08,1.5],[1.8,.02,1.47],[-.9,0,1.32],[-.9,0,1.33],1.9,1.75,1.12,1.04],
  agente:[[-.62,.34,1.36],[-.5,.24,1.34],[.86,-.34,1.23],[.86,-.36,1.24],1.15,.98,.7,.62],jogador:[[-.62,-.06,1.36],[-.5,-.02,1.34],[.86,.42,1.21],[.86,.43,1.22],1.15,.98,.7,.62],tecnico:[[.56,.4,1.36],[.44,.3,1.34],[-.86,.03,1.31],[-.86,.03,1.31],1.2,1.03,.74,.66],
  aperto:[[-1.12,2.1,1.5],[-.92,1.86,1.46],[.06,-.2,1.36],[.06,-.2,1.37],2.3,2.1,1.22,1.14],maos:[[.42,1.02,1.32],[.2,.92,1.28],[0,-.17,1.05],[0,-.17,1.04],.95,.78,.5,.42],assina:[[-.42,1.35,1.52],[-.2,1.18,1.46],[.55,.36,.98],[.55,.36,.98],1.3,1.1,.85,.72],
  assino:[[.42,1.2,1.5],[.22,1.05,1.44],[-.55,-.02,.98],[-.55,-.02,.98],1.3,1.1,.85,.72],porta:[[-.95,1.3,1.62],[-.7,1.05,1.6],[2.7,-1.3,1.1],[2.2,-1.05,1.1],2.7,2.6,1.75,1.7],saida:[[-1.75,1.55,1.72],[-1.5,1.35,1.68],[.9,-.6,1.05],[2.5,-1.35,1.05],2.7,2.6,1.7,1.6],sozinho:[[1.5,2.3,1.6],[1.15,2.05,1.55],[-.5,0,1.02],[-.6,0,1.05],2.3,2,1.35,1.2]};
function camera(n,w,D){ const as=PALCO.w/max(1,PALCO.h), v=cl(w/min(D,7),0,1), e=v*.4+suave(v)*.6, q=CAM[n], p=mis(q[0],q[1],e), o=mis(q[2],q[3],e), dl=so&&/^(agente|levanta)$/.test(n)?.36:0; p[1]+=dl*.7; o[1]+=dl; if (ult()&&as>1.9&&/^(eles|agente)$/.test(n)) o[2]+=n==='eles'?.2:.1; const dx=o[0]-p[0], dy=o[1]-p[1], dz=o[2]-p[2], la=mis(q[4],q[5],e), al=mis(q[6],q[7],e); return {x:X0+p[0],y:Y0+p[1],z:p[2],th:atan2(dy,dx)+sin(T*.8)*.0025,fi:atan2(dz,hypot(dx,dy))+sin(T*1.1+1)*.002,fov:min(as<1?1.35:1.2,2*atan(max(al/2,la/2/as)/hypot(dx,dy,dz)))}; }

// ---------- em cada quadro ----------
// quem fala agora: t você, a quem está na frente, j o jogador
const fala=q=>d.fala>0&&(d.quem||'a')===q;
// o humor de quem negocia cai junto com a paciência, de 4 a 0
const animo=()=>d.pac==null||d.pac>=4?'r':d.pac>=3?'':d.pac>=2?'d':'b';
function cena(p){ const q=p.q3, w=P3.t-At.t0, n=At.n, s=senta(q), e=depe(q), pe=(mv,x=e)=>({mv,x:x[0],y:x[1],g:x[2]}), sen=mv=>({mv,x:s[0],y:s[1],g:s[2]}), t=T*p.v+p.f, lento=k=>floor(T*k+p.est*5);
  const conversa=()=>{ if (q==='a') return fala('a')?sen(lento(.45)%2?'explica':'abre'):sen(d.pac<=1?'cruza':d.p&&P3.J.P[2]&&lento(.11)%5===3?'cochicha':lento(.16)%3?'mesa':'encosta'); if (q==='j') return fala('j')?sen('explica'):sen(lento(.13)%3===1?'encosta':lento(.13)%3?'mesa':'concorda'); return fala('t')?sen(lento(.45)%2?'explica':'abre'):sen(lento(.12)%3===2?'encosta':'mesa'); };
  if (ult()){ const c=(T*.9+(q==='a'?0:3))%27, fl=fala('a'); if (d.fim) return q==='a'?sen(fl?'explica':'encosta'):sen(d.pac>=3?'encosta':'cansa'); if (q==='t') return sen(HV>21.5&&c<6?'cansa':c<8?'mesa':c<13?'pensa':c<20?'encosta':'mesa');
    if (fl) return sen(lento(.45)%2?'explica':'abre'); return plano()[0]==='vista'?{...pe('fonePe',[.72,-1.7,-PI/2-.5]),corta:1}:{...sen(c<16?'fone':c<21?'mesa':'cruza'),corta:1}; }
  if (n==='entra'){ if (q==='t') return w<2.9?{...pe('pe'),h:'r'}:w<4.5?{...pe('aperta'),h:'r'}:w<5?pe('pe'):sen('mesa'); const l=IDA[q], L=mede(l).at(-1), at=q==='a'?.95:-.15, x=L-at-w*PASSO; if (x>0){ const [X,Y,g]=trilha(l,x); return {mv:'anda',x:X,y:Y,g:g+PI,q:w*PASSO*.72}; } return q==='a'?(w>=2.9&&w<4.5?{...pe('aperta'),h:'r'}:w<5.1?{...pe('pe'),h:'r'}:sen('mesa')):w<5.4?pe('pe'):sen('mesa'); }
  if (n==='pensa'){ if (q==='a') return {...sen('pensa'),h:'d'}; if (q==='j') return sen('mesa'); return sen('mesa'); }
  if (n==='contra'&&w<4.4){ if (q==='a') return {...sen(w<1.3?'nega':'explica'),h:d.pac<=1?'b':'d'}; }
  if (n==='teto'&&w<3){ if (q==='t') return {...sen('nega'),h:'t'}; }
  if (n==='sim'){ const con=CONTRATO.has(d.tipo), ass=MEU.has(d.tipo)?'t':'j', fim=dura(atos('sim')); if (w<.95) return {...sen(q==='t'?'mesa':'concorda'),h:'r'}; if (w<4.9) return q==='j'?{...pe(w>2.2?'palmas':'pe'),h:'r'}:{...pe(w>1.75&&w<4.75?'aperta':'pe'),h:'r'}; if (con&&w<fim+1.2) return {...sen(q===ass?'assina':'mesa'),h:q===ass?'':'r'}; return {...(con?sen(q==='t'?'mesa':lento(.2)%2?'mesa':'encosta'):pe('pe')),h:'r'}; }
  if (n==='nao'){ if (q==='t') return w<1.1?{...sen('mesa'),h:'t'}:w<5.6?{...pe('lamenta'),h:'t'}:{...sen('desanima'),h:'t'}; const ini=q==='a'?1.75:2.15; if (w<.55) return {...sen(q==='a'?'nega':'mesa'),h:'b'}; if (w<ini) return {...pe(q==='a'?'ofende':'pe'),h:'b'}; const l=IDA[q], [X,Y,g,L]=trilha(l,(w-ini)*PASSO*1.08); return (w-ini)*PASSO*1.08>L-.1?null:{mv:'anda',x:X,y:Y,g,q:(w-ini)*PASSO*.76,h:'b'}; }
  return conversa(); }
function gesto(p,dt){ const c=cena(p), q=p.q3; if (!c) return [B({}),0,0,-50,0,-400,-400]; const v=p.g.v, esc=v.esc||1, mv=c.mv==='aperta'?'aperta':c.mv; let o; if (mv==='aperta'){ const s=.5+.5*sin((P3.t-At.t0)*9); o=entre(aperta(q,0,esc),aperta(q,1,esc),s); } else if (mv==='anda') o=POSES.anda(c.q); else o=POSES[mv](T*p.v*(mv==='palmas'?1.6:mv==='assina'?.5:1)+p.f);
  // num corte de câmera ele já aparece no outro lugar
  if (c.corta&&p.x!=null&&hypot(X0+c.x-p.x,Y0+c.y-p.y)>1.2){ p.mv=''; p.pose3=null; p.novo=undefined; }
  o=troca(p,mv,o,dt,mv==='anda'||p.ant==='anda'?.3:.45); p.ant=mv; const X=X0+c.x, Y=Y0+c.y, k=min(1,dt*(mv==='anda'?14:5.5)); if (p.novo===undefined||hypot(X-p.x,Y-p.y)>1.6){ p.novo=0; p.x=X; p.y=Y; p.ang=c.g; } else { p.x+=(X-p.x)*k; p.y+=(Y-p.y)*k; let a=c.g-p.ang; a=atan2(sin(a),cos(a)); p.ang+=a*min(1,dt*7); }
  // olha para quem está falando. Quem pensa ou assina olha para o papel
  if (mv!=='pensa'&&mv!=='assina'&&mv!=='anda'&&mv!=='desanima'&&mv!=='cochicha'&&mv!=='fonePe'&&mv!=='cansa'){ const J=P3.J.P, a=q==='t'?fala('j')&&J[2]||J[1]:fala('a')&&q==='j'?(floor(T*.3)%2?J[1]:J[0]):J[0]; o=vira(o,p.x,p.y,p.ang,a.x,a.y,q==='j'?1.1:.85); }
  p.hu=c.h??(q==='a'?animo():q==='j'?(d.pac>=3?'r':''):''); p.fa=fala(q)?1:0; return [o,0,p.ang,0,0,p.x,p.y]; }
const OP={cine:1,bola:false,chao,solidos,marcas:[]};
function desenha(dt){ const {S,J}=P3; T=P3.t; if (ult()&&d.hora!=null){ const a=d.hora-HV; HV=abs(a)<.012?d.hora:HV+Math.sign(a)*min(abs(a),dt*max(.62,abs(a)*1.1)); const l=luzHora(); S.o.sala.tom=l.tom; if (G) l.L.forEach((x,i)=>{ G.L[i]=x; }); } if (d.fala>0) d.fala=max(0,d.fala-dt); const [n,w,D]=plano(), c=camera(n,w,D); S.o.sala.sol=SOL[n]||[.08,.62,.78]; OP.foco=n==='vista'?[X0+.55,Y0-2.1,1.6]:n==='relogio'?[X0+2.3,Y0+RT,2]:null; OP.lente=OP.foco?.45:1; OP.pose=i=>gesto(J.P[i],dt); const g=VISAO.AJ.gl?recursos(VISAO.AJ):null; OP.sombras=g?[{f:g.mov,k:UM}]:[]; PALCO.desenha(dt,c,OP);
  const q=d.quem||'a'; P3.diz(d.fala>0&&d.diz?[d.diz,q==='t'?d.tecn||'Técnico':q==='j'?d.nome||'':d.empn||'Empresário']:null); }

TACA3.roteiro('mesa',{sh:{sala:TINTA3},som:.2,arruma,monta,desenha,plano,prova:0,
  // chegou uma resposta: a cena muda na hora
  muda(q){ if (P3.J&&q?.hora!=null&&ult()) return inicia('hora'); if (P3.J&&q?.ato) inicia(q.ato); }});
return {ATOS,POSES,plano,inicia,falta,hora:v=>{ if (v!=null) HV=v; return HV; }};
})();
if (typeof module!=='undefined') module.exports=MESA3;
