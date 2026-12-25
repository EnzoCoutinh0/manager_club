// Obras do estádio: ampliar, cobrir, telões, camarotes, luzes, fachada, cadeiras, gramado, estádio novo e o nome vendido.
// Também faz os estádios dos outros clubes do mundo crescerem com os anos.
'use strict';
const OBRAS = x => {
const {R,ri,rr,clamp,hash,msg,noticia,caixa,dm,art,Art,capac,lugRef}=x, G=()=>x.G, meu=()=>x.meu();
const mil=v=>Math.max(1e4,Math.round(v/1e4)*1e4), arred=n=>n>=1e4?Math.round(n/500)*500:Math.round(n/100)*100, br=v=>v.toLocaleString('pt-BR'), sem_=n=>`${n} semana${n===1?'':'s'}`, MAXL=120000;
// ---------- o que está guardado ----------
// G.obr[clube] = { l0: lugares antes da primeira obra, m: melhorias prontas, w: obra em andamento, nv: estádio novo em construção, nr: nome vendido, vl: a casa antiga, ina: falta o jogo de inauguração }
// m: ad (quanto cada lado cresceu: norte, leste, sul, oeste), fe (ferradura fechada), cob (cobertura), tel (telões), cam, luz, fac [estilo, cor], cad [desenho, cores…],
// gra (gramado), cor (corte da grama), t (tipo do estádio novo), n (nome), a (ano)
const de=id=>G()?.obr?.[id]||null, abre=id=>{ const g=G(); g.obr=g.obr||{}; const o=g.obr[id]=g.obr[id]||{m:{},l0:x.lugares(g.C[id])}; o.m=o.m||{}; return o; };
const ehMeu=id=>{ const g=G(); return g.eu?.c===+id&&!g.livre; }, minha=()=>de(G().eu.c), vazia=o=>!Object.keys(o.m||{}).length&&!o.w&&!o.nv&&!o.nr&&!o.vl;
// o estádio como ele era antes das obras. Sem o desenho em 3D (nos testes) vale uma ficha simples pelo tamanho
function deFabrica(c){ try{ if (typeof ARENAS!=='undefined') return ARENAS.doClube(c,{cru:1}); }catch(e){} const g=(de(c.i)?.l0||x.lugares(c))/1000; return {f:'A',n:g>62?3:g>24?2:1,c:g>4?1:0,te:g>45?2:g>7?1:0,led:0,cam:g>24?1:0,x:'c',s:{m:0,c:['c8102e','ffffff']},cru:1}; }
function atual(c){ const o=de(c.i), m=o?.m||{}, b=deFabrica(c), s=ESTILO[m.t], l=x.lugares(c); if (s) Object.assign(b,s.e,{n:aneis(l,s),te:2,led:1,cam:1}); else if (m.fe) b.f='A'; if (m.ad&&filas(o.l0)>=11&&m.ad.some(v=>v*filas(o.l0)>=5)) b.n=Math.max(b.n,2); return {lug:x.lugares(c),f:b.f,n:b.n,cob:m.cob??b.c,tel:Math.max(m.tel||0,b.te||0),cam:m.cam||b.cam?1:0,luz:m.luz||b.led?1:0,fac:m.fac||[b.x,b.kx||''],cad:m.cad||[b.s?.m||0,...(b.s?.c||[])],gra:m.gra||0,cor:m.cor??null,t:m.t||'',ano:m.a||b.ab||0,cid:b.cid||''}; }
const aneis=(lug,s)=>clamp(lug>(s?.an3||58000)?3:lug>(s?.an2||22000)?2:1,1,s?.mx||3);
// ---------- estilos do estádio novo ----------
// e: o desenho em 3D; p: preço de cada lugar; casa: quanto a torcida empurra a mais; min e max de lugares
const ESTILO={
 cald:{n:'Caldeirão',d:'Arquibancada em pé, colada no campo. É a casa que mais empurra o time.',e:{f:'R',c:2,r:'c',x:'c'},p:.85,casa:.03,min:5000,max:75000},
 acesa:{n:'Arena acesa',d:'Fachada de painéis que acendem com as cores do clube em noite de jogo.',e:{f:'C',c:4,r:'m',x:'p'},p:1.15,casa:.012,min:15000,max:95000},
 teto:{n:'Teto que fecha',d:'Com chuva ou neve o teto fecha e o jogo acontece no seco.',e:{f:'C',c:5,r:'t',x:'v'},p:1.45,casa:.018,min:25000,max:95000},
 tijolo:{n:'Casa de tijolo',d:'Quatro arquibancadas separadas, com parede de tijolo.',e:{f:'Q',c:4,r:'q',x:'t',l:[1,.78,.86,.78]},p:.95,casa:.02,min:3000,max:60000,mx:2},
 arcos:{n:'Arcos',d:'Uma volta de arcos por fora, como nos estádios antigos.',e:{f:'A',c:2,r:'c',x:'a'},p:.8,casa:.01,min:3000,max:80000,mx:2},
 parque:{n:'No parque',d:'Baixo, aberto e cercado de árvores. É o mais barato.',e:{f:'A',c:1,r:'t',x:'f',y:'v'},p:.6,casa:0,min:2000,max:30000,mx:1,an2:40000}};
// ritmo da obra do estádio novo: [nome, semanas para cada mil lugares, semanas fixas, preço]
const RITMO=[['Rápido',.45,44,1.1],['Normal',.75,66,1],['Sem pressa',1.2,104,.97]];
// ---------- preços e prazos ----------
const tam=()=>G().estr.est/lugRef(meu()), fat=()=>clamp(tam(),.5,2.5)**.7, porLugar=()=>G().alvo*1.467/lugRef(meu());
// quanta gente o clube leva hoje num jogo comum e num clássico: lugar além disso fica vazio.
// Conta a fama de hoje e o tamanho que a torcida sempre teve, medido pelo estádio de origem
const publico=(c,grande)=>Math.round(Math.sqrt(capac(c.rep)*lugRef(c)*2.565)*(grande?1.53:1)/100)*100;
// os lados: [nome, quanto a mais de lugares, semanas, parte da arquibancada que fica nele]
const LADO=[['Norte',.15,16,.3],['Leste',.1,12,.2],['Sul',.15,16,.3],['Oeste',.1,12,.2],['Todos',.35,30,1]], PROX={0:1,1:2,2:4,3:4,4:5};
const COB={0:'Sem cobertura',1:'Um lado coberto',2:'Dois lados cobertos',3:'Dois lados cobertos',4:'Todo coberto',5:'Teto que fecha'}, COBN={1:'Cobrir a arquibancada principal',2:'Cobrir o outro lado',4:'Cobrir o estádio todo',5:'Teto que fecha'}, GRA=['Comum','Com drenagem nova','Híbrido, com luz artificial'];
const NOME={amp:'Ampliação do estádio',cob:'Cobertura do estádio',tel:'Telão do estádio',cam:'Camarotes do estádio',luz:'Luzes do estádio',fac:'Fachada do estádio',gra:'Gramado do estádio',cad:'Cadeiras do estádio'};
// o que a obra k custa agora, quanto demora e no que vai dar. Volta nulo quando não há mais o que fazer
function orca(k,op){ const g=G(), c=meu(), a=atual(c), A=g.alvo; let v,sm,m={},lug=0;
  if (k==='amp'){ const e=g.estr.est, q=cresce(c,op??ladoLivre(),e); if (!q) return null; lug=q.lug; v=(lug-e)*porLugar(); sm=Math.round(LADO[q.op][2]*(.7+.3*clamp(e/4e4,0,1.5))); return {k,v:mil(v),sem:sm,m,lug,ad:q.ad,fe:q.fe,op:q.op}; }
  else if (k==='cob'){ const n=PROX[a.cob]; if (!n||n===5&&!podeTeto(c,a)) return null; v=A*{1:.06,2:.06,4:.14,5:.22}[n]*fat(); sm={1:8,2:8,4:16,5:24}[n]; m={cob:n}; }
  else if (k==='tel'){ if (a.tel>=2) return null; v=A*.012; sm=3; m={tel:a.tel+1}; }
  else if (k==='cam'){ if (a.cam||a.n<2) return null; v=A*.05; sm=8; m={cam:1}; }
  else if (k==='luz'){ if (a.luz) return null; v=A*.02; sm=4; m={luz:1}; }
  else if (k==='fac'){ v=A*.035; sm=10; m={fac:op}; }
  else if (k==='gra'){ if (a.gra>=2) return null; v=A*[.015,.03][a.gra]; sm=4; m={gra:a.gra+1}; }
  else if (k==='cad'){ v=A*.006; sm=2; m={cad:op}; }
  else return null;
  return {k,v:mil(v),sem:sm,m,lug}; }
const podeTeto=(c,a)=>'CRA'.includes(a.f)&&a.n>=2;
// quanto um lado (0 norte, 1 leste, 2 sul, 3 oeste, 4 todos) ainda pode crescer. As contas de fileiras são as mesmas do desenho em 3D
const filas=l=>clamp(Math.round(3*(l/1000)**.64),4,60);
function cresce(c,op,e){ const o=de(c.i), l0=o?.l0||e, b=deFabrica(c), a=atual(c), [,p,,sh]=LADO[op], N=filas(l0), base=ladosDe(a,b), ja=o?.m.ad||[0,0,0,0], lug=Math.min(MAXL,arred(e+Math.max(300,l0*p))); if (lug<=e) return null; if (a.f==='U'&&op===1) return {op,lug,ad:[0,0,0,0],fe:1}; const ad=[0,1,2,3].map(j=>op===4?(a.f==='U'&&j===1?0:(lug-e)/l0):j===op?(lug-e)/(l0*sh):0).map(v=>Math.round(v*1000)/1000); if (ad.some((v,j)=>v&&(N*(base[j]+ja[j]+v)>78||ja[j]+v>1.7))) return null; return {op,lug,ad}; }
const ladosDe=(a,b)=>a.t&&ESTILO[a.t].e.l||!a.t&&b.l||(a.f==='Q'?[1,.62,.84,.62]:[1,1,1,1]), ladoLivre=()=>{ const c=meu(), e=G().estr.est; return [0,2,1,3].find(j=>cresce(c,j,e))??0; };
const custoAmp=()=>orca('amp')?.v||0;
const obra=()=>minha()?.w||null, nova=()=>minha()?.nv||null, livreObra=()=>!obra();
function comecar(k,op){ const g=G(), q=orca(k,op); if (!q||g.livre||obra()||g.cx<q.v) return null; const o=abre(g.eu.c); caixa(-q.v,NOME[k]); o.w={k,n:q.sem,r:q.sem,v:q.v,...(q.lug?{x:q.lug,ad:q.ad,op:q.op,...(q.fe?{fe:1}:{})}:{m:q.m})}; x.torcida(['ob'],{},1); return o.w; }
// o corte da grama não custa nada e muda na hora
function cortar(n){ abre(G().eu.c).m.cor=clamp(n|0,0,5); }
// ---------- estádio novo ----------
function limites(t){ const c=meu(), s=ESTILO[t]||ESTILO.cald, a=Math.max(s.min,arred(Math.min(G().estr.est,publico(c))*.5)), b=Math.min(s.max,Math.max(a+2000,arred(publico(c,1)*1.15))); return [Math.min(a,s.max-2000),b]; }
function orcaNovo(t,lug,rit=1){ const s=ESTILO[t], [,k,f,pz]=RITMO[rit]||RITMO[1], [a,b]=limites(t); lug=clamp(arred(lug),a,b); const v=mil(lug*porLugar()*s.p*pz*(lug>45000?1+(lug-45000)/3e5:1)), sm=Math.round(f+k*lug/1000), ent=mil(v*.2), q=Math.max(1,Math.ceil(sm/4)-1); return {t,lug,v,sem:sm,ent,q,par:Math.round((v-ent)/q/1e3)*1e3}; }
const nomeOk=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} .'’&-]/gu,'').replace(/\s+/g,' ').trim().slice(0,34);
function construir({t,lug,rit,n,cad,kx}){ const g=G(), c=meu(); if (g.livre||nova()||!ESTILO[t]) return null; const q=orcaNovo(t,lug,rit); if (g.cx<q.ent) return null; const o=abre(c.i); caixa(-q.ent,'Entrada do estádio novo'); o.nv={t,l:q.lug,n:nomeOk(n)||'Arena '+c.n,v:q.v,pg:q.ent,par:q.par,w:q.sem,r:q.sem,rit:rit|0,...(cad?{cad}:{}),...(kx?{kx}:{})};
  g.tor=clamp(g.tor+3,0,100); g.conf=clamp(g.conf+2,0,100); noticia(`${Art(c,'o')} começa a construir um estádio de ${br(q.lug)} lugares.`); msg('clube','Começou a obra do estádio novo',`${o.nv.n} terá ${br(q.lug)} lugares e fica pronto em cerca de ${sem_(q.sem)}. A cada quatro semanas o clube paga ${dm(q.par)}. Se faltar dinheiro, a obra para e espera.`,{eo:1}); x.torcida(['nv'],{},2); return o.nv; }
function desistir(){ const g=G(), o=minha(); if (!o?.nv) return false; const n=o.nv; delete o.nv; if (vazia(o)) delete g.obr[g.eu.c]; g.tor=clamp(g.tor-9,0,100); g.conf=clamp(g.conf-8,0,100); msg('clube','Estádio novo cancelado',`O clube desistiu da obra de ${n.n} e perdeu os ${dm(n.pg)} já pagos. A torcida e a diretoria não gostaram.`); return true; }
// uma semana da construção. A parcela vence a cada quatro semanas de obra feita; sem dinheiro, tudo fica parado
function passoNovo(id,o){ const nv=o.nv, meu_=ehMeu(id), feito=nv.w-nv.r;
  if (meu_&&feito>0&&feito%4===0&&nv.pb!==feito){ if (G().cx<nv.par){ if (!nv.sus){ nv.sus=1; nv.av=(nv.av||0)+1; msg('clube','A obra do estádio parou',`Faltou dinheiro para a parcela de ${dm(nv.par)}. Os guindastes ficam parados até o caixa ter esse valor. Vender jogadores ou pegar um empréstimo resolve.`,{eo:1,...(nv.av<2?{pare:1}:{})}); } return; }
    caixa(-nv.par,'Parcela do estádio novo'); nv.pg+=nv.par; nv.pb=feito; if (nv.sus){ delete nv.sus; msg('clube','A obra do estádio voltou',`A parcela foi paga e os guindastes voltaram a trabalhar. Faltam ${sem_(nv.r)}.`,{eo:1}); } }
  nv.r--; const m=Math.round(nv.w/2); if (meu_&&nv.r>0&&nv.w-nv.r===m) msg('clube','O estádio novo chegou à metade',`${nv.n} já tem arquibancada de pé. Faltam ${sem_(nv.r)}.`,{eo:1}); if (nv.r<=0) inaugurar(id,o); }
function inaugurar(id,o){ const g=G(), c=g.C[id], nv=o.nv, m_=ehMeu(id); const nr=o.nr?.n; o.l0=nv.l; o.vl={n:x.estadioBase(c),l:x.lugares(c),a:g.ano}; o.m={t:nv.t,n:nv.n,a:g.ano,...(o.m?.cor!=null?{cor:o.m.cor}:{}),gra:1,...(nv.cad?{cad:nv.cad}:{}),...(nv.kx?{kx:nv.kx}:{})}; delete o.nv; delete o.w; delete o.nr; g.cps=g.cps||{}; g.cps[id]=nv.l; o.ina=1;
  if (m_){ g.estr.est=nv.l; g.tor=clamp(g.tor+12,0,100); g.conf=clamp(g.conf+10,0,100); g.eu.rep=clamp(g.eu.rep+1,35,97); if (g.cnt) g.cnt.casa=(g.cnt.casa||0)+1; msg('clube','O estádio novo está pronto',`${nv.n} abre as portas com ${br(nv.l)} lugares. O próximo jogo em casa é a festa de inauguração.${nr?` O contrato do nome com ${nr} valia só para a casa antiga e acabou.`:''}`,{eo:1,pare:1}); x.torcida(['ina'],{},3); } noticia(`${Art(c,'o')} inaugura ${nv.n}, com ${br(nv.l)} lugares.`); }
function quando(n){ const g=G(); let a=g.ano, s=g.sem; while (n>0){ if (++s>x.W){ s=0; a++; n-=5; } n--; } return {ano:a,sem:s}; }
// ---------- a semana ----------
function pronta(id,o){ const g=G(), c=g.C[id], w=o.w; delete o.w; if (w.x){ if (ehMeu(id)) g.estr.est=w.x; (g.cps=g.cps||{})[id]=w.x; if (w.ad){ const ja=o.m.ad||[0,0,0,0]; o.m.ad=ja.map((v,j)=>Math.round((v+(+w.ad[j]||0))*1000)/1000); } if (w.fe) o.m.fe=1; } if (w.m) Object.assign(o.m,w.m);
  if (ehMeu(id)){ const T=FIM[w.k]; if (g.cnt) g.cnt.obras=(g.cnt.obras||0)+1; g.tor=clamp(g.tor+(w.k==='cad'||w.k==='gra'?1:3),0,100); if (w.v>g.alvo*.1) g.conf=clamp(g.conf+2,0,100); msg('clube',T[0],T[1](w,c),{eo:1}); x.torcida(['ob+'],{},1); }
  else { if (c&&perto(c)) noticia(w.m?`${Art(c,'o')} reabre o estádio reformado, agora com ${br(w.x)} lugares.`:`${Art(c,'o')} termina a obra: o estádio agora tem ${br(w.x)} lugares.`); if (vazia(o)) delete g.obr[id]; } }
const FIM={amp:['Ampliação pronta',w=>`O estádio agora tem ${br(w.x)} lugares.`],cob:['Cobertura pronta',w=>w.m.cob===5?'O teto já abre e fecha. Com chuva ou neve o jogo acontece no seco.':'Mais gente fica protegida nos dias de chuva.'],tel:['Telão ligado',()=>'O telão novo mostra o placar e os gols. A renda de cada jogo sobe 2%.'],cam:['Camarotes abertos',()=>'A renda de cada jogo sobe 6%.'],luz:['Luzes novas',()=>'O painel em volta do campo está aceso e as luzes piscam depois do seu gol. A renda de cada jogo sobe 2%.'],fac:['Fachada pronta',()=>'O estádio está de cara nova.'],gra:['Gramado pronto',w=>w.m.gra>1?'O gramado híbrido aguenta o ano inteiro.':'A drenagem nova deixa a grama inteira por mais tempo.'],cad:['Cadeiras trocadas',()=>'A arquibancada está com as cores que você escolheu.']};
// vale para todos os clubes com obra, mesmo quando o treinador está sem clube
function semana(){ const g=G(); if (!g.obr) return; for (const id of Object.keys(g.obr)){ const o=g.obr[id]; if (!g.C[id]){ delete g.obr[id]; continue; } if (o.w&&--o.w.r<=0) pronta(id,o); if (o.nv) passoNovo(id,o); } }
// ---------- o que muda no jogo ----------
const FECHADO=.12, abertos=c=>{ const o=de(c.i); return Math.round(x.lugares(c)*(o?.w?.k==='amp'?1-FECHADO:1)); };
// parte do público protegida da chuva
const SECO={0:0,1:.35,2:.6,3:.6,4:.92,5:1}, PERDA={chuva:.1,temporal:.2,neve:.18,calor:.04,vento:.05};
const tempo=(c,k)=>!k||k.teto?1:1-(PERDA[k.t]||0)*(1-SECO[atual(c).cob]);
// quanto a renda de um jogo em casa sobe com as obras. O que o clube já tinha no começo está na conta normal
function extra(c){ const m=de(c.i)?.m; if (!m) return 1; const b=m.t?{te:0}:deFabrica(c), a=atual(c); return 1+.02*Math.max(0,a.tel-(b.te||0))+(a.cam&&!b.cam?.06:0)+(a.luz&&!b.led?.02:0)+(m.t?.04:0); }
const renda=c=>{ const g=G(), d=publico(c), e=abertos(c); return Math.min(e,Math.max(d,1))/Math.max(1,Math.min(lugRef(c),d))*extra(c); };
const inaug=c=>!!de(c.i)?.ina;
// depois do jogo de inauguração a festa acabou
function jogou(c,pub){ const o=de(c.i); if (!o?.ina) return; delete o.ina; msg('clube','Casa inaugurada',`${br(pub)} pessoas viram o jogo de abertura em ${o.m.n}.`,{eo:1}); }
// a força da casa: soma ao que todo mandante já tem
const casa=id=>{ const o=de(id), m=o?.m; if (!m) return 0; let v=0; if (m.t) v+=ESTILO[m.t]?.casa||0; if (m.cob>=4) v+=.008; return v; };
const lesao=()=>1-.06*(minha()?.m.gra||0), nome=(id,base)=>{ const o=de(id); return o?(!base&&o.nr?.p)||o.m?.n||'':''; };
// ---------- para o desenho em 3D ----------
// prova: mudanças que ainda não existem, para ver antes de pagar
function visual(c,prova){ const o=de(c.i); if (!o&&!prova) return null; const m={...(prova?.zero?{}:o?.m||{}),...(prova?.m||{})}, w=prova?prova.w:o?.w, t={}, s=ESTILO[m.t], lug=prova?.lug||x.lugares(c), l0=prova?.l0||o?.l0||x.lugares(c); if (s) Object.assign(t,s.e,{n:aneis(lug,s),te:2,led:1,cam:1,kt:undefined,kx:m.kx||undefined,velho:0,fixo:0}); if (m.fe) t.f='A'; if (m.ad) t.ad=m.ad;
  if (m.cob!=null) t.c=m.cob; if (m.tel) t.te=m.tel; if (m.cam) t.cam=1; if (m.luz) t.led=1; if (m.luz||s) t.show=1; if (m.fac){ t.x=m.fac[0]; t.kx=m.fac[1]||undefined; } if (m.cad) t.s={m:m.cad[0],c:m.cad.slice(1)}; if (m.gra) t.gasto=[.35,.2,.07][m.gra]; if (m.cor!=null) t.corte=m.cor;
  return {tipo:t,lug,l0,novo:s?{nome:m.n||'',ano:m.a||G().ano,t:m.t}:null,nome:nome(c.i),ob:w?{k:w.k,p:clamp(1-w.r/w.n,0,1),m:w.m||null,ad:w.fe?[0,1,0,0]:w.ad||null}:null}; }
// o que a pessoa vê antes de pagar: como o estádio fica com a obra k pronta
function prova(k,op){ const c=meu(), q=orca(k,op); if (!q) return null; const m={...q.m}; if (q.ad) m.ad=(minha()?.m.ad||[0,0,0,0]).map((v,j)=>v+q.ad[j]); if (q.fe) m.fe=1; return visual(c,{m,...(q.lug?{lug:q.lug}:{})}); }
const provaNovo=q=>visual(meu(),{zero:1,m:{t:q.t,n:q.n,cad:q.cad,kx:q.kx,gra:1},lug:q.lug,l0:q.lug});
// o canteiro do estádio novo, com a parte já feita
function canteiro(c,p){ const nv=de(c.i)?.nv; if (!nv) return null; const V=visual(c,{zero:1,m:{t:nv.t,n:nv.n,cad:nv.cad,kx:nv.kx},lug:nv.l,l0:nv.l}); V.nome=nv.n; V.ct=p??clamp(1-nv.r/nv.w,.01,.995); return V; }
// ---------- os outros clubes do mundo ----------
const perto=c=>{ const g=G(), a=meu(); return !!a&&(c.l===a.l||x.paisC(c)===x.paisC(a)&&c.rep>=66||c.rep>=82); };
function mundo(){ const g=G(); if (x.D.ultra) return; for (const c of g.C){ if (c.sel||!c.rep||de(c.i)?.w||c.i===g.fd?.i) continue; const l=x.lugares(c), q=capac(c.rep)/l, p=q>1.7?.05:q>1.25?.025:q>.9?.004:0; if (!p||R()>=p*(perto(c)?2.6:1)) continue; const novo=Math.min(MAXL,arred(l*(q>1.7?rr(1.2,1.55):rr(1.08,1.25)))); if (novo<=l) continue; const j=ri(4), l0=de(c.i)?.l0||l, ja=de(c.i)?.m.ad?.[j]||0, ad=[0,0,0,0]; ad[j]=Math.round((novo-l)/(l0*LADO[j][3])*1000)/1000; if (ad[j]+ja>1.6) continue; const n=Math.round(rr(16,40)), ref=novo>12000&&R()<.22?ESTR[ri(ESTR.length)]:''; abre(c.i).w={k:'amp',n,r:n,x:novo,ad,...(ref?{m:{fac:ref}}:{})}; if (perto(c)) noticia(`${Art(c,'o')} começa a ampliar o estádio, de ${br(l)} para ${br(novo)} lugares.`); } }
const ESTR=[['v',''],['g',''],['p',''],['v','']];
// na virada do ano as férias adiantam cinco semanas de obra, o nome vendido paga mais um ano e o mundo começa obras novas
function virar(){ const g=G(); for (let i=0;i<5;i++) semana(); for (const id in g.obr||{}){ const o=g.obr[id]; if (o.nr){ if (g.ano>=o.nr.ate){ if (ehMeu(id)) msg('clube','Fim do nome vendido',`O contrato com ${o.nr.n} acabou. O estádio volta a se chamar ${x.estadioBase(g.C[id])}.`,{eo:1}); delete o.nr; if (vazia(o)) delete g.obr[id]; } else if (ehMeu(id)) caixa(o.nr.v,'Nome do estádio: '+o.nr.n); } } mundo(); }
// ---------- nome vendido ----------
// marcas inventadas para o jogo
const MARCAS=[['Norvante Seguros','Norvante'],['Lumbrasol Energia','Lumbrasol'],['Brisavel Linhas Aéreas','Brisavel'],['Zelunde Telecom','Zelunde'],['Quintássia Alimentos','Quintássia'],['Ferravila Ferramentas','Ferravila'],['Banco Tarumbé','Tarumbé'],['Mirantela Móveis','Mirantela']];
function propostas(){ const g=G(), c=meu(), a=atual(c), h=hash('nome'+c.i+'/'+g.ano), n=a.t?1.5:1; if (minha()?.nr||g.livre) return []; return [0,1,2].map(i=>{ const M=MARCAS[(h+i*3)%MARCAS.length], an=[2,4,6][i], v=mil(g.alvo*(.026+((h>>>(i*4))&15)/900)*[.85,1,1.18][i]*fat()*n); return {i,n:M[0],p:'Arena '+M[1],anos:an,v}; }); }
// a torcida sente mais quando o estádio é antigo
const pesoNome=()=>{ const a=atual(meu()), g=G(), id=a.ano?g.ano-a.ano:40; return a.t&&id<4?2:id>60?9:id>25?6:4; };
function vender(i){ const g=G(), p=propostas()[i]; if (!p) return null; const o=abre(g.eu.c); o.nr={n:p.n,p:p.p,v:p.v,ate:g.ano+p.anos}; caixa(p.v,'Nome do estádio: '+p.n); g.tor=clamp(g.tor-pesoNome(),0,100); noticia(`O estádio ${art(meu(),'do')} passa a se chamar ${p.p} por ${p.anos} anos.`); x.torcida(['nm'],{},2); return o.nr; }
// ---------- conferência de jogo salvo ----------
function garantir(){ const g=G(); if (!g?.obr) return; if (typeof g.obr!=='object'||Array.isArray(g.obr)){ delete g.obr; return; } const num=(v,a,b,d)=>Number.isFinite(+v)?clamp(+v,a,b):d, cor=s=>/^[0-9a-f]{6}$/i.test(s)?s:'c8102e';
  for (const id of Object.keys(g.obr)){ const o=g.obr[id]; if (!o||typeof o!=='object'||!g.C[id]){ delete g.obr[id]; continue; } const m=o.m=o.m&&typeof o.m==='object'?o.m:{}; if (m.t&&!ESTILO[m.t]) delete m.t; if (m.n!=null) m.n=nomeOk(m.n); if (m.cob!=null) m.cob=num(m.cob,0,5,0)|0; if (m.tel!=null) m.tel=num(m.tel,0,2,0)|0; if (m.gra!=null) m.gra=num(m.gra,0,2,0)|0; if (m.cor!=null) m.cor=num(m.cor,0,5,0)|0; for (const z of [m,o.nv]) if (z){ if (z.cad) z.cad=Array.isArray(z.cad)?[num(z.cad[0],0,4,0)|0,...z.cad.slice(1,4).map(cor)]:undefined; if (z.kx!=null&&!/^[0-9a-f]{6}$/i.test(z.kx)) delete z.kx; } if (m.ad&&!(Array.isArray(m.ad)&&m.ad.length===4)) delete m.ad; else if (m.ad) m.ad=m.ad.map(v=>num(v,0,2,0)); o.l0=num(o.l0,50,MAXL,x.lugares(g.C[id]))|0; if (m.fac&&!(Array.isArray(m.fac)&&/^[cgtvpaf]$/.test(m.fac[0]))) delete m.fac; else if (m.fac) m.fac=[m.fac[0],/^[0-9a-f]{6}$/i.test(m.fac[1])?m.fac[1]:''];
    if (o.w){ const w=o.w; w.n=num(w.n,1,200,8); w.r=num(w.r,0,w.n,1); if (!NOME[w.k]) delete o.w; else if (w.x!=null){ w.x=num(w.x,50,MAXL,5000)|0; w.ad=Array.isArray(w.ad)&&w.ad.length===4?w.ad.map(v=>num(v,0,2,0)):[0,0,0,0]; } } if (o.nv){ const v=o.nv; if (!ESTILO[v.t]) delete o.nv; else { v.n=nomeOk(v.n)||'Arena'; v.l=num(v.l,1000,MAXL,20000)|0; v.w=num(v.w,4,400,80); v.r=num(v.r,1,v.w,v.w); v.par=num(v.par,0,1e10,0); v.pg=num(v.pg,0,1e10,0); } } if (o.nr) for (const k of ['n','p']) o.nr[k]=nomeOk(o.nr[k]); if (o.vl) o.vl.n=String(o.vl.n||'').slice(0,60); } }
return {ESTILO,RITMO,LADO,COB,COBN,GRA,NOME,MARCAS,de,atual,orca,comecar,cortar,limites,orcaNovo,construir,desistir,quando,semana,virar,publico,abertos,tempo,renda,extra,inaug,jogou,casa,lesao,nome,visual,prova,provaNovo,canteiro,propostas,pesoNome,vender,garantir,obra,nova,livreObra,custoAmp,aneis,nomeOk,mundo,podeTeto};
};
if (typeof module!=='undefined') module.exports=OBRAS;
