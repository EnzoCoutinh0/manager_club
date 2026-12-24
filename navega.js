// Os menus sem mouse: as setas do teclado ou o direcional do controle andam de botão em botão, pela posição na tela.
// Controle: A escolhe, B volta, LB e RB trocam de aba, o direcional da direita rola a página e Menu avança os dias. Teclado: setas, Enter, Esc, Q e E.
// Durante a partida quem manda é o jogo (controle.js e jogar.js). Aqui só valem as telas e as janelas abertas por cima dela.
'use strict';
const NAVEGA=(()=>{
const {min,max,abs}=Math, SEL='a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex="0"],tr[data-a]', ESCREVE=/^(?:text|search|number|tel|email|url|password)$/, CHAVE='modoc:setas';
let u=null, liga=false, pad=false, ult=null, ctxA=null, vigia=0, raf=0, antes=0, dir='', prox=0, giro=0, dica=null, quando=0, pilha=[], veio='';
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches, texto=e=>e?.tagName==='TEXTAREA'||e?.tagName==='INPUT'&&ESCREVE.test(e.type);

// ---------- o que dá para escolher ----------
// a janela aberta por último, ou a página
const ctx=()=>{ const l=document.querySelectorAll('dialog[open]'); return l[l.length-1]||document.body; };
const vale=e=>!e.matches(':disabled')&&e.getClientRects().length&&!e.closest('[hidden],[inert],[aria-hidden=true]')&&getComputedStyle(e).visibility!=='hidden';
const itens=c=>[...c.querySelectorAll(SEL)].filter(vale);
// caixinha escondida atrás do próprio texto: vale o tamanho do texto
const ret=e=>{ const r=e.getBoundingClientRect(); if (r.width>5&&r.height>5) return r; const l=e.labels?.[0]||e.closest('label'); return l?l.getBoundingClientRect():r; };
const atual=c=>{ const a=document.activeElement; return a&&a!==c&&c.contains(a)&&a.matches(SEL)&&vale(a)?a:null; };
// o que está preso na tela enquanto a página rola (a barra de abas, o X da janela) é outra camada: só se chega lá quando acaba o resto
function camadas(c){ const v=new Map(); return e=>{ const p=[]; let r=null; for (let n=e;n&&n!==c;n=n.parentElement){ if (v.has(n)){ r=v.get(n); break; } p.push(n); const s=getComputedStyle(n); if (s.position==='fixed'||s.position==='sticky'&&!(n.getBoundingClientRect().top>(parseFloat(s.top)||0)+1)){ r=n; break; } } for (const n of p) v.set(n,r); return r; }; }
// a parte da tela que não está debaixo da barra de abas
function vista(c){ if (c!==document.body){ const r=c.getBoundingClientRect(); return {t:max(0,r.top),b:min(innerHeight,r.bottom)}; } let t=0, b=innerHeight; const n=document.querySelector('nav.abas'); if (n&&n.getClientRects().length){ const r=n.getBoundingClientRect(); if (r.top>innerHeight*.6) b=min(b,r.top); else if (r.top<=4) t=max(t,r.bottom); } return {t,b}; }
const rola=c=>c===document.body?document.scrollingElement:c.scrollHeight>c.clientHeight+2?c:[...c.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY))||c;

// ---------- andar ----------
// quanto custa ir de o até r nesse sentido: a distância, mais o quanto r foge da mesma linha ou coluna
function custo(o,r,d){ const ve=d==='u'||d==='d', s=d==='d'||d==='r'?1:-1, p=d==='d'?r.top-o.bottom:d==='u'?o.top-r.bottom:d==='r'?r.left-o.right:o.left-r.right, me=ve?(r.top+r.bottom-o.top-o.bottom)/2*s:(r.left+r.right-o.left-o.right)/2*s;
  if (me<=1||p<-.45*(ve?min(o.height,r.height):min(o.width,r.width))) return 1/0; const la=ve?max(0,r.left-o.right,o.left-r.right):max(0,r.top-o.bottom,o.top-r.bottom); if (!ve&&la>240) return 1/0;
  const ce=ve?min(abs((r.left+r.right-o.left-o.right)/2),abs(r.left-o.left)):abs((r.top+r.bottom-o.top-o.bottom)/2); return max(0,p)+(la?(ve?110:200)+la*(ve?2.2:4):0)+ce*(ve?.18:.35); }
function melhor(o,l,d){ let m=null, v=1/0, re=null; for (const e of l){ const r=ret(e), k=custo(o,r,d); if (k<v){ v=k; m=e; re=r; } } return m&&{e:m,r:re}; }
// numa fila de opções em que só uma vale, chega-se pela que já está escolhida
const marcada=e=>{ if (!e?.hasAttribute('aria-pressed')) return e; const l=[...e.parentElement.children].filter(x=>x.getAttribute('aria-pressed')==='true'); return l.length===1&&vale(l[0])?l[0]:e; };
function anda(d){ const ap=document.activeElement?.closest?.('[role=application]'); if (ap){ ap.dispatchEvent(new KeyboardEvent('keydown',{key:{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'}[d],bubbles:true,cancelable:true})); return; } acende(); const c=ctx(), L=itens(c); if (!L.length) return rolar(c,d); const a=atual(c), v=vista(c), H=v.b-v.t; if (!a) return foca(volta(c)||padrao(c));
  // grupos em ordem, como os chutes no mapa: para os lados vai ao anterior ou ao próximo, mesmo um em cima do outro
  if (a.dataset.ord!=null&&(d==='l'||d==='r')){ const z=L.find(e=>e.dataset.ord===String(+a.dataset.ord+(d==='r'?1:-1))); if (z) return foca(z); }
  const ca=camadas(c), ja=ca(a), r0=ret(a), fora=!ja&&(r0.bottom<v.t||r0.top>v.b), o=fora?{left:r0.left,right:r0.right,width:r0.width,height:0,top:d==='u'?v.b:v.t,bottom:d==='u'?v.b:v.t}:r0;
  let m=melhor(o,L.filter(e=>e!==a&&ca(e)===ja),d); const ve=d==='u'||d==='d';
  // longe demais: primeiro rola, para dar para ler o que está no caminho
  if (ve&&!ja&&(!m||(d==='d'?m.r.top-v.b:v.t-m.r.bottom)>H*.45)&&rolar(c,d)) return;
  if (!m){ let l=L.filter(e=>ca(e)!==ja); if (ja){ const p=l.filter(e=>{ const r=ret(e); return r.bottom>v.t+6&&r.top<v.b-6; }); if (p.length) l=p; } m=melhor(o,l,d); }
  if (m) foca(ve&&m.e.parentElement!==a.parentElement?marcada(m.e):m.e); }
function rolar(c,d){ if (d!=='u'&&d!=='d') return false; const e=rola(c), y=e.scrollTop, lim=e.scrollHeight-e.clientHeight; if (d==='d'?y>=lim-2:y<=2) return false; e.scrollBy({top:(d==='d'?1:-1)*e.clientHeight*.6,behavior:calmo()?'auto':'smooth'}); return true; }
function foca(e){ if (!e) return; if (e.tabIndex<0&&!e.hasAttribute('tabindex')) e.tabIndex=-1; e.focus({preventScroll:true}); const ja=performance.now(), r=e.getBoundingClientRect(); (r.width>5&&r.height>5?e:e.labels?.[0]||e.closest('label')||e).scrollIntoView({block:'nearest',inline:'nearest',behavior:calmo()||ja-quando<220?'auto':'smooth'}); quando=ja; guarda(e); }

// ---------- quando a tela muda ----------
// a tela é refeita a cada escolha: guarda quem estava marcado para marcar de novo o mesmo botão, ou o mais perto dele
const chave=e=>[e.tagName,e.id,...['a','v','k','c','s','r'].map(k=>e.dataset[k]??''),e.name||''].join('|');
function guarda(e){ const r=ret(e); ult={k:chave(e),a:e.dataset.a,x:r.left+r.width/2,y:r.top+r.height/2,c:ctx(),ab:document.querySelector('nav.abas [aria-current]')?.dataset.v}; }
function volta(c){ const l=itens(c), o=veio&&l.find(e=>chave(e)===veio); veio=''; if (o) return o; if (!ult||ult.c!==c) return null; const i=l.find(e=>chave(e)===ult.k); if (i) return i; if (c===document.body&&document.querySelector('nav.abas [aria-current]')?.dataset.v!==ult.ab) return null;
  const v=vista(c); let m=null, d=1/0; for (const e of l){ const r=ret(e), y=r.top+r.height/2; if (y<v.t||y>v.b) continue; const k=(r.left+r.width/2-ult.x)**2+(y-ult.y)**2*(e.dataset.a===ult.a?.4:1); if (k<d){ d=k; m=e; } } return d<160*160?m:null; }
const padrao=c=>marcada(primeiro(c));
function primeiro(c){ const l=itens(c), v=vista(c), ve=l.filter(e=>{ const r=ret(e); return r.bottom>v.t+4&&r.top<v.b-4; }), q=(ve.length?ve:l).filter(e=>!e.matches('.cnsom,.cal')); return q.find(e=>e.classList.contains('p')&&e.classList.contains('bt'))||q.find(e=>!e.classList.contains('fecha')&&!e.closest('nav.abas,header'))||q.find(e=>e.getAttribute('aria-current'))||q[0]||l[0]; }
function confere(){ if (!liga) return; const c=ctx(); const nova=c!==ctxA; ctxA=c; if (pad||dica) mostra(nova); if (u.jogando()) return; if (atual(c)) return; const e=volta(c)||padrao(c); if (e&&!e.classList.contains('fecha')) foca(e); } // o X não se marca sozinho: apertar por engano fecharia a janela
const logo=()=>{ for (const t of [40,300,800]) setTimeout(confere,t); };

// ---------- escolher e voltar ----------
function escolhe(){ acende(); const c=ctx(), a=atual(c); if (!a) return foca(volta(c)||padrao(c)); guarda(a); if (a.tagName==='SELECT') return lista(a); if (texto(a)) return pad?teclado(a):undefined; if (a.type==='range') return; entrou(a); if (a.click) a.click(); else a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); logo(); }
// ao voltar de uma tela, a marca cai no botão que levou até ela
const entrou=a=>{ if (ctx()===document.body){ pilha.push(chave(a)); if (pilha.length>9) pilha.shift(); } }, sai=b=>{ veio=pilha.pop()||''; b.click(); logo(); };
const NAO=/^(?:apvolta|fdset|fdtira|sair|nsai|onsai)$/, SIM=/^(?:fechar|copas|posfesta|tpula)$/;
function recua(){ acende(); const c=ctx(), l=itens(c), dl=c!==document.body; let b=dl&&(l.find(e=>e.classList.contains('fecha')||e.dataset.s==='sai')||l.find(e=>e.dataset.a==='fechar')); if (b){ b.click(); return logo(); }
  b=l.find(e=>e.tagName==='BUTTON'&&!NAO.test(e.dataset.a||'')&&(SIM.test(e.dataset.a||'')||/^(?:Voltar|Pular|Cancelar)/.test(e.textContent.trim()))); if (b) return dl?(b.click(),logo()):sai(b);
  if (dl){ if (c.dispatchEvent(new Event('cancel',{cancelable:true}))) c.close?.(); return logo(); }
  const t=[...document.querySelectorAll('nav.abas button')].filter(vale); if (t.length&&!t[0].getAttribute('aria-current')){ t[0].click(); logo(); } }
function abas(d){ acende(); const c=ctx(); if (c.classList.contains('navs')){ const l=[...c.querySelectorAll('.navl button')]; return foca(l[max(0,min(l.length-1,l.indexOf(document.activeElement)+d*10))]); } if (c!==document.body) return; const l=[...document.querySelectorAll('nav.abas button')].filter(vale); if (!l.length) return; const i=l.findIndex(b=>b.getAttribute('aria-current')); l[i<0?d>0?0:l.length-1:(i+d+l.length)%l.length].click(); ult=null; logo(); }
function avanca(){ acende(); const c=ctx(), b=itens(c).find(e=>e.dataset.a==='avancar')||padrao(c); if (b?.classList.contains('p')){ guarda(b); b.click(); logo(); } else if (c===document.body) foca(itens(c).find(e=>e.closest('.prox')&&!e.classList.contains('cal'))); }

// ---------- listas e nomes com o controle ----------
const solto=e=>{ e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); }, rotulo=e=>{ const t=e.getAttribute('aria-label')||[...(e.labels?.[0]?.childNodes||[])].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim(); return t||'Escolha'; };
const reacha=(e,k)=>e.isConnected?e:[...document.querySelectorAll(e.tagName)].find(z=>chave(z)===k)||e;
function janela(cls,h,fim){ const d=document.createElement('dialog'); d.className=cls; d.innerHTML=h; d.addEventListener('close',()=>{ d.remove(); fim?.(); logo(); }); d.addEventListener('click',e=>{ if (e.target===d) d.close(); }); document.body.append(d); d.showModal(); return d; }
const cab=t=>{ const s=document.createElement('span'); s.textContent=t; return `<div class="dt"><h2>${s.innerHTML}</h2><button class="fecha" type="button" data-s="sai" aria-label="Fechar">×</button></div>`; };
function lista(sel){ const k=chave(sel), d=janela('navs',cab(rotulo(sel))+'<div class="navl"></div>',()=>foca(reacha(sel,k))), l=d.querySelector('.navl'); let g=null; [...sel.options].forEach((o,i)=>{ const p=o.parentElement; if (p.tagName==='OPTGROUP'&&p!==g){ g=p; const h=document.createElement('h3'); h.textContent=p.label; l.append(h); } if (o.disabled||o.hidden) return; const b=document.createElement('button'); b.type='button'; b.textContent=o.label||o.text; b.dataset.v=i; b.setAttribute('aria-pressed',i===sel.selectedIndex); l.append(b); });
  d.addEventListener('click',e=>{ const b=e.target.closest('button'); if (!b) return; const s=reacha(sel,k); d.close(); if (b.dataset.v!=null&&+b.dataset.v!==s.selectedIndex){ s.selectedIndex=+b.dataset.v; solto(s); logo(); } }); foca(l.querySelector('[aria-pressed=true]')||l.querySelector('button')); }
function teclado(inp){ const k=chave(inp), nu=inp.type==='number'||/numeric|decimal/.test(inp.inputMode), fil=nu?['123','456','789',',0.']:['1234567890','qwertyuiop','asdfghjklç','zxcvbnm-\'.','áéíóúâêôãõ']; let mai=!nu&&!inp.value, v=inp.value;
  const d=janela('navt',cab(rotulo(inp))+`<output></output><div class="navk${nu?' nu':''}">${fil.map(f=>`<div>${[...f].map(x=>`<button type="button" data-v="${x}">${x}</button>`).join('')}</div>`).join('')}</div><div class="lin">${nu?'':'<button class="bt" type="button" data-s="mai">Maiúsculas</button><button class="bt" type="button" data-s="esp">Espaço</button>'}<button class="bt" type="button" data-s="apaga">Apagar</button><button class="bt p" type="button" data-s="ok">Pronto</button></div>`,()=>{ const e=reacha(inp,k); e.dispatchEvent(new Event('change',{bubbles:true})); foca(reacha(e,k)); });
  const pinta=()=>{ d.querySelector('output').textContent=v||' '; d.classList.toggle('mai',mai); d.querySelector('[data-s=mai]')?.setAttribute('aria-pressed',mai); }, poe=x=>{ if (inp.maxLength>0&&x.length>inp.maxLength) return; v=x; const e=reacha(inp,k); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); mai=!nu&&(!v||/[ '-]$/.test(v)); pinta(); };
  d.tecla=(s,x)=>{ if (s==='mai'){ mai=!mai; pinta(); } else if (s==='esp') poe(v&&!v.endsWith(' ')?v+' ':v); else if (s==='apaga') poe(v.slice(0,-1)); else if (s==='ok'||s==='sai') d.close(); else if (x) poe(v+(mai?x.toUpperCase():x)); };
  d.addEventListener('click',e=>{ const b=e.target.closest('button'); if (b) d.tecla(b.dataset.s,b.dataset.v); }); pinta(); foca(d.querySelector('.navk button')); }

// ---------- ligar e desligar a marca ----------
function acende(){ if (liga) return; liga=true; ctxA=null; document.documentElement.classList.add('nav'); clearInterval(vigia); vigia=setInterval(confere,250); }
function apaga(){ if (!liga) return; liga=false; clearInterval(vigia); document.documentElement.classList.remove('nav'); mostra(); }
// a legenda dos botões, só com o controle
function mostra(nova){ const v=liga&&pad&&!u.jogando(); if (!v){ if (dica){ dica.remove(); dica=null; } return; } const n=CONTROLE.nomes(), c=ctx(), te=c.classList.contains('navt'), ab=c===document.body&&document.querySelector('nav.abas button'), av=c===document.body&&document.querySelector('[data-a=avancar]'); let cria=!dica; if (cria){ dica=document.createElement('div'); dica.className='navd'; dica.setAttribute('aria-hidden','true'); if ('popover' in dica) dica.popover='manual'; document.body.append(dica); }
  const h=[[n.p,'Escolher'],[n.c,'Voltar'],...(te?[[n.z,'Apagar'],[n.e,'Espaço']]:[]),...(c.classList.contains('navs')?[[n.d+' '+n.u,'Pular dez']]:[]),...(ab?[[n.d+' '+n.u,'Abas']]:[]),...(av?[[n.s,'Avançar']]:[])].map(([k,t])=>`<span><kbd>${k}</kbd>${t}</span>`).join(''); dica.classList.toggle('jn',c!==document.body); if (h!==dica.h) dica.innerHTML=dica.h=h; if (cria||nova) try{ if (dica.popover){ if (dica.matches(':popover-open')) dica.hidePopover(); dica.showPopover(); } }catch{} }

// ---------- teclado ----------
const SETA={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'};
function tecla(e){ if (e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||u.jogando()) return; const a=document.activeElement, c=ctx(), d=SETA[e.key], es=texto(a);
  if (d){ const ho=d==='l'||d==='r'; if (e.shiftKey||a?.tagName==='TEXTAREA'||es&&(ho||a.list)||a?.type==='range'&&(ho||!liga)||a?.tagName==='SELECT'&&!liga) return; if (a?.closest?.('[role=slider],[role=application]')) return; e.preventDefault(); pad=false; if (!liga) primeira(); return anda(d); }
  if (!liga||es) return; if (e.key==='Enter'){ if (a&&c.contains(a)&&(a.tagName==='SELECT'||a.tagName==='TR'||a.type==='radio'||a.type==='checkbox')){ e.preventDefault(); if (!e.repeat) escolhe(); } else if (a&&a!==document.body){ if (a.tagName==='BUTTON'&&!e.repeat) entrou(a); logo(); } }
  else if (c.classList.contains('navs')&&e.key.length===1){ const l=[...c.querySelectorAll('.navl button')], i=l.indexOf(a), p=x=>x.textContent.normalize('NFD').toLowerCase().startsWith(e.key.toLowerCase()); foca(l.slice(i+1).find(p)||l.find(p)); }
  else if (e.key==='Escape'&&c===document.body){ e.preventDefault(); recua(); } else if (/^[qe]$/i.test(e.key)&&c===document.body&&!e.repeat) abas(e.key.toLowerCase()==='e'?1:-1); }
function primeira(){ try{ if (localStorage.getItem(CHAVE)) return; localStorage.setItem(CHAVE,'1'); u.aviso(document.querySelector('nav.abas')?'As setas andam pelos botões, Enter escolhe, Esc volta, e Q e E trocam de aba.':'As setas andam pelos botões, Enter escolhe e Esc volta.'); }catch{} }

// ---------- controle ----------
function quadro(ag){ raf=0; const l=CONTROLE.lista(); if (!l.length){ antes=0; pad=false; mostra(); return; } raf=requestAnimationFrame(quadro); const dt=min(.05,(ag-giro)/1000||0); giro=ag; let b=0, x=0, y=0, ry=0; for (const g of l){ g.buttons.forEach((k,i)=>{ if (k.pressed) b|=1<<i; }); if (abs(g.axes[0])>.55||abs(g.axes[1])>.55) [x,y]=g.axes; if (abs(g.axes[3]||0)>.25) ry=g.axes[3]; }
  const de=b&~antes; antes=b; if (u.jogando()||document.hidden){ dir=''; if (dica) mostra(); return; }
  const d=b&4096?'u':b&8192?'d':b&16384?'l':b&32768?'r':x||y?abs(x)>abs(y)?x>0?'r':'l':y>0?'d':'u':''; if (d||de||ry){ if (!pad||!liga){ pad=true; acende(); mostra(); } }
  if (d!==dir){ dir=d; prox=ag+380; if (d) passo(d); } else if (d&&ag>prox){ prox=ag+105; passo(d); }
  if (ry) rola(ctx()).scrollBy(0,ry*1150*dt); if (!de) return; const c=ctx();
  if (c.tecla&&de&4) return c.tecla('apaga'); if (c.tecla&&de&8) return c.tecla('esp'); if (de&1) escolhe(); else if (de&2) recua(); else if (de&16) abas(-1); else if (de&32) abas(1); else if (de&512&&!u.emCampo()) avanca(); }
function passo(d){ const a=atual(ctx()); if (a?.type==='range'&&(d==='l'||d==='r')){ d==='r'?a.stepUp():a.stepDown(); solto(a); return; } anda(d); }
const acorda=()=>{ if (!raf&&CONTROLE.lista().length) raf=requestAnimationFrame(quadro); };

// x: {jogando(): a partida está na tela e nada por cima dela, emCampo(): há partida, mesmo com janela aberta, aviso(texto)}
function abre(x){ if (u) return; u=x; addEventListener('keydown',tecla); addEventListener('pointerdown',()=>{ pad=false; apaga(); },true); addEventListener('gamepadconnected',()=>{ acorda(); if (!u.jogando()&&CONTROLE.lista().length){ const n=CONTROLE.nomes(); u.aviso(`Controle ligado: direcional para andar, ${n.p} escolhe e ${n.c} volta.`); } }); acorda(); }
return {abre,anda,escolhe,recua,abas,avanca,confere,acorda,get on(){ return liga; },get controle(){ return pad; }};
})();
if (typeof module!=='undefined') module.exports=NAVEGA;
