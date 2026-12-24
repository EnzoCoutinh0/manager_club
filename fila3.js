// Times perfilados antes de jogo grande: os dois times em fila ao lado da arbitragem, a câmera passando de rosto em rosto e os capitães no cara ou coroa.
// Só com a imagem em 3D e depois das escalações. Um toque, uma tecla ou o botão pula.
'use strict';
const FILA3=(()=>{
const {L,GY,cl}=CAMPO, {B}=CORPO, {sin,cos,atan2,max,min,abs,hypot,PI}=Math, {mis,suave,entre,onda}=TACA3.sala, FRENTE=PI/2;

// ---------- movimentos ----------
const POSES={
  // mãos para trás, braços soltos, mão no peito na hora do hino e abraçado com quem está do lado
  tras:q=>B({alt:.9+.002*onda(q),p:[[.03,.12,.04],[-.01,.12,.04]],b:[[-.4,.1,.74,1.12],[-.4,.1,.74,1.12]],c:[-.04,0]}),
  lado:q=>B({alt:.9+.002*onda(q),p:[[.03,.1,.05],[-.02,.1,.04]],b:[[.03,.1,.16,.06],[.03,.1,.16,.06]],c:[-.04,0]}),
  peito:q=>B({alt:.9+.002*onda(q),p:[[.03,.1,.05],[-.02,.1,.04]],b:[[.5,-.08,2.08,.92],[.03,.1,.16,.06]],c:[-.1,0]}),
  abraco:q=>B({alt:.9+.002*onda(q),lad:.012*onda(q,.5),p:[[.03,.11,.05],[-.02,.11,.04]],b:[[-.1,1.36,.32,0],[-.1,1.36,.32,0]],c:[-.1,0]}),
  // os capitães: aperto de mão, olhando a moeda. O juiz: moeda no polegar e o lance
  mao:q=>B({alt:.9,inc:.05,p:[[.08,.1,.08],[-.05,.1,.07]],b:[[.98+.07*onda(q,2),-.02,.42-.05*onda(q,2),.1],[.06,.12,.3,.1]],c:[.03,0]}),
  olha:q=>B({alt:.9+.003*onda(q),p:[[.05,.12,.06],[-.03,.12,.05]],b:[[.05,.13,.3,.1],[.05,.13,.3,.1]],c:[.14,0]}),
  moeda:q=>B({alt:.9,p:[[.04,.1,.05],[-.02,.1,.05]],b:[[.62,.02,1.0,.12],[.04,.12,.3,.1]],c:[.24,0]}),
  lanca:q=>B({alt:.9,p:[[.04,.1,.05],[-.02,.1,.05]],b:[[.82,.02,1.18,.12],[.04,.12,.3,.1]],c:[-.12,0]})
};

// ---------- quem fica onde ----------
const PLANOS=[['geral',2.8],['fila',11.6],['moeda',4.6]], DURA=PLANOS.reduce((s,l)=>s+l[1],0), Y0=GY-5, LANCE=2.35;
let x=null, el=null, t=0, on=false, lugar=[], astros=[], ponta=[0,0], cap=[-1,-1], capi=null, dito='';
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const pode=()=>TV3.on&&PALCO.quente&&!PALCO.fraco&&!calmo();
const plano=()=>{ let w=t; for (const [n,D] of PLANOS){ if (w<D) return [n,w,D]; w-=D; } const [n,D]=PLANOS.at(-1); return [n,D,D]; };
// cada time do capitão, ao lado do juiz, para fora: depois dele o goleiro e a defesa até o ataque
function perfila(){ const J=x.J(); lugar=[]; astros=[]; for (const s of [0,1]){ const id=x.cap(s), l=J.P.map((p,i)=>[p,i]).filter(([p])=>p.s===s&&!p.fora).sort(([a],[b])=>(b.id===id)-(a.id===id)||(b.gk?1:0)-(a.gk?1:0)||(J.dir[s]>0?a.x-b.x:b.x-a.x)), junto=x.hino&&(x.semente+s)%3===0, passo=junto?.66:.78, lado=s?1:-1; cap[s]=l[0]?l[0][1]:-1;
    l.forEach(([p,i],n)=>{ const h=(p.id*7919+x.semente)%100/100; lugar[i]={x:L/2+lado*(1.95+n*passo),y:Y0+(h-.5)*.08,f:h,pose:x.hino?junto?'abraco':h<.62?'peito':'tras':h<.66?'tras':'lado',v:.9+h*.2}; }); ponta[s]=lugar[l.at(-1)?.[1]]?.x??L/2+lado*9; const nv=l.slice(1).map(([p,i])=>[x.nivel(p.id),i]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(z=>z[1]); if (cap[s]>=0) nv.push(cap[s]); astros.push(...nv); }
  astros.sort((a,b)=>lugar[a].x-lugar[b].x); }

// ---------- na tela ----------
// ctx: J(), S(), cap(s): quem é o capitão, nivel(id), semente, hino: jogo de seleções, titulo: [torneio, fase], times: [nome, nome], fim()
function abre(arena,ctx){ fecha(); x=ctx; t=0; dito=''; perfila(); el=document.createElement('div'); el.className='fil'; el.innerHTML='<i></i><p class="tcl" aria-hidden="true"><b></b><span></span></p><button class="bt" type="button">Pular</button>'; arena.append(el); el.addEventListener('click',pula); on=true; }
function fecha(){ el?.remove(); el=x=null; on=false; }
function pula(){ const f=x?.fim; if (!on) return; fecha(); f?.(); }
function quadro(dt){ if (!on) return; t+=dt; const v=el.firstChild, [n,w,D]=plano(); v.style.opacity=w<.16&&t>.2?1-w/.16:t>DURA-.2?1:0; if (t>=DURA||!TV3.on) pula(); }
function diz(q){ const p=el.querySelector('.tcl'), z=q?q.join('|'):''; if (z===dito) return; dito=z; p.classList.toggle('on',!!q); if (q){ p.firstChild.textContent=q[0]; p.lastChild.textContent=q[1]; } }

// ---------- desenho ----------
const alvoX=(w,D)=>{ const v=cl(w/D,0,1), e=v*.9+suave(v)*.1; return mis(ponta[0]-.5,ponta[1]+.5,e); };
let C=null;
function gesto(i,n,w){ const J=x.J(), p=J.P[i]; if (n==='moeda'){ const s=p.s; if (i!==cap[s]) return null; const X=L/2+(s?.6:-.6), q=w*1.1, a=entre(POSES.mao(q),POSES.olha(q),suave((w-1.75)/.4)), alto=w>LANCE&&w<LANCE+1.05?-.3*sin((w-LANCE)/1.05*PI):0; return [{...a,c:[a.c[0]+alto,a.c[1]]},0,s?PI:0,0,0,X,GY+.02]; }
  const l=lugar[i]; if (!l) return null; const q=t*.55*l.v+l.f, a=POSES[l.pose](q), g=n==='fila'?cl((C.x-l.x)*.42,-.42,.42)*(1-cl(abs(C.x-l.x)/4,0,1)):.06*sin(t*.6+l.f*9); return [{...a,c:[a.c[0],a.c[1]+g]},0,FRENTE,0,0,l.x,l.y]; }
// o juiz no meio, os auxiliares dos dois lados. No cara ou coroa ele lança a moeda
function gente(g,n,w){ if (g.tipo!=='arb'&&g.tipo!=='aux') return null; const S=x.S(), k=g.tipo==='arb'?0:S.gente.filter(z=>z.tipo==='aux').indexOf(g)?1:-1; if (n==='moeda') return k?{x:L/2+k*1.7,y:GY-1.7,ang:FRENTE,pose:POSES.tras(t*.5+k),q:0}:{x:L/2,y:GY-.62,ang:FRENTE,pose:w<LANCE-.12?POSES.moeda(w):entre(POSES.moeda(w),POSES.lanca(w),w<LANCE+.9?suave((w-LANCE+.12)/.12):1-suave((w-LANCE-.9)/.25)),q:0}; return {x:L/2+k*.82,y:Y0,ang:FRENTE,pose:POSES.tras(t*.5+k),q:0}; }
function camera(n,w,D){ const as=PALCO.w/max(1,PALCO.h), pe=as<1, v=cl(w/D,0,1), e=v*.5+suave(v)*.5; let p,o,fov; if (n==='geral'){ p=mis([L/2-19,Y0+17,8.6],[L/2-10.5,Y0+10.5,3],e); o=mis([L/2+2,Y0-3,2.4],[L/2-1.6,Y0-1,1.7],e); fov=pe?1.05:.7; }
  else if (n==='fila'){ const X=alvoX(w,D); p=[X-1.25,Y0+(pe?3.5:3),1.66]; o=[X+.28,Y0,1.42]; fov=pe?.74:.54; } else { p=mis([L/2-2.3,GY+4.6,1.2],[L/2+.7,GY+3.6,1.5],e); o=mis([L/2,GY-.2,1.24],[L/2,GY-.2,1.36],e); fov=pe?.86:.56; }
  const dx=o[0]-p[0], dy=o[1]-p[1], dz=o[2]-p[2]; return {x:p[0],y:p[1],z:p[2],th:atan2(dy,dx)+sin(t*.9)*.003,fi:atan2(dz,hypot(dx,dy))+sin(t*1.3)*.002,fov}; }
// a moeda sobe girando e cai na palma
function moeda(w){ const s=w-LANCE; if (w<.4||s>1.15) return []; const h=s<0?0:s<1.05?4.9*(s*1.05-s*s):0, g=s>0&&s<1.05?abs(cos(s*34)):1; return [{f:0,p:[L/2-.02,GY-.18,1.22+h],t:.075,h:.075*max(.12,g),c:[1,.8+.15*g,.35,1],e:'tela'}]; }
function rotulo(n,w,D){ if (n==='geral') return w>.3?x.titulo:null; if (n==='moeda') return w>.3&&w<D-.4?['Cara ou coroa',x.times.join(' x ')]:null; const X=alvoX(w,D)+.1; let q=null; for (const i of astros) if (lugar[i].x-1.3<X) q=i; if (q==null||X-lugar[q].x>1.55) return null; const p=x.J().P[q], num=x.num(q); return [p.nome,q===cap[p.s]?`Capitão${num!=null?`, camisa ${num}`:''}`:num!=null?`Camisa ${num}`:x.times[p.s]]; }
const OP={cine:1,bola:false};
function desenha(J,dt){ if (!on) return false; const [n,w,D]=plano(); C=camera(n,w,D); OP.pose=i=>gesto(i,n,w); OP.gente=g=>gente(g,n,w); OP.bola=n==='moeda'; OP.marcas=n==='moeda'?moeda(w):null; const r=PALCO.desenha(dt,C,OP); diz(rotulo(n,w,D)); return r; }
return {abre,fecha,pula,quadro,desenha,pode,DURA,PLANOS,get on(){ return on; },get plano(){ return on?plano()[0]:''; },get t(){ return t; },em(v){ t=v; }};
})();
if (typeof module!=='undefined') module.exports=FILA3;
