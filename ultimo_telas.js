// Telas do último dia da janela: a sala com o relógio, a sua mesa, o plantão de notícias e o balanço depois da meia-noite.
'use strict';
const TULTIMO=u=>{
const {MC,$,G,C,P,esc,din,foto,escudo}=u, U=MC.UD, HORAS=U.FIM-U.INI, calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let anda=null, vistas=0, cena=null; // anda: relógio correndo sozinho. vistas: até que notícia a pessoa já viu
const aberto=()=>U.hoje(), noDia=()=>U.noDia();
const chip=(x,cl='')=>`<span class="udz ${cl}">${x}</span>`;
const meus=()=>{ const g=G(), d=U.doDia(); return {of:g.msgs.filter(m=>m.of&&!m.ok&&P(m.p).c===g.eu.c), pd:Object.keys(g.pend).map(i=>[+i,g.pend[i]]), op:d.op.filter(o=>!o.f), at:d.ex.filter(q=>U.podeAtr(q))}; };
const prazo=h=>{ const f=(h||U.FIM)-U.h(); return chip(h>=U.FIM||!h?'Até a meia-noite':`Até as ${h}h`,f<=1?'ja':''); };

// ---------- a sala ----------
const DIR=()=>'Diretor de futebol';
function falaDir(){ const d=U.doDia(), m=meus(), h=d.h, nv=d.ev.filter(e=>e.h===h), n=t=>nv.find(e=>e.t===t), nome=e=>P(e.p)?.n; let e;
  if (d.fim) return d.res.nota>=7?'Fechou. Fizemos uma bela janela.':d.res.nota>=5?'Fechou. É com esse grupo que a gente vai.':'Fechou. A torcida vai cobrar.';
  if ((e=nv.find(e=>e.t==='rs'&&/^Proposta aceita/.test(e.x)))) return `Aceitaram! Agora falta ${nome(e)}.`; if ((e=n('rs'))) return `Resposta sobre ${nome(e)}. Veja na mesa.`; if ((e=n('of'))) return `Tem proposta por ${nome(e)}. O que a gente faz?`;
  if ((e=n('op'))) return e.k==='e'?`Dá para trazer ${nome(e)} por empréstimo.`:`Baixaram o preço: ${nome(e)}.`; if ((e=m.at.find(q=>nv.some(z=>z.p===q.p)))) return `Se correr, dá para atravessar e trazer ${P(e.p).n}.`;
  return h===U.INI?'Bom dia. O telefone vai tocar o dia todo.':h>=23?'Última hora. É agora ou só na próxima janela.':h>=20?'O mercado enlouqueceu lá fora.':h>=17?'Está escurecendo e ainda tem coisa para acontecer.':h===13?'Almoço na mesa mesmo. Ninguém sai daqui.':'Por enquanto, nada para nós.'; }
function dados(){ const t=u.doTime(), c=t.c, d=U.doDia(); return {c,tec:t.tec,tecn:G().eu.n,p:null,nome:'',tipo:'ultimo',emp:u.gente('direcao'+c.n,'terno',c.k[0]),empn:DIR(),ato:'conversa',pac:4,diz:falaDir(),quem:'a',fala:4.5,hora:d.h,fim:!!d.fim,tela:painelTV()}; }
const painelTV=()=>{ const d=U.doDia(); return [d.fim?'JANELA FECHADA':'ÚLTIMO DIA',`${d.n} NEGÓCIOS HOJE`,din(d.v).toUpperCase()]; };
function mudaCena(){ const d=U.doDia(); CENAS.muda('mesa',{hora:d.h,fim:!!d.fim,tela:painelTV(),diz:falaDir(),quem:'a',fala:4.5,novo:0}); }

// ---------- relógio ----------
const digs=h=>String(h%24).padStart(2,'0');
function relogio(h,de){ const a=digs(h), b=de==null?a:digs(de); return `<div class="udr" role="timer" aria-label="${h>=24?'Meia-noite':h+' horas'}"><b${a[0]!==b[0]?' class="vira"':''}>${a[0]}</b><b${a[1]!==b[1]?' class="vira"':''}>${a[1]}</b><i aria-hidden="true">:</i><b${de!=null?' class="vira"':''}>0</b><b${de!=null?' class="vira"':''}>0</b></div>`; }
const falta=h=>h>=24?'A janela fechou':h===23?'Falta 1 hora':`Faltam ${24-h} horas`;
function barra(){ const d=U.doDia(), m=new Set(d.ev.filter(e=>/^(me|at)$/.test(e.t)).map(e=>e.h)); return `<div class="udb" aria-hidden="true">${Array.from({length:HORAS},(_,i)=>{ const h=U.INI+i+1; return `<i class="${h<=d.h?'foi':''}${h===d.h?' ag':''}${m.has(h-1)||h===24&&m.has(24)?' meu':''}"></i>`; }).join('')}</div>`; }

// ---------- sua mesa ----------
const quem=(i,sub)=>{ const p=P(i); return `<button class="nome lk" data-a="jog" data-v="${i}">${foto(p,48)}<span>${esc(p.n)}<br><span class="fra pq">${sub??`${esc(u.POSN[p.p[0]])}, ${MC.idade(p)} anos, força ${Math.round(p.o)}`}</span></span></button>`; };
const cartao=(i,cab,tx,bt,sub)=>`<article class="udc"><div class="entre">${quem(i,sub)}${cab}</div><p>${tx}</p><div class="lin">${bt}</div></article>`;
function cOf(m){ return cartao(m.p,prazo(m.ate),`${esc(MC.Art(C(m.cl),'o'))} oferece <b>${din(m.v)}</b>. O valor de mercado é ${din(MC.valor(P(m.p)))}.${m.rv?` E ${Math.round(m.rv*100)}% de uma venda futura.`:''}`,`<button class="bt p" data-a="oferta" data-v="${m.id}" data-r="sim">Vender por ${din(m.v)}</button><button class="bt" data-a="negvenda" data-v="${m.id}">Negociar</button><button class="bt" data-a="oferta" data-v="${m.id}" data-r="nao">Recusar</button>`); }
function cPd([i,q]){ const p=P(i), c=C(p.c), riv=q.riv!=null?C(q.riv):null; return cartao(i,prazo(q.lh),q.st==='espera'?`Proposta de <b>${din(q.v)}</b> enviada ${esc(MC.art(c,'ao'))}. A resposta chega na próxima hora.`:q.st==='contra'?`${esc(MC.Art(c,'o'))} pede <b>${din(q.v2)}</b>.${riv?` ${esc(MC.Art(riv,'o'))} também quer.`:''}`:`${esc(MC.Art(c,'o'))} aceitou <b>${din(q.v)}</b>. Falta acertar com o jogador.${riv?` ${esc(MC.Art(riv,'o'))} está logo atrás.`:''}`,u.botoesPend(i,q).replace(/^<div class="lin">|<\/div>$/g,'')); }
function cOp(o){ const p=P(o.p), c=C(o.de), semV=o.v>G().cx; return cartao(o.p,prazo(o.ate),o.t==='e'?`${esc(MC.Art(c,'o'))} empresta até o fim do ano ${o.v?`por <b>${din(o.v)}</b>`:'<b>de graça</b>'}. Salário de ${din(MC.salario(p))} por mês.`:`${esc(MC.Art(c,'o'))} precisa vender hoje: de <s>${din(o.v0)}</s> por <b>${din(o.v)}</b>.`,`<button class="bt p" data-a="udop" data-v="${o.id}"${semV?' disabled':''}>${o.t==='e'?'Trazer emprestado':`Levar por ${din(o.v)}`}</button>${semV?'<span class="fra pq">Falta caixa</span>':''}`); }
function cAt(q){ const c=C(q.c); return cartao(q.p,prazo(Math.min(U.FIM,q.h)),`${q.e?`Está fazendo exames ${esc(MC.art(c,'no'))}`:`Está conversando com ${esc(MC.art(c,'o'))}`}${q.v?` por ${din(q.v)}`:''}. ${esc(MC.Art(C(q.de),'o'))} ouve quem pagar mais.`,`<button class="bt p" data-a="udat" data-v="${q.id}">Atravessar por ${din(U.precoAtr(q))}</button>`); }
function mesa(){ const m=meus(), g=G(), bl=(t,l,f)=>l.length?`<h3>${t}</h3>${l.map(f).join('')}`:'', n=m.of.length+m.pd.length+m.op.length+m.at.length;
  return `<div class="entre"><h2>Sua mesa</h2><span class="fra pq">Caixa: <b>${din(g.cx)}</b></span></div>${MC.banido()?`<p class="fra">O clube está sob transfer ban ${MC.banTx()}. Hoje você só pode vender.</p>`:''}${n?bl('Querem os seus jogadores',m.of,cOf)+bl('Suas negociações',m.pd,cPd)+bl('Oportunidades de hoje',m.op,cOp)+bl('Dá para atravessar',m.at,cAt):'<p class="fra">Nada na mesa agora. Avance o relógio, procure um reforço no mercado ou coloque alguém à venda no elenco.</p>'}<div class="lin udl"><button class="lk" data-a="ir" data-v="mercado">Procurar no mercado</button><button class="lk" data-a="ir" data-v="elenco">Ver o meu elenco</button></div>`; }

// ---------- plantão ----------
const TAG={ru:'Boato',ex:'Exames',fx:'Fechado',ca:'Caiu',vi:'Virada',rp:'Caiu',nt:'Não deu',of:'Proposta',ds:'Desistiu',at:'Atravessou',rs:'Resposta',me:'Fechado',op:'Oportunidade'}, COR={fx:'bom',me:'bom',ca:'mau',rp:'mau',nt:'mau',ds:'mau',vi:'vir',at:'vir'};
const meuEv=e=>{ const c=G().eu.c; return /^(of|ds|rs|me|op|at)$/.test(e.t)||e.a===c||e.b===c; }, daLiga=e=>{ const l=MC.meu().l; return meuEv(e)||e.t==='cu'&&C(e.b)?.l===l||e.t!=='cu'&&[e.a,e.b].some(i=>i>=0&&C(i).l===l); };
const FIL=[['','Tudo',()=>true],['l','Minha liga',daLiga],['m','Meu clube',meuEv]];
function linha(e,novo,k){ const p=e.p!=null?P(e.p):null, c=C(/^(of|ds|op)$/.test(e.t)?(e.t==='op'?e.a:e.b):e.b); return `<li class="${meuEv(e)?'meu ':''}${novo?'novo':''}"${novo?` style="--k:${Math.min(k,9)}"`:''}><span class="udf">${p?foto(p,40):c?escudo(c,34):'<i class="ud0"></i>'}${p&&c?`<span>${escudo(c,20)}</span>`:''}</span><p>${TAG[e.t]?`<b class="${COR[e.t]||''}">${TAG[e.t]}</b> `:''}${esc(MC.tx(U.texto(e)))}</p></li>`; }
function plantao(){ const d=U.doDia(), g=u.ui, f=FIL.find(x=>x[0]===(g.udf||''))||FIL[0], l=d.ev.filter(f[2]), hs=[...new Set(l.map(e=>e.h))], ver=g.udt?hs:hs.slice(0,4); let k=0;
  return `<div class="entre"><h2>Plantão</h2><div class="seg udg" role="group" aria-label="Mostrar no plantão">${FIL.map(([v,n])=>`<button data-a="udfil" data-v="${v}" aria-pressed="${(g.udf||'')===v}">${n}</button>`).join('')}</div></div>${ver.map(h=>`<section class="udq"><h3>${h>=24?'Meia-noite':h+'h'}</h3><ul>${l.filter(e=>e.h===h).map(e=>linha(e,e.id>vistas,k++)).join('')}</ul></section>`).join('')||`<p class="fra">Nada ${f[0]==='m'?'sobre o seu clube':'aqui'} até agora.</p>`}${hs.length>ver.length?'<button class="bt" data-a="udtudo">Ver desde as 10h</button>':''}`; }

// ---------- balanço ----------
function lista(l,sinal){ return `<ul class="udi">${l.map(([n,c,v,i,emp])=>{ const p=i>=0?P(i):null; return `<li>${p?foto(p,40):''}<span><b>${esc(n)}</b><br><span class="fra pq">${sinal<0?'para':'de'} ${esc(c)}${emp?', por empréstimo':''}</span></span><b class="${sinal>0?'':'bom'}">${v?din(v):'Sem custo'}</b></li>`; }).join('')}</ul>`; }
// o resto da correspondência do clube continua aqui embaixo
function correio(){ const l=G().msgs.filter(m=>!m.of&&m.t!=='nego'&&!(m.ng!=null&&!m.ok)).slice(-4).reverse(); return l.length?`<section><h2>Mensagens</h2>${l.map(m=>u.cartaMsg(m)).join('')}</section>`:''; }
function balanco(){ const d=U.doDia(), r=d.res, mx=d.mx, n=r.nota.toLocaleString('pt-BR',{minimumFractionDigits:1}); return `<section class="udn"><div class="udw"><b>${n}</b><span>nota da torcida</span></div><div><h2>Balanço da janela</h2><p>${U.NOTA(r.nota)}</p><p class="fra">${r.sd===0?'O clube não ganhou nem gastou':r.sd>0?`O clube ganhou ${din(r.sd)}`:`O clube gastou ${din(-r.sd)}`} nesta janela e termina com ${din(G().cx)} em caixa.</p></div></section>
  <div class="udv"><section><h3>Chegaram${r.en.length?` (${r.en.length})`:''}</h3>${r.en.length?lista(r.en,1):'<p class="fra">Ninguém.</p>'}</section><section><h3>Saíram${r.sa.length?` (${r.sa.length})`:''}</h3>${r.sa.length?lista(r.sa,-1):'<p class="fra">Ninguém.</p>'}</section></div>
  ${mx?`<section><h3>O maior negócio do dia</h3><div class="udm">${quem(mx.p,`${mx.a>=0?esc(C(mx.a).n)+' para ':''}${esc(C(mx.b).n)}`)}<b>${din(mx.v)}</b></div></section>`:''}`; }

// ---------- a tela ----------
function topo(de){ const d=U.doDia(), h=d.h; return `${relogio(h,de)}<div class="udx"><b>${d.fim?'Janela fechada':'Último dia da janela'}</b><span>${h>=24?'':falta(h)+'. '}${d.n.toLocaleString('pt-BR')} negócio${d.n===1?'':'s'} no mundo hoje, ${din(d.v)}.</span></div>`; }
function botoes(){ const d=U.doDia(); return d.fim?'<button class="bt p" data-a="avancar" id="bav">Seguir em frente</button>':anda?'<button class="bt p" data-a="udpara">Parar o relógio</button>':`<button class="bt p" data-a="udhora">Avançar 1 hora</button><button class="bt" data-a="udcorre">Até ter novidade</button><button class="lk" data-a="udfim"><span>Ir para a <span class="udsq">meia-noite</span></span></button>`; }
function tela(de){ const novo=!U.doDia(); if (novo) U.abre(); const d=U.doDia(); if (novo) u.salvar(); const k=G().eu.c+'.'+d.k, velha=cena===k?$('#udcena>.cn'):null; cena=k;
  u.moldura(`<section class="ud${d.h>=18?' noite':''}"><div class="udcn" id="udcena">${velha?'':CENAS.tela('mesa',dados(),'O treinador e o diretor de futebol na sala do clube, com o relógio correndo no último dia da janela.')}</div><div class="udt">${topo(de)}</div>${barra()}<div class="udp">${botoes()}</div></section><div class="duas uds"><div><section id="udmesa">${d.fim?balanco():mesa()}</section>${correio()}</div><div><section class="udl2" id="udplan">${plantao()}</section></div></div>`);
  if (velha){ $('#udcena').append(velha); } if (de!=null||novo) mudaCena(); vistas=d.ev[0]?.id??0; G().msgs.forEach(m=>m.nv=0); }
function para(){ clearInterval(anda); anda=null; }
// o que faz o relógio parar sozinho: qualquer coisa que peça uma decisão sua
const novidade=h=>U.doDia().ev.some(e=>e.h===h&&/^(of|rs|op)$/.test(e.t))||U.doDia().ex.some(q=>q.h===h+1&&U.podeAtr(q)&&U.doDia().ev.some(e=>e.h===h&&e.p===q.p));
function hora(){ if (!aberto()) return; const de=U.h(); U.hora(); const d=U.doDia(); tela(de); u.salvar(); SOM.sinal(d.fim?'sino':novidade(d.h)?'fone':'tique'); if (d.fim){ para(); scrollTo({top:0,behavior:calmo()?'auto':'smooth'}); } return d; }
const acoes={ udhora:()=>{ para(); hora(); },
  udcorre:()=>{ para(); anda=setInterval(()=>{ if (!noDia()||!$('#udcena')||$('dialog[open]')){ para(); return; } hora(); const d=U.doDia(); if (d.fim||novidade(d.h)){ para(); if ($('#udcena')) $('.udp').innerHTML=botoes(); } },calmo()?700:1150); $('.udp').innerHTML=botoes(); },
  udpara:()=>{ para(); u.re(); }, udfim:()=>{ para(); const m=meus(), n=m.of.length+m.pd.length; u.confirma('Ir para a meia-noite?',n?`Você tem ${n} assunto${n>1?'s':''} na mesa. Tudo o que não for resolvido cai quando a janela fechar.`:'O dia passa de uma vez e a janela fecha.','udfim2','','Ir para a meia-noite'); }, udfim2:()=>{ u.fechar(); const de=U.h(); U.corre(); tela(de); u.salvar(); SOM.sinal('sino'); scrollTo(0,0); },
  udfil:v=>{ u.ui.udf=v; $('#udplan').innerHTML=plantao(); }, udtudo:()=>{ u.ui.udt=1; $('#udplan').innerHTML=plantao(); },
  udop:v=>{ const r=U.aceita(+v); segue(r); }, udat:v=>{ const r=U.atravessa(+v); segue(r); } };
function segue(r){ if (r.r==='nao'){ u.aviso(r.x); return u.re(); } u.salvar(); u.re(); if (r.r==='emp') return u.apresenta(P(r.p),{emp:1}); u.negociar(r.p); }
return {tela,hora,acoes,aberto,noDia,para,get andando(){ return !!anda; }};
};
if (typeof module!=='undefined') module.exports=TULTIMO;
