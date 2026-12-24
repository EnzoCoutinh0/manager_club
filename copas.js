// Copas: calendário, sorteios, formatos e classificação de todos os torneios. O motor usa este arquivo por dentro.
'use strict';
// x dá acesso ao estado do motor: G (carreira ou torneio em andamento), D (base fixa) e algumas contas dele
const COPAS = x => {
const R=Math.random, ri=n=>Math.floor(R()*n), emb=a=>{ for (let i=a.length-1;i>0;i--){ const j=ri(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
// momento do calendário: semana e fase (0 domingo, 1 quarta)
const S=(s,f=1)=>s*2+f;
const G=()=>x.G, C=i=>x.G.C[i], pais=c=>x.pais(C(c)), conf=c=>x.D.conf[pais(c)];

// ---------- calendário ----------
const NAC=[4,8,12,18,30,39].map(s=>S(s)), LIGA8=[5,7,9,11,13,15,17,19].map(s=>S(s)), GRU6=[7,9,11,13,16,19].map(s=>S(s));
const PLAY=[S(28),S(29)], OIT=[S(31),S(32)], QUA=[S(34),S(35)], SEM=[S(37),S(38)], FIN=[S(41)];
const MUND=[[S(22,0)],[S(22)],[S(23,0)],[S(24,0)],[S(24)],[S(25)],[S(26)],[S(27,0)]];
// no meio do ano há Mundial de Clubes (2029, 2033…) ou Copa do Mundo (2030, 2034…): as ligas param da semana 22 à 27
const PAUSA=[22,27], temMundial=a=>a%4===1, temCopa=a=>a%4===2&&!x.D?.ultra, temPausa=a=>temMundial(a)||temCopa(a);
const MEIO=[10,14,20,33,36,40,42,46,1];
// em que momento do ano cai cada rodada de uma liga
function rodadasNoAno(n,W,ano){
  const dom=[]; for (let s=1;s<=W;s++) if (!temPausa(ano)||s<PAUSA[0]||s>PAUSA[1]) dom.push(S(s,0));
  if (n<=dom.length) return Array.from({length:n},(_,r)=>dom[Math.round(r*(dom.length-1)/Math.max(1,n-1))]);
  return dom.concat(MEIO.slice(0,n-dom.length).map(s=>S(s))).sort((a,b)=>a-b);
}
const DUPLO=[[[0,3],[1,2]],[[3,1],[2,0]],[[0,1],[3,2]],[[1,0],[2,3]],[[1,3],[0,2]],[[3,0],[2,1]]], SIMPLES=[[[0,1],[2,3]],[[0,2],[3,1]],[[3,0],[1,2]]];
const FASE={1:'Final',2:'Semifinal',4:'Quartas de final',8:'Oitavas de final',16:'Segunda fase',32:'Primeira fase'};
const nomeFase=n=>FASE[n]||'Fase preliminar';

// ---------- contas ----------
const ordem=(a,b)=>b.t[0]-a.t[0]||(b.t[4]-b.t[5])-(a.t[4]-a.t[5])||b.t[4]-a.t[4]||b.t[1]-a.t[1]||(b.r||0)-(a.r||0)||(a.n<b.n?-1:1);
// Copa do Mundo: até 1966 vale a média de gols, depois o saldo e, de 2026 em diante, o confronto direto. dz: quem venceu o jogo desempate
const media=t=>t[5]?t[4]/t[5]:t[4]?99:0;
function ordenar(E,l){ if (!E.cr) return l.sort(ordem); const dz=z=>E.dz?.[z.c]||0, md=E.cr==='media'; l.sort((a,b)=>b.t[0]-a.t[0]||dz(b)-dz(a)||(md?media(b.t)-media(a.t)||b.t[4]-a.t[4]:0)||ordem(a,b)); if (E.cr!=='direto'||!E.fx) return l;
  for (let i=0;i<l.length;){ let j=i+1; while (j<l.length&&l[j].t[0]===l[i].t[0]) j++; if (j-i>1&&l[i].t[0]){ const q=l.slice(i,j), S=new Map(q.map(z=>[z.c,[0,0,0,0,0,0]])); let k=0; E.fx.forEach((f,r)=>f.forEach(([h,a],n)=>{ const x=E.rg[r]?.[n]; if (!x||!S.has(h)||!S.has(a)) return; k++; for (const [c,p,s] of [[h,x[0],x[1]],[a,x[1],x[0]]]){ const t=S.get(c); t[0]+=p>s?3:p===s?1:0; t[4]+=p; t[5]+=s; } })); if (k===q.length*(q.length-1)/2){ q.sort((a,b)=>{ const x=S.get(a.c),y=S.get(b.c); return y[0]-x[0]||y[4]-y[5]-x[4]+x[5]||y[4]-x[4]||ordem(a,b); }); q.forEach((z,n)=>l[i+n]=z); } } i=j; } return l; }
const tabela=(E,g=0)=>ordenar(E,E.gr[g].map(c=>({c,t:E.gt[c],n:C(c).n,r:C(c).rep})));
const venceu=j=>(j[2]>j[3]||(j[2]===j[3]&&j[4]>j[5]))?j[0]:j[1];
const forte=(a,b)=>C(b).rep-C(a).rep;
const atual=k=>k.et[k.e];
const pronta=E=>!!E&&(E.t==='g'?!!E.fx:!!E.js);
const vivos=k=>{ const E=k.et[k.e-1]; return E?(E.v||[]).concat(E.by||[]):k.q||[]; };
// quem ainda pode jogar esta copa
function dentro(k,c){ if (k.camp!=null) return k.camp===c; const E=atual(k); if (!pronta(E)) return vivos(k).includes(c)||(E?.fixos||[]).includes(c); return E.t==='g'?!!E.gt[c]:E.js.some(j=>j[0]===c||j[1]===c)||(E.by||[]).includes(c)||k.et.slice(k.e+1).some(e=>e.fixos?.includes(c)); }
const tem=(k,c)=>k.et.some(E=>E.gt?.[c]||E.js?.some(j=>j[0]===c||j[1]===c)||E.by?.includes(c)||E.fixos?.includes(c))||!!k.q?.includes(c);

// ---------- sorteios ----------
const repetidos=(l,f)=>{ const q={}; let n=0; for (const c of l){ const k=f(c); if (k==null) continue; n+=q[k]||0; q[k]=(q[k]||0)+1; } return n; };
// grupos por potes de força, evitando clubes do mesmo país
function porPotes(q,ng,chave=pais){ const s=q.slice().sort(forte); let m=null,mv=1e9; for (let t=0;t<300&&mv>0;t++){ const gr=Array.from({length:ng},()=>[]); for (let p=0;p<s.length;p+=ng) emb(s.slice(p,p+ng)).forEach((c,i)=>gr[i].push(c)); const v=gr.reduce((a,g)=>a+repetidos(g,chave),0); if (v<mv){ mv=v; m=gr; } } return m; }
// fase de liga: cada um pega adversários de todos os potes, metade em casa e metade fora
function faseLiga(q,n){
  const N=q.length, s=q.slice().sort(forte), tam=Math.ceil(N/4), casas=[...Array(N).keys()]; let m=null,mv=1e9;
  const somas=Array.from({length:n},(_,r)=>r); // somas de restos diferentes: rodada r junta i com j quando i+j = s (mod N)
  for (let t=0;t<260&&mv>0;t++){
    const pos=Array(N).fill(undefined); for (let p=0;p<4;p++) emb(s.slice(p*tam,(p+1)*tam)).forEach((c,i)=>pos[(i*4+p)%N]===undefined?pos[(i*4+p)%N]=c:pos[pos.indexOf(undefined)]=c);
    const de=ri(N), ss=somas.map(r=>(de+r+(r>=4?4*(1+ri(3)):0))%N); if (new Set(ss).size<n) continue;
    const rod=ss.map(z=>{ const v=new Set(), l=[]; for (const i of casas){ if (v.has(i)) continue; let j=((z-i)%N+N)%N; if (j===i) j=(i+N/2)%N; v.add(i); v.add(j); l.push([pos[i],pos[j]]); } return l; });
    const jogou=new Set(); let ruim=0; for (const l of rod) for (const [a,b] of l){ const k=Math.min(a,b)+'-'+Math.max(a,b); if (jogou.has(k)) ruim+=50; jogou.add(k); if (pais(a)===pais(b)) ruim++; }
    if (ruim<mv){ mv=ruim; m=rod; }
  }
  mandos(m,q); return emb(m);
}
// decide quem é mandante andando em circuitos pelos confrontos: cada um fica com metade dos jogos em casa
function mandos(rod,q){ const l=rod.flat(), viz=new Map(q.map(c=>[c,[]])), uso=new Set(); l.forEach((j,i)=>{ viz.get(j[0]).push(i); viz.get(j[1]).push(i); }); for (const c of q) for (let a=c;;){ const i=viz.get(a).find(i=>!uso.has(i)); if (i==null) break; uso.add(i); const j=l[i], b=j[0]===a?j[1]:j[0]; j[0]=a; j[1]=b; a=b; } }
const tabelaZero=q=>Object.fromEntries(q.map(c=>[c,[0,0,0,0,0,0]]));
function abrirGrupos(E,gr){ E.gr=gr; E.gt=tabelaZero(gr.flat()); E.rg=[]; }
// chave de mata-mata: em ida e volta, quem tem a melhor campanha decide em casa
const par=(k,a,b)=>{ const s=k.sd, m=s?(s[a]??99)<(s[b]??99):forte(a,b)<0; return m?[b,a]:[a,b]; };
function campanha(k,E){ const l=E.gr.flatMap((_,g)=>tabela(E,g).map((z,p)=>({...z,p}))); l.sort((a,b)=>E.gr.length>1?a.p-b.p||ordem(a,b):ordem(a,b)); k.sd={}; l.forEach((z,i)=>k.sd[z.c]=i); return l; }
const semRepetir=(k,a,b,evita)=>{ let m=null,mv=1e9; for (let t=0;t<200&&mv>0;t++){ const z=emb(b.slice()), v=z.reduce((s,c,i)=>s+evita(a[i],c),0); if (v<mv){ mv=v; m=z; } } return a.map((c,i)=>par(k,c,m[i])); };
const grupoDe=(E,c)=>E.gr.findIndex(g=>g.includes(c));

// ---------- como cada fase é montada ----------
// Cada função recebe a copa e a fase e devolve falso quando ainda falta alguém.
const MONTA={
  // copa nacional: os mais fortes pegam os mais fracos, sorteio novo a cada fase
  sorteio(k,E){ const v=vivos(k).slice().sort(forte), n=v.length; let p=1; while (p<n) p*=2; const by=p-n; E.by=v.slice(0,by); const r=v.slice(by), h=r.length/2, a=emb(r.slice(0,h)), b=emb(r.slice(h)); E.js=a.map((c,i)=>[b[i],c]); },
  // vencedores vizinhos se enfrentam
  chave(k,E){ const v=vivos(k); E.js=[]; for (let i=0;i<v.length;i+=2) E.js.push(par(k,v[i],v[i+1])); },
  // lista pronta de confrontos
  fixos(k,E){ E.js=E.fixos.reduce((l,c,i)=>(i%2?l[l.length-1].push(c):l.push([c]),l),[]); },
  livre(k,E){ const v=semVizinho(vivos(k)); E.js=[]; for (let i=0;i<v.length;i+=2) E.js.push(par(k,v[i],v[i+1])); },
  // grupos de quatro, com quem já estava garantido e quem veio da fase anterior
  potes(k,E){ const q=(E.fixos||[]).concat(vivos(k)), extra=E.de?(x.G.cups.find(z=>z.id===E.de.id)?.et[E.de.e]?.perd):[]; if (!extra) return false; const l=q.concat(extra); abrirGrupos(E,porPotes(l,l.length/4,E.cf?conf:pais)); const M=E.ss.length===6?DUPLO:SIMPLES; E.fx=M.map(r=>E.gr.flatMap(g=>r.map(([a,b])=>[g[a],g[b]]))); },
  liga(k,E){ const q=E.fixos?E.fixos.concat(vivos(k)):k.q; if (E.reg){ const gs=E.reg; abrirGrupos(E,gs); const fs=gs.map(g=>faseLiga(g,E.ss.length)); E.fx=E.ss.map((_,r)=>fs.flatMap(f=>f[r])); } else { abrirGrupos(E,[q]); E.fx=faseLiga(q,E.ss.length); } },
  // Liga dos Campeões: 9º a 24º jogam os playoffs e os oito primeiros esperam nas oitavas
  playoffs(k,E){ const l=campanha(k,k.et[k.e-1]).map(z=>z.c), n=l.length>=24?24:Math.floor(l.length/8)*8; E.js=[]; for (let i=0;i<8;i++) if (8+i<n-1-i) E.js.push([l[n-1-i],l[8+i]]); },
  oitavasLiga(k,E){ const l=Object.keys(k.sd).map(Number).sort((a,b)=>k.sd[a]-k.sd[b]), v=k.et[k.e-1].v, o=[0,7,4,3,2,5,6,1]; E.js=o.map(i=>[v[7-i],l[i]]); },
  // os dois primeiros de cada grupo: campeões de grupo contra vices, sem repetir grupo
  gruposSorteio(k,E){ const A=k.et[k.e-1]; campanha(k,A); const t=A.gr.map((_,g)=>tabela(A,g).map(z=>z.c)); E.js=semRepetir(k,emb(t.map(z=>z[0])),t.map(z=>z[1]),(a,b)=>grupoDe(A,a)===grupoDe(A,b)?1:0); },
  // Sul-Americana: vices de grupo contra os terceiros da Libertadores; depois entram os campeões de grupo
  repescagem(k,E){ const L=x.G.cups.find(z=>z.id===E.de.id)?.et[E.de.e], A=k.et[k.e-1]; if (!L||!L.rg||L.rg.length<L.ss.length||L.rg.some(r=>!r)) return false; campanha(k,A); const vi=A.gr.map((_,g)=>tabela(A,g)[1].c), te=L.gr.map((_,g)=>tabela(L,g)[2].c); te.forEach((c,i)=>k.sd[c]=50+i); E.js=semRepetir(k,vi,te,(a,b)=>pais(a)===pais(b)?1:0); },
  comCampeoes(k,E){ const A=k.et[k.e-2], ca=emb(A.gr.map((_,g)=>tabela(A,g)[0].c)); E.js=semRepetir(k,ca,vivos(k),()=>0); },
  // chave fixa a partir dos grupos: 1A x 2B e assim por diante; terceiros entram onde o grupo permite
  cruzados(k,E){ const A=k.et[k.e-1]; campanha(k,A); const t=A.gr.map((_,g)=>tabela(A,g)), L='ABCDEFGHIJKL'; let te=null; if (E.ter){ const m=t.map((z,g)=>({...z[2],g})).sort(ordem).slice(0,E.ter.n); te=casar(E.mapa.flat().filter(y=>y[0]==='3').map(y=>y.slice(1)),m); }
    let it=0; E.js=E.mapa.map(z=>z.map(y=>y[0]==='3'?te[it++]:t[L.indexOf(y[1])][+y[0]-1].c)); if (E.ss.length>1) E.js=E.js.map(([a,b])=>par(k,a,b)); },
  // os dezesseis primeiros da fase de liga: o 1º contra o 16º, o 2º contra o 15º…
  dezesseis(k,E){ const l=campanha(k,k.et[k.e-1]).map(z=>z.c); E.js=[0,7,4,3,2,5,6,1].map(i=>[l[15-i],l[i]]); },
  // regiões: o 1º de cada tabela contra o 8º, o 2º contra o 7º…
  regioes(k,E){ const A=k.et[k.e-1]; campanha(k,A); E.js=A.gr.flatMap((_,g)=>{ const t=tabela(A,g).map(z=>z.c); return [0,3,2,1].map(i=>[t[7-i],t[i]]); }); },
  // segunda fase em grupos, como nas Copas de 1950, 1974, 1978 e 1982
  grupos2(k,E){ const A=k.et[k.e-1], t=A.gr.map((_,g)=>tabela(A,g).map(z=>z.c)), L='ABCDEFGHIJKL'; const gr=E.mapa.map(g=>g.map(y=>t[L.indexOf(y[1])][+y[0]-1])); abrirGrupos(E,gr); E.fx=roda(gr,E.ss.length,E.ordem); },
  // final e disputa de terceiro lugar: vencedores e perdedores das semifinais, ou 1º e 2º dos dois últimos grupos
  finais(k,E){ const A=k.et[k.e-1]; if (A.t==='g'){ const t=A.gr.map((_,g)=>tabela(A,g).map(z=>z.c)); E.js=[[t[0][0],t[1][0]],[t[0][1],t[1][1]]]; } else E.js=[A.v.slice(),A.perd.slice()]; if (E.so) E.js.length=1; },
  // Intercontinental: campeões de cada continente
  inter(k,E){ const c=E.ids.map(ids=>campeao(ids)); if (c.some(z=>z==null)) return false; const v=E.so?vivos(k).concat(c):c; E.js=[]; for (let i=0;i<v.length;i+=2) E.js.push([v[i],v[i+1]]); }
};
// rodízio dentro de cada grupo, para grupos de 3 ou 4
function roda(gr,n,ord){ const f=[]; for (let r=0;r<n;r++) f.push(gr.flatMap(g=>(ord?.[r]||(g.length===3?[[[0,1]],[[1,2]],[[2,0]]]:SIMPLES)[r]||[]).map(([a,b])=>[g[a],g[b]]))); return f; }
function semVizinho(v){ let m=null,mv=1e9; for (let t=0;t<120&&mv>0;t++){ const z=emb(v.slice()); let n=0; for (let i=0;i<z.length;i+=2) if (pais(z[i])===pais(z[i+1])) n++; if (n<mv){ mv=n; m=z; } } return m; }
// encaixa os melhores terceiros nas vagas que aceitam o grupo de cada um
function casar(vagas,m){ const L='ABCDEFGHIJKL', o=Array(vagas.length).fill(null), uso=new Set(); const vai=i=>{ if (i===vagas.length) return true; for (const z of m){ if (uso.has(z.c)||!vagas[i].includes(L[z.g])) continue; uso.add(z.c); o[i]=z.c; if (vai(i+1)) return true; uso.delete(z.c); o[i]=null; } return false; }; if (!vai(0)){ const s=m.filter(z=>!uso.has(z.c)); vagas.forEach((_,i)=>{ if (o[i]==null) o[i]=s.shift().c; }); } return o; }
// campeão de um torneio desta temporada (ou, se ele não existe no ano, o último que se conhece)
function campeao(ids){ for (const id of [].concat(ids)){ const k=x.G.cups.find(z=>z.id===id); if (k) return k.camp??null; } for (const id of [].concat(ids)){ const h=x.G.gal?.[id]; if (h?.length) return h[h.length-1][1]; } return null; }

// ---------- andamento ----------
function montar(k){ const E=atual(k); if (!E||pronta(E)) return true; return MONTA[E.m](k,E)!==false; }
const pendentes=()=>{ for (const k of x.G.cups) if (k.camp==null) montar(k); };
// jogos da copa neste momento, ou null
function jogos(k,s){ if (k.camp!=null) return null; const E=atual(k); if (!E) return null; const r=E.ss.indexOf(s); if (r<0||!pronta(E)) return null;
  if (E.t==='g') return {fase:(E.liga?'Fase de liga':E.f||'Fase de grupos')+', rodada '+(r+1),r,js:E.fx[r],neutro:E.neu||0};
  const iv=E.ss.length>1, volta=iv&&r===1; return {fase:E.f+(iv?volta?', volta':', ida':''),m:1,r,volta,pro:E.pro&&(!iv||volta)?1:0,mata:iv&&!volta?0:1,neutro:E.neu||0,js:volta?E.js.map(j=>[j[1],j[0]]):E.js.map(j=>[j[0],j[1]]),ag:volta?E.js.map(j=>[j[3],j[2]]):null}; }
function gravar(k,inf,i,r){ const E=atual(k), [h,a]=inf.js[i];
  if (inf.m){ const j=E.js[i]; if (inf.volta){ j[2]+=r.a; j[3]+=r.h; if (r.ph!=null){ j[4]=r.pa; j[5]=r.ph; } } else { j[2]=r.h; j[3]=r.a; if (E.ss.length>1){ j[4]=null; j[5]=null; j[6]=r.h; j[7]=r.a; } else if (r.ph!=null){ j[4]=r.ph; j[5]=r.pa; } } }
  else { const pv=E.pv||3; for (const [c,p,q] of [[h,r.h,r.a],[a,r.a,r.h]]){ const t=E.gt[c]; t[0]+=p>q?pv:p===q?1:0; t[p>q?1:p===q?2:3]++; t[4]+=p; t[5]+=q; } (E.rg[inf.r]=E.rg[inf.r]||[])[i]=[r.h,r.a]; }
  if (k.ar) for (const g of r.gols||[]) if (g[2]>=0) k.ar[g[2]]=(k.ar[g[2]]||0)+1; }
// fecha a rodada; no fim da fase, monta a seguinte. Devolve verdadeiro quando a copa acabou
function fechar(k,inf){ const E=atual(k); if (inf.r<E.ss.length-1) return false;
  const fim=k.e===k.et.length-1;
  if (inf.m){ E.v=E.js.map(venceu); E.perd=E.js.map((j,i)=>j[0]===E.v[i]?j[1]:j[0]); if (fim) [k.camp,k.vice,k.ter,k.qua]=[E.v[0],E.perd[0],E.v[1],E.perd[1]]; }
  else if (fim) [k.camp,k.vice,k.ter,k.qua]=tabela(E).map(z=>z.c);
  if (!fim){ k.e++; montar(k); } return fim; }

// ---------- temporada ----------
const mata=(f,ss,m='chave',o={})=>({f,t:'m',ss,m,...o});
const doGrupo=(ini)=>[mata('Oitavas de final',OIT,ini),mata('Quartas de final',QUA),mata('Semifinal',SEM),mata('Final',FIN,'chave',{neu:1})];
const nova=(id,t,n,im,et,o={})=>{ const k={id,t,n,im,et,e:0,ar:t==='n'?undefined:{},...o}; return k; };
const NOMES={ucl:'Liga dos Campeões',uel:'Liga Europa',uecl:'Liga Conferência',lib:'Copa Libertadores',sul:'Copa Sul-Americana',ccc:'Copa dos Campeões da Concacaf',caf:'Liga dos Campeões da África',cafc:'Copa das Confederações da África',acl:'Liga dos Campeões da Ásia Elite',acl2:'Liga dos Campeões da Ásia 2',acl3:'Liga Desafio da Ásia',ocl:'Liga dos Campeões da Oceania',camer:'Copa Centro-Americana',carib:'Copa do Caribe',inter:'Copa Intercontinental',mundial:'Mundial de Clubes',recopa:'Recopa Sul-Americana',sue:'Supercopa da UEFA'};
const topo=p=>x.G.L.find(l=>l.p===p&&l.d===1);
// ordem dos clubes de cada país para as vagas: o campeão nacional, o campeão da copa e o resto da tabela
// a força de cada país, medida quando a temporada começa: é ela que diz quantas vagas ele terá nas copas do ano seguinte
function coefs(){ const o={}; for (const cf of ['E','S','N','A','I','O']) for (const t of filas(cf)) o[t.p]=+t.k.toFixed(2); return o; }
function filas(cf,classif){ const ps=[...new Set(x.G.L.map(l=>l.p))].filter(p=>x.D.conf[p]===cf), o=[]; for (const p of ps){ const l=topo(p); if (!l) continue; const cs=(classif?classif[l.i]||l.c:l.c.map(C).sort((a,b)=>b.rep-a.rep).map(c=>c.i)).slice(), cc=classif?.['N'+p]; if (cc!=null){ const i=cs.indexOf(cc); if (i>1||i<0){ if (i>0) cs.splice(i,1); cs.splice(1,0,cc); } } const k=l.c.map(i=>C(i).rep).sort((a,b)=>b-a).slice(0,5).reduce((a,b,_,z)=>a+b/z.length,0); o.push({p,l,cs,k:(classif&&x.G.coef?.[p])??k,u:0,lim:Math.min(cs.length,Math.ceil(l.c.length*.62))}); } return o; }
// distribui N vagas: quanto mais forte o país, mais vagas ele leva
function vagas(fs,N,ja,passo=3,max=6){ const q=[]; fs.forEach(t=>t.m=0); while (q.length<N){ let b=null,bv=-1e9; for (const t of fs){ while (t.u<t.lim&&ja.has(t.cs[t.u])) t.u++; if (t.u>=t.lim||t.m>=max) continue; const v=t.k-t.m*passo; if (v>bv){ bv=v; b=t; } } if (!b) break; const c=b.cs[b.u++]; ja.add(c); q.push(c); b.m++; } return q; }
// como o vagas, mas começa com poucas por país, para que os campeões dos países menores também entrem
const pega=(fs,N,ja,passo,max)=>{ let q=[]; for (let m=max;m<=6&&q.length<N;m++) q=q.concat(vagas(fs,N-q.length,ja,passo,m===max?max:1)); return q; };
// grupos de quatro com 16 clubes: os oito mais fortes esperam nos grupos, e o resto disputa as outras oito vagas em uma ou duas fases de ida e volta
function comPrevia(id,cf,d,im,q,val=c=>C(c).rep){ const l=q.slice().sort((a,b)=>val(b)-val(a)), dir=q.length===16?l:l.slice(0,8), pre=l.slice(dir.length), et=[]; if (pre.length===32) et.push(mata('Fase preliminar',[S(1),S(3)],'livre'),mata('Primeira fase',[S(5),S(6)],'livre')); else if (pre.length) et.push(mata('Fase preliminar',[S(1),S(3)],'livre'));
  et.push({f:'Fase de grupos',t:'g',ss:GRU6,m:'potes',...(pre.length?{fixos:dir}:{})},mata('Quartas de final',QUA,'gruposSorteio'),mata('Semifinal',SEM),mata('Final',FIN,'chave',{neu:1})); return nova(id,'c',NOMES[id],im,et,{cf,d,q:pre.length?pre:l}); }
const CENTRO=['GT','HN','SV','CR','NI','PA','BZ'], NORTE=['US','MX','CA'];
const nomeCopa=p=>({BR:'Copa do Brasil','GB-ENG':'Copa da Inglaterra',ES:'Copa do Rei',IT:'Copa da Itália',DE:'Copa da Alemanha',FR:'Copa da França',PT:'Taça de Portugal',AR:'Copa Argentina',NL:'Copa da Holanda','GB-SCT':'Copa da Escócia',US:'US Open Cup',ZZ:'Copa da África'})[x.D.paises[p]]||'Copa Nacional · '+x.D.nomePais(p);
const nomeSuper=p=>({BR:'Supercopa do Brasil','GB-ENG':'Supercopa da Inglaterra',ES:'Supercopa da Espanha',IT:'Supercopa da Itália',DE:'Supercopa da Alemanha',FR:'Supercopa da França',PT:'Supertaça de Portugal',NL:'Supercopa da Holanda',AR:'Supercopa Argentina',MX:'Supercopa do México',TR:'Supercopa da Turquia'})[x.D.paises[p]]||'Supercopa · '+x.D.nomePais(p);
// monta todas as copas da temporada. classif traz as tabelas do ano anterior; sem ela, vale a base real de 2027
// com cf, monta só as copas daquele continente, sem começar nenhuma: serve para a previsão
function temporada(classif,cf){
  if (x.D.ultra) return ultraliga(classif);
  const g=x.G, o=g.cups=[], real=!classif&&x.D.reais?.ano===g.ano?x.D.reais:null; g.gal=g.gal||{};
  if (real) for (const id in real.camp) g.gal[id]=[[g.ano-1,real.camp[id]]];
  const ult=id=>{ const h=g.gal[id]; return h?.length?h[h.length-1][1]:null; };
  const paises=[...new Set(g.L.map(l=>l.p))];
  if (!cf) for (const p of paises){ const cs=g.L.filter(l=>l.p===p).sort((a,b)=>a.d-b.d).flatMap(l=>l.c.map(C).sort((a,b)=>b.rep-a.rep)); const nc=Math.min(64,cs.length), k=Math.ceil(Math.log2(nc)); if (nc<4) continue;
    o.push(nova('N'+p,'n',nomeCopa(p),.012,NAC.slice(6-k).map((s,i)=>mata(nomeFase(1<<(k-1-i)),[s],'sorteio',i===k-1?{neu:1}:{})),{p,q:cs.slice(0,nc).map(c=>c.i)}));
    const sp=real?.sup[x.D.paises[p]]||(classif&&classif[topo(p)?.i]?(()=>{ const a=classif[topo(p).i], b=classif['N'+p]; return [a[0],b!=null&&b!==a[0]?b:a[1]]; })():null);
    if (sp&&x.D.paises[p]!=='ZZ'&&(real||C(sp[0]).rep>=66)) o.push(nova('R'+p,'s',nomeSuper(p),.015,[mata('Final',[S(2)],'fixos',{neu:1,fixos:sp})],{p})); }
  const fila={}, F=cf=>fila[cf]=fila[cf]||filas(cf,classif), bons=(l,n)=>l.filter(c=>c!=null&&C(c)).slice(0,n);
  // completa uma lista real que veio menor que a vaga
  const enche=(l,n,cf,ja,passo)=>{ const q=bons(l,n); q.forEach(c=>ja.add(c)); return q.concat(vagas(F(cf),n-q.length,ja,passo)); };
  const dono=new Set(), titular=(q,c,ja)=>{ if (c==null) return q; dono.add(c); if (q.includes(c)||ja.has(c)) return q; let i=q.length-1; while (i>0&&dono.has(q[i])) i--;
    // quem perde a vaga para o campeão volta para a fila do país dele e entra na copa seguinte
    const fora=q[i]; q[i]=c; ja.add(c); ja.delete(fora); for (const t of Object.values(fila).flat()){ const u=t.cs.indexOf(fora); if (u>=0&&u<t.u) t.u=u; } return q; };
  // ordem de entrada: a força do país e a posição na liga, com os campeões continentais na frente
  const peso=cf=>{ const m=new Map(); F(cf).forEach(t=>t.cs.forEach((c,i)=>m.set(c,t.k-2.4*i))); return c=>dono.has(c)?999:m.get(c)??-1; }, porPeso=cf=>{ const v=peso(cf); return (a,b)=>v(b)-v(a); };
  if (!cf||cf==='E'){ // Europa: três torneios com fase de liga de 36 clubes
    const ja=new Set(), pre=real?[real.ucl,real.uel,real.uecl]:[[],[],[]]; pre.flat().forEach(c=>ja.add(c));
    ['ucl','uel','uecl'].forEach((id,d)=>{ let q=d===1&&!real?pega(F('E'),36,ja,2.4,2):enche(pre[d],36,'E',ja,[3,2.4,2][d]); if (q.length<36) return; if (!real&&d<2) q=titular(q,ult(d?'uecl':'ucl'),ja); if (!real&&!d) q=titular(q,ult('uel'),ja);
      // Liga Conferência: os campeões dos países menores decidem doze vagas em uma fase preliminar
      let fp=null; if (d===2&&!real){ q.forEach(c=>ja.delete(c)); const ca=F('E').map(t=>t.cs[0]).filter(c=>!ja.has(c)).sort(porPeso('E')), so=ca.splice(0,Math.max(0,ca.length-24)); [...so,...ca].forEach(c=>ja.add(c)); F('E').forEach(t=>t.u=0); q=so.concat(vagas(F('E'),24-so.length,ja,2)); fp=ca.concat(vagas(F('E'),24-ca.length,ja,2)); if (q.length<24||fp.length<24) return; }
      o.push(nova(id,'c',NOMES[id],[.055,.03,.02][d],[...(fp?[mata('Fase preliminar',[S(1),S(3)],'livre')]:[]),{f:'Fase de liga',t:'g',liga:1,ss:LIGA8,m:'liga',...(fp?{fixos:q}:{})},mata('Playoffs',PLAY,'playoffs'),mata('Oitavas de final',OIT,'oitavasLiga'),mata('Quartas de final',QUA),mata('Semifinal',SEM),mata('Final',FIN,'chave',{neu:1})],{cf:'E',d,q:fp||q})); }); }
  if (!cf||cf==='S'){ // América do Sul: pré-Libertadores, grupos e mata-mata em ida e volta
    const ja=new Set(); let dir,pre,sd,sp; if (real){ dir=real.lib.slice(); pre=real.libp.slice(); sd=real.sul.slice(); sp=real.sulp.slice(); [dir,pre,sd,sp].flat().forEach(c=>ja.add(c)); } else { dir=[]; pre=[]; sd=[]; sp=[]; for (const c of [ult('lib'),ult('sul')]) if (c!=null&&!ja.has(c)){ dir.push(c); ja.add(c); } }
    const fs=F('S'), tira=(t,n,l)=>{ for (let i=0;i<n&&l.length<99;){ while (t.u<t.lim&&ja.has(t.cs[t.u])) t.u++; if (t.u>=t.lim) return; const c=t.cs[t.u++]; ja.add(c); l.push(c); i++; } }, gr=t=>['BR','AR'].includes(x.D.paises[t.p]);
    if (!real){ fs.forEach(t=>tira(t,gr(t)?5:2,dir)); const men=fs.filter(t=>!gr(t)).sort((a,b)=>b.k-a.k); fs.forEach(t=>tira(t,x.D.paises[t.p]==='AR'||men.indexOf(t)>4?1:2,pre)); fs.forEach(t=>gr(t)&&tira(t,6,sd)); fs.forEach(t=>gr(t)||tira(t,4,sp)); }
    const mais=(l,n)=>{ if (l.length<n&&(!cf||ult('lib')!=null&&ult('sul')!=null)) l.push(...vagas(fs,n-l.length,ja,1.2,9)); return l.sort(forte).splice(n), l; };
    dir=mais(dir,28); pre=mais(pre,16); sd=mais(sd,12); sp=mais(sp,32);
    if (cf||dir.length===28&&pre.length===16&&sd.length===12&&sp.length===32){
      o.push(nova('lib','c',NOMES.lib,.055,[mata('Segunda fase prévia',[S(1),S(3)],'livre'),mata('Terceira fase prévia',[S(5),S(6)],'livre'),{f:'Fase de grupos',t:'g',ss:GRU6,m:'potes',fixos:dir},...doGrupo('gruposSorteio')],{cf:'S',d:0,q:pre}));
      o.push(nova('sul','c',NOMES.sul,.03,[mata('Primeira fase',[S(5)],'livre'),{f:'Fase de grupos',t:'g',ss:GRU6,m:'potes',fixos:sd,de:{id:'lib',e:1}},mata('Repescagem',PLAY,'repescagem',{de:{id:'lib',e:2}}),mata('Oitavas de final',OIT,'comCampeoes'),mata('Quartas de final',QUA),mata('Semifinal',SEM),mata('Final',FIN,'chave',{neu:1})],{cf:'S',d:1,q:sp}));
    } }
  if (!cf||cf==='N'){ // Concacaf: mata-mata do começo ao fim
    const ja=new Set(), q=enche(real?.ccc||[],27,'N',ja,2.2); if (q.length>=16){ if (!real) ['carib','camer','ccc'].forEach(id=>titular(q,ult(id),ja)); o.push(nova('ccc','c',NOMES.ccc,.03,[mata('Primeira fase',[S(5),S(6)],'sorteio'),mata('Oitavas de final',[S(9),S(10)],'sorteio'),mata('Quartas de final',[S(14),S(15)]),mata('Semifinal',[S(19),S(20)]),mata('Final',[S(33)],'chave',{neu:1})],{cf:'N',d:0,q})); }
    // Caribe e América Central têm copas próprias, e o campeão de cada uma vai à Copa dos Campeões do ano seguinte
    const ps=F('N').filter(t=>!NORTE.includes(x.D.paises[t.p])), ce=ps.filter(t=>CENTRO.includes(x.D.paises[t.p])), ca=ps.filter(t=>!ce.includes(t)); ps.forEach(t=>t.u=0);
    if (ca.length>9){ const a=pega(ce,16,ja,2.4,3), b=pega(ca,40,ja,2.4,2); if (a.length===16) o.push(comPrevia('camer','N',2,.014,a,peso('N'))); if (b.length===40) o.push(comPrevia('carib','N',2,.012,b,peso('N'))); } }
  if (!cf||cf==='A'){ // África: dois torneios com 16 clubes nos grupos e, antes deles, duas fases com campeões do continente inteiro
    const ja=new Set(real?.caf||[]), todos=F('A').length>30; ['caf','cafc'].forEach((id,d)=>{ if (todos&&(d||!real)){ const q=pega(F('A'),40,ja,2.6,2); if (q.length===40){ if (!d) titular(q,ult('caf'),ja); return void o.push(comPrevia(id,'A',d,[.03,.018][d],q,peso('A'))); } }
      const q=enche(!d&&real?.caf||[],16,'A',ja,2.6); if (q.length<16) return; if (!real&&!d) titular(q,ult('caf'),ja); o.push(nova(id,'c',NOMES[id],[.03,.018][d],[{f:'Fase de grupos',t:'g',ss:GRU6,m:'potes'},mata('Quartas de final',QUA,'gruposSorteio'),mata('Semifinal',SEM),mata('Final',FIN,'chave',{neu:1})],{cf:'A',d,q})); }); }
  if (!cf||cf==='I'){ // Ásia: leste e oeste jogam ligas separadas e se cruzam a partir das quartas
    const ja=new Set((real?.acl||[]).flat()), q=enche((real?.acl||[]).flat(),24,'I',ja,2.4); if (q.length===24){ if (!real) titular(q,ult('acl'),ja); const O=new Set(['SA','AE','QA','IR','UZ','IQ','JO','KW','BH','OM','LB','SY','TJ','TM','KG','PS','YE','IN','AF','BD','NP','PK','LK','MV','BT']), w=q.filter(c=>O.has(x.D.paises[pais(c)])), l=q.filter(c=>!w.includes(c)); while (w.length>12) l.push(w.sort(forte).pop()); while (l.length>12) w.push(l.sort(forte).pop());
      o.push(nova('acl','c',NOMES.acl,.03,[{f:'Fase de liga',t:'g',liga:1,ss:LIGA8,m:'liga',reg:[w,l],rn:['Oeste','Leste']},mata('Oitavas de final',OIT,'regioes'),mata('Quartas de final',[S(34)],'livre',{neu:1}),mata('Semifinal',[S(37)],'livre',{neu:1}),mata('Final',FIN,'chave',{neu:1})],{cf:'I',d:0,q})); }
    const q2=pega(F('I'),32,ja,2,2); if (q2.length===32) o.push(nova('acl2','c',NOMES.acl2,.018,[{f:'Fase de grupos',t:'g',ss:GRU6,m:'potes'},...doGrupo('gruposSorteio')],{cf:'I',d:1,q:q2}));
    // a Liga Desafio é dos países que ficaram fora das outras duas
    const ja2=new Set([...ja].map(pais)), q3=pega(F('I').filter(t=>!ja2.has(t.p)),24,ja,2,1); if (F('I').length>30&&q3.length===24) o.push(comPrevia('acl3','I',2,.012,q3,peso('I'))); }
  if (!cf||cf==='O'){ // Oceania
    const ja=new Set(), q=pega(F('O'),24,ja,2.4,2); if (q.length===24){ titular(q,ult('ocl'),ja); o.push(comPrevia('ocl','O',0,.02,q,peso('O'))); } }
  if (cf) return; g.coef=coefs();
  const sup=(id,a,b,ss,o2)=>{ const p=ult(a); let q=ult(b); if (p==null||q==null) return; if (p===q) q=g.gal[a+'v']?.slice(-1)[0]?.[1]; if (q==null||q===p) return; o.push(nova(id,'s',NOMES[id],.022,[mata('Final',ss,'fixos',{fixos:[q,p],...o2})],{cf:o2.cf})); };
  sup('recopa','lib','sul',[S(5),S(6)],{cf:'S'}); sup('sue','ucl','uel',[S(3)],{cf:'E',neu:1});
  // Intercontinental, todo fim de ano
  if (o.some(k=>k.id==='lib')&&o.some(k=>k.id==='ucl')) { const oc=o.some(k=>k.id==='ocl'); o.push(nova('inter','i',NOMES.inter,.05,[...(oc?[mata('Fase preliminar',[S(42)],'inter',{neu:1,ids:[['caf'],['ocl']]}),mata('Primeira fase',[S(43)],'inter',{neu:1,so:1,ids:[['acl'],['lib'],['ccc']]})]:[mata('Primeira fase',[S(43)],'inter',{neu:1,ids:['lib','ccc','caf','acl'].map(z=>[z])})]),mata('Copa Challenger',[S(44)],'chave',{neu:1}),mata('Final',[S(45)],'inter',{neu:1,so:1,ids:[['ucl']]})])); }
  if (temMundial(g.ano)){ const q=quem32(ult,F); if (q.length===32) o.push(mundialDe(NOMES.mundial,q)); }
  pendentes();
}
// se a temporada acabasse hoje, a que copa vai cada clube do continente cf: {clube:[id da copa, 1 se começa na fase prévia]}. ordem(l) dá a
// classificação da liga. Vale o campeão das copas nacionais e continentais que já terminaram neste ano
let PV={}; function previsao(cf,ordem){ const g=x.G, q=[g.ano,g.sem,g.dia,g.fase].join(), v=PV[cf]; if (!cf||x.D.ultra) return {}; if (v&&v.q===q&&v.g===g) return v.o; g.coef=g.coef||coefs(); const o={}, cl={}, cups=g.cups, gal=g.gal; for (const l of g.L) if (l.d===1&&x.D.conf[l.p]===cf) cl[l.i]=ordem(l); g.gal={}; for (const k of cups) if (k.camp!=null){ if (k.t==='n') cl[k.id]=k.camp; else if (k.t==='c') g.gal[k.id]=[[g.ano,k.camp]]; }
  try { temporada(cl,cf); for (const k of g.cups){ const pre=k.et[0].m==='livre'?1:0; for (const c of k.q) o[c]=[k.id,pre]; for (const E of k.et) for (const c of E.fixos||[]) o[c]=[k.id,0]; } } finally { g.cups=cups; g.gal=gal; } PV[cf]={q,g,o}; return o; }
// Ultraliga: a copa de todos, a supercopa, uma taça continental de cada lado do oceano, o Intercontinental e o Mundial
function ultraliga(classif){
  const g=x.G, o=g.cups=[], ul=x.D.ligas[0][1], tab=classif?.[0]||g.C.slice().sort((a,b)=>b.rep-a.rep).map(c=>c.i), de=cf=>tab.filter(i=>conf(i)===cf); g.gal=g.gal||{};
  o.push(nova('N'+ul,'n','Copa Ultraliga',.014,NAC.map((s,i)=>mata(nomeFase(32>>i),[s],'sorteio',i===5?{neu:1}:{})),{p:ul,tc:'ultra',q:g.C.map(c=>c.i)}));
  if (classif){ const a=tab[0], b=classif['N'+ul]; o.push(nova('R'+ul,'s','Supercopa Ultraliga',.015,[mata('Final',[S(2)],'fixos',{neu:1,fixos:[a,b!=null&&b!==a?b:tab[1]]})],{p:ul})); }
  const fim=[mata('Quartas de final',QUA),mata('Semifinal',SEM),mata('Final',FIN,'chave',{neu:1})];
  o.push(nova('lib','c','Libertadores das Lendas',.055,[{f:'Fase de grupos',t:'g',ss:GRU6,m:'potes'},mata('Oitavas de final',OIT,'cruzados',{ter:{n:4},mapa:[['2A','2C'],['1D','3BEF'],['1B','3ACD'],['1F','2E'],['1C','3ABF'],['1E','2D'],['1A','3CDE'],['2B','2F']]}),...fim],{cf:'S',d:0,q:de('S')}));
  o.push(nova('ucl','c','Champions das Lendas',.055,[{f:'Fase de liga',t:'g',liga:1,ss:LIGA8,m:'liga'},mata('Oitavas de final',OIT,'dezesseis'),...fim.map(e=>({...e}))],{cf:'E',d:0,q:de('E')}));
  o.push(nova('inter','i','Intercontinental das Lendas',.05,[mata('Final',[S(45)],'inter',{neu:1,ids:[['lib'],['ucl']]})]));
  if (temMundial(g.ano)) o.push(mundialDe('Mundial das Lendas',de('S').slice(0,16).concat(de('E').slice(0,16))));
  pendentes(); }
const mundialDe=(n,q)=>nova('mundial','i',n,.11,[{f:'Fase de grupos',t:'g',neu:1,cf:1,ss:MUND.slice(0,3).flat(),m:'potes'},mata('Oitavas de final',MUND[3],'cruzados',{neu:1,mapa:mapa16()}),mata('Quartas de final',MUND[4],'chave',{neu:1}),mata('Semifinal',MUND[5],'chave',{neu:1}),mata('Final',MUND[7],'chave',{neu:1})],{q});
// chave de 32 times: 1A x 2B, 1C x 2D… de um lado e o contrário do outro
const mapa16=()=>[['1A','2B'],['1C','2D'],['1E','2F'],['1G','2H'],['1B','2A'],['1D','2C'],['1F','2E'],['1H','2G']];
// Mundial de Clubes: campeões continentais dos últimos quatro anos e os mais fortes de cada continente
function quem32(ult,F){ const g=x.G, oc=F('O').length?1:0, vg={E:12,S:6,N:5,A:4,I:5-oc,O:oc}, de={E:['ucl'],S:['lib'],N:['ccc'],A:['caf'],I:['acl'],O:['ocl']}, q=[]; for (const cf in vg){ const l=[]; for (const id of de[cf]) for (const [a,c] of g.gal[id]||[]) if (a>g.ano-5&&!l.includes(c)) l.push(c); const r=g.C.filter(c=>conf(c.i)===cf).sort((a,b)=>b.rep-a.rep), np={}; l.forEach(c=>np[pais(c)]=(np[pais(c)]||0)+1); for (const c of r){ if (l.length>=vg[cf]) break; const p=pais(c.i); if (l.includes(c.i)||(np[p]||0)>=2) continue; l.push(c.i); np[p]=(np[p]||0)+1; } q.push(...l.slice(0,vg[cf])); } return q; }
// guarda o campeão na galeria de cada torneio
function guardar(k){ const g=x.G; g.gal=g.gal||{}; (g.gal[k.id]=g.gal[k.id]||[]).push([g.ano,k.camp]); if (k.t==='c') (g.gal[k.id+'v']=g.gal[k.id+'v']||[]).push([g.ano,k.vice]); for (const id of [k.id,k.id+'v']) if (g.gal[id]?.length>12) g.gal[id].shift(); }
const artilheiros=(k,n=10)=>Object.entries(k.ar||{}).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([i,g])=>[+i,g]);

// ---------- carreiras salvas antes deste formato ----------
function converter(cups){ const g6=[6,9,12,16,19,23].map(s=>S(s)), v=[27,32,36,42], n6=[4,8,14,21,29,38], F0={1:'Final',2:'Semifinal',3:'Quartas de final',4:'Oitavas de final',5:'Segunda fase',6:'Primeira fase'}; const id={CS0:'lib',CS1:'sul',CE0:'ucl',CE1:'uel',CN0:'ccc',CN1:'cc2',CA0:'caf',CA1:'cafc',CI0:'acl',CI1:'acl2'};
  return cups.map(k=>{ if (k.et) return k; const c=k.t==='c', w=c?v.slice(4-k.nr):n6.slice(6-k.nr), et=c?[{f:'Fase de grupos',t:'g',ss:g6,m:'potes',gr:k.gr,gt:k.gt,fx:DUPLO.map(r=>k.gr.flatMap(g=>r.map(([a,b])=>[g[a],g[b]]))),rg:(k.rg||[]).map(r=>r&&r.map(j=>[j[2],j[3]]))}]:[]; for (let m=0;m<k.nr;m++){ const r=k.rd[m]; et.push(mata(F0[k.nr-m],[S(w[m])],c?(m?'chave':'gruposSorteio'):'sorteio',{...(m===k.nr-1?{neu:1}:{}),...(r?{js:r.js}:{})})); }
    const z=nova(id[k.id]||k.id,k.t,k.n,c?(k.d?.03:.055):.012,et,{p:k.p,cf:k.cf,d:k.d}); if (!c) z.q=k.rd[0]?undefined:k.viv; if (k.camp!=null){ z.camp=k.camp; z.vice=k.vice; z.e=et.length-1; return z; }
    z.e=0; for (;;){ const E=z.et[z.e]; if (E.t==='g'){ if ((E.rg||[]).filter(Boolean).length<6) break; z.e++; continue; } if (!E.js||E.js.some(j=>j[2]==null)) break; E.v=E.js.map(venceu); E.perd=E.js.map((j,i)=>j[0]===E.v[i]?j[1]:j[0]); z.e++; } return z; }); }
return {casar,S,temporada,previsao,NOMES,jogos,gravar,fechar,montar,pendentes,tabela,ordem,venceu,atual,pronta,dentro,tem,vivos,rodadasNoAno,temPausa,temCopa,temMundial,PAUSA,guardar,campeao,artilheiros,converter,nova,mata,roda,mapa16,nomeFase,emb,faseLiga,porPotes};
};
if (typeof module!=='undefined') module.exports=COPAS;
