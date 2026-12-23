// Pré-temporada: na semana antes da estreia o clube treina em casa ou aceita um convite para um torneio amistoso.
'use strict';
const PRETEMP = x => {
const {R,ri,rr,pick,clamp,hash,emb,msg,caixa,dm,art,Art,semAbs}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i], C=i=>x.G.C[i];
const mil=v=>Math.round(v/1e3)*1e3, conf=c=>x.D.conf[x.paisC(c)];
// torneios do jogo: só o lugar é real
const FORA=[['Torneio de Orlando','N'],['Copa de Miami','N'],['Torneio de Los Angeles','N'],['Torneio de Cancún','N'],['Taça de Dubai','I'],['Copa de Doha','I'],['Torneio de Abu Dhabi','I'],['Taça de Tóquio','I'],['Torneio de Singapura','I'],['Copa de Marbella','E'],['Torneio do Algarve','E'],['Torneio de Sevilha','E'],['Copa de Marrakech','A'],['Torneio da Cidade do Cabo','A'],['Torneio de Montevidéu','S'],['Copa de Cartagena','S']];
const CASA={BR:'Torneio Início',PT:'Torneio de Abertura','GB-ENG':'Torneio de Inverno',ES:'Torneio de Inverno',IT:'Torneio de Inverno',DE:'Torneio de Inverno',FR:'Torneio de Inverno'};
const PREMIO=[1,.45,.2,.1]; // campeão, vice, terceiro e quarto

// ---------- convites ----------
// três adversários entre os que f aceita, com a força no intervalo [a,b] em relação à sua; só: um clube por país
function times(f,a,b,so){ const c=meu(), l=G().C.filter(k=>!k.sel&&k.rep-c.rep>=a&&k.rep-c.rep<=b&&f(k)).map(k=>[k.rep+R()*8,k]).sort((p,q)=>q[0]-p[0]), o=[], ps=new Set(); for (const [,k] of l){ const p=x.paisC(k); if (so&&ps.has(p)) continue; ps.add(p); o.push(k.i); if (o.length===3) break; } return o; }
function abrir(){ const g=G(); g.pre=null; if (g.livre||!g.eu||g.eu.c==null) return; const c=meu(), eu=x.paisC(c), cf=conf(c), op=[{t:'ct'}];
  let q=times(k=>x.paisC(k)===eu,-13,5); if (q.length<3) q=times(k=>conf(k)===cf,-9,5); if (q.length===3) op.push({t:'casa',n:CASA[x.D.paises[eu]]||'Torneio de Abertura',q,c:mil(g.alvo*.004),p:mil(g.alvo*.008)});
  const [n,z]=FORA[(hash(c.n)+g.ano*7)%FORA.length], f=times(k=>x.paisC(k)!==eu,-7,9,1); if (f.length===3) op.push({t:'fora',n,q:f,c:mil(g.alvo*.011),p:mil(g.alvo*.02),can:z===cf?6:10});
  g.pre={a:g.ano,st:0,op}; }
const aberta=()=>{ const g=G(); return !!g.pre&&!g.pre.st&&g.pre.a===g.ano&&g.sem===0&&g.dia<3; };
// ct: entrosamento e menos risco de lesão por dez semanas. casa e fora: dois jogos, cota e prêmio
function escolher(t){ const g=G(), p=g.pre; if (!aberta()) return ''; const o=p.op.find(z=>z.t===t), c=meu(); if (!o) return ''; p.st=t;
  if (t==='ct'){ for (const i of c.e){ const q=P(i); q.jc=Math.min(40,(q.jc??14)+4); } p.rk=semAbs()+10; x.torcida(['ct'],{},1); return 'O elenco fica no centro de treinamento até a estreia.'; }
  const k=x.CP.nova('pre','p',o.n,0,[x.CP.mata('Semifinal',[0],'fixos',{neu:1,fixos:[c.i,...emb(o.q.slice())]}),x.CP.mata('Final',[1],'finais',{neu:1})],{pr:o.p}); g.cups.unshift(k); x.CP.montar(k); caixa(o.c,'Cota de participação: '+o.n);
  return `${Art(c,'o')} vai disputar o ${o.n}.`.replace('o Copa','a Copa').replace('o Taça','a Taça'); }
// quem não respondeu até a véspera do primeiro jogo fica treinando
function prazo(){ if (G().pre&&!G().pre.st){ G().dia=2; escolher('ct'); G().dia=3; } }

// ---------- jogos ----------
// amistoso não mexe em tabela, metas, suspensões nem na ficha do treinador: só cansa, entrosa e pode machucar
function fecharJogo(M,v,jogou){ const t=M.t[M.eu], c=meu(), op=C(M.t[1-M.eu].c), g=G(); x.VD.notas(M);
  for (const i of c.e){ const p=P(i); p.en=Math.round(t.en[i]??p.en); if (!jogou.has(i)) continue; p.jc=Math.min(40,(p.jc??14)+1.5); x.GR.muda(p,v>0?2:v<0?-1.5:0); }
  x.depoisDoJogo(op,[],[],M.les.filter(i=>!c.e.includes(i))); g.tor=clamp(g.tor+(v>0?.8:v<0?-.6:0),0,100); }
// acabou: paga o prêmio, zera os números dos amistosos e cobra o cansaço da viagem
function fim(k){ const g=G(), c=meu(), n=[k.camp,k.vice,k.ter,k.qua].indexOf(c.i), v=mil((k.pr||0)*PREMIO[n]), o=g.pre?.op.find(z=>z.t===g.pre.st); if (v) caixa(v,'Premiação: '+k.n);
  if (n===0){ (g.eu.ami=g.eu.ami||[]).push([g.ano,k.n,c.i]); g.conf=clamp(g.conf+2,0,100); g.tor=clamp(g.tor+4,0,100); c.e.forEach(i=>x.GR.muda(P(i),3)); }
  msg(n?'diretoria':'trofeu',`${n?['','Vice','Terceiro lugar','Quarto lugar'][n]:'Campeão'}: ${k.n}`,`${Art(c,'o')} recebe ${dm(v)} pela campanha. Os números dos amistosos não contam para a temporada.`,{pre:1});
  for (const p of g.P){ p.g=0; p.as=0; p.j=0; if (p.nn!=null){ delete p.nn; delete p.ns; delete p.cq; } }
  for (const ci of k.et[0].fixos){ const d=C(ci); for (const i of d.e){ const p=P(i); p.su=0; p.am=0; } d.sus=null; x.suja(d); }
  if (o?.can) for (const i of c.e){ const p=P(i); p.en=Math.max(40,(p.en??100)-o.can); } }
// multiplica o risco de lesão enquanto vale o trabalho feito no CT
const protege=()=>G().pre?.rk>semAbs()?.75:1;
return {abrir,aberta,escolher,prazo,fecharJogo,fim,protege,PREMIO};
};
if (typeof module!=='undefined') module.exports=PRETEMP;
