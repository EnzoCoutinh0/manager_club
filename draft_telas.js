// Telas do draft de lendas: o começo, o capitão, a escolha de cada vaga, a copa, o prêmio de cada vitória e a campanha.
'use strict';
const TDRAFT = u => {
const {MC,$,C,P,esc,foto,escudo,band,camisa,pos,curto,TA}=u, app=$('#app');
const DR=DRAFT({FORM:MC.FORM,fit:MC.fit,solto:(W,p)=>MC.AM.solto('u',p,null,W),tec:(W,i)=>MC.VD.tecDe(i)}), FS=DR.FASES, virg=n=>String(n).replace('.',','), sinal=n=>(n>0?'+':n<0?'−':'')+virg(Math.abs(n));
// D: o draft em andamento. E: o rascunho da tela de começo. S e F: o jogo da vez, como a partida rápida entende. ID: a posição de cada um no mundo que está na tela
let D=null, E=null, S=null, F=null, ID=new Map();
const guardar=()=>u.gravar('draft',JSON.stringify(D));
function guardado(){ try{ const d=JSON.parse(u.ler('draft')||'null'); if (!d||d.v!==1||!MC.FORM[d.fm]||d.sl?.length!==11||!Array.isArray(d.bc)||d.fase==='fim') return null; const es=MC.FU.escudoOk(d.t?.es), kz=MC.FU.kitsOk(d.t?.kz); if (!es||!kz) return null; d.t={...d.t,n:MC.FU.txt(d.t.n,24)||'Meu time',es,kz}; const ok=j=>!j||typeof j.n==='string'&&Array.isArray(j.p)&&j.o>0; return [...d.sl,...d.bc,...(d.op||[]).filter(j=>j.p),...(d.pr||[]),...Object.values(d.ops||{}).flat()].every(ok)?d:null; }catch(e){ console.warn('draft guardado',e); return null; } }
const recorde=()=>{ try{ return {j:0,t:0,m:-1,e:0,...JSON.parse(u.ler('draftrec')||'{}')}; }catch{ return {j:0,t:0,m:-1,e:0}; } };
// o que precisa do mundo da Ultraliga aberto. Depois volta o mundo que estava na tela
const lendas=f=>{ const g=MC.G; u.ultraJa(); try{ return f(MC.G=TA.mundos().u); } finally{ u.normal(); MC.G=g; } };
const limpo=({og,tb,oa,...j})=>j;
// põe os jogadores num mundo de mentira, para a foto, a bandeira e a ficha deles funcionarem fora do jogo
function vitrine(l){ l=l.filter(Boolean); const b={f:'u',pais:'BR',cp:-1,xt:['',1],tec:{n:''},c:{n:D.t.n,k:D.t.k,fm:D.fm,b:-1,es:D.t.es,kz:D.t.kz}}; MC.AM.montar([{...b,js:l.map(limpo)},{...b,js:[]}],{eu:0,fm:D.fm}); ID=new Map(l.map((j,i)=>[j,i])); }
const rosto=(j,w)=>foto(P(ID.get(j)),w), bandeira=j=>band(P(ID.get(j)).na);
const topo=(h,sub,b)=>`<header class="topo rap dfh"><div class="entre"><h1>${h}</h1>${b||'<button class="bt" data-a="draft">Voltar</button>'}</div>${sub?`<p>${sub}</p>`:''}`;

// ---------- começo ----------
const sorteia=()=>{ const a=u.aleatorio(); return {nx:a.nx,ge:a.ge,es:a.es,k:a.k}; };
async function abrir(){ TA.modo(null); u.tela='draft'; app.innerHTML=topo('Draft de lendas','','<button class="bt" data-a="inicio">Voltar</button>')+'</header><main class="pag"><p class="fra">Chamando as lendas…</p></main>'; scrollTo(0,0); try{ if (!TA.mundos().u||!MC.MU.B) await TA.carregar(); }catch(e){ console.warn('draft',e); u.aviso('Os times não carregaram. Verifique a internet.'); return u.tInicio(); } if (u.tela!=='draft') return u.normal(); u.ui={}; D=guardado(); E=E||{fm:'4-3-3',n:'',...sorteia()}; comeco(); }
const mapa=f=>`<svg viewBox="0 0 100 120" aria-hidden="true"><rect width="100" height="120" rx="7"/><path d="M0 60H100M28 0V15H72V0M28 120V105H72V120"/><circle class="m" cx="50" cy="60" r="13"/>${MC.FORM[f].map(([,x,y])=>`<circle cx="${x}" cy="${y*1.08+4}" r="6.5"/>`).join('')}</svg>`;
const clube=t=>({n:t.n||t.nx,i:-1,b:-1,es:t.es,ge:t.ge,k:[t.k[0].a,t.k[0].b],kz:[{ano:2027,k:t.k}]});
const marca=()=>{ const c=clube(E); return `<span class="dfm1">${camisa(c,{w:120,k:E.k[0]})}${escudo(c,54)}</span>`; };
function comeco(){ u.tela='draft'; const r=recorde(), q=D&&(D.fase==='copa'?FS[D.r]:D.fase==='premio'?'Falta escolher o prêmio':D.fase==='capitao'?'Falta escolher o capitão':`${DR.quantos(D)} de ${DR.VAGAS} escolhidos`);
  app.innerHTML=`${topo('Draft de lendas','Monte um time com craques de todas as épocas, uma vaga de cada vez, e vença quatro mata-matas seguidos.','<button class="bt" data-a="inicio">Voltar</button>')}</header>
  <main class="pag">${D?`<section class="dfcont"><div>${escudo(clube({...D.t,k:D.t.kz[0].k}),46)}<div><h2>${esc(D.t.n)}</h2><p class="fra">${esc(q)}</p></div></div><button class="bt p" data-a="dcont">Continuar este draft</button></section>`:''}
  <section class="dfini"><div class="dfcl"><div id="dfmarca">${marca()}</div><div class="dfnm"><label>Nome do time<input id="dfn" data-q="draft" maxlength="24" autocomplete="off" placeholder="${esc(E.nx)}" value="${esc(E.n)}"></label><button class="bt" data-a="dsorte">Sortear outro escudo</button></div></div>
  <div><h2>Escolha o esquema</h2><div class="dfes" role="group" aria-label="Esquema">${Object.keys(MC.FORM).map(f=>`<button data-a="desq" data-v="${f}" aria-pressed="${f===E.fm}">${mapa(f)}<b>${f}</b></button>`).join('')}</div></div>
  <button class="bt${D?'':' p'} dfgo" data-a="dnovo">${D?'Começar outro draft':'Escolher o capitão'}</button></section>
  <section><h2>Como funciona</h2><ul class="dfco"><li><b>Cinco craques por vaga</b>Você fica com um, e os outros quatro vão embora.</li><li><b>Entrosamento</b>Vizinhos do mesmo time, do mesmo clube ou do mesmo país jogam melhor juntos. Isso muda a força do time todo.</li><li><b>Quatro mata-matas</b>Oitavas, quartas, semifinal e final, cada adversário mais forte que o anterior.</li><li><b>O prêmio</b>Quem você elimina entrega um craque: escolha um dos três melhores do time que perdeu.</li></ul></section>
  ${r.j?`<section><h2>Seus drafts</h2><dl class="fic"><div><dt>Disputados</dt><dd>${r.j}</dd></div><div><dt>Títulos</dt><dd>${r.t}</dd></div><div><dt>Melhor campanha</dt><dd>${r.t?'Campeão':r.m>=0?'Até '+['as oitavas','as quartas','a semifinal','a final'][r.m]:'Nenhuma'}</dd></div>${r.e?`<div><dt>Maior entrosamento</dt><dd>${r.e}%</dd></div>`:''}</dl></section>`:''}</main>`; }

const eLista=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l.at(-1):l[0]||'';

// ---------- as cartas ----------
// a cor é a do time de onde o jogador veio, com o ano dele em destaque
const deTime=j=>D.fase==='premio'&&F?.[1]?F[1].c:TA.mundos().u?.C.find(c=>c.n===j.og);
// quem veio de uma seleção que não está na Ultraliga ganha a cor da camisa dela naquela Copa
const COR=new Map(), daCopa=j=>{ const e=MC.MU.edicao(j.oa), t=e?.t.find(t=>MC.MU.nac(t[0],j.oa)[0]===j.tb); if (!t) return null; const uk=t[3].map(MC.MU.kitDe); return uk[0]?{n:j.tb,sg:t[0],nac:1,ka:j.oa,uk:[uk[0],uk[1]||uk[0]]}:null; };
const corJ=j=>{ if (D.fase!=='premio'&&COR.has(j.og)) return COR.get(j.og); let v='--f:#24483a;--g:#3b6352'; try{ const c=deTime(j)||daCopa(j); if (c) v=TA.cores(c); }catch(e){ console.warn('cor da carta',j.og,e); } if (D.fase!=='premio') COR.set(j.og,v); return v; };
// o que muda no entrosamento e com quem, entre os vizinhos, ele se entende
const ganho=(j,k)=>{ if (k>=11) return ''; const viz=DR.vizinhos(D.fm).filter(v=>v.includes(k)).map(([a,b])=>D.sl[a===k?b:a]).filter(Boolean); if (!viz.length) return ''; const t={...D,sl:D.sl.slice()}; t.sl[k]=j; const v=DR.entrosa(t).n-DR.entrosa(D).n, l=viz.filter(z=>DR.elo(z,j)>1).map(z=>curto(z.n)); return `<em class="${v>0?'so':v<0?'de':''}">Entrosamento ${v?sinal(v):'igual'}</em>${l.length?`<small>Combina com ${esc(eLista(l))}</small>`:''}`; };
const carta=(j,i,a,ex='')=>`<button class="dfc" style="${corJ(j)};--i:${i}" data-a="${a}" data-v="${i}"><b class="ano" aria-hidden="true">${j.oa||''}</b>${rosto(j,84)}<span class="dfn"><strong>${esc(j.n)}</strong><small>${bandeira(j)}${esc(j.og)}</small>${ex}</span><span class="dff">${pos(j.p[0])}<b class="nu" title="Força">${Math.round(j.o)}</b></span></button>`;

// ---------- capitão ----------
function capitao(){ if (!D.op){ D.op=lendas(W=>DR.capitaes(W,D)); guardar(); } vitrine(D.op); app.innerHTML=`${topo('Quem é o seu capitão?','O time é montado em volta dele. Os outros quatro vão embora.')}</header><main class="pag"><div class="dfo gr">${D.op.map((j,i)=>carta(j,i,'dcap')).join('')}</div></main>`; }

// ---------- o time ----------
const FIO=['Nada em comum','Jogaram na mesma época','Mesmo clube ou mesmo país','Mesmo time'];
const fios=()=>`<svg class="dfl" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${DR.entrosa(D).l.map(([a,b,v])=>{ const [,x,y]=MC.FORM[D.fm][a], [,z,w]=MC.FORM[D.fm][b], t=k=>(k*.92+.4).toFixed(1); return `<line class="e${v<0?'x':v}" x1="${x}" y1="${t(y)}" x2="${z}" y2="${t(w)}"/>`; }).join('')}</svg>`;
const legenda=()=>`<ul class="dfg">${[3,2,1,0].map(v=>`<li><svg viewBox="0 0 44 18" width="44" height="18" aria-hidden="true"><line class="e${v}" x1="6" y1="9" x2="38" y2="9"/></svg>${FIO[v]}</li>`).join('')}</ul>`;
const quadro=()=>`<div class="campo ent dfq">${u.linhas}${fios()}${MC.FORM[D.fm].map(([q,x,y],k)=>{ const j=D.sl[k], onde=`style="left:${x}%;top:${y*.92+1.5}%" data-a="dvaga" data-v="${k}"`; return j?`<button class="jg" ${onde}>${rosto(j,46)}<span>${esc(curto(j.n))}${DR.quem(j)===D.cap?' (C)':''}</span><em>${Math.round(j.o)}</em></button>`:`<button class="jg dfv" ${onde} aria-label="Escolher: ${MC.POSN[q]}"><i aria-hidden="true">+</i>${pos(q)}</button>`; }).join('')}</div>`;
const reservas=()=>`<div class="dfb">${D.bc.map((j,i)=>j?`<button data-a="dvaga" data-v="${11+i}">${rosto(j,46)}<span>${esc(curto(j.n))}</span><b class="nu">${Math.round(j.o)}</b></button>`:`<button class="dfv" data-a="dvaga" data-v="${11+i}" aria-label="Escolher reserva: ${MC.POSN[DR.BANCO[i]]}"><i aria-hidden="true">+</i>${pos(DR.BANCO[i])}</button>`).join('')}</div>`;
function medidas(){ const e=DR.entrosa(D), b=DR.bonus(e.n), n=D.sl.filter(Boolean).length; return `<div><b class="nu">${n?Math.round(DR.forca(D)):'–'}</b><span>Força</span></div><div class="dfen"><b class="nu">${n>1?e.n+'%':'–'}</b><span>Entrosamento</span><i style="--w:${e.n}%"></i>${n>1?`<small>${b?`${sinal(b)} de força para cada um`:'Não muda a força'}</small>`:''}</div>`; }
function montagem(){ vitrine([...D.sl,...D.bc]); const t=D.fase==='tecnico', q=DR.quantos(D);
  app.innerHTML=`${topo(esc(D.t.n),t?'O time está completo. Falta quem vai dirigir.':'Toque em uma vaga para ver cinco craques.')}<div class="dfm" id="dfmed">${medidas()}<div><b class="nu">${q}<small> de ${DR.VAGAS}</small></b><span>Escolhidos</span></div></div></header>
  <main class="pag"><div class="duas dfd"><div>${quadro()}</div><div><section><h2>Banco</h2>${reservas()}</section><section><h2>Técnico</h2><button class="bt${t?' p':''} cheio" data-a="dtecn"${t?'':' disabled'}>${t?'Escolher o técnico':'Depois dos jogadores'}</button></section><section><h2>Quem se entende</h2>${legenda()}</section>${t?'':'<button class="bt" data-a="dtudo">Completar o time para mim</button>'}</div></div></main>`; }
function vaga(k){ if (D.fase==='fim'){ const j=k<11?D.sl[k]:D.bc[k-11]; return j&&TA.ficha(ID.get(j)); } if (D.fase==='montar'&&!(k<11?D.sl[k]:D.bc[k-11])) return opcoes(k); return titular(k); }
function opcoes(k){ D.ops=D.ops||{}; if (!D.ops[k]){ D.ops[k]=lendas(W=>DR.opcoes(W,D,k)); guardar(); } const l=D.ops[k], q=DR.posDe(D,k); D.ab=k; vitrine([...D.sl,...D.bc,...l]); u.abrir(`<div class="dt"><div><h2>${MC.POSN[q]}${k>10?' para o banco':''}</h2><p class="fra">Fique com um. Os outros quatro vão embora.</p></div>${u.X}</div><div class="dfo">${l.map((j,i)=>carta(j,i,'dpega',ganho(j,k))).join('')}</div>`); }
function pega(i){ const k=D.ab, j=D.ops?.[k]?.[i]; if (!j) return; delete D.ops[k]; D.ab=null; DR.poe(D,k,j);
  // quem já está no time sai das opções guardadas das outras vagas
  for (const z in D.ops) if (D.ops[z].some(y=>DR.quem(y)===DR.quem(j))) delete D.ops[z];
  guardar(); u.fechar(); repinta(); $(`[data-a=dvaga][data-v="${k}"]`)?.focus({preventScroll:true}); }
const repinta=()=>{ const y=scrollY; tela(); scrollTo(0,y); };
// quem já está no time troca de lugar com outro que saiba jogar ali
function titular(k){ const a=k<11?D.sl[k]:D.bc[k-11], q=k<11?MC.FORM[D.fm][k][0]:null; if (!a) return; const l=[...D.sl.map((j,i)=>[j,i]),...D.bc.map((j,i)=>[j,11+i])].filter(([j,i])=>j&&i!==k&&(q==null?i<11&&MC.fit(a,MC.FORM[D.fm][i][0])>=.6:MC.fit(j,q)>=.6&&(i>10||MC.fit(a,MC.FORM[D.fm][i][0])>=.6))).map(([j,i])=>[j,i,q==null?j.o:j.o*MC.fit(j,q)]).sort((x,y)=>y[2]-x[2]);
  u.abrir(`<div class="dt">${rosto(a,64)}<div><h2>${esc(a.n)}</h2><p class="fra">${esc(a.og)}</p></div>${u.X}</div>${l.length?`<div><h3>Trocar de lugar com</h3><div class="res">${l.map(([j,i,f])=>`<button data-a="dtroca" data-v="${i}" data-k="${k}">${pos(j.p[0])}<span>${esc(j.n)}<br><span class="fra pq">${i>10?'Está no banco':'Titular'}, ${esc(j.og)}</span></span><span></span><b class="fo">${Math.round(f)}</b></button>`).join('')}</div></div>`:'<p class="fra">Ninguém do time sabe jogar no lugar dele.</p>'}<button class="bt" data-a="jog" data-v="${ID.get(a)}">Ver a ficha</button>`); }
function trocar(k,i){ const v=n=>n<11?D.sl[n]:D.bc[n-11], p=(n,j)=>{ if (n<11) D.sl[n]=j; else D.bc[n-11]=j; }, a=v(k), b=v(i); p(k,b); p(i,a); guardar(); u.fechar(); repinta(); }
// completa sozinho: em cada vaga, a força e o entrosamento contam juntos
function completar(){ lendas(W=>{ while (D.fase==='montar'){ const k=DR.proxima(D), nota=j=>{ if (k>10) return j.o; const t={...D,sl:D.sl.slice()}; t.sl[k]=j; return j.o+DR.entrosa(t).n*.12; }; DR.poe(D,k,DR.opcoes(W,D,k).map(j=>[nota(j),j]).sort((a,b)=>b[0]-a[0])[0][1]); } }); D.ops={}; guardar(); tela(); scrollTo(0,0); }
function tecnicos(){ if (!D.op){ D.op=lendas(W=>DR.tecnicos(W,D)); guardar(); } u.abrir(`<div class="dt"><div><h2>Quem vai dirigir?</h2><p class="fra">Quem já treinou os seus jogadores, ou o clube deles, aumenta o entrosamento.</p></div>${u.X}</div><div class="res dft">${D.op.map((t,i)=>{ const l=D.sl.filter(j=>DR.laco(t,j)), n=DR.doTec(D,t); return `<button data-a="dtec" data-v="${i}"><span>${escudo(TA.mundos().u.C.find(c=>c.n===t.og)||clube({...D.t,k:D.t.kz[0].k}),34)}</span><span><b>${esc(t.n)}</b><br><span class="fra pq">${esc(t.og)}${l.length?`. Conhece ${esc(eLista(l.map(j=>curto(j.n))))}`:''}</span></span><span></span><b class="${n?'bom':'fra'}">${n?'+'+n+'%':'0%'}</b></button>`; }).join('')}</div>`); }

// ---------- a copa ----------
const nomeDe=r=>{ if (r.f==='c'){ const [n]=MC.MU.nac(MC.MU.edicao(r.a).t[r.i][0],r.a); return `${n} ${r.a}`; } return TA.mundos().u.C[r.i]?.n||''; };
function prepara(){ if (!D.adv.length){ D.adv=lendas(W=>DR.adversarios(W,TA.acha)); guardar(); } const r=D.adv[D.r], f=TA.tirar(r); if (!f) throw new Error('adversário não abriu'); F=[DR.ficha(D),f]; S={t:[{f:'d',i:-1},r],eu:0,emp:1,neu:D.r>1?1:0,ig:0,cl:'sorte',kt:[0,0],fm:D.fm,ix:[0,1,2,3,4,5,6,7,8,9,10]};
  TA.modo({S,F,guarda:acerta,tela,botoes,fios,dele:null}); TA.montar(); }
// a escalação ou o esquema mudou na tela da copa: o draft acompanha, e o entrosamento é refeito
function acerta(){ if (!S||D.fase!=='copa'||!S.ix) return; const l=[...D.sl,...D.bc], sl=S.ix.map(k=>l[k]); if (sl.some(j=>!j)) return; if (sl.every((j,k)=>j===D.sl[k])&&S.fm===D.fm) return; D.bc=l.filter(j=>!sl.includes(j)); D.sl=sl; if (MC.FORM[S.fm]) D.fm=S.fm; guardar(); repinta(); }
const caminho=()=>`<ol class="dfp">${FS.map((n,i)=>{ const h=D.hist[i], ag=D.fase!=='fim'&&i===D.r; return `<li class="${h?h.ok?'ok':'no':ag?'ag':''}"><span>${n}</span>${h?`<b>${h.g[0]} × ${h.g[1]}${h.pen?` <small>${h.pen[0]} a ${h.pen[1]} nos pênaltis</small>`:h.pro?' <small>na prorrogação</small>':''}</b><small>${esc(h.n)}</small>`:ag?`<b>${esc(nomeDe(D.adv[i]))}</b><small>É agora</small>`:D.fase==='fim'?'<b>–</b><small>Não chegou lá</small>':'<b>?</b><small>A definir</small>'}</li>`; }).join('')}</ol>`;
function copa(){ prepara(); const c=[C(0),C(1)], par=UNI.par(c[0],c[1],2027), lado=l=>`<div class="rlado">${l?TA.figura(c[l],c[l].rep,'',par[l]):TA.figura(c[l],c[l].rep,'',par[l]).replace('>26/27<',`>${esc(D.t.sgl)}<`)}<h2>${esc(c[l].nb||c[l].n)}</h2><p class="pq">${l?TA.deOnde(F[1]):'Técnico: '+esc(D.tc?.n||'')}</p></div>`;
  app.innerHTML=`${topo(FS[D.r],D.r===3?'Falta um jogo para o título, em campo neutro.':D.r===2?'Em campo neutro. Quem perde está fora.':'Na sua casa. Quem perde está fora.')}<div class="rvs">${lado(0)}<span class="dfx" aria-hidden="true">×</span>${lado(1)}</div><div class="dfm ce" id="dfmed">${medidas()}</div></header>
  <main class="pag"><div class="rjog"><button class="bt p" data-a="djoga" data-v="campo">Jogar</button><button class="bt" data-a="djoga" data-v="ver">Assistir no campo</button><button class="bt" data-a="djoga" data-v="lances">Acompanhar os lances</button><button class="bt" data-a="djoga" data-v="fim">Só ver o resultado</button></div>${caminho()}<section class="rops">${u.selJogo()}</section><section id="resc">${TA.escalacoes()}</section>${legenda()}</main>`; }
function jogar(v){ TA.montar(); u.ui.j={...MC.AM.jogo({emp:1,neutro:S.neu,cl:S.cl}),comp:'Draft de lendas',fase:FS[D.r],...(D.r===3?{dec:2}:{})}; u.jogar(v); }
// o resultado entra no draft uma vez só, na primeira vez que a tela do fim do jogo aparece
function botoes(m){ if (!m.dr){ m.dr=1; const n=t=>{ const c=C(t.c); return c.nb?`${c.nb} ${c.ka||c.era||''}`.trim():c.n; }; for (const g of m.gols||[]){ const p=P(g[2]); if (p&&g[0]===m.eu&&p.c===m.t[m.eu].c) D.gol[p.n]=(D.gol[p.n]||0)+1; } m.nomes=m.t.map(n); DR.resultado(D,m); const c=C(m.t[1-m.eu].c); D.hist.at(-1).o=[MC.art(c.sg?{n:c.nb,sg:c.sg}:c.nb?{...c,n:c.nb}:c,'o'),c.nb?c.ka||c.era||'':''].join(' ').trim(); if (D.fase==='premio') D.pr=DR.premios(D,F[1]); if (D.fase==='fim') anota(); guardar(); }
  return D.fase==='premio'?'<button class="bt p" data-a="dpremio">Escolher o seu prêmio</button>':`<button class="bt p" data-a="dfim">${D.ganhou?'Levantar a taça':'Ver a campanha'}</button>`; }
function anota(){ const r=recorde(); r.j++; if (D.ganhou) r.t++; r.m=Math.max(r.m,D.r); r.e=Math.max(r.e,DR.entrosa(D).n); u.gravar('draftrec',JSON.stringify(r)); }

// ---------- prêmio ----------
function premio(){ const h=D.hist.at(-1); if (F?.[1]?.i!==D.adv[D.r-1].i) try{ F=[null,TA.tirar(D.adv[D.r-1])]; }catch(e){ console.warn('prêmio',e); }
  vitrine([...D.sl,...D.bc,...D.pr]); app.innerHTML=`${topo('Escolha o seu prêmio',`Você eliminou ${esc(h.o||h.n)} ${h.pen?`nos pênaltis, por ${h.pen[0]} a ${h.pen[1]}`:`por ${h.g[0]} a ${h.g[1]}`}. Um dos três melhores deles agora é seu.`)}</header>
  <main class="pag"><div class="dfo gr">${D.pr.map((j,i)=>{ const k=DR.destino(D,j); return carta(j,i,'dleva',`<em>${k<0?'Vai para o banco':'Entra no lugar de '+esc(curto(D.sl[k].n))}</em>`); }).join('')}</div>${caminho()}</main>`; }
function leva(i){ const j=D.pr?.[i]; if (!j) return; const sai=DR.leva(D,j); guardar(); tela(); scrollTo(0,0); u.aviso(sai?`${j.n} entrou no lugar de ${sai.n}.`:`${j.n} foi para o banco.`); }

// ---------- a campanha ----------
function campanha(){ vitrine([...D.sl,...D.bc]); const u1=D.hist.at(-1), q=u1.o||u1.n, caiu=`${q[0].toUpperCase()+q.slice(1)} ${u1.pen?`passou nos pênaltis, por ${u1.pen[1]} a ${u1.pen[0]}, depois do ${u1.g[0]} a ${u1.g[1]}`:`venceu por ${u1.g[1]} a ${u1.g[0]}${u1.pro?', na prorrogação':''}`}.`; const g=Object.entries(D.gol||{}).sort((a,b)=>b[1]-a[1]).slice(0,5), c=C(0), n=D.hist.filter(h=>h.ok).length, tx=D.ganhou?`${D.t.n} levou a taça!`:['Caiu nas oitavas de final','Caiu nas quartas de final','Caiu na semifinal','Vice-campeão do draft'][D.r];
  let festa=''; if (D.ganhou) try{ festa=CENAS.tela('festa',{...u.doTime(),c,grito:D.t.ge==='a'?'é campeã':'é campeão',nome:'Draft de lendas',ano:null,taca:u.TC.taca({tc:'ultra'},150),forma:u.TC.forma({tc:'ultra'}),tam:5},esc(`${D.t.n} comemora o título com a torcida`)); }catch(e){ console.warn('festa',e); }
  app.innerHTML=`${festa}<header class="${D.ganhou?'festa':'topo rap dfh'}"><h1>${esc(tx)}</h1><p>${D.ganhou?`Quatro mata-matas vencidos em seguida, com ${DR.entrosa(D).n}% de entrosamento.`:esc(caiu)}</p></header>
  <main class="pag"><div class="rjog"><button class="bt p" data-a="dnovo" data-v="1">Fazer outro draft</button><button class="bt" data-a="inicio">Tela inicial</button></div>${caminho()}<div class="duas dfd"><div>${quadro()}</div><div>${g.length?`<section><h2>Artilheiros</h2><ul class="lista">${g.map(([n,q])=>`<li class="entre"><span>${esc(n)}</span><b>${q} ${q===1?'gol':'gols'}</b></li>`).join('')}</ul></section>`:''}<section><h2>Banco</h2>${reservas()}</section><section><h2>Técnico</h2><p>${esc(D.tc?.n||'')}</p></section></div></div></main>`; }

// ---------- ações ----------
function tela(){ if (!D) return comeco(); u.tela='draft'; try{ ({capitao,montar:montagem,tecnico:montagem,copa,premio,fim:campanha})[D.fase](); }catch(e){ console.warn('draft',D.fase,e); u.aviso('Este draft não abriu. Comece outro.'); D=null; u.gravar('draft',''); comeco(); } }
function novo(){ const c=clube(E), n=(MC.FU.txt(E.n,24)||E.nx).trim(); D=DR.novo(E.fm,{t:{n,ge:MC.FU.txt(E.n,24)?/^(sele[cç][aã]o|academia|associa[cç][aã]o|portuguesa|chapecoense|ponte|turma|fam[ií]lia|na[cç][aã]o|liga|velha|as) /i.test(n+' ')?'a':'o':E.ge,es:E.es,k:c.k,kz:c.kz,sgl:n.normalize('NFD').replace(/[^a-z]/gi,'').slice(0,3).toUpperCase()||'EU',est:'Estádio das Lendas',pais:'BR'}}); F=null; guardar(); tela(); scrollTo(0,0); }
const acoes={ draft:()=>{ u.fechar(); abrir(); }, desq:v=>{ if (!MC.FORM[v]) return; E.fm=v; document.querySelectorAll('[data-a=desq]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v)); }, dsorte:()=>{ E={...E,...sorteia()}; $('#dfmarca').innerHTML=marca(); $('#dfn').placeholder=E.nx; },
 dnovo:v=>{ if (v==='1'){ D=null; E=null; return abrir(); } if (D&&v!=='sim'&&D.fase!=='capitao') return u.confirma('Começar outro draft?',`O time ${D.t.n} vai ser desmanchado.`,'dnovo','sim','Começar outro'); u.fechar(); novo(); }, dcont:()=>{ tela(); scrollTo(0,0); },
 dcap:v=>{ const j=D.op?.[+v]; if (!j||D.fase!=='capitao') return; D.cap=DR.quem(j); D.fase='montar'; DR.poe(D,DR.vagaDe(D,j),j); guardar(); tela(); scrollTo(0,0); }, dvaga:v=>vaga(+v), dpega:v=>pega(+v), dtroca:(v,d)=>trocar(+d.k,+v), dtudo:completar, dtecn:tecnicos, dtec:v=>{ const t=D.op?.[+v]; if (!t) return; DR.poeTec(D,t); D.ops=null; guardar(); u.fechar(); tela(); scrollTo(0,0); },
 djoga:v=>jogar(v), dpremio:()=>{ tela(); scrollTo(0,0); }, dleva:v=>leva(+v), dfim:()=>{ tela(); scrollTo(0,0); } };
return {abrir,acoes,digita:t=>{ if (E) E.n=t.value; },get D(){ return D; },DR};
};
