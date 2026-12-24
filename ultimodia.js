// Último dia da janela: das 10h à meia-noite o relógio anda de hora em hora e o mercado inteiro se mexe.
// Cada negócio de peso passa por três passos: a notícia, os exames e a assinatura. No caminho pode cair, e outro clube pode atravessar, inclusive o seu.
'use strict';
const ULTIMODIA=x=>{
const {JAN,FJ,SETOR,ri,rr,pick,clamp,idade,valor,dm,semAbs,art,Art}=x, R=()=>x.R(), G=()=>x.G, P=i=>x.G.P[i], C=i=>x.G.C[i], meu=()=>x.meu();
const INI=10, FIM=24, SET=['g','d','m','a'];
// quantos negócios comuns o mercado fecha em cada hora: devagar de manhã e uma correria no fim
const LOTE=[6,6,7,7,8,9,10,11,12,14,16,18,22,26];
const doDia=()=>{ const u=G()?.ud; return u&&u.k===semAbs()?u:null; };
const fechou=()=>!!doDia()?.fim, h=()=>doDia()?.h??INI;
const noDia=()=>{ const g=G(); return !!g?.eu&&!g.livre&&!g.jg&&!x.naCopa()&&g.dia===FJ&&JAN.some(([,b])=>b===g.sem); };
const hoje=()=>noDia()&&!fechou();
const hora12=n=>n>=FIM?'a meia-noite':`as ${n}h`;
const arred=v=>{ if (v<1e3) return 0; const m=Math.pow(10,Math.max(3,Math.floor(Math.log10(v))-1)); return Math.round(v/m)*m; };

// ---------- quem aparece no plantão ----------
let cof=null;
function turma(){ const g=G(), k=g.eu.c+'.'+semAbs()+'.'+g.C.length; if (cof?.k===k&&cof.g===g.P) return cof; const c=meu(), serve=z=>!z.sel&&!z.ban&&z.e.length, top=g.C.filter(serve).sort((a,b)=>b.rep-a.rep).slice(0,64), liga=(g.L[c.l]?.c||[]).map(C).filter(serve), min=Math.min(top[top.length-1]?.rep??99,c.rep,...liga.map(z=>z.rep))-4; return cof={k,g:g.P,top,liga:liga.length>3?liga:top,lista:g.P.filter(p=>p.c>=-1&&p.o>=min)}; }
const ev=(t,o={})=>{ const u=doDia(); u.ev.unshift({id:u.id++,h:u.h,t,...o}); if (u.ev.length>140) u.ev.length=140; };
const preso=i=>!!G().pend[i]||doDia().op.some(o=>o.p===i)||doDia().ev.some(e=>e.p===i&&(e.t==='fx'||e.t==='me'))||doDia().ex.some(q=>q.p===i);
const conta=(p,de,c,v)=>{ const u=doDia(); u.n++; u.v+=v; if (!u.mx||v>u.mx.v) u.mx={p,a:de,b:c,v}; };

// ---------- negócios que dá para acompanhar ----------
function nasce(){ const u=doDia(), T=turma(), c=pick(R()<.5?T.liga:T.top); if (!c||u.ex.some(q=>q.c===c.i)) return 0; const n=x.achaNegocio(c,T.lista,260); if (!n||preso(n.p.i)||n.p.c===G().eu.c) return 0; const v=n.de<0?0:arred(n.v*rr(.85,1.4)); u.ex.push({id:u.id++,p:n.p.i,de:n.de,c:c.i,v,e:0,h:u.h+1}); ev('ru',{p:n.p.i,a:n.de,b:c.i,v}); return 1; }
// negócio de alguém que também viria para o seu clube: é nesse que dá para atravessar
function nascePerto(){ const u=doDia(), g=G(), T=turma(), c0=meu(); if (x.banido()||g.cx<=0) return 0; const min=c0.rep-7; let p=null; for (let k=0;k<260&&!p;k++){ const z=T.lista[ri(T.lista.length)]; if (z&&z.c>=0&&z.c!==c0.i&&!C(z.c).sel&&z.par<0&&z.o>=min&&idade(z)<33&&C(z.c).e.length>19&&!preso(z.i)&&!x.PC().de(z.i)&&valor(z)*1.5<=g.cx&&x.interesse(z)) p=z; } if (!p) return 0;
  const l=T.liga.concat(T.top).filter(k=>k.i!==p.c&&k.e.length<31&&k.rep-p.o>-4&&k.rep-p.o<8&&!u.ex.some(q=>q.c===k.i)); if (!l.length) return 0; const c=pick(l), v=arred(valor(p)*rr(.9,1.2)); u.ex.push({id:u.id++,p:p.i,de:p.c,c:c.i,v,e:0,h:u.h+1}); ev('ru',{p:p.i,a:p.c,b:c.i,v}); return 1; }
function conclui(q){ const p=P(q.p); x.fechaNegocio({p,c:C(q.c),de:q.de,v:q.v},1); conta(q.p,q.de,q.c,q.v); ev('fx',{p:q.p,a:q.de,b:q.c,v:q.v}); const c=C(q.c); if (q.v>25e6||c.l===meu().l) x.noticia(`${c.n} contrata ${p.n}${q.de>=0?` (${C(q.de).n}) por ${dm(q.v)}`:', que estava sem clube'}.`); }
// um passo de um negócio. Devolve false quando ele termina, bem ou mal
function anda(q){ const u=doDia(), p=P(q.p), c=C(q.c); if (!p||p.c!==q.de||c.e.length>34) return false;
  if (!q.e){ const s=R(); if (s<.17){ ev('ca',{p:q.p,a:q.de,b:q.c}); return false; }
    if (s<.29&&q.de>=0){ const T=turma(), z=T.top.concat(T.liga).filter(k=>k.i!==q.c&&k.i!==q.de&&k.e.length<32&&Math.abs(k.rep-c.rep)<4.5&&!u.ex.some(e=>e.c===k.i)); if (z.length){ const n=pick(z); ev('vi',{p:q.p,a:q.c,b:n.i,v:q.v=arred(q.v*rr(1.06,1.2))}); q.c=n.i; q.h=u.h+1; return true; } }
    q.e=1; q.h=u.h+1; ev('ex',{p:q.p,a:q.de,b:q.c,v:q.v}); return true; }
  if (R()<.11){ ev('rp',{p:q.p,a:q.de,b:q.c}); return false; }
  conclui(q); return false; }
// entrar no negócio dos outros: custa mais caro e ainda falta acertar com o jogador
const precoAtr=q=>arred(q.v*1.2);
function podeAtr(q){ const g=G(), p=P(q.p); return hoje()&&q.de>=0&&p.c===q.de&&!g.pend[q.p]&&!x.banido()&&x.interesse(p)&&precoAtr(q)<=g.cx&&!x.PC().de(q.p)&&meu().e.length<42; }
function atravessa(id){ const u=doDia(), g=G(), q=u?.ex.find(z=>z.id===id); if (!q||!podeAtr(q)) return {r:'nao',x:'Esse negócio já andou. Não dá mais para entrar.'}; u.ex=u.ex.filter(z=>z!==q); g.pend[q.p]={v:precoAtr(q),n:1,st:'aceito',lim:x.dabs(),lh:Math.min(FIM,u.h+2),riv:q.c}; ev('at',{p:q.p,a:q.c,b:g.eu.c,v:precoAtr(q)}); return {r:'mesa',p:q.p}; }

// ---------- oportunidades para o seu clube ----------
function oportunidade(){ const g=G(), u=doDia(), c=meu(); if (x.banido()||c.e.length>=40||u.op.filter(o=>!o.f).length>=3) return 0; x.forca(c); const T=turma(), fr=SET.map((k,s)=>[c.r[k]-(s?0:1),s]).sort((a,b)=>a[0]-b[0]), s=fr[R()<.6?0:ri(4)][1]; let b=null,bv=-99,bt='';
  for (let k=0;k<420;k++){ const p=T.lista[ri(T.lista.length)]; if (!p||p.c<0||p.c===c.i||p.par>=0||SETOR[p.p[0]]!==s||idade(p)>33||p.o<c.r[SET[s]]-4||p.o>c.rep+6||p.le||C(p.c).e.length<19||preso(p.i)||x.PC().de(p.i)||!x.interesse(p)) continue; const cp=x.pedida(p)*.76<=g.cx, em=x.podeEmprestar(p)&&x.NG().cabe(p.w)&&x.taxaEmp(p,0)*.5<=Math.max(0,g.cx); if (!cp&&!em) continue; const v=p.o+Math.min(4,Math.max(0,p.pt-p.o)*.3)-(idade(p)>30?1.5:0)+R()*2.4; if (v>bv){ bv=v; b=p; bt=em&&(!cp||R()<.4)?'e':'q'; } }
  if (!b) return 0; const v0=arred(bt==='e'?x.taxaEmp(b,0):x.pedida(b)), v=bt==='e'?(R()<.45?0:arred(v0*.5)):arred(v0*rr(.66,.8)); u.op.push({id:u.id++,p:b.i,de:b.c,t:bt,v0,v,ate:Math.min(FIM,u.h+2+ri(3))}); ev('op',{p:b.i,a:b.c,v,v0,k:bt}); return 1; }
function aceita(id){ const u=doDia(), g=G(), o=u?.op.find(z=>z.id===id), p=o&&P(o.p); if (!hoje()||!o||o.f||p.c!==o.de) return {r:'nao',x:'Essa oportunidade já passou.'}; if (x.banido()) return {r:'nao',x:'O clube está sob transfer ban.'}; if (meu().e.length>=42) return {r:'nao',x:'Seu elenco está cheio (42).'}; if (o.v>g.cx) return {r:'nao',x:'Você não tem esse valor em caixa.'};
  if (o.t==='e'){ if (!x.NG().cabe(p.w)) return {r:'nao',x:'A folha passaria do teto da diretoria.'}; o.f=1; x.emprestar(p,0,o.v); return {r:'emp',p:p.i}; }
  o.f=1; g.pend[p.i]={v:o.v,n:1,st:'aceito',lim:x.dabs(),lh:FIM}; return {r:'mesa',p:p.i}; }
// compra, venda ou empréstimo do seu clube no dia: entra no plantão e na conta
function foi(t,p,c,v){ const u=noDia()&&doDia(); if (!u||u.fim) return; if (t!=='-') u.vim=[...(u.vim||[]),p.i]; ev('me',{p:p.i,a:t==='-'?G().eu.c:c,b:t==='-'?c:G().eu.c,v,k:t}); if (t!=='e') conta(p.i,t==='-'?G().eu.c:c,t==='-'?c:G().eu.c,v); }

// ---------- as horas ----------
function abre(){ if (!hoje()) return doDia(); let u=doDia(); if (u) return u; const g=G(); u=g.ud={k:semAbs(),h:INI,ev:[],ex:[],op:[],n:0,v:0,mx:null,id:1,cu:[],cx0:g.cx}; turma(); curioso(); for (let k=0;k<(x.D.ultra?2:4);k++) nasce(); nascePerto(); u.ex.forEach((q,i)=>{ if (i&1){ q.e=1; ev('ex',{p:q.p,a:q.de,b:q.c,v:q.v}); } }); oportunidade(); if (R()<.6) oportunidade(); return u; }
function pedidos(k){ const g=G(), u=doDia(), id0=g.nid; x.ofertas(k,u.h>=20?rr(1.05,1.35):1); for (const m of g.msgs) if (m.id>=id0&&m.of){ m.ate=Math.min(FIM,u.h+2+ri(3)); m.x+=` Vale até ${hora12(m.ate)}.`; ev('of',{p:m.p,b:m.cl,v:m.v,m:m.id}); } }
function hora(){ const u=abre(); if (!u||u.fim) return u; const g=G(); u.h++; const id0=g.nid;
  if (u.h<FIM) u.ex=u.ex.filter(q=>u.h<q.h||anda(q)); const ul=x.D.ultra, q=x.mercadoIA(ul?(R()<.6?1:0):LOTE[u.h-INI-1]); u.n+=q[0]; u.v+=q[1];
  for (const m of g.msgs) if (m.of&&!m.ok&&m.ate&&m.ate<=u.h&&u.h<FIM){ m.ok=1; ev('ds',{p:m.p,b:m.cl}); }
  for (const o of u.op) if (!o.f&&(o.ate<=u.h||P(o.p).c!==o.de)) o.f=2;
  if (u.h<FIM){ x.negociacoes(); for (const m of g.msgs) if (m.id>=id0&&m.t==='nego') ev('rs',{p:m.p,m:m.id,x:m.ti}); let n=1+(u.h>=17)+(u.h>=20)+(u.h>=22); if (ul) n=R()<.34?1:0; for (let k=0;k<n;k++) nasce()||nasce(); if (R()<(ul?.18:.4)) nascePerto(); if (R()<.42) oportunidade(); pedidos(u.h>=20?.42:.28); if (R()<.3) curioso(); }
  else fecha();
  return u; }
function corre(){ let u=abre(), n=0; while (u&&!u.fim&&n++<20) u=hora(); return u; }
function fecha(){ const g=G(), u=doDia(); for (const q of u.ex){ const p=P(q.p); if (p.c!==q.de||C(q.c).e.length>34) continue; if (R()<(q.e?.82:.35)) conclui(q); else ev('nt',{p:q.p,a:q.de,b:q.c}); } u.ex=[]; u.op.forEach(o=>o.f=o.f||2); for (const m of g.msgs) if (m.of&&!m.ok) m.ok=1; u.fim=1; x.negociacoes(); x.fechaJanela(); u.res=resumo(); g.tor=clamp((g.tor??60)+(u.res.nota-5.5)*1.1,0,100); }

// ---------- balanço ----------
function resumo(){ const g=G(), c=meu(), w=JAN.findIndex(([,b])=>b===g.sem), [a,b]=JAN[Math.max(0,w)], l=g.trans.filter(t=>t[0]===g.ano&&t[1]>=a&&t[1]<=b), forte=c.e.map(P).sort((p,q)=>q.o-p.o).slice(0,11), md=forte.reduce((s,p)=>s+p.o,0)/Math.max(1,forte.length);
  const linha=t=>{ const p=t[2]==='+'?c.e.map(P).find(p=>p.n===t[3]):g.P.find(p=>p.n===t[3]&&p.c>=0&&C(p.c).n===t[4])||g.P.find(p=>p.n===t[3]&&p.c!==c.i); return [t[3],String(t[4]).replace(/ \(empréstimo\)$/,''),t[5]||0,p?.i??-1,/\(empréstimo\)$/.test(t[4])?1:0]; };
  const en=l.filter(t=>t[2]==='+').map(linha), sa=l.filter(t=>t[2]==='-').map(linha), sd=sa.reduce((s,t)=>s+t[2],0)-en.reduce((s,t)=>s+t[2],0);
  let n=en.length?5.8:4.8; for (const t of en) if (t[3]>=0) n+=clamp((P(t[3]).o-md+3)/3,.1,1.6); for (const t of sa) if (t[3]>=0) n-=clamp((P(t[3]).o-md+1.5)/2.6,0,1.7); if (!en.length&&!sa.length) n=5; if (g.cx<0) n-=.6; n=clamp(Math.round(n*2)/2,1,10);
  return {w:Math.max(0,w),en,sa,sd,nota:n,cx:g.cx}; }
const NOTA=n=>n>=8.5?'A torcida está em festa. Faz tempo que não se via uma janela assim.':n>=7?'A torcida aprovou a janela.':n>=5?'A torcida esperava um pouco mais.':'A torcida saiu irritada com a janela.';

// ---------- o que o plantão conta ----------
const CU=[c=>`Aeroporto cheio. Torcedores ${art(c,'do')} esperam um reforço que ninguém confirma.`,c=>`Um helicóptero pousou no centro de treinamento ${art(c,'do')}. Era só a entrega do almoço.`,()=>'O sistema de registros saiu do ar por vinte minutos. Dirigentes em pânico.',c=>`${Art(c,'o')} fechou as portas do centro de treinamento. Vem coisa por aí?`,c=>`Repórter confunde o entregador de pizza com o novo camisa 10 ${art(c,'do')}.`,c=>`Três reuniões ao mesmo tempo na sede ${art(c,'do')}. Falta sala.`,c=>`A impressora ${art(c,'do')} travou bem na hora do contrato.`,c=>`Luzes acesas até tarde na sede ${art(c,'do')}.`,c=>`${Art(c,'o')} ainda procura um centroavante, e o relógio não ajuda.`,()=>'Fila de carros na porta das clínicas: todo mundo quer fazer exame hoje.',c=>`A loja ${art(c,'do')} já separou camisas sem nome. O nome chega até a meia-noite.`,c=>`Diretor ${art(c,'do')} pede o terceiro café e desliga o celular. Depois liga de novo.`];
function curioso(){ const u=doDia(), T=turma(), l=CU.map((_,i)=>i).filter(i=>!u.cu.includes(i)); if (!l.length) return; const i=pick(l); u.cu.push(i); ev('cu',{k:i,b:pick(R()<.6?T.liga:T.top).i}); }
const preco=v=>v?` por ${dm(v)}`:' sem custo';
const TX={
  ru:[(p,a,b,v)=>a?`${Art(b,'o')} prepara proposta de ${dm(v)} por ${p}, ${art(a,'do')}.`:`${Art(b,'o')} conversa com ${p}, que está sem clube.`,(p,a,b)=>a?`${p} está na mira ${art(b,'do')}. A conversa com ${art(a,'o')} já começou.`:`${p} procura clube e ${art(b,'o')} ligou.`,(p,a,b)=>a?`Reunião marcada: ${art(b,'o')} quer ${p}, ${art(a,'do')}, ainda hoje.`:`Sem clube, ${p} deve assinar com ${art(b,'o')}.`,(p,a,b)=>a?`Telefone tocando ${art(a,'no')}: é ${art(b,'o')} querendo ${p}.`:`${p} treina sozinho e espera a ligação ${art(b,'do')}.`,(p,a,b,v)=>a?`Primeira oferta ${art(b,'do')} por ${p}, ${art(a,'do')}: ${dm(v)}.`:`${Art(b,'o')} oferece contrato a ${p}, que está livre.`],
  ex:[(p,a,b,v)=>`${p} chegou para os exames ${art(b,'no')}.${v?` Negócio de ${dm(v)}.`:''}`,(p,a,b,v)=>`Acordo${a?` entre ${art(a,'o')} e ${art(b,'o')}`:` com ${art(b,'o')}`}${v?`: ${dm(v)}`:''}. ${p} faz os exames agora.`,(p,a,b,v)=>`${p} já está na clínica com o médico ${art(b,'do')}.${v?` São ${dm(v)}.`:''}`],
  fx:[(p,a,b,v)=>`${p} é ${art(b,'do')}${preco(v)}.`,(p,a,b,v)=>`${Art(b,'o')} anuncia ${p}${preco(v)}.`,(p,a,b,v)=>`${p} troca ${a?art(a,'o'):'a espera'} ${art(b,'pelo')}${preco(v)}.`],
  ca:[(p,a,b)=>a?`${Art(a,'o')} disse não ${art(b,'ao')}, e ${p} fica.`:`${p} não se acertou com ${art(b,'o')}.`,(p,a,b)=>`${Art(b,'o')} desistiu de ${p}.`,(p,a,b)=>`${p} recusou a proposta ${art(b,'do')}.`],
  vi:[(p,a,b,v)=>`${Art(b,'o')} oferece ${dm(v)}, passa na frente ${art(a,'do')} e deve levar ${p}.`,(p,a,b)=>`${p} já estava a caminho ${art(a,'do')} quando ${art(b,'o')} ligou. Mudou tudo.`],
  rp:[(p,a,b)=>`${p} não passou nos exames ${art(b,'do')}. Negócio cancelado.`,(p,a,b)=>`Erro nos papéis: ${p} ${a?`continua ${art(a,'no')}`:'segue sem clube'}.`],
  nt:[(p,a,b)=>`Os papéis de ${p} com ${art(b,'o')} chegaram depois da meia-noite.`],
  of:[(p,a,b,v)=>`${Art(b,'o')} oferece ${dm(v)} por ${p}, do seu elenco.`],
  ds:[(p,a,b)=>`${Art(b,'o')} cansou de esperar e desistiu de ${p}.`],
  at:[(p,a,b)=>`${Art(b,'o')} atravessou ${art(a,'o')} e agora conversa com ${p}.`] };
function texto(e){ const p=e.p!=null?P(e.p)?.n:'', a=e.a>=0?C(e.a):null, b=e.b>=0?C(e.b):null; if (e.t==='cu') return CU[e.k](b); if (e.t==='rs') return e.x+'.'; if (e.t==='op') return e.k==='e'?`${Art(a,'o')} empresta ${p} até o fim do ano${e.v?` por ${dm(e.v)}`:' de graça'}.`:`${Art(a,'o')} precisa vender hoje e baixou ${p} de ${dm(e.v0)} para ${dm(e.v)}.`;
  if (e.t==='me') return e.k==='-'?`${p} deixa ${art(a,'o')} e vai para ${art(b,'o')}${preco(e.v)}.`:e.k==='e'?`${p} chega ${art(b,'ao')} por empréstimo.`:`${p} é ${art(b,'do')}${preco(e.v)}!`; const l=TX[e.t]; return l?l[(e.id*7+e.h)%l.length](p,a,b,e.v):''; }
const chegou=i=>!!doDia()?.vim?.includes(i);
return {INI,FIM,FJ,chegou,noDia,hoje,fechou,h,abre,hora,corre,foi,aceita,atravessa,podeAtr,precoAtr,texto,resumo,NOTA,hora12,doDia,limpa:()=>{ cof=null; if (G().ud) delete G().ud; }};
};
if (typeof module!=='undefined') module.exports=ULTIMODIA;
