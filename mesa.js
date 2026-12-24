// Mesa de negociação: o empresário de cada jogador, a paciência dele e o contrato completo, com papel no time, luvas, bônus por desempenho e multa rescisória.
'use strict';
const MESAS = x => {
const {R,clamp,hash,idade,valor,msg,noticia,caixa,dm,art,Art,GR,NG,PC}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i], C=i=>x.G.C[i];
const cem=v=>Math.round(v/100)*100, mil=v=>Math.round(v/1e3)*1e3, redondo=v=>{ if (v<1) return 0; const m=Math.pow(10,Math.max(1,Math.floor(Math.log10(v))-1)); return Math.round(v/m)*m; };

// ---------- quem senta do outro lado ----------
// [nome, como negocia, quanto pede, quanto cede a cada recusa, paciência a mais, peso de luvas e bônus, peso da relação com você]
const ESTILO=[['Duro','Pede alto e cede pouco.',1.04,.985,0,1,1],['Calmo','Escuta bastante antes de levantar da mesa.',1,.975,1,1,1],['Apressado','Cede rápido, mas perde a paciência logo.',.98,.955,-1,1,1],['Detalhista','Dá mais valor a luvas e bônus do que os outros.',1.01,.97,0,1.35,1],['Parceiro','Facilita para quem já fechou negócio com ele.',1,.97,0,1,2]];
// pessoas inventadas: nenhum empresário de verdade aparece no jogo
const GENTE=[['Otto Brandner',0],['Gaspar Leme',0],['Viktor Halasz',0],['Tito Carranza',0],['Ruud Vandermeer',0],['Dimas Pacheco',0],['Enio Falcone',0],['Bento Queiroga',1],['Anselmo Vidal',1],['Jarno Lehtola',1],['Nuno Sarmento',1],['Elias Haddadin',1],['Amaro Quintela',1],['Teo Marchetti',1],['Nino Bastiani',2],['Caio Ferrão',2],['Dylan Archer',2],['Rico Salvaterra',2],['Milo Petrak',2],['Zeca Moreno',2],['Klaus Reinholt',3],['Kenji Morimura',3],['Léon Desrosiers',3],['Álvaro Montesinos',3],['Iker Landaluze',3],['Omar Benhaddou',3],['Moacir Trindade',4],['Seydou Camarati',4],['Pino Lombardini',4],['Walter Escudeiro',4],['Josué Palhares',4],['Andrej Kolar',4]];
function empresario(p){ const i=hash(p.n+'emp'+p.by)%GENTE.length, [n,e]=GENTE[i], q=G().age?.[i]||[0,0], s=ESTILO[e]; return {i,n,e,estilo:s[0],txt:s[1],fez:q[0],brigas:q[1],rel:clamp((q[0]-q[1]*1.5)*s[6],-3,4)}; }
function lembra(i,k){ const g=G(); g.age=g.age||{}; const q=g.age[i]=g.age[i]||[0,0]; q[k]++; }

// ---------- o que ele espera ----------
// [nome, quanto promete, parte dos jogos em que precisa entrar]
const PAPEL=[['Estrela','joga quase todos',.75],['Titular','joga a maioria',.6],['Rodízio','entra em parte dos jogos',.3],['Promessa','cresce sem pressa',0]];
const atras=p=>p.p[0]===0||x.SETOR[p.p[0]]===1;
function espera(p){ const c=meu(), l=c.e.filter(i=>i!==p.i).map(P), id=idade(p); if (p.p[0]===0){ const k=l.filter(q=>q.p[0]===0&&q.o>p.o+.4).length; return k?id<=20?3:2:p.o>=c.rep+3?0:1; } const k=l.filter(q=>q.o>p.o+.4).length; if (id<=20&&p.o<c.rep-1) return 3; return k<3&&p.o>=c.rep+1.5?0:k<12?1:k<20||id>22?2:3; }
// quantas vezes por ano ele deve receber o bônus: gols, ou jogos sem sofrer gol para quem defende
const vezes=p=>atras(p)?12:x.SETOR[p.p[0]]===3?14:6;
const nomeBonus=p=>atras(p)?'Bônus sem sofrer gol':'Bônus por gol';
const luvas0=(p,tipo)=>tipo==='pre'?PC.luvas(p):0;
// a conversa de cada jogador fica guardada: fechar a janela e abrir de novo não devolve a paciência
function conversa(p,tipo){ const n=x.nego(p); if (n.m?.t===tipo) return n.m; const e=empresario(p), q=tipo==='renova'?x.pedidaRenov(p):tipo==='pre'?n.wp||PC.pedida(p):n.w||x.pedidaSalario(p); return n.m={t:tipo,q,q0:q,pac:clamp(4+ESTILO[e.e][4]+(e.rel>=2?1:e.rel<=-2?-1:0),3,6),n:0}; }
function opcoes(p,tipo){ const q=conversa(p,tipo).q0, b=luvas0(p,tipo), v=valor(p), un=l=>l.filter((z,i)=>l.indexOf(z)===i); return {lu:tipo==='pre'?un([1,1.2,1.5,2].map(k=>mil(b*k))):un([0,1,2,4,6].map(k=>redondo(q*k))),bg:un([0,.04,.08,.15].map(k=>redondo(q*k))),mc:un([0,3,2,1.5].map(k=>redondo(v*k)))}; }
// quanto o salário precisa subir ou descer por causa do papel, do tempo e da multa
function fator(p,o){ const id=idade(p), k=GR.pers(p), amb=k===1, d=o.pa-espera(p); let f=d>0?1+[0,.07,.17,.3][d]*(amb?1.5:k===3||k===6?.7:1):1-[0,.035,.06,.08][-d]*(amb?1.4:1); f*=o.a===1&&id<29?1.08:o.a>=4&&id<30?.98:id>=32&&o.a>=3?.95:1; if (o.mc) f*=1-clamp((4-o.mc/Math.max(1,valor(p)))/2.5,0,1)*.06*(amb?1.6:1); return f; }
const extras=(p,tipo,o)=>{ const e=ESTILO[empresario(p).e]; return Math.max(0,(o.lu||0)-luvas0(p,tipo))*.85*e[5]/(12*o.a)+(o.bg||0)*vezes(p)/12*.75*e[5]*(GR.pers(p)===7?1.2:1); };
function precisa(p,tipo,o){ const m=conversa(p,tipo), e=empresario(p), b=m.q*ESTILO[e.e][2]*(1-e.rel*.008)*fator(p,o); return cem(Math.max(b-extras(p,tipo,o),b*.5)); }
// o pacote que o empresário pede ao sentar
function pedido(p,tipo){ const m=conversa(p,tipo), id=idade(p), op=opcoes(p,tipo), e=empresario(p); if (m.o) return {...m.o}; const o={w:0,a:id<24?4:id<30?3:2,pa:espera(p),lu:tipo==='pre'?op.lu[0]:op.lu[e.e===3?2:id>=30||p.c<0?1:0]||0,bg:e.e===3||GR.pers(p)===7?op.bg[1]||0:0,mc:GR.pers(p)===1?op.mc[2]||0:0}; o.w=cem(precisa(p,tipo,o)*1.06); return m.o={...o}; }

// ---------- o que se fala na mesa ----------
const FALAS={
 contrato:['{j} gostou do seu projeto. Vamos aos números.','Tem mais gente atrás de {j}, mas viemos ouvir você primeiro.','Obrigado por receber a gente. O que vocês oferecem a {j}?','{j} quer saber que lugar vai ter no time.'],
 renova:['{j} se sente em casa. Agora depende de vocês.','Ele quer ficar, mas quer ser valorizado.','O contrato está chegando ao fim. Qual é o plano para {j}?'],
 triste:['{j} anda chateado. Vai precisar de uma boa proposta.','O clima não está bom, e você sabe disso. Mostre que quer {j} aqui.'],
 pre:['O clube dele não recebe nada, então queremos luvas à altura.','{j} já pode assinar com quem quiser. Por que com vocês?'],
 clube:['{j} não sai por qualquer valor.','Viemos ouvir a sua oferta por {j}.','Nosso técnico não quer perder {j}. Vai ter que valer a pena.'],
 venda:['Queremos {j}. Nossa oferta é {v}.','{j} encaixa no nosso time. Chegamos a {v}.'],
 w:['Esse salário está longe do que {j} pede.','Com esse salário, {j} fica onde está.','Melhore o salário e a gente conversa.'],
 pa:['{j} não vem para ficar no banco. Queremos ver isso no contrato.','Com esse papel no time, ele não assina.'],
 a:['Um ano é pouco. {j} quer segurança.','Nesse tempo de contrato não dá nem para mudar de casa.'],
 lu:['Faltam luvas nessa conta.','O salário até serve, mas {j} quer luvas na assinatura.'],
 ofensa:['Isso é brincadeira? Respeite o jogador.','Viemos de longe para ouvir isso?'],
 fim:['É a última chance. Pense bem.','Mais uma dessas e a gente vai embora.'],
 sim:['Negócio fechado!','Gostei. Onde ele assina?','É isso. {j} está dentro.'],
 nao:['Chega. Vamos procurar outro clube.','Perdemos tempo aqui. Boa sorte.'],
 cvc:['Pedimos mais do que isso por {j}.','Falta chão para chegar no valor dele.','Suba a oferta e {j} é seu.'],
 cvo:['Por esse valor eu nem ligo para o presidente.','Essa oferta não faz sentido.'],
 cvs:['Fechado. Agora é com o jogador.','Aceitamos. Fale com o empresário dele.'],
 cvn:['A conversa acaba aqui.','{j} fica com a gente.'],
 vec:['Não chegamos a esse valor. Podemos ir a {v}.','É muito. Fechamos por {v}?'],
 ves:['De acordo. Negócio fechado.','Está bem, aceitamos.'],
 ven:['Assim não dá. Vamos atrás de outro nome.','Retiramos a proposta.'],
 teto:['A diretoria não aprova esse salário.','Desculpe, isso passa do nosso teto de salários.']};
// o jogador também fala, conforme o jeito dele
const DIZ=[['Quero trabalhar e melhorar todo dia.','Combinado é combinado.'],['Eu quero ganhar títulos.','Não vim para esperar no banco.'],['Posso ajudar os mais novos também.','Conte comigo no vestiário.'],['Para mim, o ambiente vale muito.','Gosto de criar raiz no clube.'],['Eu dou a vida em campo.','Comigo não tem jogo perdido.'],['O vestiário aí é animado?','Se tiver churrasco, já ajuda.'],['Prefiro falar em campo.','O que ele disser, eu assino.'],['Deixe a final comigo.','Jogo grande é comigo.']];
const fala=(k,p,z={})=>{ const l=FALAS[k]; return l[hash(p.n+k+(x.nego(p).m?.n||0)+(z.s||0))%l.length].replace(/\{j\}/g,p.n).replace('{v}',z.v||''); };
const dizJogador=p=>{ const l=DIZ[GR.pers(p)]; if (GR.pers(p)===1&&(p.pl?.r??0)>1) return l[0]; return l[hash(p.n+'diz'+(x.nego(p).m?.n||0))%l.length]; };
const abre=(p,tipo,z)=>fala(tipo==='renova'&&(p.mo??70)<45?'triste':tipo,p,z);

// ---------- acertar com o jogador ----------
function podeFalar(p,tipo){ const n=x.nego(p); if (tipo!=='pre'&&n.xj||tipo==='pre'&&n.xp) return {ok:0,x:`${p.n} não quer mais negociar por enquanto. A conversa reabre na próxima janela.`}; if (tipo==='renova'){ if (PC.de(p.i)) return {ok:0,x:p.n+' já assinou pré-contrato com outro clube.'}; if (p.sai) return {ok:0,x:p.n+' quer sair e não aceita renovar.'}; } if (tipo==='pre'){ if (!PC.podeOferecer(p)) return {ok:0,x:'Ele não pode mais assinar pré-contrato.'}; const t=PC.topa(p); if (!t.ok) return t; } return {ok:1}; }
// o: {w: salário por mês, a: anos, pa: papel, lu: luvas, bg: bônus, mc: multa rescisória}. Responde sim, contra (com o que ele aceita), teto ou nao
function propor(p,tipo,o){ const g=G(), v=podeFalar(p,tipo); if (!v.ok) return {r:'nao',x:v.x}; const m=conversa(p,tipo), e=empresario(p), cabe=tipo==='pre'?PC.cabe(o.w):NG.cabe(o.w,tipo==='renova'?p.w:0); if (!cabe) return {r:'teto',x:`A folha passaria do teto de ${dm(g.tsal)} por mês.`,fala:fala('teto',p),quem:'t',pac:m.pac};
  const q=precisa(p,tipo,o); if (o.w>=q*.98) return {r:'sim',fala:fala('sim',p),quem:'a',pac:m.pac}; m.n++; const of=o.w+extras(p,tipo,o)<(q+extras(p,tipo,o))*.6; m.pac-=of?2:1; const n=x.nego(p); if (m.pac<=0){ if (tipo==='pre') n.xp=1; else n.xj=1; lembra(e.i,1); return {r:'nao',x:tipo==='renova'?`${p.n} prefere esperar o fim do contrato.`:`${p.n} não quer mais negociar.`,fala:fala('nao',p),quem:'a',pac:0}; }
  m.q=cem(m.q*ESTILO[e.e][3]); const c=contra(p,tipo,o,m,e), k=of?'ofensa':c.pa<o.pa?'pa':c.a!==o.a?'a':c.lu>o.lu?'lu':'w'; m.o={...c}; return {r:'contra',o:c,falta:k,fala:m.pac===1&&!of?fala('fim',p):fala(k,p),quem:'a',depois:m.pac>1&&!of&&hash(p.n+m.n)%3===0?dizJogador(p):'',pac:m.pac}; }
// a contraproposta mexe primeiro no que mais incomoda e sempre pode ser aceita na hora
function contra(p,tipo,o,m,e){ const s=espera(p), id=idade(p), amb=GR.pers(p)===1, op=opcoes(p,tipo), c={...o}, d=o.pa-s; if (d>1||d>0&&amb) c.pa=amb?s:s+1; if (o.a===1&&id<29&&hash(p.n+m.n)%2) c.a=3; if (tipo!=='pre'&&(e.e===3||id>=30||p.c<0)&&o.lu<(op.lu[1]||0)) c.lu=op.lu[1]||0; c.w=Math.max(o.w,cem(precisa(p,tipo,c)*1.01)); return c; }
// o que vale depois da assinatura
function aplicar(p,o){ if (!o) return; delete p.mx; if (o.pa!=null) p.pl={r:o.pa,t:0,j:0}; if (o.bg) p.bg=o.bg; else delete p.bg; if (o.mc) p.mc=o.mc; else delete p.mc; }
function assinar(p,tipo,o){ const g=G(), e=empresario(p); if (tipo==='pre'){ if (!PC.assinar(p,o.w,o.a,o)) return false; } else { if ((o.lu||0)>g.cx) return false; if (tipo==='renova') x.renovarJa(p,o.w,o.a); else x.fecharCompra(p,o.w,o.a); aplicar(p,o); if (o.lu) caixa(-o.lu,'Luvas: '+p.n); } lembra(e.i,0); return true; }

// ---------- comprar do outro clube, frente a frente ----------
// q: {v, n: parcelas, tr, bon, rev}. A resposta sai na hora, com as mesmas contas da proposta por e-mail
function clube(p,q){ const g=G(), n=x.nego(p), custo=q.n>1?1.05:1, ex=NG.extras(p,q), total=q.v/custo+ex, em=t=>Math.max(0,Math.round((t-ex)*custo/1e3)*1e3), base=x.pedida(p), r=x.proporClube(p,total), pac=clamp(4-n.t,0,4); g.msgs.forEach(m=>{ if (m.ng===p.i) m.ok=1; });
  if (r.r==='sim'){ g.pend[p.i]={v:q.v,n:q.n,st:'aceito',lim:x.dabs()+6,...(q.tr?.length?{tr:q.tr}:{}),...(q.bon?{bon:q.bon}:{}),...(q.rev?{rev:q.rev}:{})}; return {r:'sim',fala:fala('cvs',p,{s:n.t}),pac}; }
  if (r.r==='contra') return {r:'contra',v:em(r.v),fala:fala(total<base*.6?'cvo':'cvc',p,{s:n.t}),pac}; delete g.pend[p.i]; return {r:'nao',x:r.x,fala:fala('cvn',p),pac:0}; }

// ---------- vender, frente a frente ----------
// até onde o comprador vai. Só o jogo sabe
const limite=(m,p)=>m.lim2||(m.lim2=mil(Math.max(m.v*1.04,Math.min(m.v*1.4,m.v*(1.06+hash(p.n+m.cl+m.v)%30/100))))), pesoRev=(p,rv)=>rv*valor(p)*.4;
function venda(m,v,rv=0){ const p=P(m.p); if (m.ok||!p||p.c!==G().eu.c) return {r:'nao',x:'Essa proposta não vale mais.',pac:0}; const lim=limite(m,p), t=v+pesoRev(p,rv), pac0=m.pac??3; m.nv=(m.nv||0)+1; if (t<=lim){ m.v=mil(v); if (rv) m.rv=rv; else delete m.rv; return {r:'sim',v:m.v,fala:fala('ves',p,{s:m.nv}),pac:pac0}; } m.pac=pac0-(t>lim*1.7?2:1); if (m.pac<=0){ m.ok=1; return {r:'nao',x:`${Art(C(m.cl),'o')} desistiu da negociação.`,fala:fala('ven',p),pac:0}; }
  const sobe=Math.max(m.v,mil(m.v+(lim-pesoRev(p,rv)-m.v)*(m.pac>1?.5:.85))); m.v=sobe; if (rv) m.rv=rv; m.x=`${Art(C(m.cl),'o')} chegou a ${dm(m.v)}${rv?` e ${Math.round(rv*100)}% de uma venda futura`:''}.`; return {r:'contra',v:m.v,rv,fala:fala('vec',p,{v:dm(m.v),s:m.nv}),pac:m.pac}; }

// ---------- depois do contrato ----------
// a cada jogo do time: conta quem entrou e soma os bônus
function jogo(jogou,gols,sofridos){ const g=G(); for (const i of meu().e){ const p=P(i); if (p.pl&&!p.le&&!(p.su>0)&&!(p.par>=0)){ p.pl.t++; if (jogou.has(i)) p.pl.j++; if (p.pl.t>=10) cobrar(p); } if (p.bg&&jogou.has(i)){ const n=atras(p)?(sofridos===0?1:0):gols(i); if (n) g.bga=(g.bga||0)+n*p.bg; } } }
// de dez em dez jogos o combinado é conferido
function cobrar(p){ const q=p.pl, f=q.j/q.t, k=q.j; q.t=q.j=0; if (q.r===3){ if (f>=.3) GR.muda(p,4); return; } if (f>=PAPEL[q.r][2]){ delete q.f; GR.muda(p,3); return; } q.f=(q.f||0)+1; GR.muda(p,q.f>1?-14:-8); if (q.f>1) p.ins=Math.max(p.ins||0,8); msg('elenco','Papel não cumprido: '+p.n,`O contrato diz ${PAPEL[q.r][0].toLowerCase()}, mas ele entrou em ${k} dos últimos 10 jogos.${q.f>1?' Ele perdeu a confiança em você e pode pedir para sair.':''}`,{p:p.i,...(q.f>1?{pare:1}:{})}); }
function semana(){ const g=G(); if (g.sem%4===0&&g.bga){ caixa(-Math.round(g.bga),'Bônus por desempenho'); g.bga=0; } multas(); }
// um clube pode pagar a multa: você tem uma semana para convencer o jogador a assinar de novo
function multas(){ const g=G(), ag=x.semAbs(), c0=meu(); for (const i of c0.e.slice()){ const p=P(i); if (!p.mc||p.par>=0) continue;
    if (p.mx){ if (ag<p.mx.ate) continue; const c=C(p.mx.c), v=p.mc; delete p.mx; if (!x.janela()||c0.e.length<=15||PC.de(i)||!c) continue; if (c0.rep>=c.rep&&(p.mo??70)>=74){ GR.muda(p,3); msg('contrato',p.n+' preferiu ficar',`${Art(c,'o')} pagaria a multa, mas ele disse que está feliz ${art(c0,'no')}.`,{p:i}); continue; } x.vender(p,c.i,v); msg('contrato',p.n+' saiu pela multa',`${Art(c,'o')} pagou ${dm(v)} e levou o jogador.`,{p:i,pare:1}); continue; }
    if (!x.janela()||p.le||PC.de(i)) continue; const r=valor(p)/p.mc, ch=clamp((r-.42)*.22,0,.15); if (!ch||R()>=ch) continue; const c=x.compradorPara(p,-3,10); if (!c||c.ban||c.rep<c0.rep-2) continue; p.mx={c:c.i,ate:ag+1}; msg('contrato','Vão pagar a multa de '+p.n,`${Art(c,'o')} avisou que vai pagar ${dm(p.mc)}. Você tem uma semana para renovar com ele e mudar essa cláusula.`,{p:i,pare:1}); } }
// o contrato na ficha do jogador
const ficha=p=>[...(p.pl?[['Papel no contrato',PAPEL[p.pl.r][0]+(p.pl.t?`, ${p.pl.j} de ${p.pl.t} jogo${p.pl.t>1?'s':''}`:'')]]:[]),...(p.bg?[[nomeBonus(p),dm(p.bg)]]:[]),...(p.mc?[['Multa rescisória',dm(p.mc)]]:[])];
return {ficha,ESTILO,GENTE,PAPEL,empresario,espera,atras,nomeBonus,vezes,conversa,opcoes,pedido,precisa,fala,abre,dizJogador,podeFalar,propor,assinar,aplicar,clube,venda,limite,jogo,semana};
};
if (typeof module!=='undefined') module.exports=MESAS;
