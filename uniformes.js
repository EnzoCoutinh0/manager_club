// Uniformes. A temporada inicial veste o desenho real de cada clube (kits.json traz as cores, desenhos.json diz
// onde está cada desenho nas folhas img/uc, img/uh e img/um, todos do Wikimedia Commons).
// Dali em diante o jogo cria uniformes novos por ano: escolhe o estilo pelo histórico do clube e pinta
// um dos modelos reais com as cores dele. Clube sem dados na base ganha um estimado pelas cores e pela tradição.
'use strict';
const UNI=(()=>{
const T={1:'Grêmio|Atlético-MG|Juventus|Inter|Milan|Barcelona|Botafogo|Newcastle|Sunderland|Atalanta|Sheffield United|Stoke|Southampton|Athletic Bilbao|Real Betis|Real Sociedad|Espanyol|Racing Club|Estudiantes de La Plata|Peñarol|PSV|Porto|Cerro Porteño|Alianza Lima|Atlético de Madrid|Nice|Brentford|Udinese|Chivas|Remo|Paysandu|Fluminense|Crystal Palace|Bournemouth|Brighton|Bologna|Real Valladolid|Sporting de Gijón|Granada|Lens|Nacional-AM|Operário-PR|ABC|Botafogo-PB|Avaí|Confiança|Figueirense|Treze|Unión|San Martín (T)|Talleres|Bayer Leverkusen|Rosario Central|Girona|Sheffield Wednesday|West Bromwich|Huddersfield|Reims|Santos Laguna|Junior|Atlético Nacional|Once Caldas|Pescara|Lecce|Catania|Bari|Rubin|Vitória de Setúbal|CRB|Náutico|Bangu|Fenerbahçe|Rio Ave',
2:'Flamengo|Celtic|Sporting CP|Queens Park Rangers|Reading|Santa Cruz|Vitória|Sport|Coritiba|Boavista (RJ)|Remo |Campinense|Oeste',
3:'Vasco da Gama|River Plate|Rayo Vallecano|Ponte Preta|Deportivo Municipal|Universidad San Martín|Guarani (PAR)',
4:'Blackburn|Cagliari|Genoa|Feyenoord|Newell\'s Old Boys|Bristol Rovers|Nacional-URU',5:'Boca Juniors|Fortaleza|Bahia',6:'Ajax|Paris Saint-Germain',9:'Arsenal|Aston Villa|West Ham|Burnley|Braga',11:'São Paulo'};
const TRAD={}; for (const k in T) T[k].split('|').forEach(n=>TRAD[n]=+k);
// cores de casa quando a dupla principal do clube não basta: [camisa, detalhe, calção, meia]
const CASA={'Flamengo':['c8102e','111111','ffffff','c8102e'],'São Paulo':['ffffff','d6001c','ffffff','ffffff'],'Palmeiras':['006437','ffffff','ffffff','006437'],'Corinthians':['ffffff','111111','111111','ffffff'],'Santos':['ffffff','111111','ffffff','ffffff'],'Fluminense':['7a1531','006241','ffffff','ffffff'],'Grêmio':['0d80bf','111111','111111','ffffff'],'Internacional':['d6001c','ffffff','ffffff','ffffff'],'Cruzeiro':['0039a6','ffffff','ffffff','0039a6'],'Bahia':['ffffff','0057b8','0057b8','d6001c'],'Real Madrid':['ffffff','1c2c5b','ffffff','ffffff'],'Barcelona':['a50044','004d98','004d98','a50044'],'Liverpool':['c8102e','ffffff','c8102e','c8102e'],'Arsenal':['d3121c','ffffff','ffffff','d3121c'],'Chelsea':['034694','ffffff','034694','ffffff'],'Manchester United':['d1121f','111111','ffffff','111111'],'Manchester City':['6cabdd','ffffff','ffffff','6cabdd'],'Tottenham':['ffffff','132257','132257','ffffff'],'Bayern de Munique':['d20515','ffffff','d20515','d20515'],'Borussia Dortmund':['fde100','111111','111111','fde100'],'Argentina':['75aadb','ffffff','111111','ffffff'],'Boca Juniors':['0a3a82','fdb913','0a3a82','0a3a82'],'River Plate':['ffffff','d6001c','111111','ffffff'],'Vasco da Gama':['111111','ffffff','111111','111111'],'Botafogo':['111111','ffffff','111111','111111'],'Atlético-MG':['111111','ffffff','111111','ffffff'],'Paris Saint-Germain':['12284c','d6001c','12284c','12284c'],'Ajax':['ffffff','d2122e','ffffff','ffffff'],'Fortaleza':['0a4da2','d6001c','0a4da2','0a4da2']};
const hash=s=>{ s=String(s); let h=2166136261; for (let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619)>>>0; return h; };
const rgb=x=>{ const n=parseInt(x,16); return [n>>16,n>>8&255,n&255]; };
const hex=a=>a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{ const x=rgb(a),y=rgb(b); return hex(x.map((v,i)=>v+(y[i]-v)*t)); };
const lum=x=>{ const [r,g,b]=rgb(x); return .299*r+.587*g+.114*b; };
const dist=(a,b)=>{ const x=rgb(a),y=rgb(b); return Math.hypot((x[0]-y[0])*.9,(x[1]-y[1])*1.2,(x[2]-y[2])*.7); };
const tom=(a,t)=>lum(a)>128?mix(a,'000000',t):mix(a,'ffffff',t);
const tradicao=c=>TRAD[c.n]??(CASA[c.n]?0:[0,0,0,1,0,2,0,3,4,5,0,1,9,0][hash(c.n)%14]);
const ALT=['ffffff','111111','0a2550','f4e9c8','8fd3c8','ff7d5c','c9b6ff','e6ff57','2f2f3a','ffb8cc','0e5a4a','d9c27a','5b1230','cfd6dd'];
// tipo: 0 casa, 1 fora, 2 terceira. Devolve cores, estilo e desenho da temporada:
// a camisa, b segunda cor, c terceira, m manga, cal calção, mei meia, des estilo,
// cel célula do desenho real ou mod número do modelo que será pintado.
const ANO0=2027; // primeira temporada do jogo: usa os uniformes de 2026/27
let base=null, ind=null, lista={}, memo=new Map();
function abrir(s){ if (!s) return null; const n=(s.length-1)/5, f=i=>{ const x=s.slice(i*n,i*n+n); return n===3?[...x].map(q=>q+q).join(''):x; }; return {a:f(0),m:f(1),cal:f(2),mei:f(3),b:f(4),des:parseInt(s[s.length-1],36)}; }
function carregar(d,x){ memo.clear(); base=d&&{c:d.c,h:d.h,x:{}}; ind=x||null; lista={}; (x?.m||'').split(',').forEach((m,n)=>{ if (m){ const g=parseInt(m[0],36); (lista[g]=lista[g]||[]).push([n,+m[1]]); } }); }
// histórico do clube, do mais novo para o mais velho: [{ano,rot,k:[casa,fora,terceira]}]
const veste=(l,p)=>(k,n)=>{ if (k&&l?.[n]) k.cel=p+parseInt(l[n],36); return k; };
// c.kz: os uniformes que a pessoa desenhou, por temporada. Eles entram no histórico, e os anos seguintes partem deles
const historico=c=>c.kz?c.kz.map(e=>({ano:e.ano,rot:e.ano===ANO0?'2026/27':String(e.ano),k:e.k,meu:1})).concat(deVerdade(c)).sort((a,b)=>b.ano-a.ano):deVerdade(c);
const assKz=new WeakMap(), assina=c=>{ if (!c.kz) return ''; let s=assKz.get(c.kz); if (!s) assKz.set(c.kz,s='k'+hash(JSON.stringify(c.kz)).toString(36)); return s; };
function deVerdade(c){
  const n=c.b??c.i; if (!base||n==null) return []; // c.b: o clube de hoje de um time que está em outro mundo, ou -1 no clube criado
  if (base.x[n]) return base.x[n];
  const o=[], h={}; for (const t of (ind?.h[n]||'').split(';')) if (t) h[t.slice(0,4)]=t.slice(5).split(',');
  if (base.c[n]) o.push({ano:ANO0,rot:'2026/27',k:base.c[n].split(',').map(abrir).map(veste(ind?.c[n]?.split(','),'c'))});
  for (const t of (base.h[n]||'').split(';').filter(Boolean).reverse()){ const [r,k]=t.split(':'); o.push({ano:+r.slice(0,4),rot:r,k:k.split(',').map(abrir).map(veste(h[r.slice(0,4)],'h'))}); }
  return base.x[n]=o;
}
// sorteio com semente: o mesmo clube, ano e tipo dão sempre o mesmo uniforme
const sorte=s=>{ let t=hash(s); return ()=>{ t=t+0x6D2B79F5|0; let r=Math.imul(t^t>>>15,1|t); r=r+Math.imul(r^r>>>7,61|r)^r; return ((r^r>>>14)>>>0)/4294967296; }; };
const pesos=(r,p)=>{ let t=0; for (const k in p) t+=p[k]; t*=r(); for (const k in p) if ((t-=p[k])<0) return +k; return 0; };
const FORTE=new Set([1,2,3,4,5,6,11]), LISO={0:60,9:13,7:8,10:8,8:4,5:4,6:3}, SOLTO={0:44,13:9,9:9,10:9,7:8,8:6,5:5,1:4,2:3,6:2,3:1};
// uniforme pronto: acha a terceira cor e, quando não há desenho próprio, escolhe um modelo do estilo pedido
function pronto(k,s,cores=[],antigo){
  k={est:false,...k}; k.c=k.c||[...cores,'ffffff','111111','c9a24b'].find(x=>dist(x,k.a)>80&&dist(x,k.b)>80)||k.b;
  if (k.cel||k.meu&&k.mod!=null||!lista[0]) return k;
  // antes dos anos 90 a camisa é lisa, sem recortes nem marca
  const manga=dist(k.m,k.a)>70; if (antigo&&!k.des) return {...k,mod:manga?85:36,b:manga?k.m:k.b}; const l=lista[k.des]||lista[0], f=l.filter(x=>x[1]>0===manga), v=f.length>3?f:l, [n,q]=v[hash('m'+s)%v.length];
  k.mod=n; k.m=q===1?k.b:q===2?k.c:k.a; return k;
}
// seleção da Copa: c.uk traz titular e reserva daquele ano; a terceira só aparece se as duas confundem com o rival
function kitSel(c,ano,tipo){
  const s='S|'+c.sg+'|'+ano+'|'+tipo+'|'+c.uk[0].a+c.uk[1].a; let k=memo.get(s); if (k) return k; if (memo.size>6000) memo.clear();
  const t=c.uk[0]; k=pronto(tipo<2?{...c.uk[tipo]}:lum(t.a)>128?{a:'1b2130',b:t.a,m:'1b2130',cal:'1b2130',mei:'1b2130',des:0}:{a:'ffffff',b:t.a,m:'ffffff',cal:'ffffff',mei:'ffffff',des:0},s,c.k,ano<1992); memo.set(s,k); return k;
}
// time da Ultraliga: sempre o uniforme do ano dele. c.ks é a temporada na base; c.ku traz titular e reserva quando a base não tem
function kitEpoca(c,tipo){
  const s='U|'+c.i+'|'+c.n+'|'+tipo; let k=memo.get(s); if (k) return k; const H=historico({i:c.b}), l=[];
  if (c.ku) for (const [a,b,m,cal,mei,des,c3] of c.ku) l.push({a,b,m,cal,mei,des,c:c3}); else { const e=H.find(e=>e.ano===c.ks)||H[H.length-1]; if (e) l.push(...e.k.slice(0,3)); }
  if (!l[0]) return estimado(c,c.era,tipo); const casa=l[0], fora=tipo===2?kitEpoca(c,1):null, serve=q=>q&&dist(q.a,casa.a)>95&&(!fora||dist(q.a,fora.a)>70);
  if (tipo&&!serve(l[tipo])){ const perto=H.filter(e=>Math.abs(e.ano-c.era)<12).sort((a,b)=>Math.abs(a.ano-c.era)-Math.abs(b.ano-c.era)).flatMap(e=>[e.k[tipo],e.k[3-tipo]]).find(serve); l[tipo]=perto||(a=>({a,b:casa.a,m:a,cal:a,mei:a,des:0}))(['ffffff','16181d','8f979c'].find(a=>serve({a}))||'16181d'); }
  k=pronto({...l[tipo]},s,c.k,c.era<1992); memo.set(s,k); return k;
}
function kit(c,ano,tipo=0){
  if (c.ca) ano=c.ca; // time trazido de uma carreira: o uniforme da temporada dela
  if (c.uk) return kitSel(c,c.ka||ano,tipo); if (c.ks||c.ku) return kitEpoca(c,tipo);
  const s=c.n+'|'+(c.b??c.i??'')+'|'+ano+'|'+tipo+assina(c); let k=memo.get(s); if (k) return k; if (memo.size>6000) memo.clear();
  const z=c.kz?.find(e=>e.ano===ano)?.k[tipo]; if (z){ memo.set(s,k={est:false,meu:1,...z}); return k; }
  const H=historico(c).filter(e=>!e.meu||e.ano<=ano), at=H.find(e=>e.ano===ANO0&&!e.meu);
  k=ano<=ANO0&&at?.k[tipo]?pronto(at.k[tipo],s):H.some(e=>e.k[0])?futuro(c,ano,tipo,H,s):estimado(c,ano,tipo); memo.set(s,k); return k;
}
// estilo que mais se repete no histórico do clube, com peso para os anos recentes
function estilo(H,t){ const q={}; let n=0; H.forEach((e,i)=>{ const k=e.k[t], p=1/(1+i*.1); if (k){ q[k.des]=(q[k.des]||0)+p; n+=p; } }); const d=Object.keys(q).sort((a,b)=>q[b]-q[a])[0]; return d&&FORTE.has(+d)&&q[d]/n>=.4?+d:null; }
// uniforme novo de uma temporada futura, tirado do que o clube já vestiu
function futuro(c,ano,tipo,H,s){
  const r=sorte(s), pega=l=>l[Math.min(l.length-1,Math.floor(Math.pow(r(),1.6)*l.length))], tomLeve=a=>mix(a,r()<.5?'000000':'ffffff',r()*.05), casa=tipo?kit(c,ano,0):null;
  // de vez em quando o clube relança um uniforme antigo dele
  const velhos=tipo===1||ano<=ANO0?[]:H.filter(e=>ano-e.ano>=10&&(e.k[tipo]?.cel||e.meu&&e.k[tipo])&&(!tipo||dist(e.k[tipo].a,casa.a)>105));
  if (velhos.length&&r()<(tipo?.16:.1)){ const e=velhos[Math.floor(r()*velhos.length)]; return pronto({...e.k[tipo],...(e.meu?{meu:1}:{}),retro:e.rot},s); }
  const e=estilo(H,tipo), cores=H.slice(0,6).flatMap(e=>e.k[0]?[e.k[0].b,e.k[0].cal,e.k[0].mei,e.k[0].a]:[]).concat(c.k||[]);
  if (!tipo){
    const des=e!=null&&r()<.87?e:e===1&&r()<.6?7:pesos(r,LISO), casas=H.map(e=>e.k[0]).filter(Boolean), iguais=casas.filter(k=>k.des===des), x=pega(iguais.length?iguais:casas), y=pega(casas);
    return pronto({a:tomLeve(x.a),b:x.b,m:x.m,des,cal:x.cal,mei:r()<.3?y.mei:x.mei},s,cores);
  }
  const fora=H.flatMap(e=>[e.k[1],e.k[2]]).filter(k=>k&&dist(k.a,casa.a)>105);
  if (fora.length>1&&r()<(tipo===1?.76:.5)){ const z=pega(fora), v=pega(fora), des=e!=null&&r()<.7?e:pesos(r,SOLTO); if (tipo===1||dist(z.a,kit(c,ano,1).a)>70) return pronto({a:tomLeve(z.a),b:dist(v.b,z.a)>90&&r()<.5?v.b:z.b,m:z.m,des,cal:z.cal,mei:z.mei},s,cores); }
  return estimado(c,ano,tipo,casa);
}
function estimado(c,ano,tipo,casa0){
  const s=c.n+'|'+ano+'|'+tipo, r=sorte(s), t=tradicao(c), cb=CASA[c.n]||[c.k[0],c.k[1],lum(c.k[0])>205&&lum(c.k[1])<200?c.k[1]:hash(c.n)%5===0?c.k[1]:c.k[0],c.k[0]]; let [a,b,cal,mei]=cb, des=t;
  if (!tipo){ a=mix(a,r()<.5?'000000':'ffffff',r()*.06); if (!t) des=pesos(r,LISO); }
  else {
    const casa=casa0||kit(c,ano,0), x=Math.floor(r()*ALT.length), op=tipo===1?[b,'ffffff',a,'111111']:[...ALT.slice(x),...ALT], f1=tipo===2?kit(c,ano,1).a:null;
    a=op.find(x=>dist(x,casa.a)>140&&(casa.des!==1&&casa.des!==2||dist(x,casa.b)>60)&&(!f1||dist(x,f1)>70))||(lum(casa.a)>128?'111111':'ffffff');
    b=dist(casa.a,a)>90?casa.a:casa.b; if (dist(a,b)<60) b=lum(a)>128?'111111':'ffffff'; cal=r()<.66?a:b; mei=a; des=pesos(r,SOLTO);
  }
  return {...pronto({a,b,m:r()<.25?b:a,des,cal,mei},s,c.k),est:true};
}
// kt: o uniforme que a pessoa escolheu (0 casa, 1 fora, 2 terceiro); o visitante troca se as cores baterem
// cor que a camisa tem de longe, contando listras, faixas e mangas. desenhos.json traz em q a média de cada desenho, 2 letras por célula (4 bits de cada
// cor), e em q.m a parte da segunda e da terceira cor em cada modelo. Sem isso, a conta sai do estilo
const N64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', par64=(s,n)=>s&&n>=0&&s.length>n*2+1?[N64.indexOf(s[n*2]),N64.indexOf(s[n*2+1])]:null;
function deLonge(k){ const q=ind?.q, z=k.cel?par64(q?.[k.cel[0]],+k.cel.slice(1)):null; if (z){ const v=z[0]<<6|z[1]; return [(v>>8)*17,(v>>4&15)*17,(v&15)*17]; } const a=rgb(k.a),b=rgb(k.b),c=rgb(k.c||k.b), w=!k.cel&&k.mod!=null?par64(q?.m,+k.mod):null, [t,s]=w?[w[0]/63,w[1]/63]:[!k.des?.05:k.des<3?.45:.3,0]; return a.map((v,i)=>v+t*(b[i]-v)+s*(c[i]-v)); }
const longe=(k0,k1)=>{ const x=deLonge(k0),y=deLonge(k1); return Math.hypot((x[0]-y[0])*.9,(x[1]-y[1])*1.2,(x[2]-y[2])*.7); };
// duas camisas com preto precisam de mais diferença: no campo, uma listrada de vermelho e preto parece com uma de azul e preto
const preta=k=>lum(k.a)<45||!!k.des&&lum(k.b)<45;
// os uniformes de uma partida: o mandante joga com o dele; o visitante, com o primeiro dos seus que não se confunde com aquele
function par(c0,c1,ano){ const k0=kit(c0,ano,c0.kt||0), t1=c1.kt||0, l=[t1,...[1,0,2].filter(t=>t!==t1)].map(t=>kit(c1,ano,t)), d=l.map(k=>longe(k0,k)); let i=d.findIndex((v,n)=>v>=(preta(k0)&&preta(l[n])?160:c1.ktr&&!n?100:112)); if (i<0) i=d.indexOf(Math.max(...d)); if (d[i]>=78) return [k0,l[i]]; const claro=lum(k0.a)>128; return [k0,{...l[i],a:claro?'16181d':'ffffff',b:claro?'ffffff':'16181d',m:null,cel:null,mod:null,des:0}]; }
const goleiro=(c,ano,o)=>{ const y=c.ka||c.era||(c.sg?ano:9999), h=hash('gk'+c.n+ano), a=(y<1990?['2f3338','f2cf3a','7d868c','2d6a41','1d3f78','a9b0b4']:['f5821f','8dd62f','ffd21f','e84fa0','31c3d6','7a7f87']).slice(h%3).concat('f5821f','2f3338').find(x=>dist(x,o||'000000')>120)||'8dd62f', x=h>>>5&1?a:'111111'; return pronto({a,b:'111111',c:'ffffff',m:a,des:h>>>7&3||y<1992?0:9,cal:x,mei:x},'gk'+c.n+ano,[],y<1992); };

// a tela de abertura usa uma folha pequena, só com os clubes que aparecem nela
const abertura=c=>{ const k=kit(c,ANO0,0), n=ind?.d?.[c.i]; return n!=null?{...k,cel:'d'+n}:k; };

// ---------- pintura ----------
// Uma célula tem 80x131: a camisa em cima, o calção e as meias embaixo. As folhas têm 20 colunas e 20 linhas.
const LA=80, AL=131, COL=20, POR=400, AC=57;
const campos='cel mod a b c m cal mei des'.split(' '), marca=k=>campos.map(x=>k[x]??'').join('|');
// marcação do uniforme na página; quem pinta é a função pintar, assim que o canvas aparece
function tela(k,o={}){ const w=o.w||54, d=Math.min(3,Math.max(1.5,globalThis.devicePixelRatio||1)), W=Math.round(w*d); return `<canvas class="camisa" width="${W}" height="${Math.round(W*(o.inteiro?AL:AC)/LA)}" style="width:${o.larg||w+'px'}" data-u="${marca(k)}"${o.inteiro?' data-f="1"':''}${o.t!=null?` data-t="${Math.round(o.t)}"`:''} aria-hidden="true"></canvas>`; }
const folhas=new Map(), tintas=new Map();
// quem pede a folha é um canvas da página ou uma função, chamada quando a imagem chega
function folha(nome,quem){
  let f=folhas.get(nome);
  if (!f){ f={im:null,fila:new Set()}; folhas.set(nome,f); const im=new Image(); im.onload=()=>{ f.im=im; const q=[...f.fila]; f.fila.clear(); for (const c of q) if (typeof c==='function') c(); else if (c.isConnected) pintar(c); }; im.onerror=()=>setTimeout(()=>folhas.delete(nome),5000); im.src=`img/${nome}.webp`; }
  if (!f.im) f.fila.add(quem);
  return f.im;
}
const detalhes=(x,k)=>{ const l=[k.b,k.a,k.c,lum(x)>128?'111111':'ffffff'].filter(y=>dist(y,x)>70); return [l[0]||k.b,l[1]||l[0]||k.c]; };
// pinta um modelo: vermelho da folha é a parte da segunda cor, verde é a da terceira, azul é a sombra
function tingir(im,k){
  const n=k.mod%POR, c=document.createElement('canvas'); c.width=LA; c.height=AL; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,n%COL*LA,Math.floor(n/COL)*AL,LA,AL,0,0,LA,AL); const d=g.getImageData(0,0,LA,AL), p=d.data;
  const peca=(y0,y1,x,[y,z])=>{ const [r,e,a]=rgb(x), B=rgb(y), C=rgb(z), br=(B[0]-r)/255, be=(B[1]-e)/255, ba=(B[2]-a)/255, cr=(C[0]-r)/255, ce=(C[1]-e)/255, ca=(C[2]-a)/255, f=y1*LA*4; for (let q=y0*LA*4;q<f;q+=4){ if (!p[q+3]) continue; const u=p[q], v=p[q+1], R=r+u*br+v*cr, V=e+u*be+v*ce, A=a+u*ba+v*ca; let s=p[q+2]-128; if (s){ const l=.299*R+.587*V+.114*A; if (l<34&&s<0||l>238&&s>0) s=-s; } p[q]=R+s; p[q+1]=V+s; p[q+2]=A+s; } };
  peca(0,54,k.a,[k.b,k.c]); peca(54,92,k.cal,detalhes(k.cal,k)); peca(92,AL,k.mei,detalhes(k.mei,k)); g.putImageData(d,0,0); return c;
}
function celula(k,quem){
  if (k.cel){ const n=+k.cel.slice(1), im=folha('u'+k.cel[0]+Math.floor(n/POR),quem); return im&&[im,n%POR%COL*LA,Math.floor(n%POR/COL)*AL]; }
  if (k.mod===''||k.mod==null) return null;
  const s=marca(k); let t=tintas.get(s); if (!t){ const im=folha('um'+Math.floor(k.mod/POR),quem); if (!im) return null; t=tingir(im,k); if (tintas.size>260) tintas.delete(tintas.keys().next().value); tintas.set(s,t); }
  return [t,0,0];
}
// o uniforme em pontos para os bonecos da partida: peito 12x14, mangas, calção e meias. Cada ponto é a cor que mais aparece ali
function textura(k,pronta){
  const t=celula(k,()=>textura(k,pronta)), c=document.createElement('canvas'); c.width=LA; c.height=AL; const g=c.getContext('2d',{willReadFrequently:true}); if (t) g.drawImage(t[0],t[1],t[2],LA,AL,0,0,LA,AL); else { k={...k,m:k.m||k.a}; chapado(g,k); } const d=g.getImageData(0,0,LA,AL).data;
  const moda=(x0,y0,x1,y1,f)=>{ const q={}; let m=null; for (let y=Math.round(y0);y<y1;y++) for (let x=Math.round(x0);x<x1;x++){ const i=(y*LA+x)*4; if (d[i+3]<200) continue; const h=(d[i]>>5)+'.'+(d[i+1]>>5)+'.'+(d[i+2]>>5), e=q[h]=q[h]||[0,0,0,0]; e[0]+=d[i]; e[1]+=d[i+1]; e[2]+=d[i+2]; e[3]++; if (!m||e[3]>m[3]) m=e; } return m?[m[0]/m[3],m[1]/m[3],m[2]/m[3]]:rgb(f); };
  const malha=(x0,y0,x1,y1,a,b,f)=>{ const o=[], w=(x1-x0)/a, h=(y1-y0)/b; for (let y=0;y<b;y++) for (let x=0;x<a;x++) o.push(moda(x0+x*w,y0+y*h,x0+(x+1)*w,y0+(y+1)*h,f)); return o; };
  const manga=l=>[0,1,2].map(n=>{ const x=17.5-n*4.6,y=8+n*6.4; return moda(l?LA-x-7:x,y,l?LA-x:x+7,y+7,k.m||k.a); });
  const r={cam:malha(21,5,59,53,12,14,k.a),lar:12,alt:14,me:manga(0),md:manga(1),cal:malha(17,56,63,87,4,4,k.cal),mei:malha(20,101,34,127,1,5,k.mei)};
  // o mesmo uniforme sem juntar pontos, para o boneco visto de perto: só é montado quando alguém pede
  let f=null; r.fina=()=>{ if (f) return f; const ve=(x,y,z)=>{ x=Math.max(0,Math.min(LA-1,x|0)); const i=((y|0)*LA+x)*4; return d[i+3]>199?[d[i],d[i+1],d[i+2]]:z; }, grade=(x0,y0,a,b,q)=>{ const o=[]; for (let y=0;y<b;y++) for (let x=0;x<a;x++) o.push(ve(x0+x,y0+y,q(x,y))); return o; };
    const manga=l=>{ const o=[], g=l?r.md:r.me; for (let n=0;n<14;n++) for (let s=0;s<7;s++){ const t=n/13, w=(s/6-.5)*11.5, x=19.5-t*10.8+w*.74, y=11+t*13+w*.67; o.push(ve(l?LA-1-x:x,y,g[Math.min(2,t*3|0)])); } return o; };
    // listra do lado do calção: no desenho pequeno ela vira uma escadinha. A coluna que troca de cor muitas vezes fica com a cor que mais aparece
    const inteira=l=>{ for (let x=0;x<46;x++){ const q=[]; let v=0; for (let y=0;y<31;y++){ const c=l[y*46+x]; if (y&&Math.hypot(...l[(y-1)*46+x].map((z,i)=>z-c[i]))>45) v++; let e=q.find(e=>Math.hypot(e[0]-c[0],e[1]-c[1],e[2]-c[2])<60); if (e) e[3]++; else q.push([c[0],c[1],c[2],1]); } if (v<5) continue; const m=q.sort((a,b)=>b[3]-a[3])[0].slice(0,3); for (let y=0;y<31;y++) l[y*46+x]=m; } return l; };
    return f={cam:grade(21,5,38,48,(x,y)=>r.cam[Math.min(13,y*14/48|0)*12+Math.min(11,x*12/38|0)]),lar:38,alt:48,me:manga(0),md:manga(1),cal:inteira(Array.from({length:31*46},(_,i)=>{ const y=i/46|0, x=i%46, w=17.3+y*.148; return ve(40+(x-22.5)/22.5*w,56+y,r.cal[Math.min(3,y*4/31|0)*4+Math.min(3,x*4/46|0)]); })),mei:Array.from({length:26},(_,y)=>moda(21,101+y,33,102+y,k.mei))}; };
  pronta(r,!!t); return r; }
let P=null;
const FORMAS=()=>{ const camisa=new Path2D('M31 1.3H22.5Q20 1.5 17.8 3.3L3.2 17.6Q1.7 19.3 3.2 20.9L13.4 31.2Q15 32.6 16.6 31.2L20.5 27.6V52.8Q40 55.4 59.5 52.8V27.6L63.4 31.2Q65 32.6 66.6 31.2L76.8 20.9Q78.3 19.3 76.8 17.6L62.2 3.3Q60 1.5 57.5 1.3H49Q40-1.2 31 1.3Z'), tudo=new Path2D(camisa); tudo.addPath(new Path2D('M20.7 54.4Q40 57 59.3 54.4L64 87.6Q54.5 90 44.6 89.2L40.8 78Q40 76.4 39.2 78L35.4 89.2Q25.5 90 16 87.6ZM19.4 100.6Q26.8 99.6 34.2 100.6V127.4Q34.2 130 31.4 130H24Q21.3 130 21.2 127.4ZM45.8 100.6Q53.2 99.6 60.6 100.6L58.8 127.4Q58.7 130 56 130H48.6Q45.8 130 45.8 127.4Z')); return {camisa,tudo}; };
// sem a folha ainda (ou sem internet), as cores e o estilo já dão a ideia do uniforme
function chapado(g,k){
  const r=(x,y,l,h,f=k.b)=>{ g.fillStyle='#'+f; g.fillRect(x,y,l,h); };
  r(0,0,LA,54,k.m); r(20.5,0,39,54,k.a); r(0,54,LA,40,k.cal); r(0,96,LA,40,k.mei);
  if (k.des===1) for (let x=24;x<58;x+=11) r(x,0,5.5,54); if (k.des===2) for (let y=12;y<54;y+=14) r(20.5,y,39,7); if (k.des===4) r(40,0,20,54); if (k.des===5) r(20.5,20,39,11); if (k.des===6) r(33,0,14,54); if (k.des===3){ g.beginPath(); g.moveTo(20.5,42); g.lineTo(50,0); g.lineTo(59.5,0); g.lineTo(26,54); g.lineTo(20.5,54); g.fill(); }
}
function sombra(g,inteiro){
  const lado=(x0,x1,y0,h,f)=>{ const d=g.createLinearGradient(x0,0,x1,0); d.addColorStop(0,`rgba(0,0,0,${f})`); d.addColorStop(.16,'rgba(0,0,0,.03)'); d.addColorStop(.34,'rgba(255,255,255,.09)'); d.addColorStop(.58,'rgba(255,255,255,0)'); d.addColorStop(.86,'rgba(0,0,0,.05)'); d.addColorStop(1,`rgba(0,0,0,${f+.05})`); g.fillStyle=d; g.fillRect(x0,y0,x1-x0,h); };
  lado(20.5,59.5,0,56,.2); g.lineCap='round'; g.strokeStyle='rgba(0,0,0,.26)'; g.lineWidth=.8; g.stroke(new Path2D('M22 2.4Q24.6 14 20.5 27.6M58 2.4Q55.4 14 59.5 27.6'));
  g.strokeStyle='rgba(0,0,0,.1)'; g.lineWidth=1.6; g.stroke(new Path2D('M22 30Q27 33 29 39M58 30Q53 33 51 39M24 50Q30 47 34 48M56 50Q50 47 46 48M8 22Q12 22 15 27M72 22Q68 22 65 27'));
  if (inteiro){ lado(16,64,56,34,.2); lado(19.4,34.4,99,32,.22); lado(45.6,60.6,99,32,.22); g.strokeStyle='rgba(0,0,0,.24)'; g.lineWidth=.8; g.stroke(new Path2D('M40 57V77')); }
}
function pintar(cv){
  const v=cv.dataset.u.split('|'), k={}, inteiro=cv.dataset.f==='1', g=cv.getContext('2d'), e=cv.width/LA; campos.forEach((x,i)=>k[x]=v[i]); k.des=+k.des; if (!g) return; P=P||FORMAS(); const fig=inteiro?P.tudo:P.camisa;
  g.setTransform(e,0,0,e,0,0); g.clearRect(0,0,LA,AL+4); g.lineJoin='round'; g.strokeStyle='rgba(255,255,255,.3)'; g.lineWidth=2.6; g.stroke(fig);
  g.save(); g.clip(fig); g.fillStyle='#'+mix(k.a,'000000',.6); g.fillRect(0,0,LA,12);
  const t=celula(k,cv); if (t){ g.imageSmoothingQuality='high'; g.drawImage(t[0],t[1],t[2],LA,inteiro?AL:AC,0,0,LA,inteiro?AL:AC); } else chapado(g,k);
  sombra(g,inteiro); g.restore(); g.strokeStyle='rgba(0,0,0,.66)'; g.lineWidth=1.3; g.stroke(fig);
  if (cv.dataset.t){ g.font='800 25px Archivo,sans-serif'; g.textAlign='center'; g.strokeStyle='#111'; g.lineWidth=5.5; g.strokeText(cv.dataset.t,40,40); g.fillStyle='#fff'; g.fillText(cv.dataset.t,40,40); }
}
if (typeof document!=='undefined'){
  // uma tela pode chegar com dezenas de camisas: pinta por até 10 ms e deixa o resto para os quadros seguintes, na ordem da página
  let fila=[], q=0; const gasta=()=>{ q=0; const t=performance.now(); let i=0; while (i<fila.length&&(i<1||performance.now()-t<10)){ const c=fila[i++]; if (c.isConnected) pintar(c); } fila=fila.slice(i); if (fila.length) q=requestAnimationFrame(gasta); };
  const ver=n=>{ if (n.nodeType!==1) return; if (n.matches('canvas.camisa')) fila.push(n); else fila.push(...n.querySelectorAll('canvas.camisa')); };
  new MutationObserver(l=>{ for (const m of l) m.addedNodes.forEach(ver); if (fila.length&&!q) gasta(); }).observe(document.documentElement,{childList:true,subtree:true});
  document.fonts?.ready.then(()=>document.querySelectorAll('canvas.camisa[data-t]').forEach(pintar));
}
// os modelos de um estilo, na ordem do arquivo: [número, cor da manga (0 camisa, 1 segunda, 2 terceira)]
const modelos=des=>lista[des]||[];
// de que time é um uniforme, para o escudo no peito dos bonecos
const donos=new WeakMap(), marca1=(k,c)=>{ if (k&&typeof k==='object') donos.set(k,c); return k; };
return {kit:(c,ano,tipo)=>marca1(kit(c,ano,tipo),c),goleiro:(c,ano,o)=>marca1(goleiro(c,ano,o),c),dono:k=>donos.get(k),doTime:marca1,par,longe,abertura,tela,textura,rgb,pintar,dist,lum,mix,tom,hash,tradicao,carregar,historico,pronto,modelos,ANO0};
})();
if (typeof module!=='undefined') module.exports=UNI;
