// Escolha do treinador: criar o seu (rosto, cabelo, roupa e cores) ou assumir a carreira de um técnico real.
'use strict';
const TTECNICO = u => {
const {MC,$,esc,ler,gravar}=u, K=TECNICO, app=$('#app'), QUIETO=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const chave=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), hash=s=>{ let x=2166136261; for (const c of s) x=Math.imul(x^c.charCodeAt(0),16777619)>>>0; return x; };

// ---------- dados dos técnicos reais: tecnicos.json só é lido depois da abertura ----------
let D=null, carga=null, porNome=null;
const FMS=['4-3-3','4-4-2','4-2-3-1','3-5-2','5-3-2','4-1-4-1','3-4-3','4-3-1-2','4-2-4','WM','2-3-5'], CH={m:'motivar',f:'formar',t:'tatica',n:'negociar',p:'fisico'};
const dados=()=>carga||(carga=fetch('tecnicos.json').then(r=>{ if (!r.ok) throw new Error('tecnicos.json '+r.status); return r.json(); }).then(j=>{ D=j; porNome=new Map(j.n.map((n,i)=>[chave(n),i])); return j; }).catch(e=>{ carga=null; console.warn('técnicos',e); return null; }));
const acha=n=>porNome?.get(chave(n||''))??-1;
// pontos fortes: os escritos à mão ou, para os outros, uma conta com a reputação e o nome
function forcas(i){ const s=D.d[i], o={}; if (s){ for (let k=0;k<s.length;k+=2) o[CH[s[k]]]=+s[k+1]; return o; } const r=D.r[i], l=Object.values(CH); let n=r>=86?5:r>=80?4:r>=73?3:r>=66?2:1, x=hash(D.n[i]), v=0; while (n>0&&v++<40){ x=Math.imul(x^x>>>13,1540483477)>>>0; const k=l[x%5]; if ((o[k]||0)<3){ o[k]=(o[k]||0)+1; n--; } } return o; }
const nCopas=i=>[].concat(D.k[i]).filter(k=>k>=0), clube=i=>D.c[i]>=0?MC.G?.C[D.c[i]]:null;
function linha(i){ const c=clube(i); if (i<D.t.length) return D.t[i]; const k=i-(D.n.length-D.tc.length); return k>=0?D.tc[k]:c?`Técnico ${MC.art(c,'do')}`:''; }
const visReal=i=>K.deCodigo(D.v[i],D.n[i]);

// ---------- fotos e retratos ----------
const img=(vis,w)=>`<img class="foto rt" width="${w}" height="${w}" alt="" src="${K.retrato(vis)}">`;
function foto(i,w){ const n=D.i[i]; return n<0?img(visReal(i),w):n>=1e4?u.ftd('fc',n-1e4,w):u.ftd('ft',n,w); }
// quem dirige o jogo salvo: a foto real ou o rosto criado
const visEu=e=>e.vis||K.sorteado(e.n,MC.G?.ano||2027);
function fotoEu(e,w){ const i=e.rl?acha(e.n):-1; return i>=0?foto(i,w):img(visEu(e),w); }
let CR=null; const lerCr=async()=>CR||(CR=await fetch('creditos_tecnicos.json').then(r=>r.ok?r.json():null).catch(()=>null));
function credito(i){ const n=D.i[i]; if (n<0) return ''; const id='ctec'+i; setTimeout(async()=>{ const copa=n>=1e4, c=copa?await u.lerCredC():await lerCr(), e=document.getElementById(id); if (c&&e) e.innerHTML=u.txCred(c,copa?n-1e4:n); }); return `<p class="fra pq" id="${id}">Foto do Wikimedia Commons.</p>`; }
// à beira do campo: o técnico conhecido sai como ele é; os outros, sorteados pelo nome
// a aparência de um técnico pelo nome: a real, quando se conhece, ou a sorteada que ele sempre tem
const visDe=(nome,ano)=>{ const i=acha(nome); return i>=0?visReal(i):K.sorteado(nome,ano); };
function visualDe(nome,ano,kit,tons){ const i=acha(nome); return K.visual(K.doClube(i>=0?visReal(i):K.sorteado(nome,ano,tons),kit)); }

// ---------- o técnico escolhido ----------
let S=null;
const guardado=()=>{ try{ const t=JSON.parse(ler('tecnico')||'null'); return t&&t.vis?t:null; }catch{ return null; } };
const novo=()=>({n:ler('tec')||'',na:'BR',id:42,vis:{...K.PADRAO},pf:'tatica',real:null});
const iPais=c=>Math.max(0,MC.D.paises.indexOf(c));
// o que o motor precisa para começar um clube ou uma Copa
function atual(){ const t=S?.t||guardado()||novo(), i=t.real?acha(t.real):-1; if (i>=0) return {n:D.n[i],na:D.p[i],by:D.b[i],vis:t.vis,rl:1,rep:D.r[i],dom:forcas(i),fm:D.f[i]>=0?FMS[D.f[i]]:null,copas:nCopas(i)}; return {n:t.n.trim()||'Professor',na:iPais(t.na),by:(MC.G?.ano||2027)-t.id,vis:t.vis,dom:{[t.pf]:2}}; }

// ---------- cenário: placar com o nome, torcida, placa do país e a área técnica ----------
let base={}, giro=0, mov=null; const FL={};
function bandeira(cod,f){ if (FL[cod]) return FL[cod].complete&&FL[cod].naturalWidth?FL[cod]:null; const s=u.BAND[cod]; if (!s) return null; const im=FL[cod]=new Image(); im.onload=f; im.src='data:image/svg+xml,'+encodeURIComponent(s); return null; }
function letreiro(g,t,x,y,w,h,cor,al='center'){ let f=h; const F=()=>{ g.font=`900 ${f}px Archivo, sans-serif`; try{ g.fontStretch='expanded'; }catch{} }; F(); while (f>7&&g.measureText(t).width>w){ f--; F(); } g.fillStyle=cor; g.textAlign=al; g.textBaseline='middle'; g.fillText(t,x,y+1); return g.measureText(t).width; }
function fundo(W,H,nome,cod,pais){ const im=bandeira(cod,()=>{ base={}; pinta(); }), id=[W,H,nome,cod,!!im].join('|'); if (base.id===id) return base.cv; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d'), R=(y)=>Math.round(H*y); let sm=hash(cod+pais); const r=n=>{ sm=Math.imul(sm^sm>>>13,1540483477)>>>0; sm=(sm+0x9e3779b9)>>>0; return (sm>>>5)%n; };
  const yL=R(.045), hL=R(.135), yP=R(.5), hP=R(.115), yG=yP+hP; g.fillStyle='#0d1814'; g.fillRect(0,0,W,yP);
  // torcida: cada pessoa são duas manchas, mais claras perto do campo
  const p=Math.max(3,H/46), CT=[[11,122,62],[255,210,31],[236,238,232],[40,70,130],[170,40,44],[60,66,72]], PL=[[232,186,146],[208,152,104],[140,90,56],[86,54,36]];
  for (let y=yL+hL+1,l=0;y<yP;y+=p*1.25,l++) for (let x=-(l%2)*p*.8;x<W;x+=p*1.65){ if (r(11)===0) continue; const f=.22+.34*(y/yP), c=CT[r(CT.length)], s=PL[r(4)], C=(a,q)=>`rgb(${a.map(z=>z*q|0)})`; g.fillStyle=C(c,f); g.fillRect(x|0,y+p*.55|0,Math.ceil(p*1.25),Math.ceil(p)); g.fillStyle=C(s,f*1.15); g.fillRect(x+p*.28|0,y-p*.1|0,Math.ceil(p*.66),Math.ceil(p*.72)); }
  // placar de LED com o nome
  g.fillStyle='#050b08'; g.fillRect(0,yL,W,hL); letreiro(g,(nome||'Seu nome').toUpperCase(),W/2,yL+hL/2,W*.94,Math.round(hL*.72),nome?'#ffd21f':'#8a7a34'); g.fillStyle='rgba(0,0,0,.34)'; for (let y=yL;y<yL+hL;y+=3) g.fillRect(0,y,W,1); for (let x=0;x<W;x+=3) g.fillRect(x,yL,1,hL); g.fillStyle='#33433b'; g.fillRect(0,yL-1,W,1); g.fillRect(0,yL+hL,W,1);
  // placas da beira do campo com a bandeira e o país
  g.fillStyle='#0b1510'; g.fillRect(0,yP,W,hP); const fh=Math.round(hP*.56), fw=Math.round(fh*1.5); let x=-fw*.6; for (let n=0;x<W&&n<30;n++){ if (im){ g.drawImage(im,x|0,yP+(hP-fh>>1),fw,fh); x+=fw+fh*.5; } x+=letreiro(g,pais.toUpperCase(),x|0,yP+hP/2,1e4,Math.round(hP*.52),'#eef5f0','left')+fh*.9; } g.fillStyle='rgba(0,0,0,.25)'; for (let y=yP;y<yG;y+=3) g.fillRect(0,y,W,1); g.fillStyle='#3a4a42'; g.fillRect(0,yP,W,1);
  // gramado em faixas, com o reflexo da placa
  let a=H*.045, y=yG; for (let n=0;y<H;n++){ g.fillStyle=n%2?'#1c8447':'#187a40'; g.fillRect(0,Math.round(y),W,Math.ceil(a)+1); y+=a; a*=1.42; } for (let n=W*H*.035|0;n--;){ const yy=yG+r(H-yG); g.fillStyle=r(2)?'rgba(0,0,0,.09)':'rgba(255,255,255,.07)'; g.fillRect(r(W),yy,1+(yy>H*.8?1:0),1); } const lg=g.createLinearGradient(0,yG,0,yG+H*.14); lg.addColorStop(0,'rgba(0,0,0,.38)'); lg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=lg; g.fillRect(0,yG,W,H*.14|0);
  // área técnica: tracejado dos lados e na frente; depois dele, a linha lateral
  const lt=Math.max(1,Math.round(H/130)); g.fillStyle='#eef3ee'; const yf=R(.945), yt=yG+R(.03), m=Math.min(W*.5-4,H*.62), xe=t=>W/2-m*(.8+.2*t); for (let t=0;t<1;t+=.012) if ((t*7|0)%2===0) for (const s of [0,1]){ const xx=xe(t), yy=yt+(yf-yt)*t; g.fillRect((s?W-xx:xx)|0,yy|0,lt+(t>.6?1:0),2); } for (let xx=xe(1);xx<W-xe(1);xx+=H*.075) g.fillRect(xx|0,yf,Math.round(H*.045),lt+1); g.fillRect(0,R(.985),W,H);
  const v=g.createRadialGradient(W/2,H*.55,H*.3,W/2,H*.55,Math.max(W,H)*.75); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(0,0,0,.42)'); g.fillStyle=v; g.fillRect(0,yL+hL+1,W,H); base={id,cv}; return cv; }
function pinta(){ const cv=$('#boneco'); if (!cv||!S) return; const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1)/2, W=Math.round(r.width*d), H=Math.round(r.height*d); if (!W||!H) return; if (cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } const t=S.t, g=cv.getContext('2d'), b=K.boneco(t.vis,mov?mov.p:'maos',S.ang,H*.405,mov?mov.q:.1), x=W>>1, y=Math.round(H*.905); g.drawImage(fundo(W,H,t.n.trim(),t.na,u.nomePais(iPais(t.na))),0,0); g.fillStyle='rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x+H*.03,y+H*.004,H*.15,H*.026,0,0,7); g.fill(); g.drawImage(b.cv,x-b.ox,y-b.oy); }
// arrastar gira; tocar muda de gesto
const GESTO=['cruzado','aponta','palmas','festa','grita','triste','ceu']; let ng=0;
function gesto(){ cancelAnimationFrame(giro); const p=GESTO[ng++%GESTO.length], t0=performance.now(), dur=QUIETO()?900:1700, f=t=>{ const k=(t-t0)/dur; if (!$('#boneco')||k>=1){ mov=null; pinta(); return; } mov={p,q:QUIETO()?.25:(k*(p==='palmas'?4:2))%1}; pinta(); giro=requestAnimationFrame(f); }; giro=requestAnimationFrame(f); }
function virar(){ cancelAnimationFrame(giro); mov=null; const a0=S.ang, t0=performance.now(), dur=QUIETO()?1:320, f=t=>{ const k=Math.min(1,(t-t0)/dur); S.ang=a0+Math.PI/2*k; pinta(); if (k<1) giro=requestAnimationFrame(f); }; giro=requestAnimationFrame(f); }
function ligaBoneco(){ const cv=$('#boneco'); if (!cv) return; let x0=null, a0=0, mexeu=false; cv.onpointerdown=e=>{ x0=e.clientX; a0=S.ang; mexeu=false; cv.setPointerCapture?.(e.pointerId); }; cv.onpointermove=e=>{ if (x0==null) return; const dx=e.clientX-x0; if (Math.abs(dx)>5) mexeu=true; if (mexeu){ cancelAnimationFrame(giro); mov=null; S.ang=a0-dx*.018; pinta(); } }; cv.onpointerup=()=>{ if (x0!=null&&!mexeu) gesto(); x0=null; }; cv.onpointercancel=()=>{ x0=null; }; if (self.ResizeObserver){ const o=new ResizeObserver(()=>{ if (!cv.isConnected) return o.disconnect(); pinta(); }); o.observe(cv); } document.fonts?.load('900 20px Archivo').then(()=>{ base={}; pinta(); }).catch(()=>{}); pinta(); }

// ---------- painéis ----------
const PALETA=[['14171c','Preto'],['26324a','Azul-marinho'],['4a4f57','Cinza-escuro'],['8a8f98','Cinza'],['c9ced3','Cinza-claro'],['f4f4f2','Branco'],['f1ead8','Creme'],['c9b48f','Bege'],['7a5a3c','Marrom'],['3f2d22','Café'],['6a1f2b','Vinho'],['c2202c','Vermelho'],['e8641b','Laranja'],['f2b51d','Amarelo'],['1f6b3c','Verde'],['7fb069','Verde-claro'],['1f3f7a','Azul'],['4a90d9','Azul-claro'],['5b3a8c','Roxo'],['e58aa8','Rosa']];
const PCAB=['17110e','3a2417','6b4423','b98a4a','55565a','d9d6cf','a33d1c'], PPEL=CORPO.PELE.map(c=>c.map(x=>x.toString(16).padStart(2,'0')).join(''));
const seg=(k,l,v,r)=>`<div class="seg" role="group" aria-label="${r}">${l.map(([i,n])=>`<button data-a="qset" data-k="${k}" data-v="${i}" aria-pressed="${String(i)===String(v)}">${n}</button>`).join('')}</div>`;
const bl=(t,h)=>`<section class="qb"><h3>${t}</h3>${h}</section>`;
const cor=(k,v,c,n,on)=>`<button class="cor" style="--x:#${c}" data-a="qset" data-k="${k}" data-v="${v}" aria-pressed="${on}" aria-label="${n}" title="${n}"></button>`;
const minis=(k,l,v,cl)=>`<div class="mns ${cl}">${l.map(([i,n])=>`<button data-a="qset" data-k="${k}" data-v="${i}" aria-pressed="${String(i)===String(v)}"><span class="mn" data-mini="${i}"></span>${n}</button>`).join('')}</div>`;
const PAINEL={
 perfil(t){ const ps=MC.D.paises.map((c,i)=>[c,u.nomePais(i)]).filter(x=>x[0][0]!=='x'&&x[0]!=='UL').sort((a,b)=>a[1].localeCompare(b[1],'pt')); return `<div class="qf"><label>Nome<input id="tecnico" data-q="n" maxlength="24" value="${esc(t.n)}" autocomplete="off" placeholder="Seu nome de treinador"></label><label>País<select id="qna" data-c="qna">${ps.map(([c,n])=>`<option value="${c}"${c===t.na?' selected':''}>${esc(n)}</option>`).join('')}</select></label><label><span>Idade: <b id="qid" class="nu">${t.id} anos</b></span><input type="range" min="25" max="80" value="${t.id}" data-q="id"></label></div>${bl('Ponto forte',`<p class="fra pq">Você começa com este curso no nível 2. Os outros dá para estudar durante a carreira.</p><div class="qr">${MC.VD.DOM.map(([k,n,x])=>`<button data-a="qset" data-k="pf" data-v="${k}" aria-pressed="${t.pf===k}"><b>${n}</b><span>${x}</span></button>`).join('')}</div>`)}`; },
 rosto(t){ const v=t.vis; return bl('Pele',`<div class="cores">${PPEL.map((c,i)=>cor('pe',i,c,'Tom '+(i+1),+v.pe===i)).join('')}</div>`)+bl('Formato do rosto',seg('fx',K.ROSTOS.map((n,i)=>[i,n]),+v.fx||0,'Formato do rosto'))+bl('Olhos',`<div class="cores">${ROSTO.OLHO.map((c,i)=>cor('ol',i,c.map(x=>x.toString(16).padStart(2,'0')).join(''),['Preto','Castanho escuro','Castanho','Verde','Azul','Cinza'][i],(+v.ol||0)===i)).join('')}</div>`)+bl('Sobrancelha',seg('so',K.SOBR.map((n,i)=>[i,n]),v.so??1,'Sobrancelha'))+bl('Barba',seg('ba',K.BARBAS,v.ba,'Barba'))+bl('Óculos',seg('oc',K.OCULOS.map((n,i)=>[i,n]),+v.oc||0,'Óculos'))+bl('Porte',seg('po',K.PORTES.map((p,i)=>[i,p[1]]),v.po??1,'Porte')); },
 cabelo(t){ const v=t.vis; return bl('Cor',`<div class="cores">${PCAB.map((c,i)=>cor('ca',i,c,K.CORCAB[i],+v.ca===i)).join('')}</div>`)+bl('Corte',minis('es',K.CABELOS,v.es,'cab'))+bl('Na cabeça',seg('bo',K.CHAPEUS.map((n,i)=>[i,n]),+v.bo||0,'Na cabeça')); },
 roupa(t){ const v=t.vis, cs=(K.TRAJES.find(x=>x[0]===v.tr)||K.TRAJES[0])[2].concat(+v.cc?[['c5','Cachecol']]:[]); if (!cs.some(c=>c[0]===S.cor)) S.cor=cs[0][0]; const at=v[S.cor]||K.PADRAO[S.cor], fora=!PALETA.some(p=>p[0]===at), kc=S.modo==='visual'&&!MC.naCopa()&&!MC.G.livre;
  return bl('Roupa',minis('tr',K.TRAJES.map(x=>[x[0],x[1]]),v.tr,'rou'))+bl('Cores',`<div class="seg" role="group" aria-label="Peça">${cs.map(([k,n])=>`<button data-a="qcor" data-v="${k}" aria-pressed="${k===S.cor}"><i class="pt" style="--x:#${v[k]||K.PADRAO[k]}"></i>${n}</button>`).join('')}</div><div class="cores">${PALETA.map(([c,n])=>cor(S.cor,c,c,n,c===at)).join('')}<label class="cor livre" style="--x:#${fora?at:'ffffff'}" aria-pressed="${fora}" title="Outra cor"><input type="color" data-q="cor" value="#${at}" aria-label="Outra cor"></label></div>${kc?'<button class="lk" data-a="qclube">Usar as cores do clube</button>':''}`)+bl('Acessórios',`<div class="seg" role="group" aria-label="Acessórios">${[['cc','Cachecol'],['cr','Crachá']].map(([k,n])=>`<button data-a="qset" data-k="${k}" data-v="${+v[k]?0:1}" aria-pressed="${!!+v[k]}">${n}</button>`).join('')}</div>`); }
};
// as miniaturas são desenhadas uma de cada vez, para a tela não travar
let nm=0;
function encheMinis(){ const id=++nm, l=[...document.querySelectorAll('[data-mini]')], v=S.t.vis, cab=S.sec==='cabelo'; const um=()=>{ if (id!==nm) return; const e=l.shift(); if (!e?.isConnected) return; const k=e.dataset.mini, o=cab?{...v,es:k,bo:0}:{...v,tr:k}; if (cab) e.innerHTML=`<img alt="" src="${K.retrato(o,'#0000')}">`; else { const b=K.boneco(o,'maos',1.35,62), c=document.createElement('canvas'); c.width=66; c.height=112; c.getContext('2d').drawImage(b.cv,33-b.ox,106-b.oy); e.replaceChildren(c); } setTimeout(um); }; um(); }
function painel(){ const e=$('#qop'); if (!e) return; e.innerHTML=PAINEL[S.sec](S.t); document.querySelectorAll('[data-a=qsec]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.sec)); encheMinis(); }
const secs=()=>[['perfil','Perfil'],['rosto','Rosto'],['cabelo','Cabelo'],['roupa','Roupa']].slice(S.t.real||S.modo==='visual'?1:0);
function criador(){ const l=secs(); if (!l.some(s=>s[0]===S.sec)) S.sec=l[0][0]; const t=S.t, ro=S.modo==='visual'?'Usar este visual':t.real?`Jogar com ${esc(t.real)}`:'Continuar';
  return `<div class="cria"><div class="cria-p"><canvas id="boneco" role="img" aria-label="Seu treinador na área técnica"></canvas><div class="qb2"><button data-a="qvira">Virar</button><button data-a="qsorte">Sortear</button></div><p class="qd">Arraste para girar, toque para ver um gesto</p></div><div class="cria-o"><div class="seg" role="group" aria-label="O que mudar">${l.map(([k,n])=>`<button data-a="qsec" data-v="${k}" aria-pressed="${k===S.sec}">${n}</button>`).join('')}</div><div id="qop"></div><div class="qfim"><button class="bt p cheio" data-a="qok">${ro}</button></div></div></div>`; }

// ---------- escolher um técnico real ----------
const FIL=[['dest','Destaques'],['br','Brasil'],['clu','Clubes'],['copa','Copas'],['todos','Todos']];
function achados(){ const q=chave(S.q||'').trim(), br=iPais('BR'), l=D.n.map((_,i)=>i).filter(i=>q.length>1?(chave(D.n[i])+' '+chave(u.nomePais(D.p[i]))+' '+chave(linha(i))+' '+chave(clube(i)?.n||'')).includes(q):S.f==='dest'?i<D.t.length:S.f==='br'?D.p[i]===br:S.f==='clu'?D.c[i]>=0:S.f==='copa'?nCopas(i).length:true); return l.sort((a,b)=>D.r[b]-D.r[a]||a-b); }
function cartoes(){ const e=$('#ltc'); if (!e) return; const l=achados(), n=S.lim; $('#ntc').textContent=l.length?`${l.length} técnico${l.length>1?'s':''}`:'Nenhum técnico com esse nome. Tente só uma parte dele.'; e.innerHTML=l.slice(0,n).map(i=>{ const c=clube(i); return `<button class="tcc" data-a="qver" data-v="${i}">${foto(i,60)}<span><b>${esc(D.n[i])}</b><span class="fra pq">${u.band(D.p[i])}${esc(linha(i))}${c&&i<D.t.length?`. Hoje ${esc(MC.art(c,'no'))}`:''}</span></span><i class="nu">${D.r[i]}</i></button>`; }).join(''); $('#qmais').hidden=l.length<=n; document.querySelectorAll('[data-a=qfil]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.f&&!S.q)); }
function existentes(){ return `<label>Buscar<input id="qbusca" data-q="busca" value="${esc(S.q||'')}" autocomplete="off" placeholder="Nome, país, clube ou ano da Copa"></label><div class="seg" role="group" aria-label="Mostrar">${FIL.map(([k,n])=>`<button data-a="qfil" data-v="${k}" aria-pressed="${k===S.f}">${n}</button>`).join('')}</div><div class="entre pq fra"><span id="ntc" role="status"></span><span>Reputação</span></div><div class="tcs" id="ltc"></div><button class="bt" id="qmais" data-a="qmais" style="justify-self:center">Mostrar mais</button>`; }
// as Copas que ele dirigiu, quando os elencos delas já estão abertos
function copasDe(ks){ const B=MC.MU.B, o=[]; if (B&&ks.length) for (const e of B.c) for (const t of e.t) if (t[2].some(k=>ks.includes(k))) o.push([e.a,t[0]]); return o; }
const pips=n=>`<span class="pips" role="img" aria-label="Nível ${n} de 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
function verTec(i){ const c=clube(i), f=forcas(i), vis=visReal(i), cp=copasDe(nCopas(i)), ano=MC.G?.ano||2027, id=ano-D.b[i];
  u.abrir(`<div class="dt">${foto(i,120)}<div><h2>${esc(D.n[i])}</h2><p class="fra">${u.band(D.p[i])}${esc(u.nomePais(D.p[i]))}, ${D.b[i]>0?id<78?id+' anos':'nascido em '+D.b[i]:''}</p><p>${esc(linha(i))}.</p></div>${u.X}</div><div class="tcd"><canvas id="figt" aria-hidden="true"></canvas><div><dl class="fic"><div><dt>Reputação</dt><dd>${D.r[i]}</dd></div>${D.f[i]>=0?`<div><dt>Esquema preferido</dt><dd>${FMS[D.f[i]]}</dd></div>`:''}${c?`<div><dt>Clube atual</dt><dd>${esc(c.n)}</dd></div>`:''}</dl><h3>Pontos fortes</h3><ul class="pfs">${MC.VD.DOM.filter(d=>f[d[0]]).map(d=>`<li>${d[1]} ${pips(f[d[0]])}</li>`).join('')}</ul></div></div>${cp.length?`<p><b>Copas:</b> ${cp.map(([a,s])=>`${a} (${esc(MC.MU.nac(s,a)[0])})`).join(', ')}.</p>`:''}<div class="lin"><button class="bt p" data-a="qser" data-v="${i}">Jogar com ${esc(D.n[i])}</button><button class="bt" data-a="qroupa" data-v="${i}">Mudar o visual antes</button></div><p class="fra pq">Reputação e pontos fortes são contas do próprio jogo.</p>${credito(i)}`);
  const cv=$('#figt'); if (cv) K.pinta(cv,vis,'cruzado',1.35); }

// ---------- a tela ----------
function pagina(){ const vis=S.modo==='visual', ed=S.t.real&&S.aba==='criar', tit=vis?`Visual de ${esc(S.t.n)}`:ed?`Visual de ${esc(S.t.real)}`:'Quem é o técnico?', re=S.aba==='real';
  app.innerHTML=`<header class="topo"><div class="entre"><h1>${tit}</h1><button class="bt" data-a="qvolta">Voltar</button></div></header><main class="pag quem">${vis||ed?'':`<div class="seg gr" role="group" aria-label="Técnico">${[['criar','Criar o meu'],['real','Escolher um existente']].map(([k,n])=>`<button data-a="qaba" data-v="${k}" aria-pressed="${k===S.aba}">${n}</button>`).join('')}</div>`}${re?existentes():criador()}</main>`;
  if (re) cartoes(); else { painel(); ligaBoneco(); } }
async function tQuem(modo){ u.tela='quem'; u.normal(); if (!MC.G||MC.G.eu||MC.G.ultra||MC.naCopa()) MC.preparar(); const t=S&&S.modo!=='visual'?S.t:guardado()||novo(); S={modo,t,aba:t.real?'real':'criar',sec:'perfil',cor:'c1',f:'dest',q:'',lim:36,ang:1.35}; if (t.real&&!D){ app.innerHTML='<header class="topo"><h1>Quem é o técnico?</h1></header><main class="pag"><p class="fra">Abrindo os técnicos…</p></main>'; await dados(); if (u.tela!=='quem') return; } if (t.real&&acha(t.real)<0){ S.t={...novo(),n:ler('tec')||''}; S.aba='criar'; } if (modo==='copa') u.TM.dados().catch(()=>{}); pagina(); scrollTo(0,0); dados(); }
// mudar o visual com a carreira em andamento
function tVisual(){ const e=MC.G.eu; S={modo:'visual',t:{n:e.n,na:MC.D.paises[e.na]||'BR',id:42,vis:{...K.PADRAO,...visEu(e)},real:null},aba:'criar',sec:'roupa',cor:'c1',ang:1.35}; u.pararCal(); u.tela='quem'; pagina(); scrollTo(0,0); }
function guardar(){ const t=S.t; gravar('tecnico',JSON.stringify(t)); gravar('tec',t.real||t.n.trim()||'Professor'); }
function seguir(){ const t=S.t; if (!t.real&&!t.n.trim()) t.n='Professor'; guardar(); nm++; cancelAnimationFrame(giro); mov=null; if (S.modo==='copa') return u.TM.tCopas(); if (S.modo==='ultra') return u.ultraliga(); u.ui={}; MC.preparar(); u.tEscolher(); scrollTo(0,0); }
const ALE=n=>Math.random()*n|0;
function sortear(){ const v=S.t.vis, P=PALETA.map(p=>p[0]), tr=K.TRAJES[ALE(K.TRAJES.length)][0], ri=S.t.real||S.modo==='visual'&&MC.G.eu.rl; Object.assign(v,{tr,c1:P[ALE(P.length)],c2:P[[5,5,6,4,0,17][ALE(6)]],c3:P[ALE(P.length)],c4:P[[0,1,2,7,8][ALE(5)]],c5:P[ALE(P.length)],cc:ALE(6)?0:1,cr:ALE(5)?0:1}); if (!ri) Object.assign(v,{pe:ALE(6),ca:ALE(7),es:K.CABELOS[ALE(K.CABELOS.length)][0],ba:K.BARBAS[ALE(K.BARBAS.length)][0],fx:ALE(K.ROSTOS.length),so:ALE(3),ol:ALE(ROSTO.OLHO.length),oc:ALE(4)?0:1+ALE(2),bo:ALE(4)?0:1+ALE(3),po:ALE(3)}); painel(); pinta(); }

// faixa com o técnico escolhido, na lista de clubes e na de Copas
function faixa(){ const a=atual(), i=a.rl?acha(a.n):-1, c=i>=0?clube(i):null; return `<div class="qfx">${i>=0?foto(i,52):img(a.vis,52)}<span><b>${esc(a.n)}</b><span class="fra pq">${i>=0?`Reputação ${a.rep}`:`${u.band(a.na)}${esc(u.nomePais(a.na))}`}</span></span>${c&&u.tela==='escolher'?`<button class="bt p" data-a="previa" data-v="${c.i}">Dirigir ${esc(MC.art(c,'o'))}</button>`:''}<button class="bt" data-a="quem" data-v="${u.tela==='escolher'?'carreira':u.tela==='ultra'?'ultra':'copa'}">Trocar técnico</button></div>`; }
// na lista de Copas: atalhos para as que o técnico escolhido dirigiu
function minhas(){ const a=atual(), l=a.copas?copasDe(a.copas):[]; return l.length?`<section><h2>As Copas de ${esc(a.n)}</h2><div class="lin" style="margin-top:10px">${l.map(([y,s])=>`<button class="bt" data-a="qcopa" data-v="${y}" data-s="${s}">${u.TM.bd(s,y)}${esc(MC.MU.nac(s,y)[0])} ${y}</button>`).join('')}</div></section>`:''; }
const minhaSel=y=>{ const a=atual(); return a.copas?copasDe(a.copas).filter(c=>c[0]===y).map(c=>c[1]):[]; };

const acoes={
 quem:v=>tQuem(v), qaba:v=>{ S.aba=v; if (v==='criar'&&S.t.real) S.t={...novo(),n:ler('tec')===S.t.real?'':ler('tec')||''}; if (v==='real'&&!D){ dados().then(()=>{ if (u.tela==='quem'&&S.aba==='real') D?pagina():u.aviso('Os técnicos não carregaram. Verifique a internet.'); }); app.querySelector('.quem').innerHTML='<p class="fra">Abrindo os técnicos…</p>'; return; } pagina(); },
 qsec:v=>{ S.sec=v; painel(); }, qcor:v=>{ S.cor=v; painel(); }, qvira:virar, qsorte:sortear,
 qset:(v,d)=>{ const k=d.k; if (k==='pf') S.t.pf=v; else S.t.vis[k]=/^(c\d|tr)$/.test(k)?v:+v; const y=scrollY; painel(); scrollTo(0,y); $(`[data-k="${k}"][data-v="${v}"]`)?.focus({preventScroll:true}); pinta(); },
 qclube:()=>{ const c=MC.meu(), k=UNI.kit(c,MC.G.ano,0), v=S.t.vis; Object.assign(v,{c1:k.a,c2:k.b===k.a?'f4f4f2':k.b,c5:k.a}); painel(); pinta(); },
 qfil:v=>{ S.f=v; S.q=''; S.lim=36; $('#qbusca').value=''; cartoes(); }, qmais:()=>{ S.lim+=48; cartoes(); }, qver:v=>verTec(+v),
 qser:v=>{ const i=+v; u.fechar(); S.t={n:D.n[i],na:MC.D.paises[D.p[i]],id:42,vis:visReal(i),pf:'tatica',real:D.n[i]}; seguir(); },
 qroupa:v=>{ const i=+v; u.fechar(); S.t={n:D.n[i],na:MC.D.paises[D.p[i]],id:42,vis:{...K.PADRAO,...visReal(i)},pf:'tatica',real:D.n[i]}; S.aba='criar'; S.sec='roupa'; pagina(); scrollTo(0,0); },
 qvolta:()=>{ nm++; cancelAnimationFrame(giro); mov=null; if (S.modo==='visual'){ S=null; u.ui.cb='car'; return u.ir('clube'); } if (S.t.real&&S.aba==='criar'){ S.aba='real'; return pagina(); } u.tInicio(); scrollTo(0,0); },
 qok:()=>{ if (S.modo!=='visual') return seguir(); MC.G.eu.vis={...S.t.vis}; const cr=MC.SL.car(); if (cr&&cr!==MC.G&&cr.eu) cr.eu.vis={...S.t.vis}; nm++; cancelAnimationFrame(giro); mov=null; S=null; u.aviso('Visual novo guardado.'); u.ui.cb='car'; u.ir('clube'); u.salvar(); },
 qcopa:(v,d)=>{ u.TM.tEdicao(+v); const i=MC.G.C.findIndex(c=>c.sg===d.s); if (i>=0) u.TM.previaSel(i); }, visual:()=>tVisual(), carreira:()=>{ u.ui.cb='car'; u.ir('clube'); }
};
// campos que mudam a cada letra ou movimento
let te=0;
function digita(e){ const k=e.dataset.q, v=e.value; if (!S) return; if (k==='n'){ S.t.n=v; clearTimeout(te); te=setTimeout(pinta,60); } else if (k==='id'){ S.t.id=+v; $('#qid').textContent=v+' anos'; } else if (k==='cor'){ S.t.vis[S.cor]=v.slice(1); e.parentNode.style.setProperty('--x',v); clearTimeout(te); te=setTimeout(pinta,40); } else if (k==='busca'){ S.q=v; S.lim=36; clearTimeout(te); te=setTimeout(cartoes,120); } }
return {dados,atual,fotoEu,visEu,visualDe,visDe,tQuem,tVisual,faixa,minhas,minhaSel,acoes,digita,lerCr,muda:{qna:v=>{ S.t.na=v; pinta(); }}};
};
