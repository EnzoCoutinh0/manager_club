// Seleção dentro da carreira: sorteio, convites, convocação e a Copa do Mundo jogada na pausa das ligas.
// A Copa tem estado próprio, igual ao de mundial.js, ligado ao da carreira. O mesmo dia passa nos dois.
'use strict';
const SELECAO = x => {
const {MU,PX,CP,SETOR,clamp,pick,emb}=x, R=()=>x.R(), D=()=>x.D, [P0,P1]=CP.PAUSA;
const car=()=>x.G?.car||x.G, cop=()=>x.G?.modo==='copa'?x.G:x.G?.cop||null;
const com=(g,f)=>{ const a=x.G; x.G=g; try{ return f(); } finally { x.G=a; } };
// a ligação não entra no arquivo salvo: cada lado é gravado à parte
const ligar=(a,b)=>{ for (const [o,k,v] of [[a,'cop',b],[b,'car',a]]) Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false}); };
const nome=sg=>MU.nac(sg,2030)[0], cod=sg=>MU.nac(sg,2030)[1], art=(sg,k)=>MU.art({n:nome(sg),sg},k), pl=sg=>MU.genero(nome(sg)).length===2, Cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
// semanas do ano: sorteio, convites, fim das candidaturas, convocação
const SEM={sorteio:12,convites:14,limite:19,lista:20};
const dataTx=(s,d=0)=>com(car(),()=>x.data(s,d)).toLocaleDateString('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'});
const hojeC=g=>(g.sem-P0)*7+(g.dia||0); // dia da Copa que corresponde à data da carreira
const casa=()=>{ const g=car(), p=g.eu.na??g.L[g.C[g.eu.c].l].p; return PX.siglas()[D().paises[p]]||null; };
const doGrupo=sg=>{ const g=car().sl.gr, i=g.findIndex(q=>q.some(t=>t[0]===sg)); return i<0?null:{i,l:'ABCDEFGHIJKL'[i],op:g[i].filter(t=>t[0]!==sg)}; };
const forcaDe=sg=>car().sl.gr.flat().find(t=>t[0]===sg)?.[1]||0;
const meta=sg=>{ const l=car().sl.gr.flat().sort((a,b)=>b[1]-a[1]); return MU.META[MU.metaDe({rk:l.findIndex(t=>t[0]===sg)+1},48)][0]; };

// ---------- antes da Copa ----------
function sorteio(){ const g=car(), z=PX.sorteio(g.ano,{carreira:g,bonus:g.sn?{[g.sn.sg]:2.5}:null}); g.sl={a:g.ano,s:z.sd.s,gr:z.gr.map(q=>q.map(t=>[t.sg,Math.round(t.f*10)/10,t.sede?1:0,t.rep?1:0]))}; const cs=casa(), q=cs&&doGrupo(cs);
  x.msg('trofeu',`Copa de ${g.ano}: grupos sorteados`,`A Copa ${/^(Est|Emi)/.test(z.sd.s)?'nos':''} começa em ${dataTx(P0)}. Sede: ${z.sd.s}. ${q?`${Cap(art(cs,'o'))} ${pl(cs)?'caíram':'caiu'} no Grupo ${q.l}, com ${lista(q.op.map(t=>nome(t[0])))}.`:cs?`${Cap(art(cs,'o'))} não se ${pl(cs)?'classificaram':'classificou'}.`:''}`.replace('A Copa  ','A Copa '),{sl:1}); }
const lista=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l[0]||'';
// a reputação do treinador contra a força da seleção; o país onde ele trabalha dá um empurrão
const quer=sg=>{ const g=car(); return clamp(.5+(g.eu.rep+(sg===casa()?7:0)-forcaDe(sg))*.06,.03,.97); };
function convidar(){ const g=car(), s=g.sl; s.cvd=1; if (g.jg) return; const l=s.gr.flat();
  if (g.sn){ if (l.some(t=>t[0]===g.sn.sg)){ s.sg=g.sn.sg; const q=doGrupo(s.sg); return x.msg('trofeu',`Você vai à Copa com ${art(s.sg,'o')}`,`Seu contrato vale até o fim da Copa. Grupo ${q.l}, com ${lista(q.op.map(t=>nome(t[0])))}. A convocação é em ${dataTx(SEM.lista)}.`,{sl:1}); } x.msg('diretoria',`${Cap(art(g.sn.sg,'o'))} fora da Copa`,'A seleção não se classificou, e a federação encerrou o seu contrato.'); g.sn=null; }
  const cs=casa(), ok=l.map(t=>({sg:t[0],f:t[1],q:quer(t[0])})).sort((a,b)=>b.f-a.f), bons=ok.filter(t=>t.q>=.42), inv=[], poe=t=>{ if (t&&inv.length<4&&!inv.includes(t.sg)) inv.push(t.sg); };
  poe(bons.find(t=>t.sg===cs)); poe(pick(bons.slice(0,4))); poe(pick(bons.slice(4,12))); poe(pick(bons.slice(9,26))); if (!inv.length) emb(ok.slice(-6)).slice(0,2).forEach(poe); s.inv=inv;
  x.msg('trofeu',inv.length>1?`${inv.length} seleções querem você na Copa`:`${Cap(art(inv[0],'o'))} ${pl(inv[0])?'querem':'quer'} você na Copa`,`${lista(inv.map(nome))}. O trabalho é só durante a Copa, quando as ligas param. Você continua no clube.`,{pare:1,sl:1}); }
function aceitar(sg){ const g=car(), s=g.sl; if (s.sg||g.sem>=P0) return false; s.sg=sg; s.inv=null; s.cd=null; const q=doGrupo(sg); com(g,()=>x.msg('trofeu',`Você é o técnico ${art(sg,'do')}`,`Grupo ${q.l}, com ${lista(q.op.map(t=>nome(t[0])))}. Meta da federação: ${meta(sg)}. A convocação dos 26 é em ${dataTx(SEM.lista)}.`,{sl:1})); if (g.cop) assumir(); return true; }
function recusar(){ const s=car().sl; s.inv=[]; s.cd=null; }
// até duas candidaturas por Copa, com resposta em quatro dias
function oferecer(sg){ const g=car(), s=g.sl; if (s.sg||(s.nc||0)>=2||s.cd?.some(c=>c[0]===sg)||g.sem>SEM.limite) return false; s.nc=(s.nc||0)+1; (s.cd=s.cd||[]).push([sg,com(g,x.diaAbs)+4]); return true; }
function respostas(){ const g=car(), s=g.sl, h=x.diaAbs(); for (const c of s.cd||[]) if (h>=c[1]&&!s.sg){ s.cd=s.cd.filter(z=>z!==c); if (R()<quer(c[0])) aceitar(c[0]); else x.msg('diretoria',`${Cap(art(c[0],'o'))} ${pl(c[0])?'preferiram':'preferiu'} outro técnico`,'A federação agradeceu o seu interesse.',{sl:1}); } }
// carreira de jogador: a pessoa só vai à Copa se o técnico da seleção chamar
function craque(){ const g=car(), c=g.cop, s=g.sl; s.cv=1; s.jr=x.JG.paraACopa(g,c); if (s.jr<1) return; s.sg=casa(); assumir(); c.C[c.eu.c].sel=0; }
// elencos das 48 com os jogadores de agora. A lista da sua seleção é você quem fecha
function montar(){ const g=car(), s=g.sl, ini=x.data(P0,0).toISOString().slice(0,10); try{ PX.nova(s.a,{carreira:g,gr:s.gr,folga:0,ini}); ligar(g,x.G); if (g.jg) craque(); else if (s.sg) assumir(); } finally { x.G=g; }
  if (g.jg&&s.jr){ const cs=casa(), q=doGrupo(cs); return s.jr>0?x.msg('trofeu','Você vai à Copa do Mundo',`O técnico ${art(cs,'do')} chamou você. Grupo ${q.l}, com ${lista(q.op.map(t=>nome(t[0])))}. A Copa começa em ${dataTx(P0)}.`,{pare:1,sl:1}):x.msg('trofeu','Você ficou fora da Copa',`${s.jr<-1?`Você ainda se recupera da lesão, e o técnico ${art(cs,'do')} não pôde esperar`:`O técnico ${art(cs,'do')} levou outros nomes`}. As ligas param em ${dataTx(P0)} e voltam depois da final.`,{pare:1,sl:1}); }
  if (s.sg) x.msg('trofeu','Hora de convocar',`Escolha os 26 ${art(s.sg,'do')} até ${dataTx(P0-1,6)}. Quem você não chamar fica no clube, descansando.`,{pare:1,sl:1}); else x.msg('trofeu',`A Copa de ${s.a} vem aí`,`Os 48 elencos estão fechados. As ligas param em ${dataTx(P0)} e voltam depois da final.`,{sl:1}); }
function assumir(){ const g=car(), c=g.cop, s=g.sl; com(c,()=>{ const i=c.C.findIndex(t=>t.sg===s.sg); MU.comandar(i,g.eu.n,g.eu.vis); }); }
const minhaSel=()=>{ const c=cop(); return c?.eu?c.C[c.eu.c]:null; };
// candidatos à lista com os jogadores do clube como estão hoje; quem já foi chamado vem marcado
function candidatos(){ const g=car(), c=minhaSel(), s=g.sl; PX.renovar(g,c.na); const r=PX.candidatos(c); if (s.cv){ const t=new Set(c.e.map(i=>cop().P[i].ci)); r.s=new Set(r.l.filter(q=>t.has(q.ci))); } return r; }
function convocar(l){ const c=cop(), t=minhaSel(); com(c,()=>{ PX.convocar(t.i,l); refazerTime(c,t); }); car().sl.cv=1; }
const refazerTime=(c,t)=>{ c.tat={...c.tat,fm:t.fm,xi:x.escalar(t.e,t.fm),bat:{},prog:[],cap:null}; };
// no primeiro dia: cada um chega como está no clube, e quem se machucou é cortado
function comecar(){ const g=car(), c=g.cop, s=g.sl, meu=minhaSel(); let pool=null; s.on=1; com(c,()=>{ for (const t of c.C){ let mudou=false; for (const i of t.e.slice()){ const p=c.P[i]; if (p.ci==null) continue; const q=g.P[p.ci]; p.o=q.o; if (!(q.le>1)&&q.c!==-2) continue; pool=pool||PX.daCarreira(g); const tem=new Set(t.e.map(k=>c.P[k].ci)), v=(pool.get(t.na)||[]).filter(z=>!tem.has(z.ci)&&!z.lesao&&(SETOR[z.p[0]]===SETOR[p.p[0]])).sort((a,b)=>b.o-a.o)[0]; if (!v) continue; const n=p.n; PX.trocar(c,t,i,v); mudou=true; if (t===meu) for (const y of [c,g]) com(y,()=>x.msg('medico',`${n} está fora da Copa`,`Machucou antes da estreia. ${v.n} entra na lista.`,{pare:1})); } t.r=null; x.forca(t); if (mudou&&t===meu) refazerTime(c,t); } if (meu) c.tat.xi=x.escalar(meu.e,c.tat.fm); });
  if (c.jg&&c.P[c.jg.p].ci!==g.jg.p){ c.jg=null; c.eu=null; s.sg=null; g.jg.sel.na=0; for (const y of [c,g]) com(y,()=>x.msg('medico','Você foi cortado da Copa','A lesão não passou a tempo. A seleção vai sem você.',{pare:1,sl:1})); return; }
  if (c.jg) return x.msg('trofeu',`A Copa de ${s.a} começou`,`As ligas pararam. ${Cap(art(s.sg,'o'))} ${pl(s.sg)?'estreiam':'estreia'} em ${com(c,()=>MU.dataDe(MU.proximo(meu.i).d)).toLocaleDateString('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'})}.`,{pare:1,sl:1});
  if (meu){ g.cnt.csel=(g.cnt.csel||0)+1; if (!s.cv){ s.cv=1; x.msg('trofeu','A comissão fechou a lista','Você não convocou a tempo, e a comissão técnica escolheu os 26.'); } } x.msg('trofeu',`A Copa de ${s.a} começou`,meu?`As ligas pararam. ${Cap(art(s.sg,'o'))} ${pl(s.sg)?'estreiam':'estreia'} em ${com(c,()=>MU.dataDe(MU.proximo(meu.i).d)).toLocaleDateString('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'})}.`:'As ligas pararam até a final. Acompanhe os jogos na tela da Copa.',{pare:1,sl:1}); }

// ---------- um dia nos dois ----------
// roda depois de cada dia do clube. copas.json pode ainda estar chegando: cada passo espera por ele
function depoisDoClube(){ const g=x.G; if (!CP.temCopa(g.ano)||!MU.B||g.sem>x.W) return; if (g.sl?.a!==g.ano&&g.sem>=SEM.sorteio&&g.sem<=P1) sorteio(); const s=g.sl; if (!s||s.a!==g.ano||s.fim) return;
  if (!s.cvd&&g.sem>=SEM.convites&&g.sem<SEM.lista) convidar(); if (s.cd?.length) respostas(); if (s.inv?.length&&g.sem>SEM.limite){ s.inv=[]; } if (!g.cop&&g.sem>=SEM.lista&&g.sem<=P1) montar(); const c=g.cop; if (!c) return; if (!s.on&&g.sem>=P0) comecar();
  let n=0; while (s.on&&!s.fim&&c.hoje<hojeC(g)&&n++<50) passarCopa(null); }
function passarCopa(M){ const c=cop(); com(c,()=>MU.passarDia(M)); fecharSe(); }
// chamado depois de um dia jogado na tela da seleção: o clube anda junto
function depoisDaCopa(){ const g=car(), c=cop(); fecharSe(); if (g.sem<=x.W&&hojeC(g)<c.hoje) com(g,()=>x.diaClube()); }
const fecharSe=()=>{ const c=cop(), s=car().sl; if (c.cups[0].camp!=null&&!s.fim) encerrar(); };
// partida da sua seleção hoje, vista do lado do clube
const jogo=()=>{ const g=car(), c=g.cop; return c&&g.sl?.on&&!g.sl.fim&&c.eu&&c.hoje===hojeC(g)?com(c,()=>{ const z=MU.jogoHoje(); return z&&c.jg&&!x.JG.vai()?null:z; }):null; };
// jogos da Copa em um dia da carreira (0 = hoje), para o calendário do clube
function noDia(k){ const g=car(), c=g.cop; if (!c||g.sl.fim) return null; const d=hojeC(g)+k; if (d<0) return null; return com(c,()=>{ const l=MU.doDia(d), m=c.eu?.c, j=m!=null&&l.find(z=>z.h===m||z.a===m); return l.length?{n:l.length,op:j?c.C[j.h===m?j.a:j.h]:null}:null; }); }

// ---------- depois da final ----------
function encerrar(){ const g=car(), c=g.cop, s=g.sl, k=c.cups[0], e=c.eu, par=i=>i==null?null:[c.C[i].n,c.C[i].nac,c.C[i].sg]; s.fim=1; const pr=com(c,()=>MU.premios()), ar=c.P.filter(p=>p.g).sort((a,b)=>b.g-a.g||b.as-a.as||a.j-b.j)[0], bo=c.P[pr.bola[0]];
  const h={a:s.a,s:c.sede,pod:[k.camp,k.vice,k.ter,k.qua].map(par),art:ar?[ar.n,ar.g,c.C[ar.c].n]:null,bola:bo?[bo.n,c.C[bo.c].n]:null}; const melhores=new Set(pr.sel);
  com(g,()=>{ // o que a Copa fez com cada jogador
    const deuC=[]; for (const p of c.P){ const q=p.ci!=null?g.P[p.ci]:null; if (!q||q.c===-2) continue; const meu=!g.livre&&q.c===g.eu.c, id=g.ano-q.by; if (p.le>6){ q.le=Math.max(q.le||0,Math.ceil(p.le/7)); if (!meu) g.inj.add(q.i); } if (p.j>=3&&id<=24&&q.o<q.pt) q.o=Math.min(q.pt,q.o+.2+R()*.7); if (melhores.has(p.i)){ q.o=Math.min(96,q.o+.4); q.pt=Math.max(q.pt,Math.ceil(q.o)); } if (q.c>=0) g.C[q.c].r=null;
      if (meu&&p.j){ q.en=Math.min(q.en??100,Math.max(48,94-p.j*5)); q.mo=clamp((q.mo??70)+(p.c===k.camp?12:p.g?5:2),0,100); deuC.push([p,q]); } }
    if (deuC.length){ const w=deuC.filter(([p])=>p.c===k.camp), gl=deuC.filter(([p])=>p.g).sort((a,b)=>b[0].g-a[0].g); x.msg('elenco','Seus jogadores voltaram da Copa',`${lista(deuC.map(([p])=>p.n).slice(0,6))}${deuC.length>6?' e mais '+(deuC.length-6):''}. ${w.length?`${lista(w.map(([p])=>p.n))} ${w.length>1?'são campeões':'é campeão'} do mundo. `:''}${gl.length?`Gols: ${gl.slice(0,4).map(([p])=>`${p.n} ${p.g}`).join(', ')}. `:''}Eles chegam cansados.`,{ps:deuC.slice(0,6).map(([,q])=>q.i)}); }
    if (e&&c.jg) x.JG.voltaDaCopa(c,pr); else if (e){ const [v,f]=com(c,()=>MU.fase(e.c)), ok=com(c,()=>MU.metaOk()), alvo=MU.META[c.meta][1], t=c.C[e.c], camp=k.camp===e.c, vm=Math.round(x.salTec()*(ok?1.5:.5)*(1+v*.9)/1e3)*1e3; h.eu={sg:t.sg,v,f,j:e.j,vi:e.v,em:e.em,de:e.d,gp:e.gp||0,gc:e.gc||0,ok:ok?1:0};
      g.eu.rep=clamp(g.eu.rep+(ok?1.2+v*.8:-1.1*Math.max(1,alvo-v))+(camp?3:0),35,97); g.eu.din=(g.eu.din||0)+vm; if (camp){ g.eu.tit.push([s.a,'Copa do Mundo',-1,t.n,t.nac]); g.cnt.cmu=(g.cnt.cmu||0)+1; } if (ok){ g.sn={sg:t.sg,ate:s.a+4}; } else g.sn=null;
      x.msg('trofeu',camp?`${Cap(MU.art(t,'o'))} ${MU.plural(t)?'são':'é'} ${MU.campeaDe(t.n)} do mundo com você`:`Fim da Copa para ${MU.art(t,'o')}`,`${camp?'O país inteiro está na rua.':`Campanha: ${f.toLowerCase()}, ${e.v} ${e.v===1?'vitória':'vitórias'} em ${e.j} ${e.j===1?'jogo':'jogos'}.`} A federação pagou ${x.dm(vm)}. ${ok?`Você fica no cargo até a Copa de ${s.a+4}.`:'A meta não foi cumprida, e a federação vai procurar outro técnico.'}`,{sl:1}); }
    else x.msg('trofeu',`${h.pod[0][0]}: ${MU.campeaDe(h.pod[0][0])} do mundo`,`${Cap(MU.art(c.C[k.camp],'o'))} venceu a Copa de ${s.a}, e ${MU.art(c.C[k.vice],'o')} ficou com o vice. ${h.art?`Artilheiro: ${h.art[0]}, ${h.art[1]} gols.`:''}`,{sl:1});
    (g.sh=g.sh||[]).push(h); x.conquistas(); }); }
function virarAno(){ const g=x.G; if (g.cop) g.cop=null; g.sl=null; if (g.sn&&g.sn.ate<g.ano) g.sn=null; }
function sair(){ const g=car(); g.sn=null; }

// ---------- qual dos dois está na tela ----------
const focar=n=>{ const c=cop(), g=car(); x.G=n&&c?c:g; return x.G; };
const naBarra=()=>{ const g=car(); return !!g.cop&&(!g.sl.fim||g.sem<=P1+2); };
const exportar=s=>{ const g=car(); return g.cop?`${s.slice(0,-1)},"cop":${com(g.cop,()=>MU.exportar())}${x.G!==g?',"foco":1':''}}`:s; };
function importar(o){ if (!o.cop||!MU.B) return; const g=x.G; PX.siglas(); MU.importar(o.cop); ligar(g,x.G); if (!o.foco) x.G=g; }
return {SEM,car,cop,com,nome,cod,art,pl,casa,doGrupo,forcaDe,meta,quer,dataTx,hojeC,aceitar,recusar,oferecer,candidatos,convocar,minhaSel,depoisDoClube,depoisDaCopa,jogo,noDia,virarAno,sair,focar,naBarra,exportar,importar,P0,P1};
};
if (typeof module!=='undefined') module.exports=SELECAO;
