// Aparência do treinador: rosto, roupa e cores. O mesmo desenho aparece no menu, na ficha e à beira do campo.
'use strict';
const TECNICO=(()=>{
const C=typeof CORPO!=='undefined'?CORPO:require('./corpo.js'), h=C.rgb, abs=Math.abs, esc=(c,f)=>c.map(x=>Math.max(0,Math.min(255,x*f)));
const claro=c=>.299*c[0]+.587*c[1]+.114*c[2];
// cada roupa: código, nome e o que cada cor pinta
const P1='Paletó', TRAJES=[['terno','Terno e gravata',[['c1',P1],['c2','Camisa'],['c3','Gravata'],['c4','Calça']]],['blazer','Terno sem gravata',[['c1',P1],['c2','Camisa'],['c4','Calça']]],['gola','Blazer e gola alta',[['c1',P1],['c2','Gola alta'],['c4','Calça']]],['colete','Colete e gravata',[['c1','Colete'],['c2','Camisa'],['c3','Gravata'],['c4','Calça']]],['camisa','Camisa e gravata',[['c2','Camisa'],['c3','Gravata'],['c4','Calça']]],['sobretudo','Sobretudo',[['c1','Sobretudo'],['c2','Camisa'],['c3','Gravata'],['c4','Calça']]],['jaqueta','Jaqueta acolchoada',[['c1','Jaqueta'],['c2','Gola'],['c4','Calça']]],['moletom','Moletom com capuz',[['c1','Moletom'],['c2','Cordão'],['c4','Calça']]],['agasalho','Agasalho',[['c1','Agasalho'],['c2','Detalhes'],['c4','Calça']]],['polo','Polo e calça',[['c1','Polo'],['c2','Gola'],['c4','Calça']]],['camiseta','Camiseta e bermuda',[['c1','Camiseta'],['c2','Gola'],['c4','Bermuda']]]];
const CABELOS=[[0,'Curto'],[1,'Raspado'],[2,'Topete'],[8,'Repartido'],[9,'Cacheado'],[5,'Black power'],[4,'Comprido'],[12,'Chanel'],[11,'Rabo de cavalo'],[6,'Coque'],[17,'Para trás'],[22,'Gomalina'],[18,'Franja'],[13,'Cacheado, lados raspados'],[14,'Liso, lados raspados'],[20,'Twists'],[15,'Dreads'],[16,'Tranças'],[3,'Moicano'],[19,'Entradas'],[10,'Calvo em cima'],[7,'Careca']];
const BARBAS=[[0,'Sem barba'],[1,'Por fazer'],[4,'Bigode'],[2,'Cavanhaque'],[6,'Curta'],[3,'Cheia'],[5,'Longa']], ROSTOS=['Oval','Quadrado','Fino','Largo','Comprido','Marcado'], SOBR=['Fina','Média','Grossa'], CORCAB=['Preto','Castanho escuro','Castanho','Loiro','Grisalho','Branco','Ruivo'];
const CHAPEUS=['Nada','Boné','Gorro','Chapéu'], OCULOS=['Nenhum','De grau','Escuros'], PORTES=[[.92,'Magro'],[1,'Médio'],[1.1,'Forte']];
// as roupas dos técnicos reais vêm em um dígito
const TRD=['terno','blazer','colete','agasalho','polo','sobretudo'];
// peito do terno: s é o lado (-1 a 1), f a frente, t a altura (0 cintura, 1 ombro)
const peito=(a,b,g,cor)=>(s,f,t)=>{ if (f<=0) return a; const w=abs(s), v=.52*(t-.25)/.75; if (t>.28&&w<v) return g&&w<.09+.05*(1-t)?g:b; if (t>.2&&w<v+.1&&w>v-.02) return cor||esc(a,.78); return t<.24&&w<.05?esc(a,.5):a; };
// o rosto fica guardado pela aparência, porque a mesma pessoa é desenhada muitas vezes
const CARAS=new Map(), cara=(v,o,f,c)=>{ if (typeof ROSTO==='undefined') return; const id=[o.pe,o.ca,o.es,o.ba,o.oc,o.fx,o.so,o.ol,o.id].join(); let q=CARAS.get(id); if (!q){ if (CARAS.size>300) CARAS.clear(); CARAS.set(id,q=ROSTO.daCor(v,'tecnico'+(o.id||''),{fx:+o.fx||0,so:+o.so,ol:+o.ol})); } return ROSTO.mapa(q,f,c); };
const PADRAO={fx:0,so:1,ol:0,pe:1,ca:0,es:8,ba:0,tr:'terno',c1:'26324a',c2:'f4f4f2',c3:'b3202c',c4:'1f2533',c5:'0b7a3e',oc:0,bo:0,cc:0,cr:0,po:1};
function visual(o){ o={...PADRAO,...o}; const a=h(o.c1), b=h(o.c2), g=h(o.c3), q=h(o.c4), x=h(o.c5), v={pele:C.PELE[o.pe]||C.PELE[1],cab:C.CAB[o.ca]||C.CAB[0],est:+o.es,barba:+o.ba,chut:/agas|cami|molet/.test(o.tr)&&o.tr!=='camisa'?[236,236,232]:[26,21,18],traje:1,manga:a,calca:q,oculos:+o.oc||0,lg:(PORTES[o.po]||PORTES[1])[0]}; v.face=(f,c)=>cara(v,o,f,c);
  const cinto=[34,26,20];
  if (o.tr==='terno') v.roupa=peito(a,b,g);
  else if (o.tr==='blazer') v.roupa=peito(a,b,null);
  else if (o.tr==='gola'){ v.roupa=peito(a,b,null); v.gola=b; }
  else if (o.tr==='colete'){ v.roupa=(s,f,t)=>f>0&&t>.62&&abs(s)<.4*(t-.55)?(abs(s)<.08?g:b):abs(s)>.84?b:f>0&&abs(s)<.035?esc(a,.6):a; v.manga=b; }
  else if (o.tr==='camisa'){ v.roupa=(s,f,t)=>t<.07?cinto:f>0&&abs(s)<(t>.9?.1:.055+.05*(1-t))&&t>.16?g:f>0&&t>.88&&abs(s)<.3?esc(b,.88):b; v.manga=b; }
  else if (o.tr==='sobretudo'){ v.roupa=peito(a,b,g,esc(a,.7)); v.saia=a; }
  else if (o.tr==='jaqueta'){ v.traje=2; v.roupa=(s,f,t)=>t>.93?b:f>0&&abs(s)<.04?esc(b,.8):(t*6.5)%1<.16?esc(a,.62):a; v.manga=t=>(t*3.4+.3)%1<.18?esc(a,.62):a; v.gola=b; }
  else if (o.tr==='moletom'){ v.traje=2; const e=esc(a,.72), bolso=(s,t)=>t>.1&&t<.36&&abs(s)<.62-(t-.1)*.6; v.roupa=(s,f,t)=>t>.9?e:f>0&&t>.58&&abs(abs(s)-.15)<.045?b:f>0&&bolso(s,t)&&!(t>.13&&t<.32&&abs(s)<.54-(t-.1)*.6)?e:t<.05?e:a; v.gola=e; }
  else if (o.tr==='agasalho'){ v.traje=2; const z=claro(a)>128?[24,26,30]:[244,244,240]; v.roupa=(s,f,t)=>abs(s)>.82?b:f>0&&abs(s)<.05?z:t>.9?b:a; }
  else { v.traje=3; if (o.tr==='camiseta'){ v.curta=[238,238,234]; v.roupa=(s,f,t)=>t>.9&&abs(s)<.42?b:a; } else v.roupa=(s,f,t)=>t>.86&&abs(s)<.4?b:f>0&&t>.6&&abs(s)<.05?esc(a,.7):a; }
  // cachecol em volta do pescoço, com uma ponta na frente; crachá com cordão
  if (+o.cc){ const r=v.roupa, l=claro(x)>140?[40,40,44]:[244,244,240]; v.gola=x; v.roupa=(s,f,t)=>t>.86&&abs(s)<.62?x:f>0&&t>.3&&abs(s-.3)<.13?((t*9)%1<.3?l:x):r(s,f,t); }
  if (+o.cr){ const r=v.roupa; v.roupa=(s,f,t)=>f>0?t>.3&&t<.47&&abs(s)<.15?(t>.41?[30,90,200]:[248,248,246]):t>=.47&&t<.9&&abs(abs(s)-(t-.47)*.62)<.035?[30,90,200]:r(s,f,t):r(s,f,t); }
  // para o boneco em 3D: a roupa e as cores, que lá é desenhada com linhas
  v.corte={t:o.tr,a,b,g,x:+o.cc?x:null,cr:+o.cr?1:0,z:o.tr==='agasalho'?(claro(a)>128?[24,26,30]:[244,244,240]):null,y:1};
  const k=+o.bo; if (k){ const esp=v.traje>1; v.bone=k===3?esc(q,claro(q)<40?1.7:.95):+o.cc?x:esp?esc(a,.8):q; if (k===2) v.gorro=esc(v.bone,claro(v.bone)<60?1.7:.72); if (k===3){ v.chapeu=1; v.gorro=[24,22,22]; } } return v; }
// uma pessoa desenhada, com fundo transparente. Devolve a tela e onde ficam os pés
function boneco(o,pose,ang,k,q=.1){ const s=C.desenhar(visual(o),pose,ang,k,{q}), cv=document.createElement('canvas'); cv.width=s.w; cv.height=s.h; const g=cv.getContext('2d'), im=g.createImageData(s.w,s.h); new Uint32Array(im.data.buffer).set(s.px); g.putImageData(im,0,0); return {cv,ox:s.ox,oy:s.oy,cab:s.cab}; }
// desenha numa tela própria, com fundo transparente
function pinta(cv,o,pose='maos',ang=1.35,k){ const w=cv.clientWidth||cv.width, d=Math.min(2,globalThis.devicePixelRatio||1), H=cv.clientHeight||cv.height; cv.width=Math.round(w*d/2); cv.height=Math.round(H*d/2); k=k||cv.height/2.02; const b=boneco(o,pose,ang,k); cv.getContext('2d').drawImage(b.cv,(cv.width>>1)-b.ox,cv.height-Math.ceil(k*.12)-b.oy); }
// retrato do ombro para cima, guardado como imagem
const FEITOS=new Map();
function retrato(o,fundo='#cfd8d2'){ const id=JSON.stringify(o)+fundo; let u=FEITOS.get(id); if (u) return u; const T=88, k=150, b=boneco(o,'parado',1.42,k), cv=document.createElement('canvas'); cv.width=cv.height=T; const g=cv.getContext('2d'); g.fillStyle=fundo; g.fillRect(0,0,T,T); g.drawImage(b.cv,Math.round(T/2-b.ox-b.cab[0]),Math.round(T*.45-b.oy-b.cab[1])); u=cv.toDataURL('image/png'); if (FEITOS.size>60) FEITOS.clear(); FEITOS.set(id,u); return u; }
// quem não tem aparência definida: terno nas Copas antigas, sorteado pelo nome
const semente=nome=>{ let x=2166136261; for (const c of String(nome)) x=Math.imul(x^c.charCodeAt(0),16777619)>>>0; return n=>{ x=Math.imul(x^x>>>13,1540483477)>>>0; return x%n; }; };
const cores=r=>({c1:['26324a','2b2d33','4a4f57','5a4a38','1c2a3a','6d6a62'][r(6)],c2:['f4f4f2','dfe7f0','f1ead8'][r(3)],c3:['b3202c','1f3f7a','2d5a3c','6a2a4a','c08a2a'][r(5)],c4:['1f2533','26272b','3a3530'][r(3)]});
// formato do rosto, sobrancelha e olhos de quem não escolheu
const feicao=nome=>{ const r=semente('f'+nome); return {fx:r(6),so:r(3),ol:[0,0,1,1,2,4][r(6)],id:r(97)+1}; };
function sorteado(nome,ano,tons){ const r=semente(nome), t=tons, esportivo=ano>=1970&&r(10)<(ano<1998?4:3); return {pe:t?t[0]+(t[0]>1?1:0):r(3),ca:t?t[1]:r(5),es:[8,0,8,1,7,2][r(6)],ba:r(ano<1990?9:4)?0:1+r(3),tr:esportivo?(r(3)?'agasalho':'polo'):ano<1954&&r(4)===0?'sobretudo':r(ano<1960?3:9)===0?'colete':ano>2006&&r(2)?'blazer':'terno',...cores(r),oc:r(6)===0?1:0,bo:0,...feicao(nome)}; }
// aparência de um técnico real: pele, cor do cabelo, corte, barba, roupa, óculos e boné, um caractere para cada
function deCodigo(v,nome){ const d=[...v].map(z=>parseInt(z,36)); return {pe:d[0],ca:d[1],es:d[2],ba:d[3],tr:TRD[d[4]]||'terno',...cores(semente(nome)),oc:d[5],bo:d[6],...feicao(nome)}; }
// agasalho, moletom, jaqueta e polo saem nas cores do clube
const doClube=(o,k)=>k&&/agas|molet|jaq|polo|camiseta/.test(o.tr)?{...o,c1:k.a,c2:k.b===k.a?'f4f4f2':k.b,c5:k.a}:o;
// aparência que veio da página de outra pessoa: só passa o que existe aqui
function confere(o){ const r={...PADRAO}; if (!o||typeof o!=='object') return r; for (const [k,m] of [['pe',C.PELE.length-1],['ca',C.CAB.length-1],['es',22],['ba',6],['fx',5],['so',2],['ol',5],['oc',2],['bo',3],['cc',1],['cr',1],['po',2]]) if (Number.isInteger(o[k])&&o[k]>=0&&o[k]<=m) r[k]=o[k]; if (TRAJES.some(q=>q[0]===o.tr)) r.tr=o.tr; for (const k of ['c1','c2','c3','c4','c5']) if (/^[0-9a-f]{6}$/i.test(o[k])) r[k]=o[k]; return r; }
return {TRAJES,CABELOS,BARBAS,ROSTOS,SOBR,CORCAB,CHAPEUS,OCULOS,PORTES,PADRAO,confere,visual,pinta,boneco,retrato,sorteado,deCodigo,doClube};
})();
if (typeof module!=='undefined') module.exports=TECNICO;
