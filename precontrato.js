// Pré-contrato: nos seis meses finais do vínculo o jogador pode acertar com outro clube e sair de graça no fim do ano.
'use strict';
const PRECONTRATO = x => {
const {R,ri,rr,pick,clamp,hash,idade,valor,msg,noticia,caixa,dm,art,Art,semAbs}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i], C=i=>x.G.C[i];
const mil=v=>Math.round(v/1e3)*1e3, cem=v=>Math.round(v/100)*100;
const INI=25; // primeira semana de julho
const aberto=()=>{ const g=G(); return g.sem>=INI&&g.sem<=x.W; };
const garantir=()=>{ const g=G(); g.pcs=g.pcs||[]; };
const de=i=>(G().pcs||[]).find(q=>q.p===i)||null;
const acaba=p=>p.c>=0&&p.par<0&&p.ce<=G().ano&&!(G().apo||[]).includes(p.i);

// ---------- contratar ----------
const podeOferecer=p=>aberto()&&!G().livre&&p.c!==G().eu.c&&acaba(p)&&!de(p.i)&&!x.banido();
// luvas pagas na assinatura: o clube não recebe nada, e o jogador cobra por isso
const luvas=p=>mil(valor(p)*(idade(p)>=32?.22:.35)*(1-x.dom('negociar')*.015));
const pedida=p=>cem(x.pedidaSalario(p)*1.12);
// quem é importante em clube do mesmo tamanho ou maior prefere renovar. A resposta de cada um não muda durante o ano
function topa(p){ const c=C(p.c), k=x.rankNoClube(p), h=hash(p.n+'pc'+G().ano)%100; if (!x.interesse(p)) return {ok:0,x:`${p.n} não quer jogar ${art(meu(),'no')} agora.`}; const v=34+(meu().rep-c.rep)*5+(k>=15?26:k>=10?12:k<4?-14:0)+(idade(p)>=31?10:0); return h<v?{ok:1}:{ok:0,x:`${p.n} prefere renovar com ${art(c,'o')}.`}; }
// a folha do ano que vem: sai quem não renovou, entra quem já assinou
const reservado=()=>(G().pcs||[]).filter(q=>q.c===G().eu.c).reduce((s,q)=>s+(q.w||0),0);
const livra=()=>meu().e.map(P).filter(acaba).reduce((s,p)=>s+(p.w||0),0);
const cabe=w=>x.NG.cabe(w+reservado(),livra());
function propor(p,w,anos){ if (!podeOferecer(p)) return {r:'nao',x:'Ele não pode mais assinar pré-contrato.'}; const g=G(), t=topa(p); if (!t.ok) return {r:'nao',x:t.x}; if (!cabe(w)) return {r:'teto',x:`A diretoria não aprova: a folha do ano que vem passaria do teto de ${dm(g.tsal)} por mês.`};
  const n=x.nego(p), q=n.wp||pedida(p), k=anos===1&&idade(p)<29?1.08:anos>=4&&idade(p)<30?.98:1; if (n.xp) return {r:'nao',x:'Ele não quer mais negociar.'}; if (w>=q*k*.98) return {r:'sim'}; n.sp=(n.sp||0)+1; if (n.sp>=4){ n.xp=1; return {r:'nao',x:'Ele perdeu o interesse na proposta.'}; } n.wp=cem(q*.97); return {r:'contra',v:cem(n.wp*k)}; }
function assinar(p,w,anos,o){ const g=G(), v=Math.max(luvas(p),o?.lu||0); garantir(); if (g.cx<v) return false; caixa(-v,'Luvas do pré-contrato: '+p.n); g.pcs.push({p:p.i,c:g.eu.c,w,an:anos,...(o?{o:{pa:o.pa,bg:o.bg||0,mc:o.mc||0}}:{})}); noticia(`${meu().n} acerta pré-contrato com ${p.n} (${C(p.c).n}).`); msg('contrato',`${p.n} assinou pré-contrato`,`Ele joga até o fim do ano ${art(C(p.c),'no')} e chega de graça em janeiro de ${g.ano+1}.`,{p:p.i}); x.torcida(['pc'],{j:p.n},2); return true; }

// ---------- perder ----------
// um clube de fora procura quem está em fim de contrato; você tem duas semanas para renovar
function assedio(p){ const c=x.compradorPara(p,-2,10); if (!c||c.ban) return 0; p.pc={c:c.i,ate:semAbs()+2}; msg('contrato',`${Art(c,'o')} quer ${p.n} de graça`,`O contrato dele acaba no fim do ano e ele já pode assinar com outro clube. Você tem 2 semanas para renovar.`,{p:p.i,ev:'pc',pare:1}); return 1; }
function semana(){ const g=G(); garantir(); g.pcs=g.pcs.filter(q=>{ const p=P(q.p); return p&&p.c>=0&&p.ce<=g.ano&&p.c!==q.c; }); if (!aberto()) return;
  let abertos=meu().e.filter(i=>P(i).pc).length;
  for (const i of meu().e.slice()){ const p=P(i); if (!acaba(p)||de(i)){ if (p.pc&&!acaba(p)) delete p.pc; continue; }
    if (p.pc){ if (semAbs()<=p.pc.ate) continue; const c=C(p.pc.c), fica=.12+((p.mo??70)>=76?.25:0)+(x.GR.kSal(p)<1?.2:0); delete p.pc; g.msgs.forEach(m=>{ if (m.ev==='pc'&&m.p===i) m.ok=1; }); if (R()<fica){ msg('contrato',`${p.n} recusou ${art(c,'o')}`,'Ele prefere ouvir a sua proposta antes de decidir. Renove logo.',{p:i}); continue; } g.pcs.push({p:i,c:c.i}); x.GR.muda(p,-3); msg('contrato',`${p.n} assinou com ${art(c,'o')}`,'Ele joga com você até o fim do ano e depois sai de graça.',{p:i,pare:1}); noticia(`${p.n} (${meu().n}) assina pré-contrato com ${art(c,'o')}.`); x.torcida(['pe'],{j:p.n},2); continue; }
    if (abertos<2&&R()<(p.o>=meu().rep-1?.06:p.o>=meu().rep-5?.04:.02)*((p.mo??70)<50?1.8:1)&&assedio(p)) abertos++; }
  outros(); }
// os outros clubes também se acertam entre si
function outros(){ const g=G(); if (R()>.4) return; for (let k=0;k<400;k++){ const p=pick(g.P); if (p.c<0||p.c===g.eu.c||p.o<73||!acaba(p)||de(p.i)||x.rankNoClube(p)<2&&R()<.7) continue; const c=x.compradorPara(p,-2,8); if (!c||c.ban) continue; g.pcs.push({p:p.i,c:c.i}); noticia(`${p.n} (${C(p.c).n}) assina pré-contrato com ${art(c,'o')}.`); return; } }

// ---------- virada do ano ----------
// chamada quando o contrato de p acabou. Devolve o clube de destino, ou nulo
function destino(p){ const q=de(p.i); return q&&C(q.c)&&q.c!==p.c?q:null; }
function chegar(p,q){ const g=G(), a=C(p.c), eu=!g.livre&&q.c===g.eu.c, sai=!g.livre&&p.c===g.eu.c; x.mover(p,q.c); if (eu){ p.w=q.w||p.w; p.ce=g.ano+(q.an||2)-1; p.mo=80; p.jc=0; delete p.lst; x.aplicar?.(p,q.o); g.trans.unshift([g.ano,0,'+',p.n,a.n+' (pré-contrato)',0]); } else { p.ce=g.ano+1+ri(4); if (sai) g.trans.unshift([g.ano,0,'-',p.n,C(q.c).n+' (fim de contrato)',0]); } return eu?1:0; }
const meusNovos=()=>{ const g=G(); return g.livre?[]:(g.pcs||[]).filter(q=>q.c===g.eu.c).map(q=>[P(q.p),q]).filter(z=>z[0]); };
return {cabe,INI,aberto,garantir,de,acaba,podeOferecer,luvas,pedida,topa,propor,assinar,semana,destino,chegar,meusNovos,reservado};
};
if (typeof module!=='undefined') module.exports=PRECONTRATO;
