// Aparência do treinador: rosto, roupa e cores. O mesmo desenho aparece no menu, na ficha e à beira do campo.
'use strict';
const TECNICO=(()=>{
const C=typeof CORPO!=='undefined'?CORPO:require('./corpo.js'), h=C.rgb, abs=Math.abs, esc=(c,f)=>c.map(x=>Math.max(0,Math.min(255,x*f)));
const claro=c=>.299*c[0]+.587*c[1]+.114*c[2];
const TRAJES=[['terno','Terno e gravata'],['blazer','Terno sem gravata'],['colete','Colete e camisa'],['agasalho','Agasalho'],['polo','Polo e calça'],['sobretudo','Sobretudo']];
const CABELOS=[[0,'Curto'],[1,'Raspado'],[2,'Topete'],[8,'Repartido'],[4,'Comprido'],[9,'Cacheado'],[5,'Black power'],[6,'Coque'],[3,'Moicano'],[7,'Careca']];
const BARBAS=['Sem barba','Por fazer','Cavanhaque','Cheia'];
// peito do terno: s é o lado (-1 a 1), f a frente, t a altura (0 cintura, 1 ombro)
const peito=(a,b,g,cor)=>(s,f,t)=>{ if (f<=0) return a; const w=abs(s), v=.52*(t-.25)/.75; if (t>.28&&w<v) return g&&w<.09+.05*(1-t)?g:b; if (t>.2&&w<v+.1&&w>v-.02) return cor||esc(a,.78); return t<.24&&w<.05?esc(a,.5):a; };
const PADRAO={pe:1,ca:0,es:8,ba:0,tr:'terno',c1:'26324a',c2:'f4f4f2',c3:'b3202c',c4:'1f2533',oc:0,bo:0};
function visual(o){ o={...PADRAO,...o}; const a=h(o.c1), b=h(o.c2), g=h(o.c3), q=h(o.c4), v={pele:C.PELE[o.pe]||C.PELE[1],cab:C.CAB[o.ca]||C.CAB[0],est:+o.es,barba:+o.ba,chut:o.tr==='agasalho'?[236,236,232]:[26,21,18],traje:1,manga:a,calca:q,oculos:o.oc?1:0};
  if (o.tr==='terno') v.roupa=peito(a,b,g);
  else if (o.tr==='blazer') v.roupa=peito(a,b,null);
  else if (o.tr==='colete'){ v.roupa=(s,f,t)=>f>0&&t>.62&&abs(s)<.4*(t-.55)?(abs(s)<.08?g:b):abs(s)>.84?b:f>0&&abs(s)<.035?esc(a,.6):a; v.manga=b; }
  else if (o.tr==='sobretudo'){ v.roupa=peito(a,b,g,esc(a,.7)); v.barra=1; }
  else if (o.tr==='agasalho'){ v.traje=2; const z=claro(a)>128?[24,26,30]:[244,244,240]; v.roupa=(s,f,t)=>abs(s)>.82?b:f>0&&abs(s)<.05?z:t>.9?b:a; }
  else { v.traje=3; v.roupa=(s,f,t)=>t>.86&&abs(s)<.4?b:f>0&&t>.6&&abs(s)<.05?esc(a,.7):a; }
  if (o.bo) v.bone=o.tr==='agasalho'||o.tr==='polo'?esc(a,.8):q; return v; }
// desenha numa tela própria, com fundo transparente
function pinta(cv,o,pose='maos',ang=1.35,k){ const w=cv.clientWidth||cv.width, d=Math.min(2,globalThis.devicePixelRatio||1), H=cv.clientHeight||cv.height; cv.width=Math.round(w*d/2); cv.height=Math.round(H*d/2); k=k||cv.height/2.02; const s=C.desenhar(visual(o),pose,ang,k,{q:.1}), g=cv.getContext('2d'), im=g.createImageData(cv.width,cv.height), X=(cv.width>>1)-s.ox, Y=cv.height-Math.ceil(k*.12)-s.oy, u=new Uint32Array(im.data.buffer);
  for (let y=0;y<s.h;y++) for (let x=0;x<s.w;x++){ const c=s.px[y*s.w+x], xx=X+x, yy=Y+y; if (c&&xx>=0&&yy>=0&&xx<cv.width&&yy<cv.height) u[yy*cv.width+xx]=c; } g.putImageData(im,0,0); }
// quem não tem aparência definida: terno nas Copas antigas, sorteado pelo nome
function sorteado(nome,ano,tons){ let x=2166136261; for (const c of String(nome)) x=Math.imul(x^c.charCodeAt(0),16777619)>>>0; const r=n=>{ x=Math.imul(x^x>>>13,1540483477)>>>0; return x%n; }, t=tons, esportivo=ano>=1970&&r(10)<(ano<1998?4:3); return {pe:t?t[0]+(t[0]>1?1:0):r(3),ca:t?t[1]:r(5),es:[8,0,8,1,7,2][r(6)],ba:r(ano<1990?9:4)?0:1+r(3),tr:esportivo?(r(3)?'agasalho':'polo'):ano<1954&&r(4)===0?'sobretudo':r(ano<1960?3:9)===0?'colete':ano>2006&&r(2)?'blazer':'terno',c1:['26324a','2b2d33','4a4f57','5a4a38','1c2a3a','6d6a62'][r(6)],c2:['f4f4f2','dfe7f0','f1ead8'][r(3)],c3:['b3202c','1f3f7a','2d5a3c','6a2a4a','c08a2a'][r(5)],c4:['1f2533','26272b','3a3530'][r(3)],oc:r(6)===0?1:0,bo:0}; }
return {TRAJES,CABELOS,BARBAS,PADRAO,visual,pinta,sorteado};
})();
if (typeof module!=='undefined') module.exports=TECNICO;
