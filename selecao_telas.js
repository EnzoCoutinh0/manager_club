// Telas da seleção dentro da carreira: cartão no início, convites, grupos, troca entre clube e seleção e o histórico.
'use strict';
const TSELECAO = u => {
const {MC,$,esc,TM}=u, {SL,MU,PX}=MC, app=$('#app'), {Cap}=TM, CC=()=>SL.car(), S=()=>CC().sl, nm=sg=>esc(SL.nome(sg)), art=(sg,k)=>esc(SL.art(sg,k)), lista=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l[0]||'';
const band=(sg,w)=>u.bandCrest(SL.cod(sg),SL.nome(sg),w), q1=(n,a,b)=>`${n} ${n===1?a:b}`, prazo=()=>S().s&&CC().sem<=SL.SEM.limite;
// jogadores do seu clube que estão na Copa
function meusNaCopa(){ const g=CC(), c=SL.cop(); if (!c||g.livre) return []; return c.P.filter(p=>p.ci!=null&&g.P[p.ci]?.c===g.eu.c).map(p=>({p,t:c.C[p.c]})).sort((a,b)=>b.p.g-a.p.g||b.p.j-a.p.j||b.p.o-a.p.o); }
const linhaMeus=(l,sel)=>`<ul class="lista pq">${l.map(({p,t})=>`<li class="entre"><button class="nome lk" data-a="jog" data-v="${sel?p.i:p.ci}">${u.foto(p,32)}<span>${esc(p.n)}<br><span class="fra pq">${esc(t.n)}</span></span></button><span class="fra">${p.j?`${q1(p.j,'jogo','jogos')}${p.g?`, ${q1(p.g,'gol','gols')}`:''}`:'Não jogou'}</span></li>`).join('')}</ul>`;
const secMeus=()=>{ const l=meusNaCopa(); return l.length?`<section><h3>Seus jogadores na Copa</h3>${linhaMeus(l.slice(0,12),MC.naCopa())}</section>`:''; };

// ---------- troca entre clube e seleção ----------
function barra(){ if (!SL.naBarra()) return ''; const g=CC(), c=SL.cop(), n=MC.naCopa()?1:0, t=c.eu?c.C[c.eu.c]:null, cl=g.livre?null:g.C[g.eu.c], nv=x=>x.msgs.filter(m=>m.nv).length, bt=(k,ic,tx,q)=>`<button data-a="foco" data-v="${k}" aria-pressed="${n===k}">${ic}<span>${esc(tx)}</span>${n!==k&&q?`<i class="bol">${q}</i>`:''}</button>`; return `<div class="foco" role="group" aria-label="O que mostrar">${bt(0,cl?u.escudo(cl,26):'',cl?cl.n:'Sem clube',nv(g))}${bt(1,t?u.escudo(t,26):'',t?t.n:'Copa de '+c.a,t?nv(c):0)}</div>`; }
function focar(n){ SL.focar(n); u.ui={}; u.tema(); }
const foco=n=>{ u.pararCal(); u.fechar(); focar(n); if (MC.naCopa()&&MC.G.acabou) return TM.tFim(); u.ir('escritorio'); };

// ---------- cartão na tela inicial da carreira ----------
function cartao(){ const s=S(), g=CC(), c=g.cop; if (!s||s.fim&&g.sem>SL.P1+3) return ''; const {SEM}=SL, bt=(a,t,p,v='')=>`<button class="bt${p?' p':''}" data-a="${a}" data-v="${v}">${t}</button>`; let h,x,b;
  if (s.fim){ const p=g.sh[g.sh.length-1].pod[0]; h=`${Cap(esc(MU.art({n:p[0],sg:p[2]},'o')))} ${MU.genero(p[0]).length===2?'são':'é'} ${MU.campeaDe(p[0])} do mundo`; x=g.sn?`Você segue no comando ${art(g.sn.sg,'do')} até a Copa de ${g.sn.ate}.`:''; b=bt('foco','Ver a Copa',0,1); }
  else if (s.on){ const j=SL.jogo(); if (c.eu){ const t=SL.minhaSel(), viva=SL.com(c,()=>MU.vivo(t.i)), z=SL.com(c,()=>MU.proximo(t.i)); h=j?`Hoje tem ${esc(t.n)}`:viva?`${Cap(art(s.sg,'o'))} na Copa`:`${Cap(art(s.sg,'o'))} já ${SL.pl(s.sg)?'saíram':'saiu'} da Copa`; x=z?`${j?'Contra':'Próximo jogo contra'} ${esc(SL.com(c,()=>MC.art(c.C[z.h===t.i?z.a:z.h],'o')))}${j?'':', '+SL.com(c,()=>TM.dt(z.d))}.`:viva?'O próximo adversário sai quando a fase terminar.':'As ligas voltam depois da final.'; b=bt('foco',j?'Ir para o jogo':'Ir para a seleção',1,1); }
    else { const l=SL.com(c,()=>MU.jogos().filter(z=>z.x)), d=l.length?Math.max(...l.map(z=>z.d)):-1; h='A Copa está rolando'; x=l.filter(z=>z.d===d).slice(0,4).map(z=>`${esc(c.C[z.h].n)} ${z.x[0]} × ${z.x[1]} ${esc(c.C[z.a].n)}`).join('<br>')||'As ligas estão paradas até a final.'; b=bt('foco','Acompanhar a Copa',1,1); } }
  else if (s.sg&&c){ h=s.cv?`${Cap(art(s.sg,'o'))} com a lista pronta`:`Convoque os 26 ${art(s.sg,'do')}`; x=s.cv?`A Copa começa em ${SL.dataTx(SL.P0)}. Quem se machucar até lá é cortado.`:`O prazo é ${SL.dataTx(SL.P0-1,6)}.`; b=s.cv?bt('foco','Ver a seleção',1,1)+bt('convocarsel','Mudar a lista'):bt('convocarsel','Convocar agora',1); }
  else if (s.sg){ const q=SL.doGrupo(s.sg); h=`Você dirige ${art(s.sg,'o')}`; x=`Grupo ${q.l}, com ${lista(q.op.map(t=>nm(t[0])))}. A convocação é em ${SL.dataTx(SEM.lista)}.`; b=bt('gruposc','Ver os grupos'); }
  else if (s.inv?.length){ h=s.inv.length>1?`${s.inv.length} seleções querem você`:'Uma seleção quer você'; x=`<span class="lin" style="gap:10px">${s.inv.map(sg=>band(sg,40)).join('')}</span>`; b=bt('convites',s.inv.length>1?'Ver os convites':'Ver o convite',1)+bt('gruposc','Ver os grupos'); }
  else if (!s.cvd){ h='Grupos sorteados'; x=`As seleções escolhem os técnicos em ${SL.dataTx(SEM.convites)}.`; b=bt('gruposc','Ver os grupos'); }
  else if (s.cd?.length){ h=`Esperando resposta ${art(s.cd[0][0],'do')}`; x='A federação responde em alguns dias.'; b=bt('gruposc','Ver os grupos'); }
  else { h=prazo()&&(s.nc||0)<2?'Ainda dá para dirigir uma seleção':'Sem seleção desta vez'; x=prazo()&&(s.nc||0)<2?'Escolha uma nos grupos e ofereça o seu trabalho.':`A Copa começa em ${SL.dataTx(SL.P0)}, e você acompanha os jogos por aqui.`; b=bt('gruposc','Ver os grupos'); }
  return `<section class="cpc">${CARTAZ.svg(s.a,1)}<div><p class="fra pq">Copa do Mundo de ${s.a}</p><h2>${h}</h2><p>${x}</p><div class="lin">${b}</div></div></section>`; }

// ---------- convites ----------
const topo=(t,x)=>`<header class="topo"><div class="entre"><h1>${t}</h1><button class="bt" data-a="ir" data-v="escritorio">Voltar</button></div>${x?`<p style="margin-top:8px;max-width:62ch">${x}</p>`:''}</header>`;
let pool=null, poolD=-1; const gente=sg=>{ const g=CC(), d=g.ano*400+g.sem; if (poolD!==d){ pool=PX.daCarreira(g); poolD=d; } return (pool.get(MC.D.paises.indexOf(SL.cod(sg)))||[]).slice().sort((a,b)=>b.o-a.o); };
const craques=(sg,n)=>`<div class="figs">${gente(sg).slice(0,n).map(q=>`<button data-a="jog" data-v="${q.ci}">${u.foto({...q,i:q.ci,c:-1},64)}<b>${esc(u.curto(q.n))}</b><span class="fra pq">${MC.POS[q.p[0]]}, ${Math.round(q.o)}</span></button>`).join('')}</div>`;
const ficha1=sg=>{ const q=SL.doGrupo(sg); return `<dl class="fic"><div><dt>Força</dt><dd>${Math.round(SL.forcaDe(sg))}</dd></div><div><dt>Meta</dt><dd>${Cap(SL.meta(sg))}</dd></div><div><dt>Grupo ${q.l}</dt><dd>${lista(q.op.map(t=>nm(t[0])))}</dd></div></dl>`; };
function tConvites(){ const s=S(); if (!s?.inv?.length||s.sg) return u.ir('escritorio'); u.fechar(); u.tela='convites'; app.innerHTML=`${topo('Convites para a Copa','Você dirige a seleção só durante a Copa, com as ligas paradas, e continua no clube. Se cumprir a meta, fica no cargo até a próxima.')}<main class="pag"><div class="cnvs">${s.inv.map(sg=>`<section>${band(sg,64)}<h2>${nm(sg)}</h2>${ficha1(sg)}${craques(sg,4)}<button class="bt p cheio" data-a="aceitarsel" data-v="${sg}">Dirigir ${art(sg,'o')}</button></section>`).join('')}</div><div class="lin"><button class="bt" data-a="gruposc">Me oferecer a outra seleção</button><button class="bt x" data-a="recusarsel">Recusar e ficar só no clube</button></div></main>`; scrollTo(0,0); }
function tGrupos(){ const s=S(); if (!s) return u.ir('escritorio'); if (CC().cop) { foco(1); return u.ir('competicoes'); } u.fechar(); u.tela='gruposc'; const cs=SL.casa(), pode=!s.sg&&s.cvd&&prazo()&&(s.nc||0)<2; app.innerHTML=`${topo('Copa de '+s.a,`Sede: ${esc(s.s)}. ${pode?`Toque em uma seleção para ver o time e se oferecer como técnico. Você tem ${2-(s.nc||0)} ${s.nc?'tentativa':'tentativas'} até ${SL.dataTx(SL.SEM.limite,6)}.`:'O número é a força de cada seleção com os jogadores de hoje.'}`)}<main class="pag"><div class="gses">${s.gr.map((g,i)=>`<section class="gse"><h3>Grupo ${'ABCDEFGHIJKL'[i]}</h3>${g.map(t=>`<button data-a="veselecao" data-v="${t[0]}"${t[0]===s.sg||t[0]===cs?' class="eu"':''}>${band(t[0],38)}<span>${nm(t[0])}<br><span class="fra pq">${t[0]===s.sg?'Sua seleção':t[2]?'Sede':t[3]?'Veio da repescagem':'Pelas eliminatórias'}</span></span><b class="nu">${Math.round(t[1])}</b></button>`).join('')}</section>`).join('')}</div></main>`; scrollTo(0,0); }
const chance=q=>q>.66?'alta':q>.33?'média':q>.12?'baixa':'muito baixa';
function verSelecao(sg){ const s=S(), inv=s.inv?.includes(sg), esp=s.cd?.some(c=>c[0]===sg), pode=!s.sg&&s.cvd&&prazo()&&(s.nc||0)<2&&!esp; u.abrir(`<div class="dt">${band(sg,64)}<div><h2>${nm(sg)}</h2><p class="fra">Copa do Mundo de ${s.a}</p></div>${u.X}</div>${ficha1(sg)}<div><h3 style="margin-bottom:8px">Destaques</h3>${craques(sg,8)}</div>${s.sg===sg?'<p><b>É a sua seleção.</b></p>':inv?`<button class="bt p cheio" data-a="aceitarsel" data-v="${sg}">Aceitar o convite ${art(sg,'do')}</button>`:esp?'<p class="fra">Esperando a resposta da federação.</p>':pode?`<p>Chance ${chance(SL.quer(sg))}. Conta a sua reputação (${Math.round(CC().eu.rep)}) contra a força da seleção. A resposta vem em 4 dias.</p><button class="bt p cheio" data-a="oferecersel" data-v="${sg}">Me oferecer para dirigir ${art(sg,'o')}</button>`:''}`); }

// ---------- convocação ----------
function convocar(){ SL.focar(1); u.ui={}; u.tema(); TM.tConvocar(SL.minhaSel().i,()=>{ u.salvar(true); foco(1); u.aviso('Lista enviada à FIFA.'); }); }

// ---------- seção na página da carreira ----------
const pos1=e=>e.v===4?'Campeão':e.f;
function historico(){ const g=CC(), l=(g.sh||[]).slice().reverse(); return !l.length?'':`<section><h3>Copas do Mundo na sua carreira</h3><table class="hcop"><thead><tr><th>Ano</th><th>Campeão</th><th>Sua seleção</th></tr></thead>${l.map(h=>`<tr><td>${h.a}</td><td><span class="ln">${u.bandC(h.pod[0][1])} ${esc(h.pod[0][0])}</span></td><td>${h.eu?`<span class="ln">${u.bandC(SL.cod(h.eu.sg))} ${nm(h.eu.sg)}</span><br><span class="fra pq">${esc(pos1(h.eu))}, ${q1(h.eu.vi,'vitória','vitórias')} em ${q1(h.eu.j,'jogo','jogos')}</span>`:'<span class="fra">Nenhuma</span>'}</td></tr>`).join('')}</table></section>`; }
function carreira(){ const g=CC(), n=g.sn; if (!MU.B) return ''; return `${n?`<section><h2>Seleção</h2><div class="nome" style="margin:8px 0">${band(n.sg,46)}<span><b>${Cap(art(n.sg,'o'))}</b><br><span class="fra pq">Contrato até a Copa de ${n.ate}</span></span></div><button class="bt" data-a="sairsel">Deixar a seleção</button></section>`:''}${historico()}`; }

const acoes={ foco:v=>foco(+v), convites:tConvites, gruposc:tGrupos, veselecao:verSelecao, convocarsel:convocar,
  aceitarsel:v=>{ if (!SL.aceitar(v)) return; u.fechar(); u.salvar(true); u.ir('escritorio'); u.aviso(`Você é o técnico ${SL.art(v,'do')}.`); },
  recusarsel:()=>{ SL.recusar(); u.salvar(); u.ir('escritorio'); u.aviso('Convites recusados.'); },
  oferecersel:v=>{ if (!SL.oferecer(v)) return; u.fechar(); u.salvar(); u.ir('escritorio'); u.aviso('Pedido enviado. A resposta vem em 4 dias.'); },
  sairsel:()=>u.confirma(`Deixar ${SL.art(CC().sn.sg,'o')}?`,'A federação procura outro técnico, e você pode receber novos convites na próxima Copa.','sairsel2','','Deixar a seleção'), sairsel2:()=>{ SL.sair(); u.fechar(); u.salvar(); u.re(); },
  msgsel:()=>{ const s=S(); if (!s) return; if (CC().cop) return s.sg&&!s.cv?convocar():foco(1); s.inv?.length&&!s.sg?tConvites():tGrupos(); } };
// botão da mensagem, enquanto ainda serve para alguma coisa
const btMsg=m=>{ const s=S(); if (!s||m.a!==s.a) return ''; const c=CC().cop, t=c?s.sg&&!s.cv?'Convocar os 26':s.on||s.cv||!s.sg?'Abrir a Copa':'':s.inv?.length&&!s.sg?'Ver os convites':'Ver os grupos'; return t?`<div><button class="lk" data-a="msgsel">${t}</button></div>`:''; };
return {barra,focar,foco,cartao,secMeus,meusNaCopa,linhaMeus,carreira,historico,btMsg,acoes};
};
if (typeof module!=='undefined') module.exports=TSELECAO;
