// Telas da partida pela internet: quem está aqui agora, a sala com os dois times e as regras, o começo do jogo e a volta para a sala.
// A escolha de time, a escalação e o resultado são os da partida rápida (amistoso_telas.js), usados aqui com os dados da sala.
'use strict';
const TREDE = u => {
const {MC,$,C,esc,aviso,TA}=u, app=$('#app');
const DUR=[[240,'4 minutos'],[360,'6 minutos'],[600,'10 minutos'],[900,'15 minutos']];
// S e F: o que a partida rápida guarda (os dois times, as regras e as fichas). S.eu: 0 para quem criou a sala, que manda o jogo, e 1 para quem entrou
// D: o time do outro lado, já conferido; meu: o meu, do jeito que foi enviado
let S=null, F=[null,null], D=null, meu=null, meuTx='', opTx='', visto='', lig='', lento=false, ped=0, indo=false;
// quer: o conteúdo que eu confirmei (times e regras). Mudou qualquer coisa, precisa confirmar de novo. nj: número do jogo na sala; jn: o último que começou aqui
let quer='', okP=null, dele=false, nj=1, jn=0, naoP=0;
const nome=()=>REDE.nome, apelido=()=>REDE.tx(u.ler('apelido')??u.tecnico(),18), eu0=()=>S?.eu===0;

// ---------- quem está aqui ----------
async function abrir(){ const k=++ped; if (REDE.sala) REDE.sair(); limpaSala(); u.tela='rede'; lig=REDE.on?'ok':'abrindo'; lento=false; indo=false; lista(); scrollTo(0,0);
  const t=setTimeout(()=>{ if (k===ped&&lig==='abrindo'){ lento=true; pintaGente(); } },12000);
  TA.carregar().catch(e=>{ console.warn('times',e); if (k===ped&&u.tela==='rede'){ aviso('Os times não carregaram. Verifique a internet.'); u.tInicio(); } });
  let ok=false; try{ ok=await REDE.conectar(apelido(),evento); }catch(e){ console.warn('sala',e?.code||e); } clearTimeout(t); if (k!==ped) return; lig=ok?'ok':'sem'; if (u.tela==='rede') pintaGente(); }
function limpaSala(){ TA.modo(null); S=null; F=[null,null]; D=meu=null; meuTx=opTx=visto=quer=''; okP=null; dele=false; nj=1; jn=naoP=0; }
// como a outra pessoa chega até aqui depende de onde o jogo está aberto, então quem liga os aparelhos traz a explicação
const COMO=self.NUVEM?.convite||'<p>Os dois abrem este mesmo jogo e entram em Contra um amigo ao mesmo tempo.</p>';
function lista(){ app.innerHTML=`<header class="topo rap"><div class="entre"><h1>Contra um amigo</h1><button class="bt" data-a="inicio">Voltar</button></div><p>Uma partida entre dois aparelhos, cada um dirigindo o seu time.</p></header><main class="pag"><div class="ored"><section><label>Seu apelido<input id="oap" data-q="apelido" maxlength="18" autocomplete="off" placeholder="Como você aparece para os outros" value="${esc(apelido())}"></label><button class="bt p" data-a="oncria" id="oncria" disabled>Criar uma sala</button><p class="fra pq">Quem cria a sala escolhe as regras e joga em casa.</p></section><section><h2>Quem está aqui agora</h2><div id="ogente" aria-live="polite"></div></section><section class="ocomo"><h2>Como chamar alguém</h2>${COMO}</section></div></main>`; pintaGente(); }
const EST={livre:'Ainda sem sala',sala:'Esperando alguém entrar',jogo:'Já está em uma partida'};
const linhas=l=>`<ul class="ogen">${l.map(p=>`<li><span><b>${esc(p.n)}</b><small>${EST[p.e]}${p.eu?', com a sua conta em outro aparelho':''}</small></span>${p.e==='sala'&&p.s?`<button class="bt p" data-a="onentra" data-v="${p.s}"${indo?' disabled':''}>Entrar</button>`:''}</li>`).join('')}</ul>`;
let gTx=''; function pintaGente(){ const e=$('#ogente'); if (!e) return; const b=$('#oncria'); if (b){ b.disabled=lig!=='ok'||indo; b.textContent=indo?'Abrindo a sala…':'Criar uma sala'; } const l=lig==='ok'?REDE.gente().sort((a,b)=>(b.e==='sala')-(a.e==='sala')||a.n.localeCompare(b.n,'pt')):[];
  const h=lig==='abrindo'?`<p class="fra">${lento?'Ainda procurando. Às vezes leva até um minuto.':'Procurando quem está com o jogo aberto…'}</p>`:lig==='sem'?'<p>Este aparelho não conseguiu falar com os outros. Confira se você entrou na sua conta e se a internet está funcionando.</p><button class="bt" data-a="amigo">Tentar de novo</button>':l.length?linhas(l):`<p class="fra">${S?'Ninguém mais está com o jogo aberto nesta tela.':'Só você, por enquanto. Quando alguém entrar em Contra um amigo, o nome aparece aqui.'}</p>`; if (h!==gTx||!e.firstChild){ gTx=h; e.innerHTML=h; } }
let ta=0; function digita(t){ const v=t.value; u.gravar('apelido',v); clearTimeout(ta); ta=setTimeout(()=>{ if (REDE.on) REDE.rebatiza(v); },500); }

// ---------- entrar e sair da sala ----------
async function entrar(cod){ if (indo||lig!=='ok') return; if (REDE.sala){ REDE.sair(); limpaSala(); lista(); } indo=true; pintaGente(); const k=++ped; let ok=false; try{ await TA.carregar(); if (k===ped) ok=cod?REDE.juntar(cod):REDE.criar(); }catch(e){ console.warn('sala',e?.code||e); } indo=false; if (k!==ped) return; if (!ok){ aviso('A sala não abriu. Tente de novo.'); if (u.tela==='rede') pintaGente(); return; }
  const g=guardado(); S={t:[null,null],eu:cod?1:0,emp:g.emp??2,neu:g.neu??0,ig:g.ig??0,dur:g.dur??360,cl:g.cl??'sorte',kt:[0,0],fm:null,ix:null}; F=[null,null]; let f=null; try{ f=g.t&&TA.tirar(g.t); }catch(e){ console.warn(e); } if (!f){ g.t=TA.sortear()[0]; g.kt=0; g.fm=null; f=TA.tirar(g.t); } F[S.eu]=f; S.t[S.eu]=g.t; S.kt[S.eu]=REDE.int(g.kt,0,2); S.fm=MC.FORM[g.fm]?g.fm:null;
  TA.modo({S,F,guarda:mudei,tela,botoes,get dele(){ return D; }}); REDE.publica({w:'sala',h:document.hidden?1:null}); tela(); scrollTo(0,0); if (cod) setTimeout(()=>{ if (k===ped&&!REDE.par) fora('Essa sala não existe mais.'); },8000); }
const guardado=()=>{ try{ return JSON.parse(u.ler('amigo')||'{}')||{}; }catch{ return {}; } };
function fora(t){ if (u.tela==='campo'||u.tela==='pos') return; u.fechar(); abrir(); if (t) aviso(t); }

// ---------- o que chega da sala ----------
function evento(t,x){ if (t==='gente') return pintaGente(); if (t==='caiu'){ const s=!!S; lig='sem'; if (u.tela==='campo'||u.tela==='pos') return botoesJa(); if (s||u.tela==='rede'){ u.fechar(); ped++; limpaSala(); u.tela='rede'; lista(); } return aviso('A ligação com os outros aparelhos caiu.'); } if (t==='cheia') return fora('Essa sala já tem duas pessoas.');
  if (!S) return; if (t==='sala') return olha(); if (t==='chegou'){ if (eu0()&&u.tela!=='campo') aviso(`${nome()} entrou na sala.`); visto=''; if (u.tela==='pos') botoesJa(); repinta(); return olha(); }
  if (t==='saiu'){ if (u.tela!=='campo') aviso(eu0()?'A outra pessoa saiu da sala.':'Quem criou a sala saiu.'); D=null; F[1-S.eu]=S.t[1-S.eu]=null; quer=''; dele=false; if (u.tela==='pos') return botoesJa(); if (!eu0()) return fora(); u.fechar(); S.cla=null; confere(); return repinta(); }
  if (t==='time'){ const tinha=!!quer; D=x; F[1-S.eu]=x.f; S.t[1-S.eu]={f:x.f.f,i:x.f.i,...(x.f.a?{a:x.f.a}:{})}; S.kt[1-S.eu]=x.kt; if (u.tela==='rsala'){ u.fechar(); repinta(); } confere(); if (tinha&&!quer&&u.tela==='rsala') aviso(`${nome()} mudou o time. Confira e confirme de novo.`); return; }
  if (t==='ruim') aviso(`O time de ${nome()} não chegou inteiro. Peça para escolher de novo.`); }
// o estado da outra pessoa: as regras (de quem criou a sala), se confirmou, onde está e o aviso de que o jogo vai começar
function olha(){ const d=REDE.dele; if (!d||!S) return; const v=JSON.stringify([d.op,d.ok,d.ini,d.nao,d.w,d.h]); if (v===visto) return; visto=v; if (!eu0()&&d.op){ const o=REDE.regras(d.op), tx=JSON.stringify(o); if (tx!==opTx){ const antes=opTx&&JSON.parse(opTx), so=antes&&JSON.stringify({...antes,n:0})===JSON.stringify({...o,n:0}); opTx=tx; nj=o.n; Object.assign(S,{emp:o.emp,neu:o.neu,ig:o.ig,dur:o.dur,cl:o.cl}); if (!so){ const tinha=!!quer; repinta(); if (tinha&&!quer) aviso(`${nome()} mudou as regras. Confira e confirme de novo.`); } } }
  if (eu0()&&u.tela==='campo'&&d.nao===nj&&jn===nj){ REDE.publica({nao:null}); u.parar(); REDE.acabou(); volta(); return aviso(`${nome()} mudou alguma coisa bem na hora. Confirmem de novo.`); } confere(); if (u.tela==='pos') botoesJa(); }

// ---------- os dois prontos ----------
const regras=()=>eu0()?REDE.regras({n:nj,emp:S.emp,neu:S.neu,ig:S.ig,dur:S.dur,cl:S.cl}):opTx?JSON.parse(opTx):null, dupla=()=>eu0()?[meu,D]:[D,meu];
const conteudo=()=>{ const o=regras(); return D&&meu&&o?REDE.marca([...dupla(),{...o,n:0}]):''; };
// algo meu mudou: o time vai de novo para o outro lado e as regras também
function mudei(){ const g=MC.G, p=REDE.limpa(JSON.parse(JSON.stringify({f:F[S.eu],kt:S.kt[S.eu],fm:g.tat.fm,xi:g.tat.xi.map(i=>C(S.eu).e.indexOf(i))}))), t=JSON.stringify(p); if (t!==meuTx){ meuTx=t; meu=p; if (eu0()) REDE.publica({z:null}); REDE.enviarTime(p).catch(e=>{ console.warn('enviar o time',e); aviso('Seu time não foi enviado. Escolha de novo.'); }); }
  if (eu0()){ const o=regras(), x=JSON.stringify(o); if (x!==opTx){ opTx=x; REDE.publica({op:o}); } } u.gravar('amigo',JSON.stringify({...guardado(),t:S.t[S.eu],kt:S.kt[S.eu],fm:S.fm,...(eu0()?{emp:S.emp,neu:S.neu,ig:S.ig,dur:S.dur,cl:S.cl}:{})})); confere(); }
function confere(){ if (!S) return; const c=conteudo(), o=regras(), s=c?REDE.marca([...dupla(),o]):''; if (quer&&quer!==c) quer=''; const ok=quer&&u.tela==='rsala'?s:null, d=REDE.dele; if (ok!==okP){ okP=ok; REDE.publica({ok}); } dele=!!s&&d?.ok===s; if (u.tela==='rsala') pintaCab(); if (!s||jn===o.n) return;
  if (eu0()){ if (ok&&dele) comeca(s,o,null); } else if (d?.ini?.n===o.n){ if (ok&&d.ini.sig===s) comeca(s,o,d.ini); else if (naoP!==o.n){ naoP=o.n; REDE.publica({nao:o.n}); } } }
function comeca(s,o,ini){ const h=eu0(); let M; try{ M=REDE.partida(dupla(),S.eu,o,ini||{cla:S.cla}); }catch(e){ console.warn('começar a partida',e); quer=''; if (!h){ naoP=o.n; REDE.publica({nao:o.n}); } confere(); return aviso('O jogo não começou. Troque o time e tente de novo.'); }
  jn=o.n; quer=''; okP=null; visto=''; REDE.publica({ok:null,f:null,r:null,nao:null,w:'jogo',...(h?{ini:{n:o.n,sig:s,cl:M.cl,cla:M.jg.cla||null}}:{})}); u.fechar(); u.jogar(M,h?REDE.anfitriao(o.n):REDE.visitante(o.n),o); }

// ---------- a sala ----------
function repinta(){ if (u.tela!=='rsala') return; const y=scrollY; tela(); scrollTo(0,y); }
function tela(){ const f=document.activeElement, foco=f?.id?'#'+f.id:f?.dataset?.a?`[data-a="${f.dataset.a}"]${f.dataset.k?`[data-k="${f.dataset.k}"]`:''}${f.dataset.v!=null?`[data-v="${CSS.escape(f.dataset.v)}"]`:''}`:''; u.tela='rsala'; TA.montar();
  app.innerHTML=`<header class="topo rap"><div class="entre"><h1>${eu0()?'Sua sala':'Sala de '+esc(nome())}</h1><button class="bt" data-a="onsai">Sair da sala</button></div><div id="ocab"></div></header><main class="pag">${REDE.par?'':`<section><h2>Quem está aqui agora</h2><div id="ogente" aria-live="polite"></div></section><section class="ocomo"><h2>Como chamar alguém</h2>${COMO}</section>`}<section class="oreg"><h2>Regras</h2>${quadroRegras()}</section>${D?`<section id="resc">${TA.escalacoes()}</section>`:''}</main>`; pintaCab(); pintaGente(); mudei(); if (foco) document.querySelector(foco)?.focus({preventScroll:true}); }
const quadroRegras=()=>{ const nD=DUR.find(d=>d[0]===S.dur)?.[1], nC=TA.CLI.find(c=>c[0]===S.cl)?.[1]; return eu0()?`<div class="rops">${TA.seg('Se empatar','emp',TA.OP.emp,S.emp)}${TA.seg('Estádio','neu',['O meu','Campo neutro'],S.neu)}${TA.seg('Forças','ig',TA.OP.ig,S.ig)}<label>Duração<select id="odur" data-c="rdur">${DUR.map(([v,n])=>`<option value="${v}"${v===S.dur?' selected':''}>${n}</option>`).join('')}</select></label><label>Clima<select id="rcl" data-c="rcl">${TA.CLI.map(([k,n])=>`<option value="${k}"${k===S.cl?' selected':''}>${n}</option>`).join('')}</select></label></div>`:`<p class="fra pq">Quem criou a sala escolhe.</p><dl class="fic">${[['Se empatar',TA.OP.emp[S.emp]],['Estádio',S.neu?'Campo neutro':'De '+esc(nome())],['Forças',TA.OP.ig[S.ig]],['Duração',nD],['Clima',nC]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; };
// os dois lados: quem dirige, com que time e se já confirmou
let cTx=''; function pintaCab(){ const e=$('#ocab'); if (!e||!S) return; const d=REDE.dele, c=[C(0),C(1)], par=UNI.par(c[0],c[1],2027), so=!REDE.par;
  const est=l=>l===S.eu?quer?['ok','Pronto']:['','Falta confirmar']:dele?['ok','Pronto']:d?.h?['','Saiu da tela do jogo']:d?.w==='jogo'||d?.w==='pos'?['','Ainda está no resultado']:['',D?'Falta confirmar':'Escolhendo o time'];
  const lado=l=>{ const meuL=l===S.eu; if (!meuL&&!D) return `<div class="rlado"><p class="onk"><b>${so?'Lugar vago':esc(nome())}</b><span>${so?'Esperando alguém entrar':est(l)[1]}</span></p><span class="fgu"><span class="fgc va"><b class="ano" aria-hidden="true">?</b></span></span></div>`; const [k,t]=est(l), fg=TA.figura(c[l],c[l].rep,'',par[l]); return `<div class="rlado"><p class="onk ${k}"><b>${meuL?'Você':esc(nome())}</b><span>${t}</span></p>${meuL?`<button class="fgu" data-a="runi" data-v="${l}" aria-label="Trocar o seu uniforme">${fg}</button>`:`<span class="fgu">${fg}</span>`}<h2>${esc(c[l].nb||c[l].n)}</h2><p class="pq">${TA.deOnde(F[l])}</p>${meuL?'<button class="bt" data-a="ontroca">Trocar time</button>':''}</div>`; };
  const h=`<div class="rvs onl">${lado(0)}<b class="ovs" aria-hidden="true">×</b>${lado(1)}</div>${S.cla&&D?`<p class="rcla">${esc(S.cla)}</p>`:''}<button class="bt p opr" data-a="onpronto" aria-pressed="${!!quer}"${D?'':' disabled'}>${quer?'Ainda não estou pronto':'Estou pronto'}</button><p class="ofr" role="status">${so?'O jogo começa quando alguém entrar e os dois confirmarem.':quer?`Esperando ${esc(nome())} confirmar.`:dele?`${esc(nome())} já confirmou. Falta você.`:'O jogo começa quando os dois confirmarem.'}</p>`; if (h===cTx&&e.firstChild) return; cTx=h; const f=document.activeElement?.closest?.('#ocab')&&document.activeElement.dataset.a; e.innerHTML=h; if (f) e.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true}); }

// ---------- depois do jogo ----------
// chamada por amistoso_telas.js ao montar o resultado
function botoes(){ return `<span class="obt" id="obt">${corpo()}</span>`; }
function corpo(){ const d=REDE.dele, on=REDE.on&&REDE.sala&&REDE.par; return `${on?`<p class="ofr" role="status">${d?.w==='rev'?`${esc(nome())} quer revanche.`:d?.w==='sala'?`${esc(nome())} já voltou para a sala.`:''}</p><button class="bt p" data-a="onrev">Revanche</button><button class="bt" data-a="onsala">${eu0()?'Mudar o time ou as regras':'Trocar de time'}</button><button class="bt" data-a="onsai">Sair da sala</button>`:`<p class="ofr" role="status">${REDE.on?'A outra pessoa saiu da sala.':'A ligação com os outros aparelhos caiu.'}</p><button class="bt p" data-a="amigo">Procurar outra pessoa</button><button class="bt" data-a="inicio">Tela inicial</button>`}`; }
function botoesJa(){ const e=$('#obt'), h=corpo(); if (e&&e.dataset.h!==h){ e.dataset.h=h; const f=e.contains(document.activeElement)&&document.activeElement.dataset.a; e.innerHTML=h; if (f) e.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true}); } }
// a partida terminou deste lado
function fim(){ if (S) S.fimN=jn; REDE.publica({w:'pos'}); REDE.acabou(); }
function volta(rev){ if (!REDE.sala||!S||!eu0()&&!REDE.par) return abrir(); if (eu0()&&jn===nj) nj++; if (rev) quer=conteudo(); visto=''; REDE.publica({w:rev?'rev':'sala',...(eu0()?{ini:null}:{})}); tela(); scrollTo(0,0); olha(); }

const acoes={ amigo:()=>abrir(), oncria:()=>entrar(''), onentra:v=>entrar(v), onsai:()=>abrir(), ontroca:()=>{ quer=''; TA.escolher(S.eu); confere(); }, onpronto:()=>{ quer=quer?'':conteudo(); confere(); }, onrev:()=>volta(true), onsala:()=>volta(false),
  nsolo:()=>{ JOGAR.segueSo(); }, nsai:()=>{ u.parar(); abrir(); } };
document.addEventListener('visibilitychange',()=>{ if (REDE.sala) REDE.publica({h:document.hidden?1:null}); });
// voltou para a tela inicial: a pessoa some da lista dos outros
const sair=()=>{ ped++; if (REDE.on||REDE.sala) REDE.desligar(); S=null; D=meu=null; lig=''; };
return {acoes,digita,sair,fim,pinta:botoesJa,get on(){ return !!S; }};
};
