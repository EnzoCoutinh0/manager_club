// Canteiro de obras em três dimensões: guindastes que giram, andaimes, vigas do anel que está subindo e o terreno do estádio novo.
// arena3.js chama aqui quando a ficha do estádio traz uma obra em andamento (ob) ou um estádio ainda em construção (ct).
'use strict';
const OBRA3=(()=>{
const {L,H}=CAMPO, {sin,cos,max,min,abs,PI,hypot,round,floor,ceil,atan2}=Math, CX=L/2, CY=H/2, FD=.82, UV=[0,0,1,0,1,1,0,1];
function canteiro(X){ const {B,e,ct,ob,PF,pl,topo,np,cimo,monta,cresc,lados,sobe,cobre,beira,rumo,rec,N,Dt,Zt,VEZ,sorte:r,crua,cf,vz}=X, {face,bloco,cano}=B, {em,compr,D0,hx,hy}=pl, cl=(x,a,b)=>x<a?a:x>b?b:x, am=cf([238,178,40]), amE=cf([196,142,28]), verm=cf([206,66,44]), ferro=cf([146,152,158]), cinza=cf([172,172,166]), laranja=cf([240,118,40]), tab=cf([190,150,96]), terra=cf([150,116,82]);
  // ---------- guindaste de torre ----------
  // a torre fica parada; a lança, a cabine e o cabo giram devagar em volta dela (tipo 21 no sombreador)
  const guindaste=(x,y,h,ang,lan,cor=am)=>{ const R=.95, t=(a,b,q=.1)=>cano(a,b,q,cor,3,q,23), G=(a,b,q=.09,c=cor)=>cano(a,b,q,c,3,q,21,[x,y,ang,.55]), c4=[[-R,-R],[R,-R],[R,R],[-R,R]], pas=3.6, m=ceil(h/pas);
    bloco(x-2.6,y-2.6,0,x+2.6,y+2.6,.8,cinza,23); for (const [a,b] of c4) t([x+a,y+b,0],[x+a,y+b,h],.14); for (let i=0;i<m;i++){ const z=i*h/m, z1=(i+1)*h/m; c4.forEach(([a,b],j)=>{ const [c,d]=c4[(j+1)%4]; t((i+j)%2?[x+a,y+b,z]:[x+c,y+d,z],(i+j)%2?[x+c,y+d,z1]:[x+a,y+b,z1],.07); if (i%2===0) t([x+a,y+b,z1],[x+c,y+d,z1],.06); }); }
    // a lança aponta para +x e o giro vem do sombreador
    const z=h+1.5, tp=h+8.5, ck=[x,y,ang,.55]; bloco(x-1.4,y-1.4,h,x+1.4,y+1.4,h+1.2,amE,21,ck); bloco(x+.6,y-2.9,h+.4,x+2.5,y-1.2,h+2.8,cf([236,238,236]),21,ck); bloco(x+2.3,y-2.8,h+1.3,x+2.55,y-1.3,h+2.6,cf([44,58,70]),21,ck);
    for (const s of [-1,1]) G([x+s*.7,y-.7,z],[x,y,tp],.12), G([x+s*.7,y+.7,z],[x,y,tp],.12); const nj=round(lan/3.2); for (const s of [-.75,.75]) G([x,y+s,z],[x+lan,y+s,z],.13); G([x+1,y,z+1.5],[x+lan-1,y,z+1.2],.13); for (let i=0;i<nj;i++){ const a=x+i*lan/nj, b=x+(i+1)*lan/nj, mei=(a+b)/2; for (const s of [-.75,.75]){ G([a,y+s,z],[mei,y,z+1.4],.055); G([mei,y,z+1.4],[b,y+s,z],.055); } G([a,y-.75,z],[a,y+.75,z],.05); }
    for (const s of [-.75,.75]) G([x,y+s,z],[x-lan*.32,y+s,z],.13); bloco(x-lan*.34,y-1.1,z-2.6,x-lan*.24,y+1.1,z+.5,cinza,21,ck); G([x,y,tp],[x+lan*.62,y,z+1.4],.05,ferro); G([x,y,tp],[x-lan*.3,y,z+.4],.05,ferro); bloco(x-.3,y-.3,tp,x+.3,y+.3,tp+.6,[1.5,.28,.2],4);
    const q=lan*(.45+r()*.4), hq=max(3,h*(.25+r()*.35)); bloco(x+q-.7,y-.7,z-.5,x+q+.7,y+.7,z-.1,amE,21,ck); G([x+q,y,z-.4],[x+q,y,h-hq],.045,ferro); bloco(x+q-.35,y-.35,h-hq-.8,x+q+.35,y+.35,h-hq,verm,21,ck); if (r()<.7) bloco(x+q-3.2,y-.35,h-hq-1.7,x+q+3.2,y+.35,h-hq-1.1,r()<.5?ferro:cinza,21,ck); };
  // ---------- andaime ----------
  // tubos, tábuas e a tela de proteção por fora, no trecho s0 a s1 do lado k, a d metros do miolo
  const andaime=(k,s0,s1,d,z0,z1,tela=.8)=>{ const Lk=compr(k,d)*(s1-s0), n=max(1,round(Lk/3)), m=max(1,round((z1-z0)/2.1)), p=(s,dd,z)=>[...em(k,s,dd),z], t=(a,b,q=.045)=>cano(a,b,q,ferro,3,q,23); for (let i=0;i<=n;i++){ const s=s0+(s1-s0)*i/n; t(p(s,d,z0),p(s,d,z1+1)); t(p(s,d+1.2,z0),p(s,d+1.2,z1+1)); for (let j=1;j<=m;j++) t(p(s,d,z0+(z1-z0)*j/m),p(s,d+1.2,z0+(z1-z0)*j/m)); }
    for (let i=0;i<n;i++){ const a=s0+(s1-s0)*i/n, b=s0+(s1-s0)*(i+1)/n; for (let j=1;j<=m;j++){ const z=z0+(z1-z0)*j/m; t(p(a,d+1.2,z+1),p(b,d+1.2,z+1)); face(p(a,d,z),p(b,d,z),p(b,d+1.2,z),p(a,d+1.2,z),tab,23,UV,[0,0,1]); face(p(b,d+1.2,z-.12),p(a,d+1.2,z-.12),p(a,d+1.2,z),p(b,d+1.2,z),vz(tab,.8),23); } if ((i+1)/n<=tela){ const w=Lk/n, u=i*w; face(p(b,d+1.32,z0+2),p(a,d+1.32,z0+2),p(a,d+1.32,z1+1),p(b,d+1.32,z1+1),cf([64,140,120]),24,[u+w,z0,u,z0,u,z1,u+w,z1]); } } };
  // ---------- terreno em volta ----------
  // caixas de escritório, montes de terra, vergalhões e tapume. Só aparece por fora
  const quintal=(k,s,d,n=3)=>{ B.em(2); const cores=[[52,104,156],[214,112,52],[236,236,230],[74,132,92]]; for (let i=0;i<n;i++){ const sw=s+(i-n/2)*7.6/compr(k,d), {p,t,n:no}=rumo(k,cl(sw,0,1),d), alt=r()<.4?2:1; for (let j=0;j<alt;j++){ const c=cf(cores[r()*4|0]), z=j*2.6, q=(a,b,h)=>[p[0]+t[0]*a+no[0]*b,p[1]+t[1]*a+no[1]*b,z+h], w=3.05, v=1.22; face(q(-w,-v,0),q(w,-v,0),q(w,-v,2.55),q(-w,-v,2.55),c,23); face(q(w,v,0),q(-w,v,0),q(-w,v,2.55),q(w,v,2.55),vz(c,.94),23); face(q(w,-v,0),q(w,v,0),q(w,v,2.55),q(w,-v,2.55),vz(c,.88),23); face(q(-w,v,0),q(-w,-v,0),q(-w,-v,2.55),q(-w,v,2.55),vz(c,.88),23); face(q(-w,-v,2.55),q(w,-v,2.55),q(w,v,2.55),q(-w,v,2.55),vz(c,1.1),23,UV,[0,0,1]); if (!j) face(q(-1.9,-v-.03,1),q(-.4,-v-.03,1),q(-.4,-v-.03,1.9),q(-1.9,-v-.03,1.9),cf([60,78,92]),23); } }
    monte(...rumo(k,cl(s+.12,0,1),d+4).p,2.6,terra); B.em(0); };
  const monte=(x,y,R,c,h=R*.62)=>{ const n=9, v=[...Array(n)].map((_,i)=>{ const a=i/n*2*PI, q=R*(.86+r()*.3); return [x+cos(a)*q,y+sin(a)*q,0]; }), t=[x+(r()-.5)*R*.3,y+(r()-.5)*R*.3,h]; v.forEach((a,i)=>face(a,v[(i+1)%n],t,t,vz(c,.86+.2*r()),20,UV)); };
  const maquina=(x,y,a,tipo)=>{ const C=cos(a), S=sin(a), q=(u,v,z)=>[x+u*C-v*S,y+u*S+v*C,z], cx=(u0,v0,z0,u1,v1,z1,c)=>{ const P=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]; for (let i=0;i<4;i++){ const m=P[i], n=P[(i+1)%4]; face(q(...n,z0),q(...m,z0),q(...m,z1),q(...n,z1),vz(c,i%2?.86:1),23); } face(q(...P[0],z1),q(...P[1],z1),q(...P[2],z1),q(...P[3],z1),vz(c,1.08),23,UV,[0,0,1]); }, pre=cf([44,46,48]), T=(A,Z,R=.22)=>cano(q(...A),q(...Z),R,am,5,R,23);
    if (tipo==='escava'){ cx(-1.9,-1.5,0,1.9,-.8,.9,pre); cx(-1.9,.8,0,1.9,1.5,.9,pre); cx(-1.7,-1.3,.9,1.5,1.3,2,am); cx(.1,-1.2,2,1.4,.1,3.3,cf([60,78,92])); T([1.2,.5,1.9],[4.2,.5,4.8],.26); T([4.2,.5,4.8],[6.4,.5,2.2],.2); cx(5.8,-.1,.9,7,1.1,2.1,pre); }
    else if (tipo==='rolo'){ cano(q(1.7,-1.1,.75),q(1.7,1.1,.75),.75,ferro,10,.75,23); cx(-2,-1,.7,.9,1,1.7,am); cx(-1.2,-.8,1.7,.2,.8,2.9,cf([60,78,92])); for (const v of [-1,.7]) cano(q(-1.5,v,.65),q(-1.5,v+.35,.65),.65,pre,9,.65,23); }
    else { cx(-3.4,-1.2,.9,1.2,1.2,2.3,tipo==='betao'?cinza:amE); cx(1.3,-1.15,.7,3.3,1.15,2.7,cf([236,238,236])); cx(2.9,-1,1.6,3.36,1,2.5,cf([44,58,70])); if (tipo==='betao') cano(q(-3,0,2.2),q(.9,0,2.8),1.25,cf([226,226,220]),10,.95,23); for (const u of [-2.6,-1.4,2.3]) for (const v of [-1.25,.95]) cano(q(u,v,.55),q(u,v+.3,.55),.55,pre,8,.55,23); } };

  // ---------- o anel que está subindo ----------
  const anelNovo=(k,p)=>{ const antes=PF[k], dep=monta(k,cresc.map((v,j)=>v+(ob.ad?.[j]||0))), A=antes?.reduce((s,t)=>s+t.n,0)||0, novo=dep.at(-1), sep=antes&&dep.length>antes.length, u=antes?.at(-1), t=sep?novo:{d:u?u.d+u.n*FD:D0,z:u?u.z+u.n*u.r:1.35,r:u?.r||.5,n:max(3,dep.reduce((s,q)=>s+q.n,0)-A)}, n=np(k), d1=t.d+t.n*FD, z1=t.z+t.n*t.r, q=(s,d,z)=>[...em(k,s,d),z], base=antes?topo(k,.5):{d:D0,z:0};
    for (let j=0;j<=n;j++){ const s=j/n; if (s>p*1.5+.12) break; cano(q(s,t.d,t.z-.7),q(s,d1,z1-.7),.3,ferro,5); cano(q(s,d1+.2,0),q(s,d1+.2,z1+.6),.34,ferro,6); const dm=mix(t.d,d1,.45), zm=mix(t.z,z1,.45)-.7; if (sep) cano(q(s,min(dm,base.d-.4),base.z-1),q(s,dm,zm),.24,ferro,5); cano(q(s,d1+.2,z1*.55),q(s,mix(t.d,d1,.75),mix(t.z,z1,.75)-.7),.16,ferro,4);
      const s2=(j+1)/n; if (j<n&&s2<=p*1.5+.12){ for (const f of [0,.5,1]) cano(q(s,mix(t.d,d1,f),mix(t.z,z1,f)-.6),q(s2,mix(t.d,d1,f),mix(t.z,z1,f)-.6),.14,ferro,4); for (const f of [.25,.5,.75]) cano(q(s,d1+.2,z1*f),q(s2,d1+.2,z1*f),.12,ferro,4); if (j%2===0) cano(q(s,d1+.2,z1*.5),q(s2,d1+.2,z1),.09,ferro,3); }
      // o piso das fileiras já colocado
      if (j<n&&s2<(p-.12)/.72){ const a=q(s,t.d,t.z), b=q(s2,t.d,t.z), c=q(s2,d1,z1), d=q(s,d1,z1); face(a,b,c,d,[.62,.62,.6],25,[s*compr(k,t.d),0,s2*compr(k,t.d),0,s2*compr(k,d1),t.n,s*compr(k,d1),t.n]); face(q(s,t.d,t.z-.9),q(s2,t.d,t.z-.9),b,a,cinza,0); }
      else if (j<n&&s2<=p*1.5+.12) face(q(s,t.d+.2,t.z+.1),q(s2,t.d+.2,t.z+.1),q(s2,t.d+.2,t.z+1.05),q(s,t.d+.2,t.z+1.05),laranja,24,[0,0,8,0,8,1,0,1]); } return {d:d1,z:z1}; };
  const mix=(a,b,t)=>a+(b-a)*t;

  if (ob){ const p=ob.p??.5; let lad=[0], top={d:Dt,z:Zt};
    if (ob.k==='amp'){ lad=[0,2,4,6].filter(k=>ob.ad?.[k/2]>0); for (const k of lad){ const t=anelNovo(k,p); if (p<.96) andaime(k,.02,.98,t.d+(PF[k]?max(1.4,rec-1.2):1.4),0,min(t.z,6+t.z*min(1,p*1.4)),p*1.2); quintal(k,.3,t.d+17,4); const L0=compr(k,t.d), lon=k%4===0; for (const s of lon&&L0>60?[.22,.8]:[.5]) guindaste(...em(k,s,t.d+(lon?13:12)),t.z+19+r()*7,r()*6.28,lon?44:40,s<.5?am:verm); } }
    else if (ob.k==='cob'){ const c=ob.m?.cob; lad=c===1?[0]:c===2?[4]:[0,2,4,6].filter(k=>PF[k]); if (c===5) for (let i=0;i<24;i++){ const a=i/24*2*PI, g=[0,1,2,3,4,5,6,7].filter(k=>PF[k]), k=g[floor(i/24*g.length)], s=i/24*g.length%1, b=beira(k,s,1), f=min(1,p*1.6-i/48); if (f>0) cano([b[0],b[1],b[2]+.6],[mix(b[0],CX,.62*f),mix(b[1],CY,.62*f),b[2]+.6+3.4*f],.32,ferro,5); } for (const k of lad.slice(0,3)){ const t=topo(k,.5); guindaste(...em(k,k===4?.25:.7,t.d+13),t.z+21+r()*6,r()*6.28,42,k%4?verm:am); quintal(k,.4,t.d+17,3); andaime(k,.3,.55,t.d+max(1.6,rec-1.2),0,t.z*.9,1); } }
    else if (ob.k==='fac'){ const n=8; for (let i=0;i<n;i++){ const k=i, meio=(k+.5)/8; if (!PF[k]||meio<p-.09) continue; const t=topo(k,.5); if (meio<p+.32){ B.em(2); andaime(k,.03,.97,t.d+rec+3.4,0,cimo(k,.5)*.96,1); B.em(0); } } const t=topo(0,.5); guindaste(...em(0,.75,t.d+16),t.z+17,r()*6.28,38); quintal(0,.3,t.d+18,4); quintal(2,.5,topo(PF[2]?2:0,.5).d+18,2); }
    else if (ob.k==='tel'){ const k=PF[2]?2:PF[6]?6:0, t=topo(k,.5), W=7; andaime(k,.5-W/compr(k,t.d),.5+W/compr(k,t.d),t.d-1.4,t.z+.4,t.z+9,0); guindaste(...em(k,.72,t.d+12),t.z+20,r()*6.28,36); }
    else if (ob.k==='cam'||ob.k==='luz'){ const t=topo(0,.5); andaime(0,.3,.7,t.d+max(1.6,rec-1.2),0,t.z*.8,.8); guindaste(...em(0,.8,t.d+13),t.z+18,r()*6.28,40); quintal(0,.4,t.d+17,3); }
    else if (ob.k==='gra'){ if (e.vazio) for (const [x,y,a,m] of [[22,20,.4,'rolo'],[70,44,2.2,'rolo'],[48,30,1.2,'cam']]) maquina(x,y,a,m); }
    else if (ob.k==='cad'){ B.em(0); for (let i=0;i<7;i++) bloco(8+i*13,-6.4,0,9.6+i*13,-5.2,1.2,vz(X.clube,.9),23); } }

  // ---------- o terreno do estádio novo ----------
  if (ct<1){
    // a terra batida quem pinta é o chão (relva, em cinema.js)
    // buracos das sapatas e montes de terra no começo
    if (ct<.5){ for (let k=0;k<8;k++) if (!PF[k]&&(k%2===0||e.f!=='Q')){ const n=max(2,round(np(k)*.6)); for (let j=0;j<n;j++) for (const d of [D0+3,D0+N*FD*.5,D0+N*FD]){ const q=em(k,(j+.5)/n,d); bloco(q[0]-1.1,q[1]-1.1,.1,q[0]+1.1,q[1]+1.1,.9,cinza,23); if (ct>.05) for (const [x,y] of [[-.6,-.6],[.6,-.6],[.6,.6],[-.6,.6]]) cano([q[0]+x,q[1]+y,.9],[q[0]+x,q[1]+y,2.4+r()],.05,cf([150,92,60]),3,.05,23); } } for (let i=0;i<9;i++) monte(CX+(r()-.5)*92,CY+(r()-.5)*56,2.2+r()*3,terra); }
    // colunas do lado que está subindo
    for (let k=0;k<8;k++){ if (e.f==='U'&&k===2||e.f==='Q'&&k&1||compr(k,D0+1)<2) continue; const f=sobe(k), T=PF[k], full=monta(k,cresc), u=full.at(-1), d1=u.d+u.n*FD, z1=u.z+u.n*u.r, n=np(k); if (f<=0||f>=1&&ct>.7+.2*(k+.5)/8) continue; const zv=T?topo(k,.5).z:2, dv=T?topo(k,.5).d:D0; for (let j=0;j<=n;j+=k&1?1:1){ const s=j/n, q=(d,z)=>[...em(k,s,d),z]; const za=min(z1,zv+7); for (const d of [mix(D0,d1,.55),d1]) if (d>dv-6||f>=1) cano(q(d+.4,0),q(d+.4,d>dv?za*(.8+.2*r()):za),.36,cinza,5,.36,23); if (j<n){ const s2=(j+1)/n; for (let z=4.2;z<za;z+=4.2){ const a=[...em(k,s,d1+.4),z], b=[...em(k,s2,d1+.4),z]; cano(a,b,.2,cinza,4,.2,23); } } } }
    B.em(0); if (ct>.05&&ct<.94){ const g=[[1,am],[5,verm],[7,am],[3,am]].slice(0,ct<.12||ct>.86?2:N>22?4:3), zM=max(24,(D0+N*FD)*.0+1.35+N*.72+22); for (const [k,c] of g) guindaste(...em(k,.5,D0+N*FD+11),zM+r()*8,r()*6.28,46,c); }
    if (ct<.9){ const l=[[24,18,.6,'escava'],[80,50,3.6,'escava'],[52,34,1.2,'cam'],[36,52,2.6,'betao'],[92,14,4.2,'cam'],[12,40,.2,'rolo']]; for (const [x,y,a,m] of l.slice(0,ct<.5?6:ct<.8?4:2)) maquina(x,y,a+r()*.6,m); }
    if (ct<.98){ quintal(0,.3,D0+N*FD+20,5); quintal(4,.6,D0+N*FD+20,4); quintal(6,.5,D0+N*FD+20,3); quintal(2,.5,D0+N*FD+20,3); }
  } }
return {canteiro};
})();
if (typeof module!=='undefined') module.exports=OBRA3;
