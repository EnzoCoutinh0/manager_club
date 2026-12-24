// Partida rápida: dois times de qualquer época num jogo só, sem carreira e sem jogo salvo.
// Cada time é lido no mundo dele (clubes de hoje, Ultraliga ou uma Copa) e vira uma ficha solta; duas fichas montam um mundo pequeno, só com elas.
'use strict';
const AMISTOSO = x => {
const {ri,pick,forca,FORM}=x, G=()=>x.G, D=()=>x.D, ANO=2027, FORA=26;

// ---------- a ficha de um time ----------
// um jogador fora do mundo dele, com tudo o que a partida e a foto precisam
const solto=(f,p,num,g=G(),paises=D().paises)=>({n:p.n,na:paises[p.na],p:p.p.slice(),o:p.o,pt:p.pt,ft:p.ft,id:g.ano-p.by,bo:p.bo??p.by,pe:x.GR.pers(p),
    ...(p.fc!=null?{fc:p.fc}:{}),...(p.tn!=null?{tn:p.tn}:{}),...(num?{nu:num[p.i]}:p.nu?{nu:p.nu}:{}),...(p.cb?{cb:p.cb}:{}),...(f==='h'?p.y?{y:p.y}:{fj:p.fj??p.i}:{pi:p.pi??-1,...(p.oa?{ui:p.i,...(p.nr?{nr:p.nr}:{})}:{})})});
// com: alguém que precisa vir junto, mesmo que não esteja entre os melhores do elenco.
// f: de onde vem (h hoje, u Ultraliga, c Copa do Mundo). O mundo dele precisa estar aberto; i é a posição lá dentro. ord: o elenco inteiro, na ordem em que ele está guardado
function tirar(f,i,com,ord){ const g=G(), d=D(), c=g.C[i], r=forca(c), copa=f==='c', P=k=>g.P[k], num=f==='u'?x.UL.camisas(c):c.sel&&g.eu&&!g.modo&&!g.livre?x.camisas():null;
  const xi=c.xi.filter(k=>k>=0), no=new Set(xi), res=c.e.filter(k=>!no.has(k)).map(P).sort((a,b)=>b.o-a.o), gol=res.filter(p=>!p.p[0]).slice(0,2), l=ord?c.e.map(P):xi.map(P).concat(gol,res.filter(p=>p.p[0])).slice(0,FORA); if (com!=null&&!l.some(p=>p.i===com)&&c.e.includes(com)) l[l.length-1]=P(com);
  const js=l.map(p=>solto(f,p,num));
  const s=copa?x.MU.palco(g.a):null;
  const cd=x.capDono(c); return {f,i,a:copa?g.a:f==='u'?c.era:0,rep:r.f,cp:cd==null?-1:l.findIndex(p=>p.i===cd),pais:copa?c.nac:d.paises[x.paisC(c)],js,tec:copa?c.tec:{n:x.tecDe(i)},xt:copa?s:[x.estadio(c),x.lugares(c)],
    c:{n:copa?c.n+' '+g.a:c.n,k:c.k.slice(),fm:c.fm,...(copa?{sg:c.sg,nac:c.nac,nb:c.n,uk:c.uk,ka:g.a,sgl:c.sg+String(g.a).slice(2)}:{b:c.b??c.i,...(c.es?{es:c.es,sgl:c.sgl,ge:c.ge}:{}),...(c.kz?{kz:c.kz}:{}),...(f==='u'?{nb:c.nb,era:c.era,sgl:c.sgl,...(c.ks!=null?{ks:c.ks}:{}),...(c.ku?{ku:c.ku}:{})}:{})})}}; }

// o seu clube numa carreira aberta: a escalação, o esquema e o uniforme são os da temporada dela. Os onze primeiros da ficha são os titulares, na ordem do esquema
function daCarreira(ano,com){ const g=G(); if (!g.eu||g.livre||!g.C[g.eu.c]) return null; const c=g.C[g.eu.c], vale=()=>g.tat.xi.length===11&&g.tat.xi.every(k=>k>=0&&g.P[k]?.c===c.i); if (!vale()) x.ajeitar(); if (!vale()) g.tat.xi=x.escalar(c.e,g.tat.fm); c.fm=g.tat.fm; c.xi=g.tat.xi.slice(); c.r=x.setores(c.xi,c.fm);
  const f=tirar(D().ultra?'u':'h',c.i,com), {n,vis,rl}=g.eu; return {...f,ca:g.ano,tec:{n,...(vis?{vis}:{}),...(rl?{rl:1}:{})},c:{...f.c,ca:ano}}; }

// ---------- o mundo dos dois ----------
const pais=cod=>{ const l=D().paises; let k=l.indexOf(cod); if (k<0) k=l.push(cod)-1; return k; };
// fs: as fichas de quem joga em casa e de fora. eu: o lado que você dirige
function montar(fs,o={}){ const g={modo:'amistoso',v:1,ano:ANO,sem:ri(46),fase:0,dia:0,P:[],C:[],L:[],cups:[],msgs:[],nid:1,not:[],hist:[],rec:[],trans:[],inj:new Set(),vis:{},tb:{},tr:{int:1,pl:0,esp:[],foco:{},pos:{}},tcs:{},livre:0}; x.G=g;
  fs.forEach((f,ci)=>{ const c={...f.c,i:ci,l:0,e:[],p:pais(f.pais),t:[0,0,0,0,0,0],xt:f.xt,fd:f.f,kt:o.kt?.[ci]||0}; g.C.push(c); for (const j of f.js){ const {id,...p}=j; Object.assign(p,{i:g.P.length,p:j.p.slice(),na:pais(j.na),by:ANO-id,c:ci,ce:ANO+3,par:-1,g:0,as:0,j:0,en:100,mo:72,am:0,le:0,su:0}); g.P.push(p); c.e.push(p.i); } c.cp=c.e[f.cp]??null; g.tcs[ci]=f.tec?.n||''; });
  g.L.push({i:0,n:'Partida rápida',p:g.C[0].p,d:1,c:[0,1],fx:[],sm:{},res:[]}); g.C.forEach(c=>{ c.rep=forca(c).f; }); return dirigir(o.eu||0,o.fm); }
// forças iguais: os dois elencos sobem ou descem até a média dos dois
const igualar=l=>{ const m=(l[0].rep+l[1].rep)/2; return l.map(f=>({...f,js:f.js.map(p=>({...p,o:Math.max(30,Math.min(99,p.o+m-f.rep))}))})); };
function dirigir(l,fm){ const g=G(); g.C.forEach((c,i)=>{ if (i===l) c.sel=1; else delete c.sel; c.r=null; }); const c=g.C[l]; if (!FORM[fm]) fm=c.fm; g.eu={n:g.tcs[l]||'Treinador',rep:70,tit:[],j:0,v:0,em:0,d:0,ini:ANO,c:l}; g.estr={est:x.lugares(c)}; g.tat={fm,xi:x.escalar(c.e,fm),men:2,est:0,press:0,bat:{},prog:[],cap:null}; return g; }

// ---------- o jogo ----------
const CL={sol:{t:'sol',temp:25},tarde:{t:'sol',temp:22,tarde:1},noite:{t:'sol',temp:19,noite:1},chuva:{t:'chuva',temp:16},temporal:{t:'temporal',temp:18,noite:1},neve:{t:'neve',temp:-2}};
function clima(k){ const c=CL[k]; if (!c) return null; const w=ri(628)/100; return {noite:0,tarde:0,...c,v:k==='temporal'?[Math.cos(w)*2.6,Math.sin(w)*2.6]:[0,0]}; }
// emp: 0 pode empatar, 1 prorrogação e pênaltis, 2 direto para os pênaltis
const jogo=o=>({h:0,a:1,comp:'Partida rápida',fase:'',am:1,mata:o.emp?1:0,pro:o.emp===1?1:0,dec:o.emp?1:0,neutro:o.neutro?1:0,cla:o.cla||null,cl:clima(o.cl),...(o.so?{so:o.so}:{})});

// ---------- o que liga os dois times ----------
// mesma Copa: a fase em que eles se enfrentaram de verdade, com o placar
const irmaos=(a,b)=>a.f!=='c'&&b.f!=='c'&&a.c.b===b.c.b&&a.c.b>=0||a.f==='c'&&b.f==='c'&&a.c.nac===b.c.nac;
// sorteio de um duelo parelho entre dois itens da lista {rep,...}
function duelo(l){ for (let k=0;k<60;k++){ const a=pick(l), p=l.filter(b=>b!==a&&Math.abs(b.rep-a.rep)<3.5); if (p.length) return [a,pick(p)]; } return [l[0],l[1]]; }
return {tirar,solto,daCarreira,montar,dirigir,igualar,jogo,irmaos,duelo,CL};
};
if (typeof module!=='undefined') module.exports=AMISTOSO;
