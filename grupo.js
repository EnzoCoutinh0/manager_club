// Vestiário: personalidade, moral, conversas, promessas e quem força a saída.
'use strict';
const GRUPO = x => {
const {R,ri,rr,pick,clamp,hash,idade,valor,msg,noticia,dm,art}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i];
const nome = p => p.n;
// A personalidade é sorteada pelo jogo a partir do nome e do ano de nascimento: a mesma pessoa tem sempre a mesma.
// [nome, o que muda, moral no banco, oscilação da moral, treino, cartões, recuperação, pedida salarial, liderança]
const PERS=[
 ['Profissional','Treina melhor e cuida do corpo',.7,.8,1.14,.85,1.05,1,8],
 ['Ambicioso','Quer time forte e não aceita banco',1.6,1.1,1.05,1,1,1.1,2],
 ['Líder','Segura o grupo nos momentos ruins',.9,.8,1.03,.95,1,1.02,24],
 ['Leal','Espera a vez dele e renova por menos',.45,.8,1,.95,1,.9,10],
 ['Intenso','Vibra muito: a moral muda rápido e leva mais cartões',1.25,1.6,1.02,1.5,1,1.02,6],
 ['Descontraído','Anima o vestiário, mas recupera menos energia',.8,.9,.93,1,.93,1,4],
 ['Reservado','Evita conflito e quase não reclama',.6,.7,1,.8,1,.97,-6],
 ['Decisivo','Cresce em final, clássico e fim de jogo',1.1,1,1,1,1,1.06,8]];
const FX=[22,38,48,64,76,86,94,100];
const pers = p => { if (p.pe!=null) return p.pe; const h=hash(p.n+'#'+p.by)*7919>>>5, r=h%100; return p.pe=FX.findIndex(v=>r<v); };
const T=k=>p=>PERS[pers(p)][k], kBanco=T(2), kMoral=T(3), kTreino=T(4), kCartao=T(5), kRec=T(6), kSal=T(7);
const lider = p => { const h=hash(p.by+p.n)>>>7, v=clamp(Math.round(30+h%34+PERS[pers(p)][8]+Math.min(16,Math.max(0,idade(p)-21)*1.4)),5,99), c=x.G.C[p.c]; return v<92&&c&&x.capReal(c)===p.i?Math.max(v,78+h%15):v; };
const muda = (p,v) => { p.mo=clamp((p.mo??70)+v*(v<0?kMoral(p)*(1-x.dom('motivar')*.05):Math.sqrt(kMoral(p))),15,100); };

// ---------- depois de cada jogo ----------
function depoisDoJogo(jogou,v,gols,c){ for (const i of c.e){ const p=P(i); if (jogou.has(i)) muda(p,(v>0?4:v<0?-4:0)+gols(i)*3); else if (!p.le&&!p.su&&idade(p)>18) p.mo=clamp((p.mo??70)-(p.o>c.rep?1.5:p.o>c.rep-3?.7:.25)*kBanco(p),15,100); } }

// ---------- toda semana ----------
function semana(){ const g=G(), c=meu(), ag=x.semAbs();
  for (const i of c.e.slice()){ const p=P(i); p.mo=(p.mo??70)+(66-(p.mo??70))*.018; if (p.par>=0||idade(p)<=18) continue;
    if (p.prom){ if (p.j>=p.prom.j){ delete p.prom; p.ins=0; muda(p,14); if (p.sai){ delete p.sai; p.lst=0; } msg('elenco','Promessa cumprida: '+p.n,'Ele jogou o que você prometeu e voltou a ficar satisfeito.',{p:i}); } else if (ag>=p.prom.ate){ delete p.prom; muda(p,-16); p.ins=9; msg('elenco','Promessa quebrada: '+p.n,'Você prometeu mais jogos e não cumpriu. Ele perdeu a confiança em você.',{p:i,pare:1}); } continue; }
    p.ins=p.mo<45&&!p.le?(p.ins||0)+1:Math.max(0,(p.ins||0)-1); if (!p.ins) delete p.ins;
    if (p.sai){ if (p.mo>=62){ delete p.sai; p.lst=0; p.ins=0; msg('elenco',p.n+' desistiu de sair','O ambiente melhorou e ele quer ficar.',{p:i}); } continue; }
    if (p.ins>=10) exigir(p); else if (p.ins===3) conversa(p); } }
function conversa(p){ msg('elenco',p.n+' quer conversar',`Ele está insatisfeito há 3 semanas${p.o>meu().rep?' e acha que merece mais jogos':''}. Se nada mudar, vai pedir para sair.`,{p:p.i,ev:'conv',pare:1}); }
function exigir(p){ p.sai=1; p.lst=1; muda(p,-4); msg('elenco',p.n+' exige sair',`Ele não quer mais jogar ${art(meu(),'pelo')} e foi para a lista de venda. Se não for vendido até o fim da janela, força a saída por 60% do valor.`,{p:p.i,pare:1}); const am=meu().e.map(P).filter(q=>q!==p&&q.na===p.na); if (lider(p)>=70) meu().e.forEach(i=>i!==p.i&&muda(P(i),-2)); else am.slice(0,4).forEach(q=>muda(q,-2)); }
// prazo final da janela: quem exigiu sair vai embora mesmo
function fimDaJanela(){ for (const i of meu().e.slice()){ const p=P(i); if (!p.sai||meu().e.length<=15) continue; const c=x.compradorPara(p,-9,14); if (!c) continue; const v=Math.round(valor(p)*.6/1e3)*1e3; x.vender(p,c.i,v); msg('elenco',p.n+' forçou a saída',`Ele fechou com ${art(c,'o')} por ${dm(v)}, 60% do valor de mercado.`,{p:i,pare:1}); } }
// no fim da temporada, quem ainda está em guerra com o clube rompe o contrato
function fimDoAno(){ const o=[]; for (const i of meu().e.slice()){ const p=P(i); if (p.sai){ x.mover(p,-1); o.push(p.n+' (rompeu o contrato)'); } } return o; }

// ---------- conversas ----------
const CONV={prometer:'Prometer mais jogos',paciencia:'Pedir paciência',elogiar:'Elogiar',cobrar:'Cobrar mais empenho',vender:'Colocar à venda'};
const podeFalar = p => x.semAbs()-(p.cv??-9)>=3;
function falar(p,a){ const k=PERS[pers(p)][0], ag=x.semAbs(); p.cv=ag;
  if (a==='prometer'){ p.prom={ate:ag+8,j:p.j+4}; p.ins=0; muda(p,10); return `${p.n} aceitou esperar. Ele precisa jogar 4 partidas em 8 semanas.`; }
  if (a==='paciencia'){ const ch=(k==='Leal'?.85:k==='Ambicioso'?.25:k==='Reservado'?.7:.5)-(p.sai?.25:0)+x.dom('motivar')*.06; if (R()<ch){ muda(p,11); p.ins=Math.max(0,(p.ins||0)-3); return `${p.n} entendeu e vai continuar trabalhando.`; } muda(p,-5); return `${p.n} não gostou da resposta.`; }
  if (a==='elogiar'){ const merece=p.g+p.as>=p.j*.35||(p.mo??70)<60; if (merece){ muda(p,7+x.dom('motivar')); return `${p.n} ficou mais confiante.`; } muda(p,2); return `${p.n} agradeceu, mas achou o elogio exagerado.`; }
  if (a==='cobrar'){ const bom=k==='Profissional'||k==='Líder'||k==='Decisivo'; if (R()<(bom?.8:k==='Intenso'?.3:.5)+x.dom('motivar')*.04){ muda(p,5); p.gas=ag+3; return `${p.n} aceitou a cobrança e vai render mais por 3 semanas.`; } muda(p,-7); return `${p.n} ficou chateado com a cobrança.`; }
  if (a==='vender'){ p.lst=1; p.ins=0; muda(p,3); return `${p.n} está na lista de venda.`; } return ''; }
// ---------- conversa com o time todo ----------
// o resultado depende do momento: força do adversário, decisão, placar do intervalo e fase do time.
// z: {meio, dif (sua força menos a dele), sal (saldo no intervalo), dec, mau (fase ruim)}. Devolve a nota, o que o grupo achou e o quanto pesa na partida
function preleca(tom,z){ const {dif,sal,dec,mau}=z; let v,t;
  if (!z.meio){
    if (tom==='calma') [v,t]=dec?[3,'Em jogo decisivo, tirar o peso das costas ajudou.']:dif<-4?[3,'Contra um time mais forte, jogar sem peso ajudou.']:dif>7?[-1,'Contra um adversário mais fraco, o time ficou relaxado demais.']:[1,'O time vai entrar tranquilo.'];
    else if (tom==='motivar') [v,t]=dec?[4,'O grupo saiu do vestiário gritando.']:dif>9?[0,'Contra um adversário bem mais fraco, o discurso soou exagerado.']:[2,'O time vai entrar com vontade.'];
    else [v,t]=mau&&dif>-5?[3,'Depois dos últimos resultados, o grupo aceitou a cobrança.']:dif>6?[2,'O recado acabou com o salto alto.']:dif<-4?[-3,'Contra um favorito, a cobrança só aumentou o medo.']:[-1,'O grupo achou a cobrança fora de hora.']; }
  else if (sal>0){ if (tom==='calma') [v,t]=sal>1?[1,'O time volta para controlar o jogo.']:[2,'O time volta seguro da vantagem.']; else if (tom==='motivar') [v,t]=[2,'Eles querem fazer mais um.']; else [v,t]=sal>1?[-2,'Vencendo bem, ninguém entendeu a bronca.']:dif>5?[1,'O grupo sabe que pode jogar mais.']:[-1,'Na frente do placar, a bronca caiu mal.']; }
  else if (!sal){ if (tom==='calma') [v,t]=dif<-3?[2,'O empate é bom, e o time volta sem medo.']:[0,'O time ouviu, mas pouco mudou.']; else if (tom==='motivar') [v,t]=[2,'O time volta para buscar a vitória.']; else [v,t]=dif>4?[3,'Eles sabem que dá para vencer e aceitaram a bronca.']:[-2,'O jogo está igual, e o grupo não gostou da bronca.']; }
  else if (tom==='calma') [v,t]=sal<-1?[2,'O time parou de se desesperar.']:[1,'O time volta com a cabeça no lugar.']; else if (tom==='motivar') [v,t]=sal<-1?[1,'O time vai tentar, mas sente o placar.']:[3,'O grupo acredita na virada.']; else [v,t]=dif>4?[4,'A bronca acordou o time.']:dif<-4?[-3,'O time está dando o que pode e se abateu.']:[1,'Parte do grupo reagiu bem à bronca.'];
  if (v>0) v+=x.dom('motivar')*.25; return {v,x:t,an:clamp(v*.0055,-.018,.026)}; }
// cada um ouve do seu jeito: líderes e profissionais aceitam cobrança, reservados preferem calma
const OUVE={calma:[0,-1,1,0,-1,0,1,0],motivar:[0,1,0,0,1,1,0,0],cobrar:[1,-1,1,0,-1,-1,-1,1]};
const ouvir=(p,tom,v)=>muda(p,(v+OUVE[tom][pers(p)])*1.1);
function responder(m,a){ if (m.ok) return ''; m.ok=1; const p=P(m.p); if (!p||p.c!==G().eu.c) return 'Ele não está mais no clube.'; return falar(p,a); }
return {PERS,pers,lider,muda,preleca,ouvir,kBanco,kMoral,kTreino,kCartao,kRec,kSal,depoisDoJogo,semana,fimDaJanela,fimDoAno,CONV,podeFalar,falar,responder,exigir};
};
if (typeof module!=='undefined') module.exports=GRUPO;
