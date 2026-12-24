// Tática: esquemas próprios, função de cada jogador, instruções do time e o efeito disso na partida simulada.
// Sem DOM, roda também no Node. No campo quem usa as funções e as instruções é o campo.js.
'use strict';
const TATICA = x => {
const {FORM,POS,SETOR,clamp,hash}=x, G=()=>x.G, P=i=>x.G.P[i];

// ---------- esquemas ----------
// Um esquema próprio é guardado no nome: "~" e as dez posições (posição.x.y). Assim ele viaja sozinho no jogo salvo e na partida pela internet.
const RE=/^~(\d{1,2}\.\d{1,2}\.\d{1,2}-){9}\d{1,2}\.\d{1,2}\.\d{1,2}$/, MIN=[1,2,2,1], MAX=[1,6,6,5], NSET=['goleiro','defensores','meias','atacantes'];
const cod=l=>'~'+l.slice(1).map(p=>p.map(Math.round).join('.')).join('-');
const conta=l=>{ const n=[0,0,0,0]; for (const p of l) n[SETOR[p[0]]]++; return n; };
// o que falta ou sobra num esquema, ou nada se ele vale
function falta(l){ const n=conta(l); for (const s of [1,2,3]){ if (n[s]<MIN[s]) return `Precisa de pelo menos ${MIN[s]===1?'um atacante':'dois '+NSET[s]}.`; if (n[s]>MAX[s]) return `São no máximo ${MAX[s]} ${NSET[s]}.`; } return ''; }
function le(k){ if (typeof k!=='string'||!RE.test(k)) return null; const l=[[0,50,93],...k.slice(1).split('-').map(p=>p.split('.').map(Number))]; for (const [q,a,b] of l.slice(1)) if (q<1||q>11||a<4||a>96||b<10||b>84) return null; return falta(l)?null:l; }
// procurar um esquema que não está na lista cria a entrada dele na hora, sem aparecer entre os prontos
Object.setPrototypeOf(FORM,new Proxy({},{get(_,k){ const l=le(k); if (!l) return undefined; Object.defineProperty(FORM,k,{value:l,enumerable:false}); return l; }}));
const vale=k=>typeof k==='string'&&(Object.hasOwn(FORM,k)||!!le(k)), meu=k=>typeof k==='string'&&k[0]==='~';
// a posição pela parte do campo onde o jogador foi solto
function zona(a,b){ const e=a<=23, d=a>=77; if (b>=66) return e?3:d?1:2; if (b>=55) return e?(b>=60?3:7):d?(b>=60?1:6):4; if (b>=42) return e?7:d?6:5; if (b>=28) return e?(b>38?7:10):d?(b>38?6:9):8; return a<=29?10:a>=71?9:11; }
// 3-4-2-1: conta as linhas de trás para a frente
function linhas(fm){ const l=FORM[fm].slice(1), n=[l.filter(p=>SETOR[p[0]]===1).length]; let u=null; for (const p of l.filter(p=>SETOR[p[0]]!==1).sort((a,b)=>b[2]-a[2])){ if (u===null||u-p[2]>8){ n.push(0); u=p[2]; } n[n.length-1]++; } while (n.length>4){ let k=1; for (let i=1;i<n.length-1;i++) if (n[i]+n[i+1]<n[k]+n[k+1]) k=i; n.splice(k,2,n[k]+n[k+1]); } return n.join('-'); }
let meus=[]; // [{n nome, k esquema}] guardados neste aparelho, valem em todos os modos
const nome=fm=>!meu(fm)?fm:meus.find(m=>m.k===fm)?.n||(FORM[fm]?linhas(fm):'4-4-2');
const GRUPOS=[['Quatro atrás',['4-3-3','4-4-2','4-2-3-1','4-1-4-1','4-3-1-2','4-4-1-1','4-2-2-2','4-3-2-1','4-5-1','4-2-1-3','4-2-4']],['Três atrás',['3-5-2','3-4-3','3-4-2-1','3-4-1-2']],['Cinco atrás',['5-3-2','5-4-1','5-2-3']],['De outras épocas',['WM','2-3-5']]];

// as opções de um <select>, com os esquemas guardados primeiro
const limpo=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const opcoes=at=>{ const op=(k,n)=>`<option value="${k}"${k===at?' selected':''}>${limpo(n)}</option>`, solto=meu(at)&&!meus.some(m=>m.k===at); return (meus.length||solto?`<optgroup label="Meus esquemas">${solto?op(at,nome(at)):''}${meus.map(m=>op(m.k,m.n)).join('')}</optgroup>`:'')+GRUPOS.map(([n,l])=>`<optgroup label="${n}">${l.map(f=>op(f,f)).join('')}</optgroup>`).join(''); };

// ---------- função de cada jogador ----------
// n nome, p posições, d o que faz, w atributos que pede [atributo, peso], s efeito em % [chances a favor, chances contra, posse], g e c: peso para marcar e
// para dar o passe, e cansaço. f é o que muda em campo: cu e su o quanto fica à frente com e sem a bola, cv o quanto abre, ch chute, cr cruzamento,
// rx o quanto os outros procuram por ele, ld passe longo, ma marcação, inf entra na área, run corre nas costas da zaga, dn vem para dentro, fd vai ao fundo, af afasta
const FUN={
 gol:{n:'Goleiro de área',p:[0],d:'Fica perto do gol e joga com segurança.'},
 gli:{n:'Goleiro líbero',p:[0],d:'Sai do gol para cobrir a zaga e ajuda a começar a jogada.',w:[[0,1],[2,2]],s:[.3,.5,.8],f:{su:.05}},
 lat:{n:'Lateral completo',p:[1,3],d:'Defende e sobe quando dá.'},
 lde:{n:'Lateral defensivo',p:[1,3],d:'Fica na linha de defesa e quase não sobe.',w:[[4,2],[5,1]],s:[-1.2,-1.8,0],g:.5,c:.5,f:{cu:-.1,su:-.01,cr:.5}},
 lap:{n:'Lateral apoiador',p:[1,3],d:'Passa do meio com a bola, vai ao fundo e cruza.',w:[[0,2],[2,1],[3,1]],s:[2,1.3,.2],g:1.2,c:1.5,e:1.05,f:{cu:.1,cv:1.06,cr:1.4,fd:1}},
 lin:{n:'Lateral por dentro',p:[1,3],d:'Com a bola, vira mais um no meio-campo.',w:[[2,2],[3,1],[4,1]],s:[.8,.6,1.3],c:1.1,f:{cu:.05,cv:.45,cr:.6,rx:.4}},
 zag:{n:'Zagueiro',p:[2],d:'Marca o atacante e protege a área.'},
 zco:{n:'Zagueiro construtor',p:[2],d:'Sai jogando e acha passes longos.',w:[[2,3],[3,1]],s:[1,.7,1],c:2.5,f:{cu:.03,ld:1,rx:.3}},
 zxe:{n:'Zagueiro xerife',p:[2],d:'Marca duro e afasta o perigo sem enfeitar.',w:[[4,2],[5,2]],s:[-.4,-1.6,-.6],f:{ma:1.35,af:1,cu:-.02}},
 vol:{n:'Volante',p:[4],d:'Marca e ajuda a sair com a bola.'},
 vma:{n:'Primeiro volante',p:[4],d:'Fica na frente da zaga e cobre quem sobe.',w:[[4,2],[5,1]],s:[-1,-2,-.1],g:.4,c:.6,f:{cu:-.08,su:-.02,ma:1.2,ch:.6}},
 vco:{n:'Volante construtor',p:[4],d:'Busca a bola perto da zaga e dita o jogo com passes longos.',w:[[2,3],[3,1]],s:[1.2,.8,1.2],g:.8,c:1.7,f:{cu:-.04,ld:1,rx:.7}},
 bab:{n:'Área a área',p:[4,5],d:'Defende, corre e chega para concluir.',w:[[5,2],[0,1],[4,1]],s:[1.6,-.2,-.2],g:1.4,c:1.1,e:1.07,f:{cu:.08,su:-.02,inf:.5}},
 mec:{n:'Meia central',p:[5],d:'Joga dos dois lados do campo.'},
 mar:{n:'Armador',p:[5],d:'Todos procuram por ele: passa, vira o jogo e acha espaços.',w:[[2,3],[3,1]],s:[1,.6,1.4],g:.8,c:1.6,f:{cu:-.02,ld:.6,rx:1,ch:.8}},
 min:{n:'Infiltrador',p:[5],d:'Aparece de surpresa dentro da área.',w:[[1,2],[0,2]],s:[1.9,1.2,-.5],g:1.7,c:.85,e:1.04,f:{cu:.12,ch:1.2,inf:1}},
 mab:{n:'Meia aberto',p:[6,7],d:'Joga pelo lado, ataca e volta.'},
 pon:{n:'Ponta',p:[9,10],d:'Joga aberto e decide pelo lance.'},
 pfu:{n:'Linha de fundo',p:[6,7,9,10],d:'Fica colado na linha, passa do lateral e cruza.',w:[[0,2],[3,1],[2,1]],s:[1.5,.2,-.1],g:.7,c:1.4,f:{cv:1.14,cu:.03,cr:1.5,ch:.65,fd:1}},
 pin:{n:'Por dentro',p:[6,7,9,10],d:'Sai do lado para o meio e chuta. Rende mais com o pé trocado.',w:[[1,2],[3,2]],s:[1.7,.5,.1],g:1.35,c:.9,f:{cv:.62,cu:.04,ch:1.3,cr:.45,dn:1}},
 pre:{n:'Recompõe',p:[6,7,9,10],d:'Volta para marcar e ajuda o lateral.',w:[[4,2],[5,2]],s:[-1,-1.7,.1],g:.8,c:.9,e:1.06,f:{su:-.1,cu:-.03,ma:1.1}},
 mei:{n:'Meia-atacante',p:[8],d:'Liga o meio ao ataque.'},
 mcl:{n:'Camisa 10',p:[8],d:'Joga solto, recebe entre as linhas e dá o último passe.',w:[[2,2],[3,2]],s:[1.7,1.1,.8],g:.9,c:1.5,f:{su:.05,rx:1,ld:.4,ch:.9}},
 seg:{n:'Segundo atacante',p:[8,11],d:'Chega perto do centroavante e finaliza.',w:[[1,2],[0,1],[3,1]],s:[1.8,.9,-.5],g:1.4,c:.9,f:{cu:.04,ch:1.2,inf:1}},
 ata:{n:'Centroavante',p:[11],d:'Referência no ataque.'},
 piv:{n:'Pivô',p:[11],d:'Segura a bola de costas, ganha pelo alto e prepara para quem vem.',w:[[5,3],[2,1]],s:[1.2,-.1,.5],g:.9,c:1.7,f:{cu:-.03,rx:.7,ch:.9}},
 fa9:{n:'Falso 9',p:[11],d:'Recua, puxa a zaga e abre espaço para os outros.',w:[[2,2],[3,2]],s:[.9,0,1.6],g:.75,c:2,f:{cu:-.12,rx:.9,ch:.85}},
 mov:{n:'Atacante móvel',p:[11],d:'Corre nas costas da zaga o jogo todo.',w:[[0,3],[3,1]],s:[1.7,.2,-.4],g:1.1,e:1.05,f:{run:1,cv:1.3}},
 are:{n:'Homem de área',p:[11],d:'Fica na área e finaliza de primeira.',w:[[1,3],[5,1]],s:[1.6,.3,-.7],g:1.3,c:.5,f:{cu:.05,ch:1.25,rx:-.4,cv:.6}}};
const PADRAO=['gol','lat','zag','lat','vol','mec','mab','mab','mei','pon','pon','ata'], LISTA=PADRAO.map((_,q)=>Object.keys(FUN).filter(k=>FUN[k].p.includes(q)));
const funcao=(t,k)=>{ const q=FORM[t.fm][k][0], f=t.fn?.[k]; return f&&FUN[f]?.p.includes(q)?f:PADRAO[q]; };
// o quanto o jogador tem do que a função pede, contra o normal de alguém da mesma força naquela posição
function jeito(p,f,q,a=x.atributos(p)){ const w=FUN[f].w; if (!w) return 0; let s=0,n=0; for (const [k,v] of w){ s+=(a[k]-p.o-x.PERF[q][k])*v; n+=v; } let v=s/n; if (f==='pin'&&p.ft!==2) v+=(q===9||q===6)===(p.ft===1)?2:-1.5; return v; }
const nota=v=>v>=2.5?2:v>=-1.5?1:0, NOTA=['Fraco','Bom','Ótimo'];
// ao mudar de esquema, cada um leva a função se ela existe na posição nova
const levar=(fn,xi,xn,fm)=>xn.map((id,k)=>{ const f=fn?.[xi.indexOf(id)]; return id>=0&&f&&FUN[f]?.p.includes(FORM[fm][k][0])?f:0; });
// a melhor função para quem está na vaga; g é o gosto do técnico, que muda de clube para clube
function escolhe(p,q,g=0){ const a=x.atributos(p); let b=0,bv=.15; for (const f of LISTA[q]){ const u=FUN[f]; if (!u.s) continue; const j=jeito(p,f,q,a); if (nota(j)===0) continue; const k=forca(j), v=(u.s[0]>0?u.s[0]*k:u.s[0])-(u.s[1]<0?u.s[1]*k:u.s[1])+u.s[2]*.35*k-1.05+((hash(f+g+q)%100)/100-.5)*1.3; if (v>bv){ bv=v; b=f; } } return b; }
const forca=v=>clamp(.8+v*.09,.1,1.25);

// ---------- instruções do time ----------
// a opção do meio é a neutra; em "Chegada ao gol" a neutra é a primeira
const FASES=[['Com a bola',[['rit','Ritmo',['Cadenciado','Normal','Acelerado']],['lar','Largura',['Por dentro','Normal','Bem aberto']],['sai','Saída de bola',['Toque curto','Mista','Bola longa']],['cri','Chegada ao gol',['Variada','Cruzar','Tabelar','Chutar de longe']]]],
 ['Sem a bola',[['lin','Linha de defesa',['Recuada','Média','Adiantada']],['pre','Pressão',['Esperar atrás','Normal','Pressão alta']],['mar','Marcação',['Por zona','Mista','Individual']]]],
 ['Quando a bola troca de dono',[['gan','Ao recuperar',['Segurar a bola','Decidir na hora','Contra-atacar']],['per','Ao perder',['Recompor','Decidir na hora','Pressionar']]]]];
const NEUTRO={rit:1,lar:1,sai:1,cri:0,lin:1,pre:1,mar:1,gan:1,per:1}, CH=Object.keys(NEUTRO), OPC={}; for (const [,l] of FASES) for (const [k,,o] of l) OPC[k]=o.length;
const ins=t=>t?.ins?t.ins:t?.press?{...NEUTRO,pre:2}:NEUTRO;
const limpaIns=i=>{ const o={...NEUTRO}; for (const k of CH) if (Number.isInteger(i?.[k])&&i[k]>=0&&i[k]<OPC[k]) o[k]=i[k]; return o; };
const limpaFn=(l,fm)=>FORM[fm].map(([q],k)=>FUN[l?.[k]]?.p.includes(q)?l[k]:0);
// jeitos prontos: est é o estilo que o resto do jogo já conhecia (0 equilibrado, 1 posse, 2 contra-ataque)
const JEITOS=[{n:'Equilibrado',d:'Sem exagero para lado nenhum.',est:0,i:{}},
 {n:'Posse de bola',d:'Toque curto, time adiantado e bola recuperada logo depois de perdida.',est:1,i:{rit:0,lar:2,sai:0,cri:2,lin:2,gan:0,per:2}},
 {n:'Contra-ataque',d:'Espera atrás e sai em velocidade quando rouba a bola.',est:2,i:{rit:2,lin:0,pre:0,gan:2,per:0}},
 {n:'Pressão total',d:'Sufoca o rival no campo dele. Cansa muito.',est:0,i:{rit:2,lin:2,pre:2,mar:2,gan:2,per:2}},
 {n:'Jogo pelos lados',d:'Abre o campo, vai ao fundo e cruza.',est:0,i:{lar:2,cri:1}},
 {n:'Bola longa',d:'Pula o meio-campo e procura o centroavante.',est:0,i:{rit:2,lar:1,sai:2,cri:1,lin:0,per:0}},
 {n:'Ferrolho',d:'Linhas juntas e recuadas, sem dar espaço.',est:2,i:{rit:0,lar:0,sai:2,lin:0,pre:0,gan:1,per:0}}];
JEITOS.forEach(j=>{ j.i={...NEUTRO,...j.i}; });
const qual=t=>{ const i=ins(t); return JEITOS.findIndex(j=>j.est===(t.est||0)&&CH.every(k=>j.i[k]===i[k])); };
// press é o que o resto do jogo lê para saber se o time marca em cima
const poe=(t,j)=>{ t.est=JEITOS[j].est; t.ins={...JEITOS[j].i}; t.press=t.ins.pre===2?1:0; return t; };
function mexe(t,k,v){ t.ins=limpaIns({...ins(t),[k]:v}); t.press=t.ins.pre===2?1:0; return t; }

// ---------- o que combina e o que não combina ----------
// Tudo o que a tática muda nas chances, em %. a: chances a favor, d: chances contra, m: posse, e: cansaço, l: as frases do auxiliar [boa ou ruim, texto, peso]
const med=(l,f)=>l.length?l.reduce((s,q)=>s+f(q),0)/l.length:0;
function leitura(t,frases){ const l=[], o={a:0,d:0,m:0,e:1,l}, sl=FORM[t.fm], i=ins(t), S=[]; const diz=(v,s)=>{ if (frases) l.push([v>0?1:0,typeof s==='function'?s():s,Math.abs(v)]); };
  t.xi.forEach((id,k)=>{ if (id<0) return; const p=P(id), q=sl[k][0], f=funcao(t,k), u=FUN[f], a=x.atributos(p), j=jeito(p,f,q,a), w=forca(j); S.push({k,p,q,f,u,a,j,x:sl[k][1],y:sl[k][2],n:p.n}); if (!u.s) return; const [A,D,M]=u.s; o.a+=A>0?A*w:A; o.d+=D<0?D*w:D; o.m+=M>0?M*w:M; if (nota(j)===0) diz(-1.2,`${p.n} não tem o que a função de ${u.n.toLowerCase()} pede.`); });
  const tem=(...f)=>S.filter(q=>f.includes(q.f)), de=(...q)=>S.filter(z=>q.includes(z.q)), soma=(a,d,m,s)=>{ o.a+=a; o.d+=d; o.m+=m; diz(a-d+m*.4,s); };
  for (const [q,...c] of [[1,6,9],[3,7,10]]){ const la=de(q)[0], pt=de(...c)[0]; if (la&&pt){ const f=la.f+pt.f; if (f==='lappin') soma(1.2,0,.2,()=>`${la.n} passa por fora enquanto ${pt.n} vem para dentro.`); else if (f==='lappfu') soma(-1.1,.2,0,()=>`${la.n} e ${pt.n} disputam o mesmo corredor.`); else if (f==='linpfu') soma(1,0,.4,()=>`${la.n} entra no meio e deixa a linha para ${pt.n}.`); else if (f==='linpin') soma(-1,.2,0,()=>`${la.n} e ${pt.n} vão os dois para dentro e ninguém fica na linha.`); else if (f==='lappre') soma(.2,-.7,0,()=>`${pt.n} cobre as subidas de ${la.n}.`); else if (f==='ldepin') soma(-.5,0,0,()=>`Com ${la.n} preso atrás e ${pt.n} por dentro, esse lado fica vazio no ataque.`); }
    else if (!la&&!pt&&!S.some(z=>q===1?z.x>=77:z.x<=23)) soma(-.6,1.6,0,`Não há ninguém no lado ${q===1?'direito':'esquerdo'}.`); }
  const ap=tem('lap'), seg=tem('vma','pre','vol').length; if (ap.length&&!seg) soma(0,ap.length,0,ap.length>1?'Ninguém cobre as subidas dos dois laterais.':()=>`Ninguém cobre as subidas de ${ap[0].n}.`);
  const fica=de(2).length+tem('lde','vma').length+de(1,3).filter(z=>z.f==='lat').length*.6+tem('vol','vco').length*.6; if (fica<3.1) soma(.3,(3.1-fica)*2.2,0,'Fica pouca gente atrás quando o time ataca.'); else if (fica>6.4) soma(-(fica-6.4)*1.4,-.3,0,'Quase ninguém sobe para ajudar o ataque.');
  const cruza=i.cri===1||tem('pfu').length+ap.length>1, alvo=tem('are','piv')[0], f9=tem('fa9')[0]; if (cruza&&alvo) soma(1.3,0,0,()=>`${alvo.n} é o alvo certo para os cruzamentos.`); else if (i.cri===1&&!alvo) soma(-1.4,0,0,f9?'Cruzar na área com um falso 9 rende pouco.':'Para cruzar, falta um homem de área ou um pivô.');
  if (f9){ const e=tem('pin','min','seg','bab'); if (e.length) soma(1.4,0,0,()=>`${e[0].n} ocupa o espaço que ${f9.n} abre.`); else soma(-1.5,0,0,()=>`Ninguém entra no espaço que ${f9.n} abre.`); }
  const mv=tem('mov')[0]; if (mv&&(i.gan===2||i.rit===2||i.sai===2)) soma(1,0,0,()=>`O time joga rápido e ${mv.n} corre nas costas da zaga.`);
  if (i.sai===2){ const pv=tem('piv')[0]; o.m-=1.6; if (pv) soma(1.1,0,0,()=>`A bola longa tem em quem parar: ${pv.n}.`); else if (!mv) soma(-.8,0,0,'A bola longa não tem um pivô para segurar.'); } else if (i.sai===0){ const c=tem('gli','zco','vco','lin'); o.m+=1.4; if (c.length) soma(.3*c.length,0,.3*c.length,()=>c.length>1?`${c[0].n} e ${c[1].n} ajudam na saída com toque curto.`:`${c[0].n} ajuda na saída com toque curto.`); }
  const ar=tem('mar','mcl','vco'); if (ar.length>2) soma(-.6,0,-.4,'São armadores demais pedindo a mesma bola.');
  const zg=de(2), vz=med(zg,z=>z.a[0]-z.p.o+8); if (i.lin===2){ o.m+=1.2; o.a+=1.2; const g=tem('gli')[0]; if (zg.length&&vz<-1.5) soma(0,Math.min(3,-vz*.5),0,'A zaga é lenta para jogar adiantada.'); if (g) soma(0,-.9,0,()=>`${g.n} cobre as costas da zaga adiantada.`); } else if (i.lin===0){ o.m-=1.2; o.a-=1.4; o.d-=1.8; }
  if ((i.pre===2||i.per===2)&&i.lin===0) soma(0,1.8,0,'Pressionar na frente com a linha recuada abre um buraco no meio.');
  if (i.pre===0){ o.e*=.95; o.m-=1.6; o.d-=1.4; o.a-=1.3; }
  if (i.per===2){ o.e*=1.05; o.d-=1.1; o.m+=.8; } else if (i.per===0){ o.e*=.98; o.d-=.9; o.a-=.8; }
  if (i.gan===2){ o.a+=.8; o.m-=1; } else if (i.gan===0){ o.a-=.9; o.m+=1.3; o.d-=.6; }
  if (i.rit===2){ o.e*=1.04; o.a+=1.2; o.d+=1; o.m-=1; } else if (i.rit===0){ o.e*=.97; o.a-=1; o.d-=1.1; o.m+=1.4; }
  if (i.mar===2){ o.e*=1.04; const df=med(de(1,2,3,4),z=>z.a[4]-z.p.o-x.PERF[z.q][4]+(z.a[0]-z.p.o-x.PERF[z.q][0])*.5); soma(0,-clamp(df*.4,-1.5,2),0,df>=0?'A defesa tem fôlego para marcar individualmente.':'A defesa sofre na marcação individual.'); }
  const la=S.filter(z=>z.x<=23||z.x>=77).length, md=S.filter(z=>z.q&&z.x>28&&z.x<72&&SETOR[z.q]===2).length; if (i.lar===2) la>=4?soma(.8,.2,0,'Há gente nos dois lados para jogar aberto.'):la<3&&soma(-1.4,.4,0,'Falta gente pelos lados para jogar aberto.'); else if (i.lar===0){ o.m+=.5; if (md<3) soma(-.8,0,0,'Falta gente no meio para jogar por dentro.'); }
  if (i.cri===3){ const c=S.filter(z=>[4,5,6,7,8,9,10].includes(z.q)), v=med(c,z=>z.a[1]-z.p.o-x.PERF[z.q][1]); soma(clamp(v*.5,-1.6,1.6),0,-.3,v>=0?'O time tem quem chute bem de longe.':'Falta quem chute bem de longe.'); } else if (i.cri===2){ const v=med(S.filter(z=>[5,8,9,10,11].includes(z.q)),z=>z.a[2]-z.p.o-x.PERF[z.q][2]); soma(clamp(.3+v*.4,-1.2,1.6),0,.3,v>-1?'O time tem passe para tabelar por dentro.':'Falta passe para tabelar por dentro.'); }
  o.S=S; o.i=i; return o; }
// o confronto: o que a tática de um rende contra a do outro
function contra(t,u,A=leitura(t),B=leitura(u),frases){ const l=[], o={a:0,d:0,m:0,l}, i=A.i, k=B.i; const soma=(a,d,m,s)=>{ o.a+=a; o.d+=d; o.m+=m; if (frases&&s) l.push([a-d+m*.4>0?1:0,s,Math.abs(a-d+m*.4)]); };
  const de=(Z,...q)=>Z.S.filter(z=>q.includes(z.q)), vel=(Z,...q)=>med(de(Z,...q),z=>z.a[0]), pas=(Z,...q)=>med(de(Z,...q),z=>z.a[2]), fis=(Z,...q)=>med(de(Z,...q),z=>z.a[5]);
  const lado=Z=>Z.S.filter(z=>(z.x<=23||z.x>=77)&&SETOR[z.q]>1).length, meio=Z=>Z.S.filter(z=>[4,5,8].includes(z.q)||z.f==='lin'||z.f==='fa9').length;
  const nm=clamp(meio(A)-meio(B),-3,3); if (nm) soma(nm*.35,0,nm*1.1,Math.abs(nm)>1?nm>0?'Temos mais gente no meio-campo do que eles.':'Eles têm mais gente no meio-campo do que nós.':'');
  if (i.gan===2){ if (k.lin===2||u.men>=3||k.per===2) soma(3,0,0,'Eles se expõem, e o nosso contra-ataque pega a defesa aberta.'); else if (k.lin===0||u.men<=1) soma(-2,0,0,'Eles não se abrem, então sobra pouco espaço para contra-atacar.'); }
  if (k.pre===2){ if (i.sai===2) soma(2,0,-.6,'A bola longa pula a pressão deles.'); else if (i.sai===0){ const v=pas(A,0,1,2,3,4,5)-pas(B,4,5,6,7,8,9,10,11); soma(clamp(v*.22+1,-1,2.4),clamp(1-v*.22,-.5,3),0,v>-3?'Temos passe para sair da pressão deles.':'É arriscado sair com toque curto contra a pressão deles.'); } }
  if (i.lin===2){ const v=vel(B,8,9,10,11)-vel(A,1,2,3), m=B.S.some(z=>z.f==='mov'); const d=clamp(v*.16+(m?1.2:0)+(k.gan===2?1:0)-1.4,-2.4,4.5); soma(0,d,0,d>.6?'Os atacantes deles são rápidos para a nossa linha adiantada.':d<-.6?'Eles não têm velocidade para explorar a nossa linha adiantada.':''); }
  if (k.lin===2){ const v=vel(A,8,9,10,11)-vel(B,1,2,3); if (A.S.some(z=>z.f==='mov')||i.sai===2||i.rit===2) soma(clamp(v*.1+.8,-.4,2.6),0,0,v>-4?'Há espaço nas costas da zaga deles.':''); }
  if (i.cri===1||A.S.filter(z=>z.f==='pfu'||z.f==='lap').length>1){ const v=Math.max(0,...de(A,11).map(z=>z.a[5]))-fis(B,2); if (de(A,11).length) soma(clamp(v*.14+.6,-1.4,2.2),0,0,v>2?'Nosso centroavante ganha dos zagueiros deles pelo alto.':v<-12?'Os zagueiros deles são fortes pelo alto.':''); }
  const bl=lado(B); if (i.lar===2) soma(bl<2?1.8:bl>3?-.6:.3,0,0,bl<2?'Eles deixam os lados livres.':''); else if (i.lar===0&&bl>=4) soma(0,.8,0,'Eles têm gente dos dois lados e nós fechamos por dentro.');
  if (k.lin===0||k.pre===0){ if (i.cri===3) soma(1.2,0,0,'Contra um time recuado, o chute de longe ajuda.'); if (i.rit===0&&t.est===1) soma(-.6,0,1,''); }
  return o; }
const FZ=.016; // quanto cada ponto da leitura vale nas chances
// multiplicadores das chances de cada lado: [time 0, time 1], a mudança na posse do time 0 e o cansaço de cada um
function efeito(T){ const A=leitura(T[0]), B=leitura(T[1]), a=contra(T[0],T[1],A,B), b=contra(T[1],T[0],B,A), k=v=>clamp(1+v*FZ,.78,1.28);
  return {x:[k(A.a+a.a+B.d+b.d),k(B.a+b.a+A.d+a.d)],m:clamp((A.m+a.m-B.m-b.m)*.55,-9,9),e:[A.e,B.e]}; }

// ---------- o técnico do outro time ----------
// o jeito de cada clube é sempre o mesmo na temporada, e muda com a força do adversário. df: força dele menos a do rival
const TIPO=[[[1,.34],[3,.62],[4,.82],[0,1]],[[0,.28],[1,.44],[2,.6],[3,.74],[4,.88],[5,.96],[6,1]],[[2,.36],[6,.58],[5,.76],[0,.92],[4,1]]];
const ident=(c,df)=>{ const v=(hash('tat'+c.n+(G().ano||0))%1000)/1000; return TIPO[df>4?0:df<-4?2:1].find(q=>v<q[1])[0]; };
// um dos jeitos prontos com as funções que combinam com cada um. Sem jeito escolhido, vale o do técnico
function deJeito(t,c,k){ poe(t,k); t.fn=t.xi.map((id,k)=>k&&id>=0?escolhe(P(id),FORM[t.fm][k][0],hash(c.n)%97):0); return t; }
const doTecnico=(t,c,df)=>deJeito(t,c,ident(c,df)), opJeito=k=>JEITOS.map((j,i)=>`<option value="${i}"${i===k?' selected':''}>${j.n}</option>`).join('');
// a sugestão do auxiliar: o jeito que rende mais pontos contra o rival com os jogadores escalados, sem mexer nas funções nem na postura.
// jg é o jogo (mando e campo neutro) e l o lado da pessoa. A conta usa as mesmas chances da partida simulada
const pois=(m,n)=>{ let p=Math.exp(-m); const o=[p]; for (let i=1;i<=n;i++) o.push(p*=m/i); return o; };
function pontos(a,b){ const A=pois(a,8), B=pois(b,8); let v=0,e=0; for (let i=0;i<9;i++) for (let j=0;j<9;j++){ if (i>j) v+=A[i]*B[j]; else if (i===j) e+=A[i]*B[j]; } return v*3+e; }
function conselho(t,u,jg={},l=0){ const v=JEITOS.map((j,k)=>{ const z=poe({...t,ex:[],en:{}},k), y={...u,ex:[],en:{}}, r=x.taxas({t:l?[y,z]:[z,y],eu:l,jg}); return [pontos(r[l],r[1-l])-(z.press?.07:0)-(z.ins.per===2?.02:0),k]; }), q=qual(t), at=q<0?null:v[q][0], [m,k]=v.slice().sort((a,b)=>b[0]-a[0])[0], ja=at!=null&&m-at<.035, z=poe({...t},ja?q:k), s=contra(z,u,leitura(z),leitura(u),1).l.filter(z=>z[0]).sort((a,b)=>b[2]-a[2]); return {k:ja?q:k,ja,v:Math.round(m*100)/100,at,l:s.slice(0,2).map(z=>z[1])}; }

// ---------- planos A, B e C ----------
const CP=['fm','men','est','press','ins','fn'], PL=['A','B','C'];
const tira=t=>Object.fromEntries(CP.map(k=>[k,t[k]&&typeof t[k]==='object'?JSON.parse(JSON.stringify(t[k])):t[k]]));
// guarda o plano em uso e põe o outro no lugar, com os mesmos onze jogadores
function plano(t,n){ t.pl=t.pl||[null,null,null]; t.pa=t.pa||0; if (n===t.pa) return t; t.pl[t.pa]=tira(t); const p=t.pl[n]||tira(t), de=t.fm; t.xi=p.fm===de?t.xi:x.remanejar(t.xi,de,p.fm); Object.assign(t,JSON.parse(JSON.stringify(p))); t.pa=n; t.fn=limpaFn(t.fn,t.fm); return t; }
// o plano n da tática guardada, valendo no time que está em campo (com vagas de quem foi expulso)
function noJogo(t,g,n){ const p=n===(g.pa||0)?tira(g):g.pl?.[n]; if (!p) return false; const de=t.fm, v=t.xi.slice(); if (p.fm!==de) t.xi=x.remanejar(t.xi,de,p.fm); for (const k of ['fm','men','est','press']) t[k]=p[k]; t.ins=limpaIns(ins(p)); t.fn=limpaFn(p.fn,p.fm); t.pn=n; return v; }
const garantir=t=>{ if (!t) return t; if (!vale(t.fm)) t.fm='4-4-2'; t.ins=t.ins?limpaIns(t.ins):{...NEUTRO,pre:t.press?2:1}; t.press=t.ins.pre===2?1:0; t.fn=limpaFn(t.fn,t.fm); t.pl=Array.isArray(t.pl)?[0,1,2].map(k=>t.pl[k]&&vale(t.pl[k].fm)?t.pl[k]:null):[null,null,null]; t.pa=t.pa||0; return t; };

return {opcoes,FUN,LISTA,PADRAO,FASES,NEUTRO,JEITOS,GRUPOS,NOTA,PL,MIN,MAX,cod,le,vale,meu,zona,linhas,nome,falta,conta,funcao,jeito,nota,levar,escolhe,ins,limpaIns,limpaFn,qual,poe,mexe,leitura,contra,efeito,ident,doTecnico,deJeito,opJeito,conselho,plano,noJogo,garantir,tira,get meus(){return meus},set meus(v){meus=v}};
};
if (typeof module!=='undefined') module.exports=TATICA;
