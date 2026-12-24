// Som das partidas: torcida, cantos de cada clube e barulhos do campo, tudo de gravações reais.
// sons.json diz em que pacote (som/*.mp3) está cada trecho. Autores e licenças: creditos_sons.json.
'use strict';
const SOM=(()=>{
let A=null, bus=null, D=null, cfg=null, jogo=null, mudo=false, parado=false, rel=0, previaV=null;
const pac=new Map(), buf=new Map();
const cl=(v,a,b)=>v<a?a:v>b?b:v, entre=(a,b)=>a+Math.random()*(b-a), sorte=l=>l[Math.random()*l.length|0];

// ---------- arquivos ----------
const dados=()=>D||(D=fetch('sons.json').then(r=>{ if (!r.ok) throw new Error('sons.json '+r.status); return r.json(); }).catch(e=>{ D=null; throw e; }));
// há serviço de hospedagem que põe uma etiqueta ID3 na frente do mp3; as posições de sons.json contam a partir do primeiro som
const semEtiqueta=b=>{ const u=new Uint8Array(b,0,Math.min(10,b.byteLength)); return u[0]===73&&u[1]===68&&u[2]===51?b.slice(10+(u[6]<<21|u[7]<<14|u[8]<<7|u[9])+(u[5]&16?10:0)):b; };
const arquivo=n=>`som/${n}.${n.startsWith('voz/o')?'opus':'mp3'}`;
function pacote(n){ if (!pac.has(n)) pac.set(n,fetch(arquivo(n)).then(r=>{ if (!r.ok) throw new Error(n+' '+r.status); return r.arrayBuffer(); }).then(semEtiqueta).catch(e=>{ pac.delete(n); throw e; })); return pac.get(n); }
const larga=n=>pac.delete(n);
// cada trecho é um mp3 inteiro dentro do pacote: [pacote, início, bytes, início e fim do laço]
function trecho(id){ if (!buf.has(id)) buf.set(id,(async()=>{ if (typeof id==='object') return A.decodeAudioData(id.b.slice(0)); const d=await dados(), [n,ini,tam]=d.t[id], b=await pacote(d.p[n]); return A.decodeAudioData(b.slice(ini,ini+tam)); })().catch(e=>{ buf.delete(id); throw e; })); return buf.get(id); }

// ---------- quem canta o quê ----------
function grupo(d,c){ const p=c.sg?({xGDR:'DE'})[c.nac]||c.nac:MC.D.paises[MC.paisC(c)]; return d.reg[d.pais[p]]||d.reg['*']; }
function plano(d,ci){ const c=MC.G.C[ci], r=grupo(d,c), k=!c.sg&&d.clube[c.b??ci]||{}, pega=x=>k[x]?.length?k[x]:r[x]||d.reg['*'][x]||[]; return {ci,proprio:!!k.canto,canto:pega('canto'),gol:pega('gol'),uh:pega('uh'),vaia:pega('vaia'),palmas:pega('palmas'),calmo:pega('calmo'),quente:pega('quente'),
  // de 2.500 a 82.000 lugares: estádio pequeno soa menor
  tam:cl((c.rep-30)/45,0,1)}; }
// baixa antes da bola rolar, ainda sem abrir o áudio
async function preparar(h,a){ if (mudo) return; try{ const d=await dados(), s=new Set(['campo']); for (const [i,ci] of [h,a].entries()){ const p=plano(d,ci); for (const l of i?[p.canto,p.gol]:[p.canto,p.gol,p.uh,p.vaia,p.palmas,p.calmo,p.quente]) for (const id of l) s.add(d.p[d.t[id][0]]); } await Promise.all([...s].map(pacote)); }catch(e){ console.warn('som',e); } }

// ---------- mesa ----------
function mesa(){ if (A) return; A=new (window.AudioContext||window.webkitAudioContext)(); bus=monta(A,A.destination); }
// A: o áudio do jogo ou o de um vídeo, que é misturado fora da hora
function monta(A,para){ const g=(v,para)=>{ const n=A.createGain(); n.gain.value=v; n.connect(para); return n; };
  // compressor para o gol não estourar e, no fim, uma curva que arredonda o que ainda passar do limite
  const saida=A.createWaveShaper(), cv=new Float32Array(2049); for (let i=0;i<2049;i++){ const x=(i-1024)/512, v=Math.abs(x); cv[i]=v<.7?x:Math.sign(x)*(.7+.27*Math.tanh((v-.7)/.27)); } saida.curve=cv; saida.connect(para);
  const comp=A.createDynamicsCompressor(); comp.threshold.value=-14; comp.knee.value=10; comp.ratio.value=3; comp.attack.value=.004; comp.release.value=.25; comp.connect(g(.62,saida)); // o compressor do navegador soma uns 6 dB, descontados em geral
  const geral=g(.55,comp), abafa=A.createBiquadFilter(); abafa.type='lowpass'; abafa.frequency.value=19000; const baixa=g(1,geral); abafa.connect(baixa);
  const torcida=g(1,abafa), longe=A.createBiquadFilter(), lado=A.createStereoPanner?A.createStereoPanner():A.createGain(); longe.type='lowpass'; longe.frequency.value=3200; if (lado.pan) lado.pan.value=.6; longe.connect(lado); lado.connect(torcida);
  return {saida,geral,abafa,baixa,voz:g(1,comp),torcida,longe,fundo:g(1,torcida),casa:g(1,torcida),fora:g(1,longe),reac:g(1,torcida),campo:g(1,geral)}; }
// estádio pequeno soa menor, e a torcida visitante vem de longe
function ajusta(bus,tam,neutro,t){ const p=(x,v)=>x.setTargetAtTime(v,bus.fundo.context.currentTime,t); p(bus.fundo.gain,.55+.45*tam); p(bus.casa.gain,.62+.38*tam); p(bus.reac.gain,.55+.45*tam); p(bus.fora.gain,neutro?.9:.42); bus.longe.frequency.value=neutro?7000:3200; }
const vai=(p,v,t=.4)=>{ p.cancelScheduledValues(A.currentTime); p.setTargetAtTime(v,A.currentTime,t); };
const acorda=()=>{ if (A&&A.state!=='running'&&!document.hidden) A.resume().catch(()=>{}); };
// toca um trecho com entrada e saída suaves; voltas>0 repete o miolo marcado como laço
function voz(b,para,{g=1,vel=1,pan=0,ent=.004,sai=.05,de=0,dur=0,laco=null,voltas=0,quando=0}={}){ const A=para.context, s=A.createBufferSource(), v=A.createGain(), t=Math.max(A.currentTime,quando); s.buffer=b; s.playbackRate.value=vel; let fim=(dur||b.duration-de)/vel; if (laco){ s.loop=true; s.loopStart=laco[0]; s.loopEnd=laco[1]; if (voltas) fim=(laco[1]-laco[0])*voltas+laco[0]; else fim=0; }
  v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+ent); if (fim){ v.gain.setValueAtTime(g,Math.max(t+ent,t+fim-sai)); v.gain.linearRampToValueAtTime(0,t+fim); } let q=v; if (pan&&A.createStereoPanner){ q=A.createStereoPanner(); q.pan.value=cl(pan,-1,1); v.connect(q); } s.connect(v); q.connect(para); s.start(t,de); if (fim) s.stop(t+fim+.05); s.onended=()=>{ s.disconnect(); q.disconnect(); };
  return {fim:t+fim,calar:(q=.5)=>{ const n=A.currentTime; try{ v.gain.cancelScheduledValues(n); v.gain.setTargetAtTime(0,n,q/3); s.stop(n+q*1.6); }catch{} },ganho:v.gain}; }

// ---------- narrador ----------
// a voz não passa pelo abafador nem pelo volume da torcida; enquanto ele fala, a torcida baixa um pouco
const canal=()=>{ mesa(); acorda(); return {A,bus}; }, fala=(b,o)=>voz(b.b,bus.voz,{...o,g:(o.g||1)*VOZG,de:b.de,dur:b.dur}), VOZG=1.02;
const baixa=v=>{ if (A&&bus) vai(bus.baixa.gain,v?.65:1,v?.05:.28); };
// os nomes estão em Opus, que ocupa metade do mp3: cada gravação é uma fila de (tamanho, pacote de 60 ms). O navegador só abre Opus dentro de um arquivo, então ele é montado aqui: Ogg, ou CAF nos Safaris antigos
const filaO=u=>{ const l=[]; for (let i=0;i<u.length;){ let n=u[i++]; if (n>251) n+=u[i++]*4; l.push(u.subarray(i,i+=n)); } return l; }, soma=l=>l.reduce((s,p)=>s+p.length,0), QUADRO=2880, PULA=312;
let TCRC=null, molde=null;
function crc(u){ TCRC=TCRC||Uint32Array.from({length:256},(_,i)=>{ let r=i<<24; for (let k=0;k<8;k++) r=r<0?r<<1^0x04c11db7:r<<1; return r; }); let c=0; for (const b of u) c=c<<8^TCRC[c>>>24^b]; return c>>>0; }
function ogg(l){ const pag=(tipo,ate,n,ps)=>{ const seg=ps.flatMap(p=>[...Array(p.length/255|0).fill(255),p.length%255]), u=new Uint8Array(27+seg.length+soma(ps)), d=new DataView(u.buffer); u.set([79,103,103,83,0,tipo]); d.setUint32(6,ate,true); d.setUint32(14,1,true); d.setUint32(18,n,true); u[26]=seg.length; u.set(seg,27); let i=27+seg.length; for (const p of ps){ u.set(p,i); i+=p.length; } d.setUint32(22,crc(u),true); return u; };
  const ps=[pag(2,0,0,[new Uint8Array([79,112,117,115,72,101,97,100,1,1,PULA&255,PULA>>8,128,187,0,0,0,0,0])]),pag(0,0,1,[new Uint8Array([79,112,117,115,84,97,103,115,0,0,0,0,0,0,0,0])]),pag(4,l.length*QUADRO,2,l)], u=new Uint8Array(soma(ps)); let i=0; for (const p of ps){ u.set(p,i); i+=p.length; } return u.buffer; }
function caf(l){ const v=l.flatMap(p=>p.length>127?[p.length>>7|128,p.length&127]:[p.length]), c=soma(l), u=new Uint8Array(104+v.length+c), d=new DataView(u.buffer); let i=0; const t=s=>{ for (const x of s) u[i++]=x.charCodeAt(0); }, w=n=>{ d.setUint32(i,n); i+=4; }, bloco=(s,n)=>{ t(s); w(0); w(n); };
  t('caff'); w(65536); bloco('desc',32); d.setFloat64(i,48000); i+=8; t('opus'); w(0); w(0); w(QUADRO); w(1); w(0); bloco('pakt',24+v.length); w(0); w(l.length); w(0); w(l.length*QUADRO-PULA); w(PULA); w(0); u.set(v,i); i+=v.length; bloco('data',4+c); w(0); for (const p of l){ u.set(p,i); i+=p.length; } return u.buffer; }
async function abreOpus(A,b){ const l=filaO(new Uint8Array(b)); for (const f of molde?[molde]:[ogg,caf]) try{ const r=await A.decodeAudioData(f(l)); molde=f; return r; }catch(e){ if (molde) throw e; } throw new Error('sem Opus'); }
// um pedaço de pacote, já sem o silêncio das pontas
async function pedaco([n,i,t]){ const p=await pacote(n), A=canal().A, q=p.slice(i,i+t), b=await(n.startsWith('voz/o')?abreOpus(A,q):A.decodeAudioData(q)), x=b.getChannelData(0), s=b.sampleRate; let a=0, z=x.length-1; while (a<z&&Math.abs(x[a])<.004) a++; while (z>a&&Math.abs(x[z])<.004) z--; const de=Math.max(0,a/s-.01); return {b,de,dur:Math.min(b.duration-de,z/s-de+.03),get duration(){ return this.dur; }}; }

// ---------- partida ----------
// h e a são os índices dos clubes; neutro deixa as duas torcidas com o mesmo peso; vazio só tem os barulhos do campo
async function abrir(h,a,{neutro=false,vazio=false}={}){ fechar(); cfg={h,a,neutro,vazio}; if (mudo) return; const j=jogo={clima:.35,alvo:.35,prox:[0,0],ult:[null,null],canta:[null,null],calado:0,vaia:-9,uh:-9,gol:-9,neutro,vazio}; parado=false;
  try{ mesa(); acorda(); const d=await dados(); if (jogo!==j) return; j.d=d; if (vazio){ for (const l of Object.values(d.campo)) for (const id of l) trecho(id).catch(()=>{}); return; } j.t=[plano(d,h),plano(d,a)]; for (const i of [0,1]) for (const x of await meus(i?a:h)) (j.t[i].seus??=[]).push(x); if (jogo!==j) return;
    const q=j.t[0]; ajusta(bus,q.tam,neutro,.1);
    for (const l of Object.values(d.campo)) for (const id of l) trecho(id).catch(()=>{});
    const [c,v]=await Promise.all([trecho(sorte(q.calmo)),trecho(sorte(q.quente))].map(p=>p.catch(()=>null))); if (jogo!==j) return; const base=(b,l)=>b&&voz(b,bus.fundo,{g:0,laco:[.3,b.duration-.3],de:entre(.4,Math.max(.5,b.duration-1))}); j.calmo=base(c); j.quente=base(v); volume(1.2);
    const t=A.currentTime; j.prox=[t+entre(1.5,4),t+entre(14,26)]; for (const l of [q.gol,q.uh,q.vaia,q.palmas,j.t[1].gol]) for (const id of l) trecho(id).catch(()=>{}); clearInterval(rel); rel=setInterval(girar,250);
  }catch(e){ console.warn('som',e); } }
function volume(t=1){ const j=jogo; if (!j) return; const x=cl(j.clima,0,1)*Math.PI/2; if (j.calmo) vai(j.calmo.ganho,Math.cos(x)*.9,t); if (j.quente) vai(j.quente.ganho,Math.sin(x),t); }
function girar(){ const j=jogo; if (!j||parado||A.state!=='running') return; const t=A.currentTime; j.clima+=(j.alvo-j.clima)*(j.alvo>j.clima?.22:.07); volume(.5); for (const l of [0,1]) if (t>j.prox[l]&&t>j.calado) cantar(l); }
async function cantar(l){ const j=jogo, p=j.t[l], todos=p.seus?.length&&Math.random()<.7?p.seus:p.canto; if (!todos.length){ j.prox[l]=1e9; return; } let id=sorte(todos); for (let k=0;k<6&&todos.length>1&&id===j.ult[l];k++) id=sorte(todos); j.ult[l]=id; j.prox[l]=1e9; const b=await trecho(id).catch(()=>null); if (jogo!==j) return; const t=A.currentTime; if (!b||t<j.calado){ j.prox[l]=Math.max(t,j.calado)+entre(1,4); return; }
  const seu=typeof id==='object', lc=seu?null:j.d.t[id].slice(3), v=lc?.length?voz(b,l?bus.fora:bus.casa,{ent:1.4,sai:2.2,laco:lc,voltas:Math.max(1,Math.round(entre(14,30)/(lc[1]-lc[0])))}):voz(b,l?bus.fora:bus.casa,{g:seu?nivel(b):1,ent:1.2,sai:2,dur:Math.min(b.duration,60)}); j.canta[l]=v; j.prox[l]=v.fim+(l?entre(12,30):entre(1.5,10)*(1.5-j.clima)); }
const nivel=b=>{ const x=b.getChannelData(0), n=Math.max(1,x.length/60000|0); let s=0,m=0; for (let i=0;i<x.length;i+=n){ s+=x[i]*x[i]; m++; } return cl(.13/(Math.sqrt(s/m)+1e-5),.2,3); };
function calar(l,q=.6){ const j=jogo; for (const i of l==null?[0,1]:[l]){ j.canta[i]?.calar(q); j.canta[i]=null; } }
async function um(lista,para,o={}){ if (!A||!lista?.length) return null; const j=jogo, id=sorte(lista), pedido=A.currentTime, b=await trecho(id).catch(()=>null); return !b||jogo!==j||A.currentTime-pedido>.8?null:voz(b,para,{ent:.02,sai:.5,...o}); }

// ---------- trilha de um vídeo de gol ----------
// torcida, barulhos do campo e narrador num som só, sem tocar nada. O vídeo sai do jogo: só entram sons que podem ir junto, e cred diz de quem são os que pedem crédito.
// h e a: os clubes. s: quem marcou. toques: [[segundo, barulho, força]]
let CRS=null;
async function trilha({h,a,s,neutro,toques=[]}){ mesa(); const d=await dados(), cr=await (CRS=CRS||fetch('creditos_sons.json').then(r=>r.json()).catch(()=>{ CRS=null; return []; })), dono=id=>cr.find(c=>c[5].includes(id)), pode=id=>typeof id==='object'||!!dono(id)&&!/SA|NC|ND/.test(dono(id)[2]), so=(...ls)=>{ for (const l of ls){ const q=(l||[]).filter(pode); if (q.length) return sorte(q); } return null; };
  const p=[plano(d,h),plano(d,a)], casa=s===0||neutro, reg=grupo(d,MC.G.C[s?a:h]), seus=await meus(s?a:h).catch(()=>[]), sons=[...new Set(toques.map(t=>t[1]))].filter(k=>d.campo[k]), limpo=l=>l.filter(i=>dono(i)?.[2]==='CC0');
  const id={calmo:so(p[0].calmo),quente:so(p[0].quente),grito:so(p[s].gol),longe:casa?null:so(p[0].uh),canto:seus.length&&Math.random()<.7?sorte(seus):so(p[s].canto,reg.canto)}, bt=sons.map(k=>so(limpo(d.campo[k]),d.campo[k]));
  const cred=[...new Set([...Object.values(id),...bt].filter(i=>typeof i==='string').map(dono))].filter(c=>c&&c[2]!=='CC0'); return {cred,mix:o=>mistura({d,p,s,casa,neutro,id,bt,sons,toques,...o})}; }
// seg: duração. gol: quando a bola entra. festa: quando a comemoração começa. fala: pedaços do narrador, com o tempo contado do gol
async function mistura({d,p,s,casa,neutro,id,bt,sons,toques,seg,gol,festa,fala=[]}){ const T=48000, X=new OfflineAudioContext(2,Math.ceil(seg*T),T), fim=X.createGain(), B=monta(X,fim), pega=i=>i==null?null:trecho(i).catch(()=>null), rampa=(g,l)=>{ g.value=l[0][1]; for (const [t,v,k] of l) g.setTargetAtTime(v,t,k); };
  fim.connect(X.destination); fim.gain.setValueAtTime(0,0); fim.gain.linearRampToValueAtTime(1,.3); fim.gain.setValueAtTime(1,seg-.7); fim.gain.linearRampToValueAtTime(0,seg-.02); ajusta(B,p[0].tam,neutro,.001);
  const [calmo,quente,grito,longe,cant,...bb]=await Promise.all([id.calmo,id.quente,id.grito,id.longe,id.canto,...bt].map(pega));
  // a torcida cresce com o ataque e explode no gol; se o gol é do visitante, a casa se cala
  const base=(b,f)=>{ if (!b) return; const v=voz(b,B.fundo,{g:.001,laco:[.3,b.duration-.3],de:entre(.4,Math.max(.5,b.duration-1))}).ganho; v.cancelScheduledValues(0); rampa(v,[[0,f(.45),.1],[Math.max(.2,gol-3),f(.8),.9],[gol,f(casa?1:.12),casa?.12:.35]]); }, x=v=>v*Math.PI/2; base(calmo,v=>Math.cos(x(v))*.9); base(quente,v=>Math.sin(x(v)));
  if (grito) voz(grito,casa?B.reac:B.fora,{g:casa?1.4:1.25,quando:gol,ent:.03,sai:2.5}); if (longe) voz(longe,B.reac,{g:.35,quando:gol,ent:.05,sai:.8}); if (cant){ const seu=typeof id.canto==='object', lc=seu?[]:d.t[id.canto].slice(3); voz(cant,casa?B.casa:B.fora,{g:(seu?nivel(cant):1)*(casa?.9:1.2),ent:1.4,quando:festa+.2,...(lc.length?{laco:lc}:{dur:Math.min(cant.duration,30)})}); }
  for (const [t,k,f] of toques){ const b=bb[sons.indexOf(k)]; if (b&&t>=0&&t<seg) voz(b,B.campo,{g:FORTE[k]*(.35+.65*f),quando:t,vel:entre(.95,1.05)}); }
  if (fala.length){ const u=fala.at(-1); for (const f of fala) voz(f.b,B.voz,{g:VOZG,vel:f.vel,de:f.de,dur:f.dur,quando:gol+f.t,ent:.003,sai:.02}); rampa(B.baixa.gain,[[0,1,.01],[gol+fala[0].t,.65,.05],[gol+u.t+u.dur/u.vel,1,.28]]); }
  return X.startRendering(); }

// trovão feito na hora: ruído grave que estala e vai sumindo
function trovao(){ if (!A||!jogo||mudo||parado||A.state!=='running') return; const n=A.sampleRate*3.2|0, b=A.createBuffer(1,n,A.sampleRate), x=b.getChannelData(0); let v=0; for (let i=0;i<n;i++){ const t=i/A.sampleRate; v=v*.985+(Math.random()*2-1)*.13; x[i]=v*(Math.exp(-t*1.3)*(.6+.4*Math.sin(t*9+Math.sin(t*4)*2))+Math.exp(-t*14)*.9); } const f=A.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420; f.connect(bus.torcida); voz(b,f,{g:1.5,quando:A.currentTime+entre(.3,1.4),sai:.6}); }

// sinais curtos do treino de habilidades, feitos na hora: acerto, acerto dos bons, erro, contagem e medalha
const TONS={bola:[[1180,0,.045],[790,.05,.06]],abre:[[392,0,.06],[587,.045,.1]],nosso:[[523,0,.13],[659,.1,.13],[784,.2,.3]],ok:[[880,0,.1],[1318,.07,.18]],top:[[880,0,.09],[1175,.07,.09],[1568,.14,.26]],no:[[185,0,.2]],conta:[[659,0,.09]],vai:[[988,0,.3]],med:[[784,0,.14],[988,.12,.14],[1175,.24,.14],[1568,.36,.5]],
  // último dia da janela: o relógio que anda, o telefone que toca e as badaladas da meia-noite
  tique:[[1900,0,.035,.5],[1300,.1,.03,.35]],fone:Array.from({length:16},(_,i)=>[i&1?1318:1047,i*.045+(i>7?.3:0),.07,.42]),sino:[0,1.5].flatMap(t=>[[196,t,3.4,.5],[392,t,2.8,.4],[466,t,2.2,.26],[587,t,1.8,.2],[784,t,1.3,.16]])};
function sinal(k){ const {A,bus}=canal(); if (mudo||A.state!=='running') return; for (const [f,q,d,v=1] of TONS[k]||[]){ const o=A.createOscillator(), g=A.createGain(), t=A.currentTime+q; o.type=k==='no'?'sine':'triangle'; o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime((k==='no'?.12:.15)*v,t+.012); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(bus.campo); o.start(t); o.stop(t+d+.03); } }

// ---------- acontecimentos ----------
const FORTE={apito1:.34,apito:.42,fim:.45,chute:.8,passe:.42,quique:.3,rede:.6,trave:.8};
// k: o que houve; s: o lado que fez (0 mandante, 1 visitante); f: força de 0 a 1; pan: lado da tela
function ev(k,s=-1,f=1,pan=0){ const j=jogo; if (!j?.d||mudo||parado||A.state!=='running') return; const C=j.d.campo, t=A.currentTime, casa=s===0||j.neutro;
  if (C[k]){ const ap=k.startsWith('apito')||k==='fim'; um(C[k],bus.campo,{g:FORTE[k]*(.35+.65*f),vel:ap?1:entre(.93,1.07),pan:pan*.5}); }
  if (j.vazio) return;
  if (k==='gol'){ if (t-j.gol<3) return; j.gol=t; calar(null,.35); j.calado=t+4; j.alvo=1; if (casa){ j.clima=1; volume(.15); um(j.t[s<0?0:s].gol,bus.reac,{g:1.4,sai:2.5}); j.prox=j.neutro&&s===1?[t+30,t+5]:[t+5,t+30]; }
    else { j.clima=.1; volume(.5); um(j.t[0].uh,bus.reac,{g:.35}); um(j.t[1].gol,bus.fora,{g:1.05,sai:2.5}); j.prox=[t+entre(16,24),t+5]; } }
  else if (k==='uh'||k==='trave'){ if (t-j.uh<1.2) return; j.uh=t; if (casa) um(j.t[0].uh,bus.reac,{g:k==='trave'?.85:.5+.4*f}); else { um(j.t[1].uh,bus.fora,{g:1.1}); if (k==='uh'&&Math.random()<.5) um(j.t[0].palmas,bus.reac,{g:.5,quando:t+.5}); } }
  else if (k==='troca'){ if (casa) um(j.t[0].palmas,bus.reac,{g:.5,sai:1.6}); }
  else if (k==='ole'){ if (f<.8||t-(j.ole||0)<7||t-j.uh<2) return; j.ole=t; if (casa) um(j.t[0].palmas,bus.reac,{g:.42,sai:1.2}); else um(j.t[1].uh,bus.fora,{g:.55}); }
  else if (k==='falta'||k==='cartao'){ if (t-j.vaia<9||Math.random()>(s===1?.55:.4)*(k==='cartao'?1.6:1)) return; j.vaia=t; um(j.t[0].vaia,bus.reac,{g:k==='cartao'?.9:.6,sai:1.5}); }
  // a decisão do VAR: s é quem perdeu o gol ou, em festa, quem ganhou o lance
  else if (k==='anula'||k==='festa'){ if ((k==='festa'?s:1-s)===0||j.neutro) um(j.t[0].gol,bus.reac,{g:.85,sai:2}); else { j.vaia=t; um(j.t[0].vaia,bus.reac,{g:1,sai:2}); um(j.t[1].gol,bus.fora,{g:.9,quando:t+.3,sai:2}); } }
  else if (k==='acabou'){ calar(null,1.2); j.calado=t+6; const v=s===0?'palmas':s===1?'vaia':sorte(['palmas','vaia']); um(v==='palmas'&&s===0?j.t[0].gol:j.t[0][v],bus.reac,{g:.9,sai:3}); if (s===1) um(j.t[1].gol,bus.fora,{g:1.2,quando:t+.4}); } }
// v de 0 (bola no meio, jogo morno) a 1 (lance de gol)
const clima=v=>{ if (jogo) jogo.alvo=cl(v,0,1); };
function pausar(s){ parado=s; if (!A||!jogo) return; vai(bus.abafa.frequency,s?650:19000,.15); vai(bus.torcida.gain,s?s===2?0:.45:1,.2); }
function fechar(){ clearInterval(rel); rel=0; typeof VOZ!=='undefined'&&VOZ.calar(); pararPrevia(); clearTimeout(festaV?.r); festaV=null; jogo=null; cfg=null; if (A){ A.close().catch(()=>{}); A=null; bus=null; } buf.clear(); }
// depois do apito final a torcida vai embora aos poucos
function encerrar(s=5){ const j=jogo; if (!A||!j) return fechar(); j.saindo=true; clearInterval(rel); rel=0; pausar(false); calar(null,2); const g=bus.torcida.gain; g.cancelScheduledValues(A.currentTime); g.setTargetAtTime(0,A.currentTime+2,s/3); const acaba=()=>{ if (jogo!==j) return; if (typeof VOZ!=='undefined'&&VOZ.falando) return setTimeout(acaba,600); fechar(); }; setTimeout(acaba,(s+3)*1000); }
function emudecer(v){ const c=cfg; mudo=v; if (v){ fechar(); cfg=c; } else if (c) abrir(c.h,c.a,c); }
// o celular só libera o áudio depois de um toque, e pode calar tudo numa ligação: o próximo toque traz o som de volta
for (const e of ['pointerup','touchend','click','keydown']) document.addEventListener(e,()=>{ if (jogo||previaV||festaV) acorda(); },{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{ if (!A) return; if (document.hidden) A.suspend().catch(()=>{}); else A.resume().catch(()=>{}); });

// ---------- ouvir fora do jogo e áudio da própria pessoa ----------
let meus=async()=>[];
function pararPrevia(){ if (!previaV) return; previaV.v?.calar(.4); const f=previaV.f; previaV=null; f?.(); setTimeout(descansa,900); }
const descansa=()=>{ if (!jogo&&!previaV&&!festaV) A?.suspend().catch(()=>{}); };
async function previa(id,fim){ const mesmo=previaV?.id===id; pararPrevia(); if (mesmo) return false; mesa(); acorda(); const p=previaV={id,f:fim}; const b=await trecho(id).catch(()=>null); if (previaV!==p) return false; if (!b){ previaV=null; fim?.(); return false; } const lc=typeof id==='object'?[]:(await dados()).t[id].slice(3); p.v=lc.length?voz(b,bus.casa,{ent:.3,sai:1.5,laco:lc,voltas:Math.max(1,Math.round(15/(lc[1]-lc[0])))}):voz(b,bus.casa,{g:typeof id==='object'?nivel(b):1,ent:.1,sai:.8,dur:Math.min(b.duration,30)}); setTimeout(()=>{ if (previaV===p) pararPrevia(); },(p.v.fim-A.currentTime)*1000); return true; }

// ---------- a torcida fora da partida ----------
// festa: explode e canta até a pessoa sair da tela; apres: palmas para o reforço; chegada: um canto na porta do estádio
let festaV=null;
async function festejar(ci,jeito='festa'){ if (mudo||!(ci>=0)||jogo&&!jogo.saindo) return; if (jogo) fechar(); pararFesta(); pararPrevia(); const f=festaV={v:[],n:0}; try{ mesa(); acorda(); const d=await dados(), p=plano(d,ci), seus=await meus(ci).catch(()=>[]);
    const pega=async id=>{ const b=id?await trecho(id).catch(()=>null):null; return b&&festaV===f&&A?b:null; };
    const canta=async(seg,g)=>{ const id=seus.length&&Math.random()<.7?sorte(seus):sorte(p.canto), b=await pega(id); if (!b) return; const seu=typeof id==='object', lc=seu?[]:d.t[id].slice(3), v=lc.length?voz(b,bus.casa,{g,ent:1.8,sai:3,laco:lc,voltas:Math.max(1,Math.round(seg/(lc[1]-lc[0])))}):voz(b,bus.casa,{g:(seu?nivel(b):1)*g,ent:1.4,sai:3,dur:Math.min(b.duration,seg*1.5)}); f.v.push(v); if (jeito==='festa'&&++f.n<4) f.r=setTimeout(()=>canta(seg,g),(v.fim-A.currentTime+1.2)*1000); };
    if (jeito==='chegada') return void await canta(14,.75);
    const b=await pega(sorte(jeito==='festa'?p.gol:p.palmas)); if (b) f.v.push(voz(b,bus.reac,{g:jeito==='festa'?1.1:.8,ent:.04,sai:2.5}));
    if (jeito==='festa') await canta(26,.9); else { const o=await pega(sorte(p.gol)); if (o) f.v.push(voz(o,bus.reac,{g:.4,ent:.5,sai:2.5,quando:A.currentTime+.9})); }
  }catch(e){ console.warn('som',e); } }
function pararFesta(){ const f=festaV; if (!f) return; festaV=null; clearTimeout(f.r); if (A) f.v.forEach(v=>v.calar(.9)); setTimeout(descansa,1800); }
// confere se o navegador consegue abrir um arquivo e devolve a duração em segundos
async function testar(b){ mesa(); try{ return (await A.decodeAudioData(b.slice(0))).duration; }catch{ return 0; } }
return {canal,sinal,fala,baixa,pedaco,_:{ogg,caf,filaO},pacote,larga,descansa:()=>descansa(),get calado(){ return mudo; },festejar,pararFesta,get festa(){ return festaV; },trovao,trilha,abrir,preparar,ev,clima,pausar,fechar,encerrar,testar,previa,pararPrevia,acorda,mudo:emudecer,dados,doClube:async ci=>(await dados()).clube[MC.G?.C[ci]?.b??ci]||null,set meus(f){ meus=f; },get aberto(){ return !!jogo; },get mesa(){ return A&&{A,bus,jogo}; }};
})();
