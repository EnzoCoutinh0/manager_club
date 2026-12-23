// Clube criado por você: nome, cores, escudo, uniformes e estádio entram no lugar de um clube da liga escolhida.
// G.fd guarda o que foi criado. G.kz guarda, por clube, os uniformes que você desenhou e o ano de cada um.
'use strict';
const FUNDAR=x=>{
const {ri,rr,pick,clamp}=x, G=()=>x.G, D=()=>x.D;
const HEX=/^[0-9a-f]{6}$/, hex=(v,p)=>typeof v==='string'&&HEX.test(v)?v:p, int=(v,a,b,p)=>{ v=Math.round(+v); return v>=a&&v<=b?v:p; };
const txt=(v,n)=>String(v??'').replace(/[<>"`\\\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g,'').replace(/\s+/g,' ').trim().slice(0,n).trim();
// ---------- conferência ----------
// o que vem da tela, de um arquivo salvo ou de outra pessoa passa por aqui antes de ser usado
function escudoOk(e){ if (!e||typeof e!=='object') return null; const p=['0a4da2','ffffff','ffd100']; return {f:int(e.f,0,11,0),d:int(e.d,0,18,0),c:p.map((q,i)=>hex(e.c?.[i],q)),s:/^[a-z-]{2,30}$/.test(e.s||'')?e.s:'',t:txt(e.t,14),l:int(e.l,0,4,0),e:int(e.e,0,5,0),b:int(e.b,0,2,1)}; }
function camisaOk(k){ if (!k||typeof k!=='object') return null; const a=hex(k.a,'ffffff'), b=hex(k.b,'111111'); return {a,b,c:hex(k.c,b),m:hex(k.m,a),cal:hex(k.cal,a),mei:hex(k.mei,a),des:int(k.des,0,13,0),mod:int(k.mod,0,999,0)}; }
const kitsOk=l=>{ const o=(Array.isArray(l)?l.slice(0,40):[]).map(z=>({ano:int(z?.ano,1900,2300,2027),k:[0,1,2].map(t=>camisaOk(z?.k?.[t]))})).filter(z=>z.k[0]); return o.length?o.sort((a,b)=>b.ano-a.ano):null; };
function clubeOk(f){ if (!f||typeof f!=='object') return null; const n=txt(f.n,24), es=escudoOk(f.es); if (n.length<2||!es) return null; return {i:int(f.i,0,1e5,-1),n,sg:(txt(f.sg,3).toUpperCase()||n.replace(/[^\p{L}]/gu,'').slice(0,3).toUpperCase()),ge:f.ge==='a'?'a':'o',es,k:[0,1].map(i=>hex(f.k?.[i],es.c[i])),est:txt(f.est,40)||'Estádio '+n,lug:int(f.lug,500,200000,8000),an:int(f.an,1850,2300,2026),rv:int(f.rv,0,1e5,-1),vn:txt(f.vn,30),de:txt(f.de,40),ini:int(f.ini,1900,2300,2027)}; }
// ---------- no mundo ----------
// veste o clube com o que foi criado; roda na criação e sempre que a carreira é aberta
// b -1: ele não tem escudo, uniformes nem gritos guardados de um clube real
function vestir(){ const g=G(); if (g.kz) for (const i in g.kz) if (g.C[i]) g.C[i].kz=g.kz[i]; const f=g.fd, c=f&&g.C[f.i]; if (!c) return; Object.assign(c,{b:-1,n:f.n,k:f.k.slice(),es:f.es,sgl:f.sg,ge:f.ge,xt:[f.est,0],fu:f.an}); }
// um jogo salvo pode ter vindo de um arquivo: confere tudo e veste de novo
function revisar(){ const g=G(), fd=clubeOk(g.fd), kz=g.kz; delete g.fd; delete g.kz; if (fd&&g.C[fd.i]) g.fd=fd; if (kz&&typeof kz==='object') for (const i in kz){ const l=/^\d{1,5}$/.test(i)&&g.C[i]?kitsOk(kz[i]):null; if (l) (g.kz=g.kz||{})[i]=l; } vestir(); }
const MOLDE=[3,2,4,2,2,3,0,0,2,2,2,3], TIT=[1,1,2,1,1,1,0,0,1,1,1,1]; // quantos de cada posição no elenco e no time titular
// força média de quem joga na liga: é o meio da régua que a tela mostra
const media=(l,fora)=>{ const r=G().L[l].c.filter(i=>i!==fora).map(i=>G().C[i].rep); return r.length?r.reduce((a,b)=>a+b,0)/r.length:55; };
// quem estava no clube fica livre no mercado; emprestados voltam para casa
function esvaziar(c){ const g=G(); for (const i of c.e.slice()){ const p=g.P[i]; if (p.par>=0&&g.C[p.par]){ const d=g.C[p.par]; p.c=d.i; d.e.push(i); x.suja(d); } else p.c=-1; p.par=-1; } c.e=[]; for (const p of g.P) if (p.par===c.i) p.par=-1; x.suja(c); }
// jeito: livres (jogadores reais sem clube), jovens, misto ou velhos. m: força do time titular
const JEITO={jovens:[16,21],misto:[18,34],velhos:[28,36]};
const semLugar=()=>{ const g=G(), o=MOLDE.map(()=>[]); for (const p of g.P) if (p.c===-1&&!p.y&&x.idade(p)<38) o[p.p[0]]?.push(p); return o; };
// quem vem, sem mexer em nada: {k posição, tit titular, p jogador real} ou {k,tit,o,pt,a} para um que ainda vai nascer.
// A mesma semente dá a mesma lista, então quem fundar recebe o time que viu na tela
function planejar(ci,jeito,m,sem=1){ let t=Math.imul(sem+1,2654435761)>>>0; const R=()=>{ t=t+0x6D2B79F5|0; let r=Math.imul(t^t>>>15,1|t); r=r+Math.imul(r^r>>>7,61|r)^r; return ((r^r>>>14)>>>0)/4294967296; }, q=(a,b)=>a+R()*(b-a);
  const pais=G().L[G().C[ci].l].p, livres=jeito==='livres'?semLugar():null, usado=new Set(), o=[], [a0,a1]=JEITO[jeito]||JEITO.misto;
  for (const tit of [1,0]) MOLDE.forEach((n,k)=>{ for (let j=0;j<(tit?TIT[k]:n-TIT[k]);j++){ const alvo=clamp(tit?m+q(-2,3):m-q(2,7),38,90);
    // de preferência alguém do país da liga e perto da força pedida; quando falta gente boa, vem o melhor que houver
    if (livres){ const l=livres[k].filter(p=>!usado.has(p.i)&&p.o<=alvo+2.5).map(p=>[alvo-p.o+(p.na===pais?0:5),p]).sort((a,b)=>a[0]-b[0]).slice(0,tit?3:6), p=l[Math.floor(R()*l.length)]?.[1]; if (p){ usado.add(p.i); o.push({k,tit,p}); continue; } }
    const a=Math.round(a0+(a1-a0)*(jeito==='misto'?(R()+R())/2:R())); o.push({k,tit,o:alvo,a,pt:Math.min(94,Math.round(alvo+(a<21?q(9,20):a<24?q(4,11):a<28?q(0,4):0)))}); } }); return o; }
const forcaPlano=l=>{ const t=l.filter(z=>z.tit); return t.reduce((s,z)=>s+(z.p?z.p.o:z.o),0)/t.length; };
function chamar(c,l){ const g=G(); for (const z of l){ if (z.p){ z.p.c=c.i; z.p.par=-1; z.p.ce=g.ano+1+ri(3); c.e.push(z.p.i); } else x.novoJogador(c.i,z.k,z.o,z.pt,z.a); } c.fm='4-2-3-1'; x.suja(c); }
// def: o clube montado na tela. el: 'fica' (elenco do clube que sai) ou um jeito de montar; fo: diferença para a média da liga
function criar(ci,def,{el='fica',fo=0,sem=1}={}){ const g=G(), c=g.C[ci], f=clubeOk({...def,i:ci,de:c.n,ini:g.ano}); if (!f) return null; const m=clamp(media(c.l,ci)+fo,40,90); if (f.rv===ci||!g.C[f.rv]) f.rv=-1; g.fd=f; const kz=kitsOk([{ano:g.ano,k:def.kits||[]}]); if (kz) (g.kz=g.kz||{})[ci]=kz; vestir(); (g.cps=g.cps||{})[ci]=f.lug;
  if (el!=='fica'){ const l=planejar(ci,el,m,sem); esvaziar(c); chamar(c,l); } x.forca(c); if (el!=='fica') c.rep=c.r.f; return f; }
// o primeiro recado da carreira conta a estreia do clube
function anunciar(){ const f=G().fd, c=G().C[f.i], l=G().L[c.l]; x.noticia(`${c.n} estreia na liga ${l.n} no lugar ${x.art({n:f.de},'do')}.`); x.msg('clube','Nasce '+x.art(c,'o'),`O clube entra no lugar ${x.art({n:f.de},'do')}, com sede no ${f.est}. Estes são os primeiros uniformes. Dá para desenhar outros a cada temporada.`,{un:c.i}); }
// ---------- depois ----------
// uniforme desenhado no meio da carreira: vale para a temporada pedida do clube que você dirige
function desenhar(ci,ano,k){ const g=G(), z=kitsOk([{ano,k}]); if (!z||!g.C[ci]) return false; g.kz=g.kz||{}; const l=(g.kz[ci]||[]).filter(e=>e.ano!==ano); g.kz[ci]=kitsOk([...z,...l]); vestir(); return true; }
// volta ao uniforme que o clube teria sem o seu desenho. O clube criado fica com os do primeiro ano
function tirarKit(ci,ano){ const g=G(), l=(g.kz?.[ci]||[]).filter(e=>e.ano!==ano); if (!l.length&&g.fd?.i===+ci) return false; if (l.length) g.kz[ci]=l; else { if (g.kz) delete g.kz[ci]; delete g.C[ci].kz; if (g.kz&&!Object.keys(g.kz).length) delete g.kz; } vestir(); return true; }
function trocarEscudo(es){ const f=G().fd, e=escudoOk(es); if (!f||!e) return false; f.es=e; vestir(); return true; }
// clássico do clube criado: só com o rival escolhido. undefined quando a dupla não tem nada a ver com ele
const classico=(a,b)=>{ const f=G().fd; if (!f||a!==f.i&&b!==f.i) return undefined; return f.rv>=0&&(a===f.rv||b===f.rv)?f.vn||'Clássico':null; };
return {criar,anunciar,planejar,forcaPlano,vestir,revisar,media,desenhar,tirarKit,trocarEscudo,classico,escudoOk,camisaOk,kitsOk,clubeOk,txt};
};
if (typeof module!=='undefined') module.exports=FUNDAR;
