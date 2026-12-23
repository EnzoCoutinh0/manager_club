// Câmeras dentro do campo: pelos olhos de quem você controla, ou logo atrás dele. As regras da partida são as mesmas de sempre.
// Aqui ficam para onde a câmera olha, a passagem de um jogador para o outro, o direcional, que vale para onde se olha, e as marcas
// que fazem falta sem a visão de cima: quem vai receber, onde a bola cai e para que lado estão a bola e o gol.
'use strict';
const OLHOS=(()=>{
const {L,GY,GW,G9,cl}=CAMPO, {cos,sin,atan,atan2,hypot,abs,min,max,tan,sign,sqrt,exp,PI}=Math, TAU=PI*2, suave=k=>{ k=cl(k,0,1); return k*k*(3-2*k); };
const CHAVE='modoc:olhos', MODOS=['','olhos','costas'], calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const opcao=()=>{ try{ const v=localStorage.getItem(CHAVE)||''; return MODOS.includes(v)?v:''; }catch{ return ''; } };
const volta=a=>((a+PI)%TAU+TAU)%TAU-PI, junta=(a,b,k)=>a+(b-a)*k, gira=(a,b,k)=>a+volta(b-a)*k;
let x=null, O=null, el=null, gir=0, arr=null, cru=[0,0];

// ---------- mouse ----------
// um clique no campo prende o mouse: mexer nele vira a cabeça, o botão esquerdo chuta e o direito passa. Esc solta e pausa.
// Onde o navegador não deixa prender, arrastar com o botão apertado também vira
let padg=[0,0], preso=false, quer=false, saindo=false, semP=false, erros=0, pz=0;
function prende(){ const c=PALCO.cv; if (!c?.requestPointerLock||semP||preso||performance.now()<pz) return; pz=performance.now()+1400; try{ c.requestPointerLock()?.catch?.(()=>{}); }catch{ semP=true; } }
function larga(){ if (preso){ saindo=true; document.exitPointerLock(); } }
function mudou(){ const p=!!PALCO.cv&&document.pointerLockElement===PALCO.cv; if (p===preso) return; preso=p; if (p){ quer=true; erros=0; arr=null; x?.diz('mouse'); return; } const meu=saindo; saindo=false; x?.botao('chute',false); if (!meu&&vale()) x.pausa(); }
function falhou(){ if (!quer) semP=true; else if (++erros>2){ quer=false; erros=0; } }
const vira=(dx,dy,k)=>{ O.th=volta(O.th+dx*k); O.fo=cl(O.fo-dy*k*.7,-.55,.5); O.solto=1.4; O.w=0; };
const aperta=v=>e=>{ if (!preso||!vale()) return; e.preventDefault(); const a=['chute','','passe'][e.button]; if (a) x.botao(a,v); }, baixou=aperta(true), subiu=aperta(false);

// ---------- quando a câmera entra e sai ----------
const quem=J=>J.sid!=null?J.solo:J.ctl;
// na disputa de pênaltis, na festa do gol e no intervalo vale a câmera da TV
const cabe=J=>!!opcao()&&PALCO.da&&J.hum>=0&&!x.opc.dois&&!J.pen&&(J.fase==='jogo'||J.fase==='parada'||J.fase==='gol'&&J.golT<1.25)&&!(J.tr&&!J.tr.t?.hab);
function abre(arena,ctx){ fecha(); x=ctx; const d=document.createElement('div'); d.className='olh'; d.hidden=true; d.innerHTML='<i class="olb" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 9-14 9z"/></svg></i><i class="olg" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 9-14 9z"/></svg><b>Gol</b></i>'; arena.append(d); el={d,arena,b:d.children[0],g:d.children[1]};
  const c=PALCO.cv; if (c){ c.addEventListener('pointerdown',e=>{ if (!vale()||preso) return; if (e.pointerType==='mouse') prende(); try{ c.setPointerCapture(e.pointerId); }catch{} arr={id:e.pointerId,x:e.clientX,y:e.clientY}; }); c.addEventListener('pointermove',e=>{ if (!vale()) return; if (preso) return vira(cl(e.movementX,-220,220),cl(e.movementY,-220,220),.0024); if (!arr||arr.id!==e.pointerId) return; vira(e.clientX-arr.x,e.clientY-arr.y,2.2/max(320,min(PALCO.w,900))); arr.x=e.clientX; arr.y=e.clientY; }); c.addEventListener('mousedown',baixou); c.addEventListener('mouseup',subiu); document.addEventListener('pointerlockchange',mudou); document.addEventListener('pointerlockerror',falhou); const f=()=>{ arr=null; }; c.addEventListener('pointerup',f); c.addEventListener('pointercancel',f); } }
function fecha(){ larga(); document.removeEventListener('pointerlockchange',mudou); document.removeEventListener('pointerlockerror',falhou); preso=saindo=false; el?.d.remove(); el=O=x=arr=null; gir=0; }
const solta=()=>{ larga(); gir=0; padg=[0,0]; arr=null; cru=[0,0]; if (O) O.meia=null; };
// a câmera está nos olhos do jogador e é ela que manda agora
const vale=()=>!!O&&O.f==='on'&&!COBRANCA.on;
function sai(){ if (!O) return; if (O.f==='on'){ if (COBRANCA.on){ O=null; mostra(false); return; } O.f='fora'; O.t=0; PALCO.escuro(true); } else if (O.f==='escuro'){ PALCO.escuro(false); O=null; } }
function mostra(v){ if (!v) larga(); if (!el) return; el.d.hidden=!v; el.arena.classList.toggle('olhos',v); }
function quadro(J,dt){ if (!x) return; if (opcao()&&!PALCO.da) x.diz('nao'); const i=quem(J), q=cabe(J)&&i>=0&&J.P[i]&&!J.P[i].fora; if (O) O.t+=dt;
  if (O?.f==='fora'){ if (O.t<.17) return; O=null; mostra(false); if (!COBRANCA.on){ PALCO.mostra(false); x.centra(); } PALCO.escuro(false); return; }
  if (!q){ if (O?.f==='on'&&i<0&&cabe(J)&&O.t-O.vi<1.5) return; return sai(); }
  if (COBRANCA.on){ if (O?.f==='on'){ O.cob=1; mostra(false); } return; }
  if (!O){ if (!PALCO.morno(9)){ if (PALCO.da) x.diz('prepara'); return; } O={f:'escuro',t:0,i,vi:0}; PALCO.escuro(true); return; }
  if (O.f==='escuro'){ if (O.t<.18) return; entra(J,i); PALCO.mostra(true); PALCO.escuro(false); mostra(true); x.diz('entrou'); return; }
  PALCO.mostra(true); if (O.cob){ O.cob=0; mostra(true); O.i=i; O.th=rumoDe(J,J.P[i]); voa(VISAO.cam,.6); } O.vi=O.t; if (quer&&!preso&&document.hasFocus()) prende(); if (i!==O.i) troca(J,i); }
function entra(J,i){ const p=J.P[i]; Object.assign(O,{f:'on',t:0,vi:0,i,th:rumoDe(J,p),fi:-.12,fo:0,w:0,solto:0,meia:null,par:'',vt:1,vT:0,de:null,z:null,fv:0,rec:-1,rt:0,rol:0,lado:0}); }
// no treino de habilidades o destino é a próxima porta de cones ou o companheiro da vez. Na partida é o gol
function meta(J,s){ const t=J.tr?.t; if (t?.hab){ const g=t.portas?.[t.g], r=J.P[t.alvo]; if (g) return [(g[0]+g[2])/2,(g[1]+g[3])/2,.3,'Cones']; if (r&&!r.fora) return [r.x,r.y,1.2,'Alvo']; } return [CAMPO.gx(J,s),GY,1.2,'Gol']; }
// para onde olhar ao chegar: quem está com a bola olha para a frente, os outros para ela
const rumoDe=(J,p)=>{ const B=J.B, d=hypot(B.x-p.x,B.y-p.y); if (d>1.6) return atan2(B.y-p.y,B.x-p.x); if (!J.tr?.t?.hab) return atan2(p.fy,p.fx); const m=meta(J,p.s); return atan2(m[1]-p.y,m[0]-p.x); };
function voa(c,T){ O.de={x:c.x,y:c.y,z:c.z,th:c.th,fi:c.fi,fov:c.fov}; O.vt=0; O.vT=T; }
// o controle passou para outro jogador: a câmera voa até ele
function troca(J,i){ const p=J.P[i], c=VISAO.cam, D=hypot(p.x-c.x,p.y-c.y); O.i=i; O.th=rumoDe(J,p); O.w=0; O.fo=0; O.solto=0; O.meia=null; O.par=''; O.z=null; voa(c,calmo?.01:cl(.3+D*.012,.34,.75)); }

// ---------- para onde a câmera olha ----------
const GIRO=2.7;
function olhar(J,dt){ const p=J.P[O.i], B=J.B, X=CAMPO.gx(J,p.s), par=J.fase==='parada'?J.par:null, bate=par?.cob===O.i, com=B.own===O.i&&!par, dx=B.x-p.x, dy=B.y-p.y, db=hypot(dx,dy), b=db>.5?atan2(dy,dx):O.th, [kx,ky]=cru, m=hypot(kx,ky), a=m>.2?atan2(kx,-ky):0, gol=atan2(GY-p.y,X-p.x), mt=meta(J,p.s), rumo=atan2(mt[1]-p.y,mt[0]-p.x);
  let q=null, k=2.4, mx=GIRO; O.solto=max(0,O.solto-dt); const g=gir||padg[0]; if (g){ O.th+=g*2.6*dt; O.solto=1.4; O.w=0; } if (padg[1]){ O.fo=cl(O.fo-padg[1]*1.3*dt,-.55,.5); O.solto=1.4; }
  if (bate){ // bola parada: o direcional vira o corpo
    const c=par.tipo+par.s+par.cob; if (O.par!==c){ O.par=c; O.th=par.tipo==='escanteio'?atan2(GY-p.y,X-sign(X-L/2)*9-p.x):par.tipo==='lateral'?atan2(sign(GY-p.y)*1,J.dir[p.s]*.55):par.tipo==='falta'?gol:atan2(p.fy,p.fx); } if (!g) O.th+=kx*1.75*dt; O.w=0; }
  else if (com){ O.par=''; const carga=x.carga(); if (preso) O.meia=null; else if (carga>0){ q=abs(volta(gol-O.th))<1.1?gol:null; k=1.6; mx=.8; } else if (m>.2){ if (abs(a)>2.2){ if (O.meia==null) O.meia=O.th+a; q=O.meia; k=4; mx=4.4; } else { if (O.meia!=null&&abs(a)<.5) O.meia=null; q=(O.meia??O.th)+(O.meia!=null?0:a); if (O.meia==null) k=1.9; } } else { O.meia=null; const v=hypot(p.vx,p.vy); if (!O.solto) q=v>1.6?atan2(p.fy,p.fx):rumo, mx=v>1.6?GIRO:1.7; } }
  else { O.par=''; O.meia=null; const nosso=B.own>=0&&J.P[B.own].s===p.s&&B.rec!==O.i; mx=3.9; k=4.6; if (O.solto){ if (m>.2&&nosso) O.solto=max(O.solto,.3); } else if (nosso&&m>.2) q=b+cl(volta((abs(a)<2.2?O.th+a:O.th)-b),-.7,.7), k=2.6; else if (db>.9) q=b; }
  const alvo=q==null?0:cl(volta(q-O.th)*k,-mx,mx); O.w+=(alvo-O.w)*min(1,dt*11); O.th=volta(O.th+O.w*dt);
  // para cima ou para baixo: acompanha a bola sem perder o horizonte
  const v=hypot(p.vx,p.vy), el=atan2(B.z-1.6,max(.8,db)); let f=com||bate&&par.tipo!=='lateral'?-.42+min(.1,v*.013):cl(el*.62-.05,-.44,.5); if (!O.solto) O.fo*=exp(-dt*2.5); O.fi+=(f-O.fi)*(1-exp(-dt*5)); return {p,v,com}; }
// a cabeça do boneco, com o movimento que ele está fazendo
const KO=new Float32Array(CORPO3.NO*12); function cabeca(J,i){ const p=J.P[i], g=x.boneco(i), e=CENA.acao(x.S(),J,p,i); let P=typeof e[0]==='string'?CORPO.POSE[e[0]](e[1]):e[0]; if (e[4]) P=CORPO.espelho(P); const o=CORPO3.ossos(P,g?.v.lg||1), k=VISAO.escala(g?.v), Q=e[0]==='corrida'||e[0]==='trote'?{...P,b:P.b.map(([h,a,c,d])=>[h*.55-.12,a,c*.82,d])}:P; CORPO3.quadro(o,e[5]??p.x,e[6]??p.y,e[2],e[3]||0,k,0,KO); return {e,P:Q,p:[KO[27]+KO[26]*.17,KO[31]+KO[30]*.17,KO[35]+KO[34]*.17],k}; }
function camera(J,dt){ const {p,v}=olhar(J,dt), pe=PALCO.w<PALCO.h, as=PALCO.w/max(1,PALCO.h), h=cabeca(J,O.i), th=O.th, fx=cos(th), fy=sin(th), corre=cl((v-6)/3,0,1); let c;
  if (opcao()==='costas'){ const r=(pe?6.2:5.2)*x.longe(); if (O.z==null) O.z=[p.x,p.y]; const k=1-exp(-dt*9); O.z[0]+=(p.x-O.z[0])*k; O.z[1]+=(p.y-O.z[1])*k; c={x:O.z[0]-fx*r-fy*.55,y:O.z[1]-fy*r+fx*.55,z:(pe?2.9:2.45)*(.55+.45*x.longe()),th,fi:cl(O.fi*.45-.12,-.3,.2)+O.fo,fov:max(pe?1.05:.86,2*atan(tan(.5)/as))}; }
  else { if (O.z==null) O.z=[h.p[0]-p.x,h.p[1]-p.y,h.p[2]]; const k=1-exp(-dt*(calmo?4:13)), kz=1-exp(-dt*(calmo?3:9)); O.z[0]+=(h.p[0]-p.x-O.z[0])*k; O.z[1]+=(h.p[1]-p.y-O.z[1])*k; O.z[2]+=(h.p[2]-O.z[2])*kz; const rol=calmo?0:cl(-O.w*.012,-.035,.035); O.rol+=(rol-O.rol)*(1-exp(-dt*6)); O.fv+=((calmo?0:corre*.07)-O.fv)*(1-exp(-dt*3)); c={x:p.x+O.z[0]+fx*.07,y:p.y+O.z[1]+fy*.07,z:max(.35,O.z[2]),th,fi:cl(O.fi+O.fo,-1.1,.9),fov:(pe?1.6:max(1.2,2*atan(tan(.6)/as)))+O.fv,rol:O.rol}; }
  O.cab=h; if (O.vt<O.vT){ O.vt+=dt; const u=suave(O.vt/O.vT), d=O.de, D=hypot(c.x-d.x,c.y-d.y); c={x:junta(d.x,c.x,u),y:junta(d.y,c.y,u),z:junta(d.z,c.z,u)+sin(PI*u)*cl((D-6)*.09,0,2.2),th:gira(d.th,c.th,u),fi:junta(d.fi,c.fi,u),fov:junta(d.fov,c.fov,u),rol:0}; } return c; }

// ---------- comandos ----------
// o direcional vale para onde se olha: para cima é em frente. Recebe o que a pessoa apertou e devolve a direção do campo
function ent(e){ cru=[cl(e.x,-1,1),cl(e.y,-1,1)]; e.cam=vale()?1:0; if (!e.cam) return; const J=x.J(), [kx,ky]=cru, m=hypot(kx,ky); if (J.fase==='parada'&&J.par?.cob===O.i){ if (m>.2||O.solto){ e.x=cos(O.th); e.y=sin(O.th); } return; } if (m<.05){ e.x=e.y=0; return; } if (O.meia!=null){ e.x=cos(O.meia)*m; e.y=sin(O.meia)*m; return; } const c=cos(O.th), s=sin(O.th); e.x=-c*ky-s*kx; e.y=-s*ky+c*kx; }
// na hora do comando, sem direção apertada vale para onde a câmera olha. O chute vai para o lado do gol que a mira mostra
function aponta(e,a){ if (!vale()) return; const J=x.J(), B=J.B; if (a==='chute'&&(B.own===O.i||J.par?.cob===O.i)){ const X=CAMPO.gx(J,J.P[O.i].s); if (abs(X-B.x)<=48){ e.x=sign(X-B.x)*.3; e.y=canto(J); return; } } if (!e.x&&!e.y||preso&&a!=='troca'){ e.x=cos(O.th); e.y=sin(O.th); } }
// de -1 a 1, o canto do gol: o lado apertado, ou para onde se olha. De frente para o goleiro, o lado mais aberto
function canto(J){ const B=J.B, p=J.P[O.i], X=CAMPO.gx(J,p.s), d=sign(X-B.x), c=cos(O.th)*d, kx=cru[0]; if (!preso&&abs(kx)>.3) return kx*d*.95; const y=c>.3?B.y+sin(O.th)/c*abs(X-B.x):GY, f=(y-GY)/3.2; if (preso||abs(f)>.4) return cl(f,-.95,.95); const g=J.P.find(o=>o.s!==p.s&&o.gk&&!o.fora), l=g?GY-g.y:0; if (!O.lado||abs(l)>.5) O.lado=sign(l)||1; return O.lado*.75; }
function tecla(c,desce){ if (c==='KeyV'){ if (desce) x?.troca?.(); return true; } if (c!=='KeyQ'&&c!=='KeyE'||!vale()) return false; const l=c==='KeyE'?1:-1; gir=desce?l:gir===l?0:gir; return true; }

// ---------- marcas ----------
const AMA=[1,.82,.12,1], BRA=[1,1,1,1], CIA=[.25,.82,1,1], LAR=[1,.43,.06,1];
const longe=(a,b)=>max(1,hypot(a-VISAO.cam.x,b-VISAO.cam.y)/14), aponte=(l,J,X,Y,Z,c,t=.42)=>{ if (hypot(X-VISAO.cam.x,Y-VISAO.cam.y)<3.4) return; const k=longe(X,Y)*t, s=abs(sin(J.t*5))*.08; l.push({f:2,p:[X,Y,Z+s+k*.5],t:k*1.25,h:k*1.25,c:[.03,.06,.05,.85],e:'tela'},{f:2,p:[X,Y,Z+s+k*.5],t:k,h:k,c,e:'tela'}); };
function marcas(J,dt){ const B=J.B, p=J.P[O.i], chao=[], cima=[], com=(B.own===O.i||J.fase==='parada'&&J.par?.cob===O.i&&J.par.ok)&&J.fase!=='gol', seta=(...a)=>aponte(cima,J,...a);
  if (opcao()==='costas') chao.push({f:1,p:[p.x,p.y,.02],t:1.5,c:[...AMA.slice(0,3),.9],e:'chao'});
  // quem recebe se a bola sair agora
  if (com&&!J.tr?.t?.hab){ if ((O.rt-=dt)<=0){ O.rt=.14; const e={x:J.ent.x,y:J.ent.y}; if (preso||!e.x&&!e.y){ e.x=cos(O.th); e.y=sin(O.th); } O.rec=CAMPO.recebe(J,O.i,e.x,e.y); } const r=J.P[O.rec]; if (r&&!r.fora&&x.carga()<=0){ chao.push({f:1,p:[r.x,r.y,.02],t:1.7*longe(r.x,r.y)**.5,c:[...CIA.slice(0,3),.95],e:'chao'}); seta(r.x,r.y,1.96,CIA,.3); } }
  // a bola no alto: onde ela cai
  if (B.own<0&&J.fase==='jogo'&&(B.z>1.3||B.vz>3.4)&&!B.chute){ const t=(B.vz+sqrt(B.vz*B.vz+2*G9*max(0,B.z)))/G9, X=B.x+B.vx*t, Y=B.y+B.vy*t, k=1+min(1.2,t)*.8; chao.push({f:1,p:[X,Y,.02],t:1.4*k,c:[1,1,1,.85],e:'chao'},{f:0,p:[X,Y,.02],t:.3,c:[1,1,1,.85],e:'chao'}); }
  if (!com&&B.own!==O.i&&J.fase==='jogo'){ const d=hypot(B.x-p.x,B.y-p.y), dono=J.P[B.own]; if (d>7) seta(B.x,B.y,dono?max(2.1,B.z+.4):B.z+.5,BRA,.24); }
  // a mira do chute
  const f=x.carga(); if (com&&f>0){ const X=CAMPO.gx(J,p.s); if (abs(X-B.x)<=48) cima.push({f:1,p:[X,GY+canto(J)*2.75,.35+f*f*2.1],t:1.5,h:1.25,c:f>.9?[1,.32,.24,1]:AMA,e:'gol'},{f:0,p:[X,GY+canto(J)*2.75,.35+f*f*2.1],t:.18,c:f>.9?[1,.32,.24,1]:AMA,e:'gol'}); }
  treino(J,chao,cima); return {chao,cima}; }
// o que o treino põe em campo: cones, portas e o companheiro da vez
function treino(J,chao,cima){ const t=J.tr?.t, seta=(...a)=>aponte(cima,J,...a); if (t?.hab){ (t.portas||[]).forEach((g,n)=>{ if (n<t.g) return; const vez=n===t.g, c=vez?CIA:[.92,.95,.93,.6]; for (const [X,Y] of [[g[0],g[1]],[g[2],g[3]]]) cone(chao,X,Y,vez?CIA:LAR); for (let k=1;k<8;k++) chao.push({f:0,p:[junta(g[0],g[2],k/8),junta(g[1],g[3],k/8),.02],t:.16*max(1,hypot(g[0]-VISAO.cam.x,g[1]-VISAO.cam.y)/24),c,e:'chao'}); if (vez) seta((g[0]+g[2])/2,(g[1]+g[3])/2,1.5,CIA,.34); }); const r=J.P[t.alvo]; if (r&&!r.fora){ chao.push({f:1,p:[r.x,r.y,.02],t:2,c:CIA,e:'chao'}); seta(r.x,r.y,1.96,CIA,.36); } } for (const c of t?.cones||[]) cone(chao,c.x??c[0],c.y??c[1],LAR); }
// de longe o cone cresce um pouco, para não sumir na câmera da TV
const cone=(l,X,Y,c)=>{ const k=max(1,hypot(X-VISAO.cam.x,Y-VISAO.cam.y)/20); l.push({f:2,p:[X,Y,.21*k],t:.36*k,h:.44*k,c:[.05,.05,.04,.5],e:'tela',g:PI},{f:2,p:[X,Y,.2*k],t:.3*k,h:.4*k,c,e:'tela',g:PI}); };
// setas na borda da tela: para que lado estão a bola e, para quem está com ela, o gol
function bordas(J){ const B=J.B, p=J.P[O.i], [X,Y,Z,nome]=meta(J,p.s), com=B.own===O.i, põe=(e,v,ax,ay)=>{ if (e.hidden===!v) ; else e.hidden=!v; if (!v) return; const l=volta(atan2(ay-VISAO.cam.y,ax-VISAO.cam.x)-VISAO.cam.th)<0; e.classList.toggle('esq',l); }, fora=(a,b,c)=>{ const [u,,k]=VISAO.ponto(a,b,c); return k<.2||u<.015||u>.985; }; põe(el.b,!com&&J.fase==='jogo'&&fora(B.x,B.y,B.z),B.x,B.y); põe(el.g,com&&J.fase==='jogo'&&fora(X,Y,Z),X,Y); if (el.g.lastChild.textContent!==nome) el.g.lastChild.textContent=nome; }
function desenha(J,dt){ if (!O||O.f==='escuro') return false; if (!J.P[O.i]) return false; const c=camera(J,dt), h=O.cab, i=O.i, g=x.boneco(i), p=J.P[i], eu=opcao()==='olhos'&&hypot(c.x-h.p[0],c.y-h.p[1],c.z-h.p[2])<.75; Object.assign(VISAO.cam,{x:c.x,y:c.y}); const m=marcas(J,dt), e=h.e; const B=J.B, db=hypot(B.x-c.x,B.y-c.y), leva=eu&&!p.gk&&(B.own===i||J.fase==='parada'&&J.par?.cob===i&&J.par.tipo!=='lateral'&&db<1.3&&B.z<.3)?max(0,1.2+min(.28,hypot(p.vx,p.vy)*.045)-db):0; O.leva=(O.leva||0)+(leva-(O.leva||0))*min(1,dt*14); const r=PALCO.desenha(dt,c,{marcas:m.chao,porCima:m.cima,...(eu&&O.leva>.01?{leva:[(cos(e[2]))*O.leva,sin(e[2])*O.leva]}:{}),...(eu&&g?{sem:i,eu:[g.v,{nome:PALCO.camisa(p)},h.P,0,e[2],e[3]||0,false,e[5]??p.x,e[6]??p.y,0,abs(volta(e[2]-O.th))<1.15?1:2]}:{})}); bordas(J); return r; }
// de onde, para onde e com que abertura se vê, para o mapa
const vista=()=>{ const J=x?.J(), p=J?.P[O?.i]; return p?[p.x,p.y,O.th,atan(tan((VISAO.cam.fov||1)/2)*PALCO.w/max(1,PALCO.h))]:null; };
return {CHAVE,abre,fecha,quadro,desenha,vista,treino,ent,aponta,solta,tecla,sai,get opcao(){ return opcao(); },set opcao(v){ try{ v?localStorage.setItem(CHAVE,v):localStorage.removeItem(CHAVE); }catch{} if (O) O.z=null; },vira(a,b){ padg=[a,b]; },get preso(){ return preso; },get on(){ return !!O&&(O.f==='on'||O.f==='fora')&&!COBRANCA.on; },get O(){ return O; }};
})();
if (typeof module!=='undefined') module.exports=OLHOS;
