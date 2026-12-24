// Narração: um narrador conta a partida em português por cima da torcida. Vem desligada, a pessoa liga nas opções.
// Tudo é gravado: voz.json diz em que pacote (frases em som/voz/b*.mp3, nomes em som/voz/o*.opus) e em que ponto dele está cada frase, clube e nome de jogador.
// Cada liga e cada Copa tem os seus pacotes, e um nome comum aparece em vários: antes do jogo baixam só os que cobrem os dois times.
'use strict';
const VOZ=(()=>{
// modo: 0 desligada, 1 só os lances principais, 2 completa (também quem está com a bola, passes, dribles e comentários)
let D=null, pede=null, modo=0, E=null, agora=null, fila=[], relo=0, fimFala=0;
const buf=new Map(), ult={}, cl=(v,a,b)=>v<a?a:v>b?b:v, S=()=>performance.now()/1000, sorte=l=>l[Math.random()*l.length|0], sai=p=>Math.random()<p;

// ---------- gravações ----------
// c e n: "nome;outro jeito de escrever*tamanho", uma gravação atrás da outra, numeradas a partir de 1. p: as gravações de cada pacote, na ordem do arquivo, cada número contado a partir do anterior
function indice(d){ const T=[0], g={}, pt={}, le=s=>{ const m=new Map(); for (const x of s.split('|')){ const j=x.lastIndexOf('*'); if (j<0) continue; for (const a of x.slice(0,j).split(';')) m.set(a,T.length); T.push(parseInt(x.slice(j+1),36)); } return m; }, c=le(d.c), n=le(d.n), on=T.map(()=>[]);
  for (const k in d.p){ let i=0, ini=0; for (const x of d.p[k].split(' ')){ i+=parseInt(x,36); on[i].push([k,ini]); ini+=T[i]; } pt[k]=ini; } for (const k in d.g) for (const p of d.g[k].split(' ')) g[p]=k; return {b:d.b,c,n,g,T,on,pt}; }
const dados=()=>pede||(pede=fetch('voz.json').then(r=>{ if (!r.ok) throw new Error('voz.json '+r.status); return r.json(); }).then(d=>D=indice(d)).catch(e=>{ pede=null; throw e; }));
// pacotes de nomes já baixados, do usado há mais tempo ao mais novo; acima de TETO os antigos saem da memória
const tem=new Map(), vem=new Map(), TETO=28e6, ha=k=>tem.has(k)||vem.has(k);
function busca(k){ if (tem.delete(k)) return void tem.set(k,D.pt[k]); if (!vem.has(k)) vem.set(k,SOM.pacote('voz/'+k).then(()=>{ if (D.pt[k]) tem.set(k,D.pt[k]); },e=>console.warn('voz',e)).finally(()=>vem.delete(k))); return vem.get(k); }
const lugar=i=>{ for (const [k,ini] of D.on[i]) if (tem.has(k)) return ['voz/'+k,ini,D.T[i]]; return null; };
// quais pacotes baixar: os que trazem mais nomes por byte, até lim bytes novos. need: gravação e quanto ela importa
function escolhe(need,lim){ const q=[]; let falta=[...need].filter(([i])=>!D.on[i].some(o=>ha(o[0]))), g=0; while (falta.length){ const c=new Map(); for (const [i,v] of falta) for (const [k] of D.on[i]) c.set(k,(c.get(k)||0)+v); let m=null, mv=0; for (const [k,v] of c){ const x=v/D.pt[k]**.7; if (x>mv&&g+D.pt[k]<=lim){ mv=x; m=k; } } if (!m) break; q.push(m); g+=D.pt[m]; falta=falta.filter(([i])=>!D.on[i].some(o=>o[0]===m)); } return q; }
async function baixa(need,lim){ const usa=new Set(escolhe(need,lim)); for (const [i] of need){ const o=D.on[i].find(o=>ha(o[0])); if (o) usa.add(o[0]); }
  await Promise.all([...usa].map(busca)); let s=0; for (const t of tem.values()) s+=t; for (const [k,t] of tem){ if (s<=TETO) break; if (!usa.has(k)){ tem.delete(k); SOM.larga('voz/'+k); s-=t; } } }
function pega(r){ const k=r[0]+':'+r[1]; let b=buf.get(k); if (b) buf.delete(k); else b=SOM.pedaco(r).catch(e=>{ buf.delete(k); throw e; }); buf.set(k,b); if (buf.size>120) buf.delete(buf.keys().next().value); return b; }
// os nomes estão em Opus. Se não chegam (quem abre o link como visitante só recebe mp3) ou o aparelho não abre (Safari antigo), entra a reserva em mp3 de voz2.json: menos nomes, os das ligas mais famosas
let res=null;
const reserva=()=>res||(res=fetch('voz2.json').then(r=>{ if (!r.ok) throw new Error('voz2.json '+r.status); return r.json(); }).then(d=>{ const {b,g}=D; D=Object.assign(indice(d),{b,g,res:1}); for (const m of [tem,vem,buf]) m.clear(); E?.nm.clear(); return true; }).catch(e=>{ res=null; console.warn('voz',e); return false; }));
// abre um dos nomes pedidos para saber se os pacotes chegaram e se o aparelho toca
const abre=async need=>{ const i=[...need.keys()].find(lugar); if (!i) return ![...need.keys()].some(i=>D.on[i].length); try{ await pega(lugar(i)); return true; }catch{ return false; } };
async function traz(nomes,lim){ for (let k=0;k<4;k++){ const d=D, need=nomes(); try{ await baixa(need,lim); if (d===D&&(D.res||await abre(need)||k&&!await reserva())) return; }catch(e){ if (d===D) throw e; } } }
// uma frase do assunto k, sem repetir as duas últimas
function F(k,d=0){ const l=D.b[k]; if (!l) return null; const u=ult[k]=ult[k]||[], q=l.map((_,i)=>i).filter(i=>!u.includes(i)), i=sorte(q.length?q:l.map((_,i)=>i)); u.push(i); if (u.length>Math.min(2,l.length-1)) u.shift(); const [p,a,t]=l[i]; return {r:['voz/b'+p,a,t],v:1,d}; }
// o nome falado: inteiro, só o da camisa ou, para brasileiros, nome e sobrenome gravados em separado
const FIN=/^(jr|júnior|junior|filho|neto|sobrinho|ii|iii)$/, PRE=/^(de|da|do|dos|das|di|del|della|dello|dalla|van|von|der|den|ter|ten|el|al|la|le|lo|mac|mc|san|santa|st|bin|ben|abu|ould|ait|aït|e|y|d'|o')$/;
function clipes(p){ const g=D.g[MC.D.paises[p.na]]||'', q=k=>D.n.get(k+'~'+g)??D.n.get(k), n=p.n.trim().toLowerCase(), l=n.replace(/[.,]/g,'').split(/\s+/), k=l.length-1; let r=q(n)||q(l.join(' ')); if (r) return [r]; if (k<1) return null; let i=k; if (FIN.test(l[k])) i--; else while (i>0&&PRE.test(l[i-1])) i--; if (i&&(r=q(l.slice(i).join(' ')))) return [r]; const u=q(l[k]); if (g==='pt'&&u){ const a=q(l[0]); if (a) return [a,u]; } return u?[u]:null; }
// só vale o que já baixou: de nome e sobrenome em separado, sem o primeiro fica o último
const doId=id=>{ if (!(id>=0)||!MC.G.P[id]) return null; let r=E.nm.get(id); if (r===undefined){ r=clipes(MC.G.P[id]); E.nm.set(id,r); } if (!r) return null; const l=r.map(lugar); return !l.at(-1)?null:l[0]?l:[l.at(-1)]; };
const nome=(id,v=1,d=0)=>doId(id)?.map((r,i)=>({r,v,d:i?-.05:d}))||null;
// "do Flamengo!"; nas lendas, dois times do mesmo clube levam o ano junto
const doClube=ci=>{ const c=MC.G.C[ci], s=c.sg?'@':''; return D.c.get(s+c.n.toLowerCase())??D.c.get(s+(c.nb||c.n).toLowerCase()); };
function clube(ci,v=1,d=0){ const c=MC.G.C[ci], i=doClube(ci), r=i?lugar(i):null; if (!r) return null; const o=E?.M?.t.map(t=>MC.G.C[t.c]), y=c.era||c.ka, a=y&&o?.[0]&&o[1]&&o[0].nb===o[1].nb?F('ano'+y,-.04):null; return [{r,v,d},...(a?[a]:[])]; }
const lado=(s,v,d)=>clube(E.M.t[s].c,v,d)||(E.M.jg.neutro?null:[F(s?'visita':'casa',d)]);
const placar=(g,d=0)=>F('pl'+Math.max(...g)+'-'+Math.min(...g),d);

// ---------- quem fala agora ----------
// p: importância. Um lance mais importante corta o que está sendo dito; o resto espera na fila até val segundos ou se perde
function diz(p,partes,o={}){ if (!(modo||o.ja)||SOM.calado||!D) return false; partes=partes.flat().filter(Boolean); if (!partes.length) return false; const q={p,partes,k:o.k||'',ate:S()+(o.val??(p>=4?4:p>=3?.9:.3))};
  if (agora){ const r=(agora.fim||0)-S(), pa=agora.k==='co'&&p<3?9:agora.p; if (p>pa&&(p>=4||!(r>0&&r<(o.esp||.5)))) cala(); else { if (p>pa) q.ate=Math.max(q.ate,S()+r+.3); if (o.val||p>pa) fila.push(q); return false; } } comeca(q); return true; }
// a mesma ideia não volta antes de seg segundos
const cabe=(k,seg)=>{ const t=S(); if (t-(E.vez[k]??-99)<seg) return false; E.vez[k]=t; return true; };
// a comentarista entra depois do narrador, com calma, e só na narração completa
const coment=(k,ch=.35,val=3.5,seg=16)=>{ if (modo>1&&D.b[k]&&sai(ch)&&cabe('co',seg)) diz(1.5,[F(k,.22)],{val,k:'co'}); };
function cala(){ clearTimeout(relo); agora?.v.forEach(v=>v.calar(.09)); agora=null; }
async function comeca(q){ const a=agora={p:q.p,k:q.k,v:[]}; SOM.baixa(1); const b=await Promise.all(q.partes.map(x=>pega(x.r).catch(()=>null))); if (agora!==a) return; const A=SOM.canal().A; if (A.state!=='running'||S()>q.ate+.4) return acabou();
  let t=A.currentTime+.015; q.partes.forEach((x,i)=>{ if (!b[i]) return; t=Math.max(A.currentTime,t+(x.d||0)); a.v.push(SOM.fala(b[i],{g:x.g||1,vel:x.v||1,quando:t,ent:.003,sai:.02})); t+=b[i].duration/(x.v||1); }); a.fim=S()+t-A.currentTime; relo=setTimeout(acabou,(t-A.currentTime)*1000+15); }
function acabou(){ clearTimeout(relo); agora=null; const t=S(); fimFala=t; fila=fila.filter(q=>q.ate>t).sort((a,b)=>b.p-a.p||a.ate-b.ate); if (fila.length) comeca(fila.shift()); else setTimeout(()=>{ if (!agora) SOM.baixa(0); },160); }
function limpa(){ cala(); fila=[]; SOM.baixa(0); }

// ---------- começo e fim da partida ----------
// baixa as frases e os nomes antes da bola rolar. ids: quem mais importa (titulares), bc: o resto do elenco, cs: os dois clubes
async function preparar(ids,bc,cs,mais){ if (!modo) return; try{ await dados(); const nomes=()=>{ const need=new Map(), poe=(i,v)=>need.set(i,(need.get(i)||0)+v); for (const c of cs){ const i=doClube(c); if (i) poe(i,6); } for (const [l,v] of [[ids,3],[bc,1]]) for (const i of l) for (const r of MC.G.P[i]&&clipes(MC.G.P[i])||[]) poe(r,v); return need; };
  const pouco=navigator.connection?.saveData, lim=pouco?2e6:4e6; await Promise.all([...new Set(D.b.gol.concat(D.b.def,D.b.ini,D.b.ex||[]).map(r=>'voz/b'+r[0]))].map(SOM.pacote).concat(traz(nomes,lim))); if (mais&&!pouco) await baixa(nomes(),3e6); }catch(e){ console.warn('voz',e); } }
const todos=(M,k)=>M.t.flatMap(t=>t[k]||[]).filter(i=>i>=0);
function abrir(M,o={}){ fechar(); if (o.vazio) return; E={M,nm:new Map(),min:M.min,tempos:new Set(),dono:-1,time:-1,passes:0,ditos:[],cor:0,vez:{},...o}; carrega(); }
// quem liga a narração no meio do jogo também recebe os nomes dos dois times
function carrega(){ if (!modo||SOM.calado||!E?.M||E.leu) return; const e=E, M=E.M; E.leu=1; (async()=>{ const cs=M.t.map(t=>t.c); await preparar(todos(M,'xi'),todos(M,'bc'),cs); if (E!==e||!D) return; for (const k of ['chu','def','deff','fora','trave','gol','grl','grm']) for (const [p,a,t] of D.b[k]||[]) pega(['voz/b'+p,a,t]).catch(()=>{}); for (const t of M.t) for (const id of t.xi) doId(id)?.forEach(r=>pega(r).catch(()=>{})); if (e.campo&&!E.tempos.size&&M.min<1) vespera(M); preparar(todos(M,'xi'),todos(M,'bc'),cs,1); })(); }
// a passagem de quem é do time s pelo clube adversário, se marcou a carreira dele
const exde=(M,s,id)=>typeof CARR!=='undefined'&&MC.G.P[id]?CARR.sente(MC.G.P[id],M.t[1-s].c):null;
// antes do apito: o tamanho do jogo
function vespera(M){ const f=M.jg.fase||'', lenda=M.jg.am&&M.t.every(t=>{ const c=MC.G.C[t.c]; return c.era||c.ka<2023; }), k=lenda&&sai(.6)?'ultra':MC.naCopa()&&sai(.6)?'copa':/^final$/i.test(f)||M.dec===2?'final':M.cla?MC.G.C[M.t[0].c].sg?'class':'clas':MC.D.ultra?'ultra':MC.naCopa()?'copa':M.jg.mata&&!M.jg.am?'mata':''; const nc=k==='clas'&&F('k:'+M.cla,.02); if (nc&&sai(.8)) diz(2.6,[F('dia'),nc],{val:3}); else if (k) diz(2.6,[F(k)],{val:3}); const [a,b]=M.t.map((t,i)=>lado(i,1,-.04)); if (E.campo&&modo>1&&a&&b&&a!==b) { const s=i=>MC.G.C[M.t[i].c].sg?'s':''; diz(2.5,[F('emc'+s(0),.1),a,F('eo'+s(1),.02),b],{val:3}); } if (E.campo&&modo>1){ const q=M.t.flatMap((t,i)=>t.xi.map(id=>[id,CARR.peso(exde(M,i,id))])).filter(q=>q[1]&&doId(q[0])).sort((a,b)=>b[1]-a[1])[0]; if (q&&sai(.8)) diz(2.4,[F('ex0'),...nome(q[0],1,-.03),F('exv',.02)],{val:9}); } }
function fechar(){ limpa(); E=null; }
// a pessoa abriu o menu: ele para de falar. No intervalo termina a frase
const pausar=s=>{ if (s&&agora&&agora.k!=='int') limpa(); };

// ---------- gol ----------
const JEITO=[,'golpen','golfal','golcab','golvol','golbic','golcab','golcob','gollon','golesc'];
// o que o gol muda no jogo, do mais forte ao mais fraco
function contexto(M,s,id){ const g=M.gols||[], n=g.filter(x=>x[2]===id).length, [a,b]=[M.g[s],M.g[1-s]], o=[]; let x=0,y=0,atras=false; g.slice(0,-1).forEach(([q])=>{ q===s?x++:y++; if (x<y) atras=true; });
  if (MC.ouro(M)) o.push('ouro'); if (a===b+1&&atras) o.push('vira'); if (n>3) o.push('quatro'); else if (n===3) o.push('tres'); if (M.min>=88&&Math.abs(a-b)<2) o.push(M.min>90&&!M.pro?'tardea':'tarde'); if (a===b) o.push('empata'); if (a-b>3) o.push('goleada'); if (n===2) o.push('dois'); if (a<b) o.push('desconta'); if (a===1&&!b) o.push('abre'); else if (a===b+1&&!atras) o.push('frente'); else if (a-b===2||a-b===3) o.push('amplia'); return o; }
// o grito, o time e quem marcou; depois, enquanto a festa corre, como foi, o passe e o placar
function gol(M,[s,,id,as=-1,tp=0],o={}){ const meu=M.eu===s||M.dois||o.dois, n=nome(id,1.07,.1), num=M.t[s].num?.[id]; fila=[]; diz(5,[F(o.curto?'grc':meu?'grl':'grm'),lado(s,1.03,-.05),n||num&&F('cam'+num,.1)],{k:'gol',val:3.6}); E.un=id; E.unt=S(); if (o.so) return;
  const c=contexto(M,s,id), ex=exde(M,s,id), reb=!o.txt&&E.def&&S()-E.def<3, jeito=JEITO[tp]||o.jeito||(reb?'golreb':sai(.75)?'golc':''), r=[]; if (o.txt) return void diz(3.65,[(!o.curto||!c[0])&&F(ex&&!o.curto&&D.b.ex?'ex':jeito||'golc',.15),c[0]&&F(c[0],.15),placar(M.g,.2)],{val:7}); if (sai(.3)) r.push(F('gol')); if (jeito) r.push(F(jeito,.25)); if (c[0]) r.push(F(c[0],.25)); if (ex) r.push(F('ex',.25)); else if (c[1]&&sai(.6)) r.push(F(c[1],.2)); if (as>=0&&doId(as)&&sai(.7)) r.push(F('deu',.25),...nome(as,1.03,-.03)); r.push(placar(M.g,.3)); E.vez.pl=S(); diz(2.7,r,{val:9}); if (ex&&o.J&&!o.J.semEx&&!o.J.tr&&M.g[1-s]-M.g[s]<2&&D.b.exc) coment('exc',1,18,0); else coment({golpen:'qpen',golfal:'qfal',golcab:'qcab',gollon:'qlon',golreb:'qreb'}[jeito]||'qgol',.75,18,0); }
function fim(M){ if (E.fim) return; E.fim=1; fila=[]; const [a,b]=M.pen||M.g, v=a>b?0:b>a?1:-1, g=M.g, dif=Math.abs(g[0]-g[1]); let p=3.9; const dep=l=>diz(p-=.1,l,{val:16}); diz(5,[F('fim')],{k:'fim'}); const s=M.pen||MC.soma2(M), q=s[0]>s[1]?0:s[1]>s[0]?1:-1, liga=/rodada/i.test(M.jg.fase||'')&&!M.jg.mata; if (v<0) dep([F(liga&&sai(.6)?'empate':'empatec',.15)]); else dep([F('vitoria',.1),lado(v,1,-.04)]);
  if (M.dec===2&&q>=0) dep([F('campeao',.15)]); else if (M.dec&&!M.jg.am&&M.eu>=0&&!M.dois&&q>=0) dep([F(q===M.eu?'classif':'elimin',.15)]); else if (v>=0&&!M.pen){ let x=0,y=0,at=false; (M.gols||[]).forEach(([s])=>{ s===v?x++:y++; if (x<y) at=true; }); if (at||dif>3||dif===1&&g[0]+g[1]>1) dep([F(at?'virada':dif>3?'goleou':'sofrido',.15)]); }
  const pl=placar(M.pen||g,-.02); if (pl) dep([F(M.pen?'pennos':'placarf',.2),pl]); const n={}; let m=-1; (M.gols||[]).forEach(x=>{ n[x[2]]=(n[x[2]]||0)+1; if (n[x[2]]>1&&(m<0||n[x[2]]>n[m])) m=x[2]; }); if (m>=0&&doId(m)) dep([F('craque',.2),...nome(m,1,-.03)]); if (modo>1){ let x=0,y=0,at=false; (M.gols||[]).forEach(([s])=>{ s===v?x++:y++; if (x<y) at=true; }); dep([F(v<0?'qfime':at&&!M.pen?'qfimr':dif>3?'qfimg':'qfimv',.3)]); dep([F('ate',.3)]); } }

// ---------- textos que o jogo já escreve: cartão, defesa, troca, impedimento ----------
const LE=[[/pênalti.*(defende|pega)!/i,'pend'],[/pênalti.*para fora/i,'penf'],[/defende|defesaça|espalma|segura firme|voa e tira/i,'def'],[/por cima|isola/,'alto'],[/trave[!.]? |trave!/i,'trave'],[/travessão/,'travs'],[/barreira/,'barr'],[/fora|raspando|passa perto/,'fora']], LEGOL=[[/pênalti/i,'golpen'],[/falta/i,'golfal'],[/cabeceia|escanteio/,'golcab'],[/rebote/,'golreb'],[/fora da área/,'gollon']], acha=(l,x)=>l.find(([r])=>r.test(x))?.[1]||'';
const novo=id=>{ if (E.un===id&&S()-E.unt<6) return null; E.un=id; E.unt=S(); return nome(id,1,0); };
function texto(f,M,J){ const x=f.x||''; if (f.k==='g'){ if (f.id>=0&&M.gols?.length&&(!J||J.fase==='gol')) gol(M,M.gols.at(-1),{curto:!J&&E.vel>1,so:!J&&E.vel>3,txt:!J,J,jeito:J?'':acha(LEGOL,x)}); return; } if (!J&&E.vel>3) return void(/^(Fim de jogo|Gol de ouro)/.test(x)&&fim(M));
  if (f.k==='a'){ const n=nome(f.id,1,-.03); diz(3.6,n?[F('aman'),n]:[F('ama')],{val:2}); if (J) coment('qama',.4,4.5); } else if (f.k==='v'){ const n=nome(f.id,1.03,-.03); diz(4.2,[F(M.t[f.l]?.am[f.id]?'ver2':'ver'),n&&F('vern',.1),n]); if (J) coment('qver',.9,7,0); }
  else if (f.k==='l') diz(2.6,[F('les')],{val:4}); else if (f.k==='s'){ const [e,s]=Array.isArray(f.id)?f.id:[], a=nome(e,1,-.04), b=nome(s,1,-.04); if (modo>1&&a) diz(2.4,b?[F('sai'),...b,F('entra2',.1),...a]:[F('entra'),...a],{val:5}); else if (cabe('sub',12)) diz(2.4,[F('sub')],{val:5}); if (J) coment(M.min>65&&sai(.6)?'qsubf':'qsub',.25,8); }
  else if (f.k==='r'){ if (/anul/i.test(x)&&/impedi/i.test(x)){ diz(3.6,[F('imp',.2)],{val:3}); if (J) coment('qimp',.7,5); } else if (J&&/^Pênalti para .*revisão!$/.test(x)){ diz(4,[F('pen')]); coment('qpenal',.6,4.5,0); } }
  else if (f.k==='d') diz(3,[F(/chão/.test(x)?'chao':/^Caneta/.test(x)?'caneta':'chapeu')],{val:.5});
  else if (f.k==='c'){ if (J&&/^Pênalti para/.test(x)){ diz(4,[F('pen')]); return void coment('qpenal',.6,4.5,0); } const k=acha(LE,x); if (!k) return; if (/^pen/.test(k)) return void diz(3.7,[F(k)],{val:1.2}); const c=E.chute; if (k==='def'){ E.def=S(); const gk=J?.P.find(p=>p.gk&&p.s!==f.l&&!p.fora)?.id??(J?-1:M.t[1-f.l]?.xi[0]), n=sai(.35)&&nome(gk,1.03,-.03); return void diz(3.5,n?[F('defn'),n]:[!J&&sai(.6)&&novo(f.id),F(c&&c.d<15||sai(.3)?'deff':'def',.05)],{val:1.2}), J&&coment('qdef',.3); }
    if (/^tr/.test(k)) E.trv=S(); const n=nome(f.id,1,-.03); diz(3.5,(k==='fora'||k==='alto')&&n&&sai(c&&c.d<13?.5:.15)?[F('perde'),n]:[!J&&sai(.6)&&novo(f.id),F(k,.05)],{val:1.2}); if (J&&k!=='barr') coment(/^tr/.test(k)?'qtrave':c?.cab?'':'qfora',/^tr/.test(k)?.6:.3); }
  else if (f.k==='i'){ if (/^Impedimento/.test(x)){ diz(3.2,[F('imp')],{val:1.5}); if (J) coment('qimp',.4,4); } else if (/^Intervalo/.test(x)){ diz(4,[F('int'),M.g[0]+M.g[1]?placar(M.g,.25):F('zero',.2)],{k:'int'}); if (modo>1) diz(3.95,[F(!(M.g[0]+M.g[1])?'qint0':M.g[0]!==M.g[1]&&sai(.5)?'qintp':'qint',.3)],{val:8,k:'int'}); } else if (/^Empate no tempo/.test(x)) diz(4,[F('prorro')],{k:'int'}); else if (/^Empate! A vaga/.test(x)) diz(4.1,[F('vempen')]); else if (/^(Fim de jogo|Gol de ouro)/.test(x)) fim(M); else if (/^Bola rolando/.test(x)&&!J) apito(M); } }
// a bola rola: começo de jogo, segundo tempo ou prorrogação
function apito(M){ const k=M.pro?'inip':M.min>=45?'ini2':'ini'; if (E.tempos.has(k+M.pro)) return; E.tempos.add(k+M.pro); diz(3.8,[F(k)],{val:2,esp:1.6}); }

// ---------- partida jogada no campo ----------
// chamado a cada quadro, antes de o jogo limpar as listas de textos e de sons
function campo(J){ if (!modo||!E||!D||J.tr) return; const M=J.M; for (const f of J.falas) texto(f,M,J); for (const x of J.som) barulho(x,J,M); jogada(J,M); }
const perto=(J,s)=>{ const X=J.dir[s]>0?CAMPO.L:0; return Math.hypot(X-J.B.x,CAMPO.GY-J.B.y); };
function barulho([k,s],J,M){ if (k==='apito1'){ if (J.par?.tipo==='saida') apito(M); } else if (k==='chute'){ if (J.pen||J.cobr2==='penalti') return; const p=J.P[J.ultCh], d=perto(J,s); E.chute={d}; const n=!agora&&sai(.45)&&nome(p?.id,1.05,0); diz(3,[n,F(d>24?'chul':'chu',-.03)]); }
  else if (k==='cabeceia'){ E.chute={d:perto(J,s),cab:1}; diz(3,[F('chuc')]); } else if (k==='bloqueia') diz(3.1,[F('bloq')]); else if (k==='falta'){ const q=J.par; if (q?.tipo!=='penalti') { diz(3.2,[F(q&&CAMPO.deTiro(J)?'falp':'fal')],{val:1}); coment('qfalta',.22,3.5); } }
  else if (k==='cruza'){ if (modo>1||sai(.4)) diz(2.5,[F('cruz')]); } else if (modo<2) return; else if (k==='enfia'||k==='lanca'){ if (perto(J,s)<55&&sai(.5)&&cabe('enf',14)) diz(1.8,[F(k==='enfia'?'enf':'lancl')]); } else if (k==='rouba'){ if (sai(.4)&&cabe('des',7)) diz(1.6,[F('des')]); } else if (k==='afasta'){ if (sai(.6)) diz(2.2,[F('corta')]); } else if (k==='ole'&&sai(.55)) diz(2.3,[F('dri')]); }
function jogada(J,M){ const B=J.B, t=J.t, L=CAMPO.L, GY=CAMPO.GY, w=S(); if (M.min!==E.min){ E.min=M.min; relogio(M,J); }
  if (J.par!==E.par){ E.par=J.par; const q=J.par; E.cob=0; if (q?.tipo==='escanteio'){ diz(2.4,[F('esc')],{val:.8}); coment('qesc',.22,3); } else if (q&&(q.tipo==='penalti'||q.tipo==='falta'&&CAMPO.deTiro(J))) E.cob=t+(J.pen?.35:q.tipo==='penalti'?2:1.6); }
  if (E.cob&&t>E.cob&&J.par){ E.cob=0; const n=nome(J.P[J.par.cob]?.id,1,-.04), pn=J.par.tipo==='penalti'; if (n||pn) diz(pn?3.3:2.3,n?[F('cobra'),n]:[F('penv')],{val:1.5}); }
  if (J.pen){ const n=J.pen.n[0]+J.pen.n[1]; if (J.fase==='penfim'&&n!==E.npen){ E.npen=n; const ok=J.pen.h[1-J.pen.vez]?.at(-1); diz(4,[F(ok?'peng':E.trvJ===J.t?'pent':B.x>L||Math.abs(B.y-GY)>CAMPO.GW?'penf':'pend')]); } if (J.som.some(x=>x[0]==='trave')) E.trvJ=J.t; return; }
  const i=B.own, p=i>=0?J.P[i]:null; if (i!==E.dono){ E.dono=i; if (p){ if (p.s!==E.time){ E.time=p.s; E.passes=0; E.x0=B.x; E.t0=t; E.area=E.cara=E.contra=E.toca=0; } else if (i!==E.antes) E.passes++; E.antes=i; E.tD=t; E.dito=0; } }
  if (!p||p.gk||J.fase!=='jogo') return; const d=J.dir[p.s], fx=d>0?B.x:L-B.x, dg=Math.hypot(L-fx,B.y-GY), k=cl((fx-L*.42)/(L*.5),0,1);
  // sozinho com o goleiro, dentro da área, contra-ataque
  if (!E.cara&&dg<23&&fx>L-22&&!J.P.some(a=>!a.fora&&!a.gk&&a.s!==p.s&&(d>0?a.x:L-a.x)>fx-1.5&&Math.abs(a.y-p.y)<10)){ E.cara=E.area=1; if (cabe('cara',15)) diz(2.9,[F('cara')]); } else if (!E.area&&fx>L-16.5&&Math.abs(B.y-GY)<20){ E.area=1; if ((modo>1||sai(.5))&&cabe('area',6)) diz(2.6,[F('area')]); }
  if (!E.contra&&t-E.t0<5.5&&(B.x-E.x0)*d>28&&fx>L*.5){ E.contra=1; const c=sai(.4)&&clube(M.t[p.s].c,1,-.04); if (cabe('vem',modo>1?18:30)) diz(2.3,c?[F('vemde'),...c]:[F('vem')]); }
  if (modo<2||agora) return; if (E.passes>7&&!E.toca&&w-fimFala>.8){ E.toca=1; if (cabe('troca',40)) return void diz(1.2,[F('troca')]); }
  // quem está com a bola: mais nomes quanto mais perto do gol
  if (!E.dito&&t-E.tD>.18&&w-fimFala>1.25-.9*k){ E.dito=1; if (E.ditos.includes(p.id)||!sai(.62+.3*k)) return; const n=nome(p.id,.98+.06*k,0); if (!n) return; if (diz(1,k>.55&&sai(.14)?[F('olha'),...n.map((x,j)=>j?x:{...x,d:-.04})]:n)){ E.ditos.push(p.id); if (E.ditos.length>2) E.ditos.shift(); } } }
// minutos, placar e comentários sobre o jogo e o tempo
const MIN={15:'t15',30:'t30',60:'t60',75:'t75',85:'t85',90:'acr'};
function relogio(M,J){ const w=S(), m=M.min, [a,b]=M.g, tot=a+b, dif=Math.abs(a-b), k=!M.pro&&MIN[m]; if (k){ const r=[F(k)]; if (m!==90&&sai(.7)) r.push(tot?cabe('pl',25)&&placar(M.g,.2):m>25?F('zero',.15):null); return void diz(2.05,r,{val:3,k:'co'}); } if (modo<2||agora||fila.length||S()-fimFala<1.3||m-E.cor<6||m>88||J.fase!=='jogo'||m===45) return;
  const o=[], c=M.cl||{}; if (!E.tempo&&m>2&&m<14) o.push({chuva:'chuva',temporal:'chuva',neve:'neve',vento:'vento'}[c.t]||(c.noite?'noite':c.t==='sol'?'sol':'')); if (m>18){ if (tot>3) o.push('aberto'); if (m>20&&M.t[0].ch+M.t[1].ch<4) o.push('morno'); if (!tot) o.push('zero'); else if (w-(E.vez.pl??-99)>25) o.push('placar'); if (m>70&&dif===1) o.push(sai(.5)?'segura':'virar'); const q=J.posT; if (q&&Math.max(...q)/(q[0]+q[1])>.64) o.push('pressao'); } o.push('torcida'); const x=sorte(o.filter(z=>z&&(m-(E.corM?.[z]??-99))>24)); if (!x) return; E.cor=m; (E.corM??={})[x]=m; if (x==='placar') E.vez.pl=w; if (/^(chuva|neve|vento|noite|sol)$/.test(x)) E.tempo=1; diz(1.1,x==='placar'?[F('placar'),placar(M.g,-.02)]:[F(x)],{k:x==='placar'?'co':''}); coment('q'+x,.6,5); }

// ---------- partida em texto ----------
function lance(l,M,vel){ if (!modo||!E||!D) return; E.vel=vel; if (M.min===1) apito(M); if (M.min===46&&!M.pro||M.min===91&&M.pro) apito(M); for (const f of l) texto(f,M,null); if (vel<4&&!l.length&&!agora&&MIN[M.min]&&!M.pro) diz(2,[F(MIN[M.min]),M.min!==90&&M.g[0]+M.g[1]?placar(M.g,.2):null]); }

// uma amostra para quem está escolhendo: o gol de um clube e, se houver, de um jogador dele
async function ouvir(ci,id){ try{ await dados(); const p=MC.G.P[id]; await traz(()=>new Map([doClube(ci),...(p&&clipes(p)||[])].filter(Boolean).map(r=>[r,1])),6e6); }catch{ return false; } const e=E; limpa(); if (!E) E={nm:new Map(),M:null}; const a=await SOM.canal().A; void a; const ok=diz(5,[F('grm'),clube(ci,1.03,-.05),nome(id,1.07,.1)],{k:'amostra',ja:1,val:6}); if (!e) setTimeout(()=>{ if (E&&!E.M) E=null; SOM.descansa(); },9000); return ok; }
// ---------- narração de um vídeo de gol ----------
// o grito, o time e o nome, depois como foi e o placar, em pedaços já abertos e com hora marcada a partir do gol. O que passar de lim segundos fica de fora
async function grito(M,[s,,id,as=-1,tp=0],lim){ if (!modo||SOM.calado) return []; if (!E) abrir(M,{campo:1}); const e=E; await preparar([id,as].filter(i=>i>=0),[],M.t.map(t=>t.c)); if (!D||E!==e) return []; E.nm.delete(id);
  const n=nome(id,1.07,.1), num=M.t[s].num?.[id], meu=M.eu===s||M.eu==null||M.dois, c=contexto(M,s,id), ex=exde(M,s,id), jeito=ex&&D.b.ex?'ex':JEITO[tp]||c[0], r=[]; let t=.12;
  const poe=async l=>{ l=l.flat().filter(Boolean); const b=await Promise.all(l.map(x=>pega(x.r).catch(()=>null))), q=[]; let u=t; l.forEach((x,i)=>{ if (!b[i]) return; u+=x.d||0; q.push({b:b[i].b,de:b[i].de,dur:b[i].dur,vel:x.v||1,t:u}); u+=b[i].dur/(x.v||1); }); if (!q.length||u>lim) return false; r.push(...q); t=u; return true; };
  if (!await poe([F(meu?'grl':'grm'),lado(s,1.03,-.05),n||num&&F('cam'+num,.1)])&&!await poe([F('grc'),n])) return []; if (jeito) await poe([F(jeito,.25)]); await poe([placar(M.g,.25)]); return r; }
return {abrir,fechar,preparar,grito,campo,lance,gol:(M,g)=>{ if (modo&&E&&D) gol(M,g,{so:1,curto:1}); },pausar,ouvir,get modo(){ return modo; },set modo(v){ modo=cl(v|0,0,2); if (modo) carrega(); else limpa(); },calar:()=>limpa(),get falando(){ return !!agora||fila.length>0; },dados,_:{clipes:p=>clipes(p),diz,get E(){ return E; }}};
})();
if (typeof module!=='undefined') module.exports=VOZ;
