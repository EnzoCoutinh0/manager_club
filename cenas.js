// Cenas desenhadas da carreira: a festa do título, a apresentação do reforço, a chegada do treinador, a coletiva e o vestiário.
// Cada cena é um quadro pequeno, pintado ponto a ponto com os mesmos bonecos da partida, e para sozinha quando sai da tela.
'use strict';
const CENAS=(()=>{
const {rgb,pac,f3}=CORPO, {texto,escreve,caixa,torcedor,mixP,escP}=CENA, {floor,round,ceil,min,max,abs,sin,cos,PI,hypot,sqrt}=Math;
const cl=(x,a,b)=>x<a?a:x>b?b:x, vz=(c,f)=>[c[0]*f,c[1]*f,c[2]*f], pk=c=>pac(c[0],c[1],c[2]), claro=c=>.299*c[0]+.587*c[1]+.114*c[2], suave=t=>{ t=cl(t,0,1); return t*t*(3-2*t); };
const sorte=s=>{ let t=s>>>0; return ()=>{ t=t+0x6D2B79F5|0; let r=Math.imul(t^t>>>15,1|t); r=r+Math.imul(r^r>>>7,61|r)^r; return ((r^r>>>14)>>>0)/4294967296; }; };
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5], quieto=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
const FRENTE=PI/2; // olhando para a câmera
let u=null, seq=0; const guardadas=new Map(), vivas=new Set(); let laco=0, congelada=false;

// ---------- pintura no quadro ----------
function carimbo(S,s,x,y,esp){ const {b,W,H}=S, X=round(x)-(esp?s.w-1-s.ox:s.ox), Y=round(y)-s.oy, x0=max(0,-X), x1=min(s.w,W-X), y0=max(0,-Y), y1=min(s.h,H-Y); for (let j=y0;j<y1;j++){ let i=j*s.w+x0, k=(Y+j)*W+X+x0; for (let c=x0;c<x1;c++,i++,k++){ const v=s.px[esp?j*s.w+s.w-1-c:i]; if (v) b[k]=v; } } }
const ponto=(S,x,y,c)=>{ x|=0;y|=0; if (x>=0&&y>=0&&x<S.W&&y<S.H) S.b[y*S.W+x]=c; }, clareia=(S,x,y,c,a)=>{ x|=0;y|=0; if (x>=0&&y>=0&&x<S.W&&y<S.H){ const i=y*S.W+x; S.b[i]=mixP(S.b[i],c,a); } };
function sombraNo(S,x,y,rx,ry,a=78){ for (let j=-ceil(ry);j<=ry;j++) for (let i=-ceil(rx);i<=rx;i++) if ((i/rx)**2+(j/ry)**2<=1){ const X=round(x)+i,Y=round(y)+j; if (X>=0&&Y>=0&&X<S.W&&Y<S.H){ const k=Y*S.W+X; S.b[k]=escP(S.b[k],a); } } }
function brilho(S,x,y,r,c,a){ for (let j=-r;j<=r;j++) for (let i=-r;i<=r;i++){ const d=1-hypot(i,j)/r; if (d>0){ const q=a*d*d*256; if (q>BAYER[(y+j&3)*4+(x+i&3)]*1.6) clareia(S,x+i,y+j,c,min(230,q|0)); } } }
function clarao(S,x,y,f){ const c=pac(255,255,250), r=f>1?5:3; brilho(S,x|0,y|0,r*3,c,.5); for (let i=-r;i<=r;i++){ ponto(S,x+i,y,c); ponto(S,x,y+i,c); } caixa(S.b,S.W,S.H,x-1,y-1,3,3,c); }
// degradê em poucos tons, com a passagem pontilhada
function degrade(b,W,H,y0,y1,tons){ const n=tons.length-1, P=tons.map(pk); for (let y=max(0,y0);y<min(H,y1);y++){ const f=(y-y0)/(y1-y0)*n, k=min(n-1,floor(f)), r=(f-k)*16; for (let x=0;x<W;x++) b[y*W+x]=r>BAYER[(y&3)*4+(x&3)]+.5?P[k+1]:P[k]; } }
// imagem comum virando pontos: a taça, o escudo
function pontos(img,w,h,{sx=0,sy=0,sw=img.width,sh=img.height,borda=true}={}){ const c=document.createElement('canvas'), m=borda?1:0; c.width=w+m*2; c.height=h+m*2; const g=c.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.drawImage(img,sx,sy,sw,sh,m,m,w,h); const d=g.getImageData(0,0,c.width,c.height).data, px=new Uint32Array(c.width*c.height); for (let i=0;i<px.length;i++) if (d[i*4+3]>118) px[i]=pac(d[i*4],d[i*4+1],d[i*4+2]);
  if (borda){ const o=px.slice(), W=c.width; for (let y=0;y<c.height;y++) for (let x=0;x<W;x++){ const i=y*W+x; if (o[i]) continue; for (const j of [x?i-1:-1,x<W-1?i+1:-1,y?i-W:-1,y<c.height-1?i+W:-1]) if (j>=0&&o[j]){ px[i]=CORPO.escuro(o[j],.34); break; } } } return {w:c.width,h:c.height,ox:c.width>>1,oy:c.height-1,px}; }

// ---------- gente ----------
const semente=ROSTO.semente;
// o tecido do uniforme chega depois da imagem: até lá vale a cor chapada, e a cena se repinta quando ele vem
function tecido(S,k){ const id=JSON.stringify([k.a,k.b,k.c,k.m,k.des,k.cal,k.mei,k.d]); let t=S.tx.get(id); if (!t){ t={id}; S.tx.set(id,t); t.t=UNI.textura(k,(r,ok)=>{ if (ok){ t.t=r; t.ok=1; S.sp.clear(); S.suja=1; } }); } return t; }
// o escudo do time para o peito dos bonecos em 3D: ok vira 1 quando a figura chega e -1 quando não existe
const folhasE=new Map(), brasoes=new WeakMap();
function bordado(c){ if (!c||!u?.escudo) return null; let e=brasoes.get(c); if (e) return e; e={ok:0,im:null,r:null,band:!!c.nac}; brasoes.set(c,e); let f=null; try { f=u.escudo(c); } catch(x){} if (!f||!f.src&&!f.svg){ e.ok=-1; return e; }
  const src=f.src||desenhoSvg(f.svg,c.nac?210:160,c.nac?140:184); let im=folhasE.get(src); if (!im){ im=new Image(); if (f.src) folhasE.set(src,im); im.src=src; }
  const veio=()=>{ const W=im.naturalWidth, H=im.naturalHeight, l=f.n!=null?W/f.cols:0; e.im=im; e.r=l?[f.n%f.cols*l,floor(f.n/f.cols)*l,l,l]:[0,0,W,H]; e.ok=W?1:-1; }; if (im.complete&&im.naturalWidth) veio(); else { im.addEventListener('load',veio,{once:true}); im.addEventListener('error',()=>{ e.ok=-1; },{once:true}); } return e; }
const corDoNumero=(k)=>{ const m=rgb(k.a); return [rgb(k.b),[250,250,248],[18,20,24]].sort((x,y)=>abs(claro(y)-claro(m))-abs(claro(x)-claro(m)))[0]; };
function jogador(S,p,k,o={}){ let m=null; const v=u.look(p), q=semente('x'+p.n), tx=tecido(S,k), id='j'+p.i+tx.id+(o.cap?'c':'')+(o.num??''); return {id,k,tx,p,v:{pele:ROSTO.PELE[v.pe],cab:ROSTO.CAB[v.ca],cabB:ROSTO.CAB[v.cb??v.ca],est:v.es,barba:v.ba,fa:v.fa===1?[246,246,244]:v.fa===2?[26,26,30]:null,face:(f,c)=>f||c?ROSTO.mapa(v,f,c):m||(m=ROSTO.mapa(v)),cabecao:.158,esc:cl(1+(v.al-181)/181*1.15,.9,1.12),lg:1,chut:CORPO.CHUT[q(7)],get kit(){ return tx.t; },num:o.num,corN:corDoNumero(k),brasao:bordado(UNI.dono(k)),manga1:p.p?.[0]===0||q(5)===0?1:0,luva:o.luva&&p.p?.[0]===0?[240,240,236]:null,faixa:o.cap?[255,214,30]:null}}; }
// rosto do retrato (52 por 52) sem a camisa, para as cenas de perto. est: 1 de olhos fechados, 2 falando
function rosto(S,p,est=0){ const id='r'+p.i+'|'+est; let s=S.sp.get(id); if (s) return s; s={w:52,h:52,ox:26,oy:43,px:ROSTO.metade(ROSTO.desenha(u.look(p),undefined,{limpo:1,semCamisa:1,dorme:est===1,fala:est===2}))}; S.sp.set(id,s); return s; }
// jogador de perto: corpo do boneco com o rosto do retrato
function busto(S,g,pose,q,ang,K,x,y,est,n=8){ const id=g.id+'|b|'+(typeof pose==='string'?pose:pose.id)+'|'+(((q*n|0)%n+n)%n)+'|'+ang.toFixed(2)+'|'+K; let s=S.sp.get(id); const qi=(((q*n|0)%n+n)%n)/n; if (!s){ s=CORPO.desenhar(g.v,typeof pose==='string'?pose:pose.f(qi),ang,K,{q:qi,luz:S.luz,semCabeca:1}); S.sp.set(id,s); } carimbo(S,s,x,y); carimbo(S,rosto(S,g.p,est),x+s.cab[0],y+s.cab[1]+round(K*.17*.888)); return s; }
// imagens de fora (escudos): chegam depois e avisam a cena
const imagens=new Map();
function brasao(S,c,h){ const f=u.escudo(c), src=f.src||desenhoSvg(f.svg,200,c.nac?136:228), id=src.slice(0,40)+src.length+'|'+(f.n??'')+'|'+h; if (S.br.has(id)) return S.br.get(id); let m=imagens.get(src); if (!m){ m={im:new Image(),fila:[]}; imagens.set(src,m); m.im.onload=()=>{ m.ok=1; m.fila.splice(0).forEach(z=>z()); }; m.im.src=src; } if (!m.ok){ m.fila.push(()=>{ S.suja=1; S.C.cenario?.(S); }); return null; }
  const W=m.im.naturalWidth||200, H=m.im.naturalHeight||228, l=f.n!=null?W/f.cols:0, w=f.n!=null?h:round(h*W/H), s=pontos(m.im,w,h,f.n!=null?{sx:f.n%f.cols*l,sy:floor(f.n/f.cols)*l,sw:l,sh:l,borda:false}:{borda:false}); s.oy=s.h>>1; S.br.set(id,s); return s; }
const tecnico=(vis,k)=>({id:'t'+JSON.stringify(vis),v:TECNICO.visual(TECNICO.doClube(vis,k))});
// um jogador sem uniforme, com o rosto dele e roupa de passeio. tr: a roupa, ou nada para sortear. cor: as duas cores, quando a roupa é do clube
function casual(p,tr,cor){ const v=u.look(p), q=semente('r'+p.n), t=tr||['moletom','camiseta','polo','jaqueta','blazer','moletom'][q(6)], c=['e9e6df','23262d','5d6a58','2f4a68','7a2f34','c9b28c','8b8f98','3c3f4a'], a=cor?.[0]||c[q(8)], b=cor?.[1]||['f4f4f0','1c1f26','d8d3c6'][q(3)];
  return {id:'c'+p.i+t+a+b,p,v:Object.assign(TECNICO.visual({tr:t,c1:a,c2:b,c3:cor?.[1]||'b3202c',c4:cor?'20242c':['26304a','23262d','4a4236'][q(3)]}),{pele:ROSTO.PELE[v.pe],cab:ROSTO.CAB[v.ca],cabB:ROSTO.CAB[v.cb??v.ca],est:v.es,barba:v.ba,face:(f,c)=>ROSTO.mapa(v,f,c),cabecao:.158,esc:cl(1+(v.al-181)/181*1.15,.9,1.12)})}; }
function figura(S,g,pose,q,ang,k,n=8){ const qi=((q*n|0)%n+n)%n, nome=typeof pose==='string'?pose:pose.id, id=g.id+'|'+nome+'|'+qi+'|'+ang.toFixed(2)+'|'+k; let s=S.sp.get(id); if (!s){ s=CORPO.desenhar(g.v,typeof pose==='string'?pose:pose.f(qi/n),ang,k,{q:qi/n,luz:S.luz,tom:S.tom,perto:k>=CENA.FINO}); S.sp.set(id,s); } return s; }
const {B}=CORPO;
// movimentos que só existem nas cenas
const POSES={
  // pulando com os braços para cima, cada um no seu tempo
  pula:{id:'pula',f:q=>{ const h=max(0,sin(q*2*PI)), a=sin(q*4*PI); return B({alt:.9-.05*max(0,-sin(q*2*PI)),p:[[.16+.3*h,.1,.3+.7*h],[.02+.24*h,.1,.2+.6*h]],b:[[2.72+.2*a,.3,.42,0],[2.72-.2*a,.34,.42,0]],c:[-.18,0]}); }},
  // taça na altura do peito e taça no alto
  leva:{id:'leva',f:()=>B({alt:.89,inc:.04,b:[[.72,.05,1.0,.5],[.72,.05,1.0,.5]],c:[.12,0]})},
  sobe:{id:'sobe',f:()=>B({alt:.84,inc:.12,p:[[.3,.12,.62],[.24,.12,.55]],b:[[1.35,.08,1.0,.42],[1.35,.08,1.0,.42]],c:[-.05,0]})},
  ergue:{id:'ergue',f:q=>B({alt:.93+.02*sin(q*2*PI),inc:-.04,p:[[.05,.17,.08],[-.02,.17,.06]],b:[[3.12,.16,.02,.22],[3.12,.16,.02,.22]],c:[-.3,0]})},
  // técnico no ar, de barriga para cima, e quem joga ele
  voa:{id:'voa',f:q=>B({alt:.2,r:[-1.42,0],inc:-.12,p:[[.3+.16*sin(q*2*PI),.2,.4],[.12-.16*sin(q*2*PI),.24,.34]],b:[[1.2,1.05,.3,0],[1.2,1.05,.3,0]],c:[.35,0]})},
  joga:{id:'joga',f:q=>{ const h=.5+.5*cos(q*2*PI); return B({alt:.9-.13*h,inc:.1*h,p:[[.32*h,.12,.62*h+.08],[.28*h,.12,.56*h+.06]],b:[[2.6-.75*h,.14,.2+.8*h,.1],[2.6-.75*h,.14,.2+.8*h,.1]],c:[-.4,0]}); }},
};

// ---------- o que várias cenas usam ----------
function particulas(S,dt){ const vivos=[]; for (const p of S.part){ p.t-=dt; if (p.t<=0) continue; p.vy+=p.g*dt; if (p.ar){ p.vx*=1-p.ar*dt; p.vy=min(p.vy,p.vmax||1e9); } p.x+=(p.vx+(p.ond||0)*sin(S.t*3+p.f))*dt; p.y+=p.vy*dt; if (p.chao&&p.y>=p.chao){ if (S.caido.length<S.maxCaido) S.caido.push([p.x|0,min(S.H-1,p.chao+(p.f*7%5|0)),p.c]); continue; } if (p.y>S.H+3||p.x<-4||p.x>S.W+4) continue; vivos.push(p);
    if (p.tipo==='fogo'){ const a=p.t/p.t0; ponto(S,p.x,p.y,a>.72?pac(255,250,236):p.c); if (a>.3) clareia(S,p.x-p.vx*.05,p.y-p.vy*.05,p.c,120*a|0); } else if (p.tipo==='fita'){ for (let k=0;k<5;k++) ponto(S,p.x-p.vx*k*.016+sin(S.t*9+k+p.f),p.y-p.vy*k*.016,k&1?p.c2:p.c); } else { const gira=sin(S.t*8+p.f), l=abs(gira)>.42; if (l){ ponto(S,p.x,p.y,p.c); ponto(S,p.x+1,p.y,p.c); if (S.U>1) { ponto(S,p.x,p.y+1,p.c); ponto(S,p.x+1,p.y+1,p.cs); } } else { ponto(S,p.x,p.y,p.cs); ponto(S,p.x,p.y+1,p.c); } } }
  S.part=vivos; }
function papel(S,x,y,vx,vy,cores,o={}){ const c=cores[Math.random()*cores.length|0]; S.part.push({x,y,vx,vy,g:o.g??16,ar:o.ar??.9,vmax:o.vmax??26+Math.random()*12,ond:6+Math.random()*7,f:Math.random()*6.28,t:o.t??12,c:pk(c),cs:pk(vz(c,.72)),chao:o.chao?o.chao():0}); }
function fogos(S,x,y,cor){ const n=S.W>260?30:22, v=S.W>260?36:28; for (let i=0;i<n;i++){ const a=i/n*2*PI+Math.random()*.2, f=v*(.55+Math.random()*.5), t=.8+Math.random()*.7; S.part.push({tipo:'fogo',x,y,vx:cos(a)*f,vy:sin(a)*f*.86,g:15,ar:1.3,t,t0:t,c:pk(f3(cor,[255,255,255],Math.random()*.3)),f:0}); } brilho(S,x|0,y|0,18,pk(cor),.5); }
// torcida de frente em quatro quadros; cada pedaço da arquibancada pula no seu tempo
function torcida(w,h,cores,o={}){ const r=sorte(o.sem||5), dy=o.dy||5, lx=o.lx||6.2, e=o.esc??.62, q=[], neu=[[212,212,206],[52,58,66],[96,104,116],[140,60,50],[60,88,130]], fd=pk(vz([46,50,58],e)); for (let y=h-1,l=0;y>-6;y-=dy,l++) for (let x=-3+(l&1)*3;x<w+4;x+=lx){ if (r()>(o.lot??.97)) continue; const f=e*(1-.022*l)*(.88+r()*.24), t=r(), c=t<(o.fiel??.84)?cores[r()*cores.length|0]:neu[r()*5|0]; q.push([x|0,y-(r()*2|0),[pk(vz(c,f)),pk(vz(c,f*.76))],pk(vz(CORPO.PELE[r()*6|0],f)),pk(vz(CORPO.CAB[r()*7|0],f)),r()<.08?[pk(vz(cores[0],f)),pk(vz(cores[1]||cores[0],f))]:null]); } q.sort((a,b)=>a[1]-b[1]);
  return [0,2,3,2].map((pose,n)=>{ const b=new Uint32Array(w*h).fill(fd); for (const [x,y,c,pe,ca,k] of q) torcedor(b,w,h,x,y,c,pe,ca,n===0?((x*7+y)%3?0:1):pose,k); return b; }); }
function pintaTorcida(S,T,x0,y0,w,h,anima){ const cel=T.cel; for (let c=0;c*cel<w;c++){ const f=T.fase[c%T.fase.length], z=anima?floor(S.t*(4.2+f)+f*4)&3:0, q=T.q[anima?z:floor(S.t*.7+f*3)%5===0?1:0], x=c*cel, l=min(cel,w-x); for (let y=0;y<h;y++) S.b.set(q.subarray(y*w+x,y*w+x+l),(y0+y)*S.W+x0+x); } }
function bandeira(S,x,y,w,h,k,o={}){ const a=rgb(k.a),b=rgb(k.b),c=rgb(k.c||k.b), t=S.t*(o.v||3.4)+(o.f||0), e=o.esc??1, md=o.mastro??h+8; for (let j=0;j<md;j++) ponto(S,x,y+j,pk(vz([206,196,170],e))); for (let i=0;i<w;i++){ const on=sin(t-i*.55*(12/w))*(i/w)*h*.2, l=.9+.18*cos(t-i*.55*(12/w)); for (let j=0;j<h;j++){ const v=j/h, z=o.faixas==='v'?i/w:v, q=o.des===2||o.des===1?(floor(z*5)&1?b:a):z<.34?a:z<.67?b:c; ponto(S,x+1+i,y+on+j,pk(vz(q,e*l))); } } }
const TINTA=(a)=>claro(a)>150?[18,20,24]:[250,250,244];
// letras de 5 pontos de altura, com o acento em cima. Cada linha é uma fileira de pontos
const ABC={A:'010 101 111 101 101',B:'110 101 110 101 110',C:'011 100 100 100 011',D:'110 101 101 101 110',E:'111 100 110 100 111',F:'111 100 110 100 100',G:'0111 1000 1011 1001 0111',H:'101 101 111 101 101',I:'1 1 1 1 1',J:'001 001 001 101 010',K:'1001 1010 1100 1010 1001',L:'100 100 100 100 111',M:'10001 11011 10101 10001 10001',N:'1001 1101 1011 1001 1001',O:'0110 1001 1001 1001 0110',P:'110 101 110 100 100',Q:'0110 1001 1001 1010 0101',R:'110 101 110 101 101',S:'011 100 010 001 110',T:'111 010 010 010 010',U:'101 101 101 101 111',V:'101 101 101 101 010',W:'10001 10001 10101 10101 01010',X:'101 101 010 101 101',Y:'101 101 010 010 010',Z:'111 001 010 100 111',0:'111 101 101 101 111',1:'01 11 01 01 01',2:'111 001 111 100 111',3:'111 001 011 001 111',4:'101 101 111 001 001',5:'111 100 111 001 111',6:'111 100 111 101 111',7:'111 001 010 010 010',8:'111 101 111 101 111',9:'111 101 111 001 111','-':'00 00 11 00 00','.':'0 0 0 0 1',"'":'1 1 0 0 0','!':'1 1 1 0 1','/':'001 001 010 100 100','&':'010 101 010 101 011',' ':'00 00 00 00 00'};
const ACENTO={'\u0301':[0,0,1],'\u0300':[1,0,0],'\u0302':[0,1,0],'\u0303':[1,1,1],'\u0308':[1,0,1],'\u030c':[0,1,0]}, prontas=new Map();
function letra(t,z=1){ const id=z+t; let m=prontas.get(id); if (m) return m; const o=[]; let w=0; for (const ch of t.toUpperCase().normalize('NFD').replace(/Ø/g,'O').replace(/Ł/g,'L').replace(/Đ/g,'D').replace(/[ıİ]/g,'I')){ if (ACENTO[ch]||ch==='\u0327'||ch==='\u0328'){ if (o.length) o[o.length-1].ac=ch; continue; } const g=ABC[ch]; if (!g) continue; const l=g.split(' '); o.push({x:w,l}); w+=l[0].length+1; } w=max(1,w-1); const W=w*z, H=8*z, a=new Uint8Array(W*H), p=(x,y)=>{ for (let j=0;j<z;j++) for (let i=0;i<z;i++) a[(y*z+j)*W+x*z+i]=1; };
  for (const {x,l,ac} of o){ l.forEach((r,y)=>[...r].forEach((v,i)=>v==='1'&&p(x+i,y+2))); const n=l[0].length, d=max(0,(n-3)>>1); if (ac==='\u0327'||ac==='\u0328') p(x+min(n-1,1),7); else if (ac) ACENTO[ac].forEach((v,i)=>v&&x+d+i<w&&p(x+min(n-1,d+i),0)); }
  m={w:W,h:H,a}; if (prontas.size>200) prontas.clear(); prontas.set(id,m); return m; }
// nome curto o bastante para a largura; diminui a letra e depois corta
function cabe(t,w,...zs){ for (const z of zs){ const m=letra(t,z); if (m.w<=w) return m; } const l=t.split(' '), z=zs[zs.length-1]; while (l.length>1){ l.pop(); const m=letra(l.join(' ').replace(/ (de|da|do|dos|das|e|of|the)$/i,''),z); if (m.w<=w) return m; } let n=l[0]; while (n.length>3&&letra(n,z).w>w) n=n.slice(0,-1); return letra(n,z); }

const desenhoSvg=(s,w,h)=>'data:image/svg+xml,'+encodeURIComponent(s.replace('<svg',`<svg xmlns="http://www.w3.org/2000/svg"`).replace(/ width="[^"]*"/,` width="${w}"`).replace(/ height="[^"]*"/,` height="${h}"`));
// ---------- festa do título ----------
// d: {c (clube), nome (torneio), ano, taca (svg), xi, fora, cap, tec (aparência), acesso}
const FESTA={ som:'festa', tres:1, parado:3.4, toque(S){ const f=S.t%7.6; if (S.d.acesso){ S.fg=0; return; } if (f>1.6||S.t>7.6){ S.t+=f<1.3?1.3-f:7.6-f+1.3; S.ult=-1; } },
  tamanho:(w,vh)=>{ const pz=w<620?2:cl(round(w/430),2,6), W=ceil(w/pz); return {pz,W,H:round(w<620?min(vh*.56,430)/pz:cl(min(vh*.68,w*.46)/pz,140,214))}; },
  prep(S){ const {W,H,d}=S, r=sorte(77), k=S.kit=UNI.kit(d.c,u.anoK(),0), kg=UNI.goleiro(d.c,u.anoK(),k.a), A=rgb(k.a), Bc=rgb(k.b), larga=S.larga=W>=300; S.cores=[A,Bc,[250,206,60],[250,250,246]]; if (claro(A)<44) S.cores[0]=vz([70,70,78],1);
    const K=S.K=round(min(H*.265,W*.245)), ys=S.ys=round(H*(larga?.815:.81)), y0=S.y0=round(H*(larga?.27:.34)), y1=S.y1=ys-round(K*.2); S.luz=[-.2,-.7,.68]; S.maxCaido=W*1.2|0; S.caido=[];
    // céu, torres de luz e estrutura
    const b=S.fundo=new Uint32Array(W*H); degrade(b,W,H,0,y0+4,[[7,10,28],[12,17,42],[22,28,62],[40,44,88]]); for (let i=0;i<W*.14;i++) b[(r()*y0*.8|0)*W+(r()*W|0)]=pac(170+r()*80,180+r()*70,230); S.b=b;
    const torre=x=>{ caixa(b,W,H,x,y0-30,2,34,pac(64,70,92)); for (let j=0;j<3;j++) for (let i=0;i<5;i++) caixa(b,W,H,x-8+i*4,y0-38+j*4,3,3,pac(255,252,230)); brilho(S,x,y0-33,26,pac(214,224,255),.6); }; torre(larga?W*.09|0:12); torre(larga?W*.91|0:W-14); if (W>420){ torre(W*.3|0); torre(W*.7|0); }
    // arquibancada em dois anéis, com a faixa no meio
    const vivo=c=>claro(c)<46?f3(c,[92,94,104],.55):c, base=[A,A,Bc,claro(A)>210?Bc:A].map(vivo), ha=round((y1-y0)*.44), hb=y1-y0-ha-9; S.an=[[y0,ha,torcida(W,ha,base,{sem:11,esc:.6,dy:4.8})],[y0+ha+9,hb,torcida(W,hb,base,{sem:23,esc:.8,dy:5.4})]].map(([y,h,q])=>({y,h,q,cel:36,fase:Array.from({length:ceil(W/36)},()=>r())}));
    const fd=claro(A)>200?Bc:A, tf=claro(fd)>200?[24,26,30]:TINTA(fd); caixa(b,W,H,0,y0+ha,W,9,pk(vz(fd,.62))); caixa(b,W,H,0,y0+ha,W,1,pac(150,156,170)); { const m=letra(d.acesso?'SUBIMOS':d.grito||'É CAMPEÃO'); for (let x=12+(W%90)/2|0;x<W-m.w;x+=m.w+46) escreve(b,W,m,x,y0+ha,pk(vz(tf,.9))); }
    // gramado e palco
    const g1=pac(30,104,60), g2=pac(25,92,53); for (let y=y1;y<H;y++) for (let x=0;x<W;x++) b[y*W+x]=floor((x-W/2)/22+(y-y1)*(x<W/2?-.03:.03))&1?g1:g2; caixa(b,W,H,0,y1,W,2,pac(206,210,214)); for (let y=y1+2;y<y1+5;y++) for (let x=0;x<W;x++) b[y*W+x]=escP(b[y*W+x],90);
    const pw=S.pw=larga?round(K*4.75):W+8, px=S.px=W-pw>>1, ph=H-ys-(larga?5:3); const P=[vz(fd,.96),vz(fd,.72),vz(fd,.5)]; caixa(b,W,H,px+5,ys-14,pw-10,8,pk(vz(P[1],1))); caixa(b,W,H,px+5,ys-15,pw-10,1,pac(250,214,90)); caixa(b,W,H,px,ys-7,pw,8,pk(vz(P[0],1.08))); caixa(b,W,H,px,ys+1,pw,ph,pk(P[1])); caixa(b,W,H,px,ys+1,pw,1,pac(250,214,90)); caixa(b,W,H,px,ys+ph,pw,1,pk(P[2])); sombraFaixa(b,W,H,px,ys+ph+1,pw,3);
    { const t=d.nome+(d.ano?' '+d.ano:''), l=min(pw,W)-10, poe=(m,y)=>escreve(b,W,m,W-m.w>>1,y,pk(tf)), u1=[3,2].filter(z=>z<3||ph>=24).map(z=>letra(t,z)).find(m=>m.w<=l), n2=letra(d.nome,2); if (u1) poe(u1,ys+1+(ph-u1.h>>1)); else if (d.ano&&n2.w<=l&&ph>=32){ poe(n2,ys+(ph-31>>1)+2); poe(letra(String(d.ano),2),ys+(ph-31>>1)+17); } else { const m=cabe(t,l,1); poe(m,ys+1+(ph-m.h>>1)); } }
    // o time: capitão no meio da frente, metade atrás num degrau
    const xi=d.xi.filter(p=>p), cap=xi.find(p=>p.i===d.cap)||xi.find(p=>p.p[0]!==0)||xi[0], resto=xi.filter(p=>p!==cap), gol=resto.filter(p=>p.p[0]===0), lin=resto.filter(p=>p.p[0]!==0).sort((a,c)=>u.look(a).al-u.look(c).al), nf=larga||!d.tec?4:3, frente=lin.slice(0,nf), tras=[...lin.slice(nf),...gol].slice(0,larga?7:6), roupa=p=>jogador(S,p,p.p[0]===0?kg:k,{cap:p===cap,luva:1}), dx=K*(larga?.6:.545);
    const f=[]; frente.forEach((p,i)=>f.push([(i&1?1:-1)*(1+(i>>1)),roupa(p)])); f.push([0,roupa(cap)]); if (!larga&&d.tec) f.push([2,tecnico(d.tec,k)]);
    S.gente=[]; tras.forEach((p,i)=>S.gente.push({g:roupa(p),x:W/2+(i-(tras.length-1)/2)*dx*.98,y:ys-9,atras:1,f:r(),v:.92+r()*.3,a:FRENTE+(r()-.5)*.5})); for (const [n,g] of f.sort((a,c)=>a[0]-c[0])) S.gente.push({g,x:W/2+n*dx*1.06-(!larga&&d.tec?dx*.5:0),y:ys+(n?0:1),n,f:r(),v:.92+r()*.3,a:FRENTE-(n*.13)}); S.dono=S.gente.filter(q=>!q.atras).sort((a,c)=>abs(a.n)-abs(c.n));
    // técnico para o alto, à esquerda, e a bandeira grande à direita
    if (larga&&d.tec){ const x=(px+4)/2, fr=d.fora.slice(0,4); S.alto={x,y:ys+6,g:tecnico(d.tec,k),q:fr.map((p,i)=>({g:roupa(p),x:x+[-15,14,-22,21][i]*K/44,y:ys+[-7,-6,7,8][i]*K/44,a:[.5,PI-.5,-.45,PI+.45][i],i}))}; const l=d.fora.slice(4,7); S.lado=l.map((p,i)=>({g:roupa(p),x:W-x+[-20,10,30][i]*K/44,y:ys+[7,-3,8][i],f:r(),v:.9+r()*.3,a:FRENTE+.25})); }
    S.can=larga?[px-6,px+pw+5]:[5,W-6]; S.prox=.4; S.fg=1.9; S.fl=0; S.bands=Array.from({length:larga?11:6},(_,i)=>{ const an=S.an[i&1]; return {x:r()*W|0,y:an.y+an.h*(.35+r()*.5)-9|0,f:r()*6,g:r()<.35?1:0}; }); },
  taca(S){ const h=round(S.K*.72); if (S.d.taca&&!S.tc&&!S.pedida){ S.pedida=1; const i=new Image(); i.onload=()=>{ S.tc=pontos(i,round(h*.75),h); S.suja=1; }; i.src=desenhoSvg(S.d.taca,h*3,h*4); } return S.tc; },
  quadro(S,dt){ const {b,W,H,K,t,d}=S, CI=7.6, ci=floor(t/CI), f=t-ci*CI, dono=S.dono[S.dono.length?ci%min(5,S.dono.length):0], prox=S.dono[(ci+1)%min(5,S.dono.length)], no=!d.acesso&&f>1.5&&f<6.5, tc=this.taca(S); b.set(S.fundo);
    const anima=t>1.5||d.acesso; for (const a of S.an) pintaTorcida(S,a,0,a.y,W,a.h,anima); for (const q of S.bands) bandeira(S,q.x,q.y,q.g?19:13,q.g?12:8,S.kit,{f:q.f,esc:.78,des:S.kit.des});
    { const y=S.an[0].y+S.an[0].h; for (let j=0;j<9;j++) b.copyWithin((y+j)*W,(y+j)*W,(y+j)*W); const F=S.fundo; for (let j=0;j<9;j++) b.set(F.subarray((y+j)*W,(y+j+1)*W),(y+j)*W); }
    // luzes que varrem o céu e os flashes da arquibancada
    if (anima) for (const s of [0,1]) for (const n of [0,1]){ const x0=s?W-4:4, a=(s?-1:1)*(.55+.32*sin(t*.55+n*2.1+s))-(s?0:0); for (let y=0;y<S.y0+6;y++){ const x=x0+(S.y0+6-y)*Math.tan(a), l=1.5+(S.y0-y)*.055; for (let i=-l|0;i<=l;i++) if ((x+i+y|0)&1) clareia(S,x+i,y,pac(190,206,255),30); } }
    if (Math.random()<dt*(no?9:3)){ const a=S.an[Math.random()*2|0]; S.flash.push({x:Math.random()*W,y:a.y+Math.random()*a.h,t:.09}); } S.flash=S.flash.filter(q=>{ clarao(S,q.x,q.y,1); return (q.t-=dt)>0; });
    // papel picado já no chão
    for (const [x,y,c] of S.caido) ponto(S,x,y,c);
    const pes=(g,pose,q,a,x,y,n)=>{ sombraNo(S,x,y,K*.2,max(1.5,K*.05)); const s=figura(S,g,pose,q,a,K,n); carimbo(S,s,x,y-(pose===POSES.pula?round(max(0,sin((floor(((q%1)+1)%1*8)/8)*2*PI))*K*.13):0)); return s; };
    const junto=[]; if (S.alto){ const z=S.alto, c=1.75, q=((t+.2)%c)/c, h=q<.12||q>.88?0:sin((q-.12)/.76*PI); junto.push(...z.q.map(o=>[o.y,()=>pes(o.g,POSES.joga,q<.5?q+.02:q,o.a,o.x,o.y)]),[z.y+.5,()=>{ const s=figura(S,z.g,POSES.voa,t*.9,.12,K); sombraNo(S,z.x,z.y-2,K*.34*(1-h*.35),K*.07,60); carimbo(S,s,z.x-K*.1,z.y-K*(1.12+h*1.02)); }]); }
    if (S.lado) for (const o of S.lado) junto.push([o.y,()=>pes(o.g,POSES.pula,t*1.5*o.v+o.f,o.a,o.x,o.y)]); junto.sort((a,c)=>a[0]-c[0]).forEach(x=>x[1]()); if (S.lado?.[0]){ const o=S.lado[0]; bandeira(S,round(o.x+K*.1),round(o.y-K*2.5),round(K*.95),round(K*.6),S.kit,{v:4,des:S.kit.des,mastro:round(K*1.2)}); }
    // a fila de trás, a da frente e a taça
    let mao=null, mao2=null; for (const o of S.gente){ const ehDono=!d.acesso&&o===dono; let pose,q=t*1.45*o.v+o.f; if (ehDono){ pose=f<1.3?POSES.leva:f<1.5?POSES.sobe:f<6.5?POSES.ergue:f<6.75?POSES.sobe:POSES.leva; } else pose=no||d.acesso?POSES.pula:'palmas'; const s=pes(o.g,pose,q,o.a,round(o.x),o.y); if (ehDono) mao=[round(o.x)+(s.mao[0][0]+s.mao[1][0])/2,o.y+min(s.mao[0][1],s.mao[1][1])+(no?1:3)]; else if (o===prox) mao2=[round(o.x),o.y-K*.98]; }
    if (tc&&mao){ let [x,y]=mao; if (f>7.05&&mao2&&S.dono.length>1){ const q=suave((f-7.05)/.55); x+=(mao2[0]-x)*q; y+=(mao2[1]-y)*q-sin(q*PI)*3; } carimbo(S,tc,x,y+(no?0:tc.h*.42)); if (no&&floor(t*2.2)%3===0){ const q=(t*2.2)%1, X=x-tc.w*.2+q*tc.w*.3, Y=y-tc.h*.8+q*3; for (let i=-2;i<=2;i++){ ponto(S,X+i,Y,pac(255,255,255)); ponto(S,X,Y+i,pac(255,255,255)); } } }
    // canhões de papel, chuva de papel e fogos
    for (const x of S.can){ caixa(b,W,H,x-2,S.ys-4,5,9,pac(44,48,56)); caixa(b,W,H,x-2,S.ys-4,5,2,pac(180,186,194)); }
    if (!d.acesso&&f>=1.5&&S.ult!==ci){ const forte=!ci||S.ult===-1; S.ult=ci; S.fl=forte?.16:0; const n=(S.larga?74:46)*(forte?1:.5); for (const [i,x] of S.can.entries()) for (let q=0;q<n;q++){ const a=-PI/2+(i?-1:1)*(.12+Math.random()*.55), v=H*(.75+Math.random()*.75); papel(S,x,S.ys-5,cos(a)*v,sin(a)*v,S.cores,{g:46,ar:1.5,t:14,chao:()=>S.ys-5+Math.random()*(H-S.ys+3)}); if (q<5) S.part.push({tipo:'fita',x,y:S.ys-5,vx:cos(a)*v*.9,vy:sin(a)*v*1.05,g:60,ar:1.2,vmax:46,t:5,f:q,c:pk(S.cores[q%4]),c2:pk(vz(S.cores[q%4],.7)),chao:S.ys+2}); } }
    if (t>1.5||d.acesso){ S.prox-=dt; while (S.prox<0){ S.prox+=S.larga?.022:.045; if (S.part.length<(S.larga?330:170)) papel(S,Math.random()*W,-2,(Math.random()-.5)*8,14+Math.random()*10,S.cores,{chao:()=>S.ys-14+Math.random()*(H-S.ys+13)}); } S.fg-=dt; if (S.fg<0){ S.fg=t<14?.7+Math.random()*.6:2.4+Math.random()*2; fogos(S,W*(.08+Math.random()*.84),S.y0*(.2+Math.random()*.5),[[255,196,70],[255,110,96],[126,196,255],[150,255,170],S.cores[0]][Math.random()*5|0]); } }
    particulas(S,dt); if (S.fl>0){ S.fl-=dt; const a=min(200,S.fl*1500)|0; for (let i=0;i<b.length;i++) b[i]=mixP(b[i],pac(255,255,255),a); } }
};
function sombraFaixa(b,W,H,x,y,w,h){ for (let j=0;j<h;j++) for (let i=max(0,x);i<min(W,x+w);i++) if (y+j<H) b[(y+j)*W+i]=escP(b[(y+j)*W+i],110-j*30); }

// ---------- apresentação do reforço ----------
// camisa vista de costas, com nome e número, para ele segurar
function costas(S,k,nome,num){ const id='cs'+JSON.stringify([k.a,k.b,k.cel,k.mod,k.des])+nome+num+(tecido(S,k).ok?1:0); let s=S.sp.get(id); if (s) return s; const cv=document.createElement('canvas'), h=UNI.tela(k,{w:80}); cv.width=160; cv.height=114; cv.dataset.u=(/data-u="([^"]*)"/.exec(h)||[])[1]||''; UNI.pintar(cv); s=pontos(cv,76,54); const co=corDoNumero(k), bo=claro(co)>128?[16,18,24]:[244,244,240];
  const poe=(m,x,y)=>{ for (const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]]) escreve(s.px,s.w,m,x+i,y+j,pk(bo)); escreve(s.px,s.w,m,x,y,pk(co)); }; const a=cabe(nome,37,1), b=texto(String(num),21); poe(a,(s.w-a.w>>1)+1,6); poe(b,(s.w-b.w>>1)+1,16); s.oy=4; S.sp.set(id,s); return s; }
// fotógrafos e jornalistas de costas, na frente da cena
function plateia(S,n,y,o={}){ const r=sorte(o.sem||9), l=[]; for (let i=0;i<n;i++) l.push({x:(i+.5)/n*S.W+(r()-.5)*8,y:y+r()*5-(i&1?4:0),r:5.4+r()*1.4,cam:r()<(o.cam??.8),f:r()*6,t:r()*3}); return l.sort((a,b)=>a.y-b.y); }
function pintaPlateia(S,l,dt,forca){ const {b,W,H}=S, c0=pac(16,18,28), c1=pac(30,34,50), c2=pac(72,80,108); for (const q of l){ const x=round(q.x+sin(S.t*.7+q.f)*.8), y=round(q.y+sin(S.t*1.3+q.f)*.7), R=q.r; for (let j=0;j<H-y+R;j++){ const w=min(13,4+sqrt(max(0,j-R*.8))*4.4)|0; if (j>R*.8) for (let i=-w;i<=w;i++) ponto(S,x+i,y+j,i===-w||j<R*.8+1.4?c2:i>w-3?c0:c1); } for (let j=-ceil(R);j<=R;j++) for (let i=-ceil(R);i<=R;i++){ const d=hypot(i,j*.92); if (d<=R) ponto(S,x+i,y+j,d>R-1.1&&j<1&&i<2?c2:c0); }
    if (q.cam){ caixa(b,W,H,x+3,y-R-5,9,6,c0); caixa(b,W,H,x+3,y-R-5,9,1,c2); caixa(b,W,H,x+6,y-R-7,4,2,c1); caixa(b,W,H,x+2,y-R,3,7,c1); caixa(b,W,H,x+11,y-R,3,7,c1); q.t-=dt; if (q.t<0){ q.t=(forca?.25:1.6)+Math.random()*(forca?.7:4.2); S.flash.push({x:x+8,y:y-R-7,t:.1}); } } } }
const pintaFlash=(S,dt)=>{ S.flash=S.flash.filter(q=>{ brilho(S,q.x|0,q.y|0,S.W>240?34:26,pac(235,240,255),.55); clarao(S,q.x,q.y,2); return (q.t-=dt)>0; }); };
// parede de entrevista: escudo e nome do clube repetidos
function painel(S,y0,y1,k,c,o={}){ const {b,W,H}=S, a=rgb(k.a), z=rgb(k.b), base=claro(a)>214?f3(a,z,.12):a, esc=claro(base)<128, tr=[f3(base,esc?[255,255,255]:[0,0,0],.05),base,f3(base,[0,0,0],.14)]; degrade(b,W,H,y0,y1,tr); const e=brasao(S,c,14), m=cabe(o.nome||c.n,46,1), cor=pk(f3(base,TINTA(base),.72)), dx=62, dy=21; for (let l=0,y=y0+9;y<y1+10;y+=dy,l++) for (let x=(l&1?-dx/2:0)+(W/2%dx)-dx,n=0;x<W+dx;x+=dx,n++){ if ((n+l)&1){ if (e) carimbo(S,e,x,y); } else escreve2(S,m,x-m.w/2,y-m.h/2,cor,y1); } for (let x=0;x<W;x+=1) for (let y=y1-16;y<y1;y++) if (y>=y0) b[y*W+x]=escP(b[y*W+x],240-(y-y1+16)*5); }
function escreve2(S,m,x,y,c,lim=S.H){ x=round(x);y=round(y); for (let j=0;j<m.h;j++) for (let i=0;i<m.w;i++) if (m.a[j*m.w+i]&&y+j<lim) ponto(S,x+i,y+j,c); }
POSES.mostra={id:'mostra',f:q=>B({alt:.9+.004*sin(q*2*PI),inc:-.02,b:[[.82,.2,1.3,-.06],[.82,.2,1.3,-.06]],c:[.06,0]})};
POSES.baixa={id:'baixa',f:()=>B({alt:.9,b:[[.42,.12,.7,.05],[.42,.12,.7,.05]],c:[.12,0]})};
// d: {c, p (jogador), nome, num, tec}
const APRES={ som:'apres', parado:2.4, tres:'apres', espera:.2, toque(S){ if (S.t-S.t0>1.6) S.t0=S.t-.2; }, mudou(S){ S.t0=S.t-.2; },
  tamanho:w=>{ const pz=w<440?2:w<760?3:cl(round(w/300),3,5), W=ceil(w/pz); return {pz,W,H:cl(round(W*.68),124,138)}; },
  prep(S){ const {W,H,d}=S, k=S.kit=d.p.p[0]===0?UNI.goleiro(d.c,u.anoK(),UNI.kit(d.c,u.anoK(),0).a):UNI.kit(d.c,u.anoK(),0); S.luz=[-.3,-.62,.72]; S.t0=0; S.j=jogador(S,d.p,k,{luva:0}); S.tc=d.tec?tecnico(d.tec,k):null; S.pl=plateia(S,ceil(W/26),H-9,{sem:21}); this.cenario(S); },
  cenario(S){ const {W,H,d}=S; S.b=S.fundo=new Uint32Array(W*H); painel(S,0,H,S.kit,d.c); brilho(S,W*.42|0,H*.3|0,60,pac(255,255,255),.16); },
  quadro(S,dt){ const {b,W,H,t,d}=S, K=90, x=round(W*(d.tec?.4:.5)), y=round(18+K*1.62*S.j.v.esc), f=t-S.t0, alto=f>.55; b.set(S.fundo); if (S.tc){ const kx=round(W*.8), s=figura(S,S.tc,alto&&f<4.2?'palmas':'maos',t*1.6,FRENTE+.22,84); carimbo(S,s,kx,round(16+84*1.63)); }
    const pisca=(t+.6)%3.4<.13?1:0, sb=suave((f-.25)/.5), s=busto(S,S.j,sb>.5?POSES.mostra:POSES.baixa,t*.3,FRENTE,K,x,y,pisca,4), cs=costas(S,S.kit,d.nome,d.num), mx=round((s.mao[0][0]+s.mao[1][0])/2), my=round((s.mao[0][1]+s.mao[1][1])/2), Y=y+my+round((1-abs(sb*2-1))*3)-2; carimbo(S,cs,x+mx,Y); for (const l of [0,1]) mao(S,x+mx+(l?1:-1)*22,Y+4,S.j.v.pele);
    pintaPlateia(S,S.pl,dt,alto&&f<2.6); pintaFlash(S,dt); if (alto&&f<.75) for (let i=0,a=(.75-f)*600|0;i<b.length;i++) b[i]=mixP(b[i],pac(255,255,255),a); }
};
function mao(S,x,y,c){ const e=pk(vz(c,.42)), p=pk(c), l=pk(vz(c,.84)); for (let j=-3;j<=3;j++) for (let i=-3;i<=3;i++){ const d=hypot(i,j); if (d<3.4) ponto(S,x+i,y+j,d>2.5?e:j>0&&i%2===0?l:p); } }

// ---------- chegada do treinador ao clube ----------
POSES.anda={id:'anda',f:q=>{ const h=2*PI*q, pe=f=>[.08+.4*cos(f),.05,.1+.62*Math.pow(max(0,-sin(f)),.8)], br=f=>[-.38*cos(f)+.05,.12,.4,.1]; return B({alt:.885+.02*abs(sin(h)),inc:.04,p:[pe(h),pe(h+PI)],b:[br(h),br(h+PI)]}); }};
POSES.cachecol={id:'cachecol',f:q=>B({alt:.92+.012*sin(q*2*PI),inc:-.03,p:[[.05,.13,.06],[-.02,.13,.05]],b:[[3.1,.3,.02,0],[3.1,.3,.02,0]],c:[-.1,0]})};
POSES.acena={id:'acena',f:q=>B({alt:.9,p:[[.05,.12,.06],[-.02,.12,.05]],b:[[2.5,.34+.2*sin(q*2*PI),.3,0],[.12,.14,.35,.12]],c:[-.05,0]})};
POSES.vibra={id:'vibra',f:q=>{ const h=max(0,sin(q*2*PI)); return B({alt:.9,p:[[.1+.2*h,.1,.2+.5*h],[.02+.16*h,.1,.14+.4*h]],b:[[2.45+.3*h,.5,.5-.35*h,-.1],[.3,.2,1.1,.3]],c:[-.12,0]}); }};
// gente comum com a camisa do clube: seis pessoas sorteadas pelo nome do clube, que se repetem na fila
function fas(S,k,n,sem){ return Array.from({length:n},(_,i)=>{ const v=ROSTO.sorteio(sem+i), q=semente(sem+i+'z'), tx=tecido(S,k), id='f'+sem+i+tx.id; return {id,v:{pele:ROSTO.PELE[v.pe],cab:ROSTO.CAB[v.ca],cabB:ROSTO.CAB[v.cb??v.ca],est:v.es,barba:v.ba,cabecao:.158,esc:.92+q(14)/100,lg:.96+q(18)/100,chut:[[40,42,48],[236,236,232],[90,62,40]][q(3)],get kit(){ return {...tx.t,cal:Array(16).fill([[38,46,70],[52,54,60],[30,32,38]][i%3]),mei:Array(5).fill([[38,46,70],[52,54,60],[30,32,38]][i%3])}; }}}; }); }
// faixa de pano esticada entre as duas mãos
function esticada(S,a,b,k){ const c=[rgb(k.a),rgb(k.b)], x0=round(min(a[0],b[0])), x1=round(max(a[0],b[0])), y=round((a[1]+b[1])/2)-4, h=6; if (Math.abs(claro(c[0])-claro(c[1]))<30) c[1]=claro(c[0])>128?[24,26,32]:[246,246,240]; for (let x=x0-3;x<=x1+3;x++){ const on=round(sin((x-x0)*.22+S.t*5)*.8), q=c[floor((x-x0+100)/5)&1], f=x<x0-1||x>x1+1; for (let j=-1;j<=h;j++) ponto(S,x,y+j+on,j<0||j===h?pk(vz(q,.4)):f?(j&1?pk(q):pk(vz(q,.5))):pk(vz(q,j>h-3?.82:1))); } }
function nuvem(b,W,H,x,y,l){ const c=[pac(255,255,255),pac(226,238,248)]; for (const [dx,dy,r] of [[0,0,.3],[.26,-.1,.36],[.56,-.04,.32],[.8,.02,.2]]) for (let j=-ceil(l*r*.5);j<=l*.08;j++) for (let i=-ceil(l*r*.5);i<=l*r*.5;i++) if (hypot(i,j)<=l*r*.5){ const X=round(x+dx*l+i),Y=round(y+dy*l+j); if (X>=0&&X<W&&Y>=0&&Y<H) b[Y*W+X]=c[j>-l*r*.1?1:0]; } }
// d: {c, tec, nome (do técnico)}
const CHEGADA={ som:'chegada', parado:4.2, tres:'chegada', espera:.9, toque(S){ if (S.t>3) S.t=2.55; },
  tamanho:w=>{ const pz=w<620?2:w<1000?3:cl(round(w/400),3,5), W=ceil(w/pz); return {pz,W,H:cl(round(W*.28),112,122)}; },
  prep(S){ const {W,H,d}=S, k=S.kit=UNI.kit(d.c,u.anoK(),0), r=sorte(31), A=rgb(k.a), Bc=rgb(k.b); S.luz=[-.45,-.6,.66]; S.cores=[A,Bc,[250,206,60],[250,250,246]]; S.K=W<240?41:42; S.ch=H-13; S.tc=tecnico(d.tec,k); const f=S.fs=fas(S,k,6,'torcida'+d.c.n), dx=17, meio=W/2, vao=W<240?25:38; S.filas=[];
    for (const l of [-1,1]) for (let n=0;n<ceil((W/2-vao)/dx)+1;n++) S.filas.push({g:f[(n*2+(l>0?3:0)+(n>>2))%6],x:meio+l*(vao+n*dx+(r()-.5)*4),y:S.ch-15+(n&1?-3:0)+r()*2,p:[POSES.pula,POSES.vibra,'palmas'][r()*3|0],v:.85+r()*.4,f:r(),a:FRENTE+l*(.55-n*.03)}); S.filas.sort((a,b)=>a.y-b.y); S.pl=plateia(S,W>240?6:3,H-3,{sem:8,cam:1}).filter(q=>abs(q.x-W/2)>30); this.cenario(S); },
  cenario(S){ const {W,H,d}=S, b=S.b=S.fundo=new Uint32Array(W*H), k=S.kit, A=rgb(k.a), Bc=rgb(k.b), y0=S.ch-34, r=sorte(4), fd=claro(A)>205?Bc:A, tf=claro(fd)>205?[24,26,30]:TINTA(fd); degrade(b,W,H,0,y0,[[104,170,226],[146,200,238],[196,226,244]]); nuvem(b,W,H,W*.06,13,30); nuvem(b,W,H,W*.72,20,40); if (W>300) nuvem(b,W,H,W*.4,9,24);
    // fachada: corpo de concreto, colunas, faixa do clube e o portão
    const x0=round(W*.04), x1=W-x0, t=16; for (let x=x0;x<x1;x++){ const c=round(4*sin((x-x0)/(x1-x0)*PI)); caixa(b,W,H,x,t+10-c,1,y0-t-8+c,pac(214,210,202)); caixa(b,W,H,x,t+7-c,1,4,pk(vz(fd,1))); caixa(b,W,H,x,t+6-c,1,1,pac(250,250,246)); caixa(b,W,H,x,t+11-c,1,1,pac(150,146,140)); }
    for (let x=x0+4;x<x1-6;x+=14){ caixa(b,W,H,x,t+14,9,y0-t-14,pac(120,130,146)); caixa(b,W,H,x,t+14,9,2,pac(70,78,94)); caixa(b,W,H,x+1,t+18,7,1,pac(168,186,204)); caixa(b,W,H,x+4,t+16,1,y0-t-16,pac(92,102,118)); caixa(b,W,H,x-3,t+12,2,y0-t-12,pac(236,232,224)); }
    const gw=W<240?46:64, gx=W/2-gw/2|0; caixa(b,W,H,gx-3,t+1,gw+6,y0-t-1,pk(vz(fd,.62))); caixa(b,W,H,gx,t+20,gw,y0-t-20,pac(24,26,36)); for (let i=0;i<gw;i+=8) caixa(b,W,H,gx+i,t+20,1,y0-t-20,pac(50,54,70)); brilho(S,W/2|0,y0-4,22,pac(255,236,190),.5);
    { const m=cabe(d.c.n,W<240?96:170,2,1), l=m.w+12; S.placa=l/2; const y=max(0,18-m.h-3); caixa(b,W,H,W/2-l/2,y,l,m.h+4,pk(vz(fd,.86))); caixa(b,W,H,W/2-l/2,y,l,1,pac(255,255,255)); caixa(b,W,H,W/2-l/2,y+m.h+3,l,1,pk(vz(fd,.5))); escreve(b,W,m,W-m.w>>1,y+1,pk(tf)); const e=brasao(S,d.c,20); if (e) carimbo(S,e,W/2,t+17); }
    // chão de pedra e o tapete até a frente
    for (let y=y0;y<H;y++) for (let x=0;x<W;x++){ const q=(y-y0)/(H-y0), u1=(x-W/2)/(1+q*1.6), lin=((u1/13|0)+(floor(Math.pow(q,.7)*6)))&1; b[y*W+x]=lin?pac(196,190,180):pac(186,180,170); } caixa(b,W,H,0,y0,W,1,pac(120,116,110)); for (let y=y0+1;y<H;y++){ const q=(y-y0)/(H-y0), l=round((W<240?13:18)+q*(W<240?9:16)); caixa(b,W,H,W/2-l,y,l*2,1,pk(vz([176,28,44],.86+.14*q))); ponto(S,W/2-l,y,pac(230,190,90)); ponto(S,W/2+l-1,y,pac(230,190,90)); }
    // torcida miúda no fundo, dos dois lados do portão
    const cs=[A,A,Bc].map(c=>claro(c)<46?f3(c,[92,94,104],.5):c); for (let l=0;l<3;l++) for (let x=-2;x<W+3;x+=6.4){ if (abs(x-W/2)<(W<240?22:32)+l*2) continue; const c=cs[r()*3|0]; torcedor(b,W,H,x+(l&1)*3,y0+6+l*5,[pk(vz(c,.86)),pk(vz(c,.66))],pk(vz(CORPO.PELE[r()*6|0],.92)),pk(CORPO.CAB[r()*7|0]),r()*4|0,r()<.12?[pk(A),pk(Bc)]:null); } },
  quadro(S,dt){ const {b,W,H,K,t,ch,kit}=S, meio=W/2, ida=2.3; b.set(S.fundo); for (const x of [.1,.25,.75,.9]) if (x<.5?W*x+(W<240?13:18)<meio-S.placa:W*x>meio+S.placa+2) bandeira(S,round(W*x),1,W<240?11:16,8,kit,{f:x*9,mastro:17,des:kit.des}); for (const o of S.filas){ const q=t*1.5*o.v+o.f, pu=o.p===POSES.pula; const s=figura(S,o.g,o.p,q,o.a,34,4); sombraNo(S,o.x,o.y,7,2); carimbo(S,s,o.x,o.y-(pu?round(max(0,sin((floor(((q%1)+1)%1*4)/4)*2*PI))*4):0)); }
    // grade de ferro na frente deles
    const vao=(W<240?25:38)-11; for (const l of [-1,1]) for (let i=vao;i<W/2+4;i++){ const x=meio+l*i|0; for (const y of [0,10]) ponto(S,x,ch-22+y+4,pac(150,158,170)); if ((i-vao)%5===0) caixa(b,W,H,x,ch-18,1,14,(i-vao)%25===0?pac(110,118,130):pac(170,178,188)); if ((i-vao)%25===0) caixa(b,W,H,x-1,ch-4,3,2,pac(90,96,108)); }
    const an=t<ida, x=an?-12+(meio+12)*t/ida:meio, gira=cl((t-ida)/.35,0,1), f=(t-ida-.35)%7.4, alto=t>ida+.35&&f>.35&&f<4.6, ac=t>ida+.35&&f>=4.9; const p=an?POSES.anda:alto?POSES.cachecol:ac?POSES.acena:'parado', q=an?(x+12)/59:t*1.1, a=an?0:FRENTE*round(gira*4)/4; sombraNo(S,x,ch,10,3); const s=figura(S,S.tc,p,q,a,K); carimbo(S,s,x,ch); if (alto) esticada(S,[x+s.mao[0][0],ch+s.mao[0][1]],[x+s.mao[1][0],ch+s.mao[1][1]],kit);
    if (alto&&!S.foi){ S.foi=1; for (let i=0;i<(W>240?90:46);i++) papel(S,(i&1?W*.12:W*.88)+(Math.random()-.5)*20,ch-6,(i&1?1:-1)*(10+Math.random()*50),-40-Math.random()*70,S.cores,{g:46,ar:1.1,t:9,chao:()=>ch-8+Math.random()*(H-ch+7)}); } if (!alto) S.foi=0; if (S.caido.length>S.W*.8) S.caido.splice(0,S.W*.3|0); S.maxCaido=W; for (const [X,Y,c] of S.caido) ponto(S,X,Y,c); particulas(S,dt); pintaPlateia(S,S.pl,dt,alto&&f<2); pintaFlash(S,dt); }
};

// balão de fala com letras em pontos
function balao(S,x,y,t,lado=-1){ const m=letra(t), w=m.w+9, h=12, X=round(cl(lado<0?x-w:x,1,S.W-w-1)), Y=round(max(1,y-h)), c=pac(255,255,255), e=pac(24,28,36); for (let j=0;j<h;j++) for (let i=0;i<w;i++){ const q=(i<1||i>w-2)&&(j<1||j>h-2); if (!q) ponto(S,X+i,Y+j,i<1||i>w-2||j<1||j>h-2?e:c); } for (let i=0;i<3;i++){ const px=round(cl(x+lado*6,X+4,X+w-6)); ponto(S,px-lado*0+i,Y+h-1,c); ponto(S,px+(2-i>0?1:0)+ (i===2?1:0),Y+h+i-1,i===2?e:c); } escreve2(S,m,X+5,Y+3-1,e); }
// ---------- entrevista coletiva ----------
POSES.mesa={id:'mesa',f:q=>B({alt:.9,inc:.07+.01*sin(q*2*PI),b:[[.62,.16,1.0,.5],[.62,.16,1.0,.5]],c:[.02,0]})};
POSES.explica={id:'explica',f:q=>B({alt:.9,inc:.05,lad:.03*sin(q*2*PI),b:[[.95+.25*sin(q*2*PI),.34,.95,.1],[.7+.22*cos(q*2*PI),.2,1.15,.25]],c:[-.03,.1*sin(q*2*PI)]})};
// d: {c, tec, nome, p (jogador ao lado), fala (quanto tempo quem responde ainda fala), eu (o jogador que dá a entrevista no lugar do técnico)}
const COLETIVA={ parado:1, tres:'coletiva', espera:.2,
  tamanho:w=>{ const pz=w<460?2:w<900?3:4, W=ceil(w/pz); return {pz,W,H:cl(round(W*.52),104,112)}; },
  prep(S){ const {W,H,d}=S, k=S.kit=UNI.kit(d.c,u.anoK(),0); S.luz=[-.3,-.62,.72]; S.tc=d.eu?jogador(S,d.eu,d.eu.p[0]===0?UNI.goleiro(d.c,u.anoK(),k.a):k):tecnico(d.tec,k); S.j=d.p?jogador(S,d.p,d.p.p[0]===0?UNI.goleiro(d.c,u.anoK(),k.a):k):null; S.pl=plateia(S,ceil(W/21),H-1,{sem:14,cam:.55}); S.my=H-32; this.cenario(S); },
  cenario(S){ const {W,H,d}=S; S.b=S.fundo=new Uint32Array(W*H); painel(S,0,H,S.kit,d.c); brilho(S,W*.4|0,H*.3|0,56,pac(255,255,255),.14); },
  mesa(S){ const {b,W,H,d,my}=S, A=rgb(S.kit.a), fd=claro(A)>205?rgb(S.kit.b):A, c=vz(fd,.6); caixa(b,W,H,6,my,W-12,3,pac(232,226,214)); caixa(b,W,H,6,my+3,W-12,1,pac(150,140,126)); caixa(b,W,H,8,my+4,W-16,H-my-4,pk(c)); for (let x=8;x<W-8;x+=9) caixa(b,W,H,x,my+5,1,H-my-5,pk(vz(c,.84))); const e=W>=180||!S.j?brasao(S,d.c,17):null; if (e) carimbo(S,e,S.j?(S.xt+S.xj)/2:S.xt+48,my+13);
    const placa=(x,t)=>{ const m=cabe(t,50,1); caixa(b,W,H,x-m.w/2-4,my+6,m.w+8,10,pac(250,250,246)); caixa(b,W,H,x-m.w/2-4,my+15,m.w+8,1,pac(120,120,126)); escreve2(S,m,x-m.w/2,my+7,pac(26,30,38)); }; placa(S.xt,d.nome); if (S.j) placa(S.xj,d.nj);
    // microfones com cubos coloridos e garrafinhas
    for (const [dx,h,c] of [[-13,13,[214,40,44]],[-6,16,[36,90,190]],[7,15,[244,190,30]],[14,12,[30,150,90]]]) this.mic(S,S.xt+dx,h,c); if (S.j) for (const [dx,h,c] of [[-9,14,[36,90,190]],[10,13,[214,40,44]]]) this.mic(S,S.xj+dx,h,c); for (const x of [S.xt+31,S.xj?S.xj+27:W-20]){ caixa(b,W,H,x,my-9,4,10,pac(176,216,236)); caixa(b,W,H,x+1,my-11,2,2,pac(40,90,170)); caixa(b,W,H,x,my-6,4,3,pac(240,248,252)); } },
  mic(S,x,h,c){ const {b,W,H,my}=S; x=round(x); for (let i=0;i<h;i++) ponto(S,x,my-i,pac(40,42,48)); caixa(b,W,H,x-2,my-h-1,5,4,pk(c)); caixa(b,W,H,x-2,my-h-1,5,1,pk(f3(c,[255,255,255],.35))); caixa(b,W,H,x-1,my-h-5,3,4,pac(30,32,38)); ponto(S,x-1,my-h-5,pac(96,100,110)); },
  quadro(S,dt){ const {b,W,H,t,d,my}=S, K=74, dois=!!S.j; S.xt=round(W*(dois?.32:.5)); S.xj=round(W*.72); b.set(S.fundo); if (d.fala>0) d.fala-=dt; const fala=d.fala>0, base=my+round(K*.888*.97);
    if (S.j) busto(S,S.j,POSES.mesa,t*.25,FRENTE+.12,72,S.xj,my+round(72*.888*(.99+(S.j.v.esc-1)*1.6)),(t+1.1)%3.8<.13?1:0,4); const s=figura(S,S.tc,fala?POSES.explica:POSES.mesa,t*(fala?.9:.3),FRENTE-.1,K); carimbo(S,s,S.xt,base); if (fala&&floor(t*7)%5>1){ const x=S.xt+s.cab[0], y=base+s.cab[1]+round(K*.142*.46); for (let i=-1;i<=2;i++) for (let j=0;j<3;j++) if (!(j===2&&(i===-1||i===2))) ponto(S,x+i,y+j,j?pac(92,22,26):pac(60,16,20)); }
    this.mesa(S); pintaPlateia(S,S.pl,dt,fala); pintaFlash(S,dt); }
};

// ---------- vestiário: conversa antes do jogo e no intervalo ----------
const sentar=o=>B({alt:.46,p:[[1.5,.16,1.5],[1.5,.16,1.5]],...o});
POSES.ouve={id:'ouve',f:q=>sentar({inc:.12+.02*sin(q*2*PI),b:[[.62,.08,.62,.1],[.62,.08,.62,.1]],c:[-.1,0]})};
POSES.cabisbaixo={id:'cabisbaixo',f:q=>sentar({inc:.5+.02*sin(q*2*PI),b:[[1.05,.04,.9,.34],[1.05,.04,.9,.34]],c:[.5,0]})};
POSES.bate={id:'bate',f:q=>sentar({inc:.06,b:[[.95,.16,1.0,.42+.22*sin(q*4*PI)],[.95,.16,1.0,.42+.22*sin(q*4*PI)]],c:[-.12,0]})};
// d: {c, tec, xi, num, fm (posições do esquema), clima (-1 perdendo, 0, 1 vencendo), fala, reage (nota da conversa)}
const VEST={ parado:1.2, tres:'vest', espera:.2, mudou(S){ S.tr=S.t; },
  tamanho:w=>{ const pz=w<560?2:3, W=ceil(w/pz); return {pz,W,H:cl(round(W*.44),94,106)}; },
  prep(S){ const {W,H,d}=S, k=S.kit=UNI.kit(d.c,u.anoK(),0), kg=UNI.goleiro(d.c,u.anoK(),k.a), n=min(d.xi.length,max(4,floor((W-66)/25))), r=sorte(12); S.luz=[-.2,-.72,.66]; S.K=42; S.tc=tecnico(d.tec,k); const l=d.xi.slice(0,n); S.gente=l.map((p,i)=>({g:jogador(S,p,p.p[0]===0?kg:k),x:16+i*((W-82)/max(1,n-1)),a:FRENTE-.12-(1-i/n)*.45,f:r(),v:.8+r()*.4,t:r()})); this.cenario(S); },
  cenario(S){ const {W,H,d}=S, b=S.b=S.fundo=new Uint32Array(W*H), A=rgb(S.kit.a), Bc=rgb(S.kit.b), fd=claro(A)>205?Bc:A, tf=claro(fd)>205?[24,26,30]:TINTA(fd), y1=H-29; degrade(b,W,H,0,y1,[[236,234,228],[222,220,214],[204,202,198]]); caixa(b,W,H,0,0,W,9,pk(vz(fd,.92))); caixa(b,W,H,0,9,W,1,pac(120,118,114)); { const m=cabe(d.c.n,90,1); for (let x=(W%(m.w+26))/2|0;x<W;x+=m.w+26) escreve2(S,m,x,0,pk(f3(fd,tf,.8))); }
    // armários com a camisa de cada um pendurada
    const quadro=W-58; for (let x=4,n=0;x+23<quadro;x+=25,n++){ caixa(b,W,H,x,14,24,y1-20,pac(116,82,54)); caixa(b,W,H,x+1,15,22,y1-22,pac(74,54,40)); caixa(b,W,H,x+1,15,22,2,pac(52,38,30)); caixa(b,W,H,x+1,21,22,1,pac(140,102,68)); caixa(b,W,H,x+11,22,2,3,pac(190,196,204)); const c=S.sp.get('mini'+n)||this.mini(S,n); carimbo(S,c,x+12,24); }
    // banco, piso e o quadro tático
    caixa(b,W,H,0,y1-6,quadro+2,4,pac(196,146,92)); caixa(b,W,H,0,y1-6,quadro+2,1,pac(226,182,128)); caixa(b,W,H,0,y1-2,quadro+2,2,pac(128,90,56)); for (let y=y1;y<H;y++) for (let x=0;x<W;x++){ const q=(y-y1)/(H-y1); b[y*W+x]=((floor((x-W/2)/(1+q*.9)/15)+floor(Math.pow(q,.75)*3))&1)?pac(178,184,190):pac(166,172,180); } caixa(b,W,H,0,y1,W,1,pac(120,122,128));
    const qx=W-51, qy=16, qw=46, qh=34; caixa(b,W,H,qx-2,qy-2,qw+4,qh+4,pac(150,156,164)); caixa(b,W,H,qx,qy,qw,qh,pac(34,116,68)); const br=pac(214,234,220); for (let i=0;i<qw;i++){ ponto(S,qx+i,qy+1,br); ponto(S,qx+i,qy+qh-2,br); } for (let j=1;j<qh-1;j++){ ponto(S,qx+1,qy+j,br); ponto(S,qx+qw-2,qy+j,br); ponto(S,qx+(qw>>1),qy+j,br); } for (let a=0;a<30;a++) ponto(S,qx+qw/2+cos(a/30*6.283)*5,qy+qh/2+sin(a/30*6.283)*5,br); const cb=claro(fd)<70||abs(claro(fd)-90)<24&&fd[1]>fd[0]?[255,255,255]:fd; for (const [,x,y] of d.fm){ const X=qx+4+(y>50?100-y:100-y)/100*0+(100-y)/100*(qw-10), Y=qy+3+x/100*(qh-8); caixa(b,W,H,X,Y,3,3,pk(cb)); } },
  mini(S,n){ const cv=document.createElement('canvas'); cv.width=80; cv.height=57; cv.dataset.u=(/data-u="([^"]*)"/.exec(UNI.tela(S.kit,{w:80}))||[])[1]||''; tecido(S,S.kit); UNI.pintar(cv); const s=pontos(cv,19,13); s.oy=0; S.sp.set('mini'+n,s); return s; },
  quadro(S,dt){ const {b,W,H,K,t,d}=S; if (S.suja&&S.tx.size) this.cenario(S); S.b=S.tela; b.set(S.fundo); if (d.fala>0) d.fala-=dt; const fala=d.fala>0, re=d.reage, dep=re!=null&&!fala, chao=H-16; for (const o of S.gente){ let p=POSES.ouve,q=t*.35+o.f; if (dep){ if (re>=2) p=o.t<.6?POSES.vibra:'palmas', q=t*1.5*o.v+o.f; else if (re>=0) p=o.t<.6?POSES.bate:POSES.ouve, q=t*1.1+o.f; else p=o.t<.65?POSES.cabisbaixo:POSES.ouve; } else if (d.clima<0&&o.t<.6&&!fala) p=POSES.cabisbaixo; else if (d.clima>0&&o.t<.5&&!fala) p=POSES.bate, q=t*.9+o.f; const s=figura(S,o.g,p,q,o.a,K,p==='palmas'||p===POSES.vibra?8:4); sombraNo(S,o.x,chao,8,2); carimbo(S,s,o.x,chao); }
    const x=W-34, y=H-4, p=fala?(floor(t*.8)%2?'aponta':'grita'):dep&&re>=2?'palmas':'cruzado', s=figura(S,S.tc,p,t*(fala?1.2:.5),FRENTE+.72,50); sombraNo(S,x,y,11,3); carimbo(S,s,x,y); if (fala&&d.diz) balao(S,x+s.cab[0]-9,y+s.cab[1]-6,d.diz); }
};

// ---------- negociação: você e quem está do outro lado da mesa ----------
// d: {c, tec, emp (aparência do empresário ou do diretor), p (o jogador), tipo, ato (entra, pensa, contra, teto, sim, nao), diz, quem, fala, pac (paciência, de 4 a 0)}
const MESA={ parado:1, tres:'mesa', espera:.2, mudou(S){ if (S.ato!==S.d.ato||S.d.novo){ S.ato=S.d.ato; S.d.novo=0; S.ta=S.t; } },
  tamanho:w=>{ const pz=w<460?2:w<900?3:4, W=ceil(w/pz); return {pz,W,H:cl(round(W*.5),96,112)}; },
  prep(S){ const {W,H,d}=S, k=S.kit=UNI.kit(d.c,u.anoK(),0); S.luz=[-.3,-.62,.72]; S.ta=-9; S.ato=d.ato; S.tc=d.eu?casual(d.eu,'blazer'):tecnico(d.tec,k); S.em={id:'e'+JSON.stringify(d.emp),v:TECNICO.visual(d.emp)}; S.j=d.p&&!/^(clube|venda|meu|craque)$/.test(d.tipo)?casual(d.p,d.tipo==='renova'?'agasalho':'',d.tipo==='renova'?d.c.k:null):null; S.my=H-28; this.cenario(S); },
  cenario(S){ const {W,H,d}=S, b=S.b=S.fundo=new Uint32Array(W*H), A=rgb(S.kit.a), c=vz(claro(A)>200?rgb(S.kit.b):A,.62); caixa(b,W,H,0,0,W,H,pac(206,200,190)); caixa(b,W,H,0,round(H*.5),W,H,pk(vz(c,.8))); caixa(b,W,H,0,round(H*.5),W,2,pk(c)); const x0=round(W*.33), w=round(W*.34), y0=8, h=round(H*.42); caixa(b,W,H,x0-2,y0-2,w+4,h+4,pac(40,38,40)); for (let y=0;y<h;y++) caixa(b,W,H,x0,y0+y,w,1,y<h*.55?pac(120+y*3,176+y*2,222):y<h*.68?pac(62,104,62):pac(88,164,78)); for (let i=0;i<3;i++) caixa(b,W,H,x0+round(w*i/3)-1,y0,2,h,pac(40,38,40)); const e=brasao(S,d.c,26); if (e) carimbo(S,e,round(W*.13),y0+16);
    for (let j=0;j<3;j++){ caixa(b,W,H,round(W*.8),y0+j*14+12,round(W*.16),2,pac(96,66,44)); for (let i=0;i<9;i++) caixa(b,W,H,round(W*.8)+2+i*round(W*.017+1),y0+j*14+3+(i*7+j*5)%4,3,9-(i*7+j*5)%4,[pk(c),pac(122,47,40),pac(47,74,104),pac(200,183,143)][(i+j)%4]); } },
  quadro(S,dt){ const {b,W,H,t,d,my}=S, K=70, w=t-S.ta, sai=S.ato==='nao'&&w>1.2, fim=S.ato==='sim', base=my+round(K*.888*.97); b.set(S.fundo); if (d.fala>0) d.fala-=dt; const q=d.fala>0?d.quem||'a':'', xt=round(W*.2), xe=round(W*.6), xj=round(W*.82);
    const poe=(g,x,ang,fala,an)=>{ const s=figura(S,g,an?POSES.anda:fala?POSES.explica:POSES.mesa,t*(an?1.4:fala?.9:.3),ang,K); carimbo(S,s,x,base); if (fala&&floor(t*7)%5>1){ const X=x+s.cab[0]+round(cos(ang)*3), Y=base+s.cab[1]+round(K*.065); caixa(b,W,H,X-1,Y,3,2,pac(92,22,26)); } return s; };
    const an=sai?(w-1.2)*46:0; if (S.j) poe(S.j,xj+an,sai?0:FRENTE+.5,q==='j',sai); const e=poe(S.em,xe+an,sai?0:FRENTE+.45,q==='a',sai), v=poe(S.tc,xt,FRENTE-.5,q==='t');
    caixa(b,W,H,4,my,W-8,3,pac(134,92,60)); caixa(b,W,H,4,my+3,W-8,1,pac(70,46,30)); caixa(b,W,H,7,my+4,W-14,H-my-4,pac(92,62,40)); for (const x of [xt+18,xe-20,...(S.j?[xj-18]:[])]){ caixa(b,W,H,x,my-1,15,3,pac(250,249,243)); caixa(b,W,H,x+2,my,9,1,pac(150,152,158)); }
    const tx=S.ato==='pensa'&&w<60?'...':fim&&w<4?'FECHADO!':S.ato==='nao'&&w<1.6?'CHEGA!':S.ato==='contra'&&w<2.4?'NÃO DÁ':''; if (tx) balao(S,xe+e.cab[0]-7,base+e.cab[1]-6,tx); }
};

const TIPOS={festa:FESTA,apres:APRES,chegada:CHEGADA,coletiva:COLETIVA,vest:VEST,mesa:MESA};

// ---------- ligar e desligar ----------
function monta(cv){ const id=cv.dataset.cn, x=guardadas.get(id); if (!x) return; const C=TIPOS[x.tipo], w=max(200,cv.parentElement.clientWidth), z=C.tamanho(w,innerHeight); if (x.S?.W===z.W&&x.S.H===z.H&&x.S.cv===cv) return; cv.width=z.W; cv.height=z.H; cv.style.aspectRatio=z.W+'/'+z.H; const g=cv.getContext('2d'), im=g.createImageData(z.W,z.H);
  const S={br:new Map(),cv,g,im,W:z.W,H:z.H,U:z.pz>3?1:1,pz:z.pz,d:x.d,C,b:null,tx:new Map(),sp:new Map(),part:[],caido:[],maxCaido:0,flash:[],t:x.S?.t||x.ini||0,tom:[1,1,1],luz:[-.42,-.62,.66]}; x.S=S; C.prep(S); S.tela=S.b=new Uint32Array(im.data.buffer); vivas.add(id); S.suja=1; const canta=()=>u.som?.(C.som,x.d), dela=tenta3(x,S,canta); if (C.som&&!x.tocou){ x.tocou=1; if (!dela) canta(); } }
// só uma cena de cada vez em três dimensões: a que está à vista
const vista=e=>{ const r=e.getBoundingClientRect(); return r.height?max(0,min(r.bottom,innerHeight)-max(r.top,0))/r.height:0; };
const cima=e=>e.closest('dialog[open]')?1:0; // a janela aberta ganha da página que está atrás dela
function tenta3(x,S,canta){ const c=S.cv.parentElement; if (!S.C.tres||x.nao3||typeof TACA3==='undefined'||TACA3.dentro(c)) return false; if (!TACA3.serve()){ x.nao3=1; return false; } const a=TACA3.caixa, s=a?.isConnected?cima(c)-cima(a):1; if (s<0||!s&&(vista(a)>.2||vista(c)<.4)) return false; return TACA3.abre(c,x.d,canta,S.C.tres===1?null:S.C.tres); }
function pinta(S,dt){ S.b=S.tela; S.C.quadro(S,dt); S.g.putImageData(S.im,0,0); S.suja=0; }
function passo(agora){ laco=0; if (congelada) return; const par=quieto(); for (const id of [...vivas]){ const x=guardadas.get(id), S=x?.S; if (!S||!S.cv.isConnected){ vivas.delete(id); if (x){ x.S=null; if (x.tocou){ x.tocou=0; if (![...vivas].some(k=>guardadas.get(k)?.tocou)) u.cala?.(); } } continue; } if (par){ if (S.suja){ S.t=S.C.parado; for (let i=0;i<40&&!S.assentou;i++){ S.t=S.C.parado-2+i*.05; S.b=S.tela; S.C.quadro(S,.05); } S.assentou=1; pinta(S,0); } continue; } const dt=min(.1,(agora-(S.ult_??agora))/1000); if (dt<.03&&S.ult_!=null) continue; S.ult_=agora; const r=S.cv.getBoundingClientRect(); if (r.bottom<0||r.top>innerHeight) continue; S.t+=dt; if (S.C.tres&&agora>(x.prox3||0)){ x.prox3=agora+500; tenta3(x,S); } if (S.C.tres&&typeof TACA3!=='undefined'&&TACA3.dentro(S.cv.parentElement)){ if (TACA3.on) continue; S.t=min(S.t,S.C.espera??1.2); } pinta(S,dt); } if (vivas.size) laco=requestAnimationFrame(passo); }
function ligar(){ document.querySelectorAll('canvas[data-cn]').forEach(monta); if (vivas.size&&!laco) laco=requestAnimationFrame(passo); }
// devolve o quadro pronto para entrar na página; começa sozinho quando ela é montada, agora ou depois
function tela(tipo,d,rotulo=''){ const id='c'+ ++seq, ant=[...vivas].map(k=>guardadas.get(k)).find(x=>x?.tipo===tipo&&x.d.c===d.c&&x.d.p===d.p&&x.S), ini=ant&&tipo!=='festa'?ant.S.t:0; for (const k of guardadas.keys()) if (guardadas.size>9&&!vivas.has(k)) guardadas.delete(k); guardadas.set(id,{tipo,d,ini}); return `<div class="cn cn-${tipo}${(tipo==='vest'||tipo==='coletiva'||tipo==='mesa')&&typeof TACA3!=='undefined'&&TACA3.serve()?' cn3':''}"><canvas data-cn="${id}" role="img" aria-label="${rotulo}"></canvas>${TIPOS[tipo].som?u.botSom?.()||'':''}</div>`; }
if (typeof window!=='undefined'){ let z=0; document.addEventListener('click',e=>{ const c=e.target.closest?.('canvas[data-cn]'), S=c&&guardadas.get(c.dataset.cn)?.S; if (S&&!quieto()) S.C.toque?.(S); }); addEventListener('resize',()=>{ clearTimeout(z); z=setTimeout(ligar,180); });
  let vem=0; new MutationObserver(l=>{ if (!vem&&l.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches('canvas[data-cn]')||n.querySelector('canvas[data-cn]'))))) vem=requestAnimationFrame(()=>{ vem=0; ligar(); }); }).observe(document.documentElement,{childList:true,subtree:true}); }
// troca um dado da cena que está na tela, como o número da camisa
function muda(tipo,d){ for (const id of vivas){ const x=guardadas.get(id); if (x?.tipo===tipo&&x.S){ Object.assign(x.d,d); x.S.C.mudou?.(x.S); x.S.suja=1; if (x.S.C.tres&&typeof TACA3!=='undefined'&&TACA3.dentro(x.S.cv.parentElement)) TACA3.muda(d); } } }
// a pessoa ligou o som com a cena na tela
function toca(){ for (const id of vivas){ const x=guardadas.get(id); if (x?.S?.C.som) u.som?.(x.S.C.som,x.d,1); } }
return {usar:o=>{ u=o; },bordado,toca,muda,tela,ligar,guardadas,TIPOS,POSES,
  // para a festa em três dimensões, de taca3.js
  gente:{jogador,tecnico,casual,tecido,desenho:desenhoSvg,look:p=>u.look(p),anoK:()=>u.anoK(),escudo:c=>u.escudo(c)},
  // para os testes: para o relógio e pinta a cena num instante exato
  congela:v=>{ congelada=!!v; if (!v) ligar(); },
  em:(id,t,passos=0)=>{ const S=guardadas.get(id)?.S; if (!S) return false; if (passos){ S.b=S.tela; for (let i=passos;i>0;i--){ S.t=t-i*.04; S.C.quadro(S,.04); } } S.t=t; pinta(S,.001); return true; }};
})();
