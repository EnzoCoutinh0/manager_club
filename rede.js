// Partida pela internet: duas pessoas, cada uma no seu aparelho. Quem cria a sala roda a partida e manda o que está acontecendo
// cerca de 20 vezes por segundo; quem entra manda os comandos e desenha o que chega, um pouco no passado para o movimento sair liso.
// O transporte vem de NUVEM.sala() (na cópia que roda com servidor.js, quem oferece é sala.js), que devolve um objeto com:
//   presence(campos)  publica o meu estado: cada campo substitui o anterior, null apaga, e tudo junto cabe em 4 KB;
//   peers()           quem está aqui e o estado de cada um: {peer, by, sameTab, kind, presence, updatedAt}. by é a conta da pessoa, se houver;
//   onPeers(fn, erro) avisa quando algo muda e devolve uma função que para de avisar;
//   connected()       se este aparelho está ligado aos outros agora.
// Todo mundo fica num lugar só. A sala de um jogo é um código: quem está nela publica o mesmo código em sl e só olha para quem tem ele.
// Um estado novo passa por cima do anterior, então nada aqui conta com receber todos: as posições vão sempre completas,
// e comandos, lances e pedaços do time levam número para ninguém repetir nem perder.
'use strict';
const REDE=(()=>{
const V=5, PASSO=50, MAX=3400, hyp=Math.hypot, {cl,L}=CAMPO, agora=()=>performance.now(), TAU=Math.PI*2;
const FASES=['jogo','parada','gol','meio','fim','penfim','var'], TIPOS=['saida','lateral','escanteio','meta','falta','penalti'], AN=CAMPO.ANI;
const CMD=new Set(['passe','enfiada','cruzamento','chute','bote','carrinho','troca']);
// em milésimos de segundo: o intervalo quando alguém não volta, o silêncio que para o jogo, o que já deixa seguir sem a outra pessoa
// (no começo a espera é maior, porque o aparelho pode demorar a montar o campo) e o tempo até o lugar na sala vagar
const PAUSA=75000, CAIU=2500, DESISTE=12000, CARREGA=25000, SOME=4500;
const int=(x,a,b,d=a)=>{ x=Math.round(+x); return Number.isFinite(x)?cl(x,a,b):d; };

// ---------- posições em texto ----------
// cada jogador vira 9 letras: x, y, direção, velocidade, movimento, tempo do movimento e marcas
const AB='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%()*+,-./:;=?@[]^_{|}~', N=AB.length, IX={}; [...AB].forEach((c,i)=>{ IX[c]=i; });
const e1=v=>AB[cl(Math.round(v)||0,0,N-1)], e2=v=>{ v=cl(Math.round(v)||0,0,N*N-1); return AB[v/N|0]+AB[v%N]; }, d1=(s,i)=>IX[s[i]]??0, d2=(s,i)=>d1(s,i)*N+d1(s,i+1);
function foto(J){ let s=''; for (const p of J.P) s+=e2((p.x+10)*56)+e2((p.y+10)*80)+AB[Math.floor(((Math.atan2(p.fy,p.fx)/TAU+1)%1)*N)%N]+e1(hyp(p.vx,p.vy)*7)+e1(Math.max(0,AN.indexOf(p.ani)))+e1(p.at*36)+e1((p.fora?1:0)+(p.st>0||p.car>0?2:0)+((p.lado||0)+1)*4); const B=J.B; return s+e2((B.x+10)*56)+e2((B.y+10)*80)+e2(B.z*100)+e1(B.own+1); }
function lerFoto(s,n){ if (typeof s!=='string'||s.length<n*9+7) return null; const P=[]; for (let i=0;i<n;i++){ const k=i*9, a=(d1(s,k+4)+.5)/N*TAU, m=d1(s,k+8); P.push({x:d2(s,k)/56-10,y:d2(s,k+2)/80-10,fx:Math.cos(a),fy:Math.sin(a),v:d1(s,k+5)/7,ani:AN[d1(s,k+6)]||'',at:d1(s,k+7)/36,fora:m&1,preso:m&2,lado:cl((m>>2)-1,-1,1)}); } const k=n*9; return {P,B:{x:d2(s,k)/56-10,y:d2(s,k+2)/80-10,z:d2(s,k+4)/100,own:cl(d1(s,k+6)-1,-1,n-1)}}; }

// ---------- o que muda pouco ----------
const r1=x=>Math.round(x*10)/10;
function estado(J,extra){ const M=J.M,q=J.par,h=J.h2,p=J.pen; return [Math.max(0,FASES.indexOf(J.fase)),M.min,M.pro?1:0,M.g[0],M.g[1],J.dir[0],J.dir[1],J.ctl,h.ctl,J.B.rec,q?[Math.max(0,TIPOS.indexOf(q.tipo)),q.s,r1(q.x),r1(q.y),q.ok?1:0,q.cob,r1(q.t),q.corre?1:0,q.bar?[q.bar.l,r1(q.bar.r),...q.bar.h]:0]:0,p?[p.g,p.n,p.vez,p.h.map(x=>x.join('')),p.acab?1:0,J.penC]:0,J.golP??-1,J.golS??-1,Math.round(M.pos),J.B.ultS,h.dica||0,...extra]; }
// a revisão do árbitro de vídeo: o que se revê, a etapa, o tempo dela, quem, onde e a decisão. No impedimento vai junto o lance congelado, no mesmo formato
// das posições, com a passada dos dois que as linhas medem. Fora da revisão, 1 avisa que o gol ainda vai ser checado
const KV=['imp','pen','nao','ver','am'], KMO=['','sim','bola','fora'], VL=['gol','pen','penv','ver','am'], r2=x=>Math.round(x*100)/100;
function revisao(J){ const v=J.var, l=v?.lc; if (J.fase==='gol') return J.golA?.lc?.m>=-.6?1:0; if (J.fase!=='var'||!v) return 0; return [KV.indexOf(v.k),v.et,r2(v.t),r2(v.t0),v.s,v.i,v.o??-1,r1(v.x||0),r1(v.y||0),v.m==null?null:Math.round(v.m*1000)/1000,v.ok?1:0,v.pe?1:0,Math.max(0,KMO.indexOf(v.mo||'')),v.mao?1:0,r1(v.ha||0),v.k==='imp'&&l?[foto({P:l.f.map(f=>({x:f[0],y:f[1],fx:f[2],fy:f[3],vx:f[8],vy:0,ani:f[5],at:f[6],lado:f[7],fora:f[9]})),B:{x:l.b[0],y:l.b[1],z:l.b[2],own:-1}}),l.s,l.i,l.d,l.k,r2(l.f[l.k][4]),l.d>=0?r2(l.f[l.d][4]):0]:0]; }
function lerRevisao(a,J){ const n=J.P.length, g=(x,b=-1)=>int(x,b,n-1,b), num=(x,b)=>Number.isFinite(+x)?cl(+x,-b,b):0; if (!Array.isArray(a)||!KV[a[0]]) return null; const i=g(a[5]), o=g(a[6]); if (i<0) return null; const v={k:KV[a[0]],et:int(a[1],0,2,0),t:cl(+a[2]||0,0,20),t0:+a[3]||0,s:a[4]?1:0,i,o,x:cl(+a[7]||0,0,L),y:cl(+a[8]||0,0,68),m:a[9]==null?null:num(a[9],9),ok:!!a[10],pe:a[11]?1:0,mo:KMO[int(a[12],0,3,0)]||undefined,mao:a[13]?1:0,ha:cl(+a[14]||0,0,30),ni:J.P[i].nome||'',no:o>=0?J.P[o].nome||'':'',lc:null}, l=a[15];
  if (v.k==='imp'&&Array.isArray(l)){ const f=lerFoto(l[0],n), s=l[1]?1:0, d=g(l[3]), k=g(l[4],0); if (f) v.lc={t:0,s,i:g(l[2]),d,k,m:v.m??0,b:[f.B.x,f.B.y,f.B.z],f:f.P.map((p,j)=>[p.x,p.y,p.fx,p.fy,j===k?num(l[5],1e5):j===d?num(l[6],1e5):J.P[j].run,p.ani,p.at,p.lado,p.v,p.fora,J.P[j].id])}; } return v; }
// de cada time: quem está em campo, trocas que restam, postura, amarelos, expulsos, chutes, chutes no gol, quem saiu e a energia de quem joga
const times=J=>J.M.t.map(t=>[t.xi,t.sb,t.men,Object.keys(t.am).map(Number),t.ex,t.ch,t.al,t.sai,t.xi.map(id=>id<0?AB[0]:e1((t.en[id]??100)*(N-1)/100)).join('')]);

// ---------- a sala comum e a sala do jogo ----------
// chave: como o outro lado me reconhece se a internet cair e eu voltar com outra ligação. idPar: a ligação de agora da outra pessoa
let lobby=null, soltaL=null, ap='', quem=null, rzN=0, rzV=0, sala=null, soltaS=null, nick='', papel='', cod='', ouve=()=>{}, envio=null, chega=null, par='', idPar='', nomeP='', ido=0, largou=false, jogo=0;
const LET='abcdefghjkmnpqrstuvwxyz23456789', novoCod=n=>Array.from({length:n},()=>LET[Math.random()*LET.length|0]).join(''), COD=/^[a-z0-9]{6}$/, CHAVE=/^[a-z0-9]{10}$/, chave=novoCod(10);
const tx=(s,n)=>String(s??'').replace(/"/g,"'").replace(/[<>"`\\\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').trim().slice(0,n).trim();
const pub=(r,o)=>{ try{ r?.presence(o)?.catch?.(e=>console.warn('sala',e?.code||e)); }catch(e){ console.warn('sala',e?.code||e); } };
const acha=(l,k)=>{ let b=null; for (const p of l) if (!p.sameTab&&p.presence?.k===k&&(!b||p.updatedAt>b.updatedAt)) b=p; return b; };
const outro=()=>sala&&par?acha(sala.peers(),par):null, nome=()=>nomeP||'a outra pessoa';
// abre a sala comum. Devolve false quando esta página não consegue falar com as outras
// q: um código sorteado que este aparelho guarda, para o placar geral reconhecer quem já jogou contra ele
async function conectar(n,cb,q){ nick=tx(n,18)||'Treinador'; ouve=cb; ap=CHAVE.test(q)?q:''; if (!lobby){ const r=await self.NUVEM?.sala?.(); if (!r) return false; if (ouve!==cb||lobby) return true; lobby=r; soltaL=r.onPeers(()=>ouve('gente'),e=>{ const f=ouve; sair(); lobby=null; f('caiu',e?.code); }); } pub(lobby,{n:nick,v:V,le:'livre',ls:null}); return true; }
const gente=()=>lobby?lobby.peers().filter(p=>!p.sameTab&&p.kind!=='agent'&&p.presence?.v===V&&p.presence.n).map(p=>({id:p.peer,n:tx(p.presence.n,18)||'Treinador',e:['sala','jogo'].includes(p.presence.le)?p.presence.le:'livre',s:COD.test(p.presence.ls)?p.presence.ls:'',eu:!!p.isMe})):[];
// uma frase pronta para a outra pessoa: vai só o número dela na lista de rede_telas.js
const reage=i=>{ if (sala&&par) pub(sala,{rz:[++rzN,i]}); };
function rebatiza(n){ nick=tx(n,18)||'Treinador'; pub(lobby,{n:nick}); }
// x: o código da sala de onde a pessoa saiu porque quis, para o outro lado não ficar esperando a internet dela voltar
const LIMPO={x:null,q:null,rz:null,com:null,f:null,r:null,ok:null,op:null,ini:null,nao:null,w:null,h:null,z:null,s:null,e:null,te:null,go:null,ev:null,i:null,a:null,pr:null};
const abre=c=>{ const r=lobby; return {presence:o=>r.presence(o),peers:()=>r.peers().filter(p=>p.presence?.sl===c),onPeers:f=>r.onPeers(f),connected:()=>r.connected?.()}; };
function entra(c,p){ sair(); if (!lobby) return false; const r=sala=abre(c); cod=c; papel=p; pub(r,{...LIMPO,sl:c,p,n:nick,k:chave,q:ap||null}); soltaS=r.onPeers(()=>olha(r)); return true; }
function criar(){ const c=novoCod(6), ok=entra(c,'a'); if (ok) pub(lobby,{le:'sala',ls:c}); return ok; }
function juntar(c){ const ok=COD.test(c)&&entra(c,'b'); if (ok) pub(lobby,{le:'jogo',ls:null}); return ok; }
function sair(){ const r=sala, c=cod; try{ soltaS?.(); }catch{} sala=soltaS=null; par=idPar=papel=cod=''; quem=null; envio=chega=null; ido=jogo=0; largou=false; if (r) pub(r,{...LIMPO,sl:null,p:null,k:null,x:c}); if (lobby) pub(lobby,{le:'livre',ls:null}); }
function desligar(){ sair(); if (lobby) pub(lobby,{n:null,v:null,le:null,ls:null}); try{ soltaL?.(); }catch{} lobby=soltaL=null; ouve=()=>{}; }

// ---------- a dupla e o time de cada um ----------
// quem criou a sala joga com o primeiro que chegou; os outros ficam sabendo que ela está cheia. Durante a partida ninguém é trocado:
// se a outra pessoa sumir, o lugar fica guardado até ela voltar ou até quem ficou desistir
const foiEmbora=()=>!!idPar&&lobby.peers().some(({peer,presence:q})=>peer===idPar&&(q?.x===cod||q?.sl&&q.sl!==cod));
function olha(r){ if (sala!==r) return; const l=r.peers().filter(p=>!p.sameTab&&p.kind!=='agent'&&CHAVE.test(p.presence?.k)&&p.presence.k!==chave), q=par?acha(l,par):null, antes=par;
  if (par){ if (q){ ido=0; largou=false; idPar=q.peer; nomeP=tx(q.presence.n,18)||nomeP; } else { if (foiEmbora()) largou=true; if (!ido){ ido=agora(); setTimeout(()=>olha(r),SOME+100); } if (!jogo&&(largou||agora()-ido>SOME)) par=''; } }
  if (!par&&!jogo){ const c=l.find(p=>p.presence.p===(papel==='a'?'b':'a')); if (c){ par=c.presence.k; idPar=c.peer; ido=0; largou=false; nomeP=tx(c.presence.n,18); } }
  const w=outro(), o=w?.presence; if (o){ quem={c:typeof w.by==='string'&&!w.isMe?tx(w.by,120):'',q:CHAVE.test(o.q)?o.q:''}; const z=Array.isArray(o.rz)?o.rz:[0]; if (par!==antes) rzV=z[0]; else if (z[0]&&z[0]!==rzV){ rzV=z[0]; ouve('reacao',int(z[1],0,99)); if (sala!==r) return; } } if (papel==='b'&&o?.com&&o.com!==chave){ sair(); return ouve('cheia'); }
  if (par!==antes){ chega=null; if (papel==='a'){ pub(r,{com:par||null}); pub(lobby,par?{le:'jogo',ls:null}:{le:'sala',ls:cod}); } if (envio){ envio.i=0; manda1(); } ouve(par?'chegou':'saiu'); if (sala!==r) return; }
  if (o){ recebeParte(o); if (envio&&o.r?.[0]===envio.v){ if (o.r[1]===-1&&envio.i){ envio.i=0; manda1(); } else if (o.r[1]===envio.i&&envio.i<envio.l.length-1){ envio.i++; manda1(); } } } ouve('sala'); }
const b64=u=>{ let s=''; for (const b of u) s+=String.fromCharCode(b); return btoa(s); }, unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const aperta=async o=>b64(new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()));
async function abreTx(s){ const rd=new Blob([unb64(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), l=[]; let n=0; for (;;){ const {done,value}=await rd.read(); if (done) break; if ((n+=value.length)>60000){ rd.cancel().catch(()=>{}); throw Error('grande demais'); } l.push(value); } return JSON.parse(await new Blob(l).text()); }
// o time vai apertado e em pedaços, porque cada recado é pequeno; o próximo pedaço sai quando o outro lado confirma o anterior
let nv=0, ped=0; async function enviarTime(o){ const k=++ped, s=await aperta(o); if (k!==ped||!sala) return; const l=[]; for (let i=0;i<s.length;i+=2000) l.push(s.slice(i,i+2000)); envio={v:++nv,l,i:0}; manda1(); }
const manda1=()=>pub(sala,{f:[envio.v,envio.i,envio.l.length,envio.l[envio.i]]});
function recebeParte(o){ const f=o.f; if (!Array.isArray(f)||typeof f[3]!=='string') return; const [v,i,n,t]=f; if (!chega||chega.v!==v){ if (i!==0) return pub(sala,{r:[v,-1]}); chega={v,n:int(n,1,20),l:[]}; } if (chega.pronto||i!==chega.l.length) return; chega.l.push(t); pub(sala,{r:[v,i]}); if (chega.l.length<chega.n) return; chega.pronto=true; const c=chega; abreTx(c.l.join('')).then(limpa).then(d=>{ if (chega===c) ouve('time',d); }).catch(e=>{ console.warn('time do outro lado',e); if (chega===c) ouve('ruim'); }); }

// ---------- conferir o que veio ----------
// o que chega foi escrito na página de outra pessoa: só passam textos sem marcação, números normais e listas curtas
function puro(x,n=0){ if (typeof x==='string') return tx(x,60); if (typeof x==='number') return Number.isFinite(x)?x:0; if (typeof x==='boolean'||x==null) return x??null; if (n>7) return null; if (Array.isArray(x)) return x.slice(0,40).map(y=>puro(y,n+1)); const o={}; for (const k of Object.keys(x).slice(0,40)) if (/^[a-z0-9]{1,8}$/i.test(k)) o[k]=puro(x[k],n+1); return o; }
// uniformes: cores de seis letras, o número do desenho (des) e a figura da camisa numa folha (cel)
const hex=x=>typeof x==='string'&&/^[0-9a-f]{6}$/i.test(x)?x:'8a968f', camisa=u=>Object.fromEntries(Object.entries(u&&typeof u==='object'?{a:0,b:0,m:0,cal:0,mei:0,des:0,...u}:{a:0,b:0,m:0,cal:0,mei:0,des:0}).map(([k,v])=>[k,k==='des'?int(v,0,40,0):k==='cel'?/^[a-z]?\d{1,5}$/.test(v)?v:null:hex(v)]));
const NUM={i:[0,99999],cp:[-1,25],a:[0,2100],b:[-1,99999],era:[0,2100],ka:[0,2100],ks:[0,2100],by:[0,2100],bo:[1800,2100],fc:[0,99999],fj:[0,99999],pi:[-1,99999],ft:[0,2],nu:[1,99],pe:[0,7],tn:[0,41],y:[0,1],ui:[0,9999],nr:[1800,2100],ca:[0,2300],rl:[0,1]}, PAIS=/^[A-Za-z][A-Za-z-]{1,5}$/;
const inteiros=(o,...ks)=>{ for (const k of ks) if (o[k]!=null) o[k]=int(o[k],...NUM[k]); return o; }, existe=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
// o time de alguém: a ficha feita em amistoso.js, o uniforme, o esquema e quem começa jogando. Passar duas vezes dá o mesmo resultado
function limpa(d){ const esq=x=>MC.TT.vale(x)?x:null, fa=esq(d?.fm), fb=esq(d?.f?.c?.fm); d=puro(d); const f=d?.f, c=f?.c; if (!f||!c?.n||!Array.isArray(c.k)||!Array.isArray(f.js)||f.js.length<11) throw Error('time incompleto');
  f.js=f.js.slice(0,26).map(p=>inteiros({...p,n:String(p?.n||'Jogador'),na:PAIS.test(p?.na)?p.na:'BR',p:(Array.isArray(p?.p)&&p.p.length?p.p:[8]).slice(0,4).map(q=>int(q,0,11)),o:cl(+p?.o||50,20,99),pt:cl(+p?.pt||50,20,99),id:int(p?.id,14,60,25)},'bo','fc','fj','pi','ft','nu','pe','tn','y','ui','nr'));
  f.f=['h','u','c'].includes(f.f)?f.f:'h'; f.rep=cl(+f.rep||50,20,99); f.pais=PAIS.test(f.pais)?f.pais:'BR'; f.xt=[String(f.xt?.[0]||'Estádio'),int(f.xt?.[1],100,200000,30000)]; inteiros(f,'i','a','ca','cp'); inteiros(c,'b','era','ka','ks','ca'); if (f.tec){ inteiros(f.tec,'by','fc','tn','rl'); if (f.tec.vis) f.tec.vis=typeof TECNICO==='undefined'?null:TECNICO.confere(f.tec.vis); }
  c.k=[hex(c.k[0]),hex(c.k[1])]; if (c.uk!=null) c.uk=Array.isArray(c.uk)?c.uk.slice(0,3).map(camisa):null; if (c.ku!=null) c.ku=Array.isArray(c.ku)?c.ku.slice(0,3).map(u=>Array.from({length:7},(_,i)=>i===5?int(u?.[5],0,40,0):hex(u?.[i]))):null; for (const k of ['n','nb','sg','sgl','nac']) if (c[k]!=null) c[k]=String(c[k]); if (c.es!=null) c.es=MC.FU.escudoOk(c.es); if (!c.es) delete c.es; if (c.ge!=null) c.ge=c.ge==='a'?'a':'o'; if (c.kz!=null) c.kz=MC.FU.kitsOk(c.kz); if (!c.kz) delete c.kz; c.fm=fb||'4-4-2';
  const xi=d.xi; return {f,kt:int(d.kt,0,2),fm:fa||c.fm,jt:int(d.jt,0,6,0),xi:Array.isArray(xi)&&xi.length===11&&xi.every(i=>Number.isInteger(i)&&i>=0&&i<f.js.length)&&new Set(xi).size===11?xi:null}; }
// um código curto do conteúdo: se os dois lados têm o mesmo, estão vendo os mesmos times e as mesmas regras
const marca=o=>{ const s=JSON.stringify(o); let h=2166136261, g=5381; for (let i=0;i<s.length;i++){ const c=s.charCodeAt(i); h=Math.imul(h^c,16777619); g=Math.imul(g,33)^c; } return (h>>>0).toString(36)+(g>>>0).toString(36); };

// ---------- as regras e a partida ----------
// quem criou a sala escolhe as regras. n é o número do jogo na sala; so: 1 para jogar só a disputa de pênaltis
const DUR=[240,360,600,900], CLI=['sorte','sol','tarde','noite','chuva','temporal','neve'], regras=o=>({n:int(o?.n,1,9999),so:int(o?.so,0,1,0),emp:int(o?.emp,0,2),neu:int(o?.neu,0,1),ig:int(o?.ig,0,1),dur:DUR.includes(o?.dur)?o.dur:360,cl:CLI.includes(o?.cl)?o.cl:'sorte',vr:int(o?.vr,0,2,0)});
// o mundo com os dois times e a partida pronta. Os dois aparelhos chegam ao mesmo jogo porque partem das mesmas fichas; o clima sorteado e o clássico vêm de quem criou a sala
function partida(pac,eu,op,ini){ const fs=pac.map(p=>p.f), AM=MC.AM; AM.montar(op.ig?AM.igualar(fs):fs,{eu,kt:pac.map(p=>p.kt),fm:pac[eu].fm}); const jg=AM.jogo({emp:op.so?2:op.emp,neutro:op.neu,cl:op.cl,cla:ini?.cla?tx(ini.cla,160):null,...(op.so?{so:'pen'}:{})}), c=ini?.cl; jg.comp='Partida pela internet'; jg.vr=op.vr===1||!op.vr&&MC.realVar(jg)?1:0; if (c) jg.cl={t:Object.hasOwn(MC.CLIMAS,c.t)?c.t:'sol',temp:int(c.temp,-30,50,20),noite:c.noite?1:0,tarde:c.tarde?1:0,v:[0,1].map(i=>cl(+c.v?.[i]||0,-6,6))};
  const M=MC.criarPartida(jg); M.t.forEach((t,l)=>{ const e=MC.G.C[t.c].e, p=pac[l]; t.fm=p.fm; t.xi=p.xi?p.xi.map(i=>e[i]):MC.escalar(e,p.fm); t.bc=MC.reservas(MC.G.C[t.c],t.xi); for (const i of e) t.en[i]=100; Object.assign(t,{men:2,est:0,press:0,bat:{},ct:MC.capReal(MC.G.C[t.c]),cap:null}); MC.TT.deJeito(t,MC.G.C[t.c],p.jt); }); return M; }

// ---------- os recados na tela enquanto falta o outro lado ----------
const minha=()=>{ try{ return sala?.connected?.()===false; }catch{ return false; } }, fora=()=>!!outro()?.presence?.h;
const semRede=()=>minha()?'Sua internet caiu. Tentando voltar':fora()?`${nome()} saiu da tela do jogo. Esperando voltar`:`A internet de ${nome()} caiu. Esperando voltar`;
const longe=(rx,lim)=>largou||ido>0&&agora()-ido>DESISTE||agora()-rx>lim;

// ---------- a partida, do lado de quem criou a sala ----------
// jogar.js chama antes() no começo do quadro, depois() quando a simulação andou e pronto() quando a pessoa fecha o intervalo
function anfitriao(n){ jogo=n; const t0=agora(), H2={ctl:-1,ent:{x:0,y:0,cor:0},dica:0}, enc=new TextEncoder(); let visto=null,rx=t0,nA=0,nE=0,fila=[],novos=[],ultimo=-1e9,eco=[0,t0],meio=0,esp=0,meuP=0,parP=0,montou=false,rtt=0,z=null,minhas=[],ent0=null;
  function executa(J,a){ const [,c,v,x,y]=a, M=J.M; if (CMD.has(c)){ H2.ent.x=int(x,-100,100,0)/100; H2.ent.y=int(y,-100,100,0)/100; return CAMPO.comando(J,c,Array.isArray(v)?v.slice(0,4).map(x=>+x||0):cl(+v||0,0,1),1); }
    if (c==='men') M.t[1].men=int(v,0,4,2); else if (c==='sub'&&Array.isArray(v)){ const [k,id]=v; if (Number.isInteger(k)&&k>=0&&k<11&&M.t[1].bc.includes(id)&&!J.pen&&J.fase!=='fim'&&MC.trocar(M,1,k,id,(x,k2,l,i)=>CAMPO.fala(J,x,k2,l,i))) JOGAR.sincronizar(); } }
  // quem roda a partida não sofre a demora da internet. Para ficar justo, os comandos dele também esperam: o tempo que os do outro levam para chegar, até 0,11 s
  const demora=()=>cl(rtt/2-15,0,110);
  function meus(J,vivo){ const e=J.ent, t=agora(); minhas.push([t,0,0,e.x,e.y,e.cor,e.chute]); const ate=t-demora(); while (minhas.length&&minhas[0][0]<=ate) ent0=minhas.shift(),ent0[1]&&vivo&&(e.x=ent0[3],e.y=ent0[4],CAMPO.comando(J,ent0[1],ent0[2],0)); if (ent0){ e.x=ent0[3]; e.y=ent0[4]; if (!ent0[1]) J.chuta=ent0[6],J.corre=ent0[5]; e.cor=J.corre; e.chute=J.chuta; } }
  const eu={visita:false,n,rtt:()=>rtt,nome,demora, manda(c,v,J){ minhas.push([agora(),c,v||0,J.ent.x,J.ent.y]); }, sumiu:()=>montou&&(agora()-rx>CAIU||fora()), sozinho:()=>longe(rx,montou?DESISTE:CARREGA),
    liga(J){ J.h2=H2; J.M.dois=1; J.prazo=10; pub(sala,{z:null,s:null,e:null,te:null,go:null,ev:null}); },
    // devolve false enquanto a partida deve esperar o outro lado
    antes(J){ const p=outro()?.presence; if (p&&p!==visto){ visto=p; const i=p.i; if (Array.isArray(i)&&i[0]===n){ if (i[1]!==eco[0]){ rx=agora(); eco=[+i[1]||0,rx]; } montou=true; H2.ent.x=int(i[2],-100,100,0)/100; H2.ent.y=int(i[3],-100,100,0)/100; H2.ent.cor=i[4]?1:0; H2.ent.chute=!!i[5]; rtt=int(i[6],0,5000,0); H2.ent.cam=i[7]?1:0; parP=p.pr|0;
          if (Array.isArray(p.a)) for (const a of p.a) if (Array.isArray(a)&&a[0]>nA){ nA=a[0]; executa(J,a); } } }
      if (J.fase==='meio'){ if (!esp){ esp=agora(); meio++; } if (meuP===meio&&parP===meio||agora()-esp>PAUSA&&!eu.sumiu()){ esp=0; CAMPO.segundoTempo(J); } } else esp=0; const vivo=montou&&!largou&&!eu.sumiu(); meus(J,vivo); return vivo; },
    pronto(){ meuP=meio; },
    esperando:J=>J.fase==='fim'?'':largou?`${nome()} saiu da partida`:!montou?`Esperando ${nome()} chegar ao campo`:eu.sumiu()?semRede():esp&&meuP===meio?`Esperando ${nome()} voltar do intervalo`:'',
    depois(J){ for (const [k,s,f] of J.som) novos.push(['S',k,s,Math.round(f*100)]); for (const f of J.falas) novos.push(['F',f.k,f.l??-1,f.id??-1,f.id!=null&&'gavls'.includes(f.k)?'':tx(f.x,110)]);
      const t=Math.round(agora()-t0), acabou=J.fase==='fim'; if (t-ultimo<PASSO&&!(acabou&&!z)) return; ultimo=t; for (const e of novos) fila.push([++nE,t,...e]); novos=[]; fila=fila.filter(e=>e[1]>t-2600);
      if (acabou&&!z){ const M=J.M, nt=MC.VD.notas(M); M.ntOk=1; z={n,g:M.g,pen:M.pen||0,pq:M.pq||[],nt:Object.entries(nt).map(([i,v])=>[+i,Math.round(v*10)]),cr:M.craque??-1,go:M.gols||[],te:times(J),pos:Math.round(M.pos),vl:(M.vl||[]).map(([q,...r])=>[VL.indexOf(q),...r])}; }
      const o={s:[n,t,foto(J)],e:estado(J,[meio,eco[0],Math.round(agora()-eco[1]),revisao(J)]),te:z?null:times(J),go:z?null:J.M.gols||[],ev:fila,z}; while (fila.length>1&&enc.encode(JSON.stringify(o)).length>MAX) fila.splice(Math.max(0,fila.findIndex(e=>e[2]==='S'&&(e[3]==='quique'||e[3]==='passe'))),1); pub(sala,o); } };
  return eu; }

// ---------- a partida, do lado de quem entrou ----------
function visitante(n){ jogo=n; const t0=agora(), J2={ctl:-1,ent:{x:0,y:0,cor:0},dica:0}; let J=null,visto=null,rx=t0,buf=[],ap=null,pt=0,off=null,osc=8,nE=0,fE=[],nA=0,ac=[],ult='',ultE=-1e9,meio=0,meuP=0,rtt=120,teAnt='',zf=null,campo=false,bc0=null,usou=new Set(); const pr={i:-1,vx:0,vy:0,bx:0,by:0,fx:0,fy:0}, des=Array.from({length:22},()=>({x:0,y:0,u:0,w:0})), FRENTE=.13;
  const id=i=>Number.isInteger(i)&&!!MC.G.P[i], dupla=l=>[int(l?.[0],0,99),int(l?.[1],0,99)];
  function recebe(p){ if (p.z?.n===n) zf=p.z; const s=p.s; if (!Array.isArray(s)||s[0]!==n||!Array.isArray(p.e)||!(s[1]>(buf.at(-1)?.t??-1))) return; const f=lerFoto(s[2],J.P.length); if (!f) return; const t=agora(), d=t-s[1]; rx=t; if (off==null){ off=d; pt=s[1]-90; } off=Math.min(off+.06,d); osc+=(Math.min(d-off,600)-osc)*.08; buf.push({t:s[1],f,e:p.e,te:p.te,go:p.go}); if (buf.length>40) buf.shift();
    if (Array.isArray(p.ev)) for (const e of p.ev) if (Array.isArray(e)&&e[0]>nE){ nE=e[0]; fE.push(e); } if (fE.length>80) fE.splice(0,fE.length-80); const eco=p.e[18], dem=p.e[19]; if (eco>0) rtt+=(cl(t-t0-eco-dem,5,3000)-rtt)*.1; }
  const golsDe=l=>l.slice(0,60).filter(g=>Array.isArray(g)&&id(g[2])).map(g=>[g[0]?1:0,int(g[1],0,130),g[2],id(g[3])?g[3]:-1,...(g[4]?[int(g[4],1,CAMPO.COMO.length-1)]:[])]);
  function aplicaT(l){ const M=J.M, k=JSON.stringify(l); if (k===teAnt||!Array.isArray(l)) return; teAnt=k; let mudou=false; l.slice(0,2).forEach((x,s)=>{ const t=M.t[s]; if (!Array.isArray(x)||!Array.isArray(x[0])||x[0].length!==11||!x[0].every(i=>i===-1||id(i))) return; if (x[0].join()!==t.xi.join()){ t.xi=x[0].slice(); mudou=true; } for (const i of t.xi) usou.add(i); t.bc=bc0[s].filter(i=>!usou.has(i)); t.sb=int(x[1],0,9); t.men=int(x[2],0,4,2); t.am=Object.fromEntries((x[3]||[]).filter(id).map(i=>[i,1])); t.ex=(x[4]||[]).filter(id); t.ch=int(x[5],0,99); t.al=int(x[6],0,99); t.sai=(x[7]||[]).filter(id); t.xi.forEach((i,k)=>{ if (i>=0&&typeof x[8]==='string') t.en[i]=d1(x[8],k)/(N-1)*100; }); }); if (mudou) JOGAR.sincronizar(); }
  function final(){ const M=J.M, z=zf; M.g=dupla(z.g); aplicaT(z.te); M.gols=golsDe(z.go||[]); M.pos=int(z.pos,0,100,50); if (Array.isArray(z.pen)) M.pen=dupla(z.pen); M.pq=(z.pq||[]).filter(q=>Array.isArray(q)&&id(q[1])).map(q=>[q[0]?1:0,q[1],q[2]?1:0]); M.nt=Object.fromEntries((z.nt||[]).filter(x=>id(x?.[0])).map(([i,v])=>[i,cl(+v||60,10,100)/10])); M.craque=id(z.cr)?z.cr:-1; M.vl=(Array.isArray(z.vl)?z.vl:[]).slice(0,30).filter(q=>Array.isArray(q)&&VL[q[0]]&&id(q[3])).map(q=>[VL[q[0]],q[1]?1:0,int(q[2],0,130),q[3]]); M.ntOk=1; M.fim=true; J.fase='fim'; }
  function aplica(a){ const e=a.e, M=J.M, B=J.B, f0=J.fase, f=FASES[e[0]]||'jogo', nP=J.P.length, ctl=i=>int(i,-1,nP-1,-1); if (f==='fim'){ if (zf&&f0!=='fim') final(); return; } M.min=int(e[1],0,130); if (e[2]&&!M.pro) M.pro=true; M.g[0]=int(e[3],0,99); M.g[1]=int(e[4],0,99); J.dir=[e[5]<0?-1:1,e[6]<0?-1:1]; J.h2.ctl=ctl(e[7]); J.ctl=ctl(e[8]); B.rec=ctl(e[9]);
    const q=e[10]; J.par=Array.isArray(q)?{tipo:TIPOS[q[0]]||'saida',s:q[1]?1:0,x:cl(+q[2]||0,0,L),y:cl(+q[3]||0,0,68),ok:q[4]?1:0,cob:int(q[5],0,nP-1),t:+q[6]||0,corre:q[7]?{t:0,T:1}:null,bar:Array.isArray(q[8])?{l:q[8][0]<0?-1:1,r:cl(+q[8][1]||9,2,12),h:q[8].slice(2,8).map(x=>int(x,0,nP-1))}:null}:null; const w=e[11]; if (Array.isArray(w)){ J.pen={g:dupla(w[0]),n:dupla(w[1]),vez:w[2]?1:0,h:[0,1].map(i=>[...String(w[3]?.[i]||'')].slice(0,40).map(x=>x==='1'?1:0)),acab:!!w[4]}; J.penC=int(w[5],0,nP-1); } J.golP=ctl(e[12]); J.golS=e[13]===1?1:0; M.pos=int(e[14],0,100,50); B.ultS=int(e[15],-1,1,-1); J.dica=int(e[16],-1,2,0); meio=e[17]|0;
    if (Array.isArray(a.go)) M.gols=golsDe(a.go); aplicaT(a.te); const rv=e[20]; if (f==='var'){ const q=lerRevisao(rv,J), u=q&&J.var?.t0===q.t0?J.var:null; if (!q) return; if (u) Object.assign(u,q,{t:u.et===q.et&&Math.abs(u.t-q.t)<.35?u.t:q.t}); else J.var=q; } else { J.var=null; J.golA=f==='gol'&&rv===1?{lc:{m:0}}:null; }
    if (f==='parada'&&!J.par||f==='penfim'&&!J.pen||f===f0) return; J.fase=f; if (f==='gol'||f==='penfim') J.golT=0; if (f==='gol'||f==='penfim'&&a.f.B.x>L) J.rede={l:a.f.B.x>L/2?1:0,y:a.f.B.y,f:.8}; }
  const mira=()=>J.fase==='parada'?!!J.par?.ok&&J.par.cob===J.ctl&&J.par.s===J.hum:J.fase==='jogo'&&J.B.own===J.ctl&&J.ctl>=0&&J.P[J.ctl].gk;
  // des: o quanto cada um aparece adiante do que os dados dizem. Quem corre leva uns 0,13 s para mudar de velocidade, então mostrar todos
  // 0,13 s à frente não erra o lado para onde vão e encurta a demora da internet. O jogador da pessoa vai além e já anda com o comando que
  // ela acabou de dar, sem esperar o outro aparelho confirmar. Na bola parada quem responde na hora é a mira
  function preve(dt,sB){ const i=J.ctl,p=J.P[i],e=J.ent,B=J.B, m=hyp(e.x,e.y), tem=i>=0&&B.own===i, livre=J.fase==='jogo'&&p&&!p.fora&&!p.preso&&!p.gk&&p.ani!=='cai'&&p.ani!=='carrinho'&&(B.own>=0||B.rec!==i)&&m>0;
    if (pr.i!==i){ pr.i=i; pr.vx=p?.vx||0; pr.vy=p?.vy||0; } let vx=0,vy=0; if (livre){ const v=CAMPO.vmax(J,p,e.cor)*(e.cor?1:1.12)*(tem?e.cor?.87+p.dri*.0006:.95:1); vx=e.x/m*v; vy=e.y/m*v; } const k=Math.min(1,dt*7.5), at=livre?cl((rtt+atraso())/1000,.05,.34):0; pr.vx+=(vx-pr.vx)*k; pr.vy+=(vy-pr.vy)*k;
    des.forEach((d,j)=>{ const q=J.P[j]; if (!q) return; const eu=j===i&&livre, z=Math.min(1,dt*(eu?9:j===i||d.meu>0?6:18)); d.meu=eu?.4:Math.max(0,(d.meu||0)-dt); if (d.pulo||q.fora) d.x=d.y=0; else { const f=q.ani==='salto'?0:FRENTE; d.x+=((eu?pr.vx*at:d.u*f)-d.x)*z; d.y+=((eu?pr.vy*at:d.w*f)-d.y)*z; } if (hyp(d.x,d.y)<.01) return; q.x=cl(q.x+d.x,-2,L+2); q.y=cl(q.y+d.y,-2,70); });
    const o=B.own>=0?des[B.own]:null, z=Math.min(1,dt*(o?30:12)); if (sB) pr.bx=pr.by=0; else { pr.bx+=((o?o.x:cl(B.vx*.07,-1.4,1.4))-pr.bx)*z; pr.by+=((o?o.y:cl(B.vy*.07,-1.4,1.4))-pr.by)*z; } B.x+=pr.bx; B.y+=pr.by; if (!p) return;
    if (mira()){ if (m){ const g=J.fase==='parada'?1:Math.min(1,dt*10); if (!pr.fx&&!pr.fy){ pr.fx=p.fx; pr.fy=p.fy; } pr.fx+=(e.x/m-pr.fx)*g; pr.fy+=(e.y/m-pr.fy)*g; } if (pr.fx||pr.fy){ const h=hyp(pr.fx,pr.fy)||1; p.fx=pr.fx/h; p.fy=pr.fy/h; } } else pr.fx=pr.fy=0;
    const h=hyp(pr.vx,pr.vy); if (livre&&h>1){ p.fx=pr.vx/h; p.fy=pr.vy/h; p.vx=pr.vx; p.vy=pr.vy; } }
  const atraso=()=>cl(24+osc*1.6,30,260);
  const envia=ja=>{ const e=J.ent, c=[Math.round(e.x*100),Math.round(e.y*100),e.cor?1:0,e.chute?1:0].join(), t=agora(); if (!ja&&t-ultE<(c===ult?170:36)) return; ult=c; ultE=t; pub(sala,{i:[n,Math.round(t-t0)+1,...c.split(',').map(Number),Math.round(rtt),e.cam?1:0],a:ac,pr:meuP}); };
  const eu={visita:true,n,rtt:()=>rtt,nome, sumiu:()=>buf.length>0&&(agora()-rx>CAIU||fora()), sozinho:()=>longe(rx,buf.length?DESISTE:CARREGA),
    liga(j){ J=j; J.h2=J2; J.M.dois=1; bc0=J.M.t.map(t=>t.bc.slice()); for (const t of J.M.t) for (const i of t.xi) usou.add(i); },
    manda(c,v){ const e=J.ent; ac=ac.concat([[++nA,c,Array.isArray(v)?v:Math.round((+v||0)*1000)/1000,Math.round(e.x*100),Math.round(e.y*100)]]).slice(-8); if (campo) envia(true); },
    pronto(){ meuP=meio; envia(true); },
    esperando:()=>J.fase==='fim'?'':largou&&!zf?`${nome()} saiu da partida`:!buf.length?`Esperando ${nome()} chegar ao campo`:eu.sumiu()?semRede():J.fase==='meio'&&meuP===meio?`Esperando ${nome()} voltar do intervalo`:'',
    quadro(j,dt){ campo=true; const p=outro()?.presence; if (p&&p!==visto){ visto=p; try{ recebe(p); }catch(e){ console.warn('dados da partida',e); } } if (J.fase!=='fim') envia(); J.t+=dt; if (J.fase==='gol'||J.fase==='penfim') J.golT=(J.golT||0)+dt; if (J.fase==='var'&&J.var) J.var.t=Math.min(J.var.t+dt,CAMPO.duraVar(J.var)[J.var.et]); if (zf&&J.fase!=='fim'&&(!buf.length||agora()-rx>1500)) final(); if (!buf.length) return;
      const alvo=agora()-off-atraso(), er=alvo-pt; if (Math.abs(er)>450) pt=alvo; else pt+=dt*1000*(1+cl(er/350,-.2,.25)); pt=Math.min(pt,buf.at(-1).t+130); while (buf.length>2&&buf[1].t<=pt) buf.shift(); const a=buf[0], b=buf[1]&&buf[1].t>a.t?buf[1]:null, A=b&&b.t<=pt?b:a; if (A!==ap){ ap=A; try{ aplica(A); }catch(e){ console.warn('estado da partida',e); } }
      const k=b?cl((pt-a.t)/(b.t-a.t),0,1):0, ex=cl((pt-(b||a).t)/1000,0,.13), q=b||a, vao=b?(b.t-a.t)/1000:0;
      J.P.forEach((p,i)=>{ if (p.fora) return; const x=a.f.P[i], y=q.f.P[i]; if (y.fora) return; const pulo=Math.abs(x.x-y.x)+Math.abs(x.y-y.y)>4.4+vao*12||x.fora, g=pulo?1:k; let fx=x.fx+(y.fx-x.fx)*g, fy=x.fy+(y.fy-x.fy)*g; const h=hyp(fx,fy)||1; const D=des[i]; D.pulo=pulo; D.u=b&&!pulo?(y.x-x.x)/vao:0; D.w=b&&!pulo?(y.y-x.y)/vao:0; p.fx=fx/h; p.fy=fy/h; const v=x.v+(y.v-x.v)*g; p.vx=p.fx*v; p.vy=p.fy*v; p.x=x.x+(y.x-x.x)*g+D.u*ex; p.y=x.y+(y.y-x.y)*g+D.w*ex; p.run+=v*dt; const s=k<.5&&!pulo?x:y; p.ani=s.ani; p.at=s.ani?Math.max(.02,s.at-(s===x&&b?(pt-a.t)/1000:0)):0; p.lado=s.lado; p.preso=y.preso; p.st=y.preso&&y.ani!=='carrinho'?.1:0; });
      const x=a.f.B, y=q.f.B, sB=Math.abs(x.x-y.x)+Math.abs(x.y-y.y)>5+vao*40, g=sB?1:k, B=J.B, dtB=vao||1; B.vx=b&&!sB?(y.x-x.x)/dtB:0; B.vy=b&&!sB?(y.y-x.y)/dtB:0; B.x=x.x+(y.x-x.x)*g+B.vx*ex; B.y=x.y+(y.y-x.y)*g+B.vy*ex; B.z=x.z+(y.z-x.z)*g; B.own=(k<.5?x:y).own; if (J.P[B.own]?.fora) B.own=-1; if (B.own>=0) J.ultCh=B.ult=B.own; preve(dt,sB);
      // lances e sons entram junto com o estado que os trouxe, para o quadro do gol achar o gol
      while (fE.length&&fE[0][1]<=ap.t){ const [,,tp,...r]=fE.shift(); if (tp==='S') J.som.push([tx(r[0],12),int(r[1],-1,1,-1),int(r[2],0,100)/100]); else if (tp==='F'){ const i=Array.isArray(r[2])?r[2].slice(0,2).map(i=>int(i,-1,9999,-1)):r[2]>=0?r[2]|0:undefined, k=tx(r[0],1), z=Array.isArray(i)?i[0]:i; if (z!=null&&!id(z)) continue; const e={m:J.M.min,x:tx(r[3],110),k,l:r[1]===1?1:r[1]===0?0:-1,id:i}; if (k!=='d') J.M.ev.push(e); J.falas.push(e); } } } };
  return eu; }
// a partida acabou deste lado: a sala volta a aceitar mudança e, se a outra pessoa já tinha ido, fica sabendo agora
function acabou(){ if (!jogo) return; jogo=0; pub(sala,papel==='a'?{s:null,e:null,te:null,go:null,ev:null}:{i:null,a:null,pr:null}); if (sala) olha(sala); }

return {conectar,gente,reage,novoCod,rebatiza,criar,juntar,sair,desligar,enviarTime,publica:o=>pub(sala,o),anfitriao,visitante,acabou,limpa,marca,regras,partida,DUR,CLI,tx,int,foto,lerFoto,get dele(){return outro()?.presence||null},get nome(){return nome()},get quem(){return quem},get nick(){return nick},get papel(){return papel},get par(){return par},get on(){return !!lobby},get sala(){return !!sala},get cod(){return cod}};
})();
if (typeof module!=='undefined') module.exports=REDE;
