// Escudo do clube criado: forma, desenho, faixa com letras, símbolo e estrelas, tudo em SVG.
// Os símbolos vêm de simbolos.json (game-icons.net, CC BY 3.0), que só é baixado quando algum escudo precisa
'use strict';
const BRASAO=(()=>{
const FORMAS=[['Clássico','M8 8H92V60Q92 92 50 110 8 92 8 60Z'],['Ponta','M50 4 92 13V58Q92 91 50 110 8 91 8 58V13Z'],['Redondo','M50 10A47 47 0 0 1 50 104 47 47 0 0 1 50 10Z'],['Suíço','M8 14Q30 17 50 5 70 17 92 14 100 70 50 110 0 70 8 14Z'],['Orelhas','M7 9Q19 18 31 7 50 17 69 7 81 18 93 9 88 34 93 58 91 93 50 110 9 93 7 58 12 34 7 9Z'],['Flâmula','M10 7H90V80L50 110 10 80Z'],['Oval','M50 5C77 5 91 29 91 57S77 109 50 109 9 85 9 57 23 5 50 5Z'],['Hexágono','M50 4 94 29V85L50 110 6 85V29Z'],['Losango','M50 3 96 57 50 111 4 57Z'],['Quadrado','M18 8H82Q92 8 92 18V94Q92 104 82 104H18Q8 104 8 94V18Q8 8 18 8Z'],['Francês','M8 8H92V84Q92 98 78 98H64Q54 98 50 108 46 98 36 98H22Q8 98 8 84Z'],['Taça','M12 8H88V44Q88 66 74 78 60 88 50 110 40 88 26 78 12 66 12 44Z']];
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, P=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const DESENHOS=[['Liso',()=>''],['Metades',b=>R(50,0,50,114,b)],['Listras',b=>[0,1,2].map(i=>R(17+i*26.4,0,13.2,114,b)).join('')],['Listras finas',b=>[0,1,2,3,4,5].map(i=>R(12+i*14,0,6,114,b)).join('')],['Faixas',b=>[0,1,2,3].map(i=>R(0,18+i*26,100,13,b)).join('')],['Diagonal',b=>P('M-6 22 22-6 118 90 90 118Z',b)],['Diagonal contrária',b=>P('M106 22 78-6-18 90 10 118Z',b)],['Meio diagonal',b=>P('M0 0H100L0 114Z',b)],['Faixa central',b=>R(33,0,34,114,b)],['Cintura',b=>R(0,40,100,30,b)],['Quartos',b=>R(50,0,50,57,b)+R(0,57,50,57,b)],['Cruz',b=>R(41,0,18,114,b)+R(0,44,100,18,b)],['Cruz diagonal',b=>P('M-4 8 8-4 104 106 92 118ZM104 8 92-4-4 106 8 118Z',b)],['Vê',b=>P('M0 22 50 66 100 22V48L50 92 0 48Z',b)],['Topo',b=>R(0,0,100,34,b)],['Base',b=>R(0,68,100,46,b)],['Raios',b=>[0,1,2,3,4,5,6,7].map(i=>{ const a=i*Math.PI/4, x=a+Math.PI/8, p=t=>`${(50+130*Math.cos(t)).toFixed(1)} ${(57+130*Math.sin(t)).toFixed(1)}`; return P(`M50 57 ${p(a)} ${p(x)}Z`,b); }).join('')],['Xadrez',b=>[0,1,2,3,4].flatMap(y=>[0,1,2,3].map(x=>(x+y)%2?R(x*25,y*23,25,23,b):'')).join('')],['Aro',b=>`<path fill-rule="evenodd" d="M0 0H100V114H0ZM50 27A30 30 0 0 0 50 87 30 30 0 0 0 50 27Z" fill="${b}"/>`]];
// letras em volta: tamanho e altura do aro que cabem em cada forma
const ARO=[[.97,54],[.97,55],[1.12,57],[.9,52],[.93,55],[.93,52],[.92,57],[.98,57],[.7,57],[1,56],[.98,53],[.78,44]];
const LETRAS=['Sem letras','No topo','Embaixo','No meio','Em volta'], ESTRELAS=5;
const cor=x=>'#'+(/^[0-9a-f]{6}$/.test(x)?x:'888888'), rgb=x=>[0,2,4].map(i=>parseInt(x.slice(i,i+2),16)), lum=x=>{ const [r,g,b]=rgb(x); return .299*r+.587*g+.114*b; }, dist=(a,b)=>{ const x=rgb(a),y=rgb(b); return Math.hypot((x[0]-y[0])*.9,(x[1]-y[1])*1.2,(x[2]-y[2])*.7); };
const tx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let nid=0;
// ---------- símbolos ----------
let S=null, pede=null;
const traco=k=>S?.get(k)?.[1]||'';
const simbolos=()=>pede||(pede=fetch('simbolos.json').then(r=>{ if (!r.ok) throw new Error('simbolos.json '+r.status); return r.json(); }).then(usar).catch(e=>{ pede=null; console.warn('símbolos',e); return null; }));
function usar(d){ S=new Map(d.flatMap(g=>g[1].map(([k,n,t])=>[k,[n,t]]))); S.grupos=d; completa(); return S; }
const completa=()=>{ if (S&&typeof document!=='undefined') document.querySelectorAll('[data-simb]').forEach(p=>{ const t=traco(p.dataset.simb); if (t){ p.setAttribute('d',t); p.removeAttribute('data-simb'); } }); };
// e: {f forma, d desenho, c [fundo, segunda, detalhe], s símbolo, t letras, l lugar das letras, e estrelas, b borda}. pega(s): traço do símbolo, se já baixou
function svg(e,o={}){
  const id=o.id||'br'+(nid++), [a,b,c]=e.c, F=FORMAS[e.f]||FORMAS[0], Dz=DESENHOS[e.d]||DESENHOS[0], d=F[1], T=String(e.t||'').slice(0,14), L=T?e.l:0, s=e.s?` ${(z=>z?`d="${z}"`:`data-simb="${e.s}"`)(traco(e.s))}`:'';
  const topo=L===1, base=L===2, volta=L===4, cx=50, cy=e.f===2||e.f===8?57:54;
  // faixa das letras na cor que mais separa do fundo; o símbolo leva contorno na cor do fundo para não sumir no desenho
  const contra=(x,l)=>l.find(y=>dist(x,y)>120)||(lum(x)>128?'111111':'ffffff'), fx=c, ft=contra(c,[a,b]);
  const corpo=Dz[1](cor(b)); let m=`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${R(0,0,100,114,cor(a))}${corpo}`;
  const letra=(x,y,h,w,q=ft,k=T)=>`<text x="${x}" y="${y}" font-family="'Arial Black',Arial,sans-serif" font-weight="900" font-size="${h}" fill="${cor(q)}" text-anchor="middle"${k.length*h*.72>w?` textLength="${w}" lengthAdjust="spacingAndGlyphs"`:''}>${tx(k)}</text>`;
  const [ak,ay]=ARO[e.f]||ARO[0], ar=27*ak; if (volta) m+=`<path fill-rule="evenodd" d="M-5-5H105V119H-5ZM50 ${(ay-ar).toFixed(1)}A${ar.toFixed(1)} ${ar.toFixed(1)} 0 0 0 50 ${(ay+ar).toFixed(1)} ${ar.toFixed(1)} ${ar.toFixed(1)} 0 0 0 50 ${(ay-ar).toFixed(1)}Z" fill="${cor(c)}"/><circle cx="50" cy="${ay}" r="${ar.toFixed(1)}" fill="none" stroke="${cor(a)}" stroke-width="1.6"/>`;
  if (topo) m+=R(0,0,100,33,cor(fx))+R(0,33,100,2,cor(ft)); m+='</g>';
  // onde cabe o símbolo
  let sz=58, sy=cy; if (topo){ sz=48; sy=66; } else if (base){ sz=48; sy=43; } else if (volta){ sz=39*ak; sy=ay; } else if (L===3) sz=0;
  if ((e.f===8||e.f===11)&&!volta) sz*=.82; if (e.f===2&&!volta) sz*=.95;
  if (s&&sz){ const k=sz/512, q=c, cont=dist(q,a)<90&&dist(q,b)<90?(lum(q)>128?'111111':'ffffff'):lum(q)>128?(lum(a)<lum(b)?a:b):(lum(a)>lum(b)?a:b); m+=`<g transform="translate(${(cx-sz/2).toFixed(2)} ${(sy-sz/2).toFixed(2)}) scale(${k.toFixed(4)})">${e.d||dist(q,a)<90?`<path${s} fill="${cor(cont)}" stroke="${cor(cont)}" stroke-width="46" stroke-linejoin="round"/>`:''}<path${s} fill="${cor(q)}"/></g>`; }
  if (topo) m+=`<g clip-path="url(#${id})">${letra(50,28,20,e.f===8?26:e.f===2?52:e.f===6?54:66)}</g>`;
  if (L===3) m+=`<g stroke="${cor(contra(c,[a,b]))}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${letra(50,T.length<3?74:T.length<4?70:66,T.length<2?62:T.length<3?48:T.length<4?36:26,70,c)}</g>`;
  if (volta){ const tr=31.6*ak, h=11.4*ak, w=Math.min(tr*4.7,T.length*h*1.02); m+=`<path id="${id}t" d="M50 ${(ay+tr).toFixed(1)}A${tr.toFixed(1)} ${tr.toFixed(1)} 0 1 1 50.01 ${(ay+tr).toFixed(1)}" fill="none"/><text font-family="'Arial Black',Arial,sans-serif" font-weight="900" font-size="${h.toFixed(1)}" fill="${cor(ft)}" text-anchor="middle"><textPath href="#${id}t" startOffset="50%"${T.length>5?` textLength="${w.toFixed(0)}" lengthAdjust="spacingAndGlyphs"`:''}>${tx(T)}</textPath></text>`; }
  const bd=e.b?c:lum(a)>200?'8a949c':null; if (e.b===2) m+=`<path d="${d}" fill="none" stroke="${cor(c)}" stroke-width="7"/><path d="${d}" fill="none" stroke="${cor(contra(c,[a,b]))}" stroke-width="2.4"/>`; else if (bd) m+=`<path d="${d}" fill="none" stroke="${cor(bd)}" stroke-width="${e.b?4.5:2}"/>`;
  if (base) m+=`<path d="M2 74Q50 86 98 74V94Q50 106 2 94Z" fill="${cor(fx)}" stroke="${cor(ft)}" stroke-width="1.6"/>${letra(50,95.6,15,76)}`;
  const n=Math.min(ESTRELAS,e.e|0); if (n) { const st='M0-7 1.9-2.3 7-2.2 3 1.1 4.4 6 0 3.1-4.4 6-3 1.1-7-2.2-1.9-2.3Z'; m=`<g transform="translate(7 15.5) scale(.86)">${m}</g>`+Array.from({length:n},(_,i)=>`<path transform="translate(${50+(i-(n-1)/2)*15} ${8.5+Math.abs(i-(n-1)/2)*1.6})" d="${st}" fill="${cor(e.ce||'f2b705')}" stroke="#0008" stroke-width=".7"/>`).join(''); }
  return `<svg class="${o.cl||'escudo'}" xmlns="http://www.w3.org/2000/svg" width="${o.w||40}" height="${Math.round((o.w||40)*1.14)}" viewBox="0 0 100 114" ${o.nome?`role="img" aria-label="${tx(o.nome)}"`:'aria-hidden="true"'}>${m}</svg>`;
}
return {FORMAS,DESENHOS,LETRAS,ESTRELAS,svg:(e,o)=>{ if (e.s&&!S&&typeof fetch!=='undefined') simbolos(); return svg(e,o); },simbolos,usar,get lista(){ return S; },cor,lum,dist};
})();
if (typeof module!=='undefined') module.exports=BRASAO;
