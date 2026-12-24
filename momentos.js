// Momentos históricos: a partida começa no meio de um jogo real, com o placar, os onze, as trocas, as expulsões e o uniforme daquele minuto.
// A lista está em momentos_lista.js. Os lances de cada jogo de Copa vêm de copas.json (campo jr) e os das decisões de clubes, de MOMENTOS_CLUBES.
'use strict';
const MOMENTOS = x => {
const {MU,AM,FORM,clamp,LISTA,CLUBES}=x, G=()=>x.G, P=i=>x.G.P[i], C=i=>x.G.C[i];
const FK=Object.keys(FORM), n36=s=>parseInt(s,36), ix=s=>s==='-'?-1:n36(s), CONTRA=10;

// ---------- o jogo real ----------
// "h0312f47689a7017429cfeja000 G18h9 S74v9h R80ha": esquema e onze de cada lado (posição no elenco), camisa de cada um, luz do dia e os lances em ordem
const lance=s=>{ const m=/^([GSR])(\d+)(?:\+(\d+))?([hv])(.)(.?)$/.exec(s); return {k:m[1],m:+m[2],x:+m[3]||0,l:m[4]==='h'?0:1,a:ix(m[5]),...(m[1]==='S'?{b:ix(m[6])}:m[6]?{t:m[6]}:{})}; };
function ler(s){ const [c,...l]=s.split(' '), t=n=>({fm:FK[n36(c[n])],xi:[...c.slice(n+1,n+12)].map(ix)}); return {on:c.length>=24?[t(0),t(12)]:null,kt:[+c[24]||0,+c[25]||0],luz:+c[26]||0,ev:l.filter(Boolean).map(lance)}; }
const lugar=i=>{ const e=MU.B.est[i]; return e?[estadio(e[0]),e[1]]:['','']; };
// "Niigata Stadium" vira "Estádio Niigata"
const EST={'Olympiastadion':'Estádio Olímpico','Stadio Olimpico':'Estádio Olímpico','Stadium 974':'Estádio 974','Central Stadium':'Estádio Central','Sarrià Stadium':'Estádio de Sarrià','International Stadium':'Estádio Internacional','International Stadium Yokohama':'Estádio Internacional de Yokohama','Estadio Olímpico Universitario':'Estádio Olímpico Universitário','Khalifa International Stadium':'Estádio Internacional Khalifa','Nuevo Estadio':'Novo Estádio','Stadium Ecopa':'Estádio Ecopa','Stadio Comunale':'Estádio Comunale'};
const estadio=n=>EST[n]||n.replace(/^(.+) World Cup Stadium$/,'Estádio da Copa do Mundo').replace(/^(.+?)(?: Football| Soccer| Cup| Olympic| Main)? Stadium$/,'Estádio $1').replace(/^(?:Estadio|Stadio) /,'Estádio ');
// todos os jogos de uma Copa, na ordem em que aconteceram
function jogos(a){ const e=MU.edicao(a), o=[]; if (!e?.jr) return o; e.et.forEach((z,n)=>{ const ult=n===e.et.length-1, poe=(r,f,t)=>{ const s=e.jr[r[2]+'.'+r[3]+'.'+r[0]]; o.push({a,d:r[0],h:r[2],v:r[3],g:[r[4],r[5]],p:r[6]>=0?[r[6],r[7]]:null,aet:r[8]?1:0,est:lugar(r[1]),f,mata:t,dec:t&&ult&&f==='Final'?2:0,s:s||null,x:r[11]?1:0}); };
    if (z.t==='g') z.j.forEach(l=>l.forEach(r=>{ const q=z.gr.findIndex(k=>k.includes(r[2])); poe(r,z.gr.length>1&&z.rn?.[q]?z.f==='Fase de grupos'?z.rn[q]:z.f+', '+z.rn[q]:z.f,0); }));
    else { z.j.forEach(r=>poe(r,z.f,1)); if (z.ter) poe(z.ter,'Disputa do terceiro lugar',1); } }); return o.sort((p,q)=>p.d-q.d); }
// o jogo de um momento. Duas seleções que se enfrentaram duas vezes na mesma Copa: vale o último jogo
const achar=z=>{ if (z.jr) return z.jr; const [h,v]=z.j.split('-'); if (z.c) return z.jr={a:z.a,cl:[+h,+v],g:z.g,p:z.p||null,ag:z.ag||null,est:z.es,f:z.fs,mata:z.liga?0:1,dec:2,s:CLUBES[z.id].s,comp:z.c}; const t=MU.edicao(z.a).t, i=t.findIndex(q=>q[0]===h), k=t.findIndex(q=>q[0]===v); return z.jr=jogos(z.a).filter(r=>r.h===i&&r.v===k).pop(); };
const dados=r=>r.dd||(r.dd=ler(r.s)), regras=r=>r.cl?{sb:r.a<1970?0:r.a<1995?2:r.a<2021?3:5,sx:r.a>=2018?1:0,sc:r.a<1970?1:0}:(g=>({sb:g.sb,sx:g.sx,sc:g.am?0:1,ouro:g.ouro,rep:g.rep}))(MU.regras(r.a));

// ---------- o estado no minuto ----------
// ate: o último minuto que já aconteceu, com os acréscimos dele. Em xi, -1 é alguém que o elenco do jogo não tem e -2 é uma vaga de expulso
function estado(d,ate,gol,cabe){ const l=d.on.map(t=>({fm:t.fm,xi:t.xi.slice(),ini:t.xi.slice(),ex:[],sai:[],ent:[],us:0})), g=[0,0], gols=[], dep=[];
  for (const e of d.ev){ if (e.m>ate){ dep.push(e); continue; } const t=l[e.l]; if (e.k==='G'){ g[e.l]++; gols.push(e); continue; } let k=t.xi.indexOf(e.a); if (k<0||e.a<0){ let bv=-1; k=-1; t.xi.forEach((q,n)=>{ if (q!==-1) return; const v=e.k==='S'&&e.b>=0&&cabe?cabe(e.l,e.b,FORM[t.fm][n][0]):n; if (v>=bv){ bv=v; k=n; } }); } if (k<0) continue;
    if (e.k==='S'){ t.xi[k]=e.b; t.us++; t.sai.push([e.a,k]); t.ent.push([e.b,e.a,e.m]); } else { t.xi[k]=-2; t.ex.push([e.a,k]); } }
  // o goleiro foi expulso e o reserva entrou no lugar de alguém da linha: ele vai para o gol
  l.forEach((t,i)=>{ if (t.xi[0]!==-2) return; let k=t.xi.findIndex((q,n)=>n&&q>=0&&gol(i,q)); if (k<0) k=10; [t.xi[0],t.xi[k]]=[t.xi[k],-2]; }); return {l,g,gols,dep,ult:d.ev.filter(e=>e.m<=ate).at(-1)||null}; }
// os minutos de onde dá para começar um jogo qualquer: o apito inicial, cada gol, o segundo tempo, a prorrogação e os pênaltis
function inicios(r){ const d=dados(r), o=[{m:0,n:'Do começo'}], g=[0,0]; let q=0; for (const e of d.ev) if (e.k==='G'){ g[e.l]++; if (e.m<(r.aet?120:90)&&!(e.m===90&&e.x)){ if (e.m>=45&&!q){ q=1; o.push({m:45,n:'Segundo tempo'}); } o.push({m:e.m,ate:e.m,n:`Depois do ${g[0]} a ${g[1]}`,gol:1}); } } if (!q) o.push({m:45,n:'Segundo tempo'}); if (r.aet) o.push({m:90,n:'Prorrogação'}); if (r.p) o.push({m:120,n:'Pênaltis',ini:{t:'pen'}});
  const visto=new Set(); return o.sort((a,b)=>a.m-b.m||(a.gol||0)-(b.gol||0)).filter(z=>{ const k=z.m+(z.ini?'p':''); if (visto.has(k)&&!z.gol) return false; visto.add(k); return true; }); }

// ---------- a partida ----------
// fs: as duas fichas com o elenco na ordem original. i: {m,ate,ini,fo,cl,n,id,o} do momento. eu: o lado de quem joga. num: 2 para dois jogadores no mesmo aparelho
function preparar(fs,r,i,eu){ const d=dados(r), gol=(l,k)=>!fs[l].js[k]?.p[0], st=estado(d,i.ate??i.m,gol,(l,k,q)=>fs[l].js[k]?x.fit(fs[l].js[k],q):0), rg=regras(r), kt=i.kt||d.kt;
  AM.montar(fs.map((f,l)=>({...f,xt:[r.est[0]+(r.est[1]?', '+r.est[1]:''),f.xt[1]],c:{...f.c,n:f.c.nb||f.c.n,fm:st.l[l].fm}})),{eu,kt,fm:st.l[eu].fm}); G().ano=2027; C(0).ktr=C(1).ktr=1; const fora=i.fo?i.fo.split('|').map(s=>s.split(',')):[[],[]], falta=[[],[]];
  st.l.forEach((t,l)=>{ const c=C(l), id=c.e, usa=new Set([...t.ini,...d.ev.flatMap(e=>e.l===l&&e.k==='S'?[e.a,e.b]:[])].filter(k=>k>=0).map(k=>id[k])), vet=new Set(id.filter(k=>fora[l].includes(P(k).n))), sl=FORM[t.fm];
    // quem jogou de verdade e não está no elenco do jogo dá lugar ao melhor da posição
    const subst=k=>{ let b=-1,bv=-1; for (const q of id) if (!usa.has(q)&&!vet.has(q)){ const v=x.val(P(q),sl[k][0]); if (v>bv){ bv=v; b=q; } } if (b>=0) usa.add(b); falta[l].push(b); return b; }, vaga={};
    t.id=t.xi.map((k,n)=>k===-2?-1:k>=0?id[k]:vaga[n]=subst(n)); t.exId=t.ex.map(([k,n])=>k>=0?id[k]:subst(n)); t.saiId=t.sai.map(([k,n])=>k>=0?id[k]:subst(n)); t.entId=t.ent.map(([b,a,m],n)=>[b>=0?id[b]:t.id[t.sai[n][1]],t.saiId[n],m]); t.vaga=vaga; t.vet=vet;
    t.id.forEach((q,n)=>{ if (q>=0&&!P(q).p.includes(sl[n][0])) P(q).p.push(sl[n][0]); }); c.fm=t.fm; c.xi=t.id.map((q,n)=>q>=0?q:t.exId[0]??id.find(z=>!usa.has(z))); c.r=null; x.forca(c); c.rep=c.r.f; });
  const tat=G().tat; tat.fm=C(eu).fm; tat.xi=C(eu).xi.slice(); st.falta=falta;
  // quem marcou antes do começo
  st.gl=st.gols.map(e=>{ const o=e.t==='c', l=o?1-e.l:e.l, id=e.a>=0?C(l).e[e.a]:Object.values(st.l[l].vaga)[0]??st.l[l].id.at(-1); return [e.l,Math.max(1,e.m),id,-1,...(o?[CONTRA]:e.t==='p'?[1]:[])]; });
  const casa=r.cl?i.casa:MU.edicao(r.a).h, dono=r.cl?[casa===0,casa===1]:[r.h,r.v].map(k=>casa.includes(MU.edicao(r.a).t[k][0]));
  const jg={...AM.jogo({emp:r.mata?1:0,neutro:i.casa==null||!r.cl,cla:i.n,cl:i.cl||['sol','tarde','noite'][r.cl?i.luz||0:d.luz]}),comp:r.comp||'Copa do Mundo de '+r.a,fase:r.f,sb:rg.sb,sx:rg.sx,sc:rg.sc,...(rg.ouro&&r.mata?{ouro:1}:{}),...(rg.rep&&r.mata&&!r.x?{rep:1}:{}),...(r.ag?{ag:r.ag}:{}),anf:dono[0]&&!dono[1]?0:dono[1]&&!dono[0]?1:null,dec:r.dec||(r.mata?1:0),gf:r.cl?1:(e=>clamp((e.nj?e.ng/e.nj:2.75)/3.08,.72,1.8))(MU.edicao(r.a)),so:null,
    mh:{id:i.id||null,m:i.m,n:i.n||null,g0:st.g.slice(),n0:st.gl.length,r:{a:r.a,g:r.g,p:r.p,ag:r.ag||null,f:r.f,est:r.est,mata:r.mata,dec:r.dec},ini:i.ini||null,o:i.o||null,eu}};
  return {jg,st}; }
// põe a partida recém-criada no estado certo
function aplicar(M,st,i){ const m=i.m, pen=i.ini?.t==='pen', d=st, pro=m>=90; M.min=Math.max(m,i.ate>120?121:0); if (pro) M.pro=1; M.g=d.g.slice(); M.gols=d.gl.map(g=>g.slice()); M.ev=[]; M.dec=M.jg.dec; if (M.dec) M.t.forEach(t=>t.dec=1); for (const p of G().P){ p.j=0; p.g=0; p.as=0; } for (const [l,,id,,t] of M.gols) if (t!==CONTRA) P(id).g++;
  M.t.forEach((t,l)=>{ const s=d.l[l], c=C(t.c), id=c.e, usou=new Set([...s.saiId,...s.exId]); t.fm=s.fm; t.xi=s.id.slice(); t.ex=s.exId.slice(); t.sai=s.saiId.slice(); t.novo=new Set(s.entId.map(e=>e[0])); t.por={}; for (const [a,b] of s.entId) t.por[a]=b; t.sb=Math.max(0,M.jg.sb+(pro?M.jg.sx:0)-s.us); t.fn=null;
    // no banco: quem entrou depois na vida real, um goleiro e os melhores que ainda não jogaram
    const vem=d.dep.filter(e=>e.k==='S'&&e.l===l&&e.b>=0).map(e=>id[e.b]), livre=id.filter(k=>!t.xi.includes(k)&&!usou.has(k)&&!s.vet.has(k)).sort((a,b)=>P(b).o-P(a).o), gk=livre.find(k=>!P(k).p[0]); t.bc=[...new Set([...(gk!=null?[gk]:[]),...vem,...livre.filter(k=>P(k).p[0])])].slice(0,12);
    for (const k of id){ const e=s.entId.find(e=>e[0]===k), min=m-(e?Math.min(e[2],m):0), gol=t.xi[0]===k; t.en[k]=t.xi.includes(k)?clamp(Math.round(100-min*(gol?.07:.34)+(m>45&&!e?4:0)),30,100):100; } for (const k of [...t.xi,...s.saiId,...s.exId]) if (k>=0) P(k).j=1; });
  x.TT.garantir(G().tat); M.t.forEach((t,l)=>{ const c=C(t.c); if (c.sel){ t.fn=G().tat.fn.slice(); t.ins={...G().tat.ins}; } else x.TT.doTecnico(t,c,(c.r?.f||c.rep)-(C(M.t[1-l].c).r?.f||C(M.t[1-l].c).rep)); });
  M.ev.push({m:M.min,x:pen?'A decisão vai para os pênaltis.':m?`O jogo recomeça aos ${m} minutos: ${C(0).n} ${M.g[0]}, ${C(1).n} ${M.g[1]}.`:'Bola rolando!',k:'i'}); M.hist=d.dep.filter(e=>e.k!=='S'&&e.m>=M.min).map(e=>frase(M,e,d)); return M; }
// o que aconteceu de verdade depois do começo, para aparecer durante o jogo no minuto certo
function frase(M,e,st){ const g=e.k==='G', l=g&&e.t==='c'?1-e.l:e.l, n=e.a>=0?P(C(l).e[e.a]).n:''; if (!g) return [e.m,`Na vida real: ${n||'um jogador'} foi expulso.`,e.l]; st.rg=st.rg||st.g.slice(); st.rg[e.l]++; return [e.m,`Na vida real: gol ${n?'de '+n:x.art(C(e.l),'do')}${e.t==='p'?', de pênalti':e.t==='c'?', contra':''}. ${st.rg[0]} a ${st.rg[1]}.`,e.l]; }
// quem dá a saída depois do último lance: null quando o jogo não parou por um gol
const saidaDe=(st,m,ate)=>{ if (m===45||m===105) return 1; if (m===90||!m) return 0; const g=st.gols.at(-1); return g&&g.m>=(ate??m)-0&&g.m>=m?1-g.l:null; };
// como a bola volta: o que o momento pede ou o que o último lance deixou
function comeco(st,i){ if (i.ini) return i.ini; const s=saidaDe(st,i.m,i.ate); if (s!=null) return {t:'saida',s}; const e=st.ult; return e?.k==='R'&&e.m>=i.m?{t:'falta',s:1-e.l,x:46,y:9}:{t:'lateral',s:i.eu}; }
// o relógio anda mais devagar quando falta pouco: de 130 a 240 segundos de jogo na duração normal. Na prorrogação ele volta ao normal
const relogio=(m,base,pen)=>{ if (pen) return base; const f=m>=90?121-m:91-m; return base*Math.max(1,Math.min(5,clamp(f*12,130,240)/(Math.max(1,f)*4))); };

// ---------- objetivos ----------
// v vencer (ou passar, ou ser campeão) · e não perder · x empatar · xa empatar a soma dos dois jogos · vt vencer no tempo normal · vp vencer sem pênaltis
// s não levar mais gol · gN fazer mais N gols · dN vencer por N de diferença · jN:nome N gols dele · aN:nome gol dele até o minuto N · n ninguém expulso
// k converter o pênalti do começo · dk defender o pênalti do começo · qN o rival perde N cobranças · cN acertar N cobranças. Depois de "=" vem o texto próprio
const NUM=n=>['zero','um','dois','três','quatro','cinco'][n]||String(n), quer=(o,l)=>(o||'').split('|').filter(Boolean).map(s=>{ const [a,tx]=s.split('='), m=/^(dk|vt|vp|xa|[vexskngdjaqc])(\d*)(?::(.+))?$/.exec(a); return {k:m[1],n:+m[2]||0,q:m[3]||null,l,tx}; });
function texto(o,r,st){ if (o.tx) return o.tx; const n=o.n, ja=st.g[o.l]; return {v:!r.mata?'Vencer o jogo':r.dec===2?'Ser campeão':r.f==='Disputa do terceiro lugar'?'Ficar com o terceiro lugar':'Passar de fase',e:'Não perder',x:'Empatar o jogo',xa:'Empatar a soma dos dois jogos',vt:'Vencer no tempo normal',vp:'Vencer sem ir aos pênaltis',s:st.g[1-o.l]?'Não levar mais gol':'Não levar gol',g:`Fazer ${ja?'mais ':''}${NUM(n||1)} ${n>1?'gols':'gol'}`,d:`Vencer por ${NUM(n)} gols ou mais`,j:n>1?`${NUM(n)[0].toUpperCase()+NUM(n).slice(1)} gols de ${o.q}`:'Gol de '+o.q,a:`Gol de ${o.q} até os ${n} minutos`,n:'Terminar sem ninguém expulso',k:'Converter o pênalti',dk:'Defender o pênalti',q:`Ver o rival perder ${NUM(n)} cobranças`,c:`Acertar ${NUM(n)} cobranças`}[o.k]; }
// a lista que serve para qualquer jogo, pela situação de quem joga
function padrao(st,r,l,i){ if (i.ini?.t==='pen') return 'v|q2|c4'; const d=st.g[l]-st.g[1-l], t=st.dep.find(e=>e.k==='G'&&e.l===l&&e.t!=='c'&&e.a>=0), cr=t&&nomeDe(r,l,t.a), falta=i.m<60; const a=cr?'j:'+cr:null; if (i.m>=90) return `v|vp|${a||'s'}`; if (d<0) return `x|v|${a||(falta?'g'+Math.min(3,1-d):'vt')}`; if (d>0) return `v|s|${a||(falta?'d'+(d+1):'g1')}`; return `v|${a||(r.mata?'vt':'d2')}|s`; }
const nomeDe=(r,l,k)=>r.cl?null:MU.B.p[n36(MU.edicao(r.a).t[l?r.v:r.h][4].split(';')[k].split('.')[0])][0];
const total=(M,g)=>g.map((v,i)=>v+(M.jg.ag?.[i]||0));
// quem ganhou: 0, 1 ou -1 no empate
const venceu=(g,p,ag)=>{ const [a,b]=p||g.map((v,i)=>v+(ag?.[i]||0)); return a>b?0:b>a?1:-1; };
// 1 feito, 0 ainda dá, -1 perdido
function avalia(M,o){ const h=M.jg.mh, l=o.l, nov=(M.gols||[]).slice(h.n0), fim=!!M.fim, d=M.g[l]-M.g[1-l], w=fim&&venceu(M.g,M.pen,M.jg.ag)===l, meus=nov.filter(g=>g[0]===l), se=(v,ruim)=>v?1:fim||ruim?-1:0, dele=meus.filter(g=>g[4]!==CONTRA&&P(g[2])?.n===o.q), pq=M.pq||[];
  const passou=f=>{ const g=h.g0.slice(); if (f(g)) return true; for (const z of nov){ g[z[0]]++; if (f(g)) return true; } return false; }, pen=nov[0]&&nov[0][4]===1&&nov[0][1]<=h.m+3?nov[0]:null;
  switch(o.k){ case 'v': return se(w); case 'e': return fim?venceu(M.g,M.pen,M.jg.ag)===1-l?-1:1:0; case 'x': return se(passou(g=>g[l]>=g[1-l])); case 'xa': return se(passou(g=>{ const t=total(M,g); return t[l]>=t[1-l]; })); case 'vt': return se(w&&!M.pro,!!M.pro); case 'vp': return se(w&&!M.pen,!!M.pen||M.pq?.length>0);
    case 's': return nov.some(g=>g[0]!==l)?-1:fim?1:0; case 'g': return se(meus.length>=(o.n||1)); case 'd': return se(w&&d>=o.n); case 'j': return se(dele.length>=(o.n||1)); case 'a': return se(dele.some(g=>g[1]<=o.n),M.min>o.n); case 'n': return M.t[l].ex.length>(h.ex?.[l]||0)?-1:fim?1:0;
    case 'k': return se(pen&&pen[0]===l,M.min>h.m+3||nov.length>0); case 'dk': return pen&&pen[0]!==l?-1:fim||M.min>h.m+3||nov.length?1:0; case 'q': return se(pq.filter(z=>z[0]!==l&&!z[2]).length>=o.n); case 'c': return se(pq.filter(z=>z[0]===l&&z[2]).length>=o.n); } return 0; }
const objetivos=(M,l=M.eu)=>quer(M.jg.mh.o?.[l],l).map(o=>({...o,tx:texto(o,M.jg.mh.r,{g:M.jg.mh.g0}),ok:avalia(M,o)}));
const medalha=l=>l.filter(o=>o.ok===1).length;
// o que você fez com a história. mudou: outro vencedor. igual: o mesmo placar
function veredito(M){ const r=M.jg.mh.r, real=venceu(r.g,r.p,r.ag), seu=venceu(M.g,M.pen,M.jg.ag), igual=real===seu&&r.g[0]===M.g[0]&&r.g[1]===M.g[1]&&!!r.p===!!M.pen; return {real,seu,mudou:real!==seu,igual}; }
// o momento do dia: o mesmo para todo mundo, sem repetir até a lista acabar
const doDia=(t=Date.now())=>{ const n=Math.floor((t-108e5)/864e5), k=LISTA.length; return LISTA[n*29%k]; };
return {LISTA,ler,jogos,achar,dados,regras,estado,inicios,preparar,aplicar,comeco,relogio,quer,texto,padrao,avalia,objetivos,medalha,veredito,venceu,doDia,CONTRA};
};
if (typeof module!=='undefined') module.exports=MOMENTOS;
