// Retratos desenhados: um rosto em 52 por 52 pontos, montado a partir da aparência de cada pessoa.
// Serve para quem não tem foto livre e usa os mesmos códigos de pele, cabelo e barba do boneco da partida.
'use strict';
const ROSTO=(()=>{
const T=52, {abs,min,max,sqrt,pow,floor,round,sin,cos,PI,hypot}=Math;
const rgb=x=>{ const n=parseInt(x,16); return [n>>16,n>>8&255,n&255]; }, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t], pac=c=>(255<<24|cl(c[2])<<16|cl(c[1])<<8|cl(c[0]))>>>0, cl=v=>v<0?0:v>255?255:v|0, lum=c=>.299*c[0]+.587*c[1]+.114*c[2];
// oito tons de pele e nove cores de cabelo, os mesmos do boneco
const PELE=['f7d8bd','f0c6a0','e3b088','cd9468','b0784c','8c5a38','6b422a','4c2e1f'].map(rgb);
const CAB=['17110e','33221a','5a3a22','8a5f36','c79a55','ead9a8','8f8d8b','dcdad5','a8461e'].map(rgb);
const OLHO=['2a1a10','4a2e18','6b5a2a','3f6a4a','4a7aa6','7f94a3'].map(rgb);
function semente(s){ let x=2166136261; for (const c of String(s)) x=Math.imul(x^c.charCodeAt(0),16777619)>>>0; return n=>{ x=Math.imul(x^x>>>13,1540483477)>>>0; return (x>>>8)%n; }; }
const ruido=(x,y,s)=>{ let h=Math.imul(x*374761393+y*668265263+s*982451653|0,1274126177); h^=h>>>13; h=Math.imul(h,1103515245); return ((h^h>>>16)>>>0)/4294967296; };
// queixos: expoentes da curva do maxilar e largura do rosto
const QUEIXO=[[2.3,.55,11.2],[3.2,.5,11.3],[1.8,.66,11],[2.5,.5,11.9],[2.1,.62,10.5],[2.9,.52,10.8]];

// v: pe, ca, es, ba, ol (olho), so (sobrancelha 0 a 2), fx (rosto), nz, bo, fa (faixa), oc (óculos), id (semente dos detalhes). k: uniforme {a,b,des}
function desenha(v,k={a:'8a968f',b:'5d6963'},o={}){
  const px=new Uint32Array(T*T), Z=new Uint8Array(T*T), P=PELE[v.pe]||PELE[2], H=CAB[v.ca]||CAB[0], HB=CAB[v.cb??v.ca]||H, [ea,eb,LW]=QUEIXO[v.fx%6||0], sd=v.id||1, esc=v.pe>=5;
  const sombra=v.pe>=5?[30,10,14]:[120,48,40], pel=[mix(P,[255,244,226],esc?.2:.34),P,mix(P,sombra,.2),mix(P,sombra,.42),mix(P,sombra,.62)];
  const hE=lum(H)<40, cab=[mix(H,[255,240,220],hE?.24:.3),mix(H,[255,240,220],hE?.1:.1),H,mix(H,[8,4,6],.42)];
  const yT=7.6,yM=22,yJ=29.5,yQ=38.6+(v.fx===4?.8:v.fx===3?-.6:0), hw=y=>y<yT||y>yQ?-1:y<=yM?LW*sqrt(max(0,1-pow((yM-y)/(yM-yT),2.15))):y<=yJ?LW-(y-yM)*.06:(LW-.45)*pow(max(0,1-pow((y-yJ)/(yQ-yJ),ea)),eb);
  const bot=(x,y,c,z)=>{ if (x>=0&&y>=0&&x<T&&y<T){ px[y*T+x]=pac(c); Z[y*T+x]=z; } }, luz=(nx,ny)=>{ const nz=sqrt(max(0,1-nx*nx-ny*ny)); return -.46*nx-.42*ny+.78*nz; };
  const camA=rgb(k.a), camB=rgb(k.b||k.a), est=v.es;
  // cabelo que passa atrás do pescoço
  const tr=(x,y)=>{ const X=x+.5-26,Y=y+.5; const f=est===4?[14.6,46]:est===12?[13.8,34]:est===17?[12.9,33]:est===15?[14.4,40]:est===5?null:null; if (!f||Y<16||Y>f[1]) return 0; let w=f[0]+(est===4?(Y-20)*.06:0); if (est===15) w+=(ruido(floor((x)/2),0,sd)-.5)*3; if (Y>f[1]-2.5-(est===4||est===15?ruido(floor(x/2),1,sd)*4:0)) return 0; return abs(X)<w?1:0; };
  for (let y=0;y<T;y++) for (let x=0;x<T;x++) if (tr(x,y)){ const X=x+.5-26, s=est===15?(x%3===0?3:2):ruido(x,floor(y/5),sd)<.3?3:2; bot(x,y,abs(X)<7?cab[3]:cab[s],3); }
  if (est===11) for (let y=20;y<43;y++) for (let x=36;x<44;x++){ const X=x+.5-39.5-sin((y-20)*.12)*1.2, w=3.1-abs(y-30)*.1; if (abs(X)<w) bot(x,y,cab[X<-.6?1:X<1?2:3],3); }
  // pescoço e camisa
  const nw=6.9+(v.fx===1||v.fx===3?.6:0);
  for (let y=33;y<T;y++) for (let x=0;x<T;x++){ const X=x+.5-26,Y=y+.5,A=abs(X), om=42.6+(A>nw?pow(A-nw,1.18)*.27:0), go=45.6-pow(A/8.2,2)*3.2;
    if (A<nw+(Y>40?(Y-40)*.35:0)&&Y<48) bot(x,y,pel[Y<41.5-(X<0?1.4:0)+A*.12?3:X>nw*.42?3:X<-nw*.55?1:2],1);
    if (Y>om&&(A>8.2||Y>go)){ let c=camA; const d=k.des, n=floor((X+30)/4.2); if (d===1||d===6) c=n%2?camB:camA; else if (d===2||d===5) c=floor(Y/3.4)%2?camB:camA; else if (d===3) c=X<0?camA:camB; else if (d===4&&A<3) c=camB;
      const s=X<-14?.02:X>12?.34:X>4?.16:Y-om<1.6?-.12:.04; c=s<0?mix(c,[255,255,255],.14):mix(c,[0,0,10],s); if (A<9.6&&Y<go+2.1&&A>.2||A<9.6&&Y<go+2.1) c=mix(camB,[0,0,10],X>3?.22:0); bot(x,y,c,2); } }
  // orelhas
  if (![4,12].includes(est)) for (const l of [-1,1]) for (let y=21;y<31;y++) for (let x=11;x<41;x++){ const X=(x+.5-26)*l-(LW+.7), Y=(y+.5-25.6)/4.1, r=X*X/3.4+Y*Y; if (r<1) bot(x,y,pel[r<.34?3:l<0?1:2],1); }
  // rosto
  const face=(x,y)=>{ const w=hw(y+.5); return w>0&&abs(x+.5-26)<w; };
  for (let y=6;y<41;y++) for (let x=12;x<40;x++) if (face(x,y)){ const X=x+.5-26,Y=y+.5,w=hw(Y), nx=X/(LW+1.2)*.98, ny=(Y-22.5)/17.5, l=luz(nx,ny); let s=l>.8?0:l>.46?1:l>.2?2:3;
    const B=abs(X); if (Y>21.4&&Y<24&&B>2.4&&B<8) s=max(s,2); // cavidade dos olhos
    if (X>1.1&&X<2.6&&Y>23&&Y<30.6) s=max(s,2); // lado do nariz
    if (X>5.4&&Y>27.5&&Y<33-(X-5)*.3) s=max(s,2); if (Y>36.2&&B<4&&Y<37) s=max(s,2); if (B>w-1.3&&Y>29) s=max(s,X>0?3:2);
    bot(x,y,pel[s],1); }
  // barba: mancha em volta da boca, no queixo e no maxilar
  const ba=v.ba, dens=[0,.34,.86,.9,.86,.94,.62][ba]||0, barb=(X,Y)=>{ const B=abs(X), w=hw(Y); if (w<0) return 0; const boca=B<4.1&&Y>32.6&&Y<35.6; if (boca) return 0; const big=Y>30.9&&Y<=32.8&&B<5.2-(Y<31.6?1.4:0), que=Y>=35.4&&B<5.4-(Y-35.4)*.5, anel=B>=4.1&&B<5.5&&Y>31.6&&Y<37, mand=Y>24.5&&B>w-(1.5+max(0,Y-26)*.36)||Y>35.8;
    return ba===4?big:ba===2?big||que||anel:ba===0?0:big||que||anel||mand&&(Y>27||B>w-1.7); };
  if (ba) for (let y=23;y<41;y++) for (let x=12;x<40;x++){ const X=x+.5-26,Y=y+.5; if (!face(x,y)||!barb(X,Y)) continue; const n=ruido(x,y,sd+5), d=dens*(ba===1?.75+n*.5:ba===6?.8+n*.35:1), b=ba>1&&ba!==6?mix(HB,P,lum(HB)>90?.18:.04):mix(HB,P,.1); const i=px[y*T+x], q=[i&255,i>>8&255,i>>16&255]; bot(x,y,mix(q,n>.78?mix(b,[255,230,200],.14):n<.2?mix(b,[0,0,0],.25):b,min(1,d)),1); }
  if (ba===5) for (let y=36;y<44;y++) for (let x=16;x<36;x++){ const X=abs(x+.5-26),Y=y+.5; if (X<9.4*sqrt(max(0,1-pow((Y-33)/10,2)))-ruido(x,3,sd)*1.2&&!(face(x,y)&&Y<36)) bot(x,y,ruido(x,y,sd)>.75?mix(HB,[255,240,220],.12):x>28?mix(HB,[8,4,6],.42):HB,1); }
  // olhos, sobrancelhas, nariz e boca
  const iris=OLHO[v.ol]||OLHO[1], bran=mix([246,243,238],P,.14), lid=mix(pel[4],[20,10,10],.55), sb=mix(HB,lum(HB)>120?[90,60,30]:[10,6,6],lum(HB)>120?.35:.25), g=v.so??1, dy=v.nz===2?1:0;
  for (const l of [0,1]){ const X=n=>l?26+n:25-n, y=23; // n cresce do nariz para fora
    for (let n=3;n<=7;n++) bot(X(n),y,lid,1); bot(X(8),y+1,mix(pel[3],lid,.4),1);
    bot(X(3),y+1,mix(bran,pel[3],.35),1); bot(X(4),y+1,l?bran:mix(iris,[0,0,0],.0),1); bot(X(5),y+1,l?iris:[14,10,10],1); bot(X(6),y+1,l?[14,10,10]:bran,1); bot(X(4),y+1,l?bran:bran,1); bot(X(5),y+1,iris,1); bot(X(6),y+1,[16,11,10],1); bot(X(7),y+1,bran,1); if (!l){ bot(X(5),y+1,[16,11,10],1); bot(X(6),y+1,iris,1); }
    for (const [n,c] of [[4,mix(bran,pel[2],.25)],[5,mix(iris,[0,0,0],.25)],[6,mix(iris,[0,0,0],.25)],[7,mix(bran,pel[2],.4)]]) bot(X(n),y+2,c,1); for (let n=4;n<=7;n++) bot(X(n),y+3,mix(pel[2],pel[3],n>5?.8:.4),1);
    for (let n=2;n<=8;n++){ const a=n<4?1:n>7?1:0, yb=19+a-(g===2?1:0); if (n===2&&g===0) continue; bot(X(n),yb,sb,1); if (g>0&&n>2&&n<8) bot(X(n),yb+1,g===2||n<6?sb:mix(sb,pel[2],.45),1); } }
  const nar=[[2,30],[3,30],[2,31],[3,31]][v.nz%4||0], nn=mix(pel[3],pel[4],.55); for (let n=0;n<nar[0]+1;n++){ bot(26+n,nar[1],n>0&&n<nar[0]?nn:pel[2],1); bot(25-n,nar[1],n>0&&n<nar[0]?nn:pel[2],1); } bot(25,nar[1]-1,pel[0],1); bot(24,nar[1]-1,pel[0],1); bot(25,nar[1]-2,pel[0],1); bot(26,nar[1]-1,pel[1],1); bot(26+nar[0],nar[1]-1,pel[2],1); for (let y=24;y<nar[1]-2;y++) bot(25,y,mix(pel[1],pel[0],.7),1);
  const lab=mix(P,esc?[120,50,54]:[196,92,84],esc?.45:.42), boc=mix(pel[4],[70,16,20],.55), bw=[3,4,3,4][v.bo%4||0], ab=v.bo===3; for (let n=0;n<bw;n++){ bot(26+n,33,boc,1); bot(25-n,33,boc,1); if (n<bw-1){ bot(26+n,34,n<2?mix(lab,[255,230,220],.12):lab,1); bot(25-n,34,mix(lab,[255,230,220],.18),1); bot(26+n,32,mix(lab,pel[2],.45),1); bot(25-n,32,mix(lab,pel[1],.45),1); } } if (ab) for (let n=0;n<bw-1;n++){ bot(26+n,33,[240,236,230],1); bot(25-n,33,[248,244,238],1); } bot(26+bw,ab||v.bo===2?32:33,mix(boc,pel[2],.4),1); bot(25-bw,ab||v.bo===2?32:33,mix(boc,pel[2],.4),1);
  // cabelo da frente
  const CB=[ // topo, lados, altura da testa, textura (0 liso, 1 cacho, 2 fio para trás), até onde descem as costeletas, lados raspados
    {t:2,l:.9,h:14.4,x:0,c:24},{t:.5,l:.2,h:13.6,x:3,c:22},{t:5.2,l:.8,h:13.4,x:0,c:23,f:2},{t:5.6,l:0,h:14,x:0,c:14,m:1},{t:2.8,l:2.8,h:13,x:0,c:46},{t:0},{t:1.6,l:.6,h:12.6,x:2,c:22},null,{t:3,l:1.1,h:14.6,x:0,c:24,p:1},{t:4,l:2.4,h:15.4,x:1,c:25},{t:-9,l:.9,h:0,x:0,c:24},{t:1.6,l:.8,h:12.6,x:2,c:23},{t:2.8,l:2.7,h:14,x:0,c:34},{t:4.6,l:.4,h:14.6,x:1,c:22,d:1},{t:3.4,l:.4,h:13.8,x:0,c:22,d:1,f:1},{t:3,l:2.6,h:14.2,x:4,c:38},{t:1,l:.4,h:12.8,x:5,c:22},{t:3,l:1.8,h:12.4,x:2,c:29},{t:2.6,l:1.3,h:19,x:0,c:25,j:1},{t:1.6,l:.8,h:14.2,x:0,c:24,e:1},{t:3.4,l:.4,h:14.2,x:4,c:22,d:1}][est];
  const tem=(x,y)=>{ const X=x+.5-26,Y=y+.5,A=abs(X), b=CB; if (est===7||!b) return 0;
    if (est===5){ const r=hypot(X/1.02,Y-16.4)+(ruido(floor(x/2),floor(y/2),sd)-.5)*1.6; return r<16.8&&!(Y>14.6-pow(A/9,4)*0+(A<8.6?0:0)&&A<LW-1.4-(Y<17?1.6:0)&&Y<40)&&Y<31?1:0; }
    if (est===10) return A>LW-2.2-(Y-13)*.03&&A<LW+.9&&Y>14&&Y<b.c+(A>LW?-1:0)?1:0;
    const cur=b.x===1||b.x===4?(ruido(floor(x/2),floor(y/2),sd)-.4)*2.4:(ruido(x,0,sd)-.5)*(b.x===3?0:.7), rx=LW+b.l+(b.x===1?cur*.5:0), ty=yT-b.t-(b.f===2?(X<0?-X*.02:X*.12)-1:b.f===1?X*.07:0)-cur*(b.x===3?0:1), ry=yM-ty;
    let fora=Y<yM?A<rx*sqrt(max(0,1-pow((yM-Y)/ry,b.t>3.5?2.9:2.4))):A<rx; if (b.m) fora=A<4.6&&Y>ty-0&&Y<yM; if (!fora) return 0;
    let hl=b.h; if (b.e) hl-=A>3.4&&A<9.4?3.4-abs(A-6.4)*.5:0; else hl+=A>7.4?(A-7.4)*.9:0; if (b.p) hl+=X<-3?-1.6+(-X-3)*.42:X*.12-.4; if (b.j) hl+=[0,1.4,.4,-.8,1,0][x%6]-(A>8?1:0); if (b.x===1) hl+=(ruido(floor(x/2),7,sd)-.5)*2.6; if (b.f===2) hl+=X*.06; if (b.m) return Y<hl||Y<yT+3?1:0;
    if (Y<hl) return 1; const li=LW-(b.d?1.2:1.5)-(Y>20&&b.l<2?.4+(Y-20)*.12:0)+(b.l>2.3?-.2:0); if (A>li&&Y<b.c) return b.d?2:1; return 0; };
  const M=new Uint8Array(T*T); for (let y=0;y<T;y++) for (let x=0;x<T;x++) M[y*T+x]=tem(x,y);
  for (let y=0;y<T;y++) for (let x=0;x<T;x++){ const m=M[y*T+x]; if (!m) continue; const X=x+.5-26,Y=y+.5,b=CB,tx=est===5?1:b.x, l=luz(X/17,(Y-19)/21); let s;
    if (tx===1){ const n=ruido(floor((x+(floor(y/2)%2))/2),floor(y/2),sd+3); s=l>.62?(n>.62?0:n>.3?1:2):l>.3?(n>.75?1:n>.25?2:3):n>.6?2:3; }
    else if (tx===4){ const n=(x+floor(y/3))%3; s=n===0?3:l>.6?(n===1?0:1):n===1?1:2; }
    else if (tx===5){ s=(floor(X*.55+(X<0?-1:1)*(Y-8)*.18)&1)?3:l>.5?1:2; }
    else if (tx===2){ const n=ruido(floor((X+Y*.3)/1.6),floor(Y/6),sd); s=l>.66?(n>.5?0:1):l>.3?(n>.6?1:2):3; }
    else { const n=ruido(floor((X*1.2+(Y*.42)*(X<0?1:-1)*.7)),floor(Y/4),sd); s=l>.72?(n>.55?0:1):l>.4?(n>.7?1:2):l>.12?(n>.7?2:3):3; }
    let c=cab[s]; if (tx===3) c=mix(pel[min(3,s+1)],H,.62+(ruido(x,y,sd)-.5)*.16); // raspado
    if (m===2||b?.d&&Y>13&&abs(X)>LW-2.4){ const q=min(1,max(0,(Y-10)/12)); c=mix(c,pel[X>0?3:2],.18+q*.62); } bot(x,y,c,1+4); }
  if (est===3) for (let y=8;y<22;y++) for (let x=13;x<39;x++){ const X=abs(x+.5-26); if (face(x,y)&&!M[y*T+x]&&(y<14||X>9)&&X>4.4) bot(x,y,mix(px2(px[y*T+x]),H,.42),1); }
  if (est===10) for (let y=8;y<15;y++) for (let x=16;x<37;x++) if (face(x,y)&&ruido(x,y,sd)>.86) bot(x,y,mix(px2(px[y*T+x]),H,.25),1);
  if (est===6) for (let y=0;y<9;y++) for (let x=20;x<32;x++){ const r=hypot((x+.5-26)/4.6,(y+.5-4.2)/3.7); if (r<1) bot(x,y,cab[r<.45&&x<26?1:x>27?3:2],5); }
  if (est===8) for (let y=6;y<15;y++){ const x=round(19-(14-y)*.12); if (M[y*T+x]) bot(x,y,cab[3],5); }
  if (v.fa) for (let y=11;y<16;y++) for (let x=12;x<40;x++){ const X=x+.5-26, Y=y+.5+abs(X)*abs(X)*.012-.4; if ((face(x,y)||M[y*T+x])&&Y>12.2&&Y<(v.fa===2?13.6:15.3)) bot(x,y,v.fa===1?(X>5?[206,208,210]:[246,246,244]):X>5?[14,14,16]:[34,34,38],5); }
  if (v.oc){ const c=[22,22,26]; for (const l of [0,1]){ const X=n=>l?26+n:25-n; for (let n=2;n<=8;n++){ bot(X(n),22,c,5); bot(X(n),27,c,5); } for (let y=23;y<27;y++){ bot(X(2),y,c,5); bot(X(8),y,c,5); if (v.oc===2) for (let n=3;n<8;n++) bot(X(n),y,[30,32,40],5); } bot(X(9),23,c,5); bot(X(10),23,c,5); } bot(25,23,c,5); bot(26,23,c,5); }
  // contorno e fundo
  const f0=o.fundo?rgb(o.fundo):mix(mix(camA,[214,222,217],.62),[255,255,255],lum(camA)<70?.1:0), f1=mix(f0,[40,60,54],.16), out=px.slice(); for (let y=0;y<T;y++) for (let x=0;x<T;x++){ const i=y*T+x; if (px[i]) continue; let c=0; for (const j of [y<T-1?i+T:-1,x>0?i-1:-1,x<T-1?i+1:-1,y>0?i-T:-1]) if (j>=0&&px[j]){ c=px[j]; break; } out[i]=c?pac(mix(px2(c),[10,8,14],.66)):o.limpo?0:pac(mix(f0,f1,floor(y/T*5)/4)); }
  return out; }
const px2=i=>[i&255,i>>8&255,i>>16&255];
// aparência por sorteio, sempre a mesma para o mesmo nome. l: aparências de quem é do mesmo país, em 'pele corte cor barba'
const COMUM=['1c20','2c11','1a21','5b01','6n01','2n11','1c30','3b01','4n02','2o16','1s20','2c03','6b00','1j21','3c01','1c41','5n06','2r11','1b26','7b01'];
function sorteio(nome,l,o={}){ const q=semente(nome), m=l?.length?l:COMUM, t=m[q(m.length)], v={pe:+t[0],es:parseInt(t[1],36)-10,ca:+t[2],ba:+t[3]}; return detalhes(v,nome,o); }
// o que a foto não diz (olhos, nariz, boca) sai do nome, dentro do que combina com a pele e o cabelo
function detalhes(v,nome,o={}){ const q=semente('d'+nome), r=q(100); v.ol=v.pe>=4?(r<82?0:1):v.pe>=2?(r<34?0:r<74?1:r<86?2:3):v.ca>=3&&v.ca<6||v.ca===8?(r<22?1:r<34?2:r<52?3:r<84?4:5):(r<20?0:r<56?1:r<68?2:r<80?3:4); v.so??=q(3); v.fx??=q(6); v.nz=q(4); v.bo=q(4)===3&&q(2)?1:q(4); v.id=q(9973)+1; if (v.cb==null&&v.ca>3&&v.ca<8&&(v.pe>1||v.ca===5||v.ca===7)&&v.ca!==6) v.cb=v.pe>3?0:v.pe>1?1:2; return v; }
return {T,PELE,CAB,OLHO,desenha,semente,ruido,rgb,mix,sorteio,detalhes};
})();
if (typeof module!=='undefined') module.exports=ROSTO;
