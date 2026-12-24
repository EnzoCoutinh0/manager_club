// Cerimônia do sorteio: um globo de vidro com as bolinhas de cada pote, a bolinha que se abre e o nome que voa para o grupo.
// Não sorteia nada: recebe o resultado pronto e o revela na ordem em que as bolas sairiam. Serve para grupos, fase de liga e mata-mata.
'use strict';
const SORTEIO=(()=>{
const {min,max,abs,hypot,sin,cos,PI,round,floor,random}=Math, cl=(v,a,b)=>v<a?a:v>b?b:v, suave=x=>{ x=cl(x,0,1); return x*x*(3-2*x); }, sai=x=>1-(1-cl(x,0,1))**3, mis=(a,b,t)=>a+(b-a)*t;
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// cores das bolinhas: uma para cada pote
const COR=[['#ffd21f','#b98a00'],['#f4f6f3','#9aa6a0'],['#3aa0ff','#0f5aa8'],['#ff5b4a','#a3221a']];
let x=null, d=null, cv=null, g=null, passos=[], n=0, t=0, vel=1, raf=0, ult=0, bolas=[], pote=-1, acabou=false, alvos=[], caixa=null, dpr=1, W=0, H=0;

// ---------- o que mostrar ----------
// o: {titulo, sub, icone, cor, tipo:'grupos'|'liga'|'pares', quadros:[{t: título, l:[{nome,sigla,esc,extra,meu,pote,gente: extra é o nome de quem joga}]}], potes:[nomes], cheio(pote): quantas bolas há no globo quando nem todas são reveladas, eu: {nome,esc} na fase de liga, fecho(): html do fim, som(k), fim()}
// a ordem das bolas: nos grupos, um pote inteiro de cada vez; no mata-mata, um confronto de cada vez
function ordena(){ const l=[]; if (x.tipo==='pares') x.quadros.forEach((q,i)=>q.l.forEach((c,k)=>l.push({c,q:i,k}))); else { const m=max(...x.quadros.map(q=>q.l.length)); if (x.tipo==='liga') x.quadros.forEach((q,i)=>q.l.forEach((c,k)=>l.push({c,q:i,k}))); else for (let k=0;k<m;k++) x.quadros.forEach((q,i)=>q.l[k]&&l.push({c:q.l[k],q:i,k})); }
  const nossa=x.quadros.map(q=>q.l.some(c=>c.meu)); l.forEach(s=>{ s.p=s.c.pote??s.k; s.n=s.c.meu?2.5:x.tipo==='liga'?1.75:nossa[s.q]&&l.some(z=>z.q===s.q&&z.c.meu&&l.indexOf(z)<l.indexOf(s))?1.7:x.tipo==='pares'?1.05:.98; }); return l; }
const linha=c=>`<i class="sre">${c.esc||''}</i><span class="srn">${c.nome}</span><span class="src" title="${c.nome}">${c.sigla||c.nome}</span>${c.extra?`<small${c.gente?' class="ge"':''}>${c.extra}</small>`:''}`;
const bot=(s,t,p,m='')=>`<button class="bt" type="button" data-s="${s}" aria-label="${t}" title="${t}"${m}><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg><span>${t}</span></button>`;
function abre(o){ fecha(); x=o; passos=ordena(); n=0; t=-.8; vel=1; pote=-1; acabou=false; d=document.createElement('dialog'); d.className='srt '+o.tipo+(o.quadros.length>8?' doze':''); d.setAttribute('aria-label',`${o.titulo}, ${o.sub}`); if (o.cor) d.style.setProperty('--ps',o.cor);
  d.innerHTML=`<header>${o.icone||''}<div><h2>${o.titulo}</h2><p>${o.sub}</p></div><div class="lin">${bot('vel','Mais rápido','M3 5l8 7-8 7zM12 5l8 7-8 7z',' aria-pressed="false"')}${bot('fim','Ir para o fim','M4 5l10 7-10 7zM16 5h3v14h-3z')}${bot('sai','Fechar','M5.600 4.200 12 10.600l6.400-6.400 1.400 1.400L13.400 12l6.400 6.400-1.400 1.400L12 13.400l-6.400 6.400-1.400-1.400L10.600 12 4.200 5.600z')}</div></header>
  <section class="srb"><canvas aria-hidden="true"></canvas><p class="srp"></p><div class="srq" aria-hidden="true"><i></i><i></i><p></p></div><p class="srd" aria-live="polite"></p></section>
  <section class="srg" style="--ng:${o.quadros.length}">${o.quadros.map(q=>`<section${q.l.some(c=>c.meu)||q.eu?' class="noss"':''}><h3>${q.t}</h3><ol>${q.l.map(()=>'<li></li>').join('')}</ol></section>`).join('')}</section>`;
  document.body.append(d); d.addEventListener('click',e=>{ const b=e.target.closest('[data-s]')?.dataset.s; if (b==='sai') fecha(1); else if (b==='fim') tudo(); else if (b==='vel'){ vel=vel>1?1:3.2; const z=d.querySelector('[data-s=vel]'); z.setAttribute('aria-pressed',vel>1); } }); d.addEventListener('cancel',e=>{ e.preventDefault(); fecha(1); });
  d.showModal(); x.som?.('liga'); d.querySelector('[data-s=vel]').focus({preventScroll:true}); alvos=[...d.querySelectorAll('.srg section')].map(s=>[...s.querySelectorAll('li')]); caixa=d.querySelector('.srq'); cv=d.querySelector('canvas'); g=cv.getContext('2d'); mede(); addEventListener('resize',mede); ult=performance.now(); raf=requestAnimationFrame(quadro); }
function fecha(avisa){ cancelAnimationFrame(raf); removeEventListener('resize',mede); const f=x?.fim; x?.som?.('fim'); d?.remove(); d=x=cv=g=caixa=null; bolas=[]; if (avisa) f?.(); }
function mede(){ if (!d) return; const r=cv.parentElement.getBoundingClientRect(); dpr=min(2,devicePixelRatio||1); W=r.width; H=r.height; cv.width=max(1,round(W*dpr)); cv.height=max(1,round(H*dpr)); const s=d.querySelector('.srg section'), w=s?.getBoundingClientRect().width||200; d.classList.toggle('cod',w<186); pinta(); }

// ---------- o globo ----------
const globo=()=>{ const R=min(W*.33,H*(H<360?.21:.255)); return {R,x:W/2,y:H-R*1.36-42}; }, tam=()=>cl(H/440,.56,1); // no celular tudo encolhe junto
function enche(p){ pote=p; const {R}=globo(), q=max(passos.slice(n).filter(s=>s.p===p).length,x.cheio?.(p)||0), r=min(.2,.62/Math.sqrt(max(4,q))); bolas=Array.from({length:q},(_,i)=>({x:(random()-.5)*1.1,y:-1.1-i*.16,vx:0,vy:0,r,a:random()*7})); d.querySelector('.srp').textContent=x.potes?.[p]??`Pote ${p+1}`; if (calmo()) for (let i=0;i<220;i++) mexe(1/60,0); return R; }
// as bolinhas batem umas nas outras e no vidro
function mexe(dt,forca){ for (const b of bolas){ b.vy+=5.2*dt; if (forca){ b.vx+=(random()-.5)*forca*dt; b.vy-=random()*forca*.62*dt; } b.vx*=1-1.1*dt; b.vy*=1-1.1*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.a+=b.vx*dt*4; }
  for (let k=0;k<3;k++){ for (let i=0;i<bolas.length;i++) for (let j=i+1;j<bolas.length;j++){ const a=bolas[i], b=bolas[j], dx=b.x-a.x, dy=b.y-a.y, m=a.r+b.r, h=hypot(dx,dy)||.001; if (h>=m) continue; const u=dx/h, v=dy/h, p=(m-h)/2; a.x-=u*p; a.y-=v*p; b.x+=u*p; b.y+=v*p; const q=((b.vx-a.vx)*u+(b.vy-a.vy)*v)*.8; if (q<0){ a.vx+=q*u; a.vy+=q*v; b.vx-=q*u; b.vy-=q*v; } }
    for (const b of bolas){ const h=hypot(b.x,b.y), m=.93-b.r; if (h>m&&(b.y>-.55||h<1.2&&b.y>-.8)){ const u=b.x/h, v=b.y/h; b.x=u*m; b.y=v*m; const q=b.vx*u+b.vy*v; if (q>0){ b.vx-=1.4*q*u; b.vy-=1.4*q*v; } } else if (b.y<=-.55) b.x=cl(b.x,-.5,.5); } } }
function esfera(X,Y,r,c,a){ const z=g.createRadialGradient(X-r*.35,Y-r*.42,r*.08,X,Y,r); z.addColorStop(0,'#fff'); z.addColorStop(.28,c[0]); z.addColorStop(1,c[1]); g.fillStyle=z; g.beginPath(); g.arc(X,Y,r,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,.28)'; g.lineWidth=max(.8,r*.07); g.beginPath(); g.ellipse(X,Y,r*.97,r*.3,a,0,PI); g.stroke(); }
function pinta(){ if (!g) return; const {R,x:X,y:Y}=globo(); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
  // mesa e pé
  const b=Y+R*1.02; g.fillStyle='rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(X,b+R*.3,R*.98,R*.13,0,0,7); g.fill(); const p=g.createLinearGradient(X-R*.5,0,X+R*.5,0); p.addColorStop(0,'#5d6b66'); p.addColorStop(.35,'#e8efec'); p.addColorStop(.6,'#8d9b96'); p.addColorStop(1,'#4c5955'); g.fillStyle=p; g.beginPath(); g.moveTo(X-R*.24,Y+R*.93); g.lineTo(X+R*.24,Y+R*.93); g.lineTo(X+R*.52,b+R*.3); g.lineTo(X-R*.52,b+R*.3); g.closePath(); g.fill();
  const f=g.createRadialGradient(X,Y-R*.2,R*.2,X,Y,R); f.addColorStop(0,'rgba(255,255,255,.05)'); f.addColorStop(.82,'rgba(255,255,255,.1)'); f.addColorStop(1,'rgba(255,255,255,.26)'); g.fillStyle=f; g.beginPath(); g.arc(X,Y,R,0,7); g.fill();
  const c=COR[max(0,pote)%COR.length]; for (const o of bolas.slice().sort((a,b)=>a.y-b.y)) esfera(X+o.x*R,Y+o.y*R,o.r*R,c,o.a);
  // vidro: borda, boca e reflexos
  g.strokeStyle='rgba(255,255,255,.5)'; g.lineWidth=2; g.beginPath(); g.arc(X,Y,R,-PI*.31,PI*1.31); g.stroke(); g.beginPath(); g.ellipse(X,Y-R*.827,R*.562,R*.1,0,0,7); g.stroke(); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=max(2,R*.05); g.lineCap='round'; g.beginPath(); g.arc(X,Y,R*.84,PI*.86,PI*1.2); g.stroke(); g.lineWidth=max(1,R*.026); g.beginPath(); g.arc(X,Y,R*.86,PI*.2,PI*.34); g.stroke(); }

// ---------- o andamento ----------
const DU=s=>s.n/vel;
function poe(s,vivo){ const li=alvos[s.q][s.k]; if (!li||li.classList.contains('ok')) return; li.innerHTML=linha(s.c); li.className='ok'+(s.c.meu?' meu':'')+(vivo&&!calmo()?' novo':''); }
// se o quadro não cabe na tela, o grupo da vez entra na vista
function rola(q){ const b=d.querySelector('.srg'), s=b.children[q]; if (!s||b.scrollHeight<=b.clientHeight+1) return; const r=b.getBoundingClientRect(), z=s.getBoundingClientRect(); if (z.top<r.top) b.scrollTop-=r.top-z.top+4; else if (z.bottom>r.bottom) b.scrollTop+=z.bottom-r.bottom+6; }
const frase=s=>x.frase?x.frase(s.c,x.quadros[s.q],s.k):`${s.c.nome}: ${x.quadros[s.q].t}`;
function tudo(){ if (!x) return; for (const s of passos.slice(n)) poe(s,0); n=passos.length; bolas=[]; fecho(); }
function fecho(){ if (acabou) return; acabou=true; caixa.style.opacity=0; d.classList.add('fim'); for (const b of d.querySelectorAll('[data-s=vel],[data-s=fim]')) b.hidden=true; const f=x.fecho?.(), b=d.querySelector('.srb'), s=d.querySelector('[data-s=sai]'); s.classList.add('p'); d.querySelector('.srp').textContent=''; d.querySelector('.srd').textContent=''; if (f){ const e=document.createElement('div'); e.className='srf'; e.innerHTML=f; b.append(e); } s.focus({preventScroll:true}); d.querySelectorAll('.vez').forEach(e=>e.classList.remove('vez')); const nos=x.quadros.findIndex(q=>q.l.some(c=>c.meu)); d.querySelector('.srg').scrollTop=0; if (nos>=0) rola(nos); pinta(); }
function quadro(agora){ if (!d) return; raf=requestAnimationFrame(quadro); const dt=min(.05,(agora-ult)/1000||0); ult=agora; if (acabou||document.hidden) return; passo(dt); }
function passo(dt){ const s=passos[n]; if (!s) return fecho(); if (s.p!==pote) enche(s.p); t+=dt; const D=DU(s), u=t/D, parado=calmo(); if (!parado) mexe(min(dt*max(1,vel*.6),.033),u>0&&u<.24?46:0); pinta(); const {R,x:X,y:Y}=globo(), topo=Y-R*.85, meio=max(H*.2,min(topo*.52,H*.3)), K=tam();
  if (u>.22&&!s.saiu){ s.saiu=1; x.som?.('bola'); bolas.splice(floor(random()*bolas.length),1); d.querySelector('.srd').textContent=''; caixa.querySelector('p').innerHTML=`${s.c.esc||''}<b>${s.c.nome}</b>`; caixa.style.setProperty('--cb',COR[s.p%COR.length][0]); caixa.style.setProperty('--cs',COR[s.p%COR.length][1]); caixa.classList.toggle('meu',!!s.c.meu); } if (u>.5&&!s.dito){ s.dito=1; x.som?.(s.c.meu?'nosso':'abre'); d.querySelector('.srd').textContent=frase(s); d.querySelectorAll('.srg section').forEach((e,i)=>e.classList.toggle('vez',i===s.q)); rola(s.q); }
  // sobe, abre em duas metades e o papel voa para o lugar dele
  const sobe=sai((u-.22)/.2), abreK=suave((u-.42)/.13), voa=suave((u-.84)/.16); if (u<.22) caixa.style.opacity=0; else if (parado){ caixa.style.opacity=1; caixa.style.transform=`translate(${X}px,${meio}px) scale(${K})`; caixa.style.setProperty('--ab',1); } else { let px=X, py=mis(topo,meio,sobe), e=mis(.45,1,sobe)*K; if (voa>0){ const li=alvos[s.q][s.k]?.getBoundingClientRect(), o=cv.getBoundingClientRect(); if (li){ px=mis(px,li.left+li.width/2-o.left,voa); py=mis(py,li.top+li.height/2-o.top,voa); e=mis(K,.5,voa); } } caixa.style.opacity=voa>.86?1-(voa-.86)/.14:1; caixa.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${e.toFixed(3)})`; caixa.style.setProperty('--ab',abreK.toFixed(3)); caixa.style.setProperty('--so',(1-voa).toFixed(2)); }
  if (t>=D){ poe(s,1); t-=D; n++; caixa.style.opacity=0; if (passos[n]?.p!==s.p&&passos[n]) t=-.8/vel; if (!passos[n]) t=-.5; } }
return {abre,fecha,tudo,get on(){ return !!d; },get n(){ return n; },get total(){ return passos.length; },
  // para os testes: vai até a bola k, no instante u dela, sem relógio
  em(k,u){ cancelAnimationFrame(raf); while (n<k&&passos[n]){ if (passos[n].p!==pote) enche(passos[n].p); poe(passos[n],0); bolas.pop(); n++; } t=0; if (passos[n]&&passos[n].p!==pote) enche(passos[n].p); for (let i=0;i<150;i++) mexe(1/60,0); const D=passos[n]?DU(passos[n]):1; for (let i=0;i<40&&passos[n];i++) passo(D*u/40); }};
})();
if (typeof module!=='undefined') module.exports=SORTEIO;
