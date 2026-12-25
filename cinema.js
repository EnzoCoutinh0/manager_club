// Câmera de cinema: nas cenas de perto o quadro vai para uma folha à parte, junto com a distância de cada ponto. O fundo sai
// desfocado, a luz forte se espalha, a cor fica de transmissão, o corpo faz sombra nele mesmo e a grama ganha fios.
// Quem chama é visao.js. Aparelho que não acompanha perde primeiro os fios, depois o resto, e volta a desenhar direto.
'use strict';
// a cor do gramado num ponto, a mesma para o chão e para os fios. e: quanto a tela anda em metros a cada ponto; tr: terra, cl: cal
const RELVA=`uniform vec3 g0,g1,fora,terra,cal; uniform float corte,gasto;
 float fx(float d,float a){ return clamp((min(d+a*.5,.06)-max(d-a*.5,-.06))/a,0.,1.); }
 float li(float v,float a){ float f=abs(fract((v+.5)*.5)*2.-1.)-.5; return clamp(f/a+.5,0.,1.); }
 float ate(float v,float m,float a){ return clamp((m-v)/a+.5,0.,1.); }
 vec3 relva(vec2 w,vec2 e,float el,vec3 n1,vec3 n2,vec3 n3,out float tr,out float k){ float s;
  if(corte<.5) s=li(w.x/5.8333,e.x/5.8333); else if(corte<1.5){ float a=li(w.x/5.8333,e.x/5.8333), b=li(w.y/5.6667,e.y/5.6667); s=a+b-2.*a*b; } else if(corte<2.5) s=li(w.y/5.6667,e.y/5.6667); else if(corte<3.5) s=li((w.x+w.y)/5.8,(e.x+e.y)/5.8); else if(corte<4.5) s=li(length(w-vec2(52.5,34.))/4.6,el*1.3/4.6); else s=.5;
  // canteiro de obra: terra batida, depois nivelada, depois a grama nascendo
  if(corte>7.5){ vec3 b=corte<8.15?vec3(.588,.455,.322):vec3(.643,.518,.376); if(corte>8.5) b=mix(b,vec3(.42,.55,.27),step(-1.2,min(w.x,105.-w.x))*step(abs(w.y-34.),35.2)*(.62+.38*n3.b)); tr=0.; k=0.; return b*(.80+.40*n1.r)*(.86+.28*n2.b)*(.92+.16*n3.g); }
  float gr=.80+.40*n1.r; vec3 c=mix(g0,g1,s)*gr*(.93+.14*n2.b)*(.95+.1*n3.g); float X=min(w.x,105.-w.x), Y=abs(w.y-34.);
  float dentro=step(-1.2,X)*step(Y,35.2); c=mix(fora*gr*(.94+.12*n2.b),c,dentro);
  float g=0.; g=max(g,1.-length(vec2((X-3.)/4.4,Y/5.2))); g=max(g,(1.-length(vec2((X-11.)/1.7,Y/1.9)))*1.1); g=max(g,(1.-length(vec2((w.x-52.5)/3.2,Y/3.2)))*.6); tr=clamp((g*gasto*2.1-n3.g*.55-n1.g*.35)*2.2,0.,.8)*dentro; c=mix(c,terra*(.82+.36*n1.r),tr);
  k=0.; k=max(k,fx(X,e.x)*ate(Y,34.06,e.y)); k=max(k,fx(Y-34.,e.y)*ate(-X,.06,e.x)); k=max(k,fx(w.x-52.5,e.x)*ate(Y,34.06,e.y)); k=max(k,fx(X-16.5,e.x)*ate(Y,20.22,e.y)); k=max(k,fx(X-5.5,e.x)*ate(Y,9.22,e.y)); k=max(k,fx(Y-20.16,e.y)*ate(X,16.56,e.x)*ate(-X,.06,e.x)); k=max(k,fx(Y-9.16,e.y)*ate(X,5.56,e.x)*ate(-X,.06,e.x));
  k=max(k,fx(length(vec2(w.x-52.5,Y))-9.15,el)); k=max(k,fx(length(vec2(X-11.,Y))-9.15,el)*ate(-X,-16.5,e.x)); k=max(k,fx(length(vec2(X,34.-Y))-1.,el)*step(0.,X)*step(Y,34.)); k=max(k,ate(length(vec2(X-11.,Y)),.11,el)*step(length(e),1.)); k=max(k,ate(length(vec2(w.x-52.5,Y)),.11,el)*step(length(e),1.));
  return mix(c,cal*(.84+.22*n1.r),k*(.82+.18*n3.g)); }
`;
const novoCINEMA=AJ=>{
const {usa,val,SH,cam}=AJ, {min,max,abs,tan,hypot,round,sqrt}=Math, cl=(x,a,b)=>x<a?a:x>b?b:x;
let F=null, quebrou=false, nivel=2, foco=0, antes=null, tufos=null, SV=new Float32Array(16), lento=0;
const N=.12, LONGE=2600, SM=1024, TF=13000, LADO=14;
const quad=`in vec2 q; out vec2 z; void main(){ z=q*.5+.5; gl_Position=vec4(q,0.,1.); }`;
// o círculo de confusão, de 0 a 1 do maior raio. lente: [distância do foco, abertura, folga em metros]
const LENTE=`uniform vec3 lente; float dist(sampler2D t,vec2 u){ float d=texture(t,u).r*2.-1.; return ${(2*N*LONGE).toFixed(3)}/(${(LONGE+N).toFixed(3)}-d*${(LONGE-N).toFixed(3)}); }
 float borra(float d){ return clamp(max(0.,abs(d-lente.x)-lente.z)/max(d,.2)*lente.y,0.,1.); }
`;
Object.assign(SH,{
 // quanto de cada ponto da tela é coberto pelo que está no foco: um plano na distância onde o desfoque começa, testado em cada amostra
 cobre:[`in vec2 q; uniform float fundo; void main(){ gl_Position=vec4(q,fundo,1.); }`,`out vec4 o; uniform float v; void main(){ o=vec4(v); }`],
 // a folha pela metade: cor sem misturar quem está no foco com o fundo, e à parte só o que brilha
 foc:[quad,`in vec2 z; layout(location=0) out vec4 o; layout(location=1) out vec4 l; uniform sampler2D tc,td; uniform vec2 px; uniform float lim; ${LENTE}
 void main(){ vec3 s=vec3(0.), b=vec3(0.); float n=0., m=0.; for(int i=0;i<4;i++){ vec2 u=z+(vec2(float(i&1),float(i>>1))-.5)*px; vec4 a=texture(tc,u); vec3 c=a.rgb; float q=borra(dist(td,u)), w=.002+q*step(.49,abs(a.a-.5)); s+=c*w; n+=w; m+=q*w; float y=dot(c,vec3(.3,.59,.11)); b+=c*smoothstep(lim,1.,y); } o=vec4(s/n,m/n); l=vec4(b*.25,1.); }`],
 // o desfoque: cada ponto junta os vizinhos cujo círculo chega até ele
 bor:[quad,`in vec2 z; out vec4 o; uniform sampler2D tx; uniform vec2 px; uniform float rm; void main(){ vec4 c=texture(tx,z); vec3 s=c.rgb; float n=1., nv=smoothstep(.15,.6,c.a); for(int i=1;i<27;i++){ float f=float(i), r=sqrt(f/26.)*rm, a=f*2.39996323; vec4 q=textureLod(tx,z+vec2(cos(a),sin(a))*r*px,nv); float w=smoothstep(r-1.2,r+.8,q.a*rm)*(.7+.9*dot(q.rgb,q.rgb)*.33); s+=q.rgb*w; n+=w; } o=vec4(s/n,c.a); }`],
 // junta tudo na tela: nitidez, brilho em volta das luzes, contraste, cor e canto mais escuro
 fim:[quad,`in vec2 z; out vec4 o; uniform sampler2D tc,td,tb,tl; uniform float luz,vin,asp; ${LENTE}
 void main(){ vec4 A=texture(tc,z); vec3 c=A.rgb, b=vec3(0.); vec2 p1=1./vec2(textureSize(tc,0)); for(int i=0;i<4;i++) b+=texture(tb,z+(vec2(float(i&1),float(i>>1))-.5)*p1*3.).rgb*.25; float q=borra(dist(td,z));
  // na beirada, metade do ponto é de quem está no foco e metade do fundo: a cor de cada um vem do vizinho e o fundo entra já desfocado
  if(A.a>.004&&A.a<.996){ vec2 u=z, v=z; float hi=A.a, lo=A.a; for(int i=0;i<8;i++){ int j=i<4?i:i+1; vec2 d=z+vec2(float(j%3)-1.,float(j/3)-1.)*p1; float n=texture(tc,d).a; if(n>hi){ hi=n; u=d; } if(n<lo){ lo=n; v=d; } } c=mix(mix(texture(tc,v).rgb,b,smoothstep(.06,.34,borra(dist(td,v)))),texture(tc,u).rgb,A.a); }
  else c=mix(c,b,smoothstep(.06,.34,q)); vec3 l=vec3(0.); for(int i=0;i<4;i++){ vec2 p=(vec2(float(i&1),float(i>>1))-.5)*.006*vec2(1./asp,1.); l+=textureLod(tl,z+p,1.5).rgb*.3+textureLod(tl,z+p*3.,3.).rgb*.4+textureLod(tl,z+p*8.,4.6).rgb*.55; } c+=l*.25*luz;
  c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.16); float y=dot(c,vec3(.3,.59,.11)); c=mix(vec3(y),c,1.07); vec2 v=(z-.5)*vec2(min(1.2,asp),1.); c*=1.-vin*smoothstep(.32,.95,length(v)); o=vec4(c,1.); }`],
 // a distância de cada boneco até a luz
 prof:[`in vec3 p; in vec2 b,j; uniform mat4 SV; uniform vec4 O[69]; void main(){ int i=int(b.x+.5)*3, k=int(b.y+.5)*3; vec4 a=vec4(p,1.); gl_Position=SV*vec4(mix(vec3(dot(O[i],a),dot(O[i+1],a),dot(O[i+2],a)),vec3(dot(O[k],a),dot(O[k+1],a),dot(O[k+2],a)),j.x),1.); }`,`void main(){}`],
 // o boneco de perto: a luz bate de um lado, o corpo se faz sombra e a pele e o pano têm um brilho leve
 bonc:[`in vec3 p,n; in vec2 u,b,j; uniform mat4 V,SV; uniform vec4 O[69]; out vec3 N,w,z,sc; void main(){ int i=int(b.x+.5)*3, k=int(b.y+.5)*3; vec4 a=vec4(p,1.), A=mix(O[i],O[k],j.x), B=mix(O[i+1],O[k+1],j.x), D=mix(O[i+2],O[k+2],j.x); w=vec3(dot(A,a),dot(B,a),dot(D,a)); N=vec3(dot(A.xyz,n),dot(B.xyz,n),dot(D.xyz,n)); z=vec3(u,1.-j.y); vec4 s=SV*vec4(w+normalize(N)*.014,1.); sc=s.xyz*.5+.5; gl_Position=V*vec4(w,1.); }`,
 `in vec3 N,w,z,sc; out vec4 o; uniform sampler2D tx; uniform highp sampler2DShadow sm; uniform vec3 tom,sol,C,ceu,quente; uniform float noite,som,bri,vis; void main(){ if(vis<.99&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>vis) discard; vec4 c=texture(tx,z.xy); if(c.a<.5) discard; c.rgb*=z.z/c.a; vec3 n=normalize(N), E=normalize(C-w);
  float lz=0.; for(int i=0;i<8;i++){ float g=float(i)*2.39996+fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*.8, r=sqrt((float(i)+.5)/8.)*${(2.3/SM).toFixed(6)}; lz+=texture(sm,vec3(sc.xy+vec2(cos(g),sin(g))*r,sc.z-.0009)); } lz*=.125; vec2 bd=abs(sc.xy-.5); lz=mix(lz,1.,smoothstep(.44,.5,max(bd.x,bd.y)));
  float d=dot(n,sol), a=smoothstep(-.18,.8,d)*mix(.12,1.,lz)*(1.-som*.72), h=n.z*.5+.5, e=max(0.,dot(n,E)); vec3 H=normalize(E+sol); float f=pow(1.-e,4.);
  vec3 q=c.rgb*((.43+.17*h+.08*e+.05*som)*mix(vec3(.95,.985,1.07),vec3(1.),noite)+mix(.52,.44,noite)*a*quente)+ceu*(c.rgb*.16+.02)*f*(.35+.65*h)+quente*(pow(max(0.,dot(n,H)),26.)*.10*a+bri*pow(max(0.,dot(n,H)),60.)*.34*a); q=mix(q,.8+.2*(1.-exp((.8-q)/.2)),step(.8,q)); o=vec4(q*tom*(1.-som*.12),1.); }`],
 // fios de grama: moitas que se repetem em volta da câmera. K: [centro x, centro y, lado do quadro, raio]
 fio:[`in vec2 q; in vec3 c,p; uniform mat4 V,SV; uniform vec4 K; uniform float t,ve,noite,sa,sb; uniform vec3 tom,ceu; uniform sampler2D ru; uniform highp sampler2DShadow sm; out vec3 cor; ${RELVA}
 void main(){ vec2 b=K.xy+(fract((p.xy*K.z-K.xy)/K.z+.5)-.5)*K.z, w=b+c.xy; float d=distance(b,K.xy), s=1.-smoothstep(K.w*.55,K.w,d), tr,k, r=fract(p.z*91.7+c.z*3.1); vec3 n1=textureLod(ru,w*.47,2.5).rgb, n2=textureLod(ru,w*.053+.31,0.).rgb, n3=textureLod(ru,w.yx*.171+.77,1.).rgb; vec3 z=relva(w,vec2(.012),.012,n1,n2,n3,tr,k);
  if(sa>-900.) z*=1.-.27*smoothstep(-.2,.2,w.y-sa-w.x*sb); if(noite>.5){ vec2 v=(w-vec2(52.5,34.))/vec2(52.5,34.); z*=1.-min(.62,(v.y*v.y*.09+v.x*v.x*.1)*.95); }
  float h=(.020+.020*r)*s*(1.-.75*tr), a=c.z*6.2832+p.z*17.; vec2 f=vec2(cos(a),sin(a)); float inc=(.35+.5*fract(r*7.3))*h+sin(t*1.9+w.x*.8+w.y*.5)*ve*h; vec3 P=vec3(w+vec2(-f.y,f.x)*q.x*.0034*(1.-q.y*.8)+f*inc*q.y*q.y,h*q.y);
  vec4 l=SV*vec4(w,.02,1.); vec3 m=l.xyz*.5+.5; float lz=max(abs(m.x-.5),abs(m.y-.5))>.49?1.:texture(sm,vec3(m.xy,m.z-.001)); cor=z*tom*(.86+(.16+.30*r)*q.y)*mix(noite>.5?.86:.68,1.,lz); gl_Position=V*vec4(P,1.); if(s<.02) gl_Position=vec4(2.,2.,2.,1.); }`,
 `in vec3 cor; out vec4 o; void main(){ o=vec4(cor,1.); }`]});
const folha=(gl,w,h,f,o={})=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D,t); gl.texStorage2D(gl.TEXTURE_2D,o.n||1,f,w,h); const r=o.perto?gl.NEAREST:gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.n>1?gl.LINEAR_MIPMAP_LINEAR:r); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,r); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return t; };
function solta(){ const gl=AJ.gl; if (F&&gl){ for (const t of [F.tc,F.td,F.th,F.tl,F.tb]) gl.deleteTexture(t); for (const r of [F.rc,F.rd]) gl.deleteRenderbuffer(r); for (const f of [F.fm,F.fr,F.fh,F.fb]) gl.deleteFramebuffer(f); } F=null; }
function fecha(){ F=null; tufos=null; sombra=null; antes=null; quebrou=false; }
// as folhas do tamanho da tela: a cena com quatro amostras por ponto, a cena pronta com a distância, e as duas pela metade
function prepara(W,H){ const gl=AJ.gl; if (F&&F.W===W&&F.H===H) return F; solta(); const w=max(2,W>>1), h=max(2,H>>1), f={W,H,w,h}, B=gl.FRAMEBUFFER, liga=(l,d)=>{ const fb=gl.createFramebuffer(); gl.bindFramebuffer(B,fb); l.forEach((t,i)=>gl.framebufferTexture2D(B,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0)); if (d) gl.framebufferTexture2D(B,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,d,0); if (l.length>1) gl.drawBuffers(l.map((_,i)=>gl.COLOR_ATTACHMENT0+i)); if (gl.checkFramebufferStatus(B)!==gl.FRAMEBUFFER_COMPLETE) quebrou=true; return fb; };
  while (gl.getError()); const am=min(4,gl.getParameter(gl.MAX_SAMPLES)), rb=(ft,at)=>{ const r=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,am,ft,W,H); gl.framebufferRenderbuffer(B,at,gl.RENDERBUFFER,r); return r; };
  f.fm=gl.createFramebuffer(); gl.bindFramebuffer(B,f.fm); f.rc=rb(gl.RGBA8,gl.COLOR_ATTACHMENT0); f.rd=rb(gl.DEPTH24_STENCIL8,gl.DEPTH_STENCIL_ATTACHMENT); if (gl.checkFramebufferStatus(B)!==gl.FRAMEBUFFER_COMPLETE) quebrou=true;
  f.tc=folha(gl,W,H,gl.RGBA8); f.td=folha(gl,W,H,gl.DEPTH24_STENCIL8,{perto:1}); f.fr=liga([f.tc],f.td); f.th=folha(gl,w,h,gl.RGBA8,{n:2}); f.tl=folha(gl,w,h,gl.RGBA8,{n:max(1,min(7,Math.floor(Math.log2(max(w,h)))+1))}); f.fh=liga([f.th,f.tl]); f.tb=folha(gl,w,h,gl.RGBA8); f.fb=liga([f.tb]); if (gl.getError()) quebrou=true; gl.bindFramebuffer(B,null); return F=f; }
// a sombra do corpo nele mesmo: só quem está perto do foco entra no desenho visto da luz. l: a lista de visao.js
let sombra=null;
function luz(sol,P,r,l,sombras){ const gl=AJ.gl; if (!sombra){ const t=folha(gl,SM,SM,gl.DEPTH_COMPONENT24); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL); const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) quebrou=true; sombra={t,f}; }
  const n=hypot(...sol)||1, z=sol.map(v=>v/n), h=hypot(z[0],z[1]), a=h>.02?[-z[1]/h,z[0]/h,0]:[1,0,0], b=[z[1]*a[2]-z[2]*a[1],z[2]*a[0]-z[0]*a[2],z[0]*a[1]-z[1]*a[0]], D=12, dt=v=>v[0]*P[0]+v[1]*P[1]+v[2]*P[2]; [a.map(v=>v/r).concat(-dt(a)/r),b.map(v=>v/r).concat(-dt(b)/r),z.map(v=>-v/D).concat(dt(z)/D),[0,0,0,1]].forEach((L,i)=>L.forEach((v,j)=>SV[j*4+i]=v));
  gl.bindFramebuffer(gl.FRAMEBUFFER,sombra.f); gl.viewport(0,0,SM,SM); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5,2); const g=usa('prof',{SV}); let k=0;
  for (const [f,o,,x,y] of l){ if (hypot(x-P[0],y-P[1])>r+2.2) continue; k++; gl.uniform4fv(g.u.O[0],o); gl.bindVertexArray(f.vao); gl.drawElements(gl.TRIANGLES,f.n0,gl.UNSIGNED_SHORT,0); } for (const s of sombras||[]){ gl.uniform4fv(g.u.O[0],s.k); gl.bindVertexArray(s.f.vao); gl.drawElements(gl.TRIANGLES,s.f.n,gl.UNSIGNED_SHORT,0); } gl.disable(gl.POLYGON_OFFSET_FILL); return k; }
// o foco fica em quem está mais perto do meio da tela. Num corte de câmera ele já nasce no lugar; andando, acompanha devagar
function acha(l,dt,ponto){ let m=1e9, d=0, P=null; const ver=(x,y,z,peso)=>{ const q=[x-cam.x,y-cam.y,z-cam.z], k=q[0]*cam.f[0]+q[1]*cam.f[1]+q[2]*cam.f[2]; if (k<.35) return; const X=(q[0]*cam.r[0]+q[1]*cam.r[1]+q[2]*cam.r[2])*cam.ax/k, Y=(q[0]*cam.u[0]+q[1]*cam.u[1]+q[2]*cam.u[2])*cam.ay/k, n=hypot(X,max(0,abs(Y)-.45))+k*.012+peso; if (abs(X)<1.1&&n<m){ m=n; d=k; P=[x,y,z]; } };
  if (ponto) ver(...ponto,0); if (!P) for (const q of l) if (q[5]) ver(q[3],q[4],1.35,0); if (!P){ d=30; P=[cam.x+cam.f[0]*8,cam.y+cam.f[1]*8,1]; } const c=[cam.x,cam.y,cam.th], corte=!antes||hypot(c[0]-antes[0],c[1]-antes[1])>1.2||abs(c[2]-antes[2])>.5; antes=c; foco=corte||!dt?d:foco+(d-foco)*min(1,dt*5); return P; }
// a lente: quanto mais fechada a câmera e mais perto o assunto, mais o fundo se desfaz. Devolve [foco, abertura em partes da altura, folga]
const lente=k=>{ const ab=cl(.0031/tan(cam.fov/2),.004,.021)*cl(6.5/max(1,foco),0,1.15)*k; return [foco,ab,.35+foco*.045]; };
// começa: devolve a folha onde a cena deve ser desenhada, ou nada quando o aparelho não dá conta
function comeca(W,H){ if (quebrou||!nivel) return null; const f=prepara(W,H); return quebrou?(solta(),null):f.fm; }
function termina(op){ const gl=AJ.gl, f=F, k=op.lente||lente(op.borra??1), RM=.021, tq=(n,t)=>{ gl.activeTexture(gl.TEXTURE0+n); gl.bindTexture(gl.TEXTURE_2D,t); }, tudo=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4), L=[k[0],k[1]/RM,k[2]], d1=L[1]>.061?(L[0]+L[2])/(1-.06/L[1]):1e9; gl.bindFramebuffer(gl.FRAMEBUFFER,f.fm); gl.viewport(0,0,f.W,f.H); gl.bindVertexArray(op.quad); gl.colorMask(false,false,false,true); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); usa('cobre',{fundo:0,v:1}); tudo(); if (d1<LONGE*.9){ gl.depthFunc(gl.LESS); usa('cobre',{fundo:(LONGE+N-2*N*LONGE/d1)/(LONGE-N),v:0}); tudo(); }
  gl.colorMask(true,true,true,true); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f.fm); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f.fr); gl.blitFramebuffer(0,0,f.W,f.H,0,0,f.W,f.H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST); gl.invalidateFramebuffer?.(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.bindVertexArray(op.quad); tq(4,f.tc); tq(5,f.td); gl.bindFramebuffer(gl.FRAMEBUFFER,f.fh); gl.viewport(0,0,f.w,f.h); usa('foc',{tc:4,td:5,px:[1/f.W,1/f.H],lente:L,lim:op.noite?.80:.90}); tudo(); tq(6,f.tl); gl.generateMipmap(gl.TEXTURE_2D);
  if (k[1]>0){ tq(3,f.th); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER,f.fb); usa('bor',{tx:3,px:[1/f.w,1/f.h],rm:RM*f.h}); tudo(); } gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,f.W,f.H); tq(3,f.tb); usa('fim',{tc:4,td:5,tb:3,tl:6,lente:L,luz:op.noite?.55:.3,vin:op.vin??.2,asp:f.W/f.H}); tudo(); gl.enable(gl.DEPTH_TEST); }
// os fios em volta do assunto. chao: as mesmas cores e linhas do gramado
function grama(chao,P,t,ve){ const gl=AJ.gl; if (nivel<2) return; if (!tufos){ const v=[], r=(()=>{ let s=7; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; })(); for (let k=0;k<7;k++){ const x=(r()-.5)*.11,y=(r()-.5)*.11,a=r(); for (const [i,j] of [[-1,0],[1,0],[0,1]]) v.push(i,j,x,y,a); } const m=AJ.malhaGL(new Float32Array(v),null,5,[['q',2,0],['c',3,2]]), g=new Float32Array(TF*3); for (let i=0;i<g.length;i++) g[i]=r(); const vb=gl.createBuffer(); gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,g,gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0); gl.vertexAttribDivisor(1,1); gl.bindVertexArray(null); tufos=m; }
  usa('fio',{...chao,SV,K:[P[0],P[1],LADO,LADO*.5],t,ve,sm:5,ru:0}); gl.bindVertexArray(tufos.vao); gl.drawArraysInstanced(gl.TRIANGLES,0,tufos.n,TF); }
// o aparelho não acompanhou: tira os fios, depois a folha à parte. Devolve verdadeiro se ainda havia o que tirar
function alivia(){ if (!nivel) return false; nivel--; if (!nivel) solta(); return true; }
return {comeca,termina,luz,acha,grama,alivia,fecha,SV,get F(){ return F; },get sm(){ return sombra?.t; },get foco(){ return foco; },get nivel(){ return nivel; },set nivel(v){ nivel=v; }};
};
if (typeof module!=='undefined') module.exports={novoCINEMA,RELVA};
