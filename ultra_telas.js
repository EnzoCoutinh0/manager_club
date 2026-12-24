// Telas da Ultraliga: escolha entre os 50 times, história de cada um, reedições, álbum e origem das lendas. telas.js usa estas funções.
'use strict';
const TULTRA = u => {
const {MC,$,C,P,esc,din,foto,escudo,band,camisa,pos,nomePais,curto}=u, UL=MC.UL, app=$('#app');
const on=()=>!!MC.D?.ultra, T=i=>MC.D.T[i], chave=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), Cap=s=>s[0].toUpperCase()+s.slice(1), br=v=>v.toLocaleString('pt-BR');

// ---------- figurinha: o ano e a camisa do time sobre a cor dele ----------
function cores(c){ const k=UNI.kit(c,0,0), {lum,mix}=UNI, f=[k.a,k.b,k.c].map(x=>x&&lum(x)<18?'1c1c1c':x).find(x=>x&&lum(x)<170)||'3b4a42'; return `--f:#${mix(f,'0b120e',lum(f)>90?.5:.32)};--g:#${mix(f,'ffffff',lum(f)>90?.3:.24)}`; }
const figurinha=(c,extra='')=>`<span class="fgc" style="${cores(c)}"><b class="ano" aria-hidden="true">${c.era}</b>${camisa(c,{w:140})}${escudo(c,30)}${extra}</span>`;

// ---------- escolha do time ----------
const FIL=[['todos','Todos'],['br','Brasil'],['sul','América do Sul'],['eur','Europa']], ORD=[['forca','Mais fortes'],['ano','Mais antigos'],['nome','Nome']];
let S={f:'todos',o:'forca',q:''};
function lista(){ const q=chave(S.q).trim(), pc=c=>MC.D.paises[c.p]; return MC.G.C.filter(c=>q.length>1?chave([c.n,nomePais(c.p),...T(c.i).slice(7,8),T(c.i)[10],...c.e.map(i=>P(i).n)].join(' ')).includes(q):S.f==='todos'||(S.f==='br'?pc(c)==='BR':S.f==='sul'?MC.D.conf[c.p]==='S':MC.D.conf[c.p]==='E')).sort((a,b)=>S.o==='ano'?a.era-b.era||b.rep-a.rep:S.o==='nome'?a.n.localeCompare(b.n,'pt'):b.rep-a.rep); }
function enche(){ const e=$('#ults'); if (!e) return; const l=lista(), q=chave(S.q).trim(); $('#nult').textContent=l.length?`${l.length} ${l.length>1?'times':'time'}`:'Nenhum time com esse nome. Tente um jogador, um país ou um ano.'; document.querySelectorAll('[data-a=ulfil]').forEach(b=>b.setAttribute('aria-pressed',q.length<2&&b.dataset.v===S.f));
  e.innerHTML=l.map(c=>{ const cr=q.length>1&&!chave(c.n).includes(q)?c.e.map(P).filter(p=>chave(p.n).includes(q)).slice(0,2).map(p=>p.n).join(', '):''; return `<button class="fgu" data-a="prevul" data-v="${c.i}">${figurinha(c,`<i class="nu" title="Força">${Math.round(c.rep)}</i>`)}<b>${esc(c.nb)}</b><span class="fra pq">${esc(cr||T(c.i)[10])}</span></button>`; }).join(''); }
function tTimes(){ u.tela='ultra'; const a=u.TT.atual(), meus=MC.D.T.map((t,i)=>i).filter(i=>chave(T(i)[7])===chave(a.n)), livres=MC.G.P.filter(p=>p.c===-1).length;
  app.innerHTML=`<header class="topo ultop"><div class="entre"><h1>Ultraliga</h1><button class="bt" data-a="quem" data-v="ultra">Voltar</button></div><p>50 times que fizeram história, todos contra todos em 49 rodadas. Tem também Copa Ultraliga, Supercopa, Libertadores ou Champions das Lendas e a decisão intercontinental. Outras ${br(livres)} lendas esperam contrato.</p></header><main class="pag">${u.TT.faixa()}${meus.length?`<section><h2>${meus.length>1?'Os times':'O time'} de ${esc(a.n)}</h2><div class="lin" style="margin-top:10px">${meus.map(i=>`<button class="bt" data-a="prevul" data-v="${i}">${escudo(C(i),24)} ${esc(C(i).n)}</button>`).join('')}</div></section>`:''}
  <div class="ulf"><label>Buscar<input id="ulq" data-q="ultra" value="${esc(S.q)}" autocomplete="off" placeholder="Time, jogador, técnico, país ou ano"></label><label>Ordenar por<select id="ulo" data-c="ulord">${ORD.map(([k,n])=>`<option value="${k}"${k===S.o?' selected':''}>${n}</option>`).join('')}</select></label></div>
  <div class="seg" role="group" aria-label="Mostrar">${FIL.map(([k,n])=>`<button data-a="ulfil" data-v="${k}" aria-pressed="${k===S.f}">${n}</button>`).join('')}</div><p class="fra pq" id="nult" role="status"></p><div class="ults" id="ults"></div></main>`; enche(); }
// abre o mundo das lendas e mostra os times
async function abrir(){ u.tela='ultra'; app.innerHTML='<header class="topo ultop"><h1>Ultraliga</h1></header><main class="pag"><p class="fra">Chamando as lendas…</p></main>'; try{ await u.ultra(); }catch(e){ console.warn('ultraliga',e); u.aviso('A Ultraliga não carregou. Verifique a internet.'); return u.tInicio(); } if (u.tela!=='ultra') return u.normal(); u.ui={}; S={f:'todos',o:'forca',q:''}; MC.preparar(); tTimes(); scrollTo(0,0); }

// ---------- um time ----------
const onze=(c,xi,fm)=>`<div class="campo ent">${u.linhas}${xi.map((id,k)=>{ if (id<0) return ''; const p=P(id), [,x,y]=MC.FORM[fm][k]; return `<span class="jg" style="left:${x}%;top:${y*.92+1.5}%">${foto(p,44)}<span>${esc(curto(p.n))}${u.cpt(id)}</span><em>${Math.round(p.o)}</em></span>`; }).join('')}</div>`;
function previa(i){ const c=C(i), t=T(i), r=MC.G.C.slice().sort((a,b)=>b.rep-a.rep).indexOf(c)+1, dif=r<=8?'Favorito: a diretoria quer título':r<=20?'Briga em cima':r<=36?'Meio de tabela':'Difícil: elenco abaixo da média';
  u.abrir(`<div class="dt">${escudo(c,64)}<div><h2>${esc(c.n)}</h2><p class="fra">${band(c.p)}${esc(nomePais(c.p))}</p></div>${u.X}</div><div class="fei"><p><b>${esc(t[10])}.</b> ${esc(t[11])}</p></div>${u.trio(c,72)}
  <dl class="fic"><div><dt>Força</dt><dd>${Math.round(c.rep)}, ${r}º da liga</dd></div><div><dt>Desafio</dt><dd>${dif}</dd></div><div><dt>Verba inicial</dt><dd>${din(u.cx(c.rep))}</dd></div><div><dt>Técnico</dt><dd>${esc(MC.VD.tecDe(i)||'Interino')}</dd></div><div><dt>Capitão</dt><dd>${esc(P(MC.capTime(c)).n)}</dd></div><div><dt>Estádio</dt><dd>${esc(MC.estadio(c))}<span class="fra pq">, ${br(MC.lugares(c))} lugares</span></dd></div><div><dt>Elenco</dt><dd>${c.e.length} jogadores</dd></div></dl>${u.verba(u.cx(c.rep))}
  <div><h3 style="margin-bottom:8px">Time titular, no ${u.esc(MC.TT.nome(c.fm))}</h3>${onze(c,MC.escalar(c.e,c.fm),c.fm)}</div><button class="bt p cheio fixo" data-a="assumir" data-v="${i}">Assumir ${esc(MC.art(c,'o'))}</button>`); }
// o que aquele time fez, na ficha e na tela do clube
const feito=c=>on()?`<section class="fei"><p><b>${esc(T(c.i)[10])}.</b> ${esc(T(c.i)[11])}</p></section>`:'';
// três uniformes do ano do time; tocar em um abre o desenho grande
function vitrine(c){ const H=UNI.historico({i:c.b}).find(e=>e.ano===c.ks), n=['Casa','Fora','Terceiro']; u.ui.uni=[0,1,2].map(t=>({c,k:UNI.kit(c,0,t),r:n[t]+' de '+c.era})); return `<section><h2>Uniformes de ${c.era}</h2><div class="kits tres">${n.map((x,t)=>`<button class="uni" data-a="uniforme" data-v="${t}">${camisa(c,{w:104,k:u.ui.uni[t].k,inteiro:1})}<span>${x}</span></button>`).join('')}</div><p class="fra pq" style="margin-top:6px">${H?`O titular é o de ${H.rot}.`:'Refeitos pelo jogo com as cores daquele ano.'} O time veste estes em todas as temporadas. Reserva que falta na base vem de um ano próximo.</p></section>`; }

// ---------- jogador ----------
const numero=p=>p.c>=0?UL.camisas(C(p.c))[p.i]:p.nu;
// linhas a mais na ficha: de que time ele é, quando nasceu de verdade e a camisa
function dados(p){ if (!on()) return ''; const n=numero(p); return `${UL.lenda(p)?`<div><dt>Época</dt><dd>${esc(p.og)}</dd></div>${p.nr?`<div><dt>Nasceu em</dt><dd>${p.nr}</dd></div>`:''}`:''}${n&&!(p.c>=0&&C(p.c).sel)?`<div><dt>Camisa</dt><dd>${n}</dd></div>`:''}`; }
const volta=p=>on()&&MC.G.renas?.[p.i]?'<p class="fra pq">Encerrou a carreira e voltou garoto, para jogar tudo de novo.</p>':'';
// onde ele está, nas listas: clube ou, para a lenda livre, de onde ela vem
const onde=p=>p.c>=0?esc(C(p.c).n):on()&&UL.lenda(p)?`${esc(p.og)}, sem clube`:'Sem clube';
const preco=p=>UL.taxa(p)||MC.valor(p), valor=p=>MC.valor(UL.taxa(p)?{...p,ce:MC.G.ano+3}:p);

// ---------- jogos que já aconteceram ----------
const TORN={E:['Copa dos Campeões','Liga dos Campeões',1993],L:['Libertadores'],I:['Copa Intercontinental'],M:['Mundial de Clubes'],F:['Copa do Mundo de Clubes'],S:['Supercopa da Europa'],C:['Recopa Europeia'],U:['Copa da Uefa','Liga Europa',2010],P:['Supercopa Sul-Americana'],R:['Recopa Sul-Americana'],A:['Copa Sul-Americana'],X:['Copa Mercosul'],K:['Copa Conmebol'],B:['Campeonato Brasileiro'],T:['Taça Brasil'],D:['Copa do Brasil'],G:['Copa da Inglaterra'],J:['Copa da Liga Inglesa'],Y:['Copa do Rei'],Z:['Copa da Itália'],Q:['Copa da Alemanha'],W:['Taça de Portugal']};
const torneio=h=>{ const t=TORN[h[0]]; return h[1]>=t[2]?t[1]:t[0]; };
// h: [torneio, ano, campeão, vice, placares do ponto de vista do campeão]
function duelo(j){ if (!on()) return ''; const r=UL.reedicao(j.h,j.a), l=UL.historia(j.h,j.a).slice().sort((x,y)=>y[1]-x[1]), a=C(j.h), b=C(j.a), ir=UL.irmaos(j.h,j.a), nA=l.filter(h=>h[2]===a.b).length, nB=l.length-nA, v=l.filter(h=>!r||!r.j.includes(h[1])); if (!r&&!l.length&&!ir) return '';
  return `<section class="dvr"><h3>${ir?'O mesmo clube, duas épocas':'Na vida real'}</h3>${r?`<p><b>${Cap(esc(r.j))}.</b> ${esc(r.t)}</p>`:ir?`<p>${Math.abs(a.era-b.era)} anos separam os dois times.</p>`:''}${l.length>1?`<p>${nA&&nB?`Os dois clubes já decidiram ${l.length} títulos: ${esc(a.nb)} ${nA}, ${esc(b.nb)} ${nB}.`:`Os dois clubes já decidiram ${l.length} títulos, e ${esc(MC.art({n:nA?a.nb:b.nb},'o'))} ganhou ${l.length===2?'os dois':'todos'}.`}</p>`:''}${v.length?`<ul class="lista">${v.slice(0,6).map(h=>`<li><b>${h[1]}, ${esc(torneio(h))}</b><span class="fra">${esc((h[2]===a.b?a:b).nb)} ${esc(h[4])}</span></li>`).join('')}</ul>`:''}${v.length>6?`<p class="fra pq">E mais ${v.length-6}, a primeira em ${v[v.length-1][1]}.</p>`:''}</section>`; }
function depois(m){ if (!on()) return ''; const r=UL.reedicao(m.t[0].c,m.t[1].c); if (!r) return ''; const v=m.pen?m.pen[0]-m.pen[1]:m.g[0]-m.g[1], w=v>0?m.t[0].c:v<0?m.t[1].c:-1; return `<section class="dvr"><h3>${w===r.v?'A história se repetiu':w<0?'Desta vez deu empate':'A história mudou'}</h3><p>${esc(r.t)}</p></section>`; }

// ---------- álbum: uma figurinha por adversário já vencido ----------
function album(){ const g=MC.G, a=g.alb||{}, l=g.C.filter(c=>c.i!==g.eu.c||a[c.i]||g.livre), n=l.filter(c=>a[c.i]).length; return `<section><div class="entre"><h2>Álbum da Ultraliga</h2><b class="nu">${n} de ${l.length}</b></div><p class="fra" style="margin:4px 0 14px">Cada time que você vence pela primeira vez cola uma figurinha aqui.</p><div class="ults alb">${l.sort((x,y)=>!!a[y.i]-!!a[x.i]||x.n.localeCompare(y.n,'pt')).map(c=>a[c.i]?`<button class="fgu" data-a="clube" data-v="${c.i}">${figurinha(c)}<b>${esc(c.nb)}</b><span class="fra pq">Vencido em ${a[c.i]}</span></button>`:`<button class="fgu" data-a="clube" data-v="${c.i}"><span class="fgc va"><b class="ano" aria-hidden="true">${c.era}</b></span><b>${esc(c.nb)}</b><span class="fra pq">Falta vencer</span></button>`).join('')}</div></section>`; }

const acoes={ ulfil:v=>{ S.f=v; S.q=''; $('#ulq').value=''; enche(); }, prevul:v=>previa(+v) };
const muda={ ulord:v=>{ S.o=v; enche(); } };
const digita=t=>{ S.q=t.value; enche(); };
return {on,abrir,tTimes,previa,feito,vitrine,dados,volta,onde,preco,valor,duelo,depois,album,numero,acoes,muda,digita};
};
