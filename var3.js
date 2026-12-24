// O VAR na tela: a checagem, a linha de impedimento no lance congelado, o árbitro no monitor e a decisão.
// As regras e o tempo de cada etapa ficam em campo.js; aqui só se mostra o que está em J.var.
'use strict';
const VARTV=(()=>{
const {L,H,GY,cl,duraVar,temMon,cmVar,bomVar}=CAMPO, {cos,sin,tan,atan,atan2,hypot,min,max,abs,PI}=Math;
// o monitor à beira do campo, o lugar do árbitro na frente dele e quanto tempo a câmera mostra os dois
const MX=L/2+4.6, JX=MX-.1, JY=-1.72, NOMON=1.9;
const AZ=[.16,.8,1], AM=[1,.8,.12], VM=[1,.2,.16], VE=[.25,.93,.45];
let x=null, E=null, v=null, chave='', et=-1, R=null, g=null, f0=0, med=null, arb0=null, V={}, tx='';
const junta=(a,b,k)=>a+(b-a)*k, liso=(a,b,t)=>{ const k=cl((t-a)/(b-a),0,1); return k*k*(3-2*k); }, mira=(c,X,Y,Z)=>Object.assign(c,{th:atan2(Y-c.y,X-c.x),fi:atan2(Z-c.z,hypot(X-c.x,Y-c.y))});
const juizDe=()=>x?.S()?.gente.find(a=>a.tipo==='arb'), mim=()=>x.J(), nomeT=s=>{ const c=MC.G.C[mim().M.t[s].c]; return MC.art(c,'do'); }, camisa=i=>{ const J=mim(), p=J.P[i]; return p?J.M.t[p.s].num?.[p.id]:null; };

// ---------- quadro na tela ----------
// ctx: arena, S(), J(), boneco(i), trecho(f,a,b): cópia da fita em volta do quadro f, enche(R,g,q): põe um quadro da fita na partida R, estado(): partida de mentira, fn(): quadros já gravados, rede
function abre(arena,ctx){ fecha(); x={arena,...ctx}; const d=document.createElement('div'); d.className='jvarq'; d.hidden=true; d.innerHTML=`<div class="jvmon" hidden><i></i><i></i><i></i><i></i><b></b><time></time><u><s></s></u></div><span class="jvn a" hidden></span><span class="jvn d" hidden></span><span class="jvn p" hidden></span><div class="jvar" role="status"><b class="jvt"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="2.500" y="4.500" width="19" height="12.500" rx="1.500"/><path d="M8.500 20.500h7"/></svg>VAR</b><p><strong></strong><span></span></p><em hidden><b></b><small></small></em></div>${ctx.rede?'':'<button class="jvp" type="button">Pular a revisão</button>'}`; const chip=document.createElement('p'); chip.className='jvchip'; chip.hidden=true; chip.innerHTML='<b>VAR</b><span>Gol em checagem</span>'; arena.append(d,chip);
  const q=s=>d.querySelector(s); E={d,chip,mon:q('.jvmon'),cam:q('.jvmon b'),tm:q('.jvmon time'),barra:q('.jvmon s'),na:q('.jvn.a'),nd:q('.jvn.d'),np:q('.jvn.p'),p:q('.jvar'),st:q('strong'),sp:q('.jvar p span'),em:q('em'),eb:q('em b'),es:q('em small')}; q('.jvp')?.addEventListener('click',e=>{ e.stopPropagation(); pula(1); }); }
function fecha(){ E?.d.remove(); E?.chip.remove(); x=E=v=R=g=med=arb0=null; chave=tx=''; et=-1; }
function diz(st,sp,cls='',em=null){ const k=st+'|'+sp+'|'+cls+'|'+(em||''); if (k===tx) return; tx=k; E.st.textContent=st; E.sp.textContent=sp; E.p.className='jvar'+(cls?' '+cls:''); E.em.hidden=!em; if (em){ E.eb.textContent=em[0]; E.es.textContent=em[1]; } }
// o gol que vai para a revisão já avisa durante a festa
function chip(J){ const c=J.fase==='gol'&&J.golT>1.5&&J.golA?.lc&&J.golA.lc.m>=-.6; if (E.chip.hidden===!c) return; E.chip.hidden=!c; }
function quadro(J,dt){ if (!x) return; const q=J.fase==='var'?J.var:null; if (!q){ if (v) sai(); return chip(J); } const k=q.k+q.t0; if (k!==chave){ chave=k; entra(J,q); } v=q; if (q.et!==et){ et=q.et; etapa(J,q); } andamento(J,q); }
function entra(J,q){ v=q; et=-1; R=g=med=null; V={}; tx=''; const a=juizDe(); arb0=a?{x:cl(a.x,4,L-4),y:cl(a.y,4,H-4)}:null; f0=x.fn()-Math.round((q.ha||0)*30); if (temMon(q)&&(q.ha||0)>1.1) g=x.trecho(f0,64,40); E.chip.hidden=true; E.d.hidden=false; x.arena.classList.add('emvar'); }
function sai(){ v=R=g=med=arb0=null; chave=tx=''; et=-1; V={}; E.d.hidden=E.mon.hidden=E.na.hidden=E.nd.hidden=E.np.hidden=true; x.arena.classList.remove('emvar'); }
// o que se revê, em poucas palavras
const assunto=q=>q.k==='imp'?q.pe?`Impedimento antes do pênalti: ${q.ni}`:`Possível impedimento de ${q.ni}`:q.k==='pen'?`O pênalti de ${q.ni} em ${q.no}`:q.k==='nao'?q.mao?`Possível toque de mão de ${q.ni}`:`Possível pênalti de ${q.ni} em ${q.no}`:q.k==='ver'?`O vermelho direto para ${q.ni}`:`Possível vermelho para ${q.ni}`;
function etapa(J,q){ V={}; if (q.et===0) return diz('Checagem do VAR',assunto(q),'le'); if (q.et===1){ if (q.k==='imp'&&q.lc){ congela(J,q); diz('Momento do passe',assunto(q)); } else { g=g||x.trecho(f0,64,40); R=g?x.estado():null; diz('Revisão no monitor',assunto(q),'le'); } return; } R=null; E.mon.hidden=E.na.hidden=E.nd.hidden=E.np.hidden=true; const [st,sp,bom]=veredito(J,q); diz(st,sp,bom?'ok':'no'); if (q.k==='imp'&&!q.pe&&!q.ok) x.anulou?.(q); }
// a decisão e o que o árbitro anuncia
function veredito(J,q){ const n=camisa(q.i), quem=(i,nm)=>{ const c=camisa(i); return c?`o camisa ${c}, ${nm},`:nm; }, cm=q.m!=null?cmVar(q.m)+' cm':'', ini='Após a checagem do VAR, ';
  if (q.k==='imp'){ if (q.ok) return ['Gol confirmado',`${ini}${quem(q.i,q.ni)} estava em posição legal por ${cm}.`,1]; return [q.pe?'Pênalti anulado':'Gol anulado',`${ini}${quem(q.i,q.ni)} estava impedido por ${cm}${med?.parte?`, com ${med.parte} à frente`:''}.`,0]; }
  if (q.k==='pen') return q.ok?['Pênalti confirmado',`${ini}houve falta de ${q.ni} dentro da área.`,1]:['Pênalti anulado',ini+{bola:`${q.ni} tocou primeiro na bola.`,sim:`não houve falta. Simulação de ${q.no}.`,fora:'a falta foi fora da área.'}[q.mo],0];
  if (q.k==='nao') return q.ok?['Sem pênalti',ini+(q.mao?`o braço de ${q.ni} estava junto ao corpo.`:`não houve falta de ${q.ni}.`),0]:['Pênalti marcado',ini+(q.mao?`houve toque de mão de ${q.ni} na área.`:`houve falta de ${q.ni} dentro da área.`),1];
  if (q.k==='ver') return q.ok?['Vermelho mantido',`${ini}jogo brusco grave de ${q.ni}.`,1]:['Vermelho anulado',`${ini}a falta de ${q.ni} é para amarelo.`,0];
  return q.ok?['Amarelo mantido',`${ini}a falta de ${q.ni} foi só imprudente.`,1]:['Cartão vermelho',`${ini}jogo brusco grave de ${q.ni}.`,0]; }
function andamento(J,q){ if (q.et!==1) return; const t=q.t;
  if (q.k==='imp'){ if (!med) return; if (t<TL.d) diz('Momento do passe',assunto(q)); else if (t<TL.a) diz('Penúltimo defensor',med.nd); else if (t<TL.v) diz('Atacante',`Linha n${med.parte} de ${q.ni}`); else diz(q.m>0?'Impedido':'Posição legal',`${q.ni}, com ${med.parte} ${q.m>0?'à frente':'atrás da linha'}`,q.m>0?'no':'ok',[cmVar(q.m)+' cm',q.m>0?'além da linha':'antes da linha']); return; }
  const m=!!g&&t>=NOMON; if (E.mon.hidden===m){ E.mon.hidden=!m; if (m) diz('Revisão no monitor',assunto(q)); } if (m){ const [s,n]=naFita(t); E.cam.textContent='Câmera '+(n?4:2); E.tm.textContent=n?'Lenta':'Normal'; E.barra.style.scale=cl(s/(g.n-1),0,1)+' 1'; } }
function pula(ja){ const J=x&&mim(); if (!J||J.fase!=='var'||x.rede||!ja&&J.var.t<.5) return false; return CAMPO.pulaVar(J); }

// ---------- o lance congelado ----------
// quando entra cada linha: a da defesa, a do ataque e o veredito
// a última é a hora em que a câmera desce até o pé, ou a parte do corpo que decidiu
const TL={d:1.4,a:3.1,v:4.6,z:5.4};
// até onde vai o corpo na direção do gol, sem contar braço nem mão
function alcance(r,i,d){ const p=r.P[i], [pose,q,ang,,esp]=CENA.acao(x.S(),r,p,i), e=VISAO.escala(x.boneco(i)?.v)||1; let o=typeof pose==='string'?CORPO.POSE[pose](q):pose; if (esp) o=CORPO.espelho(o); o=CORPO3.ossos(o,1); const c=cos(ang), s=sin(ang), anda=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]; let m=null;
  for (const [n,h,rr] of [['a cabeça',anda(o[2][0],o[2][3],.16),.1],['o ombro',o[9][0],.075],['o ombro',o[10][0],.075],['o tronco',anda(o[1][0],o[1][3],.3),.13],['o quadril',o[0][0],.13],['o joelho',o[5][0],.062],['o joelho',o[6][0],.062],['o pé',o[7][0],.05],['o pé',o[8][0],.05],['o pé',anda(o[7][0],o[7][3],-.19),.03],['o pé',anda(o[8][0],o[8][3],-.19),.03]]){ const X=p.x+(c*h[1]-s*h[0])*e, Y=p.y+(s*h[1]+c*h[0])*e, u=d*X+rr*e; if (!m||u>m.u) m={u,n,X:d*u,Y,Z:max(.03,h[2]*e)}; } return m; }
function congela(J,q){ const l=q.lc, d=J.dir[l.s]; R=x.estado(); l.f.forEach((f,i)=>{ const p=R.P[i]; if (p) Object.assign(p,{x:f[0],y:f[1],fx:f[2],fy:f[3],run:f[4],ani:f[5]||'',at:f[6],lado:f[7]||0,vx:f[8],vy:0,fora:!!f[9],st:0}); }); Object.assign(R.B,{x:l.b[0],y:l.b[1],z:l.b[2],own:-1});
  const A=R.P[l.k], a=alcance(R,l.k,d), D=l.d>=0?alcance(R,l.d,d):{u:d*l.b[0]+.11,X:l.b[0]+d*.11,Y:l.b[1],Z:.11,n:'a bola'}, dx=l.m-(a.u-D.u); A.x+=d*dx; a.u+=dx; a.X+=d*dx;
  const pd=l.d>=0?R.P[l.d]:R.B, dy=A.y-pd.y; let s=abs(dy)>1?Math.sign(dy):A.y>GY?-1:1; if (A.y+s*9>H+5||A.y+s*9<-5) s=-s;
  med={d,s,a,D,A,pd,p:l.i>=0?R.P[l.i]:null,parte:a.n,nd:l.d>=0?`Linha n${D.n} de ${R.P[l.d].nome}`:'A linha é a da bola'};
  // quem fica entre a câmera e os dois sai da imagem
  const y1=s>0?max(A.y,pd.y):min(A.y,pd.y); med.some=new Set(R.P.filter(p=>p!==A&&p!==pd&&!p.fora&&(p.y-min(A.y,pd.y))*1>-.6*(s>0)-99*(s<0)&&(s>0?p.y>min(A.y,pd.y)-1.2:p.y<max(A.y,pd.y)+1.2)&&abs(p.x-D.X)<2.6+abs(p.y-y1)*.12&&abs(p.y-(A.y+pd.y)/2)<34)); }
// abre a lente até os pontos caberem na imagem, longe da faixa de baixo e do placar
function cabe(c,as,pts,teto=1.25){ const ct=cos(c.th),st=sin(c.th),cf=cos(c.fi),sf=sin(c.fi); let k=tan(c.fov/2); for (const [X,Y,Z] of pts){ const dx=X-c.x,dy=Y-c.y,dz=Z-c.z, e=dx*ct+dy*st, w=e*cf+dz*sf, u=dy*ct-dx*st, h=dz*cf-e*sf; if (w<.5) continue; k=max(k,abs(u)/w/as/.8,h/w/.74,-h/w/.56); } c.fov=min(teto,2*atan(k)); return c; }
// a câmera desce do alto, dá a volta e termina alinhada com a linha da defesa
function voo(as,t){ const {d,s,a,D,A,pd}=med, pe=as<1, k1=liso(1.1,3,t), k2=liso(3.1,4.7,t), k4=liso(TL.z,TL.z+1.3,t), m3=(p,q,r)=>junta(junta(p,q,k1),r,k2), dy=abs(A.y-pd.y), al=m3(.98,.56,.05), el=m3(.42,.23,.27+min(.12,.5/(1+dy))), dist=m3(28,15+dy*.4,9.2+dy*.55), B=R.B;
  const X=m3((B.x+D.X)/2,D.X,(a.X+D.X)/2), Y=m3((B.y+A.y+pd.y)/3,(A.y+pd.y)/2,A.y*.55+pd.y*.45), Z=m3(.6,.9,.85), c={x:X+d*sin(al)*cos(el)*dist,y:Y+s*cos(al)*cos(el)*dist,z:sin(el)*dist+.2}; mira(c,X,Y,Z-(pe?.2:.35)*k2); const f=m3(.62,.5,.36+min(.16,dy*.012)); c.fov=pe?f*1.25:f; if (k1>0) cabe(c,as,[[A.x,A.y,0],[A.x,A.y,2],[pd.x,pd.y,0],[pd.x,pd.y,2]].map(p=>[junta(X,p[0],k1),junta(Y,p[1],k1),p[2]])); if (!k4) return c; const mx=(a.X+D.X)/2, T=[junta(X,mx,k4),junta(Y,a.Y,k4),junta(Z-(pe?.2:.35)*k2,max(.12,a.Z*.62)-(pe?.1:.16),k4)], w=cl(abs(a.X-D.X)*3,.55,2); Object.assign(c,{x:junta(c.x,mx+d*.3,k4),y:junta(c.y,a.Y+s*(2.5+w),k4),z:junta(c.z,max(.95,a.Z+.55),k4)}); mira(c,...T); c.fov=junta(c.fov,pe?.62:.44,k4); return c; }
const faixa=(X,y0,y1,h,c,a)=>{ const l=[], n=4; for (let i=0;i<n;i++) l.push({f:3,p:[X,(y0+y1)/2,h*(i+.5)/n],t:abs(y1-y0),h:h/n,c:[...c,a*[1,.72,.46,.22][i]],e:'gol'}); return l; };
function linhas(t){ const {a,D,A,pd}=med, l=[], fino=junta(.06,.02,liso(TL.z,TL.z+1.3,t)), kd=liso(TL.d,TL.d+.9,t), ka=liso(TL.a,TL.a+.8,t), kv=t>TL.v, m=v.m;
  if (t<TL.d+1&&med.p) l.push({f:1,p:[R.B.x,R.B.y,.03],t:1.5+.25*sin(t*7),c:[1,1,1,.95*(1-kd)],e:'chao'});
  const risco=(q,Y,k,c,h)=>{ if (k<=0) return; const y0=junta(Y,0,k), y1=junta(Y,H,k); l.push({f:3,p:[q.X,(y0+y1)/2,.025],t:fino,h:y1-y0,c:[...c,.96],e:'chao'},...faixa(q.X,y0,y1,h*k,c,.42)); if (q.Z>.25) l.push({f:3,p:[q.X,q.Y,q.Z/2],t:.035,h:q.Z,c:[...c,1],e:'gol'}); };
  risco(D,pd.y,kd,AZ,1.9); risco(a,A.y,ka,kv?m>0?VM:VE:AM,1.9); return l; }
// de perto, dois fios de prumo na altura do atacante mostram o espaço entre as linhas
const pontos=t=>{ const l=[], z=liso(TL.z,TL.z+1.3,t), p=(q,c)=>l.push({f:1,p:[q.X,q.Y,q.Z],t:junta(.26,.11,z),c:[...c,1],e:'tela'},{f:0,p:[q.X,q.Y,q.Z],t:junta(.09,.032,z),c:[1,1,1,1],e:'tela'}); if (t>TL.d+.5) p(med.D,AZ); if (t>TL.a+.4) p(med.a,t>TL.v?v.m>0?VM:VE:AM); const k=liso(TL.z+.3,TL.z+1.2,t); if (k>0) for (const [q,c] of [[med.D,AZ],[med.a,v.m>0?VM:VE]]){ const h=(med.a.Z+.32)*k; l.push({f:3,p:[q.X,med.a.Y,h/2],t:.016,h,c:[...c,.95],e:'tela'}); } return l; };
function nomes(t){ const poe=(el,q,on,n)=>{ if (!on){ el.hidden=true; return; } const [X,Y,k]=VISAO.ponto(q.x,q.y,2.15); if (k<1||X<.02||X>.98||Y<.02){ el.hidden=true; return; } if (el.textContent!==n) el.textContent=n; el.hidden=false; el.style.translate=`calc(${(X*PALCO.w).toFixed(1)}px - 50%) calc(${(Y*PALCO.h).toFixed(1)}px - 100%)`; }; poe(E.np,med.p||R.B,t<TL.d+.2&&!!med.p,'Passe de '+(med.p?.nome||'')); const z=t<TL.z+.4; poe(E.nd,med.pd,z&&t>TL.d+.3&&med.pd!==R.B,med.pd.nome||''); poe(E.na,med.A,z&&t>TL.a-.2,med.A.nome); E.na.className='jvn a'+(t>TL.v?v.m>0?' no':' ok':''); }

// ---------- o monitor ----------
// a fita passa duas vezes: a primeira quase na velocidade do jogo, a segunda bem lenta em volta do contato. Devolve o quadro e qual das duas é
function naFita(t){ const T=duraVar(v)[1]-NOMON, k=(t-NOMON)/T, c=g.f0; if (k<.5) return [cl(junta(c-46,c+26,k/.5),0,g.n-1.01),0]; return [cl(junta(c-13,c+11,min(1,(k-.5)/.44)),0,g.n-1.01),1]; }
function repete(as,t){ const n=naFita(t)[1], pe=as<1, s=v.y>GY?-1:1, d=v.x>L/2?-1:1; let c; if (n){ c={x:v.x+d*4.6,y:v.y+s*5.4,z:1.25}; mira(c,v.x,v.y,.72); c.fov=(pe?.86:.56)-.1*liso(.5,1,(t-NOMON)/(duraVar(v)[1]-NOMON)); } else { c={x:v.x+d*7,y:v.y+s*13.5,z:4.4}; mira(c,v.x,v.y,.6); c.fov=pe?.66:.42; } return c; }
const doMonitor=as=>{ const t=v.t, c={x:MX-3.15+t*.1,y:-4.15+t*.06,z:1.95}; mira(c,JX-.42,JY-.35,1.3); c.fov=as<1?.86:.56; return c; };

// ---------- o árbitro ----------
// que gesto ele faz agora. Quem chama é CENA, a cada quadro, no lugar da corrida atrás da bola
const marcaPen=(J,s)=>[J.dir[s]>0?11:L-11,GY]; // a marca do pênalti da área que o lado s defende
function juiz(a,J,dt,S){ const q=J.var, t=q.t, lado=k=>a.ang=k, para=(X,Y)=>lado(atan2(Y-a.y,X-a.x)); a.vx=a.vy=0; a.ato=0; a.carta=''; arb0=arb0||{x:cl(a.x,4,L-4),y:cl(a.y,4,H-4)};
  if (q.et===0){ a.x=arb0.x; a.y=arb0.y; const ini=q.k==='ver'?1.5:q.k==='pen'||q.pe?1.3:.5; if (t<ini){ if (q.k==='ver'){ a.pose='cartao'; a.carta='v'; para(q.x,q.y); } else if (q.k==='pen'||q.pe){ a.pose='aponta'; para(...marcaPen(J,q.pe?1-q.s:q.s)); } else { a.pose='apito'; lado(PI/2); } } else { a.pose='ouvido'; lado(PI/2-.15); } a.q=(t*.4)%1; return; }
  if (q.et===1){ if (temMon(q)){ a.x=JX; a.y=JY; lado(-PI/2); a.pose='monitor'; a.q=(t*.35)%1; } else { a.pose='ouvido'; a.q=(t*.4)%1; } return; }
  if (temMon(q)){ a.x=L/2-4.6; a.y=5.2; } else { a.x=arb0.x; a.y=arb0.y; } lado(PI/2-.1); if (t<1.25){ a.pose='telaVar'; a.q=min(.999,t/1.2); return; }
  a.q=(t*.5)%1; if (q.k==='imp'&&q.ok){ a.pose='aponta'; return para(L/2,GY); } if (q.k==='pen'&&q.ok||q.k==='nao'&&!q.ok){ a.pose='aponta'; return para(...marcaPen(J,q.s)); } if (q.k==='ver'||q.k==='am'){ if (q.k==='am'&&q.ok){ a.pose='corta'; return; } a.pose='cartao'; a.carta=q.k==='am'||q.ok?'v':'a'; return; }
  if (t<2.5||q.k==='nao'){ a.pose='corta'; return; } if (q.mo==='sim'){ a.pose='cartao'; a.carta='a'; return; } a.pose=q.mo==='bola'?'aponta':'bandAlta'; }

// ---------- câmeras ----------
function livra(c,a,d){ const X=cos(c.th), Y=sin(c.th), D=(a.x-c.x)*X+(a.y-c.y)*Y; return p=>{ if (p===a) return false; const u=(p.x-c.x)*X+(p.y-c.y)*Y; return u<D-(d??.8)&&abs((p.y-c.y)*X-(p.x-c.x)*Y)<1+max(0,u)*.7; }; }
// de frente, do lado com menos gente no caminho; chega um pouco mais perto enquanto fala
function deFrente(J,a,ang,as,t,z=1.24){ const pe=as<1, d0=pe?5.6:4.5; if (V.al==null){ const na=k=>J.P.filter(p=>{ if (p.fora||p===a) return false; const u=(p.x-a.x)*cos(k)+(p.y-a.y)*sin(k), w=(p.y-a.y)*cos(k)-(p.x-a.x)*sin(k); return u>-.4&&u<d0+1&&abs(w)<1.3; }).length; V.al=[.34,-.34,.7,-.7].map(k=>ang+k).reduce((m,k)=>na(k)<na(m)?k:m); } const d=d0-min(t,4)*.14, c={x:a.x+cos(V.al)*d,y:cl(a.y+sin(V.al)*d,-3,H+3),z:1.72}; mira(c,a.x,a.y,z); c.fov=pe?.8:.52; return c; }
// depois da decisão do gol a câmera procura quem fez
const reage=J=>v.k==='imp'&&!v.pe&&v.t>2.45&&J.golP>=0&&!J.P[J.golP]?.fora?J.P[J.golP]:null;
function desenha(J,dt){ if (!x||!PALCO.w) return false; const as=PALCO.w/max(1,PALCO.h), t=v.t, a=juizDe(), longe={x:-70,y:-70,pose:'parado',q:0,ang:0}; let c, op={};
  if (et===1&&v.k==='imp'&&med){ c=voo(as,t); const ok=PALCO.desenha(0,c,{cine:1,borra:.7,marcas:linhas(t),porCima:pontos(t),some:t>TL.d+.4?p=>med.some.has(p):null,gente:o=>o.tipo==='arb'?longe:null}); nomes(t); return ok; }
  if (et===1&&g&&R&&t>=NOMON){ c=repete(as,t); const n=naFita(t), k=n[1]&&abs(n[0]-g.f0)<9; op={some:livra(c,v,1.6),gente:o=>o.tipo==='arb'?longe:null,marcas:k?[{f:1,p:[v.x,v.y,.03],t:2.1,c:[1,.85,.15,.95],e:'chao'}]:null}; }
  else if (et===1&&temMon(v)&&a) c=doMonitor(as);
  else { const p=et===2?reage(J):null; if (p){ if (V.quem!==p){ V.quem=p; V.al=null; } const e=CENA.acao(x.S(),J,p,J.golP); c=deFrente(J,p,e[2]??atan2(p.fy,p.fx),as,t-2.45,1.2); op={some:livra(c,p)}; } else if (a){ if (et===2&&V.pose!==(a.pose==='telaVar')){ V.pose=a.pose==='telaVar'; V.al=V.al??null; } c=deFrente(J,a,PI/2-.1,as,t); op={some:livra(c,a)}; } else return false; }
  return PALCO.desenha(dt,c,{cine:1,...op}); }
// partida que se vê no lugar da de verdade: o lance congelado ou a fita
function cena(){ if (!v||et!==1||!R) return null; if (v.k==='imp') return R; if (!g||v.t<NOMON) return null; x.enche(R,g,naFita(v.t)[0]); return R; }

// ---------- câmera desenhada, em pixel ----------
// o centro da imagem e, no gramado, as duas linhas
const foco=()=>{ if (!v) return null; if (et===1&&v.k==='imp'&&med) return [med.D.X,(med.A.y+med.pd.y)/2]; if (et===1&&temMon(v)) return v.t<NOMON||!g?[MX,1.4]:[v.x,v.y]; const a=juizDe(); return a?[a.x,a.y-1]:null; };
// o quanto a câmera em pixel chega perto. k: o de sempre para ver uma pessoa; lar e alt: os metros que cabem na imagem sem chegar perto
const lente=(k,lar,alt)=>!v?0:et===1&&v.k==='imp'&&med?cl(min(lar/9,alt/(abs(med.A.y-med.pd.y)+9)),1.01,k*1.15):et===1&&g&&v.t>=NOMON?1.75:k;
function linha2(poe){ if (et!==1||v?.k!=='imp'||!med) return; const t=v.t, kd=liso(TL.d,TL.d+.9,t), ka=liso(TL.a,TL.a+.8,t); if (kd>0) poe(med.D.X,junta(med.pd.y,0,kd),junta(med.pd.y,H,kd),0); if (ka>0) poe(med.a.X,junta(med.A.y,0,ka),junta(med.A.y,H,ka),t>TL.v?v.m>0?2:3:1); }
return {abre,fecha,quadro,desenha,cena,juiz,pula,foco,lente,linha2,MX,get on(){ return !!v&&PALCO.on; },get v(){ return v; },get parado(){ return et===1&&v?.k==='imp'; },get med(){ return med; }};
})();
if (typeof module!=='undefined') module.exports=VARTV;
