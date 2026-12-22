// Cartazes das Copas: desenhos próprios do jogo, um por edição, com a bola e um motivo do país-sede.
'use strict';
const CARTAZ=(()=>{
const L=120, A=168, n=x=>+x.toFixed(1);
const c=(x,y,r,f,o='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`, r=(x,y,l,a,f,o='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(l)}" height="${n(a)}" fill="${f}" ${o}/>`, p=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`, li=(d,f,w,o='')=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" ${o}/>`;
const t=(s,x,y,z,f,o={})=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" font-weight="${o.p||900}" text-anchor="${o.a||'middle'}" style="font-stretch:${o.e||125}%;letter-spacing:${o.l||0}px"${o.g?` transform="rotate(${o.g} ${x} ${y})"`:''}>${s}</text>`;
const seq=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join(''), rad=a=>a*Math.PI/180, pol=(x,y,q,a)=>[n(x+q*Math.cos(rad(a))),n(y+q*Math.sin(rad(a)))];
const raios=(x,y,q,k,f,d=0,w=.5)=>p(seq(k,i=>{ const s=360/k, a=d+i*s; return `M${x} ${y}L${pol(x,y,q,a)}L${pol(x,y,q,a+s*w)}Z`; }),f);
const estrela=(x,y,q,f,k=5,d=-90,m=.4)=>p('M'+seq(k*2,i=>pol(x,y,i%2?q*m:q,d+i*180/k)+(i<k*2-1?'L':'Z')),f);
const poli=(x,y,q,k,d=0)=>'M'+seq(k,i=>pol(x,y,q,d+i*360/k)+(i<k-1?'L':'Z'));
let idc=0;
// bolas de cada época
function bola(x,y,q,k,a='#b8742f',b='#5b3413'){ const id='cz'+idc++, cl=`clip-path="url(#${id})"`, cp=`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${q}"/></clipPath>`, w=n(Math.max(.8,q*.055));
  const D={
    gomos:()=>c(x,y,q,a)+`<g ${cl}>`+li(`M${x-q} ${y-q*.33}Q${x} ${y-q*.62} ${x+q} ${y-q*.33}M${x-q} ${y+q*.33}Q${x} ${y+q*.62} ${x+q} ${y+q*.33}M${x-q*.34} ${y-q*.46}V${y+q*.46}M${x+q*.34} ${y-q*.46}V${y+q*.46}M${x} ${y-q}V${y-q*.48}M${x} ${y+q}V${y+q*.48}`,b,w)+`</g>`+li(`M${x-q*.2} ${y-q*.08}H${x+q*.2}M${x-q*.2} ${y+q*.08}H${x+q*.2}`,b,w),
    couro:()=>c(x,y,q,a)+`<g ${cl}>`+li(`M${x-q*.3} ${y-q}L${x-q*.3} ${y+q}M${x+q*.3} ${y-q}V${y+q}M${x-q} ${y-q*.3}H${x-q*.3}M${x-q} ${y+q*.3}H${x-q*.3}M${x+q*.3} ${y-q*.3}H${x+q}M${x+q*.3} ${y+q*.3}H${x+q}`,b,w)+`</g>`,
    telstar:()=>c(x,y,q,'#fff')+`<g ${cl}>`+p(poli(x,y,q*.36,5,-90),'#111')+seq(5,i=>{ const [u,v]=pol(x,y,q*.98,-90+i*72); return p(poli(u,v,q*.34,5,90+i*72),'#111'); })+li(seq(5,i=>`M${pol(x,y,q*.36,-90+i*72)}L${pol(x,y,q*.72,-90+i*72)}`),'#111',w)+`</g>`,
    tango:()=>c(x,y,q,a==='#b8742f'?'#fff':a)+`<g ${cl}>`+seq(3,i=>{ const [u,v]=pol(x,y,q*.62,-90+i*120); return p(poli(u,v,q*.3,3,-90+i*120),b==='#5b3413'?'#1b1b1f':b)+li(`M${pol(x,y,q*.25,-90+i*120)}L${pol(x,y,q*.1,30+i*120)}`,'#1b1b1f',w); })+li(seq(3,i=>{ const [u,v]=pol(x,y,q*1.02,30+i*120); return `M${n(u-q*.52)} ${v}a${n(q*.52)} ${n(q*.52)} 0 1 0 ${n(q*1.04)} 0a${n(q*.52)} ${n(q*.52)} 0 1 0 ${n(-q*1.04)} 0`; }),b==='#5b3413'?'#1b1b1f':b,n(q*.15))+`</g>`,
    nova:()=>c(x,y,q,'#fff')+`<g ${cl}>`+seq(3,i=>{ const [u,v]=pol(x,y,q*.7,-90+i*120), [u2,v2]=pol(x,y,q*1.1,-40+i*120), [u3,v3]=pol(x,y,q*.12,-20+i*120); return p(`M${u} ${v}Q${pol(x,y,q*1.2,-65+i*120)} ${u2} ${v2}Q${pol(x,y,q*.7,-20+i*120)} ${u3} ${v3}Q${pol(x,y,q*.3,-70+i*120)} ${u} ${v}Z`,i%2?b:a); })+`</g>` };
  return `<defs>${cp}</defs>`+D[k](); }
const ARTE={
 // Uruguai: a torre do Centenário e o Sol de Maio
 1930:()=>r(0,0,L,A,'#f0dcae')+raios(60,74,150,24,'#e9b63c')+c(60,74,30,'#d8452c')+p('M52 128L55 26H65L68 128Z','#17335c')+p('M36 46Q48 58 54 60V68Q44 66 36 46ZM84 46Q72 58 66 60V68Q76 66 84 46Z','#17335c')+r(57,14,6,14,'#17335c')+p('M0 128Q60 112 120 128V168H0Z','#17335c')+p('M0 134Q60 118 120 134V139Q60 123 0 139Z','#f0dcae')+bola(94,30,13,'gomos')+t('1930',60,161,31,'#f0dcae'),
 // Itália: diagonais futuristas, a bola em velocidade
 1934:()=>r(0,0,L,A,'#efe6d2')+p('M0 168L120 20V58L38 168Z','#1c7a48')+p('M38 168L120 58V84L58 168Z','#fffaf0')+p('M58 168L120 84V122L84 168Z','#c8342a')+li('M2 132L70 46M-6 116L62 32M14 140L82 58','#2b2a28',2.2)+bola(88,38,20,'gomos','#a9662a')+t('1934',8,23,24,'#2b2a28',{a:'start',e:75}),
 // França: a torre e o globo
 1938:()=>r(0,0,L,A,'#1f3f86')+c(60,150,84,'#e8e2d0')+c(60,150,70,'#c23b30')+p('M60 18L64 66Q68 98 86 128H72Q66 108 60 106Q54 108 48 128H34Q52 98 56 66Z','#f5edd8')+r(53,64,14,4,'#1f3f86')+r(49,86,22,4,'#1f3f86')+bola(94,36,13,'gomos')+t('1938',60,160,31,'#f5edd8',{e:100}),
 // Brasil: o Pão de Açúcar com a bola no lugar do sol
 1950:()=>r(0,0,L,A,'#ffcf3f')+r(0,92,L,76,'#0b7f86')+bola(44,52,25,'gomos','#c07b34')+p('M44 126Q56 60 74 48Q92 50 96 92Q100 116 116 126Z','#0d5b3c')+p('M8 126Q18 98 34 96Q48 100 54 126Z','#127a4c')+li('M20 97L74 49','#3b2a12',1)+r(42,72,8,5,'#d8452c')+seq(4,i=>li(`M-4 ${131+i*8}q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0`,'#fdf3d2',i?1.6:2.4))+t('1950',60,24,27,'#0d5b3c',{e:125}),
 // Suíça: o Matterhorn
 1954:()=>r(0,0,L,A,'#cf2a27')+c(60,60,40,'#f7c7ad')+p('M6 132L50 52L62 26L70 48L82 74L116 132Z','#fff')+p('M62 26L70 48L82 74L116 132H74L64 96L70 76L60 60Z','#27405f')+bola(94,28,14,'couro','#d99a4d')+r(0,132,L,36,'#27405f')+t('1954',60,160,32,'#fff',{e:100})+r(12,16,6,18,'#fff')+r(6,22,18,6,'#fff'),
 // Suécia: a cruz nórdica
 1958:()=>r(0,0,L,A,'#1660a4')+r(30,0,20,A,'#ffce1f')+r(0,62,L,20,'#ffce1f')+bola(40,72,32,'couro','#c9843a')+t('19',86,40,42,'#fff',{e:75})+t('58',86,152,60,'#fff',{e:75}),
 // Chile: a bola em órbita sobre os Andes
 1962:()=>r(0,0,L,A,'#101d3f')+seq(26,i=>c((i*47)%118+1,(i*31)%96+2,i%4?.7:1.3,'#fff'))+li('M8 78A54 17 -18 0 0 112 44A54 17 -18 0 0 8 78','#e23b3b',4)+bola(60,60,27,'couro','#e0a04f')+li('M112 44A54 17 -18 0 1 8 78','#e23b3b',4)+p('M0 128L18 104L30 118L48 92L66 116L82 98L100 120L120 100V168H0Z','#fff')+p('M0 138L18 116L30 130L48 106L66 130L82 112L100 134L120 114V168H0Z','#2e62a8')+t('1962',60,161,30,'#fff',{e:100}),
 // Inglaterra: as torres de Wembley
 1966:()=>r(0,0,L,A,'#f3efe3')+p('M0 0L60 52L120 0H96L60 32L24 0Z','#c8242f')+p('M0 0V12L48 60H60V52Z','#1d2c6b')+p('M120 0V12L72 60H60V52Z','#1d2c6b')+[22,78].map(x=>r(x,78,20,62,'#1d2c6b')+p(`M${x-2} 78a12 12 0 0 1 24 0Z`,'#1d2c6b')+r(x+9,54,2,14,'#1d2c6b')+p(`M${x+11} 54h11v7h-11z`,'#c8242f')+r(x+4,88,3,14,'#f3efe3')+r(x+13,88,3,14,'#f3efe3')).join('')+r(0,112,L,28,'#1d2c6b')+p('M48 140V126a12 12 0 0 1 24 0v14Z','#f3efe3')+bola(60,86,15,'couro','#e2752b','#7a3310')+t('1966',60,163,28,'#c8242f'),
 // México: linhas em eco, como na arte gráfica da época
 1970:()=>r(0,0,L,A,'#ff3d8b')+seq(9,i=>c(60,62,78-i*8,i%2?'#ff3d8b':'#17120f'))+bola(60,62,18,'telstar')+r(0,112,L,56,'#17120f')+seq(3,i=>li(`M8 ${165-i*0}`,'#fff',0))+`<g style="paint-order:stroke" stroke-linejoin="round">${['#17120f','#ff9f1c','#17120f','#ffe14d'].map((f,i)=>`<text x="60" y="154" font-size="40" font-weight="900" text-anchor="middle" fill="#ff3d8b" stroke="${f}" stroke-width="${15-i*4}" style="font-stretch:112%">1970</text>`).join('')}</g>`,
 // Alemanha Ocidental: a cobertura do estádio de Munique
 1974:()=>r(0,0,L,A,'#141414')+p('M0 118Q16 96 24 50Q34 92 54 100Q62 78 70 34Q82 84 102 92Q110 80 114 62L120 84V130H0Z','#dfe6e4')+li('M24 50V130M70 34V130M114 62V130','#141414',1.6)+li('M0 124Q24 92 54 106Q82 84 120 102M10 104Q24 86 40 96M54 100Q70 72 92 90','#7d8d8b',1)+r(0,130,L,38,'#d3222a')+r(0,130,L,6,'#f6c21c')+bola(34,28,17,'telstar')+t('1974',60,162,30,'#fff',{e:100}),
 // Argentina: papel picado na camisa listrada
 1978:()=>r(0,0,L,A,'#fff')+seq(4,i=>r(i*34-6,0,18,A,'#74bde8'))+seq(40,i=>{ const x=(i*i*17+i*61)%116, y=(i*i*23+i*37)%118; return `<rect x="${x}" y="${y}" width="5.5" height="3.2" fill="${i%3?'#fff':'#e9b63c'}" stroke="#1d3557" stroke-width=".4" transform="rotate(${(i*57)%180} ${x+2} ${y+1})"/>`; })+bola(60,78,33,'tango')+r(0,126,L,42,'#1d3557')+t('1978',60,158,32,'#fff'),
 // Espanha: formas soltas, sol e estrela
 1982:()=>r(0,0,L,A,'#f7e9cf')+p('M14 40Q22 4 66 12Q112 22 104 62Q96 96 56 92Q8 88 14 40Z','#e2231a')+p('M66 58Q84 40 104 62Q98 92 66 92Q50 78 66 58Z','#ffc61a')+li('M20 118Q42 92 62 104T108 84M34 26L22 132M88 8Q74 54 96 124','#15120f',3.4)+estrela(26,112,10,'#1456a8',6)+bola(56,48,19,'tango')+c(98,118,6,'#15120f')+t('82',88,158,46,'#15120f',{e:112})+t('19',26,158,24,'#e2231a',{e:112}),
 // México: a pirâmide
 1986:()=>r(0,0,L,A,'#f2a03d')+raios(60,60,140,16,'#f7bd62')+c(60,54,28,'#c92a2a')+bola(60,54,20,'tango','#fff','#0d6b45')+[0,1,2,3,4].map(i=>r(42-i*9,92+i*9,36+i*18,9.4,i%2?'#0d6b45':'#0a5236')).join('')+p('M53 92H67L72 137H48Z','#f7e3bd')+seq(8,i=>r(50.5-i*.3,96+i*5.2,19+i*.6,1.4,'#c92a2a'))+r(0,136,L,32,'#c92a2a')+t('1986',60,162,29,'#fff',{e:112}),
 // Itália: os arcos do Coliseu
 1990:()=>r(0,0,L,A,'#132a5e')+c(60,34,60,'#1d3f86')+p('M4 120V72Q60 40 116 58V120Z','#f2ead9')+seq(7,i=>p(`M${10+i*15.2} ${92-Math.sin(i/6*3)*5}v-9a4.6 4.6 0 0 1 9.200 0v9z`,'#132a5e')+p(`M${10+i*15.2} 116v-13a4.6 4.6 0 0 1 9.200 0v13z`,['#0c8a4a','#0c8a4a','#132a5e','#132a5e','#132a5e','#d42b2b','#d42b2b'][i]))+bola(60,34,22,'tango','#fff','#132a5e')+r(0,120,40,6,'#0c8a4a')+r(40,120,40,6,'#fff')+r(80,120,40,6,'#d42b2b')+t('1990',60,158,32,'#fff',{e:112}),
 // Estados Unidos: faixas em onda e estrelas
 1994:()=>r(0,0,L,A,'#f6f2ea')+seq(5,i=>p(`M-4 ${70+i*17}Q30 ${46+i*17} 62 ${66+i*17}T124 ${54+i*17}v8.500Q92 ${88+i*17} 62 ${74.5+i*17}T-4 ${78.5+i*17}Z`,'#d32f3a'))+p('M0 0H120V38Q86 62 52 46T0 58Z','#1f2f6b')+seq(9,i=>estrela(10+i*13,12+(i%3)*11,4.2,'#fff'))+bola(74,74,22,'tango','#fff','#1f2f6b')+r(0,134,L,34,'#1f2f6b')+t('1994',60,161,30,'#fff',{e:100}),
 // França: a bola nasce como um sol no gramado azul
 1998:()=>r(0,0,L,A,'#2347a5')+c(60,96,58,'#f04a3e')+c(60,96,47,'#fff')+c(60,96,36,'#ffd23f')+bola(60,92,25,'tango','#fff','#2347a5')+p('M0 116Q60 92 120 116V168H0Z','#1b9a59')+li('M0 126Q60 102 120 126M60 104V168M36 168Q60 118 84 168','#fff',1.6)+t('98',60,34,38,'#fff',{e:125}),
 // Coreia do Sul e Japão: a pincelada
 2002:()=>r(0,0,L,A,'#f4f0e6')+li('M52 27A42 42 0 1 0 92 40','#15120f',11,'stroke-linecap="round"')+li('M52 21A48 48 0 0 0 14 80M92 40Q84 31 73 27M96 47Q86 34 70 30M106 74A47 47 0 0 1 70 114','#15120f',1.6,'stroke-linecap="round"')+bola(60,68,19,'nova','#d3202c','#c8a13a')+r(0,126,60,42,'#d3202c')+r(60,126,60,42,'#1d4aa0')+t('2002',60,157,31,'#fff',{e:112}),
 // Alemanha: a bola feita de estrelas
 2006:()=>r(0,0,L,A,'#101a3a')+(()=>{ const v=[...Array(6)].map((_,i)=>pol(60,66,40,i*60-60)).concat([...Array(5)].map((_,i)=>pol(60,66,19,i*72-90))); return li(`M${v.slice(0,6).join('L')}Z`+`M${v.slice(6).join('L')}Z`+v.slice(6).map((q,i)=>`M${q}L${v[(i+[1,2,3,4,0][i]-i+6)%6]}`).join(''),'#5a6fae',1)+v.map((q,i)=>estrela(q[0],q[1],i<6?6:4.6,i%3?'#fff':'#ffcf33')).join(''); })()+seq(22,i=>c((i*53)%118+1,(i*37)%128+2,.6,'#cfd8f5'))+p('M0 124Q60 108 120 124V134Q60 118 0 134Z','#0a0a0a')+p('M0 134Q60 118 120 134V144Q60 128 0 144Z','#d3222a')+p('M0 144Q60 128 120 144V168H0Z','#f6c21c')+t('2006',60,163,26,'#101a3a',{e:112}),
 // África do Sul: acácia no pôr do sol
 2010:()=>r(0,0,L,A,'#f58a1f')+c(60,78,52,'#fbb731')+bola(60,78,32,'nova','#1b8a4b','#d3222a')+p('M56 132Q60 104 52 92Q64 98 66 108Q70 96 84 90Q70 106 68 132Z','#2a1a12')+p('M12 90Q18 72 44 76Q52 62 74 70Q100 64 110 84Q92 94 70 88Q40 98 12 90Z','#2a1a12')+r(0,132,L,36,'#2a1a12')+seq(12,i=>p(`M${i*10} 142l5-8 5 8z`,['#1b8a4b','#ffd21f','#d3222a','#1d4aa0'][i%4]))+t('2010',60,164,24,'#ffd21f',{e:125}),
 // Brasil: folhas em volta da bola
 2014:()=>r(0,0,L,A,'#ffd21f')+[[-52,'#0b7a3e'],[-20,'#1ba85a'],[18,'#0b7a3e'],[52,'#1ba85a'],[90,'#0e5a8a'],[128,'#0b7a3e'],[162,'#1ba85a'],[198,'#0b7a3e'],[232,'#0e5a8a']].map(([a,f])=>`<g transform="translate(60 68) rotate(${a})">`+p('M22 0Q44 -20 74 -6Q92 4 74 10Q46 20 22 0Z',f)+li('M24 0Q48 -3 78 2M40 -2l8 -8M52 -2l8 -7M44 -1l9 7M56 0l8 6','#ffd21f',1.1)+'</g>').join('')+bola(60,68,25,'nova','#1ba85a','#ef6a2a')+r(0,128,L,40,'#0b7a3e')+t('2014',60,159,31,'#ffd21f',{e:125}),
 // Rússia: raios e cúpulas
 2018:()=>r(0,0,L,A,'#c3202b')+raios(60,54,150,20,'#d8392f')+c(60,54,30,'#efe2c4')+bola(60,54,23,'nova','#1d3f78','#c3202b')+[[14,104,9,'#1d3f78','#efe2c4'],[38,98,11,'#e8b23a','#1d8f7a'],[62,86,14,'#efe2c4','#1d3f78'],[86,98,11,'#1d8f7a','#efe2c4'],[108,106,9,'#e8b23a','#c3202b']].map(([x,y,q,a,b])=>p(`M${x} ${y-q*1.9}Q${x+q*.3} ${y-q} ${x+q} ${y-q*.2}Q${x+q*1.1} ${y+q*.8} ${x+q*.5} ${y+q}H${x-q*.5}Q${x-q*1.1} ${y+q*.8} ${x-q} ${y-q*.2}Q${x-q*.3} ${y-q} ${x} ${y-q*1.9}Z`,a)+li(`M${x-q*.6} ${y+q*.7}Q${x+q*.2} ${y} ${x+q*.3} ${y-q}M${x+q*.1} ${y+q}Q${x+q*.7} ${y+q*.5} ${x+q*.8} ${y-q*.1}`,b,q*.17)+r(x-q*.55,y+q,q*1.1,60,'#efe2c4')+r(x-q*.15,y+q+6,q*.3,9,'#c3202b')).join('')+r(0,134,L,34,'#1d3f78')+t('2018',60,161,29,'#fff',{e:112}),
 // Catar: a borda da bandeira e as dunas
 2022:()=>r(0,0,L,A,'#7a1532')+p('M0 0H30'+seq(9,i=>`L44 ${n(7+i*14)}L30 ${n(14+i*14)}`)+'V168H0Z','#f6ead8')+p('M0 126Q36 104 70 120T120 110V168H0Z','#d9a866')+p('M0 142Q40 122 76 138T120 130V168H0Z','#b97f43')+bola(82,60,24,'nova','#7a1532','#1d8f9a')+p('M60 20a16 16 0 1 0 20 12a13 13 0 1 1-20-12Z','#f6ead8','opacity="0"')+t('2022',62,162,30,'#fff8ea',{e:112}),
 // Canadá, Estados Unidos e México
 2026:()=>r(0,0,L,A,'#111')+r(0,0,40,112,'#d3202c')+r(40,0,40,112,'#1b3f9c')+r(80,0,40,112,'#0c8a4a')+p('M20 14l4 9 6-3-2 11 7-2-2 6 5 4-11 6 1 5-7-1v9h-2v-9l-7 1 1-5-11-6 5-4-2-6 7 2-2-11 6 3z','#fff')+estrela(60,34,17,'#fff')+raios(100,34,18,12,'#ffd21f')+c(100,34,9,'#ffd21f')+c(100,34,6.5,'#0c8a4a')+bola(60,92,28,'nova','#d3202c','#1b3f9c')+t('26',60,161,46,'#fff',{e:125}),
 // 2030: cem anos, seis países e três continentes
 2030:()=>r(0,0,L,A,'#0d1330')+[['#c60b1e',52],['#ffc400',46],['#0a7a4a',40],['#74bde8',34],['#d52b1e',28],['#ffffff',22]].map(([f,q],i)=>li(`M${60-q} 124V72A${q} ${q} 0 0 1 ${60+q} 72V124`,f,5.4)).join('')+bola(60,92,16,'nova','#ffc400','#0a7a4a')+t('2030',60,152,33,'#fff',{e:112})+t('100 anos de Copa',60,163,8.6,'#ffc400',{e:100,p:700}),
 // Arábia Saudita: dunas, palmeiras e a bola no lugar do sol
 2034:()=>r(0,0,L,A,'#0b5a3a')+raios(60,60,150,24,'#0f6b45')+bola(60,58,25,'nova','#e0a63b','#0b5a3a')+p('M0 108Q30 82 62 104T120 92V168H0Z','#e0a63b')+p('M0 124Q34 100 70 118T120 110V168H0Z','#c9822c')+[[22,70,34],[101,66,30]].map(([x,y,h])=>li(`M${x} ${y+h}Q${x+3} ${y+h*.5} ${x} ${y}`,'#12281d',3.2)+li(seq(7,i=>{ const [u,v]=pol(x,y,15,180+i*30); return `M${x} ${y}Q${n((x+u)/2)} ${n((y+v)/2-6)} ${u} ${n(v+5)}`; }),'#12281d',2.6)).join('')+t('2034',60,158,32,'#fff',{e:112})
};
// edições que ainda não têm sede: o motivo e as cores mudam de uma para a outra
const CORES=[['#12305e','#f2b51d','#e4572e','#f5efe0'],['#5c1a3a','#f29f3d','#2f9c95','#fbeedd'],['#0c4a4e','#f4d35e','#ee6c4d','#ffffff'],['#2b2d5b','#7bdff2','#f7a072','#ffffff']];
const futura=a=>{ const k=Math.max(0,(a-2038)/4|0), [f,x,y,b]=CORES[k%4], m=[()=>seq(6,i=>p(`M${-30+i*30} 124L${i*30} 0h15L${-15+i*30} 124Z`,i%2?x:y)),()=>seq(5,i=>c(60,62,66-i*11,i%2?f:i%4?y:x)),()=>seq(16,i=>{ const u=i%4*30, v=(i/4|0)*31; return p(i%3?`M${u} ${v}h30a30 31 0 0 1-30 31Z`:`M${u+30} ${v+31}h-30a30 31 0 0 1 30-31Z`,i%2?x:y); })][k%3](); return r(0,0,L,A,f)+m+c(60,62,33,f)+bola(60,62,27,'nova',y,x)+r(0,124,L,44,f)+t(a,60,157,32,b,{e:112}); };
// dec=1: só enfeite (o texto ao lado já diz qual é a Copa)
const svg=(a,dec)=>`<svg class="cartaz" viewBox="0 0 ${L} ${A}" ${dec?'aria-hidden="true"':`role="img" aria-label="Cartaz da Copa de ${a}"`}>${(ARTE[a]||(a>2034?()=>futura(a):ARTE[2030]))()}</svg>`;
return {svg,bola,anos:Object.keys(ARTE).map(Number).filter(a=>a<=2030)};
})();
if (typeof module!=='undefined') module.exports=CARTAZ;
