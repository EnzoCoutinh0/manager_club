// Bonecos em três dimensões: as mesmas peças, rostos e uniformes de CORPO viram uma malha com textura, e cada movimento
// vira a posição dos ossos. Serve à câmera de falta e pênalti e à visão pelos olhos do jogador.
'use strict';
const CORPO3=(()=>{
const {sin,cos,max,min,abs,sqrt,PI,hypot,round,floor,ceil,atan2,asin}=Math, {B}=CORPO, cl=(x,a,b)=>x<a?a:x>b?b:x;
// ossos: 0 quadril, 1 tronco, 2 cabeça, 3 e 4 coxas, 5 e 6 canelas, 7 e 8 pés, 9 e 10 braços, 11 e 12 antebraços
const NO=13, OSSO=id=>id<2?0:id<4?id+1:id<6?id+1:id<8?id+1:id===8?0:id===9?1:id<12?id-1:id<14?id-1:id<16?id-3:id===16?1:2;
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], uni=a=>{ const n=hypot(a[0],a[1],a[2])||1; return [a[0]/n,a[1]/n,a[2]/n]; }, esc=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], mais=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
// a posição de cada osso num movimento: [origem, lado, frente, eixo para cima]. São as mesmas contas de CORPO.desenhar
function ossos(q,lg=1,olha=0){ const rx=(p,a)=>{ const c=cos(a),s=sin(a); return [p[0],p[1]*c+p[2]*s,-p[1]*s+p[2]*c]; }, ry=(p,a)=>{ const c=cos(a),s=sin(a); return [p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]; }, rz=(p,a)=>{ const c=cos(a),s=sin(a); return [p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]]; };
  const corpo=p=>ry(rx(p,q.r[0]),q.r[1]), tronco=p=>corpo(ry(rx(rz(p,q.tor),q.inc),q.lad)), quad=[0,0,q.alt], o=[], X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  o[0]=[quad,corpo(X),corpo(Y),corpo(Z)]; o[1]=[quad,tronco(X),tronco(Y),tronco(Z)]; const gola=mais(quad,o[1][3],.56), cb=p=>tronco(rz(rx(p,q.c[0]+olha),q.c[1])); o[2]=[gola,cb(X),cb(Y),cb(Z)];
  const membro=(d,f)=>{ const z=uni([-d[0],-d[1],-d[2]]); f=uni(mais(f,z,-esc(f,z))); return [cruz(f,z),f,z]; };
  for (const l of [0,1]){ const sg=l?-1:1, [h,ab,j,dn]=q.p[l], qd=mais(quad,corpo([sg*.095*lg,0,-.02])), d1=corpo([sg*sin(ab),sin(h)*cos(ab),-cos(h)*cos(ab)]), jo=mais(qd,d1,.42), d2=corpo(dn?[-sg*sin(dn),sin(h-j)*cos(dn),-cos(h-j)*cos(dn)]:[sg*sin(ab)*.5,sin(h-j)*cos(ab*.5),-cos(h-j)*cos(ab*.5)]), to=mais(jo,d2,.4), pt=h-j+1.45-(h<-.2?.5:0), dp=corpo([sg*.12,sin(pt),-cos(pt)]);
    o[3+l]=[qd,...membro(d1,corpo([0,cos(h),sin(h)]))]; o[5+l]=[jo,...membro(d2,corpo([0,cos(h-j),sin(h-j)]))]; o[7+l]=[to,...membro(dp,corpo([0,cos(pt),sin(pt)]))];
    const [h2,a2,e,d]=q.b[l], og=mais(quad,tronco([sg*.215*lg,0,.49])), b1=tronco([sg*sin(a2),sin(h2)*cos(a2),-cos(h2)*cos(a2)]), co=mais(og,b1,.27); let b2=[sg*sin(a2)*cos(e),sin(h2+e)*cos(a2),-cos(h2+e)*cos(a2)]; b2=tronco(uni([b2[0]-sg*sin(d)*.9,b2[1]*cos(d*.6),b2[2]]));
    o[9+l]=[og,...membro(b1,tronco([0,cos(h2),sin(h2)]))]; o[11+l]=[co,...membro(b2,tronco([0,cos(h2+e),sin(h2+e)]))]; }
  return o; }
const mao=(o,l)=>mais(o[11+l][0],o[11+l][3],-.29); // onde fica a mão, na mesma conta dos ossos
// das coordenadas do corpo para as do campo: 3 linhas de 4 números por osso. ang é para onde o boneco olha; alt, a altura do pulo
function quadro(o,x,y,ang,alt,e,esp,out,ini=0){ const fx=cos(ang),fy=sin(ang), sx=-fy*(esp?-1:1), sy=fx*(esp?-1:1); for (let i=0;i<NO;i++){ const [p,a,b,c]=o[i], k=ini+i*12; const L=(j,u,v,w,t)=>{ out[k+j]=(a[0]*u+a[1]*v+a[2]*w)*e; out[k+j+1]=(b[0]*u+b[1]*v+b[2]*w)*e; out[k+j+2]=(c[0]*u+c[1]*v+c[2]*w)*e; out[k+j+3]=(p[0]*u+p[1]*v+p[2]*w)*e+t; }; L(0,sx,fx,0,x); L(4,sy,fy,0,y); L(8,0,0,1,alt); } return out; }

// ---------- malha ----------
// a textura de cada boneco cabe em uma folha só; as peças vão sendo encaixadas em prateleiras
let TW=512, TH=256, folha=null, fg=null, aux=null, ag=null; const mesas={};
function mesa(liso){ const k=liso?1:0; TW=liso?256:512; TH=liso?128:256; if (!mesas[k]){ const c=document.createElement('canvas'); c.width=TW; c.height=TH; mesas[k]=[c,c.getContext('2d',{willReadFrequently:true})]; } [folha,fg]=mesas[k]; if (aux) return; aux=document.createElement('canvas'); aux.width=256; aux.height=256; ag=aux.getContext('2d',{willReadFrequently:true}); }
// v: aparência de CORPO. o: {nome, liso (menos detalhe)}. Devolve {v: pontos, i: triângulos, n1: quantos servem para a sombra, tex: a folha pintada}
function malha(v,op={}){ mesa(op.liso); fg.clearRect(0,0,TW,TH); const {l,ponto,dir}=CORPO.pecas(v), R=ossos(CORPO.REPOUSO,v.lg||1), P=[], I=[], S=[], liso=op.liso; let px=2, py=liso?60:180, ph=0;
  // camisa, rosto e cabelo têm lugar marcado; o resto entra nas prateleiras de baixo
  const RC=liso?[1,1,96,56]:[1,1,384,176], RR=liso?[101,1,62,48]:[389,1,120,88], RB=liso?[167,1,62,48]:[389,92,120,84];
  const cores=new Map(); let nc=0; const lugar=(w,h)=>{ if (px+w+2>TW){ px=0; py+=ph+2; ph=0; } const r=[px,py,w,h]; px+=w+2; ph=max(ph,h); return r; };
  const paleta=lugar(96,8), cor=c=>{ const k=c.map(x=>x|0).join(); let n=cores.get(k); if (n===undefined){ n=min(23,nc++); cores.set(k,n); fg.fillStyle=`rgb(${k})`; fg.fillRect(paleta[0]+n%12*8,paleta[1]+(n/12|0)*4,8,4); } return [(paleta[0]+n%12*8+4)/TW,(paleta[1]+(n/12|0)*4+2)/TH]; };
  // pinta um retângulo da folha: f(i de 0 a 1, j de 0 a 1) devolve a cor, ou nada onde é vazado
  const pinta=(w,h,f,onde)=>{ const r=onde||lugar(w,h); w=r[2]; h=r[3]; const im=fg.createImageData(w+2,h+2), d=im.data; for (let y=-1;y<=h;y++) for (let x=-1;x<=w;x++){ const c=f(cl((x+.5)/w,0,.9999),cl((y+.5)/h,0,.9999)); if (!c) continue; const i=((y+1)*(w+2)+x+1)*4; d[i]=c[0]; d[i+1]=c[1]; d[i+2]=c[2]; d[i+3]=255; } fg.putImageData(im,r[0]-1,r[1]-1); return r; };
  const uvR=(r,u,t)=>[(r[0]+cl(u,0,1)*r[2])/TW,(r[1]+cl(t,0,1)*r[3])/TH];
  const novo=(b,p,n,uv)=>{ const o=R[b], q=mais(p,o[0],-1); P.push(esc(q,o[1]),esc(q,o[2]),esc(q,o[3]),esc(n,o[1]),esc(n,o[2]),esc(n,o[3]),uv[0],uv[1],b); return P.length/9-1; };
  const rede=(ni,nj,f,som)=>{ const b=P.length/9; for (let j=0;j<=nj;j++) for (let i=0;i<=ni;i++) f(i/ni,j/nj); for (let j=0;j<nj;j++) for (let i=0;i<ni;i++){ const a=b+j*(ni+1)+i, c=a+ni+1; I.push(a,a+1,c,a+1,c+1,c); } if (som) for (let j=0;j<nj;j+=som) for (let i=0;i<ni;i+=2){ const a=b+j*(ni+1)+i, c=b+min(nj,j+som)*(ni+1)+i; S.push(a,a+2,c,a+2,c+2,c); } };
  const fino=op.liso?0:1, feitas=new Map(); let temCara=0, temCab=0;
  for (const q of l){ const b=OSSO(q.id), O=R[b];
    if (q.t==='c'){ const A=ponto(q.a), C=ponto(q.b), d=mais(C,A,-1), n=hypot(...d), z=n>1e-5?uni(d):[0,0,1], id=q.id; if (id>9&&id<16||id<8) A.w=1;
      // frente e lado da peça: os do osso, para a textura ficar virada para o lado certo
      let f=O[2]; f=mais(f,z,-esc(f,z)); if (hypot(...f)<.2) f=mais(O[1],z,-esc(O[1],z)); f=uni(f); const s=cruz(f,z), lis=typeof q.c!=='function', ns=id===9?16:fino?12:8, nb=lis&&id!==4&&id!==5?1:id===9?1:5, cap=q.ra<.03?1:2;
      const tela=(u)=>{ const w=u*2*PI, a=cos(w), g=sin(w); return [s[0]*a+f[0]*g,s[1]*a+f[1]*g,s[2]*a+f[2]*g]; }, cam=n=>[n[0],-n[2],-n[1]];
      let r=lis?null:feitas.get(q.c); if (!lis&&!r){ r=pinta(id===9?64:24,id===9?16:32,(u,t)=>{ const m=cam(tela(u)); return q.c(t,m[0],m[1],m[2])||q.c(max(0,t-.1),m[0],m[1],m[2]); }); feitas.set(q.c,r); } const pal=lis?cor(q.c):null, nj=nb+cap*2, pe=id===6||id===7, canela=id===4||id===5;
      rede(ns,nj,(u,t)=>{ const j=round(t*nj), w=tela(u); let e,r0,k,tt; if (j<cap){ k=-cos(j/cap*PI/2); r0=q.ra*sin(j/cap*PI/2); e=k*q.ra; tt=0; } else if (j>nj-cap){ k=cos((nj-j)/cap*PI/2); r0=q.rb*sin((nj-j)/cap*PI/2); e=n+k*q.rb; tt=1; } else { tt=(j-cap)/nb; k=0; r0=q.ra+(q.rb-q.ra)*tt; e=n*tt; }
        let off=0; if (canela){ r0+=.013*Math.exp(-(((tt-.24)/.2)**2)); off=-.012*Math.exp(-(((tt-.26)/.24)**2)); } let p=mais(mais(mais(A,z,e),w,r0),f,off); if (pe){ const g=p[2]; if (g<.018) p=[p[0],p[1],.018-(.018-g)*.18]; } novo(b,p,uni(mais(w,z,k*1.2)),lis?pal:uvR(r,u,tt)); },1); }
    else if (q.t==='t'){ const A=ponto(q.a), C=ponto(q.b), z=uni(mais(C,A,-1)), n=hypot(...mais(C,A,-1)), s=dir(q.S), f=dir(q.F), ns=fino?28:16, tr=q.id===9;
      if (!tr){ const pal=uvR(pinta(24,2,(u)=>q.c(cos(u*2*PI),sin(u*2*PI),.5)),0,0), rr=[pal]; rede(ns,1,(u,t)=>{ const a=cos(u*2*PI), g=sin(u*2*PI); novo(b,mais(mais(mais(A,z,n*t*1.3-.02),s,a*q.a0),f,g*q.b0),uni(mais([s[0]*a,s[1]*a,s[2]*a],f,g*1.4)),pal); }); continue; }
      // camisa: a frente e as costas planas, como o desenho do uniforme; os ombros descem do pescoço numa curva só
      const r=RC, W=r[2]/2, HT=r[3]; costura(v,q.c,r,op); const PERF=[[-.02,1.02,1.0],[.16,.98,.98],[.42,1,1.03],[.68,1,1.06],[.86,.98,1.0],[.96,.9,.9],[1.03,.72,.78],[1.1,.4,.56],[1.13,.27,.5]];
      for (const lado of [1,-1]) rede(ns/2,PERF.length-1,(u,t)=>{ const [h,ka,kb]=PERF[round(t*(PERF.length-1))], w=(u-.5)*PI, a=sin(w)*lado, g=cos(w)*lado, th=cl(h,0,1), ra=(q.a0+(q.a1-q.a0)*th)*ka, rb=(q.b0+(q.b1-q.b0)*th)*kb, p=mais(mais(mais(A,z,n*h),s,a*ra),f,g*rb), sobe=h>.9?(h-.9)*4:0; const uu=lado>0?(1-a)/2:(1+a)/2; novo(b,p,uni(mais(mais([s[0]*a/ra,s[1]*a/ra,s[2]*a/ra],f,g/rb),z,sobe*8)),[(r[0]+(lado>0?0:W)+cl(uu,.004,.996)*W)/TW,(r[1]+cl(1-h/1.13,0.004,.996)*HT)/TH]); },2); }
    else if (q.t==='o'){ const c=ponto(q.o), [s,f,u]=q.A.map(dir), cara=q.id===17&&q.ax[0]>.09, casca=q.ax[0]>.09, onde=cara&&!temCara++?RR:casca&&!cara&&!temCab++?RB:null, X=q.ax, corta=q.corta; const pt=(i,j)=>{ const lo=(i-.5)*2*PI, la=(.5-j)*PI, cc=cos(la); return [sin(lo)*cc,cos(lo)*cc,sin(la)]; }; const r=pinta(casca?48:4,casca?32:4,(i,j)=>{ const [a,g,e]=pt(i,j); return q.c(a,g,e)||null; },onde);
      rede(casca?(fino?24:14):6,casca?(fino?14:9):4,(i,j)=>{ let [a,g,e]=pt(i,j); const n=[a/X[0],g/X[1],e/X[2]]; if (corta&&g>corta[0]&&e<corta[1]) g=corta[0]; const p=mais(mais(mais(c,s,a*X[0]),f,g*X[1]),u,e*X[2]); novo(b,p,uni(mais(mais([s[0]*n[0],s[1]*n[0],s[2]*n[0]],f,n[1]),u,n[2])),uvR(r,i,j)); },cara?2:0); }
    else if (q.t==='f'){ const pal=cor(q.c), volta=q.a1-q.a0>5; rede(volta?20:10,3,(i,j)=>{ const p=ponto(q.p(q.a0+(q.a1-q.a0)*i,j)); novo(b,p,[0,0,1],pal); }); } }
  return {v:new Float32Array(P),i:new Uint16Array(I.concat(S)),n0:I.length,n1:S.length,tex:folha}; }
// um ponto diferente da cor do lugar é do desenho da camisa, e não do escudo, quando a mesma cor continua até embaixo ou de lado a lado
const risca=(d,a,b,i,j)=>{ const k=(j*a+i)*4, igual=(x,y)=>{ const q=(y*a+x)*4; return hypot(d[q]-d[k],d[q+1]-d[k+1],d[q+2]-d[k+2])<46; }; const y2=min(b-1,round(b*.6)), y3=min(b-1,round(b*.75)); return igual(i,y2)&&igual(i,y3)||igual(max(0,a-1-i),j)&&igual(a>>1,j); };
// a camisa na folha: o desenho do uniforme aumentado com suavidade, e nas costas o nome e o número
function costura(v,tinta,[x,y,w,h],op){ const W=w/2, K=v.kit, T=!v.traje&&(K?.fina?K.fina():K), a=T?.lar||48, b=T?.alt||56, im=ag.createImageData(a,b), d=im.data; for (let j=0;j<b;j++) for (let i=0;i<a;i++){ const c=T?T.cam[j*a+i]:tinta(1-(i+.5)/a*2,.5,1-(j+.5)/b), k=(j*a+i)*4; d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; d[k+3]=255; } ag.clearRect(0,0,256,256); ag.putImageData(im,0,0); fg.save(); fg.beginPath(); fg.rect(x-1,y-1,w+2,h+2); fg.clip(); fg.imageSmoothingEnabled=true; fg.imageSmoothingQuality='high'; const topo=h*.13/1.13; for (const l of [0,1]){ if (l&&T&&K.cam){ // as costas não levam o escudo do peito nem a gola: ali vale a cor que mais aparece
      for (let j=0;j<b*.46;j++) for (let i=0;i<a;i++){ const X=(i+.5)/a, Y=(j+.5)/b; if (!(Y<.15&&X>.24&&X<.76||Y>.1&&(X>.56&&X<.9||X>.1&&X<.44))) continue; const c=K.cam[min(13,Y*14|0)*12+min(11,X*12|0)], k=(j*a+i)*4; if (Y<.15&&X>.24&&X<.76){ const z=K.cam[2*12+min(11,X*12|0)]; d[k]=z[0]; d[k+1]=z[1]; d[k+2]=z[2]; } else if (hypot(c[0]-d[k],c[1]-d[k+1],c[2]-d[k+2])>60&&!risca(d,a,b,i,j,c)){ d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; } } ag.putImageData(im,0,0); } fg.drawImage(aux,.5,.5,a-1,b-1,x+l*W-1,y+topo,W+2,h-topo+1); fg.drawImage(aux,.5,.5,a-1,1,x+l*W-1,y-1,W+2,topo+2); }
  if (v.traje&&!T){ fg.fillStyle=`rgb(${tinta(0,-.9,.5).map(z=>z|0)})`; fg.fillRect(x+W,y-1,W+2,h+2); }
  if (v.num&&!v.traje){ const c=`rgb(${v.corN.map(z=>z|0)})`, cx=x+W*1.5; fg.fillStyle=c; fg.textAlign='center'; fg.textBaseline='alphabetic'; const t=String(v.num), nm=(op.nome||'').toUpperCase(); fg.font=`800 ${h*.46|0}px Archivo,Arial Black,Arial,sans-serif`; const lw=fg.measureText(t).width, k=min(1,W*.62/lw); fg.save(); fg.translate(cx,y+h*.7); fg.scale(k,1); fg.fillText(t,0,0); fg.restore(); if (nm){ fg.font=`700 ${h*.115|0}px Archivo,Arial,sans-serif`; fg.letterSpacing='1px'; const n=fg.measureText(nm).width, z=min(1,W*.74/n); fg.save(); fg.translate(cx,y+h*.31); fg.scale(z,1); fg.fillText(nm,0,0); fg.restore(); fg.letterSpacing='0px'; } }
  fg.restore(); }
return {ossos,quadro,malha,mao,NO};
})();
if (typeof module!=='undefined') module.exports=CORPO3;
