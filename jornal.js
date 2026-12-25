// Capa de jornal: depois dos jogos que marcam a temporada sai a capa do dia seguinte.
// Aqui se decide quais jogos merecem capa e se escreve a manchete, a linha fina e as chamadas, só com o que aconteceu na partida.
// Quem desenha a página é jornal_telas.js, e a foto é de foto3.js. Os jornais são inventados.
'use strict';
const JORNAL=x=>{
const {art,Art,hash,clamp,idade}=x, G=()=>x.G, P=i=>x.G.P[i], C=i=>x.G.C[i], meu=()=>x.meu(), MAX=24;
// um jornal por idioma: nome, cor da faixa e cor das letras. Todos se chamam travessão
const JORNAIS={ pt:['O Travessão','ffcf1a','14171c'], es:['El Travesaño','ff7a1f','14171c'], it:['La Traversa','6b4fd6','ffffff'], fr:['La Transversale','2f9fe0','ffffff'], de:['Die Querlatte','b6dc2c','14171c'], en:['The Crossbar','0fa38f','ffffff'] };
const LINGUA={ pt:'BR PT AO MZ CV GW ST TL MO', es:'AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE', it:'IT SM VA', fr:'FR MC BE LU SN CI CM ML BF GA CG CD TG BJ NE GN HT MA DZ TN MG KM DJ TD CF', de:'DE AT CH LI' };
const lingua=c=>{ for (const l in LINGUA) if (LINGUA[l].split(' ').includes(c)) return l; return 'en'; };

// ---------- palavras ----------
const NUM=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze'], num=n=>NUM[n]||String(n);
const curto=c=>x.D.ultra?c.n:c.nb||c.n, fem=c=>/^as? /.test(art(c,'o')), plu=c=>/^[oa]s /.test(art(c,'o')), genero=(c,m,f,mp,fp)=>plu(c)?fem(c)?fp:mp:fem(c)?f:m;
const campeao=c=>genero(c,'campeão','campeã','campeões','campeãs');
// nome curto de jogador, como sai em manchete
const chama=n=>{ const l=String(n||'').split(' '); if (String(n||'').length<=11||l.length<2) return n; let k=l.length-1; if (/^(jr\.?|júnior|junior|neto|filho|i+)$/i.test(l[k])) k--; while (k>1&&/^(de|da|do|dos|van|von|der|den|el|al|di|la|le|mac|san|ter|ten)$/i.test(l[k-1])) k--; return maius(l.slice(k).join(' ')); };
// artigo do nome de um campeonato: a Copa do Brasil, o Brasileirão
const compFem=n=>/^(copa|taça|supercopa|recopa|liga|laliga|la liga|premier|s[eé]rie|ligue|bundes|2\. bundes|3\. liga|champions|libertadores|sul|ultraliga|primera|primeira|segunda|terceira|division|divisi|eredivisie|serie|super ?liga|superliga|süper|eurocopa|olimp[ií]adas?|conference|europa)/i.test(n)||/\b(league|liga|lig|ligi|liiga|division|cup)\b/i.test(n);
const comp=(n,p)=>{ const f=compFem(n); return ({o:f?'a ':'o ',do:f?'da ':'do ',no:f?'na ':'no ',pelo:f?'pela ':'pelo '})[p]+n; };
const liga=n=>n.replace(/^Brasileirão /,''), maius=s=>s?s[0].toUpperCase()+s.slice(1):s, plural=(n,a,b)=>`${n} ${n===1?a:b}`;
const DIAS=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];

// ---------- os fatos do jogo ----------
// lances em ordem, a maior desvantagem, quem fez o gol que decidiu e quem fez mais gols
function fatos(M,r,lado=M.eu){ const g=G(), eu=lado, mh=M.jg.mh, c=C(M.t[eu].c), op=C(M.t[1-eu].c), gp=M.g[eu], gc=M.g[1-eu], pn=M.pen?[M.pen[eu],M.pen[1-eu]]:null, v=Math.sign(pn?pn[0]-pn[1]:gp-gc), gs=(M.gols||[]).slice().sort((a,b)=>a[1]-b[1]), k=mh||M.jg.k==null?null:g.cups.find(z=>z.id===M.jg.k)||null, lg=mh||k||x.naCopa()?null:g.L[meu().l];
  let a=0,b=0,pior=0,dec=null; for (const q of gs){ const antes=a-b; q[0]===eu?a++:b++; pior=Math.min(pior,a-b); if (v>0&&q[0]===eu&&antes<=0&&a-b>0) dec=q; } const meus=gs.filter(q=>q[0]===eu&&P(q[2])&&M.t[eu].xi.concat(M.t[eu].sai||[],M.t[eu].ex||[]).includes(q[2])), conta=new Map(); for (const q of meus) conta.set(q[2],(conta.get(q[2])||0)+1);
  const mais=[...conta].sort((p,q)=>q[1]-p[1]||(P(q[0]).o-P(p[0]).o))[0]||null, eleJ=g.jg&&M.jog&&conta.get(g.jg.p)?g.jg.p:null;
  const f={M,r,g,c,op,eu,gp,gc,pn,v,gs,meus,conta,mais,dec:dec&&conta.has(dec[2])?dec:null,pior,dif:gp-gc,k,lg,casa:eu===0&&!M.jg.neutro,neutro:!!M.jg.neutro,mata:!!M.jg.mata&&!(x.naCopa()&&!v),passa:x.naCopa()?v>0:!!M.passa,inaug:!!M.inaug&&eu===0,final:M.dec===2,comp:k?.n||M.jg.comp||lg?.n||'',fase:M.jg.fase||'',cla:M.cla||'',forca:(op.rep||50)-(c.rep||50),ele:eleJ};
  // quem vai na foto: o seu jogador, quem fez três, quem decidiu ou quem fez mais
  f.heroi=eleJ??(mais&&mais[1]>=3?mais[0]:f.dec?f.dec[2]:mais?.[0]??null); f.nh=f.heroi!=null?conta.get(f.heroi)||0:0; f.mh=f.heroi!=null?meus.filter(q=>q[2]===f.heroi).at(-1)?.[1]:null; if (lg){ const t=x.tabela(lg); f.tab=t; f.pos=t.findIndex(z=>z.i===c.i)+1; f.pts=c.t?.[0]||0; f.rest=resta(lg); } return f; }
// quantas rodadas a liga ainda tem, e se a colocação já não muda mais
const resta=l=>{ const s=G().sem*2+G().fase; return Object.keys(l.sm).filter(k=>+k>=s).length; };
const falta=(l,ci)=>{ const s=G().sem*2+G().fase; let n=0; for (const k in l.sm) if (+k>=s&&l.fx[l.sm[k]]?.some(j=>j[0]===ci||j[1]===ci)) n++; return n; };
const teto=(l,z)=>(z.t?.[0]||0)+3*falta(l,z.i);
function garantido(f){ const l=f.lg, t=f.tab; if (!l||!t||f.rest>8) return ''; const c=f.c, eu=c.t[0], n=t.length, vg=x.vagas(l), acima=f.rest?t.filter(z=>z.i!==c.i&&teto(l,z)>=eu).length:f.pos-1, max=teto(l,c), certo=f.rest?t.filter(z=>z.i!==c.i&&z.t[0]>max).length:f.pos-1;
  return acima===0?'tit':vg.s&&acima<vg.s?'ace':vg.d&&certo>=n-vg.d?'que':''; }

// ---------- que jogo merece capa ----------
// devolve [tipo, peso]. Com 55 ou mais sai capa, a não ser que tenha saído outra há pouco
function avalia(f){ const {M,v,dif,g}=f, z=g.jo.z, l=[], poe=(t,p)=>l.push([t,p]); const nacional=f.k&&/^(N|R)/.test(String(f.k.id)), grande=f.k&&!nacional, perto=/semi/i.test(f.fase)?3:/quartas/i.test(f.fase)?2:/oitavas/i.test(f.fase)?1:0;
  if (f.r?.tit) poe('tit',100); else if (f.final&&f.mata&&!f.passa) poe('vic',92);
  if (f.lg){ const q=garantido(f); if (q&&!z[q]){ z[q]=1; if (q==='tit') z.ace=1; poe(q,q==='tit'?100:88); } if (f.pos===1&&!z.lid&&f.rest<=f.lg.fx.length*.7&&f.rest>0){ z.lid=1; poe('lid',57); } }
  if (f.mata&&!f.final){ const p=perto*6+(grande?6:0)+(f.forca>8&&f.passa?6:0)+(f.forca<-8&&!f.passa?5:0)+(x.naCopa()?14:0); if (f.pn) poe(f.passa?'pev':'ped',62+p); else poe(f.passa?'pas':'eli',46+p); }
  if (f.cla&&v) poe(v>0?'clv':'cld',v>0?64+Math.min(6,dif*2):60+Math.min(6,-dif*2));
  if (dif>=4) poe('gov',60+dif*2); else if (dif<=-4) poe('god',60-dif*2);
  if (v>0&&!f.pn&&f.pior<=-2) poe('vir',69); else if (v>0&&f.pior<0&&f.dec&&f.dec[1]>=75) poe('vir',62);
  if (v>0&&dif===1&&f.dec&&f.dec[1]>=88) poe('fim',61+(f.dec[1]>=93?3:0));
  if (f.mais&&f.mais[1]>=3) poe('tri',59+f.mais[1]*2); if (f.ele!=null&&v>0&&f.nh>=2) poe('tri',58+f.nh*2);
  if (f.ele!=null&&!z.pri&&(g.P[f.ele].tg||0)<=f.nh&&!g.jo.pri){ g.jo.pri=1; poe('pri',90); }
  if (v>0&&f.forca>=12) poe('zeb',58+Math.min(8,f.forca/3|0));
  const inv=g.an?.inv||0, vit=g.an?.vit||0; if (v>=0&&inv>=10&&inv%5===0) poe('inv',56+Math.min(8,inv/5)); if (v>0&&vit>=6&&vit%2===0) poe('ser',55+vit/2);
  if (!g.jg&&v>0&&g.eu?.j===1&&!x.naCopa()) poe('est',60);
  if (f.inaug) poe('cas',95);
  return l.sort((a,b)=>b[1]-a[1])[0]||null; }

// ---------- a manchete ----------
const lugar=f=>/semi/i.test(f)?'na final':/quartas/i.test(f)?'na semifinal':/oitavas/i.test(f)?'nas quartas de final':'na próxima fase', ordinal=['','','bi','tri','tetra','penta','hexa','hepta','octa'];
const MANCHETES={
  cas:()=>['Casa nova','Portas abertas','Enfim em casa'],
  deu:f=>[`Deu ${curto(f.c)}`,f.heroi!=null&&`${f.M.cl?.noite?'Noite':'Tarde'} de ${chama(P(f.heroi).n)}`,'Valeu cada minuto'], nao:()=>['Não deu','Dia difícil','Faltou pouco'], igual:()=>['Tudo igual','Ninguém cedeu','Até o fim'],
  tit:f=>[f.seg>=2&&ordinal[f.seg]&&`${maius(ordinal[f.seg]+campeao(f.c))}!`,`É ${campeao(f.c)}!`,f.dono&&`${genero(f.c,'Dono','Dona','Donos','Donas')} ${f.dono}`,`A taça é ${art(f.c,'do')}`,'Para a história','Grito solto',`${curto(f.c)} no topo`,'A festa não tem hora'],
  vic:f=>[f.pn&&'Cruel','Faltou um passo','Tão perto','A taça escapou','O sonho parou na final','Doeu'],
  ace:f=>['Subiu!','A subida é real','Lugar de grande é em cima','Missão cumprida',/série [b-d]/i.test(f.comp)&&`Adeus, ${liga(f.comp)}`], que:()=>['Caiu','O dia mais triste','Hora de recomeçar','Sem chão'],
  pev:f=>[f.gol&&`Nas mãos de ${chama(f.gol.n)}`,'Haja coração','Sangue-frio','Na marca da cal','Do jeito mais sofrido'], ped:()=>['Parou nos pênaltis','Cruel','Faltou um','A cal não perdoa'],
  pas:f=>[/semi/i.test(f.fase)?'Na final!':/quartas/i.test(f.fase)?'Na semi!':'Passou!',/semi/i.test(f.fase)&&`Tem ${curto(f.c)} na final`,/semi/i.test(f.fase)&&'Falta um',/quartas/i.test(f.fase)&&'Entre os quatro',/oitavas/i.test(f.fase)&&'Entre os oito','O sonho continua','Segue a caminhada'],
  eli:f=>['Fim da linha','Acabou o sonho','Ficou pelo caminho',f.casa&&'Caiu em casa',/primeira|segunda|oitavas/i.test(f.fase)&&'Cedo demais'],
  clv:f=>[!/^(el|le|il|der|the|la) /i.test(f.cla)&&!/^clássico$/i.test(f.cla)&&!compFem(f.cla)&&`O ${f.cla} é ${art(f.c,'do')}`,'O clássico tem dono',`Quem manda é ${art(f.c,'o')}`,'Dia de festa','Clássico se ganha','Rival calado'], cld:()=>['Doeu','O rival levou','Clássico para esquecer','Dívida com a torcida','Sem resposta'],
  gov:f=>['Atropelou','Passeio','Que baile!','Sem piedade','Chuva de gols',f.gp<=8&&`${maius(num(f.gp))} vezes ${curto(f.c)}`], god:f=>['Vexame','Apagão','Nada deu certo','Para esquecer',f.gc<=9&&`Levou ${num(f.gc)}`],
  vir:f=>['Que virada!','Acreditou até o fim','A volta por cima',f.pior<=-2&&'Do inferno ao céu',`De virada, ${curto(f.c)}`], fim:f=>['No último suspiro',f.dec&&f.dec[1]<=99&&`Aos ${f.dec[1]}!`,'No apagar das luzes','Haja coração','Só acaba quando termina'],
  tri:f=>[f.nh>=2&&`${chama(P(f.heroi).n)} faz ${num(f.nh)}`,`${f.M.cl?.noite?'Noite':'Tarde'} de ${chama(P(f.heroi).n)}`,f.nh===3&&`${chama(P(f.heroi).n)}, ${chama(P(f.heroi).n)} e ${chama(P(f.heroi).n)}`,f.nh>=3&&'A bola é dele',f.nh>=4&&'Fora de série'],
  zeb:()=>['Quem diria','O gigante caiu','Derrubou o favorito','Ninguém esperava'], lid:f=>[genero(f.c,'Líder!','Líder!','Líderes!','Líderes!'),'Olha quem está em cima','No topo',`${curto(f.c)} na ponta`],
  inv:f=>[`${f.g.an.inv} jogos sem perder`,'Ninguém segura','Quem para esse time?'], ser:f=>[`${f.g.an.vit} vitórias seguidas`,'Ninguém segura','Quem para esse time?'], est:f=>['Com o pé direito','Começou bem',`Prazer, ${chama(f.g.eu.n)}`],
  pri:f=>[idade(P(f.heroi))<=20&&'O garoto resolve',`Prazer, ${chama(P(f.heroi).n)}`,'Guarde este nome','Nasce uma estrela'] };
function manchete(t,f,k){ const usadas=new Set(G().jo.l.slice(-9).map(z=>z.m)), l=MANCHETES[t](f).filter(Boolean), livres=l.filter(s=>!usadas.has(s)), q=livres.length?livres:l, certa=t==='tit'&&f.seg>=2&&!usadas.has(q[0]); return q[certa?0:k%q.length]; }

// ---------- a linha fina ----------
const marcou=l=>`Marcou ${l.map(m=>m>1?'aos '+m:'no primeiro minuto').join(', ').replace(/, (aos \d+)$/,' e $1')}${l[0]>1?' minutos':''}.`;
const quando=(m,M)=>m>90?(M.pro?'na prorrogação':'nos acréscimos'):m<=45?`aos ${m} do primeiro tempo`:`aos ${m-45} do segundo tempo`;
function linha(t,f){ const {c,op,gp,gc,pn,v,M}=f, O=Art(c,'o'), o=art(op,'o'), pl=plu(c), vb=(s,p)=>pl?p:s, N=f.heroi!=null?P(f.heroi).n:null;
  const com=v>0&&N&&!pn?f.nh>=3?`, com ${num(f.nh)} gols de ${N}`:f.dec&&f.dec[2]===f.heroi&&f.dec[1]>=75?`, com gol de ${N} ${quando(f.dec[1],M)}`:f.nh===2?`, com dois gols de ${N}`:gp===1?`, com gol de ${N} ${quando(f.meus[0][1],M)}`:gp===2&&f.meus.length?`, com gol de ${N}`:'':'';
  const pp=pn&&(v>0?pn[0]+' a '+pn[1]:pn[1]+' a '+pn[0]), base=pn?gp===gc?`${O} ${vb('empata','empatam')} em ${gp} a ${gc} com ${o} e ${v>0?vb('vence','vencem'):vb('perde','perdem')} por ${pp} nos pênaltis`:gp>gc?`${O} ${vb('vence','vencem')} ${o} por ${gp} a ${gc}${v>0?` e, nos pênaltis, por ${pp}`:`, mas ${vb('perde','perdem')} por ${pp} nos pênaltis`}`:`${O} ${vb('perde','perdem')} por ${gc} a ${gp} para ${o}, ${v>0?`mas ${vb('vence','vencem')} por ${pp} nos pênaltis`:`e também nos pênaltis, por ${pp}`}`:v>0?`${O} ${f.pior<0?vb('vira sobre','viram sobre')+' '+o+' e '+vb('vence','vencem'):(f.dif>=4||f.dif===3&&!gc?vb('goleia','goleiam'):vb('vence','vencem'))+' '+o} por ${gp} a ${gc}`:v<0?`${O} ${vb('perde','perdem')} por ${gc} a ${gp} para ${o}`:`${O} ${vb('empata','empatam')} em ${gp} a ${gc} com ${o}`;
  const s2=f.M.jg.ag&&x.soma2?x.soma2(M):null, soma=s2&&!pn?` (${s2[f.eu]} a ${s2[1-f.eu]} na soma dos dois jogos)`:'', mas=!pn&&(v<0&&/^(tit|pas)$/.test(t)||v>0&&/^(vic|eli)$/.test(t)), junta=s=>pn||f.pior<0&&v>0&&!com?`${base}. ${maius(s)}`:`${base}${com||mas?com+',':''} ${mas?'mas':'e'} ${s}`;
  if (/terceiro/i.test(f.fase||'')&&v) return junta(v>0?`${vb('fica','ficam')} com o terceiro lugar ${comp(f.comp,'do')}.`:`${vb('fica','ficam')} em quarto ${comp(f.comp,'no')}.`);
  switch (t){ case 'tit': return junta(`${vb('é','são')} ${campeao(c)} ${comp(f.comp,'do')}${f.lg&&f.rest>0?`, com ${plural(f.rest,'rodada','rodadas')} de antecedência`:''}${soma}.`);
    case 'vic': return junta(`${vb('fica','ficam')} com o vice ${comp(f.comp,'do')}${soma}.`); case 'ace': return junta(`${vb('garante','garantem')} o acesso${f.cima?`: no ano que vem ${vb('joga','jogam')} ${comp(f.cima,'o')}`:''}.`); case 'que': return junta(`${vb('está','estão')} ${genero(c,'rebaixado','rebaixada','rebaixados','rebaixadas')}. No ano que vem, a volta por cima começa ${f.baixo?comp(f.baixo,'no'):'uma divisão abaixo'}.`);
    case 'pev': case 'pas': return junta(`${vb('está','estão')} ${lugar(f.fase)} ${comp(f.comp,'do')}${soma}.`); case 'ped': case 'eli': return junta(`${vb('está','estão')} fora ${lugar(f.fase)==='na final'?'da final ':''}${comp(f.comp,'do')}${soma}.`);
    case 'lid': return junta(`${vb('assume','assumem')} a ponta ${comp(f.comp,'do')} com ${plural(f.pts,'ponto','pontos')}.`); case 'inv': return junta(`${vb('chega','chegam')} a ${f.g.an.inv} jogos sem perder na temporada.`); case 'ser': return junta(`${vb('chega','chegam')} a ${num(f.g.an.vit)} vitórias seguidas.`);
    case 'cas': return `${x.estadio(c)} abre com ${(M.pub||0).toLocaleString('pt-BR')} pessoas. ${base}${com}.`; case 'est': return `Na estreia de ${f.g.eu.n}, ${base[0].toLowerCase()+base.slice(1)}${com}.`; case 'pri': return `${base}. ${N}, de ${idade(P(f.heroi))} anos, faz o primeiro gol como profissional.`; }
  const onde=f.cla&&(t==='clv'||t==='cld')&&!/^(el|le|il|der|the|la) /i.test(f.cla)?` no ${f.cla==='Clássico'?'clássico':f.cla}`:''; return f.lg?`${base}${onde}${com}. ${maius(vb('está','estão'))} em ${f.pos}º lugar, com ${plural(f.pts,'ponto','pontos')}.`:`${base}${onde}${com}, ${comp(f.comp,'pelo')}.`; }

// ---------- as chamadas ----------
const dia=j=>DIAS[(j.dia!=null&&x.naCopa()?new Date(G().ini+j.dia*864e5):x.data(j.s,j.f?6:3)).getUTCDay()];
// [título, texto]: o que mais aconteceu no mundo do jogo no mesmo dia
function chamadas(f){ const l=[], {c,g,M,r}=f, cu=curto; const fer=(M.les||[]).map(P).find(p=>p&&p.c===c.i&&p.le>1); if (fer) l.push([`${chama(fer.n)} sai machucado`,`${fer.n} deve voltar em cerca de ${plural(Math.max(2,Math.round(fer.le)),'semana','semanas')}.`]);
  const ou=(r?.outros||[]).filter(o=>o.h!==c.i&&o.a!==c.i&&o.x), pes=o=>{ const d=Math.abs(o.x.h-o.x.a), [a,b]=o.x.h>o.x.a?[C(o.h),C(o.a)]:[C(o.a),C(o.h)]; return d*3+(o.x.h+o.x.a)*.6+(d?Math.max(0,(b.rep||0)-(a.rep||0))*.35:0)+((a.rep||0)+(b.rep||0))*.02; }, m=ou.slice().sort((a,b)=>pes(b)-pes(a))[0];
  if (m){ const d=m.x.h-m.x.a, w=C(d>=0?m.h:m.a), p=C(d>=0?m.a:m.h), a=Math.max(m.x.h,m.x.a), b=Math.min(m.x.h,m.x.a); l.push(d?[`${cu(w)} ${Math.abs(d)>=4?plu(w)?'goleiam':'goleia':plu(w)?'batem':'bate'} ${cu(p)===p.n?art(p,'o'):art({n:cu(p)},'o')}`,`Placar de ${a} a ${b} ${f.lg?'na mesma rodada':'na mesma fase'}.`]:[`${cu(w)} e ${cu(p)} empatam`,`Placar de ${a} a ${b} ${f.lg?'na mesma rodada':'na mesma fase'}.`]); }
  if (f.lg&&f.tab?.length>1&&f.rest>0&&f.lg.fx.length-f.rest>=5){ const [a,b]=f.tab, d=a.t[0]-b.t[0]; l.push(a.i===c.i?[d?`${maius(num(d))} ${d===1?'ponto':'pontos'} na frente`:'Disputa ponto a ponto',`${cu(a)} tem ${a.t[0]} pontos e ${cu(b)}, ${b.t[0]}. ${f.rest===1?'Falta uma rodada':`Faltam ${f.rest} rodadas`}.`]:[`${cu(a)} segue na ponta`,`Tem ${a.t[0]} pontos. ${cu(c)} está em ${f.pos}º, com ${f.pts}.`]); }
  const px=(x.agenda(1)||[])[0]; if (px&&!g.jg){ const o=C(px.h===c.i?px.a:px.h); if (o) l.push([`Agora vem ${art(o,'o')}`,`${maius(`${dia(px)}, ${x.naCopa()&&px.onde?(/^Cidade/.test(px.onde[1])?'na ':/^(Rio de Janeiro|Porto|Recife|Cairo)$/.test(px.onde[1])?'no ':'em ')+px.onde[1]:px.neutro?'em campo neutro':px.h===c.i?'em casa':'fora de casa'}, ${comp(px.comp,'pelo')}.`)}`]); }
  if (f.lg){ const a=x.artilheiros(f.lg,1)[0]; if (a?.g>=4) l.push([`${chama(a.n)} é o artilheiro`,`O jogador ${art(C(a.c)||c,'do')} já fez ${plural(a.g,'gol','gols')} ${comp(f.comp,'no')}.`]); }
  return l.slice(0,4).filter(z=>z[0].length<=44&&z[1].length<=96).slice(0,3); }

// ---------- a capa ----------
const DONO={lib:'da América',ucl:'da Europa',afc:'da Ásia',caf:'da África',inter:'do mundo',mun:'do mundo'};
const FOTO={tit:'taca',vic:'triste',ace:'grupo',que:'triste',pev:'luva',ped:'triste',pas:'grupo',eli:'triste',cld:'triste',god:'triste',gov:'grupo',est:'tec',inv:'grupo',ser:'grupo',lid:'gol',nao:'triste',igual:'grupo',cas:'casa'};
const garante=()=>{ const g=G(), j=g.jo||(g.jo={n:9,z:{a:g.ano},l:[]}); if (j.z.a!==g.ano) j.z={a:g.ano}; return j; };
// depois de cada jogo seu, com o dia já passado. Devolve a capa, ou nada
function aposJogo(M,r){ if (!M||M.jg.k==='pre'||M.jg.am||!r) return null; const j=garante(); j.n++; const f=fatos(M,r), q=avalia(f); if (!q) return null; const [t,p]=q; if (p<56||!x.naCopa()&&(j.n<=1&&p<80||j.n<=3&&p<68||j.n<=6&&p<62)) return null;
  const g=f.g, c=f.c, ch=hash(c.n+f.op.n+g.ano+'.'+(x.semAbs()*7+(g.dia||0))+'.'+j.l.length); if (t==='tit'){ f.seg=1; if (!x.naCopa()&&!g.jg) for (let a=g.ano-1;(g.eu.tit||[]).some(z=>z[0]===a&&z[1]===f.comp&&z[2]===c.i);a--) f.seg++; f.dono=f.k?DONO[f.k.id]:null; if (x.naCopa()&&/copa do mundo/i.test(f.comp)) f.dono='do mundo'; }
  if (t==='ace'||t==='que'){ const l=f.lg, irm=g.L.filter(z=>z.p===l.p&&z.d===l.d+(t==='ace'?-1:1)); if (irm.length===1) t==='ace'?f.cima=irm[0].n:f.baixo=irm[0].n; } if (t==='pev') f.gol=P(M.t[f.eu].xi.find(i=>P(i)?.p[0]===0));
  const cap=monta(t,f,ch,{i:(j.l.at(-1)?.i||0)+1,p:Math.round(p),a:g.ano,d:diaSeguinte(),ln:lingua(c.nac||x.D.paises?.[c.p??g.L[c.l]?.p??0]),ch:chamadas(f),...(f.r?.tit?{tc:f.r.tit.id}:t==='tit'?{tc:'l'}:{})});
  j.n=0; j.l.push(cap); if (j.l.length>MAX){ const n=j.l.slice(0,-6), pior=n.reduce((a,b)=>b.p<a.p?b:a); j.l.splice(j.l.indexOf(pior),1); } return cap; }
// o que toda capa tem: quem está na foto, os gols, o placar, a manchete e a linha fina
function monta(t,f,ch,o){ const {M,c}=f; let foto=FOTO[t]||'gol'; if (foto==='gol'&&f.heroi==null||t==='tri'&&f.heroi==null) foto='grupo'; if (t==='tit'&&f.lg&&f.rest>0) foto='grupo'; const autor=foto==='luva'?f.gol?.i:foto==='triste'||foto==='tec'?null:f.heroi, gl=[0,1].map(s=>{ const m=new Map(); for (const z of f.gs) if (z[0]===s&&P(z[2])) (m.get(z[2])||m.set(z[2],[]).get(z[2])).push(z[1]); return [...m].slice(0,7).map(([i,l])=>[chama(P(i).n)+(f.gs.some(z=>z[2]===i&&z[0]===s&&z[4]===10)?' (contra)':''),l]); });
  return {k:t,c:c.i,h:M.t[0].c,v:M.t[1].c,g:[...M.g],...(M.pen?{pn:[...M.pen]}:{}),r:f.v,cp:f.comp,fs:f.fase,m:manchete(t,f,ch),l:linha(t,f),gl,ft:foto,s:ch%1e6,cl:[M.cl?.t||'sol',M.cl?.noite?1:0,M.cl?.tarde?1:0,M.cl?.temp??22],nt:M.jg.neutro?1:0,...(autor!=null?{j:quem(P(autor))}:{}),...o}; }
// a capa de um momento histórico, com a data do dia seguinte ao jogo de verdade
// o: {lado: de quem é o jornal, seu: quem ficou com a taça ou a vaga (-1 ninguém), tit: valia a taça, fase: para dizer onde o time chegou, dono, dia, tc, real: o que aconteceu de verdade, n: o nome do momento, m: o minuto do começo}
function momento(M,o){ garante(); const l=o.lado, f=fatos(M,null,l), w=o.seu===l?1:o.seu===1-l?-1:0; f.v=f.pn?w:Math.sign(f.gp-f.gc); f.seg=1; f.dono=o.dono; f.cla=''; f.mata=!!M.jg.mata; if (o.fase) f.fase=o.fase; const c=f.c, vaga=(f.mata||o.fase)&&!/terceiro/i.test(f.fase), t=w>0?o.tit?'tit':f.pn?'pev':vaga?'pas':f.pior<0?'vir':f.dif>=4?'gov':'deu':w<0?o.tit?'vic':f.pn?'ped':vaga?'eli':f.dif<=-4?'god':'nao':'igual';
  if (t==='pev') f.gol=P(M.t[l].xi.find(i=>P(i)?.p[0]===0)); const d=new Date(o.dia.getTime()+864e5), ch=[['Na vida real',o.real]], h=f.heroi!=null&&P(f.heroi); if (h&&f.nh) ch.push([f.nh>1?`${maius(num(f.nh))} de ${chama(h.n)}`:`O gol de ${chama(h.n)}`,marcou(f.meus.filter(q=>q[2]===f.heroi).map(q=>q[1]))]); if (o.n) ch.push([/^O gol de /.test(o.n)?'O seu começo':o.n,o.m?`${{1:'Com um minuto',45:'No intervalo',90:'No fim do tempo normal',105:'No intervalo da prorrogação',120:'No fim da prorrogação'}[o.m]||`Aos ${o.m} minutos`}, o placar era ${M.jg.mh.g0[0]} a ${M.jg.mh.g0[1]}.`:'O jogo foi disputado do começo ao fim.']);
  return monta(t,f,hash(o.n+M.g.join()+l+(M.gols||[]).map(q=>q[1]).join()),{i:(d.getUTCFullYear()-1900)*365+d.getUTCMonth()*30+d.getUTCDate(),p:100,a:o.dia.getUTCFullYear(),d:[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCDay()],ln:lingua(c.nac||x.D.paises?.[c.p??0]),ch:ch.filter(z=>z[1]&&z[0].length<=44&&z[1].length<=96).slice(0,3),mh:1,...(o.tc&&t==='tit'?{tc:o.tc}:{})}); }
// o que fica guardado de quem está na foto, para a capa poder ser refeita anos depois
const quem=p=>({i:p.i,n:p.n,p:[...p.p],nr:p.nr??p.by??null,na:p.na??0});
function diaSeguinte(){ const d=x.data(); return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCDay()]; }
const lista=()=>G()?.jo?.l||[], NOMES={tit:'Título',vic:'Final perdida',ace:'Acesso',que:'Rebaixamento',pev:'Pênaltis',ped:'Pênaltis',pas:'Classificação',eli:'Eliminação',clv:'Clássico',cld:'Clássico',gov:'Goleada',god:'Goleada sofrida',vir:'Virada',fim:'Gol no fim',tri:'Dono do jogo',zeb:'Surpresa',lid:'Liderança',inv:'Invencibilidade',ser:'Sequência',est:'Estreia',cas:'Casa nova',pri:'Primeiro gol',deu:'Vitória',nao:'Derrota',igual:'Empate'};
return {aposJogo,momento,lista,JORNAIS,NOMES,MAX,lingua,chama,comp,_:{fatos,avalia,garantido,MANCHETES,linha,chamadas}};
};
if (typeof module!=='undefined') module.exports=JORNAL;
