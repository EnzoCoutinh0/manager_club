// A foto da capa do jornal (jornal_telas.js): uma cena parada, montada no palco de taca3.js e fotografada uma vez só.
// Quem fez o gol comemora do jeito dele com os colegas chegando, o capitão ergue a taça, ou alguém do seu time lamenta com o adversário em festa atrás.
// Na inauguração de um estádio, a foto é dele: visto do alto, com a torcida em festa.
// Só os bonecos do jogo aparecem aqui, nunca a foto de uma pessoa de verdade.
'use strict';
const FOTO3=(()=>{
const {B}=CORPO, {sin,cos,atan,atan2,PI,max,min}=Math, P3=TACA3.sala, {sorte}=P3, FRENTE=PI/2, X0=P3.X0+17, Y0=P3.Y0+5;
// o melhor instante de cada comemoração para uma foto: [pose, momento, giro]
const POSE={ bracos:['abertosAlto'], umBraco:['umAlto'], soco:['socoAlto'], festa:['festa',.25], abertos:['abertos',.25,.12], punho:['punho',.25,.2], apontaCeu:['apontaCeu',.25,.1], joelhos:['joelhos',0,.35], beijo:['beijo',.4,.2], coracao:['coracao',.3], peitoral:['peitoral',.2,.25], danca:['danca',.3,.2], muque:['muque',.25,.1], cruza:['cruza',.3,.15], estatua:['estatua',.4,.1],
  reverencia:['abertos',.25,.12], siu:['siu',.3], zen:['zen',.3,.2], ouvidos:['ouvidos',.3,.1], ouvido:['ouvido',.3,.25], arco:['arco',.4,.45], tempora:['tempora',.3,.2], frio:['frio',.3,.1], mascara:['mascara',.3,.1], mascara2:['mascara2',.3,.1], dedao:['dedao',.25,.2], dab:['dab',.3,.1], robo:['robo',.3,.2], boxe:['boxe',.3,.45], aviao:['aviao',.25,.2], grito:['gritoAlto'] };
const POSES={
  abertosAlto:()=>B({alt:.93,inc:-.06,p:[[.5,.12,.62],[-.42,.12,.95]],b:[[2.5,.42,.32,0],[2.42,.46,.36,0]],c:[-.22,.08]}),
  umAlto:()=>B({alt:.93,inc:.02,p:[[.52,.1,.7],[-.4,.12,.9]],b:[[2.86,.16,.2,0],[-.35,.3,1.2,0]],c:[-.2,-.12]}),
  socoAlto:()=>B({alt:.95,inc:-.05,p:[[.72,.12,1.25],[-.3,.12,.62]],b:[[2.72,.14,.55,.1],[.25,.34,1.5,.3]],c:[-.2,.1]}),
  gritoAlto:()=>B({alt:.92,inc:-.04,p:[[.42,.14,.55],[-.34,.12,.8]],b:[[.95,.72,1.72,-.15],[.8,.72,1.72,-.15]],c:[-.24,.12]}),
  // quem chega: correndo de braços abertos, apontando para quem fez, pulando com o punho no ar
  chega1:()=>B({alt:.92,inc:.1,p:[[.72,.1,.95],[-.5,.12,1.1]],b:[[2.1,.75,.35,0],[2.3,.62,.3,0]],c:[-.05,.12]}),
  chega2:()=>B({alt:.92,inc:.12,p:[[-.46,.1,1.05],[.7,.12,.85]],b:[[1.5,.22,.18,0],[-.5,.32,1.4,.1]],c:[-.02,-.1]}),
  chega3:()=>B({alt:.95,inc:0,p:[[.35,.12,1.3],[-.1,.12,1.05]],b:[[2.8,.2,.5,.05],[1.9,.7,.7,0]],c:[-.15,.1]}),
  // a derrota: mãos na cabeça, agachado, sentado na grama, mãos na cintura olhando para o chão
  cabeca:()=>B({alt:.9,inc:.06,p:[[.04,.12,.06],[-.04,.14,.1]],b:[[2.2,.62,2.32,.32],[2.2,.62,2.32,.32]],c:[.26,.06]}),
  agachado:()=>B({alt:.5,inc:.42,p:[[1.38,.22,1.95],[1.02,.24,2.05]],b:[[1.35,.02,1.55,.7],[1.35,.02,1.55,.7]],c:[.42,0]}),
  chao:()=>B({alt:.3,inc:.3,p:[[1.72,.3,1.35],[1.5,.24,.62]],b:[[1.05,.12,.72,.5],[.95,.06,.8,.42]],c:[.34,.1]}),
  cintura:()=>B({alt:.9,inc:.1,p:[[.04,.14,.05],[-.05,.16,.1]],b:[[-.22,.66,1.3,1.05],[-.22,.66,1.3,1.05]],c:[.5,.1]}),
  // o treinador e quem defendeu o pênalti
  vibra:()=>B({alt:.9,inc:-.04,p:[[.12,.16,.16],[-.08,.16,.12]],b:[[2.3,.3,.95,.1],[2.1,.36,1.05,.1]],c:[-.12,.05]}),
  heroi:()=>B({alt:.9,inc:-.1,p:[[.08,.24,.1],[-.06,.24,.1]],b:[[1.75,1.05,.2,0],[1.75,1.05,.2,0]],c:[-.26,0]}) };
// a expressão fica parada: r2 grita de alegria, r1 sorri, t lamenta
const cara=(v,c)=>Object.defineProperty(v,'cara',{get:()=>c,set(){},configurable:true});
const corpo=p=>POSES[p.ps]?POSES[p.ps]():CORPO.POSE[p.ps](p.q||0);
// o que da pessoa aparece na foto: da ponta do dedo, ou do cabelo, até a cintura; agachado ou de joelhos, até o chão
function mede(p){ const q=corpo(p), o=CORPO3.ossos(q,p.g.v.lg||1), e=p.g.v.esc||1, cab=o[2][0][2]+o[2][3][2]*.42, mao=max(CORPO3.mao(o,0)[2],CORPO3.mao(o,1)[2])+.07, baixo=q.alt<.66; return {x:p.x-X0,y:p.y-Y0,topo:p.alt+e*max(cab,mao),base:p.alt+e*(baixo?.12:q.alt+.03),cara:p.alt+e*(cab-.22),maos:mao>cab+.12,baixo}; }
let d=null, r=null, T=null;
// d: {c, xi, autor, f: 'gol'|'grupo'|'triste'|'luva'|'tec', kits: [mandante, visitante], meu: o lado do seu clube, rival: jogadores do outro lado, cl, tam, lot, chave}
function arruma(x,mu){ d=x; const q=k=>({k,g:mu.kg,rad:k.a}), k=x.kits||[mu.k,mu.k], c=x.cl||{}; mu.titulo=x.faixa||''; Object.assign(mu.o,{kits:[q(k[0]),q(k[1])],cl:{t:c.t||'sol',temp:c.temp||22,noite:!!c.noite,tarde:!!c.tarde,v:[.4,0]},tam:x.tam??4,arena:x.arena,lot:x.lot??.95,festa:false,neutro:!!x.neutro,era:x.era}); if (x.faixas) mu.o.faixas=x.faixas; if (x.placas) mu.o.placas=x.placas; if (x.tifo) mu.o.tifo=x.tifo; }
function monta(x,mu){ const P=CENAS.gente, J=P3.J={P:[],B:{x:-500,y:0,z:0,own:-1},dir:[1,-1],fase:'festa',par:null,M:{}}; r=sorte((x.chave|0)+77); P3.M={...mu,fotos:[]}; const S=P3.S=CENA.criar(mu.o); S.gente=[];
  const meu=mu.k, dele=x.kits?.[1-(x.meu||0)]||mu.k, ga=mu.kg, poe=(p,o)=>{ const k=o.s?dele:p.p[0]===0?ga:meu, g=P.jogador(mu.S,p,k,{cap:!o.s&&p.i===x.cap,luva:0,num:o.s?undefined:x.num?.[p.i]}); if (o.fino) g.v.fino=1; cara(g.v,o.cara||(r()<.6?'r2':'r1')); J.P.push({id:p.i,nome:p.n,s:o.s||0,gk:p.p[0]===0,fora:0,g,f:r(),v:1,h:.8,est:r(),alt:0,ang:FRENTE,...o,x:X0+o.x,y:Y0+o.y}); };
  if (x.f==='casa'){ T={x:0,y:0,ang:0}; return; }
  const xi=x.xi.filter(p=>p&&p!==x.autor), linha=xi.filter(p=>p.p[0]!==0), a=x.autor||linha[0]||xi[0], perto=n=>linha.sort((p,q)=>(q.p[0]===a.p[0])-(p.p[0]===a.p[0])).slice(0,n), lado=r()<.5?-1:1; T=null;
  if (x.f==='tec'){ const g=P.tecnico(x.tec,meu); g.v.fino=1; cara(g.v,'r2'); J.P.push({id:-9,nome:'',s:0,gk:false,fora:0,g,f:r(),v:1,h:.8,est:.5,alt:0,x:X0,y:Y0,ang:FRENTE+.18*lado,ps:'vibra',q:0}); T={...mede(J.P[0]),ang:.16*lado}; linha.slice(0,4).forEach((p,i)=>poe(p,{x:(i&1?1:-1)*(1.5+(i>>1)*1.1),y:-2.6-(i%3)*.6,ang:FRENTE,ps:['palmas','festa','palmas','punho'][i],q:.2+i*.21})); return; }
  if (x.f==='triste'){ const q=['cabeca','cintura','agachado','chao','cabeca'][(x.chave|0)%5]; poe(a,{x:0,y:0,ang:FRENTE+.42*lado,ps:q,q:0,fino:1,cara:'t'}); T={...mede(J.P[0]),ang:-.1*lado}; T.x+=.1*lado; const l=(x.rival||[]).filter(p=>p&&p.p[0]!==0).slice(0,5); l.forEach((p,i)=>poe(p,{s:1,x:-lado*(1.7+[0,.75,-.7,1.5,.3][i]),y:-6.2-[0,.5,.35,.2,1.1][i],ang:FRENTE+(i-2)*.25,ps:['bracos','abraco','festa','umBraco','festa'][i],q:.18+i*.2,alt:i===2?.22:0})); perto(1).forEach(p=>poe(p,{x:lado*2.1,y:T.baixo?-6.2:-3.6,ang:FRENTE-1.9*lado,ps:'cintura',q:0,cara:'t'})); return; }
  if (x.f==='luva'){ poe(a,{x:0,y:0,ang:FRENTE+.1*lado,ps:'heroi',q:0,fino:1}); T={...mede(J.P[0]),ang:.14*lado}; perto(4).forEach((p,i)=>poe(p,{x:(i&1?1:-1)*(1.55+(i>>1)*1.6),y:-6-(i>>1)*1.5-(i&1)*.5,ang:FRENTE+(i&1?-.3:.3)*-1,ps:['chega1','chega3','chega2','festa'][i],q:.3,alt:i===1?.18:0})); return; }
  // o gol: o gesto é o de quem marcou; os colegas chegam por trás, um de cada lado. De braços abertos, eles vêm correndo lá de trás, para o braço não tapar nenhum rosto
  const g=POSE[COMEMORA.de({id:a.i,nome:a.n,by:a.nr},x.epoca||9999)]||POSE.abertos, solto=/Alto$/.test(g[0]), largo=/^(abertos|aviao|arco)$/.test(g[0]); poe(a,{x:0,y:0,ang:FRENTE+(g[2]??.22)*lado,ps:g[0],q:g[1]||0,fino:1,alt:g[0]==='festa'?.2:0}); T={...mede(J.P[0]),ang:(solto?.22:.12)*lado,rol:.045*lado};
  const grupo=x.f==='grupo', onde=T.baixo||largo?[[-1.5,-6],[1.75,-6.6],[-3,-7.6],[3.3,-8.4]]:grupo?[[-.82,-.5],[.86,-.62],[-1.6,-1.5],[1.7,-1.6],[.1,-1.7],[-2.6,-2.6]]:[[-1.02,-1.25],[1.12,-1.7],[-1.9,-2.9],[2.1,-3.5]], ps=grupo?['abraco','festa','chega3','umBraco','festa','chega1']:['chega1','chega3','chega2','festa']; perto(onde.length).forEach((p,i)=>poe(p,{x:onde[i][0]*lado,y:onde[i][1],ang:atan2(-onde[i][1]+1.6,-onde[i][0]*lado),ps:ps[i],q:.15+i*.23,alt:ps[i]==='chega3'?.2:ps[i]==='festa'?.16:0,fino:i<2?1:0})); }
// a lente de quem fotografa na beira do campo: longa e baixa. y0 e y1: em que altura da página, de 0 (em cima) a 1, ficam o ponto mais alto e a cintura
function lente(T,y0,y1){ const h=(T.topo-T.base)/(y1-y0), D=min(10,max(5.4,h*2.4)), zc=T.topo-(.5-y0)*h, z=T.baixo?.55:.98, a=FRENTE+T.ang; return {x:X0+T.x+cos(a)*D,y:Y0+T.y+sin(a)*D,z,th:atan2(-sin(a),-cos(a)),fi:atan2(zc-z,D),fov:2*atan(h/2/D),rol:T.rol||0}; }
const altura=(q={})=>[T.maos?q.mao??.05:q.y0??.075,q.y1??.585];
const OP={cine:1,bola:false,filme:1,pose:i=>{ const p=P3.J.P[i]; return [POSES[p.ps]?corpo(p):p.ps,p.q,p.ang,p.alt,0,p.x,p.y]; }};
// a casa nova vista do alto: ela enche a largura da página e fica entre o nome do jornal e a manchete (yc)
function doAlto(x){ const k=P3.VISAO.est?.casca||{hx:56,hy:38,D:30}, R0=Math.hypot(k.hx+k.D,k.hy+k.D), as=x.as||.75, fov=2*atan(Math.tan(.31)/as*.98), R=R0/Math.tan(.31)*.96, a=-1.05, e=.47, z=9+sin(e)*R, D=cos(e)*R; return {x:CAMPO.L/2+cos(a)*D,y:CAMPO.H/2+sin(a)*D,z,th:a+PI,fi:atan2(9-z,D)-atan((1-2*(x.yc||.3))*Math.tan(fov/2)),fov,rol:0}; }
function desenha(dt,tam,ex){ const S=P3.S; if (d.f==='casa'){ S.E&&(S.E[0]=S.E[1]=S.Emin[0]=S.Emin[1]=.8); S.canto=0; P3.PALCO.desenha(dt,doAlto(d),{bola:false,sombras:[],fora:true,cine:1,...tam,...ex}); return; } S.E&&(S.E[0]=S.E[1]=S.Emin[0]=S.Emin[1]=d.f==='triste'?.5:1); S.canto=.5; OP.marcas=[]; OP.foco=[X0+T.x,Y0+T.y,T.cara]; P3.PALCO.desenha(dt,lente(T,...altura(d.quadro)),{...OP,...tam,...ex}); }
TACA3.roteiro('foto',{som:1e9,arruma,monta,desenha,plano:()=>['foto',0,9],prova:1});

// ---------- tirar a foto ----------
let vez=0;
// só o protagonista, sem campo nem estádio, uma vez no fundo preto e outra no branco: a diferença entre as duas diz o que é ele e o que é fundo
function recorte(foto,w,h,pinta){ const S=P3.S, sala=S.o.sala, m=document.createElement('canvas'); m.width=w; m.height=h; const g=m.getContext('2d',{willReadFrequently:true}), tira=f=>{ S.o.sala={fundo:[f,f,f],tom:S.cl.tom,sombras:[]}; pinta(); g.drawImage(P3.PALCO.cv,0,0,w,h); return g.getImageData(0,0,w,h); }; let a,b; try{ a=tira(0); b=tira(1); }finally{ S.o.sala=sala; }
  g.globalCompositeOperation='copy'; g.drawImage(foto,0,0); const r=g.getImageData(0,0,w,h), A=a.data, V=b.data, R=r.data; for (let i=0;i<R.length;i+=4){ const k=255-((V[i]-A[i])+(V[i+1]-A[i+1])+(V[i+2]-A[i+2]))/3; R[i+3]=k<6?0:k>249?255:k; } g.putImageData(r,0,0); return m; }
// devolve {foto, so}: a foto inteira e o protagonista recortado, os dois com w por h. Nada, quando este aparelho não mostra o jogo em 3D. ainda(): se a página que pediu continua aberta
async function tira(x,w,h,ainda=()=>true){ if (!TACA3.serve()||!CENAS.gente) return null; x.as=w/h; const n=++vez, quadro=()=>new Promise(ok=>requestAnimationFrame(ok));
  // o palco é um só, e abrir a foto fecha a cena que estiver nele; ela volta sozinha logo depois (tenta3, em cenas.js)
  const cx=document.createElement('div'); cx.setAttribute('aria-hidden','true'); cx.style.cssText=`position:fixed;left:0;top:0;width:${Math.round(240*w/h)}px;height:240px;opacity:0;pointer-events:none;z-index:-1`; document.body.append(cx);
  try{ const festa=x.f==='taca'; if (!TACA3.abre(cx,x,null,festa?undefined:'foto')) return null; const ini=performance.now(); while (!TACA3.on){ await quadro(); if (n!==vez||!ainda()||!TACA3.vem&&!TACA3.on||performance.now()-ini>25000) return null; }
    const V=P3.VISAO, q0=V.q, c0=V.cine, foto=document.createElement('canvas'); foto.width=w; foto.height=h; const tam={w:w/2,h:h/2,dpr:2,semAgua:1}, ens={w:60,h:80,dpr:1,cine:0}, fg=foto.getContext('2d',{alpha:false}); V.q=1; V.cine=2; const pinta=(dt,t,ex)=>festa?TACA3.posa(dt,x.quadro,{...t,...ex}):desenha(dt,t,ex); if (festa) TACA3.posa(3.7,x.quadro,null);
    // três quadros pequenos antes, para o pano e o cabelo assentarem
    for (let i=0;i<3;i++) pinta(1/30,ens); if (x.f==='casa'){ P3.S.t+=3.7; pinta(1/30,ens); } pinta(0,tam); fg.drawImage(P3.PALCO.cv,0,0,w,h); // mais contraste, como sai no papel
    fg.globalCompositeOperation='soft-light'; fg.globalAlpha=.55; fg.drawImage(foto,0,0); fg.globalCompositeOperation='source-over'; fg.globalAlpha=1; const so=x.f==='casa'?null:recorte(foto,w,h,()=>pinta(0,tam,{cine:0,marcas:[],...(festa?{luzes:null}:{some:p=>p!==P3.J.P[0]})})); V.q=q0; V.cine=c0; return {foto,so};
  }catch(e){ console.warn('foto',e); return null; } finally{ if (TACA3.dentro(cx)) TACA3.fecha(); cx.remove(); } }
return {tira,lente,POSE,POSES,get T(){ return T; },get d(){ return d; },desenha,larga(){ vez++; }};
})();
if (typeof module!=='undefined') module.exports=FOTO3;
