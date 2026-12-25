// Vida do treinador: contrato, cursos, vagas, metas das copas, desafios, conquistas, entrevistas, clássicos, torcida, notas, prêmios e recordes.
'use strict';
const VIDA = x => {
const {R,ri,rr,pick,clamp,hash,idade,valor,msg,noticia,dm,emb,caixa,salBase,SETOR,FORM,POS,semAbs,art,Art}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i], C=i=>x.G.C[i], CP=()=>x.CP;
const W=x.W, mil=v=>Math.round(v/1e3)*1e3, cem=v=>Math.round(v/100)*100;

// ---------- clássicos ----------
let par=null, parD=null;
function rivais(){ if (parD===x.D&&par) return par; par=new Map(); parD=x.D; const D=x.D, idx={}; if (typeof CLASSICOS==='undefined') return par;
  // na Ultraliga vale o clube de hoje: todo Flamengo contra todo Fluminense é Fla-Flu
  D.clubes.forEach((c,i)=>{ const [n,p]=D.ultra?D.base[i]:[c[0],D.paises[D.ligas[c[1]][1]]], q=idx[p]=idx[p]||{}; (q[n]=q[n]||[]).push(i); }); const liga=(i,j,n)=>par.set(Math.min(i,j)*1e5+Math.max(i,j),n);
  for (const b of CLASSICOS.replace(/\n/g,'').split('|')){ const k=b.indexOf(':'), z=idx[b.slice(0,k)]; if (!z) continue; for (const l of b.slice(k+1).split(';')){ const [a,c,n]=l.split(','); for (const i of z[a]||[]) for (const j of z[c]||[]) liga(i,j,n||''); } }
  if (D.ultra) D.clubes.forEach((_,i)=>D.clubes.forEach((_,j)=>{ if (j<=i) return; const r=x.UL.reedicao(i,j); if (r) liga(i,j,`Reedição ${/^Taça/.test(r.j)?'da':'do'} ${r.j}`); else if (x.UL.irmaos(i,j)) liga(i,j,'Duelo de gerações'); })); return par; }
const classico=(a,b)=>{ const f=x.FU?.classico(a,b); if (f!==undefined) return f; const n=rivais().get(Math.min(a,b)*1e5+Math.max(a,b)); return n==null?null:n||'Clássico'; };
const rivaisDe=c=>{ const f=G().fd; if (f?.i===c) return f.rv>=0?[f.rv]:[]; const l=[...rivais().keys()].filter(k=>Math.floor(k/1e5)===c||k%1e5===c).map(k=>Math.floor(k/1e5)===c?k%1e5:Math.floor(k/1e5)); return f?l.filter(i=>i!==f.i).concat(f.rv===c?[f.i]:[]):l; };

// ---------- habilidades, salário e contrato do treinador ----------
const DOM=[['motivar','Gestão de grupo','As conversas e entrevistas dão mais certo e a moral cai menos.'],['formar','Desenvolvimento','Os jogadores evoluem 4% mais rápido por nível.'],['tatica','Leitura de jogo','O time rende 0,4% a mais por nível em qualquer partida.'],['negociar','Negociação','Clubes e jogadores pedem 1,5% a menos por nível, e você vende melhor.'],['fisico','Preparação física','Menos lesões e mais energia recuperada entre os jogos.']];
const dom=k=>G().eu?.dom?.[k]||0;
const salTec=c=>cem(27*salBase(c.rep-2.5)*.08*(.8+.4*clamp(((G().eu?.rep||60)-50)/40,0,1)));
const assinar=(anos=2,w)=>{ const g=G(); g.eu.ct={w:w||salTec(meu()),ate:g.ano+anos-1,ini:semAbs()}; };
const multaRescisao=()=>{ const g=G(), c=g.eu.ct; return c?mil(c.w*Math.min(12,Math.max(1,(c.ate-g.ano)*12+Math.round((W-g.sem)/3.9)))*.5):0; };
const custoCurso=k=>{ const e=G().eu, n=dom(k); return mil(Math.max(3000,e.ct?.w||e.wu||3000)*[1.5,3,5,8,12][Math.min(4,n)]); }, tempoCurso=k=>[3,4,6,8,10][Math.min(4,dom(k))];
function estudar(k){ const e=G().eu, v=custoCurso(k); if (e.cur||dom(k)>=5||e.din<v) return false; e.din-=v; e.cur={k,ate:semAbs()+tempoCurso(k)}; return true; }
// proposta de renovação no fim do contrato; pedir mais pode funcionar uma vez
function renovacao(){ const g=G(), e=g.eu; if (g.livre||g.demitido||!e.ct||e.ct.ate>g.ano) return null; if (g.conf<34) return null; return g.ren=g.ren||{w:cem(Math.max(e.ct.w*.9,salTec(meu())*(.9+g.conf/320))),anos:g.conf>65?3:g.conf>48?2:1}; }
function pedirMais(){ const g=G(), r=g.ren; if (!r||r.md) return 'A diretoria não vai melhorar a proposta.'; r.md=1; if (R()<.25+g.conf/170+dom('negociar')*.05){ r.w=cem(r.w*rr(1.1,1.28)); return 'A diretoria aceitou aumentar o salário.'; } g.conf=clamp(g.conf-5,0,100); return 'A diretoria manteve a proposta e não gostou do pedido.'; }
const aceitarRen=()=>{ const g=G(), r=g.ren; if (!r) return false; assinar(r.anos+1,r.w); g.ren=null; return true; };
function aoDemitir(){ const g=G(), v=multaRescisao(); if (g.pago||g.livre) return; g.pago=1; g.eu.din+=v; g.eu.wu=g.eu.ct?.w; g.eu.dem=(g.eu.dem||0)+1; msg('diretoria','Você foi demitido',`${Art(meu(),'o')} pagou ${dm(v)} de multa pelo resto do seu contrato.`); }

// ---------- técnicos dos outros clubes ----------
// o nome real de cada um vem dos dados. Quem é demitido vai para a lista de livres e pode aparecer em outro clube
const TLIV='Zinédine Zidane,89|Jürgen Klopp,90|Xavi Hernández,85|Massimiliano Allegri,86|Thomas Tuchel,88|Mauricio Pochettino,84|Antonio Conte,87|Simone Inzaghi,86|Roberto Mancini,83|Gareth Southgate,81|Erik ten Hag,80|Brendan Rodgers,79|Ange Postecoglou,79|Graham Potter,78|Tite,82,S|Dorival Júnior,79,S|Rogério Ceni,78,S|Fernando Diniz,78,S|Cuca,77,S|Mano Menezes,76,S|Odair Hellmann,74,S|Filipe Luís,80,S|Juan Pablo Vojvoda,77,S|Luis Zubeldía,77,S|Thiago Carpini,73,S|Roger Machado,74,S|Tiago Nunes,73,S|Fábio Carille,74,S|Vagner Mancini,73,S|Pepa,73,S|António Oliveira,72,S|Enderson Moreira,70,S|Guto Ferreira,70,S|Zé Ricardo,70,S|Lisca,67,S|Eduardo Barroca,69,S|Sylvinho,73,S|Maurício Barbieri,71,S|Claudinei Oliveira,66,S|Cláudio Tencati,67,S|Gilmar Dal Pozzo,65,S|Hélio dos Anjos,64,S|Léo Condé,73,S|Ramón Díaz,75,S|Jorge Sampaoli,77,S|Hernán Crespo,78,S|Marcelo Gallardo,79,S|Quique Setién,75|Rafael Benítez,80|Claudio Ranieri,77|Sam Allardyce,72|Frank Lampard,77|Steven Gerrard,75|Wayne Rooney,68|Thierry Henry,74|Andrea Pirlo,73|Gennaro Gattuso,77|Filippo Inzaghi,72|Paulo Fonseca,79|Sérgio Conceição,81|Jorge Jesus,81|Vítor Pereira,76|Leonardo Jardim,79|Bruno Lage,77|Marcelo Bielsa,83,S|Gustavo Alfaro,77,S|Ricardo Gareca,76,S|Reinaldo Rueda,74,S|Juan Carlos Osorio,73,S|Gerardo Martino,77,S|Diego Aguirre,75,S|Eduardo Domínguez,75,S|Guillermo Barros Schelotto,73,S|Javier Mascherano,77,S|Patrick Vieira,75|Bo Svensson,74|Urs Fischer,74|Marco Rose,79|Edin Terzić,78|Ralph Hasenhüttl,75|Adi Hütter,78|Peter Bosz,80|Giovanni van Bronckhorst,77|Philippe Clement,75|Abel Braga,70,S|Vanderlei Luxemburgo,68,S|Paulo Autuori,67,S|Jair Ventura,70,S|Umberto Louzer,66,S|Allan Aal,65,S|Mozart Santos,69,S|Marcelo Cabo,63,S|Itamar Schülle,60,S|Sebastián Beccacece,76,S|Miguel Ángel Ramírez,71,S|Fabián Bustos,70,S|Eduardo Coudet,77,S|Martín Demichelis,77,S|Gabriel Milito,76,S|Nuno Espírito Santo,80|Carlos Carvalhal,75|Rui Vitória,75|Jesualdo Ferreira,66|Slaven Bilić,74|Avram Grant,66|Hervé Renard,77|Rudi Garcia,78|Vahid Halilhodžić,70|Dick Advocaat,71|Ronald Koeman,81|Frank de Boer,72|Phillip Cocu,72|Roy Hodgson,70|Mark Hughes,66|Alan Pardew,65|Neil Warnock,62';
const chN=s=>s.normalize('NFD').replace(/[^a-zA-Z ]/g,'').toLowerCase();
function tecLivres(){ const g=G(); if (!g.tl){ const livres=x.D.ultra?x.UL.TEC:TLIV, u=new Set((x.D.X||[]).map(q=>q&&q[2]?chN(q[2]):'')); g.tl=livres.split('|').map(t=>t.split(',')).filter(t=>!u.has(chN(t[0]))).map(t=>[t[0],+t[1],-1,t[2]||'E']); } return g.tl; }
const reg=i=>x.D.conf[x.paisC(C(i))], pz=i=>x.paisC(C(i));
const tecDe=i=>{ const g=G(); if (g.eu?.c===i&&!g.livre) return g.eu.n; const t=g.tcs?.[i]; return t??(x.D.X?.[i]?.[2]||x.nomeTec(i)); };
function saiTec(i){ const g=G(), n=tecDe(i), l=tecLivres(); (g.tcs=g.tcs||{})[i]=''; if (n&&n!==g.eu?.n){ l.push([n,Math.round(C(i).rep),i,reg(i),pz(i)]); if (l.length>140) l.splice(0,l.length-140); } return n; }
function entraTec(i,f=0){ const g=G(), c=C(i), l=tecLivres(); const rg=reg(i), pa=pz(i); let b=-1,bv=f?10:13, n=''; l.forEach((t,k)=>{ if (t[2]===i) return; const v=Math.abs(t[1]-c.rep)+R()*6+(t[3]!==rg?7:t[4]!=null&&t[4]!==pa?2.5:0); if (v<bv){ bv=v; b=k; } });
  // sem um bom nome livre, o clube tira o técnico de um time um pouco menor, que por sua vez vai atrás de outro
  if (f<4&&c.rep>58&&(b<0||R()<.35)) for (let k=0;k<140&&!n;k++){ const d=pick(g.C), q=c.rep-d.rep; if (q<2||q>11||k<40&&reg(d.i)!==rg||k<25&&R()<.75&&pz(d.i)!==pa||d.i===g.eu?.c&&!g.livre||g.vg?.some(v=>v.c===d.i)) continue; const t=tecDe(d.i); if (!t) continue; n=t; (g.tcs=g.tcs||{})[d.i]=''; entraTec(d.i,f+1); }
  if (!n) n=b>=0?l.splice(b,1)[0][0]:x.nomeTec(i,g.ano*52+g.sem); (g.tcs=g.tcs||{})[i]=n; return n; }
// a pessoa escolheu um técnico real: ele sai da lista de livres e do clube que dirigia, que contrata outro
function unico(){ const g=G(), k=chN(g.eu.n); g.tl=tecLivres().filter(t=>chN(t[0])!==k); const c=g.C.find(c=>c.i!==g.eu.c&&chN(tecDe(c.i)||'')===k); if (!c) return null; saiTec(c.i);
  // se for do mesmo nível, o técnico que perdeu o lugar para a pessoa assume o clube que ela deixou
  const s=g.tl.findIndex(t=>t[2]===g.eu.c), q=g.tl[s]; if (q&&Math.abs(C(g.eu.c).rep-c.rep)<10){ g.tl.splice(s,1); g.tcs[c.i]=q[0]; return [c.i,q[0]]; } return [c.i,entraTec(c.i,1)]; }
// no fim do ano parte dos clubes troca de técnico
function dancaTec(){ const g=G(), f=g.C.filter(c=>(g.jg||c.i!==g.eu.c)&&!g.vg.some(v=>v.c===c.i)&&(g.tcs?.[c.i]===''||R()<.1)); const v=f.map(c=>[c,saiTec(c.i)]), o=[]; for (const [c,n] of v.sort((a,b)=>b[0].rep-a[0].rep)){ const e=entraTec(c.i); if (o.length<8&&n&&n!==e) o.push(`${e} assume ${art(c,'o')} no lugar de ${n}.`); } return o; }

// ---------- vagas em outros clubes ----------
const chance=c=>clamp(.52+(G().eu.rep-c.rep)*(x.D.ultra?.03:.055)+dom('negociar')*.02+Math.min(.12,G().eu.tit.filter(t=>G().ano-t[0]<3).length*.03),.03,.95);
function vagasSemana(){ const g=G(), ag=semAbs(), e=g.eu;
  for (const k of g.cand.slice()) if (ag>k.s){ g.cand.splice(g.cand.indexOf(k),1); const c=C(k.c), v=g.vg.find(v=>v.c===k.c); if (!v){ msg('vaga',`${Art(c,'o')} escolheu outro treinador`,'A vaga foi preenchida antes da sua entrevista.'); continue; }
    if (R()<chance(c)){ g.vg.splice(g.vg.indexOf(v),1); msg('vaga',`${Art(c,'o')} quer você`,`O clube ${x.comecou(g.L[c.l])?`é o ${x.posicao(c)}º da liga e `:''}oferece ${dm(salTec(c))} por mês até o fim de ${g.ano+1}. Você tem 2 semanas para responder.`,{ev:'vaga',cl:c.i,lim:ag+2,pare:1}); }
    else { msg('vaga',`${Art(c,'o')} recusou sua candidatura`,'Eles procuram alguém com mais reputação.'); if (!g.livre){ g.conf=clamp(g.conf-4,0,100); msg('diretoria','A diretoria soube da sua candidatura','Procurar outro clube abalou a confiança no seu trabalho.'); } } }
  g.vg=g.vg.filter(v=>{ if (ag<v.f) return true; noticia(`${entraTec(v.c)} é o novo treinador ${art(C(v.c),'do')}.`); return false; });
  if (g.sem>42||g.vg.length>=12) return; const mp=x.paisLiga(meu().l), ul=!!x.D.ultra;
  // quem está sem clube sempre encontra algumas vagas, mesmo no começo do ano
  for (let k=0;g.livre&&g.vg.length<4&&k<60;k++){ const c=pick(g.C); if (c.rep-e.rep>-15&&c.rep-e.rep<(ul?14:3)&&!g.vg.some(v=>v.c===c.i)&&(k>30||x.paisLiga(c.l)===mp||R()<.25)) g.vg.push({c:c.i,s:ag,f:ag+3+ri(4),t:saiTec(c.i)}); }
  if (g.sem<6) return;
  for (let k=ul&&g.sem%3?4:ul?3:0;k<4;k++){ const ls=g.L.filter(l=>l.c.length>=8&&(k%2||l.p===mp||g.livre)), l=pick(ls); if (!l) continue; const t=x.tabela(l), r=t.slice().sort((a,b)=>b.rep-a.rep); let b=null,bv=3; t.forEach((c,i)=>{ if (c.sel||g.vg.some(v=>v.c===c.i)||c.t[1]+c.t[2]+c.t[3]<6) return; const v=i-r.indexOf(c)+R()*2; if (v>bv&&Math.abs(c.rep-e.rep)<16){ bv=v; b=c; } });
    if (b&&R()<.55){ const nt=saiTec(b.i); g.vg.push({c:b.i,s:ag,f:ag+3+ri(4),t:nt}); if (b.rep>=e.rep-9) noticia(`${b.n} demite ${nt||'o treinador'}. O time é o ${t.indexOf(b)+1}º na liga.`); } } }
function candidatar(ci){ const g=G(); if (g.cand.length>=3) return 'Você já espera a resposta de 3 clubes.'; if (g.cand.some(k=>k.c===ci)) return 'Você já se candidatou a essa vaga.'; g.cand.push({c:ci,s:semAbs()}); return 'Candidatura enviada. A resposta chega na semana que vem.'; }

// ---------- metas das copas ----------
const participantes=k=>{ const s=new Set(); for (const E of k.et){ (E.gr||[]).forEach(q=>q.forEach(i=>s.add(i))); (E.js||[]).forEach(j=>{ s.add(j[0]); s.add(j[1]); }); (E.by||[]).forEach(i=>s.add(i)); (E.fixos||[]).forEach(i=>s.add(i)); } return [...s].filter(i=>i!=null&&i>=0&&C(i)); };
function metasCopas(){ const g=G(), c=g.eu.c; if (g.livre) return; g.metas=g.metas||[];
  for (const k of g.cups){ if (k.t==='p') continue; let m=g.metas.find(z=>z.k===k.id); const den=CP().dentro(k,c);
    if (!m){ if (!den||k.camp!=null) continue; const l=participantes(k), r=l.map(C).sort((a,b)=>b.rep-a.rep).indexOf(meu())+1, L=k.et.length; let alvo=r<=1&&L>1?L:r<=2?L-1:r<=4?L-2:r<=8?L-3:r<=16?L-4:k.e+1; alvo=clamp(alvo,Math.min(L-1,k.e+(L>2?1:0)),L); if (L===1) alvo=1;
      const E=k.et[Math.min(alvo,L-1)], fim=k.et[L-1]; m={k:k.id,n:k.n,alvo,L,f:k.e,st:0,txt:alvo>=L?(L===1?'vencer':'ser campeão'):/final$/i.test(E.f)&&E===fim?'chegar à final':/semi/i.test(E.f)?'chegar à semifinal':/quartas/i.test(E.f)?'chegar às quartas':/oitavas/i.test(E.f)?'chegar às oitavas':/^(primeira|segunda|terceira|quarta|fase|rodada|repescagem)/i.test(E.f)?'chegar à '+E.f.toLowerCase():/^(playoffs|\d)/i.test(E.f)?'chegar aos '+E.f.toLowerCase():'chegar à fase: '+E.f.toLowerCase()}; g.metas.push(m); }
    if (m.st) continue; if (den&&k.camp==null) m.f=Math.max(m.f,k.e); const camp=k.camp===c; if (!m.ok&&(camp||m.f>=m.alvo)) m.ok=1; if (den&&k.camp==null) continue;
    const at=camp?m.L:m.f, d=at-m.alvo; m.st=d>=0?1:-1; m.f=at; const imp=k.t==='c'||k.t==='i'?1.4:k.t==='s'?.5:1; g.conf=clamp(g.conf+(d>=0?(camp?0:4):Math.max(-3,d)*3)*imp,0,100); if (d<0) msg('diretoria','Meta não cumprida: '+k.n,`A diretoria queria ${m.txt}.`); } }

// ---------- torcida ----------
const PRECOS=[['Popular',.7],['Normal',1],['Caro',1.3],['Muito caro',1.6]];
const ocupacao=(op,cla)=>{ const g=G(); return clamp(.37+g.tor/170+(op.rep-meu().rep)*.008+(cla?.13:0)-((g.ing||1)-1)*.42,.12,1); };
const humor=t=>t>=82?'Apaixonada':t>=65?'Animada':t>=48?'Tranquila':t>=32?'Impaciente':'Revoltada';

// ---------- notas dos jogadores e melhor em campo ----------
// na carreira de jogador a nota do craque não tem sorte: em campo vale o que ele fez, e o placar só conta pelo tempo que ele jogou
function notaDe(M,s,id){ const t=M.t[s],u=M.t[1-s], gc=M.g[1-s], d=clamp(M.g[s]-gc,-3,3), p=P(id), k=t.xi.indexOf(id), z=SETOR[k>=0?FORM[t.fm][k][0]:p.p[0]], a=M.ac?.[id], eu=M.jog?.p===id, pt=eu?clamp((M.jog.min||0)/75,.1,1):1; let n=(eu&&M.ac?6.1:M.ac?6.03:6.6)+d*.17*pt+(eu&&M.ac?0:((hash(p.n+(M.sd||0))%1000)/1000-.5)*(eu?.95:1.25))+(eu&&!M.ac?clamp((p.o-u.xi.reduce((v,i)=>v+(i<0?50:P(i).o),0)/11)*.035,-.35,.6):0);
      for (const q of M.gols||[]){ if (q[2]===id) n+=q[4]===1?.75:1.05; if (q[3]===id) n+=.65; } if (z===0) n+=gc?-gc*.3+(u.al-gc)*.16:.5+u.al*.14; else if (z===1) n+=(gc?-Math.min(4,gc)*.2:.45)*pt; if (a) n+=eu?clamp((a.p||0)*.015+(a.d||0)*.1+(a.s||0)*.22-Math.max(0,(a.f||0)-(a.s||0))*.03+(a.x||0)*.035+(a.k||0)*.15-(a.e||0)*.05-(a.b||0)*.05,-1.6,2):Math.min(1.5,(a.p||0)*.01+(a.d||0)*.09+(a.s||0)*.1+(a.x||0)*.045); if (t.am[id]) n-=.3; if (t.ex.includes(id)) n-=1.5; if (M.pd?.[id]) n-=.8; return Math.round(clamp(n,3,10)*10)/10; }
function notas(M){ const nt={}; let b=-1,bv=0; for (const s of [0,1]){ const t=M.t[s], d=M.g[s]-M.g[1-s]; for (const id of new Set(t.xi.concat(t.sai,t.ex).filter(i=>i>=0))){ const n=nt[id]=notaDe(M,s,id), v=n+(d>0?.3:0); if (v>bv){ bv=v; b=id; } } } M.nt=nt; M.craque=b; return nt; }
// seleção da rodada na liga do usuário: melhores notas por setor
function selecaoRodada(l,r,js,M){ const q=[[],[],[],[]], g=G(); for (const {h,a,x:z} of js) for (const s of [0,1]){ const c=C(s?a:h), gp=s?z.a:z.h, gc=s?z.h:z.a, d=clamp(gp-gc,-3,3); const meuJ=M&&M.t.some(t=>t.c===c.i), ids=meuJ?M.t.find(t=>t.c===c.i).xi:c.xi||[]; for (const id of ids){ if (id<0) continue; const p=P(id), k=SETOR[p.p[0]]; let n=meuJ&&M.nt?.[id]; if (!n){ n=6.5+d*.2+(hash(p.n+r+g.ano)%1000/1000-.5)*1.1; for (const y of z.gols||[]){ if (y[2]===id) n+=1.05; if (y[3]===id) n+=.65; } if (k<=1) n+=gc?-gc*.22:.5; if (k===0&&!gc) n+=.3; } q[k].push([id,Math.round(clamp(n,3,10)*10)/10,c.i]); } }
  q.forEach(y=>y.sort((a,b)=>b[1]-a[1]||P(b[0]).o-P(a[0]).o)); g.selR={l:l.i,r,t:[...q[0].slice(0,1),...q[1].slice(0,4),...q[2].slice(0,3),...q[3].slice(0,3)]}; for (const [i,,ci] of g.selR.t) if (ci===g.eu.c) g.cnt.sel=(g.cnt.sel||0)+1; }

// ---------- entrevistas ----------
// contexto, pergunta e três respostas: [texto, moral, diretoria, torcida]
const ENT=[
 ['vit','O time venceu e convenceu. Dá para sonhar com título?',['Um jogo de cada vez.',1,1,0],['Sim, esse elenco pode ganhar tudo.',3,-1,4],['Ainda falta muito para melhorar.',-2,2,0]],
 ['vit','Quem merece o crédito pela vitória contra o {r}?',['O grupo inteiro.',3,0,1],['A comissão técnica fez um grande plano.',-2,2,0],['A torcida empurrou o time.',0,0,4]],
 ['vit','O {r} reclamou da arbitragem. O que você achou?',['Nossa vitória foi limpa.',1,0,2],['Prefiro não falar de arbitragem.',0,2,0],['Quem perde sempre procura desculpa.',2,-2,3]],
 ['gol','{j} decidiu de novo. Ele é o craque do time?',['É, e o time joga para ele.',2,0,2],['Ele tem qualidade, mas depende dos companheiros.',2,1,0],['Ele pode render ainda mais.',-1,1,0]],
 ['der','O que faltou contra o {r}?',['Faltou empenho de alguns.',-5,1,2],['A culpa é minha. Vou corrigir.',4,-1,1],['Tivemos azar. O desempenho foi bom.',1,-2,-2]],
 ['der','A torcida vaiou o time na saída. Como você viu isso?',['Eles têm razão. Precisamos dar resposta.',0,0,5],['Os jogadores precisam de apoio.',3,0,-3],['Vaia não ganha jogo.',1,-1,-5]],
 ['der','O seu cargo está em risco?',['Confio no trabalho e na diretoria.',1,3,0],['Isso é pergunta para a diretoria.',0,-2,0],['Quem me contratou sabe do meu valor.',1,-1,1]],
 ['cri','São vários jogos sem vencer. O vestiário está unido?',['Está mais unido do que nunca.',3,1,0],['Temos uma conversa séria marcada.',-1,2,1],['Alguns precisam mostrar que querem ficar.',-5,1,3]],
 ['cri','Você pensa em mudar o esquema?',['Vou mudar o que for preciso.',0,2,2],['Não. O caminho é este.',2,-1,-2],['Vou ouvir os jogadores mais experientes.',4,0,0]],
 ['emp','O empate foi um ponto ganho ou dois perdidos?',['Um ponto ganho em jogo difícil.',2,-1,-1],['Dois perdidos. Queríamos vencer.',-1,2,2],['O resultado foi justo.',0,1,0]],
 ['seq','O time está em grande fase. Qual é o segredo?',['Trabalho todos os dias.',1,2,1],['Confiança. Eles entram achando que vão vencer.',4,0,1],['O mérito é dos jogadores.',4,-1,0]],
 ['seq','O {c} já é o time a ser batido?',['Hoje, sim.',3,0,4],['Tem adversário mais forte.',-1,2,-1],['Respondo no fim do ano.',0,1,0]],
 ['cla+','Vencer o {r} tem gosto especial?',['Tem. A cidade é nossa.',3,0,7],['São três pontos como os outros.',-1,1,-4],['Dedico à torcida.',1,0,6]],
 ['cla-','Como explicar a derrota para o {r}?',['Não há explicação. Peço desculpas à torcida.',0,1,5],['O rival foi melhor hoje.',-1,1,-3],['No próximo clássico será diferente.',2,0,3]],
 ['jov','{j} tem só {i} anos e marcou. Ele vai ser titular?',['Se continuar assim, vai.',2,0,3],['Vamos com calma, ele é um garoto.',0,2,0],['Os titulares que se cuidem.',-2,1,3]],
 ['gol5','Foram {g} gols. O time vai jogar sempre assim?',['Essa é a ideia.',2,1,5],['Hoje tudo deu certo.',1,1,0],['Podíamos ter feito mais.',-1,2,2]],
 ['elim','A eliminação muda os planos do ano?',['A meta principal continua.',2,0,0],['Muda. Precisamos nos cobrar mais.',-2,2,1],['Agora sobra energia para a liga.',2,-2,-3]],
 ['jan','O clube vai contratar nesta janela?',['Estamos atentos ao mercado.',0,0,2],['Confio no elenco que tenho.',4,1,-1],['Preciso de reforços, a diretoria sabe.',-3,-3,4]],
 ['jan','Há clubes de olho em {m}. Ele fica?',['Não está à venda.',3,-1,4],['Todo jogador tem preço.',-4,3,-4],['Depende do que ele quiser.',-1,0,-1]],
 ['nor','Qual é o objetivo do {c} neste ano?',['Cumprir a meta da diretoria.',0,3,-1],['Ser campeão.',3,-1,5],['Formar um time para os próximos anos.',0,1,0]],
 ['nor','Como está a relação com a diretoria?',['Muito boa. Falamos todos os dias.',0,3,0],['Profissional.',0,1,0],['Eu cuido do campo, eles cuidam do resto.',1,-2,1]],
 ['nor','Os jogadores entenderam a sua forma de jogar?',['Entenderam e gostam dela.',3,1,1],['Ainda leva tempo.',0,0,-1],['Quem não entender vai para o banco.',-4,2,2]],
 ['nor','O calendário está pesado demais?',['Está. Vou rodar o elenco.',3,0,-1],['Reclamar não adianta.',-1,2,1],['Time grande joga toda semana.',0,2,2]],
 ['pen','A vaga saiu nos pênaltis. Foi sorte?',['Treinamos muito para isso.',3,2,1],['Um pouco de sorte sempre ajuda.',1,0,1],['Nosso goleiro foi gigante.',2,0,3]],
 ['tit','Campeão! O que você diz para a torcida?',['Essa taça é de vocês.',2,0,8],['Quero mais títulos.',3,3,4],['Agradeço a cada jogador.',7,0,2]],
 ['ex+','{j} marcou contra o ex-clube e não comemorou. O que achou?',['Foi respeito. Isso mostra caráter.',3,1,0],['Gol é para comemorar.',-3,0,4],['É a lei do ex. Ela não falha.',1,0,3]],
 ['vg-','O VAR anulou o gol de {j}. Você concorda com a decisão?',['A linha mostrou o impedimento. É isso.',0,3,-2],['Para mim foi gol. Ninguém me convence do contrário.',3,-3,5],['Quero rever com calma antes de falar.',0,1,-1]],
 ['vg-','O jogo ficou parado para a revisão e o gol não valeu. O time sentiu?',['O time reagiu bem, estou satisfeito.',4,1,0],['Sentiu. Precisamos aprender a lidar com isso.',-2,3,1],['Quem sente é a torcida, que comemorou à toa.',0,-1,4]],
 ['vg+','O VAR anulou um gol do {r}. Foi sorte ou marcação bem feita?',['A linha subiu na hora certa. Treinamos isso.',4,2,1],['Hoje a sorte ficou do nosso lado.',-2,0,1],['A tecnologia só mostra o que aconteceu.',0,2,0]],
 ['vp+','O pênalti do {c} só saiu depois do monitor. Foi pênalti mesmo?',['Foi claro. O árbitro foi corajoso em rever.',1,2,2],['Já deixaram de marcar muitos para nós.',1,-2,4],['Não vi o lance direito.',0,-1,-1]],
 ['vp-','O árbitro foi ao monitor e mudou o lance contra vocês. Como fica o vestiário?',['Tranquilo. Decisão tomada, bola para a frente.',2,3,-1],['Revoltado, e com razão.',3,-4,5],['Vamos rever o lance e corrigir o erro.',-1,3,0]],
 ['ex-','{j} já defendeu o {c} e marcou hoje. A lei do ex existe?',['Existe, e hoje foi contra a gente.',1,0,1],['Faltou marcar quem a gente conhece.',-3,3,1],['Ele nunca deveria ter saído daqui.',0,-4,3]]];
// gol contra um clube que o autor já defendeu. lado: quem marcou
const doEx=(M,lado)=>typeof CARR==='undefined'?null:(M.gols||[]).filter(q=>q[0]===lado&&q[2]>=0&&CARR.sente(P(q[2]),M.t[1-lado].c)).pop()||null;
// o que o árbitro de vídeo mudou na partida, visto do seu lado: [assunto, jogador]
const vistoVar=M=>(M.vl||[]).map(([q,l,,id])=>{ const n=l===M.eu; return q==='gol'?[n?'vg-':'vg+',id]:q==='penv'?[n?'vp+':'vp-',id]:n&&(q==='pen'||q==='ver')?['vp-',id]:null; }).filter(Boolean);
function perguntar(M,v){ const g=G(), eu=M.eu, vv=vistoVar(M), op=C(M.t[1-eu].c), gols=(M.gols||[]).filter(q=>q[0]===eu), ult=(g.ult||[]).slice(-5), cla=M.cla, k=[]; g.ent=null;
  const c=M.passa&&M.dec===2?'tit':M.pen&&v>0?'pen':M.elim&&M.dec===2?'elim':cla?(v>0?'cla+':v<0?'cla-':'emp'):M.elim&&M.dec!==undefined?'elim':null; if (c) k.push(c,c); if (!c&&R()>(vv.length?.8:.5)) return null; for (const [a] of vv.slice(-2)) k.push(a,...(c?[]:[a,a]));
  if (!c){ const jov=gols.find(q=>idade(P(q[2]))<=19); if (jov) k.push('jov'); if (doEx(M,eu)) k.push('ex+','ex+','ex+'); if (doEx(M,1-eu)) k.push('ex-','ex-'); if (M.g[eu]>=5) k.push('gol5'); const sv=ult.filter(z=>z>0).length; if (ult.length===5&&sv>=4) k.push('seq'); if (ult.length>=4&&!ult.slice(-4).some(z=>z>0)) k.push('cri'); if (x.janela()&&R()<.3) k.push('jan'); if (gols.length&&v>=0&&R()<.4) k.push('gol'); k.push(v>0?'vit':v<0?'der':'emp'); if (R()<.35) k.push('nor'); }
  const ct=pick(k), l=ENT.map((q,i)=>i).filter(i=>ENT[i][0]===ct&&!(g.entF||[]).includes(i)), i=l.length?pick(l):pick(ENT.map((q,i)=>i).filter(i=>ENT[i][0]===ct)); if (i==null) return null; const mel=meu().e.map(P).sort((a,b)=>b.o-a.o)[0], ar=ct==='vg-'?[0,0,vv.findLast(z=>z[0]===ct)[1]]:ct==='jov'?gols.find(q=>idade(P(q[2]))<=19):ct==='ex+'?doEx(M,eu):ct==='ex-'?doEx(M,1-eu):gols[gols.length-1], a=ar?P(ar[2]):mel; g.entF=(g.entF||[]).concat(i).slice(-8);
  return g.ent={i,q:ENT[i][1].replace(/\{(\w)\}/g,(_,z)=>({r:op.n,c:meu().n,j:a.n,i:idade(a),g:M.g[eu],m:mel.n})[z])}; }
function responderEnt(n){ const g=G(), q=g.ent; if (!q) return ''; g.ent=null; const [,mo,co,to]=ENT[q.i][2+n], f=1+dom('motivar')*.12, ef=v=>v>0?v*f:v/f; meu().e.forEach(i=>x.GR.muda(P(i),ef(mo))); g.conf=clamp(g.conf+ef(co)*.8,0,100); g.tor=clamp(g.tor+ef(to)*.8,0,100); g.cnt.ent=(g.cnt.ent||0)+1; const t=[]; if (mo) t.push('o elenco '+(mo>0?'gostou':'não gostou')); if (co) t.push('a diretoria '+(co>0?'aprovou':'reprovou')); if (to) t.push('a torcida '+(to>0?'vibrou':'reclamou')); return t.length?t.join(', ').replace(/^./,z=>z.toUpperCase())+'.':'A resposta não mudou nada.'; }

// ---------- desafios da temporada ----------
const DESAF={gols:['Ataque dos sonhos','Marcar 90 gols na temporada',90],muro:['Muralha','Passar 16 jogos sem levar gol',16],inv:['Invencível','Ficar 14 jogos seguidos sem perder',14],cla:['Dono da cidade','Vencer 4 clássicos na temporada',4],fora:['Sem medo de viajar','Vencer 12 jogos fora de casa',12],vir:['Coração valente','Vencer 4 jogos de virada',4],jov:['Aposta na base','Ter 15 gols marcados por jogadores de até 21 anos',15],art:['Fábrica de artilheiro','Ter um jogador com 25 gols',25],ven:['Rolo compressor','Vencer 6 jogos seguidos',6],pou:['Mão fechada','Terminar o ano sem comprar ninguém',1],gol4:['Chuva de gols','Vencer 5 jogos marcando 4 ou mais',5],sel:['Seleção da rodada','Ter 20 convocações na seleção da rodada',20]};
function sortearDesafios(){ const g=G(); const temCla=rivaisDe(g.eu.c).some(i=>C(i).l===meu().l); g.des={op:emb(Object.keys(DESAF).filter(k=>k!=='cla'||temCla)).slice(0,3),at:null,n:0,st:0}; }
function escolherDesafio(k){ const d=G().des; if (d.at||!d.op.includes(k)) return; d.at=k; d.n=0; d.st=0; }
const premioDes=()=>mil((G().eu.ct?.w||5000)*2.5);
function progresso(){ const g=G(), d=g.des, a=g.an; if (!d?.at) return 0; return {gols:a.gp,muro:a.sg,inv:a.invM,cla:a.cla,fora:a.fora,vir:a.vir,jov:a.jov,ven:a.vitM,gol4:a.g4,sel:(g.cnt.sel||0)-(a.sel0||0),pou:a.cp?0:g.sem>W?1:0,art:Math.max(0,...meu().e.map(i=>P(i).g))}[d.at]||0; }
function verDesafio(){ const g=G(), d=g.des; if (!d?.at||d.st) return; d.n=progresso(); if (d.at==='pou'&&g.an.cp){ d.st=-1; return; } if (d.n>=DESAF[d.at][2]){ d.st=1; g.eu.din+=premioDes(); g.eu.rep=clamp(g.eu.rep+1.2,0,97); g.conf=clamp(g.conf+6,0,100); g.cnt.des=(g.cnt.des||0)+1; msg('trofeu','Desafio cumprido: '+DESAF[d.at][0],`Você recebeu ${dm(premioDes())} e ganhou reputação.`,{pare:1}); } }

// ---------- conquistas ----------
const CONQ=[
 ['v1','Primeira vitória','Vencer uma partida',g=>g.eu.v>=1],['v100','Cem vitórias','Vencer 100 partidas',g=>g.eu.v>=100],['v300','Trezentas vitórias','Vencer 300 partidas',g=>g.eu.v>=300],['j500','Quinhentos jogos','Comandar 500 partidas',g=>g.eu.j>=500],
 ['s5','Embalado','Vencer 5 jogos seguidos',g=>g.cnt.vitM>=5],['s10','Ninguém segura','Vencer 10 jogos seguidos',g=>g.cnt.vitM>=10],['i15','Duro de bater','Ficar 15 jogos sem perder',g=>g.cnt.invM>=15],['i30','Intocável','Ficar 30 jogos sem perder',g=>g.cnt.invM>=30],
 ['g5','Goleada','Vencer com 5 gols ou mais',g=>g.cnt.glM>=5],['g8','Massacre','Marcar 8 gols em um jogo',g=>g.cnt.glM>=8],['casa','Casa nova','Inaugurar um estádio novo',g=>(g.cnt.casa||0)>=1],['obr5','Mestre de obras','Terminar 5 obras no estádio',g=>(g.cnt.obras||0)>=5],['vir','Virada','Vencer depois de sair perdendo',g=>g.cnt.vir>=1],['vir2','Impossível é palavra','Vencer depois de estar 2 gols atrás',g=>g.cnt.vir2>=1],
 ['cl1','O clássico é nosso','Vencer um clássico',g=>g.cnt.cla>=1],['cl10','Rei dos clássicos','Vencer 10 clássicos',g=>g.cnt.cla>=10],['pen','Sangue frio','Vencer nos pênaltis',g=>g.cnt.pen>=1],['hat','Dia de artilheiro','Um jogador seu marcar 3 gols no mesmo jogo',g=>g.cnt.hat>=1],
 ['jov','Menino de ouro','Gol de um jogador de até 18 anos',g=>g.cnt.g18>=1],['chu','Dança na chuva','Vencer 5 jogos na chuva',g=>g.cnt.chuva>=5],['nev','Rei do gelo','Vencer um jogo na neve',g=>g.cnt.neve>=1],['fal','Na gaveta','Marcar 5 gols de falta',g=>g.cnt.fal>=5],
 ['t1','A primeira taça','Ganhar um título',g=>g.eu.tit.length>=1],['t5','Colecionador','Ganhar 5 títulos',g=>g.eu.tit.length>=5],['t20','Lenda do banco','Ganhar 20 títulos',g=>g.eu.tit.length>=20],['nac','Campeão nacional','Vencer a primeira divisão de um país',g=>g.cnt.nac>=1],
 ['ace','Subindo','Conseguir um acesso',g=>g.cnt.ace>=1],['ace3','Escalada','Conseguir 3 acessos',g=>g.cnt.ace>=3],['con','Dono do continente','Vencer o principal torneio do continente',g=>g.cnt.con>=1],['mun','Campeão do mundo','Vencer o Intercontinental ou o Mundial de Clubes',g=>g.cnt.mun>=1],
 ['tri','Tríplice coroa','Ganhar liga, copa nacional e continental no mesmo ano',g=>g.cnt.tri>=1],['invl','Campeão invicto','Vencer a liga sem perder',g=>g.cnt.invl>=1],['pes','Do fundo ao topo','Ser campeão nacional com um clube que você tirou de outra divisão',g=>g.cnt.topo>=1],['art','Artilheiro da casa','Ter o artilheiro da liga',g=>g.cnt.art>=1],
 ['bol','Bola de Ouro','Ter o melhor jogador do mundo no time',g=>g.cnt.bola>=1],['tec','Técnico do ano','Ser eleito o melhor treinador do mundo',g=>g.cnt.tec>=1],['ven','Grande negócio','Vender um jogador por mais de \u000150000000\u0002',g=>g.cnt.venM>=5e7],['com','Contratação do século','Comprar um jogador por mais de € 80 mi',g=>g.cnt.comM>=8e7],
 ['bas','Prata da casa','Um garoto do sub-20 fazer 25 jogos no profissional',g=>g.cnt.bas>=1],['cra','Lapidador','Levar um jogador da base a força 80',g=>g.cnt.lap>=1],['sub','Futuro garantido','Ser campeão do sub-20',g=>g.cnt.sub>=1],['est','Caldeirão','Ter um estádio de 80 mil lugares',g=>g.estr?.est>=8e4],
 ['ct','Primeiro mundo','Centro de treinamento e base no nível 5',g=>g.estr?.ct>=5&&g.estr?.base>=5],['cx','Cofre cheio','Ter \u0001100000000\u0002 em caixa',g=>g.cx>=1e8],['tor','Ídolo da torcida','Levar o humor da torcida a 95%',g=>g.tor>=95],['rep','Respeitado','Chegar a 85 de reputação',g=>g.eu.rep>=85],
 ['mes','Mestre','Ter todas as habilidades no nível 3',g=>DOM.every(d=>(g.eu.dom?.[d[0]]||0)>=3)],['clu','Rodado','Trabalhar em 3 clubes',g=>new Set((g.eu.cl||[])).size>=3],['pai','Cidadão do mundo','Trabalhar em 3 países',g=>new Set((g.eu.cl||[]).map(i=>x.paisC(C(i)||meu()))).size>=3],['anos','Uma década','Completar 10 temporadas',g=>g.hist.length>=10],
 ['csel','Professor da seleção','Dirigir uma seleção na Copa do Mundo',g=>g.cnt.csel>=1],['cmu','O mundo é nosso','Ganhar a Copa do Mundo com uma seleção',g=>g.cnt.cmu>=1],
 ['des3','Gosta de desafio','Cumprir 3 desafios de temporada',g=>g.cnt.des>=3],['nac10','Torre de Babel','Ter 10 nacionalidades no elenco',g=>!g.livre&&new Set(meu().e.map(i=>P(i).na)).size>=10]];
// na Ultraliga entram as dela e saem as de acesso, país e seleção
const listaConq=()=>x.G?.jg?x.JG.CONQ:x.D.ultra?CONQ.filter(c=>!x.UL.FORA.has(c[0])).concat(x.UL.CONQ):CONQ;
function conquistas(){ const g=G(); if (!g.eu) return []; const o=[]; for (const c of listaConq()) if (!g.conq[c[0]]){ let v=false; try{ v=c[3](g); }catch{} if (v){ g.conq[c[0]]=semAbs(); o.push(c); msg('trofeu','Conquista: '+c[1],c[2]+'.'); } } if (o.length) x.aoConquistar?.(o); return o; }

// ---------- depois de cada partida do usuário ----------
const zeraAno=()=>{ const g=G(); g.an={gp:0,gc:0,sg:0,inv:0,invM:0,vit:0,vitM:0,cla:0,fora:0,vir:0,jov:0,g4:0,cp:0,sel0:g.cnt.sel||0}; };
function aposPartida(M,v){ const g=G(), eu=M.eu, a=g.an, n=g.cnt, gp=M.g[eu], gc=M.g[1-eu], op=C(M.t[1-eu].c), c=meu(), up=(o,k,q=1)=>o[k]=(o[k]||0)+q, mx=(o,k,q)=>{ if (!(o[k]>=q)) o[k]=q; }; notas(M);
  for (const o of [a,n]){ if (v>=0) up(o,'inv'); else o.inv=0; if (v>0) up(o,'vit'); else o.vit=0; mx(o,'invM',o.inv||0); mx(o,'vitM',o.vit||0); } a.gp+=gp; a.gc+=gc; if (!gc) a.sg++; mx(n,'glM',gp);
  let p=0,mp=0; const gs=(M.gols||[]).slice().sort((q,z)=>q[1]-z[1]); for (const q of gs){ p+=q[0]===eu?1:-1; mp=Math.min(mp,p); } if (v>0){ if (mp<0){ up(n,'vir'); a.vir++; } if (mp<=-2) up(n,'vir2'); if (M.cla){ up(n,'cla'); a.cla++; } if (eu===1&&!M.jg.neutro){ up(n,'fora'); a.fora++; } if (M.pen) up(n,'pen'); if (gp>=4) a.g4++; if (/chuva|temporal/.test(M.cl?.t)) up(n,'chuva'); if (M.cl?.t==='neve') up(n,'neve'); }
  const q={}; for (const z of gs) if (z[0]===eu){ up(q,z[2]); const i=idade(P(z[2])); if (i<=18) up(n,'g18'); if (i<=21) a.jov++; if (z[4]===2) up(n,'fal'); } if (Object.values(q).some(z=>z>=3)) up(n,'hat');
  for (const id in M.nt){ const p=P(id); if (p.c===c.i){ p.nn=(p.nn||0)+1; p.ns=Math.round(((p.ns||0)+M.nt[id])*10)/10; } } if (P(M.craque)?.c===c.i) P(M.craque).cq=(P(M.craque).cq||0)+1;
  g.ult=(g.ult||[]).concat(v).slice(-6); g.tor=clamp(g.tor+(v>0?1.9:v<0?-2.3:-.2)*(M.cla?2.8:1)+(v>0&&gp>=4?1:0)-(M.eu===0?Math.max(0,(g.ing||1)-1)*1.1:0)+(M.eu===0&&(g.ing||1)<1?.5:0),0,100);
  if (v>0) x.UL.vitoria(M); recordes(M,v,gp,gc,op); verDesafio(); perguntar(M,v); }
// recordes do clube desde a sua chegada
function recordes(M,v,gp,gc,op){ const g=G(), r=g.recs[g.eu.c]=g.recs[g.eu.c]||{}, d=gp-gc, f=[gp,gc,op.i,g.ano]; if (d>0&&(!r.vit||d>r.vit[0]-r.vit[1]||d===r.vit[0]-r.vit[1]&&gp>r.vit[0])) r.vit=f; if (d<0&&(!r.der||d<r.der[0]-r.der[1])) r.der=f; if (!(r.inv>=g.an.inv)) r.inv=g.an.inv; if (M.pub&&!(r.pub>=M.pub)) r.pub=M.pub; }

// ---------- fim de temporada: prêmios e histórico ----------
function guardarHistorico(){ const g=G(), h=g.hp=g.hp||{}, a=g.ano-2027; if (typeof CARR!=='undefined') CARR.fimAno(); for (const p of g.P){ if (p.c===-2||!p.j||!((!g.livre||g.jg)&&(p.c===g.eu.c||p.par===g.eu.c)||p.o>=82)) continue; (h[p.i]=h[p.i]||[]).push([a,p.c,p.j,p.g,p.as,...(p.nn?[Math.round(p.ns/p.nn*10)/10]:[])]); } }
function premios(res){ const g=G(), livre=g.livre, camp=new Set(res.camp.map(z=>z[1])), cont=new Set(g.cups.filter(k=>k.t==='c'||k.t==='i').map(k=>k.camp)), fl=l=>{ const r=l.c.map(i=>C(i).rep).sort((a,b)=>b-a).slice(0,8); return r.reduce((s,v)=>s+v,0)/Math.max(1,r.length); }, forcaL=new Map(g.L.map(l=>[l.i,fl(l)]));
  const nota=p=>{ const c=C(p.c), z=SETOR[p.p[0]], k=clamp((forcaL.get(c.l)-60)/22,.1,1); return p.o*1.6+Math.min(p.j,55)*.12+(p.g*(z===3?.42:z===2?.6:.8)+p.as*.4)*k+(camp.has(c.i)?6*k:0)+(cont.has(c.i)?9:0)+(p.nn?(p.ns/p.nn-6.5)*5:0); };
  const l=g.P.filter(p=>p.c>=0&&p.j>=15&&p.o>=74).map(p=>[p,nota(p)]).sort((a,b)=>b[1]-a[1]), lin=([p])=>[p.i,p.n,p.c,p.g,p.as,Math.round(p.o)], gk=l.find(q=>q[0].p[0]===0), jv=l.find(q=>idade(q[0])<=21), ch=g.P.filter(p=>p.c>=0).sort((a,b)=>b.g-a.g||b.o-a.o)[0];
  const xi=[], usa=new Set(), sl=[0,1,2,2,3,5,5,8,9,11,10]; for (const q of sl){ const b=l.find(([p])=>!usa.has(p.i)&&(p.p[0]===q||q===5&&p.p[0]===4))||l.find(([p])=>!usa.has(p.i)&&(p.p.includes(q)||q===5&&SETOR[p.p[0]]===2||q===8&&SETOR[p.p[0]]===2)); if (b){ usa.add(b[0].i); xi.push(lin(b)); } }
  const eu=livre?-1:g.eu.c, meus=res.tit?.length||0, pt=meus*7+(cont.has(eu)?14:0)+(res.ok?4:0)+(g.eu.rep-70)*.5, tec=!livre&&pt+R()*6>24; const o={a:g.ano,bola:l.slice(0,10).map(lin),luva:gk&&lin(gk),jovem:jv&&lin(jv),chut:ch&&lin([ch]),xi,tec:tec?1:0}; g.premios=(g.premios||[]).concat(o).slice(-12);
  if (o.bola[0]?.[2]===eu) g.cnt.bola=(g.cnt.bola||0)+1; if (tec){ g.cnt.tec=(g.cnt.tec||0)+1; g.eu.rep=clamp(g.eu.rep+2,0,97); } return o; }
function fimDoAno(res){ const g=G(), c=meu(), n=g.cnt, up=k=>n[k]=(n[k]||0)+1; if (!g.livre){
    if (res.pos===1&&res.d===1){ up('nac'); if (!c.t[3]) up('invl'); if (g.eu.ace?.includes(c.i)) up('topo'); } if (res.mov>0){ up('ace'); (g.eu.ace=g.eu.ace||[]).push(c.i); }
    const ci=g.cups.filter(k=>k.camp===c.i); if (ci.some(k=>k.t==='c'&&/^(ucl|lib|ccc|caf|acl)$/.test(k.id))) up('con'); if (ci.some(k=>k.t==='i')) up('mun'); if (res.pos===1&&res.d===1&&ci.some(k=>k.t==='n')&&ci.some(k=>k.t==='c')) up('tri');
    const ar=res.art[0]; if (ar&&ar[2]>=8&&P(ar[3])?.c===c.i) up('art'); for (const i of c.e){ const p=P(i); if (p.bs){ if (p.tj+p.j>=25) n.bas=1; if (p.o>=80) n.lap=1; p.tj=(p.tj||0)+p.j; } } verDesafio(); if (g.des?.at&&!g.des.st) g.des.st=-1; }
  guardarHistorico(); res.premios=premios(res); res.tecs=dancaTec(); }

// ---------- toda semana ----------
function semana(){ const g=G(), e=g.eu, ag=semAbs(); if (e.cur&&ag>=e.cur.ate){ const k=e.cur.k; e.dom[k]=dom(k)+1; const d=DOM.find(z=>z[0]===k); e.cur=null; msg('curso','Curso concluído: '+d[1],`Você chegou ao nível ${e.dom[k]}. ${d[2]}`,{pare:1}); }
  if (!g.livre&&g.sem%4===0&&g.sem>0&&e.ct) e.din+=e.ct.w; if (!g.livre) g.tor=clamp(g.tor+(60-g.tor)*.012,0,100); vagasSemana(); metasCopas(); conquistas();
  for (const m of g.msgs) if (m.ev==='vaga'&&!m.ok&&ag>m.lim) m.ok=1; }
function garantir(){ const g=G(), e=g.eu; if (!e) return; e.dom=e.dom||{}; g.cnt=g.cnt||{}; if (!g.an) zeraAno(); g.conq=g.conq||{}; g.vg=g.vg||[]; g.cand=g.cand||[]; g.metas=g.metas||[]; g.recs=g.recs||{}; g.tor=g.tor??clamp(g.conf||60,40,80); g.ing=g.ing||1; e.cl=e.cl||[...new Set((g.hist||[]).map(h=>h.c).concat(e.c??[]))]; if (e.c!=null&&!g.livre&&!e.ct) assinar(2); if (e.din==null&&e.ct) e.din=mil((e.ct?.w||5000)*4); if (!g.des&&!g.livre&&g.L[0]?.fx) sortearDesafios(); }
return {tecDe,saiTec,entraTec,unico,tecLivres,classico,rivaisDe,DOM,dom,salTec,assinar,multaRescisao,custoCurso,tempoCurso,estudar,renovacao,pedirMais,aceitarRen,aoDemitir,chance,candidatar,vagasSemana,metasCopas,PRECOS,ocupacao,humor,notaDe,notas,selecaoRodada,ENT,responderEnt,DESAF,sortearDesafios,escolherDesafio,premioDes,progresso,CONQ,listaConq,conquistas,aposPartida,zeraAno,fimDoAno,semana,garantir};
};
if (typeof module!=='undefined'){ globalThis.CLASSICOS=require('./classicos.js'); module.exports=VIDA; }
