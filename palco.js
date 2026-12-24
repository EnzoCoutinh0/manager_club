// Palco das câmeras em três dimensões: a tela que fica por cima do campo, o preparo feito aos poucos e a passagem de uma câmera para a outra.
// Quem desenha é visao.js; quem escolhe a câmera é tv3.js (da cabine), olhos.js (de dentro do campo) ou cobranca.js (falta e pênalti).
'use strict';
const novoPALCO=VISAO=>{
let cv=null, veu=null, ar=null, x=null, on=false, base=false, pede=false, quente=false, ruim=false, fraco=false, custa=0, w=0, h=0, ro=null, ult=0, conta=0, pesado=0, lerdo=0;
const FORCA='modoc:3d', forcado=()=>{ try{ return localStorage.getItem(FORCA)==='1'; }catch{ return false; } };
const min1=v=>Math.min(1,v), mede=()=>{ if (!ar) return; const r=ar.getBoundingClientRect(); w=r.width; h=r.height; };
// ctx: {S(), J(), boneco(i), epoca(lado), def(): a imagem escolhida nas opções}
function abre(arena,ctx){ fecha(); ar=arena; x=ctx; cv=document.createElement('canvas'); cv.className='t3'; cv.setAttribute('aria-hidden','true'); veu=document.createElement('div'); veu.className='corta'; arena.querySelector('.tela').after(cv,veu); ro=new ResizeObserver(mede); ro.observe(arena); mede(); quente=on=pede=base=false; conta=pesado=lerdo=0; }
function fecha(){ if (!cv) return; ro?.disconnect(); VISAO.fecha(); cv.remove(); veu.remove(); cv=veu=ar=x=ro=null; on=quente=pede=base=false; }
// nome nas costas: o último, a não ser que ele sozinho não diga nada. Antes de 1993 a camisa só tinha número
const camisa=p=>{ if (!p?.nome||x&&x.epoca(p.s)<1993) return ''; const l=p.nome.split(' '), u=l.at(-1); return p.nome.length<=11||l.length<2?p.nome:/^(jr\.?|júnior|junior|neto|filho|i+)$/i.test(u)?l.at(-2)+(u.length<4?' '+u:' '+u[0]+'.'):u; };
const lista=()=>{ const J=x.J(), S=x.S(), l=[]; J.P.forEach((p,i)=>{ const b=x.boneco(i); if (b) l.push([b.v,{nome:camisa(p)}]); }); for (const g of S.gente) l.push([g.v,{liso:g.tipo==='arb'||g.tipo==='aux'?0:1}]); return l; };
// um pouco por quadro, com a partida andando. No fim mede um quadro inteiro: aparelho que não dá conta fica com a câmera de sempre
function morno(ms=4){ if (!cv||ruim||on||!x.S()||!x.J()) return quente; if (quente&&++conta%20) return true; if (!VISAO.da()||!VISAO.liga(cv)){ ruim=true; return false; } if (!VISAO.aquece(x.S(),lista(),ms)) return quente; if (!quente){ quente=true; if (!forcado()) prova(); } return quente; }
function prova(){ mede(); const c={x:70,y:30,z:3,th:.1,fi:-.05,fov:.62}, t=[], um=x.prova||(()=>desenha(0,c)); for (let i=0;i<3;i++){ const a=performance.now(); um(); VISAO.espera(); t.push(performance.now()-a); } if (t[2]>140) ruim=true; else if (t[2]>45) VISAO.q=.65; fraco=t[2]>60; if (fraco) VISAO.cine=0; else if (t[2]>30) VISAO.cine=min1(VISAO.cine); custa=t[2]; ult=0; }
function desenha(dt,cam,op){ const t=performance.now(), g=t-ult; if (dt>0&&ult&&!op?.filme){ if (x.def?.()!=='alta') VISAO.ritmo(g); pesado=g>85&&g<400?pesado+g:Math.max(0,pesado-g*2); if (pesado>2600&&!forcado()) ruim=true; if (base&&!forcado()){ lerdo=g>46&&g<400?lerdo+g:Math.max(0,lerdo-g*1.5); if (lerdo>4200&&VISAO.q<=.56){ lerdo=0; TV3.pesa(); } } } ult=op?.filme?0:t; return VISAO.desenhar(x.S(),x.J(),dt,cam,{jog:x.boneco,nome:camisa,w,h,dpr:(window.devicePixelRatio||1)*(x.def?.()==='leve'?.7:1),leve:x.def?.()==='leve',...op}); }
// base: a câmera da TV também é em 3D, e o palco fica à mostra entre uma câmera e outra
function mostra(v){ pede=v; v=v||base; if (on===v) return; on=v; ult=0; ar?.classList.toggle('em3d',v); }
const escuro=v=>ar?.classList.toggle('noescuro',v);
return {abre,fecha,morno,desenha,mostra,escuro,camisa,get da(){ return !!cv&&!ruim&&VISAO.da(); },get fraco(){ return fraco; },get custa(){ return custa; },get quente(){ return quente; },get on(){ return on; },set base(v){ base=v; if (cv) mostra(pede); },get cv(){ return cv; },get w(){ return w; },get h(){ return h; }};
};
const PALCO=novoPALCO(VISAO);
if (typeof module!=='undefined') module.exports=PALCO;
