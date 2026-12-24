// Campeonato entre amigos: formatos, sorteio, rodadas, tabela, chave, artilheiros e pódio. Só as contas; as telas ficam em torneio_telas.js.
// T.times: quem joga {r: de onde vem o time, c: nome, escudo e cores, rep: força, q: a pessoa que joga com ele ou -1}. T.rod: as rodadas já marcadas {f, js}
// Um jogo é {h, a, gr: grupo, f: nome da fase} e, depois de jogado, também {g: placar, pen, pro, gols: [[lado, minuto, nome]]}
'use strict';
const TORNEIO = x => {
const {ri}=x, GENTE=8, TAM={mata:[4,8,16,32],liga:[4,6,8,10,12,16,20],grupos:[8,16,32]};
const FASES={2:'Final',4:'Semifinal',8:'Quartas de final',16:'Oitavas de final',32:'Primeira fase'};
const mistura=l=>{ l=l.slice(); for (let i=l.length-1;i>0;i--){ const j=ri(i+1); [l[i],l[j]]=[l[j],l[i]]; } return l; };
const feito=j=>!!j.g, agora=T=>T.rod[T.r], letra=g=>'ABCDEFGH'[g];
const venceu=j=>!j.g?-1:j.pen?(j.pen[0]>j.pen[1]?j.h:j.a):j.g[0]>j.g[1]?j.h:j.g[1]>j.g[0]?j.a:-1, perdeu=j=>{ const v=venceu(j); return v<0?-1:v===j.h?j.a:j.h; };

// ---------- quem entra ----------
// a chave de um time: o mesmo time não entra duas vezes
const chave=r=>[r.f,r.i,r.a||''].join('|');
// completa as vagas com times do computador. pool: {r,rep}; já: os que estão dentro; alvo: a força de quem joga, para o campeonato ficar parelho
function completa(pool,n,ja,alvo){ const no=new Set(ja), l=mistura(pool.filter(t=>!no.has(chave(t.r)))), o=[]; if (alvo==null) return l.slice(0,n); const perto=l.map(t=>[t,Math.abs(t.rep-alvo)]).sort((a,b)=>a[1]-b[1]), larg=Math.max(n*2,Math.min(perto.length,n*3)); for (const [t] of mistura(perto.slice(0,larg)).slice(0,n)) o.push(t); return o; }

// ---------- sorteio ----------
// lugares da chave, do mais longe para o mais perto um do outro: as pessoas ficam com os primeiros e só se cruzam o mais tarde possível
function lugares(n){ const b=Math.log2(n), m=ri(n); return Array.from({length:n},(_,k)=>{ let v=0; for (let i=0;i<b;i++) if (k&(1<<i)) v|=1<<(b-1-i); return v^m; }); }
const gente=T=>mistura(T.times.map((_,k)=>k).filter(k=>T.times[k].q>=0)), micro=T=>mistura(T.times.map((_,k)=>k).filter(k=>T.times[k].q<0));
function chaveia(T){ const n=T.times.length, l=lugares(n), v=Array(n); [...gente(T),...micro(T)].forEach((k,i)=>{ v[l[i]]=k; }); return v; }
// grupos de quatro: as pessoas em grupos diferentes enquanto der, e os outros por potes de força
function agrupa(T){ const n=T.times.length/4, g=Array.from({length:n},()=>[]), cabe=()=>{ const m=Math.min(...g.map(z=>z.length)); return mistura(g.filter(z=>z.length===m))[0]; }; for (const k of gente(T)) cabe().push(k); for (const k of micro(T).sort((a,b)=>T.times[b].rep-T.times[a].rep)) cabe().push(k); return g.map(mistura); }
// todos contra todos, com o mando alternado (método do círculo)
function voltas(l,ida2){ const n=l.length, r=[]; for (let k=0;k<n-1;k++){ const js=[]; for (let i=0;i<n/2;i++){ const a=(k+i)%(n-1), b=i?(n-1-i+k)%(n-1):n-1, m=i?i%2:k%2; js.push(m?{h:l[b],a:l[a]}:{h:l[a],a:l[b]}); } r.push(js); } return ida2?[...r,...r.map(js=>js.map(j=>({h:j.a,a:j.h})))]:r; }

// ---------- o campeonato ----------
// o: {n: nome, tp: mata, liga ou grupos, ida2: turno e returno, pen: empate vai direto para os pênaltis, ig: forças iguais, gente: [nomes], times: [...]}
function novo(o){ const T={v:1,n:o.n,tp:o.tp,ida2:o.ida2?1:0,pen:o.pen?1:0,ig:o.ig?1:0,tc:o.tc||'taca',gente:o.gente.slice(),times:o.times.map(t=>({...t,z:ri(1e6)})),rod:[],r:0,art:{},fase:'joga',camp:-1};
  if (T.tp==='mata') T.rod.push(fase(T,pares(chaveia(T)))); else { T.gr=T.tp==='liga'?[mistura(T.times.map((_,k)=>k))]:agrupa(T); const v=T.gr.map(l=>voltas(l,T.tp==='liga'&&T.ida2)); T.rod=v[0].map((_,r)=>({f:`Rodada ${r+1}`,js:v.flatMap((g,gr)=>g[r].map(j=>({...j,gr})))})); } return T; }
const pares=l=>{ const o=[]; for (let i=0;i<l.length;i+=2) o.push(ri(2)?{h:l[i],a:l[i+1]}:{h:l[i+1],a:l[i]}); return o; };
const fase=(T,js,ter)=>{ const f=FASES[js.length*2]; return ter?{f:'Decisão',js:[{...ter,f:'Disputa do 3º lugar'},{...js[0],f}]}:{f,js}; };
const mata=T=>agora(T).js.every(j=>j.gr==null), nGrupos=T=>T.gr?T.rod.filter(r=>r.js[0].gr!=null).length:0;
// dos grupos para a chave: o primeiro de um contra o segundo do outro, e quem saiu do mesmo grupo vai para lados opostos
function classifica(T){ const t=T.gr.map((_,g)=>tabela(T,g)), a=[], b=[]; for (let g=0;g<T.gr.length;g+=2){ a.push({h:t[g][0].k,a:t[g+1][1].k}); b.push({h:t[g+1][0].k,a:t[g][1].k}); } return [...a,...b]; }
const pronta=T=>agora(T).js.every(feito);
// fecha a rodada e marca a seguinte. Devolve false se ainda falta jogo
function avanca(T){ if (T.fase!=='joga'||!pronta(T)) return false; if (T.rod[T.r+1]){ T.r++; return true; }
  if (!mata(T)){ if (T.tp==='liga') return acaba(T,tabela(T,0)[0].k); T.rod.push(fase(T,classifica(T))); T.r++; return true; }
  const js=agora(T).js; if (js.at(-1).f==='Final') return acaba(T,venceu(js.at(-1))); const v=js.map(venceu); T.rod.push(fase(T,pares(v),v.length===2?{h:perdeu(js[0]),a:perdeu(js[1])}:null)); T.r++; return true; }
function acaba(T,k){ T.camp=k; T.fase='fim'; return true; }

// ---------- resultado ----------
// m: {g, pen, pro, gols: [[lado, minuto, nome, ficha do jogador]]}. A ficha fica só com os artilheiros, para a foto
function resultado(T,j,m){ if (feito(j)) return false; j.g=m.g.slice(); if (m.pen) j.pen=m.pen.slice(); if (m.pro) j.pro=1; j.gols=(m.gols||[]).map(([l,t,n,,c])=>c?[l,t,n,1]:[l,t,n]);
  for (const [l,,n,f,c] of m.gols||[]){ if (c) continue; const k=l?j.a:j.h, id=k+'|'+n, z=T.art[id]=T.art[id]||{k,n,g:0}; z.g++; if (f) z.j=f; } return true; }
const artilheiros=(T,n=10)=>Object.values(T.art).sort((a,b)=>b.g-a.g||T.times[b.k].rep-T.times[a.k].rep||a.n.localeCompare(b.n)).slice(0,n);

// ---------- tabela ----------
// pontos, saldo, gols marcados, o confronto entre os empatados e, por último, o sorteio
function conta(js,l){ const s=new Map(l.map(k=>[k,{k,p:0,v:0,e:0,d:0,gp:0,gc:0}])); for (const j of js){ const a=s.get(j.h), b=s.get(j.a); if (!j.g||!a||!b) continue; const [x1,y1]=j.g; a.gp+=x1; a.gc+=y1; b.gp+=y1; b.gc+=x1; if (x1>y1){ a.v++; a.p+=3; b.d++; } else if (x1<y1){ b.v++; b.p+=3; a.d++; } else { a.e++; b.e++; a.p++; b.p++; } } return s; }
const cmp=(a,b)=>b.p-a.p||(b.gp-b.gc)-(a.gp-a.gc)||b.gp-a.gp;
function tabela(T,g){ const js=T.rod.flatMap(r=>r.js).filter(j=>j.gr===g), l=[...conta(js,T.gr[g]).values()].sort(cmp), o=[]; for (let i=0;i<l.length;){ let n=i+1; while (n<l.length&&!cmp(l[i],l[n])) n++; const e=l.slice(i,n); if (e.length>1){ const d=conta(js,e.map(z=>z.k)); e.sort((a,b)=>cmp(d.get(a.k),d.get(b.k))||T.times[a.k].z-T.times[b.k].z); } o.push(...e); i=n; } return o; }
// quantos passam de cada grupo
const passam=T=>T.tp==='grupos'?2:T.tp==='liga'?1:0;

// ---------- chave, situação e pódio ----------
// as fases do mata-mata em ordem de chave: cada jogo perto dos dois de onde saiu. A disputa do terceiro lugar fica fora
function arvore(T){ const l=T.rod.filter(r=>r.js[0].gr==null).map(r=>r.js.filter(j=>j.f!=='Disputa do 3º lugar')); if (!l.length) return []; const o=l.map(js=>({f:FASES[js.length*2],js})); for (let n=l.at(-1).length/2;n>=1;n/=2) o.push({f:FASES[n*2],js:Array(n).fill(null)}); return o; }
const terceiro=T=>T.rod.at(-1)?.js.find(j=>j.f==='Disputa do 3º lugar');
// até onde o time foi: '' enquanto está vivo
function situacao(T,k){ if (T.camp===k) return 'Campeão'; if (T.tp==='liga'){ if (T.fase!=='fim') return ''; const p=tabela(T,0).findIndex(z=>z.k===k)+1; return p===2?'Vice-campeão':`${p}º lugar`; }
  const ko=T.rod.filter(r=>r.js[0].gr==null); if (T.gr){ if (!ko.length) return ''; if (!ko[0].js.some(j=>j.h===k||j.a===k)) return 'Caiu na fase de grupos'; }
  for (const r of ko) for (const j of r.js){ if (perdeu(j)!==k) { if (venceu(j)===k&&j.f==='Disputa do 3º lugar') return '3º lugar'; continue; } if (j.f==='Final') return 'Vice-campeão'; if (j.f) return '4º lugar'; if (r.f==='Semifinal') continue; return 'Caiu '+{'Quartas de final':'nas quartas','Oitavas de final':'nas oitavas','Primeira fase':'na primeira fase'}[r.f]; } return ''; }
const vivo=(T,k)=>T.fase==='joga'&&(!situacao(T,k)||T.rod.slice(T.r).some(r=>r.js.some(j=>!feito(j)&&(j.h===k||j.a===k))));
function podio(T){ if (T.fase!=='fim') return []; if (T.tp==='liga') return tabela(T,0).slice(0,3).map(z=>z.k); const f=T.rod.at(-1).js, t=terceiro(T); return [T.camp,perdeu(f.at(-1)),...(t?[venceu(t)]:[])]; }
// a campanha de um time: os jogos na ordem, do lado dele
const campanha=(T,k)=>T.rod.flatMap(r=>r.js.filter(j=>feito(j)&&(j.h===k||j.a===k)).map(j=>{ const s=j.h===k?0:1, v=venceu(j); return {f:j.f||r.f,op:s?j.h:j.a,g:s?[j.g[1],j.g[0]]:j.g,pen:j.pen?s?[j.pen[1],j.pen[0]]:j.pen:null,v:v<0?0:v===k?1:-1}; }));

// ---------- conferir o que estava guardado ----------
function vale(T){ try{ if (!T||T.v!==1||!TAM[T.tp]?.includes(T.times.length)||!Array.isArray(T.rod)||!T.rod[T.r]||!['joga','fim'].includes(T.fase)) return false; const n=T.times.length, ok=k=>Number.isInteger(k)&&k>=0&&k<n; if (!T.times.every(t=>t&&t.r&&t.c&&typeof t.c.n==='string'&&Array.isArray(t.c.k)&&t.rep>0&&Number.isInteger(t.q)&&t.q<T.gente.length)) return false; if (T.tp!=='mata'&&!(T.gr.flat().length===n&&T.gr.flat().every(ok))) return false;
  return T.rod.every(r=>Array.isArray(r.js)&&r.js.length&&r.js.every(j=>ok(j.h)&&ok(j.a)&&j.h!==j.a&&(!j.g||j.g.length===2)))&&(T.fase!=='fim'||ok(T.camp)); }catch{ return false; } }
return {GENTE,TAM,FASES,mistura,feito,agora,letra,venceu,perdeu,chave,completa,novo,mata,nGrupos,pronta,avanca,resultado,artilheiros,tabela,passam,arvore,terceiro,situacao,vivo,podio,campanha,vale};
};
if (typeof module!=='undefined') module.exports=TORNEIO;
