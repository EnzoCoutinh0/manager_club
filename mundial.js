// Copa do Mundo: edições reais de 1930 a 2026 e a de 2030, com elencos, tabela, calendário e regras de cada época.
// O torneio usa o mesmo estado do motor (G): seleções no lugar de clubes e uma copa só, jogada dia a dia.
'use strict';
const MUNDIAL = x => {
const {ri,rr,pick,clamp,hash,emb,FORM,SETOR,SIM,CP}=x, R=()=>x.R(), G=()=>x.G, D=()=>x.D, P=i=>x.G.P[i], C=i=>x.G.C[i];
let B=null; // copas.json: pessoas, clubes da época, estádios, uniformes e as edições
const n36=s=>parseInt(s,36), LT='ABCDEFGHIJKL', DIA=864e5, edicao=a=>B?.c.find(c=>c.a===a);
function usar(b){ B=b; for (const k in b.nac) if (!D().paises.includes(b.nac[k][1])) D().paises.push(b.nac[k][1]); }
const nac=(sg,a)=>B.nac[sg==='YUG'&&a>=1992?'YUG2':sg]||[sg,sg];
const nomeHist=c=>{ if (B) for (const k in B.nac) if (B.nac[k][1]===c) return B.nac[k][0]; return c; };

// ---------- gênero dos países: "do Brasil", "da França", "de Portugal", "dos Estados Unidos" ----------
const SEM=new Set('Angola|Cabo Verde|Camarões|Cuba|Curaçao|El Salvador|Gana|Honduras|Israel|Portugal|Trinidad e Tobago|Marrocos|Moçambique|Burkina Faso|Madagascar|Omã|Porto Rico|Luxemburgo|Chipre|Malta|Andorra|Mianmar|Singapura|Taiwan|Barbados|São Tomé e Príncipe|Montenegro|Sérvia e Montenegro|Kosovo|Hong Kong|Bangladesh|Ruanda|Uganda|Belarus|Granada|Fiji|Vanuatu|Guadalupe|Gibraltar|Antígua e Barbuda|Santa Lúcia|São Cristóvão e Névis|San Marino|Montserrat|Mayotte|Maurício|Liechtenstein|Sint Maarten|São Vicente e Granadinas|Essuatíni|São Martinho|Guam|Reunião|Anguila|Aruba|Belize|Niue|Palau|Tonga|Tuvalu|Botsuana|Zâmbia|Macau|Burquina Faso|Mianmar (Birmânia)|Quiribati|Samoa|Samoa Americana|Dominica'.split('|'));
const genero=n=>SEM.has(n)||/^(Hong Kong|Macau)/.test(n)?'':/^(Estados|Emirados|Territórios|Países)/.test(n)?'os':/^(Índias|Ilhas|Filipinas|Comores|Bermudas|Bahamas|Maldivas|Seicheles)/.test(n)?'as':/^(Alemanha|Macedônia|Papua|Costa|Nova|Coreia|RD |África|Arábia|União|Guiné|Bósnia|Irlanda|Sérvia|Rep)/.test(n)||/a$/.test(n)&&!/^(Quênia|Camboja|Sri)/.test(n)?'a':'o';
const CONT={o:{o:'o ',a:'a ',os:'os ',as:'as ','':''},do:{o:'do ',a:'da ',os:'dos ',as:'das ','':'de '},no:{o:'no ',a:'na ',os:'nos ',as:'nas ','':'em '},ao:{o:'ao ',a:'à ',os:'aos ',as:'às ','':'a '},pelo:{o:'pelo ',a:'pela ',os:'pelos ',as:'pelas ','':'por '}};
const FEM=new Set('Juventus|Inter|Roma|Lazio|Fiorentina|Atalanta|Sampdoria|Udinese|Salernitana|Cremonese|Reggiana|Casertana|Sambenedettese|Carrarese|Juve Stabia|Virtus Entella|Triestina|Juventus Next Gen|Inter U23|Portuguesa|Portuguesa (RJ)|Ponte Preta|Chapecoense|Ferroviária|Inter de Limeira|Juazeirense|Real Sociedad|Real Sociedad B|Universidad Católica|Universidad Católica (EQU)|Universidad de Chile|LDU Quito|Académica|Oliveirense|Academia Puerto Cabello|Cultural Leonesa|Pro Vercelli|Cavese|Torres|Vis Pesaro|Pianese|Pergolettese|Atalanta U23|União de Leiria|União de Santarém|U. de Concepción'.split('|'));
const art=(c,k)=>CONT[k][c.sg?genero(c.nb||c.n):c.ge||(FEM.has(c.nb||c.n)?'a':'o')]+c.n, plural=c=>!!c.sg&&genero(c.nb||c.n).length===2;

// ---------- regras de cada época ----------
// pv pontos por vitória · sb trocas · sx troca a mais na prorrogação · am amarelos para suspender · limpa quando os amarelos zeram
// cr desempate no grupo · rep jogo extra no mata-mata empatado · des jogo desempate na vaga do grupo · ouro gol de ouro na prorrogação
function regras(a,hoje){ const z=hoje?2030:a; return {hoje:hoje?1:0,pv:z<1994?2:3,sb:z<1970?0:z<1998?2:z<2022?3:5,sx:z>=2018?1:0,am:z<1970?0:2,limpa:z<1994?0:z<2010?1:z<2026?2:3,cr:z<1970?'media':z<2026?'saldo':'direto',rep:z<=1938?1:0,des:z<1962?1:0,...(z===1998||z===2002?{ouro:1}:{})}; }
const CRIT={media:'média de gols (feitos divididos por sofridos)',saldo:'saldo de gols, depois gols marcados',direto:'confronto direto, depois saldo de gols'};
function txRegras(r,a){ const o=[`Vitória vale ${r.pv} pontos.`, r.sb?`${r.sb} substituições por jogo${r.sx?', mais uma na prorrogação':''}.`:'Ninguém pode ser substituído: quem se machuca deixa o time com um a menos.', r.am?`Dois amarelos ou um vermelho suspendem por um jogo.${[' Os amarelos nunca zeram.',' Os amarelos zeram depois dos grupos.',' Os amarelos zeram depois das quartas.',' Os amarelos zeram depois dos grupos e depois das quartas.'][r.limpa]}`:'Ainda não existiam cartões. O árbitro só expulsava.', `Desempate no grupo: ${CRIT[r.cr]}.`];
  if (r.des) o.push('Dois times empatados em pontos na última vaga do grupo fazem um jogo desempate.'); if (r.rep) o.push('Mata-mata empatado depois da prorrogação tem outro jogo, dias depois.'); else if (r.ouro) o.push('Mata-mata empatado vai para a prorrogação com gol de ouro, em que o primeiro gol acaba com o jogo. Sem gol, a vaga sai nos pênaltis.'); else o.push(a<1978&&!r.hoje?'Mata-mata empatado vai para a prorrogação e depois para os pênaltis. Na época a vaga saía em sorteio ou jogo extra.':'Mata-mata empatado vai para a prorrogação e depois para os pênaltis.'); return o; }
const ESQ=a=>a<1950?['2-3-5']:a<1958?['WM','4-2-4']:a<1967?['4-2-4','WM','4-3-3']:a<1980?['4-3-3','4-4-2','4-2-4']:a<1990?['4-4-2','4-3-3','3-5-2','4-3-1-2']:['4-4-2','4-3-3','4-2-3-1','3-5-2','4-3-1-2','5-3-2','4-1-4-1','3-4-3'];

// ---------- seleções ----------
const dist=(a,b)=>{ const f=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)), p=f(a), q=f(b); return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]); };
const kitDe=i=>{ const u=B.u[i]; return u?{a:u[0],b:u[1],m:u[2],cal:u[3],mei:u[4],des:u[5],...(u[6]>=0?{cel:'n'+u[6]}:{})}:null; }, KITP={a:'d6001c',b:'ffffff',m:'ffffff',cal:'ffffff',mei:'d6001c',des:0};
// sem camisa reserva conhecida: branca, ou na segunda cor quando a titular já é clara
const reserva=o=>{ const w=dist(o.a,'ffffff')<120, c=[o.b,o.cal,o.m,o.mei].find(h=>dist(h,'ffffff')>140)||'1f3a8a'; return w?{a:c,b:'ffffff',m:c,cal:'ffffff',mei:c,des:0}:{a:'ffffff',b:o.a,m:'ffffff',cal:o.a,mei:'ffffff',des:0}; };
// elencos antigos só dizem goleiro, defensor, meio e atacante: espalha a gente do setor pelas posições que a formação pede
const NUM={1:[2],3:[3,6],4:[5,4],6:[7],7:[11],8:[10,8],9:[7],10:[11]};
function ajustarPos(js,fm){ const pede={}; for (const [q] of FORM[fm]) pede[q]=(pede[q]||0)+1;
  for (const q of [1,3,9,10,8,6,7,4,5,2,11]){ if (!pede[q]) continue; const quer=pede[q]+1; let tem=js.filter(p=>p.p.includes(q)).length; const l=js.filter(p=>SETOR[p.p[0]]===SETOR[q]&&!p.p.includes(q)).map(p=>[(NUM[q]?.includes(p.nu)?7:0)+(SIM[p.p[0]*12+q]||.8)*20+p.o*.6-(p.x9||0)*9,p]).sort((a,b)=>b[0]-a[0]); for (const [,p] of l){ if (tem>=quer) break; if (p.p.length>3) continue; p.p.push(q); p.x9=(p.x9||0)+1; tem++; } }
  js.forEach(p=>{ delete p.x9; }); }
function escolherEsquema(c,a){ const l=ESQ(a); let b=l[0],bv=-1; l.forEach((fm,k)=>{ const v=x.setores(x.escalar(c.e,fm),fm).f-(k?1+k*.12:0); if (v>bv){ bv=v; b=fm; } }); c.fm=b; ajustarPos(c.e.map(P),b); c.r=null; x.forca(c); c.rep=c.r.f; }
const novoP=(g,o)=>{ const p={i:g.P.length,pt:o.o,ft:0,ce:g.ano,par:-1,g:0,as:0,j:0,en:100,mo:72,am:0,le:0,su:0,...o}; g.P.push(p); return p; };
// pé: laterais, meias e pontas da esquerda costumam ser canhotos; o resto vem de um sorteio fixo pelo nome
const peDe=(n,by,ps)=>{ const h=hash(n+by)%100, e=[3,7,10].includes(ps[0]), d=[1,6,9].includes(ps[0]); return h<(e?74:d?6:20)?1:h>94?2:0; };
function lerJogador(g,s,ci,na,a){ const [k,nu,o,ps,cb,cp]=s.split('.'), b=B.p[n36(k)], p=[...ps].map(l=>l.charCodeAt(0)-65), by=b[1]||a-26; return novoP(g,{n:b[0],na,p,by,o:+o,ft:peDe(b[0],by,p),c:ci,nu:+nu||0,cb:cb===''?'':B.cl[n36(cb)],cp:+cp||0,pi:n36(k),...(b[2]!=null?{fc:b[2],tn:b[3]}:{})}); }
function criarTime(g,i,z,a){ const [nm,cod]=nac(z.sg,a), na=D().paises.indexOf(cod), k0=z.uk?.[0]||KITP, k1=z.uk?.[1]||reserva(k0), cs=[k0.b,k0.cal,k0.m,k1.a,'ffffff','111111'].find(h=>dist(h,k0.a)>110);
  const c={i,n:nm,l:0,k:[k0.a,cs],e:[],fm:'4-3-3',t:[0,0,0,0,0,0],sg:z.sg,nac:cod,na,uk:[k0,k1],tec:z.tec||null,h:g.hosts.includes(z.sg)?1:0}; g.C.push(c); g.L[0].c.push(i); return c; }

// ---------- montar uma edição ----------
const paisSede=(h,a)=>nac(h[0],a)[1];
// fases no formato que a tabela, a chave e as contas de copas.js entendem
function etapas(e,rg){ const o=[]; let ant=null; e.et.forEach((z,n)=>{ let E;
    if (z.t==='g'){ E={f:z.f,t:'g',neu:1,rn:z.rn,cr:rg.cr,pv:rg.pv,dt:z.j.map(r=>r.map(j=>j[0])),es:z.j.map(r=>r.map(j=>j[1])),rg:[],gl:{}}; E.ss=E.dt.map(r=>Math.min(...r));
      if (z.mapa){ E.m='grupos2'; E.mapa=z.mapa; E.px=z.j.map(r=>r.map(j=>{ const g=z.gr.findIndex(q=>q.includes(j[2])); return [g,z.gr[g].indexOf(j[2]),z.gr[g].indexOf(j[3])]; })); }
      else { E.gr=z.gr.map(g=>g.slice()); E.gt=zero(E.gr); E.fx=z.j.map(r=>r.map(j=>[j[2],j[3]])); } }
    else { const fim=n===e.et.length-1; E={f:z.f,t:'m',neu:1,pro:1,dt:[z.j.map(j=>j[0])],es:[z.j.map(j=>j[1])],gl:{},pr:{}}; if (z.ter){ E.dt[0].push(z.ter[0]); E.es[0].push(z.ter[1]); } E.ss=[Math.min(...E.dt[0])];
      if (z.pre) E.pre=z.pre; if (z.ord) E.ord=z.ord;
      if (z.mapa){ E.mapa=z.mapa; E.m=fim?'finais':typeof z.mapa[0][0]==='string'?'cruzados':'chave'; const te=z.mapa.flat().filter(y=>typeof y==='string'&&y[0]==='3'); if (te.length) E.ter={n:te.length}; if (fim&&!z.ter) E.so=1; } else { E.m='real'; E.js=z.j.map(j=>[j[2],j[3]]); } }
    o.push(E); ant=E; }); return o; }
const zero=gr=>Object.fromEntries(gr.flat().map(c=>[c,[0,0,0,0,0,0]]));
function base(a,e,o){ const rg=regras(a,o.hoje); const g={modo:'copa',v:1,ano:a,a,rg,sem:0,fase:0,dia:0,hoje:0,ini:Date.parse(e.ini),sede:e.s,hosts:e.h,bola:e.bola,P:[],C:[],L:[{i:0,n:'Copa do Mundo de '+a,p:D().paises.indexOf(paisSede(e.h,a)),d:1,c:[],fx:[],sm:{},res:[]}],cups:[],msgs:[],nid:1,not:[],hist:[],rec:[],trans:[],inj:new Set(),vis:{},tb:{},tr:{int:1,pl:0,esp:[],foco:{},pos:{}},est:e.est||[],gf:clamp((e.nj?e.ng/e.nj:2.75)/3.08,.72,1.8)}; x.G=g; return g; }
function fecharMontagem(g,e){ g.C.forEach(c=>escolherEsquema(c,g.a)); g.cups=[{id:'mundo',t:'i',n:'Copa do Mundo de '+g.a,tc:g.a<=1970?'rimet':'copa',et:etapas(e,g.rg),e:0,ar:{}}]; const l=g.C.slice().sort((a,b)=>b.rep-a.rep); l.forEach((c,k)=>{ c.rk=k+1; }); return g; }
function abrir(a,o={}){ const e=edicao(a), g=base(a,{...e,est:[]},o), vistos=new Map(), es=i=>{ if (!vistos.has(i)){ vistos.set(i,g.est.length); g.est.push(B.est[i]); } return vistos.get(i); };
  e.t.forEach((t,i)=>{ const c=criarTime(g,i,{sg:t[0],uk:t[3].map(kitDe),tec:t[2].length?tecDe(t[2][0]):null},a); if (t[2][1]!=null) c.tec2=tecDe(t[2][1]); for (const s of t[4].split(';')) c.e.push(lerJogador(g,s,i,c.na,a).i); numerar(c); });
  const f=j=>[j[0],es(j[1]),...j.slice(2)]; return fecharMontagem(g,{...e,et:e.et.map(z=>z.t==='g'?{...z,j:z.j.map(r=>r.map(f))}:{...z,j:z.j.map(f),...(z.ter?{ter:f(z.ter)}:{})})}); }
// o capitão está marcado na lista de cada Copa; nas que ainda vão acontecer vale o último conhecido, se ele for convocado
const liso=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), marcados=new Map();
function capitao(c){ if (!B) return null; const a=G().a, k=a+c.sg; let m=marcados.get(k); if (!m){ const de=a=>edicao(a)?.t.find(t=>t[0]===c.sg), t=[de(a),de(2026)].find(t=>t?.[5]!=null), i=t?n36(t[4].split(';')[t[5]].split('.')[0]):-1; marcados.set(k,m={i,n:i>=0?liso(B.p[i][0]):''}); } return m.n?c.e.find(i=>P(i).pi===m.i)??c.e.find(i=>liso(P(i).n)===m.n)??null:null; }
const tecDe=i=>{ const b=B.p[i]; return b?{n:b[0],by:b[1],...(b[2]!=null?{fc:b[2],tn:b[3]}:{})}:null; };
// antes de 1950 as camisas não tinham número: o jogo numera os titulares pela posição
function numerar(c){ if (c.e.some(i=>P(i).nu)) { const u=new Set(c.e.map(i=>P(i).nu)); let n=1; for (const i of c.e) if (!P(i).nu){ while (u.has(n)) n++; P(i).nu=n; u.add(n); } return; } const l=c.e.map(P).sort((a,b)=>b.o-a.o), xi=[]; for (const [s,q] of [[0,1],[1,2],[2,5],[3,3]]) xi.push(...l.filter(p=>SETOR[p.p[0]]===s).slice(0,q)); let n=1; for (const p of xi.concat(l.filter(p=>!xi.includes(p)))) p.nu=n++; }

// ---------- comando ----------
const META=[['ser campeão',4],['chegar à semifinal',3],['chegar às quartas',2],['passar da primeira fase',1],['vencer um jogo',0]];
function metaDe(c,n){ const r=c.rk; return r<=2?0:r<=5?1:r<=Math.max(8,n*.27)?2:r<=n*.62?3:4; }
// t: o nome ou o técnico escolhido. Se ele já dirigia outra seleção nesta Copa, os dois técnicos trocam de lugar
function comandar(ti,t,vis){ t=t&&typeof t==='object'?t:{n:t,vis}; const g=G(), c=C(ti), ns=[t.n,...(t.copas||[]).map(k=>B.p[k]?.[0])], ele=k=>!!k.tec&&ns.includes(k.tec.n), o=ele(c)?null:g.C.find(ele); c.sel=1; g.eu={n:t.n||'Treinador',rep:t.rep||70,tit:[],j:0,v:0,em:0,d:0,ini:g.ano,c:ti,...(t.vis?{vis:t.vis}:{}),...(t.rl?{rl:1}:{}),...(t.na!=null?{na:t.na}:{})}; if (o) o.tec=c.tec; g.conf=60; g.tat={fm:c.fm,xi:x.escalar(c.e,c.fm),men:2,est:0,press:0,bat:{},prog:[],cap:null}; g.meta=metaDe(c,g.C.length);
  x.msg('diretoria',`Bem-vindo à Copa de ${g.a}`,`Meta: ${META[g.meta][0]}. ${art(c,'o').replace(/^./,l=>l.toUpperCase())} ${plural(c)?'são':'é'} a ${c.rk>1?c.rk+'ª ':''}seleção mais forte entre as ${g.C.length}.`); return g; }

// ---------- jogos ----------
// todos os jogos já definidos: e fase, r rodada, i ordem, d dia, x resultado
function jogos(){ const o=[], k=G().cups[0]; k.et.forEach((E,e)=>{
    if (E.t==='g'){ if (!E.fx) return; E.fx.forEach((l,r)=>l.forEach(([h,a],i)=>o.push({e,r,i,h,a,d:E.dt[r][i],es:E.es[r][i],x:E.rg[r]?.[i]||null,g:E.gl[r*100+i]}))); (E.xt||[]).forEach((z,i)=>o.push({e,xt:1,i,h:z.h,a:z.a,d:z.d,es:z.es,x:z.x||null,g:z.gl,gr:z.g})); }
    else E.js?.forEach((j,i)=>o.push({e,i,h:j[0],a:j[1],d:E.dt[0][i],es:E.es[0][i],x:j[2]==null?null:j.slice(2),g:E.gl[i],pr:E.pr[i],ex:E.jx?.[i]})); }); return o; }
const doDia=d=>jogos().filter(z=>z.d===d);
const nomeGrupo=(E,g)=>E.rn?.[g]||'Grupo '+LT[g];
function faseTx(z){ const E=G().cups[0].et[z.e]; if (z.xt) return 'Jogo desempate do '+nomeGrupo(E,z.gr); if (E.t==='g'){ const g=E.gr.findIndex(q=>q.includes(z.h)); return `${E.gr.length>1?(E.m?E.f+', ':'')+nomeGrupo(E,g):E.f}, rodada ${z.r+1}`; } return (E.m==='finais'&&z.i===1?'Disputa do 3º lugar':E.f)+(z.ex?', jogo extra':''); }
function jgDe(z){ const g=G(), k=g.cups[0], E=k.et[z.e], rg=g.rg, mata=E.t==='m'||z.xt?1:0, hh=C(z.h).h, ha=C(z.a).h; return {h:z.h,a:z.a,comp:k.n,fase:faseTx(z),k:'mundo',mata,pro:mata,neutro:1,anf:hh&&!ha?0:ha&&!hh?1:null,sb:rg.sb,sx:rg.sx,sc:rg.am?0:1,gf:g.gf,onde:g.est[z.es]||null,dec:E.m==='finais'&&!z.i?2:mata,...(rg.rep&&E.t==='m'&&!z.ex?{rep:1}:{}),...(rg.ouro?{ouro:1}:{}),z,dia:z.d}; }
const doTime=(c,l=jogos())=>l.filter(z=>z.h===c||z.a===c).sort((a,b)=>a.d-b.d||a.e-b.e);
const proximo=c=>doTime(c).find(z=>!z.x);
const agenda=(n=5)=>G().eu?doTime(G().eu.c).filter(z=>!z.x).slice(0,n).map(jgDe):[];
const jogoHoje=()=>{ const g=G(); if (!g.eu) return null; const z=doTime(g.eu.c).find(z=>!z.x&&z.d<=g.hoje); return z?jgDe(z):null; };
// ainda tem jogo pela frente ou espera a próxima fase?
function vivo(c){ const k=G().cups[0], E=k.et[k.e]; if (k.camp!=null) return false; if (proximo(c)) return true; if (E.t==='g') return !!E.gt?.[c]; const j=E.js?.findIndex(j=>j[0]===c||j[1]===c); return j>=0?k.e<k.et.length-1&&(CP.venceu(E.js[j])===c||k.et[k.e+1]?.m==='finais'&&!k.et[k.e+1].so):!!E.pre?.includes(c); }
const dataDe=d=>new Date(G().ini+d*DIA);

// ---------- depois do jogo ----------
const diasFora=()=>Math.min(45,2+Math.floor(-Math.log(1-R())*7));
function aposJogo(c,am,ex,les){ const g=G(), rg=g.rg; if (!am){ const xi=c.xi.filter(i=>i>=0); am=[]; ex=[]; les=[]; if (rg.am) for (let n=x.poisson(1.7);n>0;n--) am.push(pick(xi)); if (R()<(rg.am?.06:.03)) ex.push(pick(xi)); if (R()<.2) les.push(pick(xi)); }
  if (!c.sel){ c.en=Math.max(55,x.energia(c)-27); c.ud=x.diaAbs(); } for (const i of c.e){ const p=P(i); if (p.su>0) p.su--; }
  if (rg.am) for (const i of new Set(am)){ const p=P(i); p.am=(p.am||0)+1; if (p.am>=rg.am){ p.am=0; p.su=1; if (c.sel) x.msg('elenco',p.n+' está suspenso','Ele levou o segundo amarelo e não joga a próxima partida.',{p:i}); } }
  for (const i of new Set(ex)){ P(i).su=1+(R()<.25?1:0); if (c.sel) x.msg('elenco',P(i).n+' está suspenso',`Ele foi expulso e fica fora ${P(i).su===1?'do próximo jogo':'dos próximos dois jogos'}.`,{p:i}); }
  for (const i of new Set(les)){ const p=P(i); if (p.c!==c.i) continue; p.le=diasFora(); if (c.sel) x.msg('medico',p.n+' machucado',`Fica fora por cerca de ${p.le} dia${p.le>1?'s':''}.`,{p:i}); } c.r=null; }
function fechar(M){ if (M.jog) return x.JG.fecharCopa(M); const g=G(), eu=M.t[M.eu], op=M.t[1-M.eu], c=C(eu.c), gm=M.g[M.eu], gs=M.g[1-M.eu]; let v=gm>gs?1:gm===gs?0:-1; if (M.pen) v=M.pen[M.eu]>M.pen[1-M.eu]?1:-1; const jogou=new Set(eu.xi.concat(eu.sai,eu.ex).filter(i=>i>=0));
  c.e.forEach(i=>{ const p=P(i); p.en=Math.round(eu.en[i]??p.en); }); x.GR.depoisDoJogo(jogou,v,i=>(M.gols||[]).filter(z=>z[2]===i).length,c); const meus=new Set(c.e);
  aposJogo(c,Object.keys(eu.am).map(Number),eu.ex,M.les.filter(i=>meus.has(i))); aposJogo(C(op.c),Object.keys(op.am).map(Number),op.ex,M.les.filter(i=>!meus.has(i)));
  g.eu.j++; if (v>0) g.eu.v++; else if (v<0) g.eu.d++; else g.eu.em++; g.eu.gp=(g.eu.gp||0)+gm; g.eu.gc=(g.eu.gc||0)+gs; if (M.fim) x.VD.notas(M); return {h:M.g[0],a:M.g[1],...(M.pen?{ph:M.pen[0],pa:M.pen[1]}:{}),...(M.pro?{pro:1}:{}),gols:M.gols||[]}; }

// ---------- andamento ----------
function gravar(k,z,r){ const E=k.et[z.e], gl=(r.gols||[]).map(q=>q.slice(0,5)); for (const q of gl) if (q[2]>=0&&!q[5]) k.ar[q[2]]=(k.ar[q[2]]||0)+1;
  if (z.xt){ const t=E.xt[z.i]; t.x=[r.h,r.a,r.ph??null,r.pa??null]; t.gl=gl; const v=r.ph!=null?r.ph>r.pa:r.h>r.a; E.dz=E.dz||{}; E.dz[v?z.h:z.a]=1; return; }
  if (E.t==='g'){ for (const [c,p,q] of [[z.h,r.h,r.a],[z.a,r.a,r.h]]){ const t=E.gt[c]; t[0]+=p>q?E.pv:p===q?1:0; t[p>q?1:p===q?2:3]++; t[4]+=p; t[5]+=q; } (E.rg[z.r]=E.rg[z.r]||[])[z.i]=[r.h,r.a]; E.gl[z.r*100+z.i]=gl; return; }
  const j=E.js[z.i]; if (r.h===r.a&&r.ph==null){ (E.jx=E.jx||{})[z.i]=[r.h,r.a]; E.dt[0][z.i]=G().hoje+(k.e<k.et.length-1&&G().a===1934?1:2); return; } // empate: joga de novo
  j[2]=r.h; j[3]=r.a; if (r.ph!=null){ j[4]=r.ph; j[5]=r.pa; } if (r.pro) E.pr[z.i]=G().rg.ouro&&r.ph==null?2:1; E.gl[z.i]=gl; }
// quantos de cada grupo seguem na próxima fase
function passam(k,e){ const p=k.et[e+1]; if (!p) return 1; const u=(p.mapa||[]).flat().filter(y=>typeof y==='string'&&y[0]!=='3').map(y=>+y[0]); return u.length?Math.max(...u):2; }
function desempates(k,E){ if (!G().rg.des||E.xt) return false; const q=passam(k,k.e), ult=Math.max(...E.dt.flat()), novos=[]; E.gr.forEach((g,n)=>{ const t=CP.tabela(E,n); if (t.length<=q) return; const pts=t[q-1].t[0]; if (t[q].t[0]!==pts||t.filter(z=>z.t[0]===pts).length!==2) return; novos.push({g:n,h:t[q-1].c,a:t[q].c,d:Math.max(ult,G().hoje)+2,es:E.es[0][n%E.es[0].length]}); }); if (!novos.length) return false; E.xt=novos; for (const z of novos) if (C(z.h).sel||C(z.a).sel) x.msg('trofeu','Jogo desempate',`${C(z.h).n} e ${C(z.a).n} terminaram com os mesmos pontos e decidem a vaga em mais um jogo.`,{pare:1}); return true; }
const grupoDe=(E,c)=>E.gr.findIndex(g=>g.includes(c));
const venc=(E,i)=>E.ord?(E.ord[i]<0?E.pre[0]:E.v[E.ord[i]]):E.v[i];
function montar(k){ const E=k.et[k.e], A=k.et[k.e-1]; if (E.t==='g'&&E.fx||E.js) return; const tg=A.t==='g'?A.gr.map((_,g)=>CP.tabela(A,g)):null, de=c=>tg[LT.indexOf(c[1])][+c[0]-1].c;
  if (E.t==='g'){ E.gr=E.mapa.map(g=>g.map(de)); E.gt=zero(E.gr); E.fx=E.px.map(r=>r.map(([g,h,a])=>[E.gr[g][h],E.gr[g][a]])); return; }
  let te=null, it=0; if (E.ter){ const m=tg.map((z,g)=>({...z[2],g})).filter(z=>z.c!=null).sort(CP.ordem).slice(0,E.ter.n); E.terc=m.map(z=>z.c); te=CP.casar(E.mapa.flat().filter(y=>y[0]==='3').map(y=>y.slice(1)),m); }
  E.js=E.mapa.map(m=>m.map(c=>typeof c==='number'?venc(A,c):c[0]==='3'?te[it++]:de(c)));
  if (E.m==='finais'&&!E.so) E.js.push(A.t==='g'?[tg[0][1].c,tg[1][1].c]:A.perd.slice()); }
function limpar(){ G().P.forEach(p=>{ p.am=0; }); }
function avancar(k){ for (;;){ const E=k.et[k.e], g=G(), rg=g.rg, fim=k.e===k.et.length-1, eu=g.eu?.c; if (E.t==='g'){ if (E.fx.some((l,r)=>l.some((_,i)=>!E.rg[r]?.[i]))) return; if (desempates(k,E)||E.xt?.some(z=>!z.x)) return; } else if (E.js.some(j=>j[2]==null)) return;
    if (E.t==='m'){ E.v=E.js.map(CP.venceu); E.perd=E.js.map((j,i)=>j[0]===E.v[i]?j[1]:j[0]); }
    if (fim){ if (E.t==='g') [k.camp,k.vice,k.ter,k.qua]=CP.tabela(E).map(z=>z.c); else [k.camp,k.vice,k.ter,k.qua]=[E.v[0],E.perd[0],E.v[1],E.perd[1]]; if (eu!=null&&k.camp===eu) g.eu.tit.push([g.a,k.n,eu]); return; }
    k.e++; montar(k); if (E.t==='g'&&(rg.limpa===1||rg.limpa===3)||E.f==='Quartas de final'&&rg.limpa>=2) limpar();
    if (eu!=null&&participou(E,eu)){ const n=k.et[k.e], c=C(eu); if (vivo(eu)) x.msg('trofeu','Classificação garantida',`${art(c,'o').replace(/^./,l=>l.toUpperCase())} ${plural(c)?'estão':'está'} ${naFase(n.f)}.`); else x.msg('diretoria','Fim da linha',`${art(c,'o').replace(/^./,l=>l.toUpperCase())} ${plural(c)?'caíram':'caiu'} ${naFase(E.f)}.`,{pare:1}); } } }
const participou=(E,c)=>!!E.gt?.[c]||!!E.js?.some(j=>j[0]===c||j[1]===c);
function recuperar(){ const g=G(); if (g.eu) for (const i of C(g.eu.c).e){ const p=P(i); p.en=Math.min(100,(p.en??100)+8*(g.ano-p.by>31?.88:1)*x.GR.kRec(p)); } for (const p of g.P) if (p.le>0){ p.le--; if (!p.le&&p.c>=0) C(p.c).r=null; } }
// joga todos os jogos do dia e vira a data. M é a partida da pessoa, já encerrada
function passarDia(M){ const g=G(), k=g.cups[0], out={outros:[]}; if (k.camp!=null) return null; const jm=M?null:jogoHoje(); if (jm){ M=x.criarPartida(jm); M.auto=1; while (!M.fim) x.minuto(M); }
  for (const z of jogos().filter(z=>!z.x&&z.d<=g.hoje)){ const meu=M&&M.jg.z&&M.jg.h===z.h&&M.jg.a===z.a, r=meu?fechar(M):x.rapida(z.h,z.a,jgDe(z)); gravar(k,z,r); out.outros.push({h:z.h,a:z.a,x:r,z}); }
  avancar(k); if (k.camp!=null){ g.acabou=1; if (k.camp===g.eu?.c) out.tit=k; } g.hoje++; g.sem=Math.floor(g.hoje/7); g.dia=g.hoje%7; recuperar(); return out; }
// quantos dias até o próximo jogo de alguém
const semJogo=()=>{ const g=G(), l=jogos().filter(z=>!z.x); return l.length?Math.max(0,Math.min(...l.map(z=>z.d))-g.hoje):0; };

// onde foi a decisão daquela Copa
const palco=a=>{ const z=edicao(a).et.at(-1), j=z.t==='g'?z.j.flat().at(-1):z.j.at(-1), e=B.est[j[1]]; return [e[0]+', '+e[1],80000]; };

// ---------- o que aconteceu de verdade ----------
const autores=(s,ti,e)=>s?s.split(' ').map(t=>{ const [,k,q,c]=t.match(/^([0-9a-z]+?)(?:\*(\d+))?(c?)$/)||[]; return k?{n:B.p[n36(k)][0],q:+q||1,c:c?1:0}:null; }).filter(Boolean):[];
function reais(a=G()?.a){ const e=edicao(a), o=[]; if (!e) return o; for (const E of e.et){ const add=(j,f)=>o.push({d:j[0],h:j[2],a:j[3],g:[j[4],j[5]],pen:j[6]>=0?[j[6],j[7]]:null,pro:j[8],gh:j[9],ga:j[10],ex:j[11],f}); if (E.t==='g'){ E.j.flat().forEach(j=>add(j,E.f)); (E.ex||[]).forEach(j=>add(j,'Jogo desempate')); } else { E.j.forEach(j=>add(j,E.f)); if (E.ter) add(E.ter,'Disputa do 3º lugar'); } } return o; }
function real(h,a,mata,ano){ const l=reais(ano).filter(j=>j.h===h&&j.a===a||j.h===a&&j.a===h); if (!l.length) return null; const j=(mata?l.filter(j=>!/grupos/.test(j.f)):l)[0]||l[0], v=j.h!==h; return {...j,g:v?j.g.slice().reverse():j.g,pen:j.pen&&(v?j.pen.slice().reverse():j.pen),au:[autores(v?j.ga:j.gh),autores(v?j.gh:j.ga)]}; }
const naFase=f=>(/^(Quartas|Oitavas)/.test(f)?'nas ':/^Jogo/.test(f)?'no ':'na ')+f.toLowerCase();
const campeaDe=n=>({a:'campeã',os:'campeões',as:'campeãs'})[genero(n)]||'campeão';
function campanhaReal(ti,a=G()?.a){ const e=edicao(a); if (!e) return null; const l=reais(a).filter(j=>j.h===ti||j.a===ti).sort((p,q)=>p.d-q.d), n=e.pod.indexOf(e.t[ti][0]); return {jogos:l.map(j=>{ const v=j.a===ti; return {op:v?j.h:j.a,g:v?[j.g[1],j.g[0]]:j.g,pen:j.pen&&(v?[j.pen[1],j.pen[0]]:j.pen),f:j.f}; }),pos:n>=0?[campeaDe(C(ti).n).replace('c','C'),'Vice-'+campeaDe(C(ti).n),'3º lugar','4º lugar'][n]:l.length?`${plural(C(ti))?'Caíram':'Caiu'} ${naFase(l[l.length-1].f)}`:'Sem jogar',n}; }
// a mesma pessoa em outras Copas
function outrasCopas(pi){ const k=pi.toString(36), o=[]; for (const c of B?.c||[]) for (const t of c.t) if ((';'+t[4]).includes(';'+k+'.')) o.push([c.a,nac(t[0],c.a)[0]]); return o; }

// ---------- resumo e prêmios ----------
function fase(c){ const k=G().cups[0]; if (k.camp===c) return [4,'Campeão']; if (k.vice===c) return [3.5,'Vice-campeão']; if (k.ter===c) return [3.2,'3º lugar']; if (k.qua===c) return [3,'4º lugar']; let u=null, n=-1; k.et.forEach((E,e)=>{ if (participou(E,c)){ u=E; n=e; } }); const falta=k.et.length-1-n; const v=n<=0?0:u?.f.startsWith('Semi')||falta===0?3:u?.f.startsWith('Quartas')?2:u?.t==='g'?(G().a===1950?3:2):1; return [v,u?u.f:'']; }
function metaOk(){ const g=G(), [v]=fase(g.eu.c); return g.meta===4?g.eu.v>0:v>=META[g.meta][1]; }
const nota=p=>{ const k=G().cups[0], [v]=fase(p.c); return p.g*2.2+p.as*1.3+p.o*.09+Math.min(p.j,7)*.35+v*1.1+(p.p[0]===0?1.2:SETOR[p.p[0]]===1?1:0); };
function premios(){ const g=G(), l=g.P.filter(p=>p.j>2||p.g).sort((a,b)=>nota(b)-nota(a)), ord=[...l], usa=new Set(), sel=[]; for (const [s,n] of [[0,1],[1,4],[2,3],[3,3]]) for (const p of ord.filter(p=>SETOR[p.p[0]]===s).slice(0,n)){ sel.push(p.i); usa.add(p.i); } const lim=g.a-(g.nova?23:21); return {bola:l.slice(0,3).map(p=>p.i),luva:l.filter(p=>p.p[0]===0).sort((a,b)=>fase(b.c)[0]-fase(a.c)[0]||nota(b)-nota(a))[0]?.i,jovem:l.filter(p=>p.by>=lim)[0]?.i,sel}; }
const CLAS=[['BRA','ARG','Superclássico das Américas'],['ARG','URU','Clássico do Rio da Prata'],['BRA','URU','Clássico do Maracanazo'],['ENG','SCO','O clássico mais antigo do mundo'],['GER','NED','Clássico da fronteira'],['FRG','NED','Clássico da fronteira'],['ENG','GER','Clássico de 1966'],['ENG','FRG','Clássico de 1966'],['ITA','GER','Clássico dos tetracampeões'],['ITA','FRG','Clássico europeu'],['ITA','FRA','Clássico dos Alpes'],['ESP','POR','Clássico ibérico'],['ENG','ARG','Clássico das Malvinas'],['BRA','ITA','Clássico mundial'],['MEX','USA','Clássico da Concacaf'],['KOR','JPN','Clássico do Extremo Oriente'],['FRG','GDR','As duas Alemanhas'],['KOR','PRK','As duas Coreias'],['HUN','AUT','Clássico do Danúbio'],['SWE','DEN','Clássico nórdico'],['PER','CHI','Clássico do Pacífico'],['CRC','PAN','Clássico centro-americano'],['ALG','MAR','Clássico do Magrebe'],['BRA','FRA','Clássico das Copas'],['ARG','GER','Clássico das finais'],['ARG','FRG','Clássico das finais']];
const classico=(h,a)=>{ const s=C(h).sg, t=C(a).sg; return CLAS.find(c=>c[0]===s&&c[1]===t||c[0]===t&&c[1]===s)?.[2]||null; };

// ---------- salvar e abrir ----------
// quem veio da base de jogadores guarda só o que mudou
const daBase=i=>{ const j=D().J[i]; return j?[['n',j[0]],['na',j[1]],['by',j[3]],['ft',j[6]],['cb',j[8]>=0?D().clubes[j[8]][0]:'']]:[]; };
function exportar(){ const {inj,...g}=G(); return JSON.stringify({modo:'copa',f:2,G:{...g,C:g.C.map(({r,xi,f,...c})=>c),P:g.P.map(p=>{ const {mo,en,am,le,su,g:gl,as,j,pt,par,ce,...q}=p; for (const [k,v,d] of [['mo',Math.round(mo),72],['en',Math.round(en),100],['am',am,0],['le',le,0],['su',su,0],['g',gl,0],['as',as,0],['j',j,0]]) if (v!==d&&v!=null) q[k]=v; if (q.fj!=null) for (const [k,v] of daBase(q.fj)) if (q[k]===v) delete q[k]; return q; })}}); }
// até a versão com ligas de 101 países, as seleções extintas ficavam logo depois dos 191 países da base: acha o lugar novo de cada uma
function paisesNovos(g){ const p0=D().p0||D().v1?.p; if (!p0||!B) return; const ps=D().paises, l=ps.slice(0,p0); for (const k in B.nac) if (!l.includes(B.nac[k][1])) l.push(B.nac[k][1]); const novo=i=>i>=p0&&l[i]?ps.indexOf(l[i]):i; for (const q of [g.P,g.C]) for (const z of q) if (z.na>=p0) z.na=novo(z.na); }
function importar(o){ const g=o.G; if (!(o.f>1)) paisesNovos(g); g.inj=new Set(); g.P.forEach(p=>{ for (const [k,d] of [['mo',72],['en',100],['am',0],['le',0],['su',0],['g',0],['as',0],['j',0]]) p[k]=p[k]??d; if (p.fj!=null) for (const [k,v] of daBase(p.fj)) p[k]=p[k]??v; const b=p.pi>=0?B?.p[p.pi]:null; if (b&&b[0]===p.n){ if (b[2]!=null){ p.fc=b[2]; p.tn=b[3]; } else delete p.fc; } p.pt=p.o; p.par=-1; p.ce=g.ano; }); x.G=g; g.C.forEach(c=>x.forca(c)); return g; }

return {usar,get B(){return B},edicao,capitao,edicoes:()=>B.c,nac,nomeHist,genero,art,plural,regras,txRegras,CRIT,abrir,comandar,jogos,doDia,doTime,proximo,agenda,palco,jogoHoje,vivo,jgDe,faseTx,dataDe,passarDia,aposJogo,semJogo,reais,real,campanhaReal,autores,outrasCopas,hashDe:n=>hash(n)>>>4,naFase,campeaDe,fase,META,metaDe,metaOk,premios,nota,classico,exportar,importar,passam,nomeGrupo,ESQ,ajustarPos,numerar,kitDe,criarTime,novoP,peDe,base,fecharMontagem,tecDe,dist,reescalar:c=>escolherEsquema(c,G().a),tem2030:1};
};
if (typeof module!=='undefined') module.exports=MUNDIAL;
