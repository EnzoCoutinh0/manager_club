// Negócios do clube: jogadores seus emprestados, troca na proposta, bônus e revenda, opção de compra, favoritos, teto salarial e relatório de um jogador.
'use strict';
const NEGOCIOS = x => {
const {R,ri,rr,pick,clamp,hash,idade,valor,msg,noticia,dm,caixa,salBase,semAbs,mover,dom,art,Art,D}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i], C=i=>x.G.C[i];
const conta=(p,f)=>{ const j=Math.max(0,p.j-f.j), g=Math.max(0,p.g-f.g); return `${j} ${j===1?'jogo':'jogos'}, ${g} ${g===1?'gol':'gols'}`; };
const mil=v=>Math.round(v/1e3)*1e3, conf=c=>x.D.conf[G().L[c.l].p], pais=c=>x.paisC(c);

// ---------- emprestar jogadores seus ----------
const PAPEL=['Titular','Rodízio','Reserva'];
const papel=(p,c)=>{ let k=0; for (const i of c.e) if (P(i).o>p.o) k++; return k<8?0:k<15?1:2; };
// até quatro clubes por semana: dois do país e dois de fora, sempre com nível parecido com o do jogador
function interessados(p){ const s=semAbs(), eu=meu(), l=G().C.filter(c=>!c.sel&&!c.ban&&c.e.length<32&&c.rep-p.o>-7&&c.rep-p.o<5&&conf(c)===conf(eu)).map(c=>[hash(c.n+p.i+s),c]).sort((a,b)=>a[0]-b[0]).map(z=>z[1]), ca=l.filter(c=>pais(c)===pais(eu)).slice(0,2);
  return ca.concat(l.filter(c=>pais(c)!==pais(eu)).slice(0,4-ca.length)).map(c=>{ const q=papel(p,c); return {c:c.i,papel:q,pct:q===0?1:q===1?.75:.5,taxa:mil(valor(p)*(q===0?.04:.02))}; }).sort((a,b)=>a.papel-b.papel); }
const podeSair=p=>p.c===G().eu.c&&p.par<0&&!p.le&&x.janela()&&meu().e.length>16&&p.ce>=G().ano;
function emprestarPara(p,o){ const g=G(), c=C(o.c); if (!podeSair(p)) return false; const w=p.w, jc=p.jc, bs=p.bs, tj=p.tj, mo=p.mo, cl={}; for (const k of ['pl','bg','mc']) if (p[k]) cl[k]=p[k]; mover(p,c.i,true); g.fora[p.i]={w,pct:o.pct,ini:semAbs(),j:p.j,g:p.g,jc,mo,...(bs?{bs,tj}:{}),...(Object.keys(cl).length?{cl}:{})}; if (o.taxa) caixa(o.taxa,'Taxa de empréstimo: '+p.n); g.trans.unshift([g.ano,g.sem,'-',p.n,c.n+' (empréstimo)',o.taxa]); return true; }
function trazer(i){ const g=G(), f=g.fora[i], p=P(i); delete g.fora[i]; if (!p||p.c===-2||p.par!==g.eu.c) return null; p.w=f.w; mover(p,g.eu.c); p.jc=f.jc; p.mo=clamp((f.mo||70)+(p.j-f.j>=12?8:-4),40,95); if (f.bs){ p.bs=f.bs; p.tj=f.tj; } if (f.cl) Object.assign(p,f.cl); return p; }
const podeChamar=i=>x.janela()&&semAbs()-G().fora[i].ini>=6;
// fim do ano: todos voltam e o relatório diz como foi
function voltarTodos(){ const g=G(), o=[]; for (const i of Object.keys(g.fora).map(Number)){ const de=C(P(i)?.c)?.n, f=g.fora[i], p=trazer(i); if (p) o.push(`${p.n} (${de}): ${conta(p,f)}`); } if (o.length) msg('elenco','Emprestados de volta',o.join('. ')+'.'); }
const custoFora=()=>Object.values(G().fora||{}).reduce((s,f)=>s+f.w*(1-f.pct),0);

// ---------- proposta com troca, bônus e parte da revenda ----------
const valorTroca=(q,ci)=>{ const d=C(ci).rep-q.o; return mil(valor(q)*(d>7?.3:d>3?.62:d>=-9?.85:.6)*(q.sai?.7:1)); };
const extras=(p,q)=>(q.tr||[]).reduce((s,i)=>s+(P(i)?.c===G().eu.c?valorTroca(P(i),p.c):0),0)+(q.bon||0)*.6+(q.rev||0)*valor(p)*.55;
const vale=(p,q)=>q.v/(q.n>1?1.05:1)+extras(p,q);
// depois da compra: entrega os jogadores da troca e guarda as cláusulas
function aoComprar(p,q,de){ const g=G(); for (const i of q.tr||[]){ const t=P(i); if (!t||t.c!==g.eu.c||de<0) continue; mover(t,de); t.ce=g.ano+2+ri(2); g.trans.unshift([g.ano,g.sem,'-',t.n,C(de).n+' (troca)',0]); noticia(`${t.n} vai para ${art(C(de),'o')} na troca por ${p.n}.`); }
  if (q.bon) g.bon.push({p:p.i,v:q.bon,c:de}); if (q.rev) g.rev[p.i]={pct:q.rev,c:de}; }
// venda de um jogador seu: paga a parte prometida ao antigo clube
function aoVender(p,v){ const g=G(), r=g.rev[p.i]; g.bon=g.bon.filter(b=>b.p!==p.i); if (!r) return 0; delete g.rev[p.i]; const t=mil(v*r.pct); if (t) caixa(-t,`Parte ${C(r.c)?art(C(r.c),'do'):'do antigo clube'} na venda: ${p.n}`); return t; }
// jogador que você vendeu com parte da revenda e que trocou de clube outra vez
function revenda(p,v){ const g=G(), k=g.rvd.findIndex(r=>r.p===p.i); if (k<0||!(v>0)) return; const r=g.rvd.splice(k,1)[0], t=mil(v*r.pct); caixa(t,'Parte da revenda: '+p.n); msg('mercado',`${p.n} rendeu mais ${dm(t)}`,`Ele foi vendido por ${dm(v)} e você tinha direito a ${Math.round(r.pct*100)}%.`,{p:p.i,pare:1}); }

// ---------- empréstimo com opção de compra ----------
const precoOpcao=p=>mil(valor(p)*1.12);
function exercer(p,w,anos){ const g=G(), o=g.opc[p.i]; if (!o||p.c!==g.eu.c||g.cx<o.v||x.banido()) return false; p.par=-1; p.w=w; p.ce=g.ano+anos; delete g.opc[p.i]; caixa(-o.v,'Opção de compra: '+p.n); g.trans.unshift([g.ano,g.sem,'+',p.n,(C(o.c)?.n||'')+' (opção)',o.v]); g.an.cp=(g.an.cp||0)+1; if (!(g.cnt.comM>=o.v)) g.cnt.comM=o.v; noticia(`${meu().n} compra ${p.n} em definitivo por ${dm(o.v)}.`); return true; }

// ---------- favoritos ----------
const favorito=i=>(G().fav||[]).includes(i);
function favoritar(i){ const g=G(); g.fav=favorito(i)?g.fav.filter(z=>z!==i):[...(g.fav||[]),i].slice(-60); return favorito(i); }
function aoMover(p,de,para){ const g=G(); if (!g.fav?.length||!favorito(p.i)||para===g.eu.c||de===g.eu.c||g.sem===0&&g.dia===0&&para>=0&&p.par===para) return; msg('fav',para>=0?`${p.n} foi para ${art(C(para),'o')}`:para===-1?`${p.n} está sem clube`:`${p.n} se aposentou`,para===-1?`Ele está na sua lista de favoritos e ${x.UL.taxa(p)?'só paga a taxa da liga':'pode assinar sem custo'}.`:'Ele está na sua lista de favoritos.',{p:p.i,...(para===-1?{pare:1}:{})}); }
function avisosFav(){ const g=G(); if (!g.fav?.length) return; const jan=x.janela(); for (const i of g.fav){ const p=P(i); if (!p||p.c<0||p.c===g.eu.c) continue; if (jan&&R()<.05&&p.ce<=g.ano&&!p.fv){ p.fv=1; msg('fav',`${p.n} tem contrato até o fim do ano`,`${Art(C(p.c),'o')} aceita menos agora: ${dm(x.pedida(p))}.`,{p:i}); } } }

// ---------- teto salarial ----------
const cem=v=>Math.round(v/100)*100;
function fixarTeto(){ const g=G(), c=meu(); g.tsal=cem(Math.max(x.folha()*1.07,27*salBase(c.rep-2.5)*1.18)*(.92+g.conf/500)); g.tsp=0; }
const cabe=(w,tira=0)=>!G().tsal||w<=tira||x.folha()+custoFora()-tira+w<=G().tsal;
function pedirTeto(){ const g=G(); if (g.tsp) return 'A diretoria já respondeu nesta temporada.'; g.tsp=1; if (R()<g.conf/110+dom('negociar')*.04-.1&&g.cx>0){ g.tsal=cem(g.tsal*rr(1.1,1.2)); return 'A diretoria aumentou o teto para '+dm(g.tsal)+' por mês.'; } g.conf=clamp(g.conf-2,0,100); return 'A diretoria manteve o teto. Venda ou empreste jogadores para abrir espaço.'; }

// ---------- observar um jogador ----------
const custoObs=()=>mil(G().alvo*.0015)||1000;
function observar(p){ const g=G(); if (g.olh.length>=3||g.cx<custoObs()||g.vis[p.i]||g.olh.some(o=>o.pl===p.i)) return false; caixa(-custoObs(),'Observação: '+p.n); g.olh.push({pl:p.i,d:x.dabs()+3+ri(4)}); return true; }

// ---------- toda semana ----------
function semana(){ const g=G(); avisosFav();
  for (const b of g.bon.slice()){ const p=P(b.p); if (!p||p.c!==g.eu.c){ g.bon.splice(g.bon.indexOf(b),1); continue; } if ((p.jc||0)>=20){ g.bon.splice(g.bon.indexOf(b),1); caixa(-b.v,'Bônus por 20 jogos: '+p.n); msg('mercado','Bônus pago por '+p.n,`Ele chegou a 20 jogos e ${C(b.c)?art(C(b.c),'o'):'o antigo clube'} recebeu ${dm(b.v)}.`,{p:p.i}); } }
  if (x.janela()) for (const r of g.rvd.slice()){ const p=P(r.p); if (!p||p.c<0){ g.rvd.splice(g.rvd.indexOf(r),1); continue; } if (R()<.02&&p.par<0&&p.c!==g.eu.c){ const c=x.compradorPara(p,-4,10); if (c){ const v=mil(valor(p)*rr(.95,1.3)); noticia(`${c.n} contrata ${p.n} (${C(p.c).n}) por ${dm(v)}.`); mover(p,c.i); p.ce=g.ano+2+ri(3); revenda(p,v); } } }
  if (g.sem%12===0&&g.sem&&g.sem<44){ const l=Object.keys(g.fora).map(i=>[P(i),g.fora[i]]).filter(z=>z[0]&&C(z[0].c)); if (l.length) msg('elenco','Como estão os emprestados',l.map(([p,f])=>`${p.n} (${C(p.c).n}): ${conta(p,f)}`).join('. ')+'.'); }
  if (g.sem===40) for (const i in g.opc){ const p=P(i); if (p?.c===g.eu.c) msg('mercado',`A opção de compra de ${p.n} está acabando`,`Você pode comprar por ${dm(g.opc[i].v)} até o fim da temporada, na ficha dele.`,{p:p.i,pare:1}); }
  if (g.sem%8===3&&g.tsal&&x.folha()+custoFora()>g.tsal*1.04){ g.conf=clamp(g.conf-3,0,100); msg('diretoria','A folha passou do teto',`O elenco custa ${dm(x.folha()+custoFora())} por mês e o teto é ${dm(g.tsal)}. A diretoria quer que você corte salários.`); } }
// troca de clube: o que era do clube antigo fica com ele
function zerar(){ const g=G(); g.fora={}; g.opc={}; g.rev={}; g.rvd=[]; g.bon=[]; g.tsal=0; }
function garantir(){ const g=G(); g.fora=g.fora||{}; g.opc=g.opc||{}; g.rev=g.rev||{}; g.rvd=g.rvd||[]; g.bon=g.bon||[]; g.fav=g.fav||[]; if (g.eu?.c!=null&&!g.livre&&g.tat&&!g.tsal) fixarTeto(); }
return {PAPEL,interessados,podeSair,emprestarPara,trazer,podeChamar,voltarTodos,custoFora,valorTroca,extras,vale,aoComprar,aoVender,revenda,precoOpcao,exercer,favorito,favoritar,aoMover,fixarTeto,cabe,pedirTeto,custoObs,observar,semana,zerar,garantir};
};
if (typeof module!=='undefined') module.exports=NEGOCIOS;
