// Falta para o gol e pênalti com a câmera atrás de quem bate: o alvo no gol, a barra de força, o efeito e o canto do goleiro.
// As regras da cobrança ficam em campo.js; aqui ficam a câmera, o alvo e os comandos.
'use strict';
const COBRANCA=(()=>{
const {L,GY,GW,cl}=CAMPO, {cos,sin,atan,atan2,hypot,abs,min,max,tan,sign,PI}=Math, suave=k=>{ k=cl(k,0,1); return k*k*(3-2*k); };
const CHAVE='modoc:cobranca', calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, dedo=matchMedia('(pointer:coarse)').matches, CHEIA=1100, IDEAL=[.42,.8];
const opcao=()=>{ try{ return localStorage.getItem(CHAVE)||''; }catch{ return ''; } };
let x=null, E=null, el=null;
// a pessoa deste aparelho que bate a cobrança, 0 ou 1 (dois no mesmo teclado), ou -1. E a que cuida do goleiro no pênalti
const quemBate=(J,q)=>J.sid!=null?q.cob===J.solo&&J.solo>=0?0:-1:q.s===J.hum?0:x.opc.dois&&J.h2?1:-1;
const quemPega=(J,q)=>q.tipo!=='penalti'||J.sid!=null?-1:q.s!==J.hum?0:x.opc.dois&&J.h2?1:-1;
const pode=(J,q)=>!!q&&PALCO.da&&opcao()!=='tv'&&J.hum>=0&&CAMPO.tiro(J,q)&&(J.sid==null||q.tipo==='penalti'||q.cob===J.solo);
const chave=(J,q)=>[q.tipo,q.s,q.x.toFixed(1),q.y.toFixed(1),J.pen?J.pen.n.join('-'):''].join();

// ---------- entrada e saída ----------
function abre(arena,ctx){ fecha(); x=ctx; const d=document.createElement('div'); d.className='cobh'; d.hidden=true;
  d.innerHTML=`<div class="cobq"><span class="cobf"></span><p><b></b><span></span><small></small></p></div><div class="cobp"><svg viewBox="-22 -22 44 44" aria-hidden="true"><circle r="20" fill="#f7f8f6" stroke="#0d1714" stroke-width="1.5"/><path d="M0-7.4 7-2.3 4.4 6H-4.4L-7-2.3zM0-20l5 2.6L0-13.2-5-17.4zM19-6.2l-.2 5.6-5-2.8 2.4-5.6zM11.800 16.200 6.400 17.800 7.400 12l5.800-.8zM-11.800 16.200-13.200 11.200-7.400 12-6.400 17.800zM-19-6.200-16.200-9-13.800-3.400-18.800-.6z" fill="#17211d"/><circle class="cobt" r="4.6"/></svg><div class="cobb"></div></div><p class="cobd"></p><div class="cobg" role="group" aria-label="Canto do goleiro"><button type="button" data-g="-1">Esquerda</button><button type="button" data-g="0">Meio</button><button type="button" data-g="1">Direita</button></div>`;
  arena.append(d); el={d,q:d.querySelector('.cobq'),f:d.querySelector('.cobf'),n:d.querySelector('.cobq b'),i:d.querySelector('.cobq span:not(.cobf)'),c:d.querySelector('.cobq small'),p:d.querySelector('.cobp'),t:d.querySelector('.cobt'),b:d.querySelector('.cobb'),h:d.querySelector('.cobd'),g:d.querySelector('.cobg'),arena};
  el.g.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-g]'); if (b&&E){ e.preventDefault(); escolhe(+b.dataset.g); } }); const c=PALCO.cv; if (c){ c.addEventListener('pointerdown',baixa); c.addEventListener('pointermove',move); c.addEventListener('pointerup',sobe); c.addEventListener('pointercancel',()=>{ if (E) E.seg=0,E.arr=null; }); c.addEventListener('contextmenu',e=>e.preventDefault()); } }
function fecha(){ el?.d.remove(); el=E=x=null; }
function solta(){ if (E){ E.seg=0; E.arr=null; E.k=[0,0]; } }
function sai(){ if (!E) return; const on=E.on; E=null; if (!on) return; el.d.hidden=true; el.arena.classList.remove('cob'); PALCO.escuro(false); PALCO.mostra(false); x.centra(); }
// a câmera entra com a tela escura, com todos já no lugar
function entra(J){ const q=J.par; if (!x.opc.rede) CAMPO.arma(J); const d=CAMPO.gx(J,q.s)>L/2?1:-1, X=d>0?L:0, a=q.tipo==='penalti'?d>0?0:PI:atan2(GY-q.y,X-q.x), pn=q.tipo==='penalti';
  Object.assign(E,{f:'mira',t:0,on:true,pn,s:q.s,cob:q.cob,d,X,a,u:[cos(a),sin(a)],r:[-sin(a),cos(a)],bx:q.x,by:q.y,l:quemBate(J,q),g:quemPega(J,q),y:GY,z:pn?.95:1.55,vy:0,vz:0,ef:0,seg:0,k:[0,0],esc:null,pend:null,corre:0,vt:0,cx:0,cth:null}); E.oculta=pn&&!!x.opc.dois; if (!pn&&q.bar) E.y=GY+q.bar.l*2.3; else if (!pn) E.y=GY+(q.y<GY?1:-1)*1.8;
  E.lado=J.P[q.cob]?.pe===1?-1:1; PALCO.mostra(true); PALCO.escuro(false); el.arena.classList.add('cob'); ficha(J); }
function ficha(J){ const p=J.P[E.cob], n=J.M.t[p.s].num?.[p.id], D=hypot(E.X-E.bx,GY-E.by), g=J.P.find(o=>o.s!==p.s&&o.gk&&!o.fora); el.f.innerHTML=x.rosto?.(p.id,72)||''; el.n.textContent=p.nome; el.i.textContent=`${n?'Camisa '+n+', ':''}${['destro','canhoto','bate com os dois pés'][p.pe]}`; el.c.textContent=E.pn?g?`Chute ${Math.round(p.chu)} contra ${g.nome}, ${Math.round(g.def)}`:`Chute ${Math.round(p.chu)}`:`Chute ${Math.round(p.chu)}, a ${Math.round(D)} metros do gol`; el.q.classList.toggle('dois',E.l===1); el.d.hidden=false; el.p.hidden=E.l<0; el.g.hidden=E.g<0||!!x.opc.dois; texto(J); }
const TX={f:'Mire com W A S D ou com o mouse. Segure K para dar força e, sem soltar, puxe A ou D para o efeito. J passa, L cruza.',fd:'Arraste para mirar. Segure Chute para dar força e puxe o direcional para o efeito.',p:'Mire com W A S D ou com o mouse e segure K para dar força. Um toque curto no meio do gol é cavadinha.',pd:'Arraste para mirar e segure Chute para dar força. Um toque curto no meio do gol é cavadinha.',g:'Seu goleiro: A pula para a esquerda, D para a direita e S fica no meio.',gd:'Escolha para onde o seu goleiro pula.'};
function texto(J){ const q=J.par, t=x.opc.dois?E.pn?'Quem bate: a direção e a altura valem na hora de soltar o chute. Quem defende: segure o lado do goleiro.':E.l>=0?`Mire com ${E.l?'as setas':'W A S D'}, segure ${E.l?'K':'G'} para dar força e puxe para o lado para o efeito.`:'':E.l>=0?TX[(E.pn?'p':'f')+(dedo?'d':'')]:E.g>=0?TX[dedo?'gd':'g']:''; if (el.h.textContent!==t) el.h.textContent=t; }

// ---------- comandos ----------
// quanto a barra encheu, de 0 a 1
const forca=()=>E.seg?min(1,(performance.now()-E.seg)/CHEIA):0;
function acao(a,desce,l){ if (E?.on&&x.J().tr?.t?.trava) return true; if (!E||!E.on||E.f!=='mira') return !!E?.on&&E.f==='voo'&&E.t<.2; const J=x.J(), q=J.par; if (l!==E.l||!q) return true; if (E.mandou&&E.t-E.mandou<1.5||q.corre) return true; if (a==='chute'){ if (desce){ if (!E.seg){ E.seg=performance.now(); E.ef=0; } } else if (E.seg) bate(J,l); return true; } if (desce&&!E.pn&&!J.tr?.t?.hab&&'passe enfiada cruzamento'.includes(a)&&q.ok){ E.mandou=E.t; x.cmd(a,0,l); } return true; }
function bate(J,l){ const pw=max(.06,forca()), sy=E.d; let y=E.y,z=E.z; if (E.oculta){ const [kx,ky]=E.k; y=GY+sy*kx*2.95; z=ky<0?1.95:ky>0?.3:1; } E.seg=0; const v=[pw,y,z,E.ef*sy].map(n=>Math.round(n*1000)/1000); E.pw=pw; if (J.par?.ok){ E.mandou=E.t; x.cmd('chute',v,l); } else E.pend=[v,l]; }
// o canto do goleiro, pela tela: -1 esquerda, 0 meio, 1 direita
function escolhe(v){ if (E?.g<0) return; E.esc=v; for (const b of el.g.children) b.classList.toggle('on',+b.dataset.g===v); }
// o direcional durante a cobrança: move o alvo, e nos passes vale para onde a câmera olha. Devolve a direção do campo
function ent(e,l){ if (!E?.on||E.f!=='mira') return; const kx=cl(e.x,-1,1), ky=cl(e.y,-1,1); if (l===E.l){ E.k=[kx,ky]; const {u,r}=E; e.x=-u[0]*ky+r[0]*kx; e.y=-u[1]*ky+r[1]*kx; e.cor=kx||ky||E.seg||E.mexeu>0?1:0; } else if (l===E.g){ if (abs(kx)>.35) escolhe(sign(kx)); else if (abs(ky)>.35) escolhe(0); e.x=E.esc===0?1:0; e.y=E.esc?E.esc*E.d:0; } }
// mouse: o alvo segue o cursor, o botão é a força e puxar para o lado dá efeito. Toque: arrastar move o alvo
function noGol(e){ const c=PALCO.cv.getBoundingClientRect(), r=VISAO.raio((e.clientX-c.left)/c.width,(e.clientY-c.top)/c.height), t=(E.X-VISAO.cam.x)/r[0]; return t>0?[VISAO.cam.y+r[1]*t,VISAO.cam.z+r[2]*t]:null; }
function mirar(y,z){ E.y=cl(y,GY-GW-1.7,GY+GW+1.7); E.z=cl(z,.12,3.7); E.mexeu=.4; }
function baixa(e){ if (!E?.on||E.f!=='mira') return; e.preventDefault(); const J=x.J(); if (E.g>=0&&E.l<0){ const p=noGol(e); if (p&&!x.opc.dois){ const v=(p[0]-GY)*E.d; escolhe(v<-1.2?-1:v>1.2?1:0); } return; } if (E.l<0||E.oculta) return; PALCO.cv.setPointerCapture(e.pointerId); if (e.pointerType==='mouse'){ if (e.button) return; acao('chute',true,E.l); E.arr={m:1,x:e.clientX}; } else E.arr={x:e.clientX,y:e.clientY,ay:E.y,az:E.z,k:2*tan(VISAO.cam.fov/2)*hypot(E.X-VISAO.cam.x,GY-VISAO.cam.y)/PALCO.h*1.25}; }
function move(e){ if (!E?.on||E.f!=='mira'||E.l<0||E.oculta) return; const a=E.arr; if (e.pointerType==='mouse'){ if (E.seg){ if (a?.m) E.ef=cl((e.clientX-a.x)/150,-1,1); } else { const p=noGol(e); if (p) mirar(...p); } } else if (a&&!a.m){ if (E.seg) E.ef=cl((e.clientX-a.x)/110,-1,1); else mirar(a.ay+(e.clientX-a.x)*a.k*E.d,a.az-(e.clientY-a.y)*a.k); } }
function sobe(e){ if (!E) return; const a=E.arr; E.arr=null; if (a?.m&&E.on&&E.f==='mira'&&E.seg) acao('chute',false,E.l); }

// ---------- tempo ----------
function quadro(J,dt){ if (!x) return; const q=J.par, par=J.fase==='parada'&&q; if (!E){ if (!par||q.corre||!pode(J,q)) return; E={k0:chave(J,q),f:'espera',t:0,esp:J.tr?.1:J.pen?J.pen.n[0]+J.pen.n[1]?.1:1.2:1.15}; }
  E.t+=dt; const mesma=!!par&&chave(J,q)===E.k0;
  if (E.f==='tv'){ if (!mesma) E=null; return; }
  if (E.f==='espera'){ if (!mesma||q.corre) return tv(mesma); if (E.t<E.esp) return; if (!PALCO.morno(14)){ if (E.t>E.esp+(J.tr?.t?.hab?9:2.5)||!PALCO.da) E.f='tv'; return; } E.f='escuro'; E.t=0; PALCO.escuro(true); return; }
  if (E.f==='escuro'){ if (!mesma||q.corre){ PALCO.escuro(false); return E.on?sai():tv(mesma); } if (E.t>.19) entra(J); return; }
  if (E.f==='mira'){ E.mexeu=max(0,(E.mexeu||0)-dt); if (E.l>=0){ const h=E.l?J.h2:J; if (E.mexeu||E.seg) h.oc=0; } if (mesma){ if (E.pend&&q.ok){ const [v,l]=E.pend; E.pend=null; E.mandou=E.t; x.cmd('chute',v,l); } if (q.corre&&!E.corre){ E.corre=E.t||.001; E.seg=0; if (!J.tr?.reage) el.d.hidden=true; } if (!E.corre) alvo(dt); return hudC(J); } if (['jogo','gol','penfim'].includes(J.fase)){ E.f='voo'; E.t=0; E.b0=[J.B.x,J.B.y]; el.d.hidden=true; E.chute=!!J.B.chute||hypot(J.B.vx,J.B.vy)>14; } else return sai(); }
  if (E.f==='voo'){ const B=J.B; if (J.fase==='gol'){ if (J.golT>1.35) sai(); return; } if (J.fase==='penfim'){ E.fim=(E.fim||0)+dt; return; } if (J.fase==='parada'){ if ((J.pen||J.tr)&&pode(J,q)){ Object.assign(E,{k0:chave(J,q),f:'escuro',t:0,fim:0,res:0,mandou:0}); PALCO.escuro(true); return; } E.fim=(E.fim||0)+dt; if (E.fim>.7) sai(); return; } if (J.fase!=='jogo'){ E.fim=(E.fim||0)+dt; if (E.fim>1.1) sai(); return; } if (J.pen) return; const perto=abs(B.x-E.X)<2.2; if (!E.chute){ if (E.t>.28) sai(); return; } if (x.opc.rede?.visita?B.own>=0||E.t>1.5||B.vx*E.d<1:!B.chute){ E.res=(E.res||0)+dt; if (E.res>(J.tr?1.3:perto?.32:.12)) sai(); } } }
const tv=m=>{ if (m) E.f='tv'; else E=null; };
function alvo(dt){ const [kx,ky]=E.k, n=min(1,dt*10); if (E.l<0||E.oculta) return; if (E.seg){ if (kx) E.ef=cl(E.ef+kx*dt*2.6,-1,1); E.vy=E.vz=0; return; } E.vy+=(kx*(E.pn?4.4:5.4)-E.vy)*n; E.vz+=(-ky*3-E.vz)*n; if (abs(E.vy)>.01||abs(E.vz)>.01){ E.y=cl(E.y+E.vy*E.d*dt,GY-GW-1.7,GY+GW+1.7); E.z=cl(E.z+E.vz*dt,.12,3.7); } }
function hudC(J){ if (E.l<0||E.corre) return; const f=E.pend?E.pw:forca(); el.b.style.setProperty('--f',f.toFixed(3)); el.p.classList.toggle('forte',f>.9); el.t.setAttribute('cx',(-E.ef*12.5).toFixed(1)); el.t.setAttribute('cy',(6.5-min(1,E.z/3)*1).toFixed(1)); }

// ---------- câmera ----------
// em pé a tela é estreita: a câmera sobe, fica mais atrás de quem bate e abre até o gol caber
function base(){ const pe=PALCO.w<PALCO.h, as=PALCO.w/max(1,PALCO.h), rec=E.pn?pe?6.9:6.3:pe?7.8:7.4, alt=E.pn?pe?2.7:2.05:pe?2.9:2.45, lad=(pe?-.35:E.pn?.38:.85)*E.lado, x0=E.bx-E.u[0]*rec+E.r[0]*lad, y0=E.by-E.u[1]*rec+E.r[1]*lad, D=hypot(E.X-x0,GY-y0), th=atan2(GY-y0,E.X-x0), cab=atan2(GW*abs(cos(th))*1.32+.6,D); let fov=E.pn?.6:.6; fov=max(fov,2*atan(tan(cab)/as)); return {x:x0,y:y0,z:alt,th,fi:atan2(1.25-alt,D)-fov*.13,fov,D}; }
function camera(J,dt){ const b=base(), B=J.B, C=E.cam||(E.cam={}); if (E.f==='escuro') return C; let k=0, f={...b}; if (E.f==='mira'){ const ent=calmo?0:1-suave(E.t/1.3), cor=E.corre?suave((E.t-E.corre)/.7):0, s=calmo?0:1; const rec=ent*1.1-cor*.35; f.x-=E.u[0]*rec; f.y-=E.u[1]*rec; f.z+=ent*.25; f.x+=E.r[0]*sin(E.t*.7)*.035*s; f.y+=E.r[1]*sin(E.t*.7)*.035*s; f.z+=sin(E.t*.93)*.018*s; f.fov*=1-cor*.03; Object.assign(C,f); return C; }
  // a bola saiu: a câmera vai atrás dela e fecha no gol
  const g=J.fase==='gol'||J.fase==='penfim', t=E.t, av=suave(t/1.1), dx=cl((B.x-E.X)*E.d,-60,2)*E.d+E.X, ax=E.X+(dx-E.X)*.5, ay=GY+(B.y-GY)*(g?.62:.5), az=max(.4,1.1+(B.z-1.1)*.35); f.x+=E.u[0]*av*(E.pn?1.6:4.4); f.y+=E.u[1]*av*(E.pn?1.6:4.4); f.z-=av*.35; const d=hypot(ax-f.x,ay-f.y); let th=atan2(ay-f.y,ax-f.x), fi=atan2(az-f.z,d)-b.fov*.05, fv=b.fov*(1-.3*av-(g?.12*suave((E.fim||J.golT||0)/1.2):0)); k=1-Math.exp(-dt*7); if (C.x==null) Object.assign(C,f); const dif=((th-C.th+PI)%(2*PI)+2*PI)%(2*PI)-PI; C.x+=(f.x-C.x)*k; C.y+=(f.y-C.y)*k; C.z+=(f.z-C.z)*k; C.th+=dif*k; C.fi+=(fi-C.fi)*k; C.fov+=(fv-C.fov)*k; return C; }

// ---------- o que aparece sobre o gramado ----------
// alvos do treino de habilidades: dourado vale mais. O que foi acertado some num anel que abre
const alvosHab=J=>{ const t=J.tr?.t; if (!t?.alvos?.length||t.fase==='fim') return []; const l=[], X=E.X-E.d*.03; for (const a of t.alvos){ const c=a.v>=150?[1,.8,.08]:a.v>=100?[1,1,1]:[.5,.84,1], p=[X,a.y,a.z], m=(f,k,al)=>l.push({f,p,t:a.r*2*k,c:[...c,al],e:'gol'}); if (a.on){ l.push({f:0,p,t:a.r*2.16,c:[.03,.1,.08,.72],e:'gol'}); m(1,1,1); m(1,.68,1); m(0,.36,1); } else if (a.t<.5) m(1,1+a.t*2.4,1-a.t*2); } return l; };
const AMA=[1,.82,.12,1], VER=[1,.32,.24,1], BRA=[1,1,1,1];
function marcas(J){ const q=J.par, chao=[], cima=[]; chao.push(...alvosHab(J)); if (E.f!=='mira'||!q||E.corre&&!J.tr?.reage) return {chao,cima}; const p=J.P[E.cob];
  if (E.l>=0&&!E.oculta){ const pw=E.pend?E.pw:E.seg?forca():0, f=E.seg||E.pend?pw:.6, ef=E.ef*E.d, r=CAMPO.folgaMira(J,q,E.cob,f), c=E.seg&&pw>.86?VER:AMA, pulsa=E.seg?1:1+sin(E.t*5)*.03;
    cima.push({f:1,p:[E.X,E.y,E.z],t:r*2*pulsa,h:r*1.7*pulsa,c:[...c.slice(0,3),.95],e:'gol'},{f:0,p:[E.X,E.y,E.z],t:.16,c,e:'gol'}); const dif=J.dif??1; if (dif<3){ const o=CAMPO.rumo(J,q,E.cob,max(.2,f),E.y,E.z,ef), n=19, ate=dif===2?.6:1; for (let i=2;i<n;i++){ const s=(i/n)**1.3, t=o.T*s; if (s>ate) break; const bx=q.x+o.vx*t, by=q.y+o.vy*t+.5*o.ay*t*t, bz=max(.11,.11+o.vz*t-.5*(CAMPO.G9+o.az)*t*t); chao.push({f:0,p:[bx,by,bz],t:.075+.0065*hypot(bx-VISAO.cam.x,by-VISAO.cam.y),c:[c[0],c[1],c[2],.9],e:'tela'}); } } }
  if (E.g>=0&&!x.opc.dois) for (const v of [-1,0,1]){ const s=E.esc===v; const k=s?1.15:.8; const p=[E.X,GY+v*E.d*2.35,v?1.25:3.05], z=v?k:k*.8, m=(q,c)=>({f:2,p,t:z*q,h:z*q,c,e:'tela',g:v*PI/2}); cima.push(m(1.3,[.03,.07,.05,s?.9:.62]),m(1,s?AMA:[1,1,1,.92])); }
  if (E.l===1||E.l===0&&x.opc.dois) chao.push({f:1,p:[p.x,p.y,.02],t:1.5,c:E.l?[.25,.82,1,.9]:[1,.82,.12,.9],e:'chao'}); return {chao,cima}; }
function desenha(J,dt){ const c=camera(J,dt), m=marcas(J); return PALCO.desenha(dt,c,{marcas:m.chao,porCima:m.cima}); }
return {CHAVE,abre,fecha,quadro,desenha,acao,ent,solta,sai,escolhe,get opcao(){ return opcao(); },set opcao(v){ try{ v?localStorage.setItem(CHAVE,v):localStorage.removeItem(CHAVE); }catch{} if (v==='tv') sai(); },get on(){ return !!E?.on; },get E(){ return E; }};
})();
if (typeof module!=='undefined') module.exports=COBRANCA;
