// Por onde cada jogador passou: os clubes de antes do jogo, com anos, partidas e gols de liga, e as mudanças feitas durante a carreira.
// carreiras.json só é baixado quando alguém precisa dele. O que acontece na carreira fica no jogo salvo, em G.hc e G.hs.
'use strict';
const CARR=(()=>{
const AL='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', V={}; for (let i=0;i<64;i++) V[AL[i]]=i;
const {min,max}=Math, HOJE=2026; // o último ano que os dados de fora do jogo cobrem
let D=null, ped=null, onde=new Map(), base=null;
const g=()=>MC.G, num=(s,a,k)=>{ let n=0; for (let i=0;i<k;i++) n=n*64+V[s[a+i]]; return n; };
// a lista de jogadores reais do jogo, na ordem em que carreiras.json foi montado
function usar(j){ base=j; D=ped=null; }
function carrega(){ if (!base) return Promise.resolve(); return ped=ped||fetch('carreiras.json').then(r=>r.ok?r.json():null).then(d=>{ if (!d||d.n!==base.length) return; const m=new Map(); let i=0; d.i.forEach((x,k)=>{ i+=x; m.set(i,k); }); onde=m; D=d; }).catch(()=>{ ped=null; }); }
// cada linha: a e b, os anos de chegada e de saída (b nulo: ainda está lá). c: clube do jogo, ou n: o nome de um que não está no jogo. j, g: partidas e gols. e: emprestado. s: seleção.
// O clube criado pela pessoa (fd) ocupa o lugar de um que existia: ali aparece o nome do antigo
function reais(p){ const b=base?.[p.i], k=D&&b&&b[0]===p.n&&b[3]===p.by?onde.get(p.i):null; if (k==null) return []; const s=D.s[k], l=[], fd=g()?.fd?.i; for (let a=0;a<s.length;a+=10){ const f=V[s[a+2]], d=V[s[a+1]], y=1970+V[s[a]], r=num(s,a+3,3); l.push({a:y,b:d===63?null:y+d,...(f&8?{s:1}:f&4?{n:D.c[r]}:r===fd?{n:MC.D.clubes[r]?.[0]||''}:{c:r}),j:num(s,a+6,2),g:num(s,a+8,2),...(f&1?{e:1}:{})}); } return l; }
const guarda=(p,de,para)=>p.o>=70||de===g().eu?.c||para===g().eu?.c||g().hc?.[p.i];
// chamado a cada mudança de clube dentro da carreira. hc: [clube que deixou, ano, partidas, gols, 1 se era empréstimo]. hs: partidas e gols no clube atual até o fim da última temporada
function saiu(p,de,para){ const G=g(); if (de<0||de===para||!guarda(p,de,para)) return; const s=G.hs?.[p.i]||[0,0]; ((G.hc=G.hc||{})[p.i]=G.hc[p.i]||[]).push([de,G.ano,max(0,s[0]+(p.j||0)),max(0,s[1]+(p.g||0)),...(p.par>=0?[1]:[])]);
  if (para!==-2&&(p.j||p.g)) (G.hs=G.hs||{})[p.i]=[-(p.j||0),-(p.g||0)]; else if (G.hs) delete G.hs[p.i]; }
// no fim da temporada, antes de zerar a conta do ano
function fimAno(){ const G=g(); for (const p of G.P){ if (p.c<0||!p.j&&!G.hs?.[p.i]||!guarda(p,p.c,p.c)&&!G.hs?.[p.i]) continue; const s=(G.hs=G.hs||{})[p.i]||[0,0], z=[s[0]+(p.j||0),s[1]+(p.g||0)]; if (z[0]||z[1]) G.hs[p.i]=z; else delete G.hs[p.i]; } }
// a carreira inteira, do começo para cá
function lista(p){ if (!p) return []; const G=g(), l=reais(p).filter(e=>!e.s), hc=G.hc?.[p.i]||[], hs=G.hs?.[p.i]||[0,0], aqui=[max(0,hs[0]+(p.j||0)),max(0,hs[1]+(p.g||0))], junta=(c,b,j,q,e)=>{ const k=l.findLast?.(x=>x.c===c&&x.b==null)||[...l].reverse().find(x=>x.c===c&&x.b==null); if (k){ k.b=b; k.j+=j; k.g+=q; return k; } const n={a:null,b,c,j,g:q,...(e?{e:1}:{})}; l.push(n); return n; };
  let ant=null; for (const [c,ano,j,q,e] of hc){ const k=junta(c,ano,j,q,e); if (k.a==null) k.a=ant??HOJE; ant=ano; }
  if (p.c>=0){ const k=junta(p.c,null,aqui[0],aqui[1],p.par>=0); if (k.a==null) k.a=ant??HOJE; k.at=1; }
  // o que a fonte dava como atual e o jogo não confirma termina no último ano dela. Quem está emprestado continua ligado ao clube dono
  for (const e of l) if (e.b==null&&!e.at&&!(p.par>=0&&e.c===p.par)) e.b=max(e.a,HOJE);
  return l.sort((x,y)=>x.a-y.a||(x.b??9999)-(y.b??9999)); }
const selecao=p=>p?reais(p).filter(e=>e.s).pop()||null:null;
// já defendeu este clube e não está mais nele: anos, partidas e gols somados. volta: vale também para quem voltou
function foi(p,c,volta){ if (!p||c==null||c<0||!volta&&(p.c===c||p.par===c)) return null; const l=lista(p).filter(e=>e.c===c&&e.b!=null); if (!l.length) return null; return {a:min(...l.map(e=>e.a)),b:max(...l.map(e=>e.b)),j:l.reduce((s,e)=>s+e.j,0),g:l.reduce((s,e)=>s+e.g,0),e:l.every(e=>e.e)?1:0}; }
const peso=f=>f?f.j+(f.b-f.a)*8:0;
// passou tempo bastante lá para não comemorar um gol
function sente(p,c){ const f=foi(p,c); return f&&peso(f)>=25&&!(f.e&&f.j<12)?f:null; }
// quem jogou no clube tem mais vontade de voltar
const volta=(p,c)=>peso(foi(p,c))>=25?2.5:0;
const quando=f=>f.a===f.b?`em ${f.a}`:`de ${f.a} a ${f.b}`;
// quem reencontra um clube antigo nesta partida: [jogador, clube antigo, passagem], os mais marcantes primeiro
function reencontros(x,y,n=4){ const l=[]; for (const [t,o] of [[x,y],[y,x]]) for (const p of t.p){ const f=sente(p,o.c.i); if (f) l.push([p,o.c,f]); } return l.sort((a,b)=>peso(b[2])*(b[0].o>=70?1.3:1)-peso(a[2])*(a[0].o>=70?1.3:1)).slice(0,n); }
return {usar,carrega,saiu,fimAno,lista,selecao,foi,sente,volta,peso,quando,reencontros,get on(){ return !!D; }};
})();
if (typeof module!=='undefined') module.exports=CARR;
