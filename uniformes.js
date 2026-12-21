// Uniformes. A temporada inicial usa as cores reais do clube (kits.json, tirado da Wikipédia).
// Dali em diante o jogo cria um modelo novo por ano a partir do histórico de cada clube.
// Clube sem dados na base ganha um modelo estimado pelas cores e pela tradição.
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
// tipo: 0 casa, 1 fora, 2 terceira. Devolve cores, desenho e acabamento da temporada.
const ANO0=2027; // primeira temporada do jogo: usa os uniformes de 2026/27
let base=null, memo=new Map();
function abrir(s){ if (!s) return null; const n=(s.length-1)/5, f=i=>{ const x=s.slice(i*n,i*n+n); return n===3?[...x].map(q=>q+q).join(''):x; }; return {a:f(0),m:f(1),cal:f(2),mei:f(3),b:f(4),des:parseInt(s[s.length-1],36)}; }
function carregar(d){ memo.clear(); base=d&&{c:d.c,h:d.h,x:{}}; }
// histórico do clube, do mais novo para o mais velho: [{ano,rot,k:[casa,fora,terceira]}]
function historico(c){ if (!base||c.i==null) return []; if (base.x[c.i]) return base.x[c.i]; const o=[]; if (base.c[c.i]) o.push({ano:ANO0,rot:'2026/27',k:base.c[c.i].split(',').map(abrir)}); for (const t of (base.h[c.i]||'').split(';').filter(Boolean).reverse()){ const [r,k]=t.split(':'); o.push({ano:+r.slice(0,4),rot:r,k:k.split(',').map(abrir)}); } return base.x[c.i]=o; }
const acab=(k,s)=>{ const h=hash(s); return {...k,tex:k.des?0:(h>>>12)%3===0?1+(h>>>14)%3:0,gola:(h>>>16)%4,manga:3,larg:[8,10,12][(h>>>20)%3],est:false}; };
function kit(c,ano,tipo=0){ const s=c.n+'|'+(c.i??'')+'|'+ano+'|'+tipo; let k=memo.get(s); if (k) return k; if (memo.size>6000) memo.clear(); const H=historico(c), at=H.length&&H[0].ano===ANO0?H[0]:null; k=ano<=ANO0&&at?.k[tipo]?acab(at.k[tipo],s):H.length&&H.some(e=>e.k[0])?futuro(c,ano,tipo,H,s):estimado(c,ano,tipo); memo.set(s,k); return k; }
// modelo novo de uma temporada futura, sorteado do histórico com peso para os anos recentes
function futuro(c,ano,tipo,H,s){ const h=hash(s), pega=(l,n)=>l[Math.min(l.length-1,Math.floor(Math.pow((n%101)/101,1.5)*l.length))]; const casas=H.map(e=>e.k[0]).filter(Boolean); const x=pega(casas,h>>>3), y=pega(casas,h>>>9);
  if (tipo===0){ const a=mix(x.a,(h>>>4)%2?'000000':'ffffff',((h>>>5)%6)/100), forte=x.des>=1&&x.des<=6||x.des===11; let des=forte?x.des:(h>>>8)%5===0?[9,10,7,8,12][(h>>>10)%5]:0; return acab({a,b:x.b,des,m:(h>>>13)%4===0?y.m:x.m===x.a?a:x.m,cal:x.cal,mei:(h>>>15)%3===0?y.mei:x.mei},s); }
  const casa=kit(c,ano,0), fora=H.flatMap(e=>[e.k[1],e.k[2]]).filter(k=>k&&dist(k.a,casa.a)>105); if (fora.length>1&&(h>>>17)%100<(tipo===1?74:46)){ const z=pega(fora,h>>>3), v=pega(fora,h>>>11); if (tipo===1||dist(z.a,kit(c,ano,1).a)>70) return acab({a:mix(z.a,(h>>>4)%2?'000000':'ffffff',((h>>>5)%8)/100),b:dist(v.b,z.a)>90?v.b:z.b,des:z.des||[0,0,0,5,9,10,7,12][(h>>>8)%8],m:z.m,cal:z.cal,mei:z.mei},s); }
  return estimado(c,ano,tipo,casa); }
function estimado(c,ano,tipo,casa0){
  const h=hash(c.n+'|'+ano+'|'+tipo), t=tradicao(c), base=CASA[c.n]||[c.k[0],c.k[1],lum(c.k[0])>205&&lum(c.k[1])<200?c.k[1]:h%5===0?c.k[1]:c.k[0],c.k[0]]; let [a,b,cal,mei]=base, des=t, tex=0;
  if (tipo===0){ a=mix(a,(h>>>4)%2?'000000':'ffffff',((h>>>5)%7)/100); if (t===0&&(h>>>8)%4===0) des=[9,10,7,8][(h>>>10)%4]; if ((h>>>12)%3===0) tex=1+(h>>>14)%3; }
  else { const casa=casa0||kit(c,ano,0); let op=tipo===1?[b,'ffffff',a,'111111']:ALT.slice((h>>>3)%5).concat(ALT); a=op.find(x=>dist(x,casa.a)>140&&(casa.des!==1&&casa.des!==2||dist(x,casa.b)>60))||(lum(casa.a)>128?'111111':'ffffff'); b=dist(casa.a,a)>90?casa.a:casa.b; if (dist(a,b)<60) b=lum(a)>128?'111111':'ffffff'; cal=(h>>>6)%3?a:b; mei=a; des=[0,0,5,9,10,7,12,3][(h>>>8)%8]; if ((h>>>12)%2) tex=1+(h>>>14)%3; }
  return {a,b,des,tex,cal,mei,gola:(h>>>16)%4,manga:(h>>>18)%4,larg:[8,10,12,14][(h>>>20)%4],est:true}; }
const goleiro=(c,ano,o)=>{ const h=hash('gk'+c.n+ano); return {a:['f5821f','8dd62f','ffd21f','e84fa0','31c3d6','7a7f87'].slice(h%3).concat('f5821f').find(x=>dist(x,o||'000000')>120)||'8dd62f',b:'111111',des:0,tex:1,cal:'111111',mei:'111111',gola:1,manga:0,larg:10}; };
// desenho em SVG numa caixa 100x100
function pint(k){ const {a,b,des,larg:w}=k, r=(x,y,l,h,f=b)=>`<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="#${f}"/>`; let s=r(0,0,100,100,a);
  if (k.tex===1) for (let y=4;y<100;y+=8) s+=r(0,y,100,2,tom(a,.06)); if (k.tex===2) for (let x=0;x<100;x+=12) s+=`<path d="M${x} 0L${x+20} 100" stroke="#${tom(a,.08)}" stroke-width="3"/>`; if (k.tex===3) s+=`<rect width="100" height="100" fill="#${tom(a,.12)}" opacity=".6" style="clip-path:polygon(0 100%,100% 60%,100% 100%)"/>`;
  if (des===1){ const n=w*2; for (let x=50-w/2-n*3;x<100;x+=n) s+=r(x,0,w,100); } if (des===2) for (let y=20;y<100;y+=w*2+4) s+=r(0,y,100,w+2); if (des===3) s+=`<path d="M14 0H${26+w}L92 100H${80-w}Z" fill="#${b}"/>`; if (des===4) s+=r(50,0,50,100); if (des===5) s+=r(0,40,100,w+9); if (des===6) s+=r(34,0,32,100); if (des===11) s+=r(0,34,100,10)+r(0,46,100,10,lum(a)>128?'111111':'ffffff');
  if (des===7) for (let x=30;x<74;x+=6) s+=r(x,0,1.4,100); if (des===8) s+=`<path d="M26 60H74V100H26Z" fill="#${tom(a,.16)}"/>`; if (des===10) s+=`<path d="M0 0H100V26L50 18 0 26Z" fill="#${b}"/>`; if (des===12) s+=`<path d="M20 30 50 50 80 30V44L50 64 20 44Z" fill="#${b}"/>`; if (des===9) s+=`<path d="M0 0H30V50H0ZM70 0H100V50H70Z" fill="#${b}"/>`; return s; }
return {kit,goleiro,pint,dist,lum,mix,tom,hash,tradicao,carregar,historico,pronto:acab,ANO0};
})();
if (typeof module!=='undefined') module.exports=UNI;
