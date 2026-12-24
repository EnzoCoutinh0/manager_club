// Draft de lendas: um time montado craque por craque, com cinco opções por vaga, e um mata-mata contra times que fizeram história.
// Aqui ficam as opções, o entrosamento, os adversários e os prêmios. As telas estão em draft_telas.js.
'use strict';
const DRAFT = x => {
const {FORM,fit}=x, {hypot,round,max,min,abs}=Math, R=()=>Math.random(), um=l=>l[R()*l.length|0];
const FASES=['Oitavas de final','Quartas de final','Semifinal','Final'], BANCO=[0,2,5,8,11], VAGAS=12+BANCO.length;
// a mesma pessoa aparece em mais de um time: Messi de 2011 e Messi de 2015 não jogam juntos
const quem=p=>String(p.n).normalize('NFD').replace(/[^a-z ]/gi,'').toLowerCase().trim()+'|'+p.na;
const posDe=(D,k)=>k<11?FORM[D.fm][k][0]:BANCO[k-11];

// ---------- entrosamento ----------
// quem joga perto de quem em cada esquema: pares de vagas vizinhas
const VIZ={};
function vizinhos(fm){ if (VIZ[fm]) return VIZ[fm]; const f=FORM[fm], d=(a,b)=>hypot((f[a][1]-f[b][1])*.8,f[a][2]-f[b][2]), s=new Set(); f.forEach((_,i)=>f.map((_,j)=>j).filter(j=>j!==i&&j).sort((a,b)=>d(i,a)-d(i,b)).slice(0,i?3:2).forEach((j,k)=>{ if (k<2||d(i,j)<36) s.add(min(i,j)+'-'+max(i,j)); })); return VIZ[fm]=[...s].map(k=>k.split('-').map(Number)); }
// 3: o mesmo time; 2: o mesmo clube em outra época ou o mesmo país; 1: jogaram no mesmo tempo; 0: nada em comum
const elo=(a,b)=>!a||!b?0:a.og===b.og?3:a.tb===b.tb||a.na===b.na?2:abs(a.oa-b.oa)<=4?1:0, VALE=[0,.4,.8,1];
// o técnico soma até 15 pontos com quem ele treinou (2) ou com quem é do mesmo clube em outra época (1)
const laco=(t,j)=>!t||!j?0:t.og===j.og?2:t.tb===j.tb?1:0, doTec=(D,t=D.tc)=>min(15,D.sl.reduce((s,j)=>s+laco(t,j),0)*2);
function entrosa(D){ const v=vizinhos(D.fm), l=v.filter(([a,b])=>D.sl[a]&&D.sl[b]), base=l.length?round(l.reduce((s,[a,b])=>s+VALE[elo(D.sl[a],D.sl[b])],0)/l.length*100):0, tc=doTec(D); return {l:v.map(([a,b])=>[a,b,D.sl[a]&&D.sl[b]?elo(D.sl[a],D.sl[b]):-1]),tc,n:min(100,base+tc)}; }
// até três pontos a menos, ou seis a mais, na força do time todo
const bonus=n=>round((n-30)*(n<30?.1:.086)*10)/10;
const forca=D=>{ const l=D.sl.filter(Boolean); return l.length?l.reduce((s,j)=>s+j.o*fit(j,FORM[D.fm][D.sl.indexOf(j)][0]),0)/l.length:0; };

// ---------- as opções ----------
// mundo: a Ultraliga aberta. O craque sai dela como ficha solta, com o time de onde veio
const dono=og=>{ const [,n,a]=/^(.*) (\d{4})$/.exec(og||'')||[,og||'',0]; return {og:og||'',tb:n,oa:+a}; };
const solto=(W,p)=>({...x.solto(W,p),...dono(p.og)});
const tem=D=>new Set([...D.sl,...D.bc].filter(Boolean).map(quem));
function candidatos(W,D,q){ const fora=tem(D), l=W.P.filter(p=>p&&p.o>=74&&(p.p[0]===0)===(q===0)&&fit(p,q)>=.99&&!fora.has(quem(solto(W,p)))); return (l.length>=12?l:W.P.filter(p=>p&&(p.p[0]===0)===(q===0)&&fit(p,q)>=.9&&!fora.has(quem(solto(W,p))))).sort((a,b)=>b.o-a.o); }
// quase sempre vem um dos melhores da posição, um bom, um comum e dois que combinam com quem já está perto
function opcoes(W,D,k){ const q=posDe(D,k), l=candidatos(W,D,q), n=l.length, faixa=(a,b)=>l.slice(n*a|0,max((n*a|0)+3,n*b|0)), r=[], usa=p=>{ if (p&&!r.some(z=>quem(solto(W,z))===quem(solto(W,p)))) r.push(p); };
  const perto=k<11?vizinhos(D.fm).filter(v=>v.includes(k)).map(([a,b])=>D.sl[a===k?b:a]).filter(Boolean):D.sl.filter(Boolean), liga=l.slice(0,max(6,n*.6|0)).filter(p=>{ const s=solto(W,p); return perto.some(j=>elo(s,j)>=2); });
  usa(um(R()<.55?faixa(0,.08):faixa(.05,.25))); if (liga.length) for (let i=0;i<12&&r.length<3;i++) usa(um(liga)); for (let i=0;i<40&&r.length<5;i++) usa(um(r.length<4?faixa(.1,.5):faixa(.4,.85))); return r.map(p=>solto(W,p)).sort((a,b)=>b.o-a.o); }
// o capitão: cinco dos maiores de todos, cada um de uma posição
function capitaes(W,D){ const vagas=FORM[D.fm].map(f=>f[0]), l=W.P.filter(p=>p&&vagas.some(q=>fit(p,q)>=.99)).sort((a,b)=>b.o-a.o).slice(0,70), r=[]; for (let i=0;i<300&&r.length<5;i++){ const p=um(l), s=solto(W,p); if (r.some(z=>z.p[0]===p.p[0]&&i<200||quem(z)===quem(s))) continue; r.push(s); } return r.sort((a,b)=>b.o-a.o); }
// três técnicos: até dois que têm laço com o time, o resto por sorteio
function tecnicos(W,D){ const l=W.C.map(c=>({n:x.tec(W,c.i),...dono(c.n)})).filter(t=>t.n), s=l.filter(t=>doTec(D,t)>0).sort((a,b)=>doTec(D,b)-doTec(D,a)).slice(0,8), r=[], usa=t=>{ if (t&&!r.some(z=>z.n===t.n)) r.push(t); }; for (let i=0;i<20&&s.length&&r.length<2;i++) usa(um(s)); for (let i=0;i<60&&r.length<3;i++) usa(um(l)); return r; }
// a melhor vaga livre para um jogador
const vagaDe=(D,j)=>{ let k=-1,v=0; FORM[D.fm].forEach(([q],i)=>{ if (D.sl[i]) return; const f=fit(j,q)+(j.p[0]===q?.001:0); if (f>v){ v=f; k=i; } }); return k; };

// ---------- o time ----------
const novo=(fm,t)=>({v:1,...t,fm,sl:Array(11).fill(null),bc:Array(BANCO.length).fill(null),op:null,cap:null,tc:null,fase:'capitao',r:0,adv:[],hist:[],gol:{},pr:null});
const cheio=D=>D.sl.every(Boolean)&&D.bc.every(Boolean), quantos=D=>[...D.sl,...D.bc,D.tc].filter(Boolean).length, proxima=D=>{ let k=D.sl.findIndex(j=>!j); if (k<0){ k=D.bc.findIndex(j=>!j); if (k>=0) k+=11; } return k; };
function poe(D,k,j){ if (k<11) D.sl[k]=j; else D.bc[k-11]=j; D.op=null; if (D.fase==='montar'&&cheio(D)) D.fase='tecnico'; }
function poeTec(D,t){ D.tc=t; D.op=null; D.fase='copa'; }
// troca o titular da vaga k por alguém do banco (b) ou de outra vaga (t)
function troca(D,k,b,t){ const a=D.sl[k]; if (t!=null){ D.sl[k]=D.sl[t]; D.sl[t]=a; } else { D.sl[k]=D.bc[b]; D.bc[b]=a; } }
// camisas: cada um com o número dele; quando dois usam o mesmo, o mais forte fica e o outro pega um comum na posição
const CAMISA=[[1,12,22],[2,13,22],[3,4,14],[6,16,3],[5,15,8],[8,18,5],[10,20,8],[10,20,8],[10,20,8],[7,17,11],[11,21,7],[9,19,21]];
function numeros(l){ const u=new Set(), n=new Map(), o=l.slice().sort((a,b)=>b.o-a.o), usa=(j,k)=>{ u.add(k); n.set(j,k); }; for (const j of o) if (j.nu&&!u.has(j.nu)) usa(j,j.nu); for (const j of o) if (!n.has(j)){ let k=CAMISA[j.p[0]]?.find(k=>!u.has(k)); if (!k) for (k=23;u.has(k);k++); usa(j,k); } return n; }
// a ficha que a partida rápida entende: os onze na ordem do esquema e o banco depois. O entrosamento entra na força de cada um
function ficha(D){ const b=bonus(entrosa(D).n), l=[...D.sl,...D.bc].filter(Boolean), n=numeros(l), cp=max(0,l.findIndex(j=>quem(j)===D.cap)), {es,k,kz,sgl,ge}=D.t;
  return {f:'u',i:-1,a:0,rep:forca(D)+b,cp,pais:D.t.pais||'BR',js:l.map(j=>{ const {og,tb,oa,...r}=j; return {...r,o:max(40,min(99,j.o+b)),nu:n.get(j)}; }),tec:{n:D.tc?.n||'Treinador'},xt:[D.t.est||'Estádio das Lendas',60000],c:{n:D.t.n,k:k.slice(),fm:D.fm,b:-1,es,sgl,ge,...(kz?{kz}:{})}}; }

// ---------- a copa ----------
// quatro adversários, cada um mais forte que o anterior. O das oitavas pode ser uma zebra que fez história na Copa, e o da final uma campeã do mundo
const ZEBRAS=['CMR 1990','SEN 2002','CRC 2014','KOR 2002','MAR 2022','GHA 2010','NGA 1994','USA 1994','USA 2002','MEX 1970','CHI 1962','PER 1978','BUL 1994','NOR 1998','DEN 1986','SWE 1994','TUR 2002','PAR 2010','JPN 2022','ALG 1982','NIR 1982','WAL 1958'];
const CAMPEAS=['BRA 1970','BRA 1958','BRA 2002','BRA 1994','ARG 1986','ARG 2022','FRA 1998','GER 2014','ESP 2010','ITA 1982','HUN 1954','NED 1974','ENG 1966','BRA 1982'];
function adversarios(W,acha){ const l=W.C.slice().sort((a,b)=>a.rep-b.rep), n=l.length, r=[[0,.3],[.25,.55],[.5,.8],[.82,1]].map(([a,b])=>um(l.slice(n*a|0,n*b|0))), o=[]; r.forEach(c=>{ while (o.includes(c)) c=um(l); o.push(c); }); const v=o.map(c=>({f:'u',i:c.i,n:c.n})); const copa=(k,l,p)=>{ if (R()<p){ const z=acha('c:'+um(l)); if (z) v[k]=z; } }; copa(0,ZEBRAS,.6); copa(3,CAMPEAS,.55); return v; }
// o jogo da fase r acabou: v é o saldo, já com os pênaltis
function resultado(D,m){ const e=m.eu, v=m.pen?m.pen[e]-m.pen[1-e]:m.g[e]-m.g[1-e]; D.hist.push({n:m.nomes[1-e],g:[m.g[e],m.g[1-e]],...(m.pen?{pen:[m.pen[e],m.pen[1-e]]}:m.pro?{pro:1}:{}),ok:v>0?1:0}); if (v<=0) D.fase='fim'; else if (D.r===FASES.length-1){ D.fase='fim'; D.ganhou=1; } else { D.r++; D.fase='premio'; } return v>0; }
// quem vence leva um dos três melhores do time que perdeu
function premios(D,f){ const fora=tem(D), nome=f.c.nb||f.c.n, a=f.a||f.c.era||f.c.ka||0; return f.js.map(j=>({...j,og:f.c.nb&&f.a?`${nome} ${a}`:f.c.n,tb:nome,oa:a})).filter(j=>!fora.has(quem(j))).sort((p,q)=>q.o-p.o).slice(0,3); }
// o prêmio entra no lugar do titular que mais melhora o time; se não melhora ninguém, vai para o banco (-1)
function destino(D,j){ let k=-1,v=.4; FORM[D.fm].forEach(([q],i)=>{ if ((j.p[0]===0)!==(q===0)) return; const g=j.o*fit(j,q)-D.sl[i].o*fit(D.sl[i],q); if (g>v){ v=g; k=i; } }); return k; }
function leva(D,j){ const k=j?destino(D,j):-1; D.pr=null; D.fase='copa'; if (k<0){ if (j) D.bc.push(j); return null; } const sai=D.sl[k]; D.sl[k]=j; D.bc.push(sai); return sai; }
return {FASES,BANCO,VAGAS,quem,posDe,vizinhos,elo,entrosa,bonus,forca,opcoes,capitaes,vagaDe,novo,cheio,quantos,proxima,poe,troca,ficha,adversarios,resultado,premios,destino,leva,tecnicos,doTec,laco,poeTec};
};
if (typeof module!=='undefined') module.exports=DRAFT;
