// Retratos desenhados: um rosto em 104 por 104 pontos, montado a partir da aparência de cada pessoa.
// Serve para quem não tem foto livre, veste a cabeça do boneco de perto e usa os mesmos códigos de pele, cabelo e barba dele.
'use strict';
const ROSTO=(()=>{
// as medidas do rosto estão numa grade de 52; cada unidade vale 2 pontos do desenho
let T=104, E=2; const {abs,min,max,sqrt,pow,floor,round,sin,cos,exp,hypot,PI}=Math;
const rgb=x=>{ const n=parseInt(x,16); return [n>>16,n>>8&255,n&255]; }, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t], cl=v=>v<0?0:v>255?255:v|0, pac=c=>(255<<24|cl(c[2])<<16|cl(c[1])<<8|cl(c[0]))>>>0, lum=c=>.299*c[0]+.587*c[1]+.114*c[2], lim=(v,a,b)=>v<a?a:v>b?b:v;
// oito tons de pele e nove cores de cabelo, os mesmos do boneco
const PELE=['f7d8bd','f0c6a0','e3b088','cd9468','b0784c','8c5a38','6b422a','4c2e1f'].map(rgb);
const CAB=['17110e','33221a','5a3a22','8a5f36','c79a55','ead9a8','8f8d8b','dcdad5','a8461e'].map(rgb);
const OLHO=['2a1a10','4a2e18','6b5a2a','3f6a4a','4a7aa6','7f94a3'].map(rgb);
function semente(s){ let x=2166136261; for (const c of String(s)) x=Math.imul(x^c.charCodeAt(0),16777619)>>>0; return n=>{ x=Math.imul(x^x>>>13,1540483477)>>>0; return (x>>>8)%n; }; }
const ruido=(x,y,s)=>{ let h=Math.imul(x*374761393+y*668265263+s*982451653|0,1274126177); h^=h>>>13; h=Math.imul(h,1103515245); return ((h^h>>>16)>>>0)/4294967296; };
// o mesmo ruído, contínuo: vira fio de cabelo, cacho e pele sem mancha
function onda(x,y,s){ const a=floor(x), b=floor(y); let u=x-a, w=y-b; u=u*u*(3-2*u); w=w*w*(3-2*w); return (ruido(a,b,s)*(1-u)+ruido(a+1,b,s)*u)*(1-w)+(ruido(a,b+1,s)*(1-u)+ruido(a+1,b+1,s)*u)*w; }
// queixos: expoentes da curva do maxilar e largura do rosto
const QUEIXO=[[2.3,.55,11.2],[3.2,.5,11.3],[1.8,.66,11],[2.5,.5,11.9],[2.1,.62,10.5],[2.9,.52,10.8]], NARIZ=[[1.5,29.9],[1.95,30.1],[1.6,30.7],[2.05,30.8]];
const yT=7.6, yM=22, yJ=29.5;
function contorno(fx){ const [ea,eb,LW]=QUEIXO[fx%6||0], yQ=38.6+(fx===4?.8:fx===3?-.6:0); return y=>y<yT||y>yQ?-1:y<=yM?LW*sqrt(max(0,1-pow((yM-y)/(yM-yT),2.15))):y<=yJ?LW-(y-yM)*.06:(LW-.45)*pow(max(0,1-pow((y-yJ)/(yQ-yJ),ea)),eb); }

// ---------- relevo ----------
// a luz de cada ponto sai do relevo do rosto (testa, olhos fundos, nariz, maçãs, lábios e queixo). Só depende do formato, então fica guardada
const relevos=new Map();
function relevo(fx,nz,plano){ const id=T*1000+fx*8+nz*2+(plano?1:0); let R=relevos.get(id); if (R) return R; const hw=contorno(fx), LW=QUEIXO[fx%6||0][2], [nl,ny]=NARIZ[nz%4||0], G=(a,b)=>exp(-(a*a+b*b)), M=T/2, z=new Float32Array((M+1)*T); R=new Float32Array(T*T);
  for (let j=0;j<T;j++) for (let i=0;i<=M;i++){ const X=(i+.5)/E, Y=(j+.5)/E, w=max(.5,hw(Y)); let h=plano?0:12.5*sqrt(max(0,1-pow(X/(LW+1.4),2)-pow((Y-23.5)/19.5,2)))+2.2*sqrt(max(0,1-pow(min(1,X/w),4)));
    const po=lim((Y-20.5)/(ny-21.5),0,1), na=lim((Y-19)/4,0,1); h+=(.55*na+1.6*po)*exp(-pow(X/(1.15+.3*po),2))*(Y<ny+.4?1:max(0,1-(Y-ny-.4)*1.3)); h+=1.1*G(X/1.5,(Y-ny+.3)/1.3)+.8*G((X-nl)/.75,(Y-ny-.1)/.8);
    h+=-1.35*G((X-5.1)/2.8,(Y-23.6)/2)+.75*G((X-4.9)/3.3,(Y-20.2)/1.3)+.95*G((X-6.9)/2.3,(Y-28)/2)-.7*G((X-7.3)/2,(Y-32.4)/2.2)+.5*G(X/6,(Y-13.5)/3.4);
    h+=.75*G(X/3.3,(Y-33.6)/1.35)-.75*G(X/2.4,(Y-35.7)/.75)+.95*G(X/2.6,(Y-37.2)/1.4)-.2*G(X/.6,(Y-31.9)/.8); const t=lim((Y-30.4)/3.6,0,1); h-=.4*exp(-pow((X-2.7-1.9*t)/.55,2))*(Y>30&&Y<35?1:0); z[j*(M+1)+i]=h; }
  const alt=(i,j)=>{ j=lim(j,0,T-1); return z[j*(M+1)+(i>=M?i-M:M-1-i)]; };
  for (let j=0;j<T;j++) for (let i=0;i<T;i++){ const a=i>0?i-1:0,b=i<T-1?i+1:T-1, dx=(alt(b,j)-alt(a,j))*E/2, dy=(alt(i,j+1)-alt(i,j-1))*E/2, n=sqrt(dx*dx+dy*dy+1); R[j*T+i]=(.42*dx+.42*dy+.8)/n; }
  relevos.set(id,R); return R; }

// corte: t topo, l lados, h altura da testa, x textura (0 liso, 1 cacho, 2 para trás, 3 raspado, 4 gomos, 5 tranças), c até onde descem as costeletas,
// d lados raspados, f topete, p repartido, j franja, e entradas, m moicano, g brilho de gomalina
const CORTE=[{t:2,l:.9,h:14.4,x:0,c:24},{t:.5,l:.2,h:13.6,x:3,c:22},{t:5.2,l:.8,h:13.4,x:2,c:23,f:2},{t:5.6,l:0,h:14,x:2,c:14,m:1},{t:2.8,l:2.8,h:13,x:0,c:46},{t:0,x:1},{t:1.6,l:.6,h:12.6,x:2,c:22},null,{t:3,l:1.1,h:14.6,x:0,c:24,p:1},{t:4,l:2.4,h:15.4,x:1,c:25},{t:-9,l:.9,h:0,x:0,c:24},{t:1.6,l:.8,h:12.6,x:2,c:23},{t:2.8,l:2.7,h:14,x:0,c:34},{t:4.6,l:.4,h:14.6,x:1,c:22,d:1},{t:3.4,l:.4,h:13.8,x:2,c:22,d:1,f:1},{t:3,l:2.6,h:14.2,x:4,c:38},{t:1,l:.4,h:12.8,x:5,c:22},{t:3,l:1.8,h:12.4,x:2,c:29},{t:2.6,l:1.3,h:19,x:0,c:25,j:1},{t:1.6,l:.8,h:14.2,x:0,c:24,e:1},{t:3.4,l:.4,h:14.2,x:4,c:22,d:1},{t:.5,l:.2,h:13.6,x:3,c:22},{t:1.5,l:.7,h:13,x:2,c:24.5,e:.42,g:1}];
// a camisa e o fundo são os mesmos para o clube inteiro: ficam guardados
const guardado=new Map(), guarda=(id,f)=>{ let q=guardado.get(id); if (!q){ if (guardado.size>90) guardado.clear(); guardado.set(id,q=f()); } return q; };
const camisa=(k,nw)=>guarda(['c',k.a,k.b,k.des||0,nw].join(),()=>{ const px=new Uint32Array(T*T), camA=rgb(k.a), camB=rgb(k.b||k.a), d=k.des; for (let j=80;j<T;j++) for (let i=0;i<T;i++){ const X=(i+.5)/E-26, Y=(j+.5)/E, A=abs(X), om=42.6+(A>nw?pow(A-nw,1.18)*.27:0), go=45.6-pow(A/8.2,2)*3.2; if (Y<=om||A<=8.2&&Y<=go) continue;
    let c=camA; const n=floor((X+30)/4.2); if (d===1||d===6) c=n%2?camB:camA; else if (d===2||d===5) c=floor(Y/3.4)%2?camB:camA; else if (d===3) c=X<0?camA:camB; else if (d===4&&A<3) c=camB;
    const l=.12+.3*(onda(X*.35+Y*.22,Y*.12,9)-.5)+(X<0?.1+X*.004:-X*.014)-(Y-om<1.1?-.12:0); c=l>0?mix(c,[255,255,255],min(.3,l*.55)):mix(c,[0,0,14],min(.5,-l*1.05)); if (A<9.7&&Y<go+2.1) c=mix(camB,Y>go+1.5?[0,0,14]:[255,255,255],Y>go+1.5?.28:X>4?0:.1); px[j*T+i]=pac(c); } return px; });
const fundo=(k,cor)=>guarda(['f',k.a,cor||''].join(),()=>{ const px=new Uint32Array(T*T), camA=rgb(k.a), f0=cor?rgb(cor):mix(mix(camA,[214,222,217],.62),[255,255,255],lum(camA)<70?.1:0), f1=mix(f0,[40,60,54],.18); for (let y=0;y<T;y++) for (let x=0;x<T;x++) px[y*T+x]=pac(mix(f0,f1,lim(y/T*.9+hypot(x/T-.42,y/T-.36)*.35-.12,0,1))); return px; });
// cachos: cada ponto olha o centro do cacho mais perto. Devolve de 0 (entre dois) a 1 (no alto do cacho)
function cacho(x,y,s){ const a=floor(x), b=floor(y); let d=9; for (let j=b-1;j<=b+1;j++) for (let i=a-1;i<=a+1;i++){ const u=i+.2+.6*ruido(i,j,s)-x, w=j+.2+.6*ruido(j,i,s+3)-y, q=u*u+w*w; if (q<d) d=q; } return max(0,1-sqrt(d)*1.25); }

// v: pe, ca, es, ba, ol (olho), so (sobrancelha 0 a 2), fx (rosto), nz, bo, fa (faixa), oc (óculos), id (semente dos detalhes). k: uniforme {a,b,des}
// o: limpo (sem fundo), semCamisa, fundo, mapa (para vestir o boneco), dorme (olhos fechados), fala (boca aberta, de 0 a 1), humor (r sorri, b bravo, t triste, d dúvida)
// fino: o dobro de pontos, para o rosto visto de perto. de: um mapa já pronto, para refazer só os traços que mudam com a expressão
function desenha(v,k,o={}){ if (!o.fino) return risca(v,k,o); T=208; E=4; try { return risca(v,k,o); } finally { T=104; E=2; } }
function risca(v,k={a:'8a968f',b:'5d6963'},o={}){
  const px=new Uint32Array(T*T), P=v.corP||PELE[v.pe]||PELE[2], H=v.corH||CAB[v.ca]||CAB[0], HB=v.cb!=null&&CAB[v.cb]||H, fx=v.fx%6||0, LW=QUEIXO[fx][2], sd=v.id||1, escura=v.pe>=5, est=v.es, hw=contorno(fx), B=CORTE[est], [nl,ny]=NARIZ[v.nz%4||0];
  const claro=[255,243,224], sombra=v.pe>=5?[26,8,14]:[112,42,40], RP=[mix(P,claro,escura?.27:.5),mix(P,claro,escura?.17:.3),mix(P,claro,escura?.08:.13),P,mix(P,sombra,.11),mix(P,sombra,.23),mix(P,sombra,.37),mix(P,sombra,.52),mix(P,sombra,.68)];
  const passa=(R,q)=>{ const n=R.length-1, x=lim(q,0,n), a=min(n-1,floor(x)); return mix(R[a],R[a+1],x-a); }, RPp=RP.map(pac), pele=o.fino?l=>passa(RP,(.98-l)*8.6):l=>RP[lim(round((.98-l)*8.6),0,8)], peleP=o.fino?l=>pac(pele(l)):l=>RPp[l>.98?0:l<.05?8:round((.98-l)*8.6)], preto=lum(H)<40, RC=[mix(H,[255,238,214],preto?.34:.42),mix(H,[255,238,214],preto?.21:.24),mix(H,[255,238,214],preto?.1:.1),H,mix(H,[6,3,8],.24),mix(H,[6,3,8],.46),mix(H,[4,2,6],.66)], fio=o.fino?l=>passa(RC,(1-l)*6):l=>RC[lim(round((1-l)*6),0,6)];
  const pinta=(i,c)=>{ px[i]=pac(c); }, por=(i,c,t)=>{ const q=px[i]; px[i]=pac(mix([q&255,q>>8&255,q>>16&255],c,t)); }, luz=(nx,n)=>{ const nz=sqrt(max(0,1-nx*nx-n*n)); return -.46*nx-.42*n+.78*nz; };
  const todo=(y0,y1,x0,x1,f)=>{ const j1=min(T,y1*E), i0=max(0,floor((x0+26)*E)), i1=min(T,(x1+26)*E); for (let j=max(0,floor(y0*E));j<j1;j++) for (let i=i0;i<i1;i++) f((i+.5)/E-26,(j+.5)/E,j*T+i,i,j); };
  const larg=new Float32Array(T); for (let j=0;j<T;j++) larg[j]=hw((j+.5)/E); // meia largura do rosto em cada linha
  const face=(X,Y)=>abs(X)<larg[Y*E|0];
  if (o.de) return refaz(o.de);
  // cabelo que passa atrás do pescoço
  const LT={4:[14.6,46],12:[13.8,34],15:[14.4,40],17:[12.9,33]}[est];
  if (LT) todo(16,LT[1],-18,18,(X,Y,i)=>{ const g=est===15?floor(X/1.7+40):0, w=LT[0]+(est===4?(Y-20)*.06:0)+(est===15?(ruido(g,0,sd)-.5)*2.4:(onda(Y*.4,0,sd)-.5)*.9), f=LT[1]-(est===15?ruido(g,1,sd)*4.5:est===4?1+onda(X*1.3,1,sd)*4:.6+onda(X*1.5,1,sd)*1.6+abs(X)*.02); if (abs(X)>w||Y>f) return; const t=est===15?1-abs(((X/1.7+40)%1)*2-1):onda(X*2.6+onda(Y*.2,3,sd)*2,Y*.16,sd+2); pinta(i,fio((abs(X)<7?.04:.2)+t*.4-(X>0?.1:0))); });
  if (est===11) todo(19,44,9,18,(X,Y,i)=>{ const c=13.4+sin((Y-20)*.14)*1.3, w=3.3-abs(Y-29)*.12, q=(X-c)/w; if (abs(q)<1) pinta(i,fio(.55-q*.4+(onda(X*2.4,Y*.2,sd)-.5)*.5)); });
  // pescoço e camisa
  const nw=6.9+(fx===1||fx===3?.6:0);
  todo(33,49,-9,9,(X,Y,i)=>{ const A=abs(X); if (A<nw+(Y>40?(Y-40)*.35:0)&&Y<48.5){ const q=X/(nw+1); px[i]=peleP(.22+.62*sqrt(max(0,1-q*q))-.3*q-(Y<42.6-X*.12-A*.16?.34:0)-.1*exp(-pow((A-2.6-(Y-40)*.12)/.8,2))); } });
  if (!o.mapa&&!o.semCamisa){ const cam=camisa(k,nw); for (let i=80*T;i<T*T;i++) if (cam[i]) px[i]=cam[i]; }
  // orelhas
  if (![4,12,15].includes(est)&&!(est===5)) for (const s of [-1,1]) todo(20.5,31.5,s<0?-15:10,s<0?-10:15,(X,Y,i)=>{ const a=(X*s-(LW+.45))/1.7, b=(Y-25.4)/(3.75-(X*s-LW)*.2), r=a*a+b*b; if (r>1) return; const d=hypot((X*s-(LW+.6))/.75,(Y-25.2)/1.9); pinta(i,pele((s<0?.72:.5)-(d<1?.3:0)+(r>.62?.08:0))); });
  // rosto
  const RL=relevo(fx,v.nz%4||0,o.mapa);
  for (let j=7*E;j<40*E;j++) for (let i=13*E;i<39*E;i++) if (abs((i+.5)/E-26)<larg[j]) px[j*T+i]=peleP(RL[j*T+i]*1.02-.04);
  if (!escura) todo(26,31.5,-9.5,9.5,(X,Y,i)=>{ const d=hypot((abs(X)-6.6)/2.6,(Y-28.7)/2); if (d<1&&face(X,Y)) por(i,[214,96,84],.13*(1-d)); }); // maçãs do rosto
  // barba: mancha em volta da boca, no queixo e no maxilar
  const ba=v.ba, dens=[0,.42,.88,.92,.9,.95,.7][ba]||0, corB=mix(HB,P,lum(HB)>90?.1:.02);
  if (ba) todo(22,40,-13,13,(X,Y,i,x,y)=>{ if (!face(X,Y)) return; const A=abs(X), w=larg[Y*E|0]; if (A<3.9&&Y>32.5&&Y<35.2||Y<30.6&&A<w-4.6) return; const m=onda(X*1.1,Y*1.1,sd+5)*.7;
    const bi=lim((Y-31-A*.13+m*.3)*2.2,0,1)*lim((33.3-Y+A*.1)*2.4,0,1)*lim((5.2-A)*1.6,0,1), qu=lim((Y-35.2)*2,0,1)*lim((5.2-(Y-35.4)*.35-A)*1.8,0,1), an=lim((A-3.7)*3,0,1)*lim((5.6-A)*2.4,0,1)*lim((Y-31.7)*2,0,1)*lim((37.3-Y)*2,0,1), ma=lim((A-(w-(1.35+max(0,Y-25.5)*.42))+m*.8)*1.3,0,1)*lim((Y-23)*.6,0,1)+lim((Y-35.6)*1.6,0,1); let d=ba===4?bi:ba===2?max(bi,qu,an):max(bi,qu,an,min(1,ma)); if (d<=0) return; const n=ruido(x,y,sd+5), f=onda(X*2.6,Y*1.2,sd+6);
    d*=ba===1?dens*(.55+n*.9):ba===6?dens*(.72+n*.5):dens*(.86+f*.2); por(i,mix(corB,f>.5?claro:[0,0,0],(ba===1||ba===6?.05:.14)*abs(f-.5)*2),min(1,d)); });
  if (ba===5) todo(30,46,-11,11,(X,Y,i)=>{ const A=abs(X), f=onda(X*1.9,Y*.35,sd+7), w=larg[Y*E|0]; if (A<(LW-1.2)*pow(max(0,1-pow((Y-30)/14.5,2)),.62)-f*1.1&&(Y>35.6||A>max(5.4,w-2.4))) pinta(i,mix(HB,f>.52?claro:[4,2,6],f>.52?.14:(X>1?.36:.2)-(Y<37?.08:0))); });
  const base=o.mapa?px.slice():null; tracos();
  // os traços: olhos, sobrancelhas, nariz e boca, com a expressão pedida
  function tracos(){ const hu=o.humor||'', ri=hu==='r', br=hu==='b', tr=hu==='t', du=hu==='d', fl=o.fala===true?1:+o.fala||0;
  const iris=OLHO[v.ol]||OLHO[1], bran=mix([244,241,236],P,.16), lid=mix(RP[8],[16,8,10],.62), sb=mix(HB,lum(HB)>120?[92,60,30]:[8,5,5],lum(HB)>120?.42:.3), g=v.so??1, ab=1+((sd%5)-2)*.045, ti=((sd%7)-3)*.028, oy=24.35;
  for (const s of [-1,1]){ const cx=4.95*s;
    todo(17,28.5,cx-4.4,cx+4.4,(X,Y,i)=>{ const a=(X-cx)*s, q=a/2.38, yc=oy-a*ti, sup=1.13*ab*pow(max(0,1-pow(abs(q+.08),2.3)),.66)*(br?.7+.16*q:tr?.8-.16*q:ri?.92:1), inf=.86*pow(max(0,1-q*q),.85)*(ri?.5:br?.8:1), dy=Y-yc;
      if (o.dorme){ if (abs(q)<1.08){ if (abs(dy-.55*(1-q*q)-.1)<.34) pinta(i,lid); else if (dy<.4&&dy>-1.5) por(i,RP[5],.45); } }
      else if (abs(q)<1){ if (dy>-sup&&dy<inf){ const r=hypot(X-cx+.12-(du?.75:0),(dy+.08+(du?.42:0))*1.02); let c=mix(bran,RP[6],dy<-sup+.55?.5:abs(q)>.7?.32:.1); if (r<1.26) c=r<.56?[12,8,9]:r>1.02?mix(iris,[8,6,8],.5):dy<-.35?mix(iris,[8,6,8],.35):mix(iris,[255,255,255],.1); if (hypot(X-cx+.45,dy+.45)<.3) c=[250,250,250]; pinta(i,c); }
        else if (dy<=-sup&&dy>-sup-.5-(q>.2?.16:0)) pinta(i,lid); else if (dy<=-sup-1&&dy>-sup-1.5&&abs(q)<.92) por(i,RP[7],.42); else if (dy>=inf&&dy<inf+.5) por(i,RP[7],.5); else if (dy>=inf+.9&&dy<inf+1.4&&abs(q)<.7) por(i,RP[6],.22); }
      else if (q>=1&&q<1.22&&dy>-.75&&dy<-.1) pinta(i,mix(lid,P,.25));
      // sobrancelha
      const b=(a+2.75)/6; if (b>0&&b<1){ const arco=19.9-1.15*sin(min(1,b*1.28)*1.75)+(b>.7?(b-.7)*2.6:0)-ti*a+(br?2.15*pow(1-b,1.2)+.35:tr?-1.35*pow(1-b,1.4)+.75*b:ri?-.35:du?(s>0?-1.05:.55):0), es=(g===0?.42:g===1?.62:.86)*(b<.12?.55+b*3.6:b>.6?1-(b-.6)*1.7:1), d=abs(Y-arco)/es; if (d<1.12) por(i,sb,(d<.7?.94:.62)*(.74+.36*onda(a*2.4+Y*1.7,Y*2.2,sd+s))); } }); }
  // a testa franzida entre as sobrancelhas
  if (br||du) todo(18.6,23.4,-2,2,(X,Y,i)=>{ const d=abs(abs(X-(du?.5:0))-.72-(Y-19)*.05); if (d<.26&&Y>19+d) por(i,RP[7],(br?.5:.24)*(1-abs(Y-21)/2.6)); });
  // nariz: narinas, asas e brilho na ponta
  todo(26,33,-4,4,(X,Y,i)=>{ const A=abs(X), nn=hypot((A-nl*.66)/.72,(Y-ny-.55)/.36); if (nn<1) por(i,mix(RP[8],[40,12,14],.5),.82); else if (abs(hypot((A-nl+.05)/1.05,(Y-ny+.05)/1.15)-1)<.2&&A>nl) por(i,RP[7],.42); if (hypot((X+.45)/.62,(Y-ny+1.35)/.7)<1) por(i,RP[0],.5); });
  // boca
  const bo=hu?0:v.bo%4||0, bw=[3,3.45,3.15,3.5][v.bo%4||0]*(ri?1.1:br?.94:tr?.9:1)*(1-.12*fl), so=ri?1.3:br?-.72:tr?-.95:du?-.25:[.05,-.12,.55,.85][bo], lab=mix(P,escura?[120,48,54]:[196,88,82],escura?.36:.34), li=mix(RP[8],[60,10,16],.6), ab2=fl?(ri?.75:.25)+1.3*fl:ri?.8:bo===3?.8:0, ymo=ri?33.75:tr?33.75:33.55, dv=du?.42:0;
  todo(30.5,37.5,-5,5,(X,Y,i)=>{ const q=X/bw, a=1-q*q; if (abs(q)>1.12) return; const ym=(bo===3?33.2:ymo)-so*q*q-dv*q, top=ym-(.8*pow(max(0,a),.8)-.24*exp(-q*q*26)), bx=ym+ab2*pow(max(0,a),.8), fim=bx+1.12*pow(max(0,a),.7);
    if (a>0){ if (Y>top&&Y<ym-.02) return pinta(i,mix(lab,RP[7],.34)); if (Y>=ym&&Y<bx) return pinta(i,fl?(Y<ym+(ri?.8:.62)?[242,238,230]:Y>bx-.5&&abs(q)<.5?[168,74,78]:[88,20,28]):Y<ym+.1?li:mix(mix([240,235,226],P,.22),li,lim((abs(q)-.4)*1.5,0,.85))); if (Y>=bx&&Y<fim) return pinta(i,Y<bx+(ab2?.18:.42)?li:hypot((X+.5)/1.7,(Y-bx-.75)/.3)<1?mix(lab,claro,.34):Y>fim-.35?mix(lab,RP[6],.4):lab); }
    if (abs(q)>=.96&&abs(Y-(ymo-so*.95-dv*q))<.42) por(i,li,.62); });
  // a dobra da bochecha no sorriso e a marca ao lado da boca de quem não gostou
  if (ri||br||tr) todo(29.5,36.5,-8,8,(X,Y,i)=>{ if (!face(X,Y)) return; const A=abs(X), t=(Y-30)/(ri?4.2:5.4); if (t<0||t>1) return; const c=ri?2.9+2.3*sin(t*1.75):2.9+1.5*t, d=abs(A-c); if (d<.62) por(i,RP[7],(ri?.4:.3)*(1-d/.62)*sin(PI*min(1,t*.92+.08))); else if (ri&&A<c&&A>c-1.5&&t<.5) return; else if (ri&&A>c&&A<c+2.2&&t<.55) por(i,RP[1],.2*(1-(A-c)/2.2)*(1-t/.55)); });
  }
  // cabelo da frente
  const M=new Uint8Array(T*T); if (B) todo(0,min(34,(B.c||33)+1),-19,19,(X,Y,i)=>{ const A=abs(X);
    if (est===5){ const r=hypot(X/1.02,Y-16.4)+(onda(X*.7,Y*.7,sd)-.5)*1.5-cacho(X*.62,Y*.62,sd)*.9; M[i]=r<16.4&&Y<31&&!(Y>14.6&&A<LW-1.4-(Y<17?(17-Y)*.7:0)+(onda(Y,1,sd)-.5)*.8)?1:0; return; }
    if (est===10){ M[i]=A>LW-2.2-(Y-13)*.03+(onda(Y*1.2,X>0?1:2,sd)-.5)*.6&&A<LW+.9&&Y>14&&Y<B.c+(A>LW?-1:0)?1:0; return; }
    const cur=B.x===1?(onda(X*.62,Y*.62,sd)-.42)*2.4+cacho(X*.62,Y*.62,sd)*.8:B.x===4?(1-abs((X/1.7+40)%1*2-1))*1.1-.3+(ruido(floor(X/1.7+40),0,sd)-.5):(onda(X*1.4,0,sd)-.5)*(B.x===3?.15:.9), rx=LW+B.l+(B.x===1?cur*.45:0), ty=yT-B.t-(B.f===2?(X<0?-X*.02:X*.12)-1:B.f===1?X*.07:0)-cur*(B.x===3?0:1), ry=yM-ty;
    if (B.m){ const lm=4.4-(Y<6?(6-Y)*.12:0)+(onda(Y*1.3,X>0?1:0,sd)-.5)*.5; M[i]=A<lm&&Y>ty&&Y<B.h+(onda(X*1.6,4,sd)-.5)*1.2?1:0; return; }
    if (!(Y<yM?A<rx*sqrt(max(0,1-pow((yM-Y)/ry,B.t>3.5?2.9:2.4))):A<rx-(Y-yM)*.03)) return;
    let hl=B.h; if (B.e) hl-=A>3.2&&A<9.6?3.5*B.e*(1-pow((A-6.4)/3.2,2)):0; if (!B.e||B.g) hl+=A>7.4?(A-7.4)*.9:0; if (B.p) hl+=X<-3?-1.6+(-X-3)*.42:X*.12-.4; if (B.j){ const u=(X*.42+sd%3*.3+20)%1; hl+=(u<.7?u/.7:(1-u)/.3)*2.1-1.1-(A>8?1:0); } if (B.x===1) hl+=(cacho(X*.62,Y*.62,sd)-.4)*2; else if (B.x===4) hl+=(1-abs((X/1.7+40)%1*2-1)-.4)*1.5; else if (B.x!==3) hl+=(onda(X*2.1,7,sd)-.5)*(B.j?.5:.9); if (B.f===2) hl+=X*.06;
    if (Y<hl){ M[i]=1; return; } const li=LW-(B.d?1.3:1.7)+(B.l<2?lim((Y-15)/(B.c-14),0,1)*(B.d?1.1:1.25):0)+(B.l>2.3?-.2:0)+(onda(Y*1.1,X>0?8:9,sd)-.5)*(B.x===3||B.d?.12:.5); if (A>li&&Y<B.c) M[i]=B.d?2:1; });
  // sombra do cabelo na testa
  testa(M);
  function testa(M){ if (est===10) return; const u=E/2; for (let j=2*u;j<31*E;j++) for (let i=u;i<T;i++){ const n=j*T+i; if (!M[n]&&px[n]&&(M[n-T]===1||M[n-u*T]===1||M[n-u*T-u]===1||M[n-2*u*T]===1)&&face((i+.5)/E-26,(j+.5)/E)) por(n,RP[7],M[n-T]===1||M[n-u*T]===1?.42:.22); } }
  if (B) todo(0,35,-19,19,(X,Y,i,x,y)=>{ const m=M[i]; if (!m) return; const A=abs(X), l=luz(lim(X/17,-1,1),lim((Y-19)/21,-1,1)), tx=B.x===0&&v.pe>=5&&v.ca<3?1:B.x; let t=.3+l*.42;
    if (tx===1) t+=(cacho(X*.62,Y*.62,sd)-.42)*.62+(onda(X*2,Y*2,sd)-.5)*.14; else if (tx===4){ const u=(X/1.7+40)%1, n=floor(X/1.7+40), w=(Y/1.5+ruido(n,3,sd))%1; t+=(1-abs(u*2-1)-.62)*.85-(w<.2?.16:0); } else if (tx===5){ const u=((X*.42+(X<0?-1:1)*(Y-8)*.15+40)%1+1)%1; if (u<.24){ pinta(i,mix(pele(l*.8),H,.42)); return; } t+=(1-abs((u-.24)/.76*2-1)-.5)*.6-((Y*.9+floor(X*.42)*.5)%1<.25?.12:0); }
    else { const topo=tx===2?1:0, r=topo?X/(yM+9-Y)*17:X/max(3,Y-2)*9, n=onda(r*2.1+(B.p?(X<-3?-1:1)*Y*.35:0),Y*.2,sd), f=onda(r*5.2,Y*.35,sd+1); t+=(n-.5)*.46+(f-.5)*.26; if (topo&&Y>B.h-2.2) t-=.12; if (B.g){ const q=(Y-9.6-X*X*.02+X*.1)/1.15; t+=.34*exp(-q*q)*(.55+.45*n)-.1; } }
    let c=fio(t); if (tx===3) c=mix(pele(l*.86),H,.66+(ruido(x,y,sd)-.5)*.2); if (m===2||B.d&&Y>12.5&&A>LW-2.6) c=mix(c,pele(X>0?.44:.66),lim((Y-10.5)/11,0,1)*.66+.16+(ruido(x,y,sd)-.5)*.12); pinta(i,c); });
  if (est===3) todo(8,22,-13,13,(X,Y,i,x,y)=>{ const A=abs(X); if (face(X,Y)&&!M[i]&&(Y<14||A>8.6)&&A>4) por(i,H,.4+(ruido(x,y,sd)-.5)*.16); });
  if (est===10) todo(8,15,-10,10,(X,Y,i,x,y)=>{ if (face(X,Y)&&ruido(x,y,sd)>.9) por(i,H,.3); });
  if (est===21) todo(7.6,15.2,-7,7,(X,Y,i)=>{ if (hypot(X/6.1,(Y-14.8)/6.4)<1-(onda(X*1.4,Y,sd)-.5)*.1&&Y<14.8-abs(X)*.05){ M[i]=1; pinta(i,fio(.42-X*.03+(onda(X*2.4,Y*.5,sd)-.5)*.5)); } }); // meia-lua na frente e o resto raspado
  if (est===6) todo(0,9,-6,6,(X,Y,i)=>{ const a=X/4.7, b=(Y-4.3)/3.8, r=a*a+b*b; if (r<1){ M[i]=1; pinta(i,fio(.5+luz(a*.9,b*.9)*.3+(onda(X*1.6+Y,Y*.8,sd)-.5)*.5-.2)); } });
  if (est===8) todo(6,15.2,-9,-4,(X,Y,i)=>{ if (M[i]&&abs(X+6.7+(14-Y)*.14)<.3) pinta(i,mix(RC[5],P,.2)); });
  if (v.fa) todo(10,17,-14,14,(X,Y,i)=>{ const y=Y+X*X*.012-.4; if ((face(X,Y)||M[i])&&y>12.2&&y<(v.fa===2?13.6:15.3)){ const s=X>5?.16:X<-4?.06:0; pinta(i,v.fa===1?mix([247,247,245],[60,64,80],s+(y>14.8?.14:0)):mix([36,36,42],[0,0,0],s*2)); } });
  if (v.oc) oculos();
  function oculos(){ todo(21,28.5,-15,15,(X,Y,i)=>{ const A=abs(X), a=max(abs(A-5.2)-2.5,0), b=max(abs(Y-24.6)-1.35,0), d=hypot(a,b); if (d<1.25&&d>.72||A<1.8&&abs(Y-23.7)<.28||A>9&&A<LW+1&&abs(Y-23.6)<.3) pinta(i,[24,24,28]); else if (d<=.72) por(i,v.oc===2?[18,20,30]:[236,244,250],v.oc===2?.82:abs((X+Y)%5)<.8?.3:.08); }); }
  // refaz só os traços por cima do rosto pronto. O cabelo e o que está fora da cara ficam como estavam
  function refaz(m){ px.set(m.base); tracos(); testa(m.cabelo); if (v.oc) oculos(); for (let j=0;j<T;j++){ const Y=(j+.5)/E, fora=Y<17.2||Y>38; for (let i=0;i<T;i++){ const n=j*T+i; if (fora||m.cabelo[n]||abs((i+.5)/E-26)>10.4) px[n]=m.tudo[n]; } } return {tudo:px,cabelo:m.cabelo,T}; }
  if (o.mapa) return {tudo:px,cabelo:M,T,base};
  // contorno e fundo
  const out=o.limpo?px.slice():fundo(k,o.fundo).slice(); for (let i=0;i<T*T;i++){ if (px[i]){ out[i]=px[i]; continue; } const x=i%T, j=px[i+T]?i+T:x>0&&px[i-1]?i-1:x<T-1&&px[i+1]?i+1:i>=T&&px[i-T]?i-T:-1; if (j>=0){ const c=px[j]; out[i]=(255<<24|((c>>16&255)*.34+9)<<16|((c>>8&255)*.34+5)<<8|((c&255)*.34+7))>>>0; } }
  return out; }
// o mesmo rosto para vestir a cabeça do boneco de perto: a cara com cabelo e onde o cabelo está
// guarda os últimos, porque o mesmo rosto volta em toda jogada
// fino: com o dobro de pontos. cara: a expressão, em letras: r b t d (humor), 1 e 2 (boca abrindo para falar), p (piscando)
const MAPAS=new Map(), FINOS=new Map(), daCache=(M,lim,v,faz)=>{ let m=M.get(v); if (m){ M.delete(v); M.set(v,m); return m; } if (M.size>=lim) M.delete(M.keys().next().value); M.set(v,m=faz()); return m; };
const mapa=(v,fino,cara)=>{ const m=fino?daCache(FINOS,16,v,()=>desenha(v,undefined,{mapa:1,fino:1})):daCache(MAPAS,90,v,()=>desenha(v,undefined,{mapa:1})); return cara?desenha(v,undefined,{mapa:1,fino,de:m,humor:/^[rbtd]/.test(cara)?cara[0]:'',fala:cara.includes('2')?1:cara.includes('1')?.45:0,dorme:cara.includes('p')}):m; };
// aparência completa de quem só tem as cores do boneco: técnico, juiz, banco e gandulas. mais: o que a pessoa escolheu
const maisPerto=(l,c)=>{ let m=0, d=1e9; l.forEach((q,i)=>{ const e=hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2]); if (e<d){ d=e; m=i; } }); return m; };
const daCor=(v,id,mais)=>{ const o=Object.assign(detalhes({pe:maisPerto(PELE,v.pele),ca:maisPerto(CAB,v.cab),es:v.est,ba:v.barba,oc:v.oculos||0},id),mais); o.corP=v.pele; o.corH=v.cab; delete o.cb; return o; };
// metade do tamanho, na média dos quatro pontos: para quando o rosto aparece pequeno
function metade(px){ const n=sqrt(px.length)/2, out=new Uint32Array(n*n); for (let y=0;y<n;y++) for (let x=0;x<n;x++){ let r=0,g=0,b=0,t=0; for (const i of [0,1,n*2,n*2+1]){ const c=px[y*4*n+x*2+i]; if (c){ r+=c&255; g+=c>>>8&255; b+=c>>>16&255; t++; } } if (t>1) out[y*n+x]=pac([r/t,g/t,b/t]); } return out; }
// aparência por sorteio, sempre a mesma para o mesmo nome. l: aparências de quem é do mesmo país, em 'pele corte cor barba'
const COMUM=['1c20','2c11','1a21','5b01','6n01','2n11','1c30','3b01','4n02','2o16','1s20','2c03','6b00','1j21','3c01','1c41','5n06','2r11','1b26','7b01'];
function sorteio(nome,l,o={}){ const q=semente(nome), m=l?.length?l:COMUM, t=m[q(m.length)], v={pe:+t[0],es:parseInt(t[1],36)-10,ca:+t[2],ba:+t[3]}; return detalhes(v,nome,o); }
// o que a foto não diz (olhos, nariz, boca) sai do nome, dentro do que combina com a pele e o cabelo
function detalhes(v,nome,o={}){ const q=semente('d'+nome), r=q(100); v.ol=v.pe>=4?(r<82?0:1):v.pe>=2?(r<34?0:r<74?1:r<86?2:3):v.ca>=3&&v.ca<6||v.ca===8?(r<22?1:r<34?2:r<52?3:r<84?4:5):(r<20?0:r<56?1:r<68?2:r<80?3:4); v.so??=q(3); v.fx??=q(6); v.nz=q(4); v.bo=q(4)===3&&q(2)?1:q(4); v.id=q(9973)+1; if (v.cb==null&&v.ca>3&&v.ca<8&&(v.pe>1||v.ca===5||v.ca===7)&&v.ca!==6) v.cb=v.pe>3?0:v.pe>1?1:2; return v; }
return {T:104,PELE,CAB,OLHO,desenha,mapa,metade,daCor,semente,ruido,onda,cacho,rgb,mix,sorteio,detalhes};
})();
if (typeof module!=='undefined') module.exports=ROSTO;
