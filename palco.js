// Palco das câmeras em três dimensões: a tela que fica por cima do campo, o preparo feito aos poucos e a passagem de uma câmera para a outra.
// Quem desenha é visao.js; quem escolhe a câmera é cobranca.js (falta e pênalti) ou olhos.js (o jogo todo).
'use strict';
const PALCO=(()=>{
let cv=null, veu=null, ar=null, x=null, on=false, quente=false, ruim=false, w=0, h=0, ro=null, ult=0, conta=0, pesado=0;
const FORCA='modoc:3d', forcado=()=>{ try{ return localStorage.getItem(FORCA)==='1'; }catch{ return false; } };
const mede=()=>{ if (!ar) return; const r=ar.getBoundingClientRect(); w=r.width; h=r.height; };
// ctx: {S(), J(), boneco(i), epoca(lado)}
function abre(arena,ctx){ fecha(); ar=arena; x=ctx; cv=document.createElement('canvas'); cv.className='t3'; cv.setAttribute('aria-hidden','true'); veu=document.createElement('div'); veu.className='corta'; arena.querySelector('.tela').after(cv,veu); ro=new ResizeObserver(mede); ro.observe(arena); mede(); quente=on=false; conta=pesado=0; }
function fecha(){ if (!cv) return; ro?.disconnect(); VISAO.fecha(); cv.remove(); veu.remove(); cv=veu=ar=x=ro=null; on=quente=false; }
// nome nas costas: o último, a não ser que ele sozinho não diga nada. Antes de 1993 a camisa só tinha número
const camisa=p=>{ if (!p?.nome||x&&x.epoca(p.s)<1993) return ''; const l=p.nome.split(' '), u=l.at(-1); return p.nome.length<=11||l.length<2?p.nome:/^(jr\.?|júnior|junior|neto|filho|i+)$/i.test(u)?l.at(-2)+(u.length<4?' '+u:' '+u[0]+'.'):u; };
const lista=()=>{ const J=x.J(), S=x.S(), l=[]; J.P.forEach((p,i)=>{ const b=x.boneco(i); if (b) l.push([b.v,{nome:camisa(p)}]); }); for (const g of S.gente) l.push([g.v,{liso:1}]); return l; };
// um pouco por quadro, com a partida andando. No fim mede um quadro inteiro: aparelho que não dá conta fica com a câmera de sempre
function morno(ms=4){ if (!cv||ruim||on||!x.S()||!x.J()) return quente; if (quente&&++conta%20) return true; if (!VISAO.da()||!VISAO.liga(cv)){ ruim=true; return false; } if (!VISAO.aquece(x.S(),lista(),ms)) return quente; if (!quente){ quente=true; if (!forcado()) prova(); } return quente; }
function prova(){ mede(); const c={x:70,y:30,z:3,th:.1,fi:-.05,fov:.62}, t=[]; for (let i=0;i<3;i++){ const a=performance.now(); desenha(0,c); VISAO.espera(); t.push(performance.now()-a); } if (t[2]>140) ruim=true; else if (t[2]>45) VISAO.q=.65; ult=0; }
function desenha(dt,cam,op){ const t=performance.now(), g=t-ult; if (dt>0&&ult){ VISAO.ritmo(g); pesado=g>85&&g<400?pesado+g:Math.max(0,pesado-g*2); if (pesado>2600&&!forcado()) ruim=true; } ult=t; return VISAO.desenhar(x.S(),x.J(),dt,cam,{jog:x.boneco,nome:camisa,w,h,dpr:window.devicePixelRatio||1,...op}); }
function mostra(v){ if (on===v) return; on=v; ult=0; ar?.classList.toggle('em3d',v); }
const escuro=v=>ar?.classList.toggle('noescuro',v);
return {abre,fecha,morno,desenha,mostra,escuro,camisa,get da(){ return !!cv&&!ruim&&VISAO.da(); },get quente(){ return quente; },get on(){ return on; },get cv(){ return cv; },get w(){ return w; },get h(){ return h; }};
})();
if (typeof module!=='undefined') module.exports=PALCO;
