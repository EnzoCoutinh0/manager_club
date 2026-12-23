// Aparência de cada jogador: a leitura da foto (pele, corte, cor do cabelo e barba), o retrato desenhado de quem
// não tem foto livre, a foto que a própria pessoa coloca e o editor. O boneco da partida usa a mesma aparência.
'use strict';
const APARENCIA = u => {
const {MC,$,esc,C,P,UNI,ler,gravar,idbOp,aviso,abrir}=u;
let LK='', LC='', LU='', NAC={}, KN={}, KE={}, ALT='', HC='', HU='', NUM=null, ed=null, imp=null;
const meus=(()=>{ try{ return JSON.parse(ler('caras')||'{}')||{}; }catch{ return {}; } })(), mf=new Set(), url=new Map(), img=new Map(); let guarda=new WeakMap();
// a mesma pessoa vale em qualquer modo de jogo: a chave é o nome com o ano de nascimento
const nasceu=p=>p.nr||p.by||0, chave=p=>u.norm(String(p.n))+'|'+(nasceu(p)||'');
function dados(fotos,caras){ if (fotos){ LK=fotos.l||''; ALT=fotos.h||''; } if (caras){ LC=caras.c||''; LU=caras.u||''; NAC=caras.n||{}; KN=caras.k||{}; KE=caras.e||{}; HC=caras.hc||''; HU=caras.hu||''; } guarda=new WeakMap(); }

// ---------- como a pessoa é ----------
const lido=(t,p)=>{ const n=parseInt(t[4]||'6',36)||0; return ROSTO.detalhes({pe:+t[0],es:parseInt(t[1],36)-10,ca:+t[2],ba:+t[3],fx:n%6,so:Math.floor(n/6)%3,fa:n>17?t[4]<'a'?1:2:0},p.n); };
// o craque da carreira de jogador leva a aparência na própria carreira. Depois que ele para, ela fica em G.jgf
const doCraque=p=>{ const g=MC.G, j=g?.jg&&p&&g.P[g.jg.p]===p?g.jg:g?.jgf&&p&&g.P[g.jgf.p]===p&&g.jgf.n===p.n?g.jgf:null; return j?.v?j:null; };
// a aparência montada no criador: o que a pessoa escolheu (olhos e nariz também) vale sobre o que sairia do nome
const montada=(v,n)=>{ const r=ROSTO.detalhes({...v,cb:undefined},n); for (const k of ['ol','nz','bo','id']) if (v[k]!=null) r[k]=v[k]; return r; };
const PELE5=[1,3,4,6,7], CAB4=[0,1,2,4], ANTIGO=[0,22,8,19,0,2,22,10];
const mundoReal=p=>!(p.y||p.pi!=null||p.i<0||MC.D.ultra);
function sorteada(p){ const c=MC.D.paises[p.na], s=NAC[c]||(c?.[0]==='x'?NAC.IT:'')||'', q=ROSTO.semente('a'+p.n), l=[]; for (let k=0;k<s.length;k+=4) l.push(s.substr(k,4)); let v;
  if (p.tn!=null){ const pe=PELE5[Math.floor(p.tn/10)]??2, m=l.filter(t=>Math.abs(+t[0]-pe)<2); v=ROSTO.sorteio(p.n,m); v.pe=pe; v.ca=pe>4?0:CAB4[p.tn%10]??0; } else v=ROSTO.sorteio(p.n,l);
  const by=nasceu(p); if (by&&by<1966){ v.es=ANTIGO[q(8)]; v.ba=by<1935?(q(9)?0:4):[0,0,0,1,4,0][q(6)]; v.fa=0; if (v.ca>4&&v.ca<8) v.ca=2; } else if (p.y&&v.ba>1) v.ba=q(3)?0:1; delete v.cb; return ROSTO.detalhes(v,p.n); }
// um rosto comum em um país, para o criador de jogador
const doPais=(n,na)=>{ const s=NAC[MC.D.paises[na]]||'', l=[]; for (let k=0;k<s.length;k+=4) l.push(s.substr(k,4)); return ROSTO.sorteio(n,l); };
// altura de verdade quando se sabe; senão, uma comum para a posição
function altura(p){ const cq=doCraque(p); if (cq?.alt) return cq.alt; const a=(p.ui!=null?HU.charCodeAt(p.ui):p.pi>=0?HC.charCodeAt(p.pi):p.oa?HU.charCodeAt(p.i):mundoReal(p)?ALT.charCodeAt(p.fj??p.i):0)-48; if (a>0&&a<70) return 150+a; const q=ROSTO.semente('h'+p.n), s=p.p?.[0]??6; return s===0?186+q(10):s===2?182+q(11):s===11?178+q(14):171+q(15); }
// quem mudou de visual ao longo da carreira aparece como era naquela Copa ou naquele time histórico
const naEpoca=p=>{ const a=p.oa||(p.pi!=null?p.ce:0), l=a&&KE[chave(p)]; return l&&l.find(x=>a<=x[0])?.[1]; };
function look(p){ let v=guarda.get(p); if (v) return v; const cq=doCraque(p), m=meus[chave(p)], ep=m?null:naEpoca(p);
  if (cq) v=montada(cq.v,p.n); else if (m) v=ROSTO.detalhes({...m},p.n); else if (ep) v=lido(ep,p); else { const n=p.fc==null?u.nFoto(p):null, t=p.fc>=u.FUL?LU.substr((p.fc-u.FUL)*5,5):p.fc!=null?LC.substr(p.fc*5,5):n!=null?LK.substr(n*5,5):''; v=t.length===5&&t[0]!=='-'?lido(t,p):KN[chave(p)]?lido(KN[chave(p)],p):sorteada(p); }
  v.al=altura(p); guarda.set(p,v); return v; }

// ---------- retrato desenhado ----------
const cvs=document.createElement('canvas');
function desenho(v,k,o,perto){ const q=[perto?1:0,v.pe,v.ca,v.es,v.ba,v.ol,v.so,v.fx,v.nz,v.bo,v.fa||0,v.oc||0,v.cb??'',v.id,k.a,k.b,k.des||0,o?.fundo||'',o?.limpo?1:0].join(); let s=img.get(q); if (s) return s;
  const T=ROSTO.T, f=ROSTO.desenha(v,k,o), g=cvs.getContext('2d'), L=perto?Math.round(T*.74):T, z=perto?1:2, W=L*z, x0=(T-L)>>1, y0=perto?Math.round(T*.07):0; cvs.width=cvs.height=W; const d=g.createImageData(W,W), a=new Uint32Array(d.data.buffer); for (let y=0;y<W;y++) for (let x=0;x<W;x++) a[y*W+x]=f[(y0+(y/z|0))*T+x0+(x/z|0)]; g.putImageData(d,0,0); s=cvs.toDataURL();
  if (img.size>1200) for (const c of img.keys()){ img.delete(c); if (img.size<900) break; } img.set(q,s); return s; }
const camisaDe=p=>{ const c=p.c>=0?C(p.c):null; return p.i<0?{a:'2b303a',b:'e8e8e2'}:c?p.p?.[0]===0?UNI.goleiro(c,u.anoK(),UNI.kit(c,u.anoK(),0).a):UNI.kit(c,u.anoK(),0):{a:'8a968f',b:'5d6963'}; };
// torcedor inventado: gente do país do clube, com a camisa dele. q: {n nome, m mulher, v mais velho, s semente}
const MULHER=[4,12,11,9,17,4,12,11];
function torcedor(q,na,c,w=46){ const s=NAC[MC.D.paises[na]]||'', l=[], z=ROSTO.semente('v'+q.n+q.s); for (let k=0;k<s.length;k+=4) l.push(s.substr(k,4)); const v=ROSTO.sorteio('t'+q.n+q.s,l); v.fa=0;
  if (q.m){ v.ba=0; v.es=v.pe>4&&z(3)?[15,16,5,9][z(4)]:MULHER[z(8)]; v.fx=[4,2,0][z(3)]; v.so=0; v.nz=0; } if (q.v){ v.ca=z(3)?6:7; v.oc=z(3)?1:0; if (!q.m){ v.es=[0,19,10,22,7][z(5)]; v.ba=[0,4,3,6][z(4)]; } } else if (!z(4)) v.oc=z(2)+1; delete v.cb;
  return `<img class="foto fdes" width="${w}" height="${w}" alt="" src="${desenho(v,UNI.kit(c,u.anoK(),0),undefined,true)}">`; }
const retrato=(p,w)=>`<img class="foto fdes" width="${w}" height="${w}" alt="" src="${desenho(look(p),camisaDe(p),undefined,w<70)}">`;

// ---------- fotos colocadas pela pessoa: ficam só neste aparelho ----------
const VAZIA='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
async function iniciar(){ try{ for (const k of await idbOp('readonly',s=>s.getAllKeys(IDBKeyRange.bound('foto:','foto;')))) mf.add(k.slice(5)); }catch{} }
function pede(k){ url.set(k,''); idbOp('readonly',s=>s.get('foto:'+k)).then(v=>{ if (!v) return mf.delete(k); url.set(k,v); if (url.size>700) for (const c of url.keys()){ if (c!==k) url.delete(c); if (url.size<500) break; } document.querySelectorAll('img[data-mf]').forEach(e=>{ if (e.dataset.mf===k) e.src=v; }); }).catch(()=>{}); }
function minha(p,w){ if (!mf.size) return ''; const k=chave(p); if (!mf.has(k)) return ''; if (!url.has(k)) pede(k); return `<img class="foto fmin" data-mf="${esc(k)}" width="${w}" height="${w}" alt="" src="${url.get(k)||VAZIA}">`; }
const LADO=160;
async function reduz(f){ const b=await createImageBitmap(f), s=Math.min(b.width,b.height), c=document.createElement('canvas'); c.width=c.height=LADO; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(b,(b.width-s)/2,b.height>b.width?(b.height-s)*.12:0,s,s,0,0,LADO,LADO); b.close?.(); const w=c.toDataURL('image/webp',.84); return w.startsWith('data:image/webp')?w:c.toDataURL('image/png'); }
async function poe(p,f){ let v; try{ v=await reduz(f); }catch{ return aviso('Este navegador não abriu a imagem. Tente um arquivo JPG, PNG ou WebP.'); } const k=chave(p); try{ await idbOp('readwrite',s=>s.put(v,'foto:'+k)); }catch{ return aviso('Não coube no espaço deste navegador. Apague algumas fotos e tente de novo.'); } mf.add(k); url.set(k,v); tela(p.i); u.re(); aviso(`A foto de ${p.n} foi trocada neste aparelho.`); }
async function tira(p){ const k=chave(p); await idbOp('readwrite',s=>s.delete('foto:'+k)).catch(()=>{}); mf.delete(k); url.delete(k); tela(p.i); u.re(); }
async function tiraTodas(){ await idbOp('readwrite',s=>s.delete(IDBKeyRange.bound('foto:','foto;'))).catch(()=>{}); mf.clear(); url.clear(); fecharImp(); u.re(); aviso('As fotos que você colocou foram apagadas.'); }

// ---------- várias fotos de uma vez, pelo nome do arquivo ----------
// aceita o nome do jogador ('Lamine Yamal.png', 'lamine_yamal-2007.jpg') ou o número do Football Manager ('2000124711.png')
async function numeros(){ if (NUM) return NUM; NUM=new Map(); try{ const r=await fetch('numeros.json'); if (r.ok){ let a=0; (await r.json()).forEach((d,i)=>{ if (d!=='') NUM.set(String(d),i); }); } }catch{} return NUM; }
function porNome(){ const m=new Map(), e=(k,p)=>{ const v=m.get(k); if (!v||p.o>v.o) m.set(k,p); }; for (const p of MC.G.P){ if (!p||p.i<0) continue; const n=limpo(p.n); e(n,p); if (nasceu(p)) e(n+' '+nasceu(p),p); } return m; }
const limpo=s=>u.norm(s).replace(/[^a-z0-9]+/g,' ').trim();
async function varias(fs){ const l=[...fs].filter(f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp)$/i.test(f.name)); if (!l.length) return aviso('Nenhuma imagem nessa escolha.'); const nome=porNome(), num=l.some(f=>/^\d{4,}\.\w+$/.test(f.name))?await numeros():new Map(), par=new Map(); let real=null;
  for (const f of l){ const b=f.name.replace(/\.\w+$/,''); let p=null; if (/^\d{4,}$/.test(b)){ const i=num.get(b); if (i!=null){ if (!real){ real=new Map(); for (const q of MC.G.P) if (q&&mundoReal(q)) real.set(q.fj??q.i,q); } p=real.get(i); } } else p=nome.get(limpo(b)); if (p) par.set(chave(p),f); }
  const t=par.size; if (!t) return aviso('Nenhum arquivo tem o nome de um jogador deste jogo. Use nomes como “Lamine Yamal.png”.'); imp={n:0,t,pare:false,l:l.length}; telaImp(); let lote=[], erro=0; const grava=async()=>{ const q=lote; lote=[]; await idbOp('readwrite',s=>{ let r; for (const [k,v] of q) r=s.put(v,'foto:'+k); return r; }); for (const [k] of q){ mf.add(k); url.delete(k); } };
  try{ for (const [k,f] of par){ if (imp.pare) break; try{ lote.push([k,await reduz(f)]); }catch{ erro++; } imp.n++; if (lote.length>=40){ await grava(); telaImp(); } } if (lote.length) await grava(); }catch{ aviso('O espaço deste navegador acabou. As fotos já guardadas ficaram.'); }
  const n=imp.n-erro; imp=null; fecharImp(); u.re(); aviso(`${n.toLocaleString('pt-BR')} ${n===1?'jogador ganhou':'jogadores ganharam'} foto neste aparelho.`); }
const fecharImp=()=>{ if ($('#impf')) u.fechar(); };
function telaImp(){ if (imp&&$('#impb')){ $('#impb').value=imp.n; $('#impn').textContent=`${imp.n.toLocaleString('pt-BR')} de ${imp.t.toLocaleString('pt-BR')}`; return; }
  abrir(`<div class="dt" id="impf"><div><h2>Colocar várias fotos</h2><p class="fra">Elas ficam só neste aparelho e valem em todas as suas carreiras.</p></div>${u.X}</div>${imp?`<p>Achei ${imp.t.toLocaleString('pt-BR')} jogadores em ${imp.l.toLocaleString('pt-BR')} imagens. Guardando:</p><progress id="impb" max="${imp.t}" value="0"></progress><div class="entre"><span class="nu" id="impn">0 de ${imp.t}</span><button class="bt" data-a="appara">Parar</button></div>`:`<p>O nome do arquivo diz de quem é a foto. Pode ser o nome do jogador, como <b>Lamine Yamal.png</b>${u.livre?'':', ou o número dele no Football Manager'}.</p><div class="lin"><label class="bt p arqv">Escolher imagens<input type="file" accept="image/*" multiple data-c="apvarias"></label><label class="bt arqv dsk">Escolher uma pasta<input type="file" webkitdirectory data-c="apvarias"></label></div>${mf.size?`<div class="entre"><span class="fra">${mf.size.toLocaleString('pt-BR')} ${mf.size===1?'foto colocada':'fotos colocadas'} por você.</span><button class="bt x" data-a="aplimpa">Apagar todas</button></div>`:''}`}`); }

// ---------- editor ----------
const CORTES=['Curto','Raspado','Topete','Moicano','Comprido','Black power','Coque','Careca','Repartido','Cacheado','Calvo em cima','Rabo de cavalo','Chanel','Cacheado, lados raspados','Liso, lados raspados','Dreads','Tranças','Para trás','Franja','Entradas','Twists','Cascão','Gomalina'], BARBAS=['Nenhuma','Por fazer','Cavanhaque','Cheia','Bigode','Longa','Curta'], hx=c=>'#'+c.map(x=>x.toString(16).padStart(2,'0')).join('');
const cores=(k,l,v,n)=>`<fieldset class="apc"><legend>${n}</legend>${l.map((c,i)=>`<button data-a="apmuda" data-k="${k}" data-v="${i}" aria-pressed="${i===v}" aria-label="${n}, opção ${i+1}" style="background:${hx(c)}"></button>`).join('')}</fieldset>`;
const caras=(k,l,v,n,p,base)=>`<fieldset class="apr ${k}"><legend>${n}</legend>${l.map((t,i)=>`<button data-a="apmuda" data-k="${k}" data-v="${i}" aria-pressed="${i===v}"><img alt="" width="52" height="52" src="${desenho(ROSTO.detalhes({...base,cb:undefined,[k]:i},p.n),camisaDe(p))}">${t}</button>`).join('')}</fieldset>`;
const opcoes=(k,l,v,n)=>`<label>${n}<select data-c="apsel" data-k="${k}">${l.map((t,i)=>`<option value="${i}"${i===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
// a comemoração: a que o jogo já dá a esse jogador ou uma escolhida
const cru=v=>({pe:v.pe,es:v.es,ca:v.ca,ba:v.ba,so:v.so,fx:v.fx,ol:v.ol,nz:v.nz,bo:v.bo,id:v.id,fa:v.fa||0,...(v.cm?{cm:v.cm}:{})});
const nomes=()=>Object.entries(COMEMORA.GESTO).sort((a,b)=>a[1].n.localeCompare(b[1].n,'pt')), daCasa=p=>COMEMORA.de({nome:p.n,id:-1,by:nasceu(p)});
const festas=(p,v)=>`<label class="apfe">Comemoração do gol<select data-c="apsel" data-k="cm"><option value="">${COMEMORA.GESTO[daCasa(p)].n} (a dele)</option>${nomes().map(([k,g])=>`<option value="${k}"${k===v.cm?' selected':''}>${g.n}</option>`).join('')}</select></label>`;
function tela(i){ const p=P(i), k=chave(p), cq=doCraque(p); if (ed?.i!==i) ed={i,v:{...look(p)}}; const v=ed.v, tem=mf.has(k), rolou=$('#dlg')?.scrollTop||0, aberto=!!$('#apeb');
  abrir(`<div class="dt">${u.foto(p,92)}<div><h2>${esc(p.n)}</h2><p class="fra">${tem?'Foto que você colocou.':u.temFoto(p)?'Foto livre do Wikimedia Commons.':cq?'O rosto que você criou.':'Retrato desenhado: ninguém publicou ainda uma foto livre.'}</p></div>${u.X}</div>
  <div class="lin"><label class="bt p arqv">${tem?'Trocar a foto':'Colocar uma foto'}<input type="file" accept="image/*" data-c="apfoto"></label>${tem?'<button class="bt" data-a="aptira">Tirar a minha foto</button>':''}<button class="bt" data-a="apvarias">Colocar várias</button>${meus[k]&&!cq?'<button class="bt" data-a="apvolta">Voltar ao original</button>':''}</div>
  <div class="apeb" id="apeb"><div class="apv"><canvas id="apcorpo" width="150" height="230" aria-hidden="true"></canvas><img alt="Retrato desenhado" width="104" height="104" src="${desenho(v,camisaDe(p))}"></div><div class="apo"><p class="fra pq">Assim ele aparece em campo.</p>${cores('pe',ROSTO.PELE,v.pe,'Pele')}${cores('ca',ROSTO.CAB,v.ca,'Cabelo')}<div class="dois2">${opcoes('fa',['Nenhuma','Branca','Preta'],v.fa||0,'Faixa')}${opcoes('fx',['Oval','Quadrado','Fino','Largo','Comprido','Marcado'],v.fx,'Rosto')}</div>${festas(p,v)}</div></div>
  ${caras('es',CORTES,v.es,'Corte',p,v)}${caras('ba',BARBAS,v.ba,'Barba',p,v)}
  <div class="lin apfim"><button class="bt" data-a="jog" data-v="${i}">Voltar</button><button class="bt p" data-a="apsalva">Salvar aparência</button></div>`);
  if (aberto) $('#dlg').scrollTop=rolou; corpo(p,v); }
let roda=0;
function corpo(p,v){ const cv=$('#apcorpo'); if (!cv) return; cancelAnimationFrame(roda); const k=camisaDe(p), g=cv.getContext('2d'), c=document.createElement('canvas'), m=ROSTO.mapa(v), G=ed?.festeja&&!matchMedia('(prefers-reduced-motion:reduce)').matches?COMEMORA.GESTO[v.cm||daCasa(p)]:null; if (ed) ed.festeja=false; let t=null, ini=0, ant=-1;
  const pinta=(pose,q,ang,K,x,y,pul=0)=>{ const s=CORPO.desenhar({pele:ROSTO.PELE[v.pe],cab:ROSTO.CAB[v.ca],cabB:ROSTO.CAB[v.cb??v.ca],est:v.es,barba:v.ba,fa:v.fa===1?[246,246,244]:v.fa===2?[26,26,30]:null,cabecao:.158,esc:Math.max(.9,Math.min(1.12,1+(v.al-181)/181*1.15)),lg:1,chut:CORPO.CHUT[0],kit:t,num:p.nu,corN:[250,250,248],manga1:0,face:m},pose,ang,K,{q,perto:1}); g.clearRect(0,0,cv.width,cv.height); c.width=s.w; c.height=s.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.px.buffer,s.px.byteOffset,s.w*s.h*4),s.w,s.h),0,0); g.drawImage(c,Math.round(cv.width*x-s.ox),Math.round(cv.height*y-s.oy-pul)); };
  const parado=()=>pinta('parado',1,1.35,cv.width*.72,.5,.94);
  // ao escolher, o boneco mostra a comemoração por alguns segundos
  const anda=n=>{ if (!cv.isConnected) return; roda=requestAnimationFrame(anda); ini=ini||n; const u=(n-ini)/1000, f=u*14|0; if (u>4.2){ cancelAnimationFrame(roda); return parado(); } if (f===ant) return; ant=f; if (G.p){ const [a,q,ang,z]=COMEMORA.gesto(G,f/14); pinta(a,q,ang,cv.width*.58,.5,.95,z*42); } else pinta(G.c,f/14*1.35%1,Math.PI/2,cv.width*.58,.5,.95); };
  const vai=r=>{ t=r; if (G&&!ini) roda=requestAnimationFrame(anda); else if (!G) parado(); }; vai(UNI.textura(k,(r,ok)=>{ if (ok&&$('#apcorpo')===cv) vai(r); })); }
const troca=(k,x)=>{ if (!ed) return; const o=ed.v, p=P(ed.i), v={pe:o.pe,es:o.es,ca:o.ca,ba:o.ba,so:o.so,fx:o.fx,fa:o.fa||0,cm:o.cm,...(doCraque(p)?{ol:o.ol,nz:o.nz,bo:o.bo,id:o.id}:{}),[k]:k==='cm'?x||undefined:+x}; ed.v={...(doCraque(p)?montada(v,p.n):ROSTO.detalhes(v,p.n)),al:o.al}; ed.festeja=k==='cm'; tela(ed.i); };
const acoes={ aparencia:v=>{ ed=null; tela(+v); }, apmuda:(v,d)=>troca(d.k,v), aptira:()=>tira(P(ed.i)), apvarias:()=>telaImp(), aplimpa:()=>u.confirma('Apagar todas as fotos que você colocou?','As fotos livres e os retratos desenhados voltam a aparecer.','aplimpa2','','Apagar'), aplimpa2:tiraTodas, appara:()=>{ if (imp) imp.pare=true; },
  apsalva:()=>{ const p=P(ed.i), v=ed.v, cq=doCraque(p); if (cq){ cq.v=cru(v); guarda.delete(p); u.re(); u.ficha(p.i); u.salvar?.(); return aviso('A sua aparência foi salva.'); } meus[chave(p)]={pe:v.pe,es:v.es,ca:v.ca,ba:v.ba,so:v.so,fx:v.fx,fa:v.fa||0,cm:v.cm}; gravar('caras',JSON.stringify(meus)); guarda.delete(p); u.re(); u.ficha(p.i); aviso(`A aparência de ${p.n} foi salva.`); },
  apvolta:()=>{ const p=P(ed.i); delete meus[chave(p)]; gravar('caras',JSON.stringify(meus)); guarda.delete(p); ed=null; tela(p.i); u.re(); } };
const muda={ apfoto:(v,t)=>{ const f=t.files?.[0]; if (f&&ed) poe(P(ed.i),f); }, apvarias:(v,t)=>{ if (t.files?.length) varias(t.files); }, apsel:(v,t)=>troca(t.dataset.k,v) };
return {torcedor,dados,iniciar,CORTES,BARBAS,montada,cru,doPais,esquece:p=>guarda.delete(p),look,retrato,minha,desenho,tela,acoes,muda,chave,get n(){ return mf.size; }};
};
if (typeof module!=='undefined') module.exports=APARENCIA;
