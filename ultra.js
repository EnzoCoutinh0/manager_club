// Ultraliga: 50 times que fizeram história numa liga só, com mercado próprio de lendas sem clube.
// ultra.json traz elencos, uniformes, estádios e técnicos de cada época. O motor é o mesmo da carreira normal.
'use strict';
const ULTRA = x => {
const {ri,rr,pick,clamp,hash,msg,noticia,valor,idade,POS,art,Art}=x, R=()=>x.R(), G=()=>x.G, D=()=>x.D, C=i=>x.G.C[i], P=i=>x.G.P[i], meu=()=>x.meu();
const ANO=2027, NOME='Ultraliga';
const on=()=>!!x.D?.ultra;

// ---------- o mundo ----------
// u: ultra.json. M: o mundo normal, de onde vêm os países e as cores dos clubes
function mundo(u,M){
  const paises=M.paises.slice(0,M.v1?.p).filter(c=>c[0]!=='x'), UL=paises.length, conf=M.conf.slice(0,UL).concat('U'); paises.push('UL'); const cp=u.p.map(c=>paises.indexOf(c)), J=[];
  const linha=(j,c)=>[j[0],cp[j[1]],j[2],ANO-j[4],j[5],j[6],j[7],c<0?ANO:ANO+1+hash(j[0]+j[4])%4,c,-1];
  let k=0; u.t.forEach((t,c)=>{ for (let i=0;i<t[12];i++) J.push(linha(u.j[k++],c)); }); u.l.forEach(j=>J.push(linha(j,-1)));
  const m={paises,conf,ligas:[[NOME,UL,1]],clubes:u.t.map(t=>[t[0]+' '+t[1],0,M.clubes[t[2]][2],M.clubes[t[2]][3]]),reais:null,ultra:1,T:u.t,F:u.j.concat(u.l),O:u.o,H:u.h||[],
    pc:u.t.map(t=>cp[t[3]]),base:u.t.map(t=>[M.clubes[t[2]][0],paises[M.ligas[M.clubes[t[2]][1]][1]]])};
  let o=0; return [m,J,u.t.map(t=>{ const cp=t[14]!=null?u.j[o+t[14]][0]:0; o+=t[12]; return [t[5],t[6],t[7],t[8],cp]; })];
}
// o que cada clube e jogador tem a mais neste mundo: país, clube de hoje (escudo e sons), uniforme do ano, foto, camisa e origem
const SIGLA={'Real Madrid':'RMA','Manchester City':'MCI','Manchester United':'MUN','São Paulo':'SAO','Borussia Dortmund':'BVB','Atlético Nacional':'ANA','Atlético-MG':'CAM','Grêmio':'GRE','Peñarol':'PEN','Inter':'IMI'};
const letras=n=>{ if (SIGLA[n]) return SIGLA[n]; const t=n.replace(/[^\p{L}\d ]/gu,' ').split(' ').filter(z=>z.length>2); return (t.length>2?t.map(z=>z[0]).join('').slice(0,3):t[0].slice(0,3)).toUpperCase(); };
function vestir(){ const g=G(), d=D(); g.ultra=1;
  g.C.forEach((c,i)=>{ const t=d.T[i]; c.p=d.pc[i]; c.b=t[2]; c.nb=t[0]; c.era=t[1]; c.fm=t[4]; c.sgl=letras(t[0])+String(t[1]).slice(2); if (typeof t[9]==='number') c.ks=t[9]; else c.ku=t[9]; });
  g.P.forEach(ficha); }
function ficha(p){ const d=D(), j=d.F[p.i], b=d.J[p.i]; if (!j) return; if (j[9]>=0) p.fc=j[9]; if (j[10]>=0) p.tn=j[10]; if (j[8]) p.nu=j[8]; if (j[3]) p.nr=j[3]; if (b[8]>=0){ const t=d.T[b[8]]; p.og=t[0]+' '+t[1]; p.oa=t[1]; } else { p.og=d.O[j[11]]+' '+j[12]; p.oa=j[12]; } }
const lenda=p=>on()&&p.i<D().J.length;
// clube do elenco original, ou -1 para quem começou sem clube
const casaDe=p=>lenda(p)?D().J[p.i][8]:-1;

// ---------- meta, taxa da liga e elencos ----------
const ALVO=[[2,1,'ser campeão da Ultraliga'],[8,4],[16,10],[28,20],[40,30],[99,40]];
const meta=r=>{ const m=ALVO.find(a=>r<=a[0]); return {pos:m[1],txt:m[2]||`terminar entre os ${m[1]} primeiros`}; };
// lenda sem clube não custa passe, mas a liga cobra uma taxa de registro
const taxa=p=>{ if (!lenda(p)||p.c!==-1) return 0; const v=valor({...p,ce:G().ano+3})*1.2, m=Math.pow(10,Math.max(3,Math.floor(Math.log10(v))-1)); return Math.round(v/m)*m; };
// os clubes do computador completam o elenco com lendas livres, de preferência as deles e as do mesmo país
const QUO=[2,1,3,1,1,2,0,0,1,0,0,2], INI=[2,0,0,0,0,0,0,0,0,0,0,0];
function completar(c,ini){ const g=G(), q=ini?INI:QUO, tem=Array(12).fill(0), l=c.e.map(P), med=l.map(p=>p.o).sort((a,b)=>b-a).slice(0,11).reduce((s,v,i,a)=>s+v/a.length,0)||84; l.forEach(p=>tem[p.p[0]]++); tem[5]+=tem[6]+tem[7]; tem[11]+=Math.floor((tem[9]+tem[10])/2);
  const busca=k=>{ let b=null,bv=1e9; for (const p of g.P){ if (p.c!==-1||(k==null?!p.p[0]:p.p[0]!==k)||p.o>med+1) continue; const v=Math.abs(p.o-(med-5))+(casaDe(p)===c.i?-6:p.na===c.p?0:5)+R()*4; if (v<bv){ bv=v; b=p; } } if (!b) return false; x.mover(b,c.i); b.ce=g.ano+1+ri(4); return true; };
  for (let k=0;k<12;k++) while (tem[k]<q[k]&&busca(k)) tem[k]++; while (!ini&&c.e.length<19&&busca(null)); if (!ini) reforcar(c); }
// quem caiu muito do nível histórico busca reforços livres para os piores lugares do time
function reforcar(c){ const g=G(), alvo=D().T[c.i][13]||86, fora=new Set(); for (let n=0;n<5;n++){ const f=x.forca(c); if (f.f>alvo-1.5) return; const sl=x.FORM[c.fm]; let k=-1, kv=1e9; c.xi.forEach((id,i)=>{ const v=id<0?0:P(id).o*x.fit(P(id),sl[i][0]); if (v<kv&&!fora.has(sl[i][0])){ kv=v; k=sl[i][0]; } }); if (k<0) return;
    let b=null,bv=kv+2; for (const p of g.P){ if (p.c!==-1||p.o>alvo+4) continue; const v=p.o*x.fit(p,k)+(casaDe(p)===c.i?3:p.na===c.p?1:0)+R()*3; if (v>bv){ bv=v; b=p; } } if (!b){ fora.add(k); continue; } x.mover(b,c.i); b.ce=g.ano+2+ri(3); } }
// elenco grande demais: saem primeiro os mais fracos que não são do time original
function enxugar(c,max=28){ if (c.sel||c.e.length<=max+2) return; const s=c.e.map(P).filter(p=>p.p[0]).map(p=>[p,p.o+(p.pt-p.o)*.55+(casaDe(p)===c.i?2.5:0)]).sort((a,b)=>a[1]-b[1]); while (c.e.length>max&&s.length) x.mover(s.shift()[0],-1); }

// número de cada um: a lenda fica com a camisa dela. Se o número já tem dono, pega um livre da posição
const COSTUME=[[1,12,22],[2,13],[4,3,14,15],[6,16],[5,8,17],[8,7,18],[7,11,19],[11,8,20],[10,20,8],[11,7,21],[7,11,19],[9,19,18]];
function camisas(c){ const o={}, u=new Set(), v=[], nu=p=>c.sel&&p.cm||p.nu, da=p=>c.sel&&p.cm?1:0; for (const p of c.e.map(P).sort((a,b)=>da(b)-da(a)||(casaDe(b)===c.i)-(casaDe(a)===c.i)||b.o-a.o)) if (nu(p)&&!u.has(nu(p))){ u.add(nu(p)); o[p.i]=nu(p); } else v.push(p); for (const p of v){ let n=COSTUME[p.p[0]].find(z=>!u.has(z)); if (!n){ n=12; while (u.has(n)) n++; } u.add(n); o[p.i]=n; } return o; }
function boasVindas(){ const g=G(), c=meu(), sul=D().conf[c.p]==='S'; msg('diretoria','Bem-vindo à Ultraliga',`São 50 times e 49 rodadas, sem rebaixamento. ${Art(c,'o')} também disputa a Copa Ultraliga e a ${sul?'Libertadores':'Champions'} das Lendas. Meta: ${g.meta.txt}. No mercado há ${g.P.filter(p=>p.c===-1).length} lendas sem clube: elas não custam passe, só uma taxa da liga. Quem encerra a carreira volta garoto um ano depois.`); }

// ---------- renascimento ----------
// quem parou volta um ano depois, garoto, no time de origem. Assim a liga nunca fica sem as lendas dela
function renascer(){ const g=G(), J=D().J, meus=[], fama=[]; g.renas=g.renas||{};
  for (let i=0;i<J.length;i++){ const p=g.P[i], j=J[i]; if (p.c!==-2||p.ce>=g.ano) continue; const id=16+ri(5), pt=clamp(Math.round(j[5]+rr(-1.4,2.4)),72,98);
    for (const q of ['vis','tb','hp','fora','opc','rev']) if (g[q]) delete g[q][i]; delete p.pp; Object.assign(p,{c:-1,by:g.ano-id,o:clamp(Math.round(pt-(24-id)*1.9-rr(-2,2)),58,90),pt,p:[...j[2]].map(z=>z.charCodeAt(0)-65),ce:g.ano+2+ri(3),par:-1,g:0,as:0,j:0}); g.renas[i]=p.by;
    let c=j[8]>=0?C(j[8]):R()<.4?pick(g.C):null; if (c&&c.e.length>=(j[8]<0?25:32)) c=null; if (c){ x.mover(p,c.i); if (c.sel) meus.push(p); } else p.ce=g.ano; if (pt>=93) fama.push([p,c]); }
  return {meus,fama}; }
function avisarVolta({meus:l,fama}){ const g=G(); fama.sort((a,b)=>a[0].pt-b[0].pt).slice(-5).forEach(([p,c])=>noticia(c?`${p.n} volta garoto, aos ${idade(p)} anos, ${art(c,'no')}.`:`${p.n} volta garoto, aos ${idade(p)} anos, e está sem clube.`)); if (!l.length) return; g.cnt.ren=(g.cnt.ren||0)+l.length; l.sort((a,b)=>b.pt-a.pt); msg('base',l.length>1?'Lendas de volta ao clube, agora garotos':`${l[0].n} está de volta, agora garoto`,`${l.slice(0,6).map(p=>`${p.n} (${POS[p.p[0]]}, ${idade(p)} anos)`).join(', ')}${l.length>6?` e mais ${l.length-6}`:''}. ${l.length>1?'Eles começam':'Ele começa'} a carreira de novo no seu elenco.`,{p:l[0].i,ps:l.slice(0,6).map(p=>p.i),pare:1}); }

// ---------- duelos ----------
// jogos entre dois times da liga que aconteceram de verdade: [time, time, qual foi o jogo, como terminou, quem ganhou]
const REED=[
 ['Santos 1962','Benfica 1962','Mundial de 1962','O Santos ganhou os dois jogos: 3 a 2 no Maracanã e 5 a 2 em Lisboa.',0],
 ['Botafogo 1962','Santos 1962','Taça Brasil de 1962','Depois de uma vitória para cada lado, o Santos fez 5 a 0 no jogo decisivo.',1],
 ['Atlético Nacional 1989','Milan 1989','Mundial de 1989','O Milan ganhou por 1 a 0, no fim da prorrogação.',1],
 ['São Paulo 1992','Barcelona 1992','Mundial de 1992','O São Paulo virou para 2 a 1, com dois gols de Raí.',0],
 ['Grêmio 1995','Ajax 1995','Mundial de 1995','Terminou 0 a 0, e o Ajax ganhou por 4 a 3 nos pênaltis.',1],
 ['Palmeiras 1999','Manchester United 1999','Mundial de 1999','O Manchester United ganhou por 1 a 0, gol de Roy Keane.',1],
 ['Internacional 2006','Barcelona 2006','Mundial de 2006','O Internacional ganhou por 1 a 0, gol de Adriano Gabiru.',0],
 ['Santos 2011','Barcelona 2011','Mundial de 2011','O Barcelona ganhou por 4 a 0, com dois gols de Messi.',1],
 ['Corinthians 2012','Chelsea 2012','Mundial de 2012','O Corinthians ganhou por 1 a 0, gol de Guerrero.',0],
 ['Flamengo 2019','Liverpool 2019','Mundial de 2019','O Liverpool ganhou por 1 a 0 na prorrogação, gol de Firmino.',1],
 ['Fluminense 2023','Manchester City 2023','Mundial de 2023','O Manchester City ganhou por 4 a 0.',1]];
let ree=null, reeD=null;
function reedicoes(){ if (reeD===D()&&ree) return ree; ree=new Map(); reeD=D(); const id=new Map(D().clubes.map((c,i)=>[c[0],i])); for (const r of REED){ const a=id.get(r[0]), b=id.get(r[1]); if (a!=null&&b!=null) ree.set(Math.min(a,b)*1e5+Math.max(a,b),{j:r[2],t:r[3],v:r[4]?b:a}); } return ree; }
const reedicao=(a,b)=>on()?reedicoes().get(Math.min(a,b)*1e5+Math.max(a,b))||null:null;
const irmaos=(a,b)=>on()&&a!==b&&D().T[a][2]===D().T[b][2];
// finais entre os dois clubes na vida real, da mais antiga para a mais nova: [torneio, ano, texto]
const historia=(a,b)=>{ if (!on()) return []; const p=D().T[a][2], q=D().T[b][2]; return D().H.filter(h=>h[2]===p&&h[3]===q||h[2]===q&&h[3]===p); };
// depois de uma vitória da pessoa
function vitoria(M){ if (!on()) return; const g=G(), eu=M.t[M.eu].c, op=M.t[1-M.eu].c, r=reedicao(eu,op), up=k=>g.cnt[k]=(g.cnt[k]||0)+1; (g.alb=g.alb||{})[op]=g.alb[op]||g.ano; if (irmaos(eu,op)) up('ger'); if (r){ up('ree'); if (r.v===op) up('rev'); } }

// ---------- técnicos históricos sem clube ----------
const TEC='Rinus Michels,92|Helenio Herrera,90|Bob Paisley,91|Bill Shankly,90|Brian Clough,90|Matt Busby,90|Jock Stein,90|Marcello Lippi,90|Ernst Happel,90|Fabio Capello,89|Valeriy Lobanovskyi,89|Vittorio Pozzo,88|Gusztáv Sebes,88|Nereo Rocco,88|Helmut Schön,88|Sepp Herberger,88|Diego Simeone,88|Thomas Tuchel,88|Hansi Flick,88|Didier Deschamps,88|Enzo Bearzot,87|Hennes Weisweiler,87|Franz Beckenbauer,87|Alf Ramsey,87|Guus Hiddink,87|Luis Aragonés,87|Joachim Löw,87|Antonio Conte,87|Massimiliano Allegri,87|Albert Batteux,86|Viktor Maslov,86|Aimé Jacquet,86|Bobby Robson,86|Sven-Göran Eriksson,85|José Villalonga,85|Otto Rehhagel,85|Rafael Benítez,85|Raymond Goethals,84|Tomislav Ivić,84|Vujadin Boškov,84|Mário Zagallo,89,S|César Luis Menotti,87,S|Carlos Bilardo,87,S|Lionel Scaloni,87,S|Marcelo Gallardo,87,S|Vicente Feola,86,S|Carlos Alberto Parreira,86,S|Marcelo Bielsa,86,S|Juan Carlos Lorenzo,86,S|Juan López,85,S|Aymoré Moreira,85,S|Osvaldo Brandão,85,S|Luis Cubilla,85,S|Rubens Minelli,84,S|Ênio Andrade,84,S|Flávio Costa,84,S|Oto Glória,84,S|Cláudio Coutinho,84,S|Ondino Viera,84,S|Dino Sani,84,S|Renato Gaúcho,84,S|Alberto Suppici,83,S|Renato Cesarini,83,S|Hugo Bagnulo,83,S|Roberto Scarone,83,S';

// ---------- conquistas só daqui ----------
const decadas=()=>new Set(meu().e.map(P).filter(p=>p.oa).map(p=>Math.floor(p.oa/10))).size;
const CONQ=[
 ['ul1','Dono da eternidade','Ganhar a Ultraliga',g=>g.eu.tit.some(t=>t[1]===NOME)],
 ['ul4','Quatro taças','Ganhar a Ultraliga, a Copa Ultraliga, o continental e o Intercontinental no mesmo ano',g=>g.eu.tit.some(t=>t[1]===NOME&&['Copa Ultraliga','Intercontinental das Lendas'].every(n=>g.eu.tit.some(z=>z[0]===t[0]&&z[1]===n))&&g.eu.tit.some(z=>z[0]===t[0]&&/^(Libertadores|Champions) das Lendas$/.test(z[1])))],
 ['ull','Museu particular','Contratar 10 lendas que estavam sem clube',g=>g.cnt.lend>=10],
 ['ulg','Duelo de gerações','Vencer outro time do mesmo clube',g=>g.cnt.ger>=1],
 ['ulr','De novo ou pela primeira vez','Vencer uma reedição de final',g=>g.cnt.ree>=1],
 ['ulh','História reescrita','Vencer a reedição de uma final que o seu time perdeu',g=>g.cnt.rev>=1],
 ['ulv','Voltou garoto','Receber de volta uma lenda que tinha parado',g=>g.cnt.ren>=1],
 ['ula','Álbum completo','Vencer os outros 49 times da Ultraliga',g=>Object.keys(g.alb||{}).length>=49],
 ['uld','Todas as épocas','Ter no elenco jogadores de sete décadas diferentes',g=>!g.livre&&decadas()>=7]];
// as que não existem numa liga única e as que já começariam cumpridas
const FORA=new Set(['rep','cx','nac','ace','ace3','pes','csel','cmu','pai']);

return {on,mundo,vestir,ficha,camisas,COSTUME,boasVindas,lenda,casaDe,meta,taxa,completar,enxugar,renascer,avisarVolta,reedicao,irmaos,historia,vitoria,TEC,CONQ,FORA,NOME};
};
if (typeof module!=='undefined') module.exports=ULTRA;
