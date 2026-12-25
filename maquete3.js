// Maquete do estádio: o estádio inteiro em três dimensões para girar, aproximar e olhar de dentro, de dia ou em noite de jogo.
// Usa o palco único das câmeras 3D (palco.js). Sem 3D no aparelho, quem chamou mostra o desenho simples.
'use strict';
const MAQUETE=(()=>{
const {L,H}=CAMPO, {sin,cos,max,min,abs,PI,hypot,round,atan2,tan}=Math, CX=L/2, CY=H/2, cl=(x,a,b)=>x<a?a:x>b?b:x, mis=(a,b,t)=>a+(b-a)*t, suave=t=>t*t*(3-2*t);
let el=null, S=null, J=null, cvs=null, raf=0, ult=0, on=false, pede=0, d=null, falhou=false, some=0, parado=0, sujo=1, tempo=0, filme=null, dedos=new Map(), ig=0, vel=0;
// a, e, r: volta em torno do estádio, altura do olhar e distância. dentro: de pé na arquibancada, só vira a cabeça
let c={a:-1.05,e:.44,r:1,z:0,x:0,y:0,dentro:0}, ida=null;
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches, serve=()=>!falhou&&typeof TV3!=='undefined'&&TV3.opcao==='3d'&&VISAO.da();
const raio=A=>{ const n=cl(round(3*((A.lb||A.lug)/1000)**.64),4,60)*(1+.35*max(0,...(A.ad||[0]))), D=(A.f==='P'?42:A.f==='R'?20:4)+n*.82; return hypot(56+D,38+D)*1.02; };
const VISTAS={geral:{a:-1.05,e:.44,r:1},norte:{a:PI/2-.18,e:.36,r:.8},leste:{a:PI+.18,e:.38,r:.84},sul:{a:-PI/2+.2,e:.36,r:.8},oeste:{a:-.2,e:.38,r:.84},cima:{a:-PI/2,e:1.42,r:.98},rua:{a:-1.02,e:.13,r:1,dentro:3,auto:1},dentro:{a:PI/2,e:-.13,r:1,dentro:1},telao1:{a:.6,e:.02,r:1,dentro:1},telao2:{a:2.52,e:.02,r:1,dentro:1},campo:{a:-PI/2+.5,e:.2,r:1,dentro:2}};
// ---------- cena ----------
const cena=()=>{ const c0=d.clube, ano=d.ano, k=UNI.doTime({...UNI.kit(c0,ano,0)},c0), g=UNI.doTime({...UNI.goleiro(c0,ano,k.a)},c0), q={k,g,rad:k.a}, vis=d.gente, N=s=>String(s||'').toUpperCase(), A=d.arena;
  const o={Z:3,esc:1,kits:[q,q],cl:d.noite?{t:'sol',temp:20,noite:true,tarde:false,v:[.4,0]}:{t:'sol',temp:24,noite:false,tarde:!!d.tarde,v:[.4,0]},sem:UNI.hash(c0.n),corte:A.ct<=.93?A.ct>.8?8.7:A.ct>.55?8.3:8:A.corte??[0,0,1,2,0,3,1,4][UNI.hash(c0.n)%8],tam:cl(5*Math.log((A.lug||9000)/2500)/Math.log(32),0,5),arena:{...A,vazio:vis?0:1},lot:vis?.9:0,neutro:false,festa:false,placas:[c0.n,'Modo Carreira',A.nome||c0.n,c0.n],faixas:[N(c0.nb||c0.n),N(A.nome),N(c0.nb||c0.n)],id:{},semBanco:true};
  const s=CENA.criar(o); s.gente=[]; return s; };
function refaz(){ S=cena(); S.t=tempo; sujo=2; }
// ---------- câmera ----------
let arvs=null; const arvores=()=>{ const E=VISAO.est, k=E.casca; if (arvs?.E!==E) arvs={E,l:(E.cid.arv||[]).filter(([x,y])=>hypot(max(abs(x-CX)-k.hx,0),max(abs(y-CY)-k.hy,0))-k.D<80)}; return arvs.l; };
// da rua: a maior distância da parede sem prédio no meio. Os quarteirões são os mesmos do desenho (arena3.js: 1 parque, 2 estacionamento, 3 praça, 4 campo, 6 areia),
// e nenhum prédio fica a menos de 14 metros do estádio. Devolve [parede, folga]
function naRua(a){ const E=VISAO.est, k=E?.casca, Q=E?.cid; if (!k||!Q) return [70,20]; const dx=cos(a), dy=sin(a), [cg,sg,BX,BY]=Q.cid, n=Q.NQ, RU=Q.rua||11, teto=cl(E.Zt*1.7,24,58), livre=r=>{ const X=dx*r, Y=dy*r, u=(X*cg+Y*sg)/BX+n/2, v=(Y*cg-X*sg)/BY+n/2, i=Math.floor(u), j=Math.floor(v), p=(u-i)*BX, q=(v-j)*BY; return min(p,BX-p)<RU/2||min(q,BY-q)<RU/2||[1,2,3,4,6].includes(round(Q.qd[(j*n+i)*4]/30)); }; let lo=0, hi=420; for (let i=0;i<16;i++){ const m=(lo+hi)/2; if (hypot(max(abs(dx*m)-k.hx,0),max(abs(dy*m)-k.hy,0))>k.D) hi=m; else lo=m; } let f=13; while (f<teto&&livre(hi+f+3)) f+=1.5; const l=arvores(); while (f>13&&l.some(([x,y])=>hypot(x-CX-dx*(hi+f),y-CY-dy*(hi+f))<5)) f-=1.5; return [hi,f]; }
// o melhor lugar da calçada: a frente com o nome, se houver espaço, ou o lado mais aberto
const viraRua=f=>cl(6.4/f,.12,.46);
function melhorRua(){ let m=null; const l=arvores(); for (let i=0;i<40;i++){ const a=-2.35+i*.157, [pa,g]=naRua(a), x=CX+cos(a)*(pa+g), y=CY+sin(a)*(pa+g), th=a+PI+viraRua(g); let f=g-(i<13?0:9)-abs(a+1.05)*.8; for (const [X,Y] of l){ const p=(X-x)*cos(th)+(Y-y)*sin(th), q=abs((Y-y)*cos(th)-(X-x)*sin(th)); if (p>0&&p<26&&q<p*.4+1.5) f-=11*(1-p/28); } if (!m||f>m[1]) m=[a,f]; } return m[0]; }
function camera(){ const as=PALCO.w/max(1,PALCO.h), fov=c.dentro?.98*(c.zo||1):.62; if (c.dentro===3){ const Z=VISAO.est?.Zt; if (c.auto&&Z){ c.auto=0; c.a=melhorRua(); c.rr=0; const f=naRua(c.a)[1]; c.e=Math.atan2(Z*.4-2,f+4); } const [pa,f]=naRua(c.a), al=pa+f; c.rr=c.rr?c.rr+(al-c.rr)*.16:al; if (abs(al-c.rr)>.3) sujo=2; return {x:CX+cos(c.a)*c.rr,y:CY+sin(c.a)*c.rr,z:2.1,th:c.a+PI+viraRua(f),fi:c.e,fov:(as<1?1.2:1.06)*(c.zo||1)}; } if (c.dentro){ const e=PF0(), A=d.arena, fila=e.n*(A.n>2&&e.n>33?.29:A.n>1&&e.n>15?.37:.42), p=c.dentro===2?[CX-9,H*.62,1.75]:[CX+9,CY-e.hy-e.D0-fila*.82,1.35+fila*.44+1.75], th=c.a, h=60; return {x:p[0],y:p[1],z:p[2],th,fi:c.e,fov:as<1?1.12*(c.zo||1):fov}; }
  const f2=as<1?2*Math.atan(tan(fov/2)/as*.98):fov, R=d.raio/tan(fov/2)*(as<1?.86:.74)*c.r, z0=7+d.raio*.05, x=CX+c.x+cos(c.a)*cos(c.e)*R, y=CY+c.y+sin(c.a)*cos(c.e)*R, z=z0+sin(c.e)*R; return {x,y,z:max(2.2,z),th:atan2(CY+c.y-y,CX+c.x-x),fi:atan2(z0-max(2.2,z),hypot(CX+c.x-x,CY+c.y-y))-(d.baixo||0)*fov,fov:min(1.25,f2)}; }
const PF0=()=>{ const A=d.arena; return {D0:{R:25.8,P:49.6,C:6.4}[A.f]??8.6,hy:{R:18,P:0,C:36.2}[A.f]??34,n:cl(round(3*((A.lb||A.lug)/1000)**.64),4,60)}; };
const curto=(a,b)=>{ let q=(b-a)%(2*PI); if (q>PI) q-=2*PI; if (q<-PI) q+=2*PI; return a+q; };
function olha(nome,ja){ const v=VISTAS[nome]; if (!v) return; if (ja||calmo()||!on||!!v.dentro!==!!c.dentro||v.dentro&&v.dentro!==c.dentro){ const troca=()=>{ c={x:0,y:0,...v,dentro:v.dentro||0}; ida=null; sujo=1; }; if (on&&!ja&&!calmo()&&!!v.dentro!==!!c.dentro){ PALCO.escuro(true); setTimeout(()=>{ if (!el) return; troca(); setTimeout(()=>PALCO.escuro(false),60); },170); } else troca(); } else ida={de:{...c},para:{x:0,y:0,...v,a:curto(c.a,v.a)},t:0}; vel=0; ig=v.dentro?999:4; }
const OP={bola:false,cine:0,sombras:[]};
function desenha(dt){ const V=camera(); OP.fora=!c.dentro||c.dentro===3; S.perto=c.dentro===1?[V.x,V.y,13]:null; S.Emin=d.gente?[.32,.3]:[0,0]; S.canto=0; PALCO.desenha(dt,V,OP); }
// ---------- a obra do começo ao fim ----------
// quadros: fichas já prontas, da terra batida à festa. A câmera dá uma volta enquanto o estádio sobe
function acelera(quadros,fim){ if (!on||!quadros?.length) return false; const volta=d.arena; filme={q:quadros,i:-1,t:0,volta,fim}; olha('geral',1); c.a=-1.5; c.e=.4; return true; }
function rodaFilme(dt){ filme.t+=dt; const n=filme.q.length, pas=calmo()?1.1:.5, i=min(n-1,Math.floor(filme.t/pas)); c.a+=dt*.16; sujo=1; if (i!==filme.i){ filme.i=i; d.arena=filme.q[i]; d.raio=raio(filme.q.at(-1)); refaz(); d.passo?.(i/(n-1)); } if (filme.t>pas*n+1.6){ const f=filme; filme=null; d.arena=f.volta; d.raio=raio(f.volta); refaz(); f.fim?.(); } }
function para(){ if (!filme) return; const f=filme; filme=null; d.arena=f.volta; d.raio=raio(f.volta); refaz(); f.fim?.(); }
// ---------- na tela ----------
// o: {clube, arena, ano, noite, gente, vista, falha(), pronto(), passo(p)}
function abre(caixa,o){ fecha(); if (!serve()) return false; const n=++pede; d={...o,raio:raio(o.arena)}; el=document.createElement('div'); el.className='mq3'; el.tabIndex=0; el.setAttribute('role','group'); el.setAttribute('aria-label','Estádio em 3D. Arraste ou use as setas para girar, e as teclas mais e menos para aproximar.'); el.innerHTML='<i class="tela"></i>'; caixa.append(el); olha(o.vista||'geral',1); ig=1.2;
  J={P:[],B:{x:-500,y:0,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}; try{ refaz(); PALCO.abre(el,{S:()=>S,J:()=>J,prova:()=>desenha(0),boneco:()=>null,epoca:()=>d?.ano||2027,def:()=>{ try{ return localStorage.getItem('modoc:definicao')||''; }catch{ return ''; } }}); }catch(x){ console.warn('maquete',x); desiste(); return false; } cvs=PALCO.cv; on=false; ult=performance.now(); raf=requestAnimationFrame(quadro);
  el.addEventListener('pointerdown',desce); el.addEventListener('pointermove',mexe); for (const t of ['pointerup','pointercancel','pointerleave']) el.addEventListener(t,sobe); el.addEventListener('wheel',roda,{passive:false}); el.addEventListener('keydown',tecla); el.addEventListener('dblclick',()=>olha('geral')); return n===pede; }
const desiste=()=>{ falhou=true; const f=d?.falha; fecha(); f?.(); };
function fecha(){ pede++; cancelAnimationFrame(raf); raf=0; if (cvs&&PALCO.cv===cvs) PALCO.fecha(); el?.remove(); el=cvs=S=J=d=filme=ida=null; on=false; dedos.clear(); vel=0; c.rr=0; arvs=null; }
// troca a ficha (obra nova, cor nova, noite) sem mexer na câmera
function troca(o){ if (!d) return; if (filme) para(); const antes=d.arena; Object.assign(d,o); if (o.arena&&o.arena!==antes) d.raio=mis(d.raio,raio(o.arena),1); const vai=()=>{ if (d) refaz(); }; if (on&&!calmo()){ el.classList.add('muda'); setTimeout(()=>{ vai(); setTimeout(()=>el?.classList.remove('muda'),70); },130); } else vai(); }
function quadro(agora){ raf=requestAnimationFrame(quadro); if (!el?.isConnected||!cvs||PALCO.cv!==cvs) return fecha(); const dt=min(.1,max(0,(agora-ult)/1000)); ult=agora; if (document.hidden) return; const r=el.getBoundingClientRect(); if (r.width<2){ if ((some+=dt)>1.5) fecha(); return; } some=0; if (r.bottom<0||r.top>innerHeight) return;
  if (!on){ PALCO.morno(11); if (!PALCO.da||PALCO.fraco&&PALCO.custa>120) return desiste(); if (PALCO.quente){ on=true; PALCO.mostra(true); el.classList.add('on'); sujo=2; d.pronto?.(); } return; }
  tempo+=dt; if (filme) rodaFilme(dt); if (ida){ ida.t+=dt/.9; const k=suave(min(1,ida.t)); for (const z of ['a','e','r','x','y']) c[z]=mis(ida.de[z]||0,ida.para[z]||0,k); if (ida.t>=1) ida=null; sujo=1; }
  // gira sozinha devagar até alguém mexer
  if (!dedos.size&&!ida&&!filme){ if (abs(vel)>.02){ c.a+=vel*dt; vel*=Math.exp(-dt*3.2); sujo=1; } else if (!calmo()&&!c.dentro&&(ig-=dt)<0){ c.a+=dt*.045; sujo=1; } }
  // sem nada mudando a tela descansa. Com torcida ou guindaste ela segue viva
  const vivo=d.gente||d.arena.ob||d.arena.ct<1; if (!sujo&&!vivo){ parado+=dt; if (parado<.5) return; } parado=0; desenha(dt); sujo=max(0,sujo-1); if (!PALCO.da) desiste(); }
const desce=e=>{ if (e.target.closest('button,a,input')) return; el.setPointerCapture?.(e.pointerId); dedos.set(e.pointerId,[e.clientX,e.clientY]); ida=null; vel=0; ig=9; el.classList.add('pega'); };
const mexe=e=>{ const p=dedos.get(e.pointerId); if (!p) return; const dx=e.clientX-p[0], dy=e.clientY-p[1]; if (dedos.size>1){ const o=[...dedos].find(([i])=>i!==e.pointerId)[1], a=hypot(p[0]-o[0],p[1]-o[1]), b=hypot(e.clientX-o[0],e.clientY-o[1]); if (a>8) perto(a/b); } else { const olho=c.dentro&&c.dentro!==3; c.a+=dx*(olho?.0034*(c.zo||1):-.0062); c.e=c.dentro?cl(c.e+dy*.0034,-.75,.5):cl(c.e+dy*.0045,.03,1.45); vel=olho?0:cl(-dx*.0062*60*-1,-2.6,2.6)*.35; } dedos.set(e.pointerId,[e.clientX,e.clientY]); sujo=1; ig=9; };
const sobe=e=>{ dedos.delete(e.pointerId); if (!dedos.size) el?.classList.remove('pega'); if (calmo()) vel=0; };
const perto=f=>{ if (c.dentro) c.zo=cl((c.zo||1)*f,.4,1.12); else c.r=cl(c.r*f,.3,1.7); sujo=1; ig=9; }, gira=q=>{ c.a+=q; sujo=1; ig=9; };
const roda=e=>{ if (!e.ctrlKey&&document.activeElement!==el&&!el.matches(':focus-within')&&!d.zoom) return; e.preventDefault(); perto(Math.exp(cl(e.deltaY,-80,80)*.0022)); };
const tecla=e=>{ const k=e.key, f={ArrowLeft:()=>gira(c.dentro?-.12:.14),ArrowRight:()=>gira(c.dentro?.12:-.14),ArrowUp:()=>{ c.e=cl(c.e+.08,c.dentro?-.75:.03,c.dentro?.5:1.45); },ArrowDown:()=>{ c.e=cl(c.e-.08,c.dentro?-.75:.03,c.dentro?.5:1.45); },'+':()=>perto(.88),'=':()=>perto(.88),'-':()=>perto(1.14),Home:()=>olha('geral')}[k]; if (!f||e.target!==el) return; e.preventDefault(); e.stopPropagation(); f(); sujo=1; ig=9; };
return {abre,fecha,troca,olha,pinta:()=>desenha(.001),acelera,para,perto,gira,serve,VISTAS,get on(){ return on; },get el(){ return el; },get dono(){ return d?.dono; },get filme(){ return !!filme; },get cam(){ return c; },set cam(v){ c={...c,...v}; ida=null; sujo=1; ig=999; }};
})();
if (typeof module!=='undefined') module.exports=MAQUETE;
