// Motor do jogo: tudo que não é tela. Roda no navegador e no Node (testes).
'use strict';
const MC = (() => {
const POS = ['GOL','LD','ZAG','LE','VOL','MC','MD','ME','MEI','PD','PE','ATA'];
const POSN = ['Goleiro','Lateral direito','Zagueiro','Lateral esquerdo','Volante','Meio-campista','Meia direita','Meia esquerda','Meia ofensivo','Ponta direita','Ponta esquerda','Atacante'];
const SETOR = [0,1,1,1,2,2,2,2,2,3,3,3];
// Quanto o jogador rende fora da posição principal
const SIM = {}; const par = (a,b,v) => { SIM[a*12+b] = v; SIM[b*12+a] = v; };
par(1,3,.9);par(1,6,.92);par(3,7,.92);par(2,4,.92);par(4,5,.96);par(5,8,.94);par(6,9,.97);par(7,10,.97);par(9,10,.95);
par(10,11,.9);par(9,11,.9);par(8,11,.88);par(8,9,.92);par(8,10,.92);par(6,7,.94);par(2,1,.88);par(2,3,.88);par(4,8,.88);par(5,6,.9);par(5,7,.9);
const FORM = {
 '4-3-3':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[4,50,58],[5,68,48],[5,32,48],[9,82,24],[11,50,16],[10,18,24]],
 '4-4-2':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[6,85,46],[5,61,52],[5,39,52],[7,15,46],[11,62,20],[11,38,20]],
 '4-2-3-1':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[4,62,58],[4,38,58],[9,82,34],[8,50,36],[10,18,34],[11,50,15]],
 '3-5-2':[[0,50,93],[2,72,77],[2,50,80],[2,28,77],[6,88,50],[4,50,60],[5,67,48],[5,33,48],[7,12,50],[11,62,20],[11,38,20]],
 '5-3-2':[[0,50,93],[1,89,66],[2,70,78],[2,50,81],[2,30,78],[3,11,66],[5,70,50],[4,50,55],[5,30,50],[11,62,21],[11,38,21]],
 '4-1-4-1':[[0,50,93],[1,85,73],[2,62,79],[2,38,79],[3,15,73],[4,50,61],[6,86,41],[5,62,44],[5,38,44],[7,14,41],[11,50,16]],
 '3-4-3':[[0,50,93],[2,72,77],[2,50,80],[2,28,77],[6,87,51],[5,61,54],[5,39,54],[7,13,51],[9,80,24],[11,50,16],[10,20,24]],
 '4-3-1-2':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[4,50,60],[5,70,52],[5,30,52],[8,50,36],[11,63,18],[11,37,18]],
 '4-4-1-1':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[6,85,48],[5,61,54],[5,39,54],[7,15,48],[8,50,34],[11,50,15]],
 '4-2-2-2':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[4,62,58],[4,38,58],[8,74,38],[8,26,38],[11,62,18],[11,38,18]],
 '4-3-2-1':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[4,50,60],[5,70,53],[5,30,53],[8,65,34],[8,35,34],[11,50,15]],
 '4-5-1':[[0,50,93],[1,85,73],[2,62,79],[2,38,79],[3,15,73],[6,87,45],[5,68,51],[5,50,54],[5,32,51],[7,13,45],[11,50,17]],
 '4-2-1-3':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[4,62,58],[4,38,58],[8,50,40],[9,82,24],[11,50,16],[10,18,24]],
 '3-4-2-1':[[0,50,93],[2,72,77],[2,50,80],[2,28,77],[6,87,51],[4,61,56],[4,39,56],[7,13,51],[8,67,32],[8,33,32],[11,50,15]],
 '3-4-1-2':[[0,50,93],[2,72,77],[2,50,80],[2,28,77],[6,87,51],[5,61,54],[5,39,54],[7,13,51],[8,50,36],[11,62,18],[11,38,18]],
 '5-4-1':[[0,50,93],[1,90,67],[2,70,78],[2,50,81],[2,30,78],[3,10,67],[6,82,47],[5,61,53],[5,39,53],[7,18,47],[11,50,18]],
 '5-2-3':[[0,50,93],[1,89,66],[2,70,78],[2,50,81],[2,30,78],[3,11,66],[5,61,53],[5,39,53],[9,80,26],[11,50,17],[10,20,26]],
 '4-2-4':[[0,50,93],[1,85,72],[2,62,78],[2,38,78],[3,15,72],[5,62,52],[5,38,52],[9,84,24],[11,60,16],[11,40,18],[10,16,24]],
 'WM':[[0,50,93],[1,80,74],[2,50,79],[3,20,74],[4,64,58],[4,36,58],[8,66,38],[8,34,38],[9,85,22],[11,50,15],[10,15,22]],
 '2-3-5':[[0,50,93],[2,65,77],[2,35,77],[5,78,57],[4,50,60],[5,22,57],[8,67,33],[8,33,33],[9,86,21],[11,50,15],[10,14,21]]
};
const MENT = ['Retranca','Cautelosa','Equilibrada','Ofensiva','Tudo no ataque'];
const ESTILO = ['Equilibrado','Posse de bola','Contra-ataque'];
const W = 46;
const JAN = [[0,8],[22,28]], FJ = 4; // a janela fecha na segunda-feira da última semana, à meia-noite
const SA = W+1; // semanas de um ano do jogo: o tempo corrido não pula na virada
const R = Math.random, ri = n => Math.floor(R()*n), rr = (a,b) => a+R()*(b-a), pick = a => a[ri(a.length)];
const clamp = (x,a,b) => x<a?a:x>b?b:x;
const emb = a => { for (let i=a.length-1;i>0;i--){ const j=ri(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const hash = s => { s=String(s); let h=7; for (let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };

let D = null, G = null;             // D: base fixa · G: carreira em andamento
let NOMES = null, NOMDE = null;
const paisC = c => c.p??G.L[c.l].p; // país do clube: na Ultraliga cada um tem o seu, fora dela vale o da liga
const TT = (typeof TATICA!=='undefined'?TATICA:require('./tatica.js'))({get G(){return G},FORM,POS,SETOR,get PERF(){return PERF},clamp,hash,atributos:p=>atributos(p),remanejar:(...a)=>remanejar(...a),taxas:M=>taxas(M)});
const ANL = typeof ANALISE!=='undefined'?ANALISE:require('./analise.js');
const UD = (typeof ULTIMODIA!=='undefined'?ULTIMODIA:require('./ultimodia.js'))({get G(){return G},get D(){return D},JAN,FJ,SETOR,NG:()=>NG,PC:()=>PC,UL:()=>UL,R:()=>R(),ri,rr,pick,clamp,hash,idade:p=>idade(p),valor:p=>valor(p),pedida:p=>pedida(p),interesse:p=>interesse(p),podeEmprestar:p=>podeEmprestar(p),taxaEmp:(p,o)=>taxaEmp(p,o),emprestar:(...a)=>emprestar(...a),msg:(...a)=>msg(...a),noticia:t=>noticia(t),dm:v=>dm(v),meu:()=>meu(),forca:c=>forca(c),semAbs:()=>semAbs(),dabs:()=>dabs(),naCopa:()=>naCopa(),banido:()=>banido(),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k),emb,achaNegocio:(...a)=>achaNegocio(...a),fechaNegocio:(...a)=>fechaNegocio(...a),mercadoIA:n=>mercadoIA(n),ofertas:(...a)=>ofertas(...a),negociacoes:()=>negociacoes(),fechaJanela:()=>fechaJanela(),torcida:(...a)=>AQ.diz(...a)});
const JO = (typeof JORNAL!=='undefined'?JORNAL:require('./jornal.js'))({get G(){return G},get D(){return D},clamp,hash,estadio:c=>estadio(c),idade:p=>idade(p),meu:()=>meu(),naCopa:()=>naCopa(),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k),tabela:l=>tabela(l),vagas:l=>vagas(l),agenda:n=>agenda(n),artilheiros:(l,n)=>artilheiros(l,n),semAbs:()=>semAbs(),data:(...a)=>data(...a),soma2:M=>soma2(M)});
const CP = (typeof COPAS!=='undefined'?COPAS:require('./copas.js'))({get G(){return G},get D(){return D},pais:c=>c.p??G.L[c.l].p}), venceu = CP.venceu;
const GR = (typeof GRUPO!=='undefined'?GRUPO:require('./grupo.js'))({get G(){return G},capReal:c=>capReal(c),R:()=>R(),ri,rr,pick,clamp,hash,idade:p=>idade(p),valor:p=>valor(p),msg:(...a)=>msg(...a),noticia:t=>noticia(t),dm:v=>dm(v),meu:()=>meu(),semAbs:()=>semAbs(),mover:(...a)=>mover(...a),vender:(...a)=>vender(...a),compradorPara:(...a)=>compradorPara(...a),dom:k=>dom(k),art:(c,k)=>art(c,k)});
const UL = (typeof ULTRA!=='undefined'?ULTRA:require('./ultra.js'))({get G(){return G},get D(){return D},R:()=>R(),ri,rr,pick,clamp,hash,POS,FORM,fit:(p,q)=>fit(p,q),forca:c=>forca(c),valor:p=>valor(p),idade:p=>idade(p),msg:(...a)=>msg(...a),noticia:t=>noticia(t),mover:(...a)=>mover(...a),meu:()=>meu(),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k)});
const dom = k => G.eu?.dom?.[k]||0; // habilidades do treinador, de 0 a 5
const VD = (typeof VIDA!=='undefined'?VIDA:require('./vida.js'))({get G(){return G},get D(){return D},get FU(){return FU},get JG(){return JG},CP,GR,W,R:()=>R(),ri,rr,pick,clamp,hash,emb,SETOR,POS,FORM,idade:p=>idade(p),valor:p=>valor(p),salBase:o=>salBase(o),msg:(...a)=>msg(...a),noticia:t=>noticia(t),dm:v=>dm(v),caixa:(...a)=>caixa(...a),meu:()=>meu(),semAbs:()=>semAbs(),posicao:c=>posicao(c),comecou:l=>comecou(l),tabela:l=>tabela(l),janela:()=>janela(),artilheiros:(...a)=>artilheiros(...a),paisLiga:l=>G.L[l].p,paisC:c=>paisC(c),UL,aoConquistar:l=>MC_OUV.conquista?.(l),nomeTec:(i,s)=>nomeTec(i,s),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k)});
const JV = (typeof JOVENS!=='undefined'?JOVENS:require('./jovens.js'))({get G(){return G},get D(){return D},R:()=>R(),ri,rr,pick,clamp,hash,emb,SETOR,POS,msg:(...a)=>msg(...a),meu:()=>meu(),dom:k=>dom(k),nomeDe:(...a)=>nomeDe(...a),novoJogador:(...a)=>novoJogador(...a),entrarNoMeu:p=>entrarNoMeu(p),torcida:(...a)=>AQ.diz(...a),pais:c=>{ const na=paisC(c); return D.paises[na]==='ZZ'?NOMES.all:na; }});
const NG = (typeof NEGOCIOS!=='undefined'?NEGOCIOS:require('./negocios.js'))({get G(){return G},get D(){return D},R:()=>R(),ri,rr,pick,clamp,hash,idade:p=>idade(p),valor:p=>valor(p),salBase:o=>salBase(o),msg:(...a)=>msg(...a),noticia:t=>noticia(t),dm:v=>dm(v),caixa:(...a)=>caixa(...a),meu:()=>meu(),semAbs:()=>semAbs(),dabs:()=>dabs(),mover:(...a)=>mover(...a),dom:k=>dom(k),janela:()=>janela(),folha:()=>folha(),pedida:p=>pedida(p),paisC:c=>paisC(c),UL,banido:()=>banido(),compradorPara:(...a)=>compradorPara(...a),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k)});
const PR = (typeof PRETEMP!=='undefined'?PRETEMP:require('./pretemporada.js'))({get G(){return G},get D(){return D},CP,VD,GR,R:()=>R(),ri,rr,pick,clamp,hash,emb,msg:(...a)=>msg(...a),caixa:(...a)=>caixa(...a),dm:v=>dm(v),meu:()=>meu(),semAbs:()=>semAbs(),paisC:c=>paisC(c),depoisDoJogo:(...a)=>depoisDoJogo(...a),suja:c=>suja(c),torcida:(...a)=>AQ.diz(...a),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k)});
const ME = (typeof MEDICO!=='undefined'?MEDICO:require('./medico.js'))({get G(){return G},gramado:()=>OB.lesao(),PR,R:()=>R(),ri,pick,clamp,idade:p=>idade(p),msg:(...a)=>msg(...a),caixa:(...a)=>caixa(...a),dm:v=>dm(v),meu:()=>meu(),semAbs:()=>semAbs(),dataCurta:n=>dataCurta(n),dom:k=>dom(k),rankNoClube:p=>rankNoClube(p),torcida:(...a)=>AQ.diz(...a),art:(c,k)=>art(c,k)});
const OB = (typeof OBRAS!=='undefined'?OBRAS:require('./obras.js'))({W,get G(){return G},get D(){return D},R:()=>R(),ri,rr,clamp,hash,msg:(...a)=>msg(...a),noticia:t=>noticia(t),caixa:(...a)=>caixa(...a),dm:v=>dm(v),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k),meu:()=>meu(),paisC:c=>paisC(c),capac:f=>capac(f),lugRef:c=>lugRef(c),lugares:c=>lugares(c),estadio:c=>estadio(c),estadioBase:c=>estadioBase(c),semAbs:()=>semAbs(),torcida:(...a)=>AQ.diz(...a)});
const PC = (typeof PRECONTRATO!=='undefined'?PRECONTRATO:require('./precontrato.js'))({get G(){return G},NG,GR,W,R:()=>R(),ri,rr,pick,clamp,hash,idade:p=>idade(p),valor:p=>valor(p),msg:(...a)=>msg(...a),noticia:t=>noticia(t),caixa:(...a)=>caixa(...a),dm:v=>dm(v),meu:()=>meu(),semAbs:()=>semAbs(),banido:()=>banido(),interesse:p=>interesse(p),pedidaSalario:p=>pedidaSalario(p),rankNoClube:p=>rankNoClube(p),nego:p=>nego(p),aplicar:(p,o)=>MS.aplicar(p,o),compradorPara:(...a)=>compradorPara(...a),mover:(...a)=>mover(...a),dom:k=>dom(k),torcida:(...a)=>AQ.diz(...a),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k)});
const MS = (typeof MESAS!=='undefined'?MESAS:require('./mesa.js'))({get G(){return G},get SETOR(){return SETOR},GR,NG,PC,R:()=>R(),clamp,hash,idade:p=>idade(p),valor:p=>valor(p),msg:(...a)=>msg(...a),noticia:t=>noticia(t),caixa:(...a)=>caixa(...a),dm:v=>dm(v),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k),meu:()=>meu(),semAbs:()=>semAbs(),dabs:()=>dabs(),janela:()=>janela(),nego:p=>nego(p),pedida:p=>pedida(p),pedidaSalario:p=>pedidaSalario(p),pedidaRenov:p=>pedidaRenov(p),proporClube:(p,v)=>proporClube(p,v),renovarJa:(p,w,a)=>renovarJa(p,w,a),fecharCompra:(p,w,a)=>fecharCompra(p,w,a),vender:(...a)=>vender(...a),compradorPara:(...a)=>compradorPara(...a)});
const AQ = (typeof ARQUIBANCADA!=='undefined'?ARQUIBANCADA:require('./arquibancada.js'))({get G(){return G},get D(){return D},R:()=>R(),ri,pick,clamp,hash,idade:p=>idade(p),dm:v=>dm(v),meu:()=>meu(),semAbs:()=>semAbs(),paisC:c=>paisC(c),nomeDe:(...a)=>nomeDe(...a),naCopa:()=>naCopa(),art:(c,k)=>art(c,k)});
const MC_OUV = {}; // avisos para a tela
const euC = () => G.livre?-1:G.eu.c;
// Copa do Mundo: o mesmo motor com seleções no lugar de clubes (mundial.js)
const MU = (typeof MUNDIAL!=='undefined'?MUNDIAL:require('./mundial.js'))({get G(){return G},set G(v){G=v},get D(){return D},CP,GR,get VD(){return VD},get JG(){return JG},FORM,SETOR,SIM,R:()=>R(),ri,rr,pick,clamp,hash,emb,escalar:(...a)=>escalar(...a),setores:(...a)=>setores(...a),forca:c=>forca(c),energia:c=>energia(c),diaAbs:()=>diaAbs(),poisson:l=>poisson(l),rapida:(...a)=>rapida(...a),criarPartida:j=>criarPartida(j),minuto:M=>minuto(M),msg:(...a)=>msg(...a)});
const PX = (typeof PROXIMA!=='undefined'?PROXIMA:require('./proxima.js'))({MU,get G(){return G},get D(){return D},SETOR,R:()=>R(),ri,rr,pick,clamp,hash,emb,nomeDe:(...a)=>nomeDe(...a)});
const SL = (typeof SELECAO!=='undefined'?SELECAO:require('./selecao.js'))({MU,PX,CP,SETOR,get G(){return G},set G(v){G=v},get D(){return D},W:46,R:()=>R(),clamp,pick,emb,msg:(...a)=>msg(...a),data:(...a)=>data(...a),diaAbs:()=>diaAbs(),dm:v=>dm(v),escalar:(...a)=>escalar(...a),forca:c=>forca(c),diaClube:()=>diaClube(null),salTec:()=>VD.salTec(meu()),conquistas:()=>VD.conquistas(),get JG(){return JG}});
// carreira de jogador: a pessoa é um atleta e o computador dirige o clube (jogador.js)
const JG = (typeof JOGADOR!=='undefined'?JOGADOR:require('./jogador.js'))({get G(){return G},set G(v){G=v},get D(){return D},VD,PX,MU,SL,CP,W:46,R:()=>R(),ri,rr,pick,clamp,hash,POS,POSN,SETOR,FORM,fit:(p,q)=>fit(p,q),val:(p,q)=>val(p,q),disp:p=>disp(p),escalar:(...a)=>escalar(...a),idade:p=>idade(p),valor:p=>valor(p),salBase:o=>salBase(o),msg:(...a)=>msg(...a),noticia:t=>noticia(t),dm:v=>dm(v),semAbs:()=>semAbs(),diaAbs:()=>diaAbs(),art:(c,k)=>art(c,k),Art:(c,k)=>Art(c,k),novoJogador:(...a)=>novoJogador(...a),garantirV2:()=>garantirV2(),novaTemporada:(...a)=>novaTemporada(...a),suja:c=>suja(c),camisas:()=>camisas(),darCamisa:(p,n)=>darCamisa(p,n),jogoDoUsuario:(...a)=>jogoDoUsuario(...a),atributos:p=>atributos(p),get BATE(){return BATE},get PW(){return PW},get ATR(){return ATR},trocar:(...a)=>trocar(...a),melhorRes:(t,k)=>melhorRes(t,k),soma2:M=>soma2(M),depoisDoJogo:(...a)=>depoisDoJogo(...a),machucar:(p,n)=>machucar(p,n),tempoLesao:()=>tempoLesao(),temCopa:a=>CP.temCopa(a),comecou:l=>comecou(l),posicao:c=>posicao(c),paisC:c=>paisC(c),janela:()=>janela(),fimDaJanela:()=>JAN.some(([,b])=>b===G.sem)&&G.dia>=2&&G.dia<=FJ,mover:(...a)=>mover(...a),poisson:l=>poisson(l),naFase:f=>naFase(f),convites:()=>convites()});
// partida rápida: dois times de qualquer época num mundo só deles (amistoso.js)
const FU = (typeof FUNDAR!=='undefined'?FUNDAR:require('./fundar.js'))({get G(){return G},get D(){return D},R:()=>R(),ri,rr,pick,clamp,idade:p=>idade(p),forca:c=>forca(c),suja:c=>suja(c),novoJogador:(...a)=>novoJogador(...a),msg:(...a)=>msg(...a),noticia:t=>noticia(t),art:(c,k)=>art(c,k),dm:v=>dm(v)});
const AM = (typeof AMISTOSO!=='undefined'?AMISTOSO:require('./amistoso.js'))({MU,UL,GR,FORM,get G(){return G},set G(v){G=v},get D(){return D},ri,pick,forca:c=>forca(c),escalar:(...a)=>escalar(...a),estadio:c=>estadio(c),lugares:c=>lugares(c),tecDe:i=>VD.tecDe(i),paisC:c=>paisC(c),camisas:()=>camisas(),ajeitar:()=>ajeitar(),setores:(...a)=>setores(...a),capDono:c=>capDono(c)});
// momentos históricos: a partida começa no meio de um jogo real (momentos.js e momentos_lista.js)
const MH = (typeof MOMENTOS!=='undefined'?MOMENTOS:require('./momentos.js'))({MU,AM,FORM,clamp,get TT(){return TT},get G(){return G},val:(p,q)=>val(p,q),fit:(p,q)=>fit(p,q),forca:c=>forca(c),art:(c,k)=>art(c,k),...(typeof MOMENTOS_LISTA!=='undefined'?{LISTA:MOMENTOS_LISTA,CLUBES:MOMENTOS_CLUBES}:(m=>({LISTA:m.MOMENTOS_LISTA,CLUBES:m.MOMENTOS_CLUBES}))(require('./momentos_lista.js')))});
const naCopa=()=>G?.modo==='copa', art=(c,k)=>MU.art(c,k), Art=(c,k)=>{ const s=art(c,k); return s[0].toUpperCase()+s.slice(1); }; // art: "do Brasil", "da França", "do Flamengo"

// ---------- valores ----------
const interp = (X,Y,x) => { if (x<=X[0]) return Y[0]; for (let i=1;i<X.length;i++) if (x<=X[i]) return Math.exp(Math.log(Y[i-1])+(Math.log(Y[i])-Math.log(Y[i-1]))*(x-X[i-1])/(X[i]-X[i-1])); return Y[Y.length-1]; };
const VX=[40,50,55,60,65,70,75,80,85,90,95], VY=[8e3,4e4,1.2e5,3.8e5,1.1e6,3.4e6,9.5e6,2.6e7,6.2e7,1.2e8,1.9e8], WY=[600,1500,3200,7000,1.6e4,3.8e4,9e4,2.1e5,4.8e5,1.05e6,2e6];
const valBase = o => interp(VX,VY,o), salBase = o => interp(VX,WY,o);
const idade = p => G.ano - p.by;
function valor(p){
  const a=idade(p)-(p.p[0]===0?2:0); let k = a<=20?1.35:a<=23?1.3:a<=26?1.2:a<=28?1.05:a<=29?.9:a<=30?.72:a<=31?.55:a<=32?.4:a<=33?.28:a<=34?.18:.09;
  if (a<26) k *= 1+Math.max(0,p.pt-p.o)*.07;
  const an=p.ce-G.ano; if (an<=0) k*=.6; else if (an===1) k*=.85;
  const v=valBase(p.o)*k, m=Math.pow(10,Math.floor(Math.log10(v))-1); return Math.round(v/m)*m;
}
const salario = p => p.w || Math.round(salBase(p.o)/100)*100;

// ---------- elenco e força ----------
// lado do campo contra o pé: destro na esquerda ou canhoto na direita rende menos (menos ainda se não é a posição dele)
const LADO=[0,1,0,-1,0,0,1,-1,0,0,0,0];
const pe = (p,pos) => { const l=LADO[pos]; return !l||p.ft===2||(p.ft===1)===(l<0)?1:p.p[0]===pos?.985:.95; };
const fit = (p,pos) => { let b=0; for (let i=0;i<p.p.length;i++){ const q=p.p[i]; let v; if (q===pos) v=i?.98:1; else if ((q===0)!==(pos===0)) v=.3; else v=SIM[q*12+pos]||(SETOR[q]===SETOR[pos]?.86:Math.abs(SETOR[q]-SETOR[pos])===1?.8:.68); if (i) v*=.99; if (v>b) b=v; } return b*pe(p,pos); };
const disp = p => !p.le && !p.su;
// o que o treino de atributos acrescenta à força em cada posição (Ritmo, Chute, Passe, Drible, Defesa, Físico)
const PW=[[0,0,.05,0,.3,.12],[.2,.02,.15,.1,.25,.13],[.1,0,.08,.02,.38,.2],[.2,.02,.15,.1,.25,.13],[.08,.04,.22,.07,.27,.17],[.08,.1,.32,.15,.12,.12],[.17,.1,.22,.2,.06,.1],[.17,.1,.22,.2,.06,.1],[.1,.17,.3,.22,.02,.06],[.24,.17,.15,.25,.02,.06],[.24,.17,.15,.25,.02,.06],[.15,.35,.08,.13,0,.16]];
const bonus = (p,pos) => { const b=G.tb?.[p.i]; if (!b) return 0; const w=PW[pos]; let s=0; for (let k=0;k<6;k++) s+=b[k]*w[k]; return s*.6; };
const val = (p,pos) => (p.o+bonus(p,pos))*fit(p,pos);
// os onze que somam mais força, cada um na sua vaga (método húngaro). Fora de posição só entra quem é bem melhor
function escalar(ids, form, usarEnergia){
  const sl=FORM[form], n=11, l=[], F={}; for (const id of ids){ const p=G.P[id]; if (disp(p)) l.push(p); } const N=l.length, m=Math.max(N,n);
  for (const [q] of sl) if (!F[q]){ const z=F[q]=new Float64Array(m+1); for (let k=0;k<N;k++){ const p=l[k], f=fit(p,q); let v=(p.o+bonus(p,q))*f; if (usarEnergia) v*=.75+.25*(p.en??100)/100; z[k+1]=(1-f)*20-v; } }
  const u=new Float64Array(n+1), v=new Float64Array(m+1), dono=new Int32Array(m+1), de=new Int32Array(m+1), mn=new Float64Array(m+1), us=new Uint8Array(m+1);
  for (let i=1;i<=n;i++){ dono[0]=i; let j=0; mn.fill(1e9); us.fill(0);
    do { us[j]=1; const w=dono[j], a=F[sl[w-1][0]]; let d=1e9, pr=0; for (let k=1;k<=m;k++) if (!us[k]){ const c=a[k]-u[w]-v[k]; if (c<mn[k]){ mn[k]=c; de[k]=j; } if (mn[k]<d){ d=mn[k]; pr=k; } } for (let k=0;k<=m;k++) if (us[k]){ u[dono[k]]+=d; v[k]-=d; } else mn[k]-=d; j=pr; } while (dono[j]);
    do { const k=de[j]; dono[j]=dono[k]; j=k; } while (j); }
  const out=new Array(n).fill(-1); for (let k=1;k<=N;k++) if (dono[k]) out[dono[k]-1]=l[k-1].i; return out;
}
function setores(xi, form, live){
  const sl=FORM[form]; let s=[0,0,0,0],n=[0,0,0,0];
  xi.forEach((id,i)=>{ if (id<0) return; const p=G.P[id]; let v=val(p,sl[i][0]); if (live) v*=(.87+.13*(live.en[id]??100)/100)*(1+((p.mo??70)-70)/900)*(p.gas>=semAbs()?1.02:1)*(live.dec&&GR.pers(p)===7?1.03:1)*(1+(live.an||0)); const q=SETOR[sl[i][0]]; s[q]+=v; n[q]++; if (q===2){ s[1]+=v*.0; } });
  const alvo=[1,0,0,0]; sl.forEach(x=>{ if (SETOR[x[0]]) alvo[SETOR[x[0]]]++; });
  // setor com gente a menos rende menos; com gente a mais, rende um pouco mais
  const ref=[1,4,3.4,2.4], m=q=> n[q]? (s[q]/n[q])*(1+(n[q]-ref[q])*(q===0?0:.018)) : 35;
  const r={g:n[0]?s[0]/n[0]:25,d:m(1),m:m(2),a:m(3)}; r.f=(r.g*1+r.d*4+r.m*3+r.a*3)/11; return r;
}
// entrosamento: jogos no clube de quem está perto em campo, mais um pouco pela nacionalidade
const vizinhos={}; function pares(fm){ if (vizinhos[fm]) return vizinhos[fm]; const s=FORM[fm], o=[]; s.forEach((a,i)=>{ s.map((b,j)=>[Math.hypot(a[1]-b[1],(a[2]-b[2])*1.1),j]).filter(z=>z[1]!==i).sort((x,y)=>x[0]-y[0]).slice(0,3).forEach(([d,j])=>{ if (d<46&&!o.some(q=>q[0]===Math.min(i,j)&&q[1]===Math.max(i,j))) o.push([Math.min(i,j),Math.max(i,j)]); }); }); return vizinhos[fm]=o; }
// na Copa, quem jogava no mesmo clube já se conhece
const laco=(a,b)=>naCopa()?(a.cb&&a.cb===b.cb?.97:.6):clamp(Math.min(a.jc??14,b.jc??14)/24,0,1)*.86+(a.na===b.na?.14:.04);
function entrosamento(xi,fm){ const l=pares(fm).filter(([i,j])=>xi[i]>=0&&xi[j]>=0).map(([i,j])=>[i,j,laco(G.P[xi[i]],G.P[xi[j]])]); return {l,v:l.length?l.reduce((s,z)=>s+z[2],0)/l.length:.5}; }
// o capitão de verdade: nos clubes de hoje e na Ultraliga vem pelo nome, nas Copas pela lista da época. Vale enquanto ele está no elenco
const capReal=c=>{ if (c.cp!==undefined) return c.cp!=null&&c.e.includes(c.cp)?c.cp:null; if (c.sg) return MU.capitao(c); const n=c.es?0:D.X[c.i]?.[4]; if (!n) return null; const l=n.split('|'); return c.e.find(i=>l.includes(G.P[i].n))??null; };
// o dono da braçadeira: quem você escolheu, você mesmo na carreira de jogador ou o capitão de verdade
const capDono=c=>{ if (G.eu&&c.i===G.eu.c){ if (G.jg){ if (G.jg.cap&&c.e.includes(G.jg.p)) return G.jg.p; } else if (G.tat?.cap!=null&&G.P[G.tat.cap]?.c===c.i) return G.tat.cap; } return capReal(c); };
const lidera=xi=>{ let b=null,bv=-1; for (const i of xi){ if (i<0) continue; const v=GR.lider(G.P[i]); if (v>bv){ bv=v; b=i; } } return b; };
// sem o dono em campo, usa a braçadeira o maior líder entre os que jogam
const capTime=c=>{ const d=capDono(c), l=c.sel&&G.tat?G.tat.xi:null; return d!=null&&(!l||l.includes(d))?d:lidera(l||(forca(c),c.xi)); };
const ehCap=i=>{ const c=G.C[G.P[i]?.c]; return !!c&&capTime(c)===i; };
const capitao=xi=>{ const c=G.C[G.eu.c], d=xi?capDono(c):null, i=xi?(d!=null&&xi.includes(d)?d:lidera(xi)):capTime(c); return i!=null?G.P[i]:null; };
// na partida a faixa só troca de braço quando quem a usa sai, ou quando o dono entra
const faixa=t=>{ if (t.ct!=null&&t.xi.includes(t.ct)) return t.cap=t.ct; if (t.cap==null||!t.xi.includes(t.cap)) t.cap=lidera(t.xi); return t.cap; };
function meuFator(xi,fm){ const p=capitao(xi); return 1+(entrosamento(xi,fm).v-.55)*.05+(p?(GR.lider(p)-45)*.00016:-.004)+dom('tatica')*.004; }
const vezes=(r,k)=>({g:r.g*k,d:r.d*k,m:r.m*k,a:r.a*k,f:r.f*k});
const minhaForca=(xi,fm,live)=>vezes(setores(xi,fm,live),meuFator(xi,fm));
function forca(c){ if (!c.r){ c.xi=G.jg&&JG.dele(c)?JG.xi(c):escalar(c.e,c.fm); c.r=setores(c.xi,c.fm); if (!c.sel) c.f=c.r.f; } return c.r; }
const suja = c => { c.r=null; };
// mantém os mesmos titulares ao trocar a formação: a melhor distribuição dos onze pelas posições novas
function remanejar(xi, de, para){ const sl=FORM[para], a=FORM[de], n=11, F=new Float64Array(1<<n).fill(-1), Q=new Int8Array(1<<n); F[0]=0;
  const V=sl.map(s=>xi.map((id,k)=>{ if (id<0) return 1; const p=G.P[id]; if ((p.p[0]===0)!==(s[0]===0)) return 2; return val(p,s[0])*3-Math.abs(a[k][1]-s[1])*.06-Math.abs(a[k][2]-s[2])*.03; }));
  for (let m=0;m<(1<<n);m++){ if (F[m]<0) continue; let k=0; for (let x=m;x;x&=x-1) k++; if (k===n) break; for (let j=0;j<n;j++) if (!(m>>j&1)){ const t=m|1<<j, v=F[m]+V[k][j]; if (v>F[t]){ F[t]=v; Q[t]=j; } } }
  const out=Array(n); let m=(1<<n)-1; for (let k=n-1;k>=0;k--){ const j=Q[m]; out[k]=xi[j]; m^=1<<j; } return out; }

// ---------- nomes gerados (jogadores da base) ----------
const mist = n => { n=Math.imul(n^n>>>16,0x45d9f3b); n=Math.imul(n^n>>>16,0x45d9f3b); return (n^n>>>16)>>>0; };
function nomeDe(na,i,by){ const z=NOMES[NOMES[na]&&NOMES[na].f.length>3?na:NOMES.all], a=mist(i*131+by), b=mist(by*8191^i*17); return z.f[a%z.f.length]+' '+z.l[b%z.l.length]; }
function indexarNomes(){ NOMES={}; let big=0; for (const j of D.J){ const t=j[0].split(' '); if (t.length<2) continue; const z=NOMES[j[1]]||(NOMES[j[1]]={f:[],l:[]}); z.f.push(t[0]); z.l.push(t[t.length-1]); if (z.f.length>big){big=z.f.length;NOMES.all=j[1];} } }
function novoJogador(c,pos,o,pt,ida){ const na=D.ultra?paisC(G.C[c]||meu()||G.C[0]):D.ligas[G.C[c]?G.C[c].l:0]?.[1]??0; const vago=G.vagos?.pop(), i=vago??G.P.length, nc=D.paises[na]==='ZZ'?NOMES.all:na, p={i,n:nomeDe(nc,i,G.ano-ida),na:nc,p:[pos],by:G.ano-ida,o,pt:Math.max(pt,Math.round(o)),ft:R()<.25?1:0,ce:G.ano+1+ri(4),c,par:-1,g:0,as:0,j:0,y:1}; G.P[p.i]=p; if (c>=0){ G.C[c].e.push(p.i); suja(G.C[c]); } return p; }
function completar(c){ // garante elenco mínimo com garotos da base (na Ultraliga, com lendas sem clube)
  if (D.ultra&&!c.sel) return UL.completar(c,!G.eu);
  const e=c.e.map(i=>G.P[i]); const med=e.length?e.map(p=>p.o).sort((a,b)=>b-a).slice(0,11).reduce((a,b)=>a+b,0)/Math.min(11,e.length):50;
  const base=Math.max(42,med-(e.length<11?3:D.ultra?13:7)); const q=[2,1,4,1,2,3,0,0,1,1,1,2], tem=new Array(12).fill(0); e.forEach(p=>tem[p.p[0]]++);
  tem[5]+=tem[6]+tem[7]; tem[4]+=Math.max(0,tem[5]-3);
  for (let k=0;k<12;k++) while (tem[k]<q[k]&&(c.e.length<18||k===0)){ const o=clamp(base+rr(-4,3),40,84),id=17+ri(5); novoJogador(c.i,k,o,Math.round(o+rr(2,13)),id); tem[k]++; }
  while (c.e.length<18){ const o=clamp(base+rr(-4,2),40,82); novoJogador(c.i,[2,5,11,9,10,1,3][ri(7)],o,Math.round(o+rr(2,12)),17+ri(5)); }
}

// ---------- nova carreira ----------
function carregar(mundo, jog, ext){ D={...mundo,J:jog,X:ext||mundo.X||[]}; if (!mundo.ultra&&NOMDE!==jog){ NOMDE=jog; indexarNomes(); } }
// lugares do estádio: o número real quando existe, senão uma estimativa pela força. O do seu clube cresce com as obras
const lugares=c=>c.xt?.[1]||(c.sel&&!G.livre?G.estr.est:G.cps?.[c.i]||D.X[c.i]?.[1]||capac(c.rep));
const lugRef=c=>capac(c.rep)*(G.kc||1);
const estadioBase=c=>OB.nome(c.i,1)||c.xt?.[0]||D.X[c.i]?.[0]||'Estádio '+art(c,'do'), estadio=c=>OB.nome(c.i)||estadioBase(c), fundado=c=>c.fu||(c.es?0:D.X[c.i]?.[3]||0);
// gente que cabe e quer ir: um clube pequeno não enche um estádio enorme
const lotacao=(c,oc,grande)=>oc*Math.min(1,capac(c.rep)*(grande?2.9:1.9)/lugares(c));
const nomeTec=(i,s=0)=>nomeDe(D.ultra?paisC(G.C[i]):D.ligas[G.C[i].l][1],700000+i+s*131,1968+(i*7+s)%22);
const PAL=[['c8102e','ffffff'],['0a4da2','ffffff'],['00703c','ffffff'],['ffd100','111111'],['111111','ffffff'],['ffffff','c8102e'],['6cc5f0','ffffff'],['f58220','111111'],['7b1e3b','ffffff'],['ffffff','0a4da2'],['582c83','ffffff'],['0a2550','ffd100'],['d6001c','111111'],['ffffff','00703c'],['0057b8','ffd100'],['d6001c','0a2550']];
function mundoBase(){
  G={v:1,mv:D.mv||1,ano:2027,sem:0,fase:0,P:[],C:[],L:[],cups:[],msgs:[],nid:1,not:[],hist:[],rec:[],trans:[],inj:new Set(),vis:{}};
  D.clubes.forEach((c,i)=>{ const h=hash(c[0]+i), k=c[2]?[c[2],c[3]]:PAL[h%PAL.length]; G.C.push({i,n:c[0],l:c[1],k,e:[],fm:pick(['4-3-3','4-4-2','4-2-3-1','4-2-3-1','4-3-3','3-5-2','4-1-4-1']),t:[0,0,0,0,0,0]}); });
  D.J.forEach((j,i)=>{ const p={i,n:j[0],na:j[1],p:[...j[2]].map(x=>x.charCodeAt(0)-65),by:j[3],o:j[4],pt:j[5],ft:j[6],ce:Math.max(j[7],2027),c:j[8],par:j[9],g:0,as:0,j:0}; G.P.push(p); if (p.c>=0) G.C[p.c].e.push(i); });
  D.ligas.forEach((l,i)=>G.L.push({i,n:l[0],p:l[1],d:l[2],c:[]}));
  G.C.forEach(c=>G.L[c.l].c.push(c.i)); if (D.ultra) UL.vestir();
}
// as três letras do placar. Os clubes mais conhecidos têm a sigla que a TV usa; nos outros vale o começo do nome próprio, sem o "Atlético" e o "Real" da frente
const SIG={}; `FLA Flamengo|PAL Palmeiras|COR Corinthians|SAO São Paulo|SAN Santos|GRE Grêmio|INT Internacional|CRU Cruzeiro|CAM Atlético-MG|CAP Athletico-PR|VAS Vasco da Gama|RBB RB Bragantino|CFC Coritiba|ACG Atlético-GO|AME América-MG|STA Santa Cruz|VNO Vila Nova|BSP Botafogo-SP|OPE Operário-PR|ATH Athletic-MG|LIM Inter de Limeira|SBE São Bernardo|MCI Manchester City|MUN Manchester United|AVL Aston Villa|CRY Crystal Palace|HUL Hull City|NFO Nottingham Forest|WHU West Ham|WOL Wolverhampton|RMA Real Madrid|ATM Atlético de Madrid|RSO Real Sociedad|BET Real Betis|ATH Athletic Bilbao|CEL Celta de Vigo|DEP Deportivo La Coruña|RAC Racing Santander|RAY Rayo Vallecano|BMG Borussia Mönchengladbach|BVB Borussia Dortmund|SGE Eintracht Frankfurt|S04 Schalke 04|STU VfB Stuttgart|B04 Bayer Leverkusen|HSV Hamburger SV|FCU Union Berlin|RBL RB Leipzig|M05 Mainz 05|SCF SC Freiburg|WER Werder Bremen|KOE Colônia|PSG Paris Saint-Germain|PFC Paris FC|HAC Le Havre|LEM Le Mans|SCP Sporting CP|VSC Vitória de Guimarães|GVI Gil Vicente|RAV Rio Ave|BOC Boca Juniors|RIV River Plate|RAC Racing Club|IND Independiente|SLO San Lorenzo|EST Estudiantes de La Plata|VEL Vélez Sarsfield|NOB Newell's Old Boys|CEN Rosario Central|ARG Argentinos Juniors|GEL Gimnasia La Plata|DYJ Defensa y Justicia|USF Unión de Santa Fe|CCO Colo Colo|UCH Universidad de Chile|UCA Universidad Católica|PSV PSV|NYC New York City|NYR New York Red Bulls|LAF Los Angeles FC|LAG LA Galaxy|MIA Inter Miami|RSL Real Salt Lake|SKC Sporting KC|NER New England|AME Club América|CAZ Cruz Azul|PUM Pumas UNAM|LDU LDU Quito|IDV Independiente del Valle|BSC Barcelona S.C.|CPO Cerro Porteño|SFE Independiente Santa Fe|DIM Independiente Medellín|NAC Atlético Nacional|AMC América de Cali|CAL Deportivo Cali`.split('|').forEach(z=>{ SIG[z.slice(4)]=z.slice(0,3); });
const semAc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,''), palavras=n=>semAc(n.replace(/\(.*\)/,'').replace(/[^\p{L}\d ]/gu,' ')).split(' ').filter(Boolean);
function sigla(c){ if (c.sg||c.sgl) return c.sg||c.sgl; let s=SIG[c.n]; if (!s){ const t=palavras(c.n), u=t.filter(w=>w.length>2&&!/^(afc|clube?|vfb|vfl|real|deportes|deportivo|sporting|sportivo|atletico|athletic|athletico|united|city|town|d[aeo]s?|del|los|las|the)$/i.test(w)), k=t.findIndex(w=>/^(san|santa|santo|sao|saint|st)$/i.test(w)); s=k===0&&t[1]?'S'+t[1].slice(0,2):u.length?u[0].slice(0,3):t.join('').slice(0,3); } return c.sgl=(s||c.n.slice(0,3)).toUpperCase(); }
// num jogo entre dois times com a mesma sigla, cada um leva a inicial e o começo da última palavra
function siglas(a,b){ const l=[sigla(a),sigla(b)]; if (l[0]!==l[1]) return l; const o=[a,b].map(c=>{ const t=palavras(c.nb||c.n); return t.length>1?(t[0][0]+t.at(-1).slice(0,2)).toUpperCase():sigla(c); }); return o[0]===o[1]?l:o; }
// O esquema que combina com o elenco. Para cada formação, cada vaga leva o melhor que sobrou, e ganha a que soma mais. É uma conta rápida, porque
// vale para todos os clubes do mundo. GOSTO é o que o esquema perde por ser menos comum, e jt é o jeito de cada clube, sempre o mesmo pelo nome.
// fica: quanto o esquema que o time já usa leva de vantagem
const GOSTO={'4-2-3-1':0,'4-3-3':0,'4-4-2':.2,'4-1-4-1':.45,'4-3-1-2':.6,'3-5-2':.4,'3-4-3':.6,'5-3-2':1}, FITS=new Map();
const fitsDe=p=>{ const k=p.p.join()+'/'+p.ft; let f=FITS.get(k); if (!f){ f=new Float64Array(12); for (let q=0;q<12;q++) f[q]=fit(p,q); FITS.set(k,f); } return f; };
function melhorEsquema(c,fica=0){ const e=c.e.map(i=>G.P[i]).filter(p=>p.c===c.i), N=e.length; if (N<11) return c.fm; const V=[]; for (let q=0;q<12;q++) V.push(new Float64Array(N)); e.forEach((p,k)=>{ const f=fitsDe(p); for (let q=0;q<12;q++) V[q][k]=p.o*f[q]; });
  const u=new Uint8Array(N), ref=[1,4,3.4,2.4], peso=[1,4,3,3]; let b=c.fm,bv=-99; for (const fm in GOSTO){ u.fill(0); const s=[0,0,0,0], n=[0,0,0,0]; for (const [q] of FORM[fm]){ const v=V[q]; let i=-1,m=0; for (let k=0;k<N;k++) if (!u[k]&&v[k]>m){ m=v[k]; i=k; } if (i>=0) u[i]=1; s[SETOR[q]]+=m; n[SETOR[q]]++; }
    let t=0; for (let q=0;q<4;q++) t+=(n[q]?s[q]/n[q]*(1+(n[q]-ref[q])*(q?.018:0)):35)*peso[q]; t=t/11-GOSTO[fm]+(hash(c.n+fm)%100/100-.5)*1.1+(fm===c.fm?fica:0); if (t>bv){ bv=t; b=fm; } } return b; }
// nos times históricos e nas seleções o esquema é o da época
function esquemas(fica){ G.fmv=1; if (D.ultra||naCopa()) return; for (const c of G.C){ if (c.sel||c.sg) continue; const f=melhorEsquema(c,fica); if (f!==c.fm){ c.fm=f; suja(c); } } }
function preparar(){ mundoBase(); G.C.forEach(completar); esquemas(); G.C.forEach(c=>{ forca(c); c.rep=c.r.f; }); }
// t: o nome ou o técnico escolhido {n, na país, by nascimento, vis aparência, rl real, rep, dom cursos, fm esquema}
function assumir(cid, t, extra){
  t=t&&typeof t==='object'?t:{n:t}; const rc=G.C[cid].rep; G.livre=0; G.eu={n:t.n||'Treinador',rep:t.rep?clamp(Math.max(t.rep,rc-6),35,95):rc,tit:[],j:0,v:0,em:0,d:0,ini:G.ano}; for (const k of ['na','by','vis','rl']) if (t[k]!=null) G.eu[k]=t[k]; if (t.dom) G.eu.dom={...t.dom};
  G.tcs={}; if (D.X.length) for (const c of G.C) if (c.rep>=68&&D.X[c.i]&&!D.X[c.i][2]) VD.entraTec(c.i,9); garantirV2(); tomarClube(cid); const antes=t.rl&&!D.ultra?VD.unico():null; if (t.rl&&D.ultra) G.tl=VD.tecLivres().filter(z=>z[0]!==G.eu.n); if (t.fm&&FORM[t.fm]&&t.fm!==G.tat.fm){ const l=meu().e, xi=escalar(l,t.fm); if (minhaForca(xi,t.fm).f>minhaForca(G.tat.xi,G.tat.fm).f-3){ G.tat.fm=t.fm; G.tat.xi=xi; } } novaTemporada(true); G.msgs=[]; if (D.ultra) UL.boasVindas(); if (antes) noticia(`${G.eu.n} deixa ${art(G.C[antes[0]],'o')}, que contrata ${antes[1]}.`);
  extra=injetar(extra); const c=G.C[cid]; msg('diretoria','Bem-vindo '+art(c,'ao'),`A diretoria confia no seu trabalho. Meta da temporada: ${G.meta.txt}. Você tem ${dm(G.cx)} para contratações${extra?`, com os ${dm(extra)} de verba extra,`:''} e a janela está aberta até ${fimJanela(0)}.`); if (G.fd?.i===cid&&G.fd.ini===G.ano) FU.anunciar();
}
// verba extra, por escolha da pessoa e só no começo da carreira. Entra no caixa sem dívida, o teto da folha sobe junto e a diretoria não mexe nela no fim do ano.
// G.vxa: o que entrou neste clube; G.eu.vx: o total da carreira, que aparece no ranking
const podeInjetar=()=>!naCopa()&&!G.livre&&G.ano===G.eu.ini&&G.sem<=JAN[0][1]&&G.eu.cl.length<2;
function injetar(v){ v=Math.round(Math.min(+v||0,5e9)); if (v<=0) return 0; G.vxa=(G.vxa||0)+v; G.eu.vx=(G.eu.vx||0)+v; caixa(v,'Verba extra'); G.tsal=Math.round((G.tsal+v*.012)/100)*100; noticia(`${meu().n} recebe ${dm(v)} para reforçar o time.`); return v; }
function largar(){ const a=meu(); a.sel=0; (G.cps=G.cps||{})[a.i]=G.estr.est; VD.entraTec(a.i); a.ban=G.ban?Math.max(G.ban.ate,semAbs()+8):0; a.e.forEach(i=>sairDoMeu(G.P[i],a)); suja(a); }
// sem clube: por demissão, por pedido seu ou porque o contrato acabou. O tempo passa e você se candidata a vagas
function ficarLivre(){ if (G.livre) return; soMeus('diretoria'); largar(); NG.zerar(); G.eu.wu=G.eu.ct?.w||G.eu.wu; G.eu.ct=null; G.livre=1; G.demitido=false; G.conv=null; G.pend={}; G.ban=null; G.metas=[]; G.des=null; G.ren=null; G.pago=0; G.ent=null; G.emp=[]; G.parc=[]; G.sub=null; G.msgs.forEach(m=>{ if (m.of||m.ev||m.ng!=null) m.ok=1; }); }
function pedirDemissao(){ const c=meu(); G.eu.rep=clamp(G.eu.rep-1,35,97); ficarLivre(); msg('vaga','Você deixou '+art(c,'o'),'Agora você está sem clube. Candidate-se às vagas abertas ou espere um convite no fim do ano.'); noticia(`${G.eu.n} deixa o comando ${art(c,'do')}.`); }
// avisos sobre jogadores e dinheiro do clube antigo não seguem com o treinador
const soMeus=(...t)=>{ G.msgs=(G.msgs||[]).filter(m=>['trofeu','vaga','curso',...t].includes(m.t)); };
function tomarClube(cid){
  soMeus();
  if (G.eu.c!=null&&G.C[G.eu.c]&&!G.livre) largar();
  VD.saiTec(cid); G.livre=0; G.eu.c=cid; const c=G.C[cid]; c.sel=1;
  c.e.forEach(i=>{ entrarNoMeu(G.P[i]); });
  G.tat=TT.garantir({fm:c.fm,xi:escalar(c.e,c.fm),men:2,est:0,press:0}); G.conf=60;
  const f=c.rep; G.cx=Math.round(valBase(f)*1.7/1e4)*1e4; G.pre=null; G.med=null; G.estr={ct:nivel(f),base:nivel(f),med:nivel(f),est:G.cps?.[cid]||D.X[cid]?.[1]||capac(f)}; G.kc=G.estr.est/capac(f); G.fin=[]; G.vxa=0; orcar(); garantirV2(); G.emp=[]; G.parc=[]; G.pend={}; G.ban=c.ban>semAbs()?{ate:c.ban,mot:'dívidas anteriores à sua chegada'}:null; c.ban=0; G.soc=0; G.neg0=0; G.ng2={loja:0,socio:0,midia:0}; G.inv=[0,1,2].map(()=>({v:0,p:0,h:[]})); G.tr.esp=[]; G.tr.foco={}; G.tr.pos={}; G.tat.bat={}; G.tat.prog=[]; G.tat.cap=null; NG.zerar(); VD.assinar(2); if (!G.eu.cl.includes(cid)) G.eu.cl.push(cid); G.tor=62; G.ing=1; G.metas=[]; G.des=null; G.ren=null; G.pago=0; G.ent=null; G.ult=[]; VD.zeraAno(); JV.criar(); NG.fixarTeto(); G.cand=[]; G.vg=G.vg.filter(v=>v.c!==cid); G.eu.che=diaAbs(); G.arq=null; AQ.diz(['tc'],{t:G.eu.n},3);
}
const nivel=f=>clamp(Math.round((f-50)/9),1,5), capac=f=>Math.round(clamp(2500*Math.exp((f-50)*.092),2500,82000)/500)*500;
function entrarNoMeu(p){ p.w=p.w||Math.round(salBase(p.o)*rr(.9,1.1)/100)*100; p.en=100; p.mo=72; p.am=0; p.le=p.le||0; p.su=p.su||0; }
function sairDoMeu(p,c){ delete p.w;delete p.en;delete p.mo;delete p.lst; for (const k of EXTRA) delete p[k]; if (p.le) G.inj.add(p.i); if (p.su) (c.sus=c.sus||new Set()).add(p.i); }
function orcar(){ const c=G.C[G.eu.c], f=c.rep, folha=27*salBase(f-2.5)*12; G.alvo=folha*1.1+valBase(f)*.55; }
const meu = () => G.C[G.eu.c];
const folha = () => meu().e.reduce((s,i)=>s+salario(G.P[i]),0);

// ---------- calendário ----------
function pernas(n){ return n<=4?8:n<=6?6:n<=10?4:n===12?3:n<=24?2:1; }
// com número ímpar de clubes entra um lugar vazio (-1): quem cai contra ele folga na rodada
function rodadas(ord){ const q=ord.length, base=[]; let a=q%2?ord.concat(-1):ord.slice(); const n=a.length; for (let r=0;r<n-1;r++){ const g=[]; for (let i=0;i<n/2;i++){ const x=a[i],y=a[n-1-i]; if (x>=0&&y>=0) g.push((i===0?r%2:i%2)?[y,x]:[x,y]); } base.push(g); a=[a[0],a[n-1],...a.slice(1,n-1)]; }
  const out=[]; for (let k=0;k<pernas(q);k++) base.forEach(g=>out.push(k%2?g.map(([x,y])=>[y,x]):g)); return out; }
const semanaDe=(r,R)=>1+Math.round(r*(W-1)/Math.max(1,R-1));
// l.sm diz qual rodada cai em cada momento do ano (semana*2 + fase). Carreiras antigas terminam a temporada no calendário delas.
function montarLiga(l){ if (!l.ord) l.ord=emb(l.c.slice()); l.fx=rodadas(l.ord); l.sm={}; const n=l.fx.length; (G.cal===2?CP.rodadasNoAno(n,W,G.ano):l.fx.map((_,r)=>semanaDe(r,n)*2)).forEach((s,r)=>l.sm[s]=r); if (!l.res) l.res=[]; }
// desempate, pela regra real de cada país: v vitórias, s saldo de gols, c confronto direto, g gols marcados. O número é a divisão
const DESEMP=Object.fromEntries([['v','BR US CA BE HU AZ'],['c','ES IT FR4 PT PY1 DZ TN MA ET IR BH LB JO SA IQ AE IL GR RU CZ PL TR UA RS BG RO AT1 AT2 SK HR SI ME BA2 XK AL CY AM GE BY LV LT EE MT MD UZ KG TJ VN CN ID'],['g','KR']].flatMap(([k,l])=>l.split(' ').map(p=>[p,k])));
const criterio=l=>DESEMP[D.paises[l.p]+l.d]||DESEMP[D.paises[l.p]]||'s';
const CRIT={v:'número de vitórias, depois saldo de gols',s:'saldo de gols, depois gols marcados',c:'confronto direto, depois saldo de gols',g:'gols marcados, depois saldo de gols'};
const saldo=(a,b)=>(b[4]-b[5])-(a[4]-a[5])||b[4]-a[4];
const ordemTab=(x,y,v)=>{ const a=x.t,b=y.t; return b[0]-a[0]||(v==='v'&&b[1]-a[1])||(v==='g'&&b[4]-a[4])||saldo(a,b)||b[1]-a[1]||(x.n<y.n?-1:1); };
function tabela(l){ const cr=criterio(l), t=l.c.map(i=>G.C[i]).sort((x,y)=>ordemTab(x,y,cr)); if (cr!=='c'||!l.res?.length) return t;
  // confronto direto: refaz a tabela só com os jogos entre os empatados em pontos, quando todos já jogaram
  for (let i=0;i<t.length;){ let j=i+1; while (j<t.length&&t[j].t[0]===t[i].t[0]) j++; const n=j-i; if (n>1&&t[i].t[0]){ const g=t.slice(i,j), S=new Map(g.map(c=>[c.i,[0,0,0,0,0,0]])); let k=0; l.fx.forEach((r,q)=>{ const z=l.res[q]; if (z) r.forEach(([h,a],m)=>{ if (S.has(h)&&S.has(a)){ const x=Math.floor(z[m]/20),y=z[m]%20; somar(S.get(h),x,y); somar(S.get(a),y,x); k++; } }); }); if (k>=n*(n-1)/2*pernas(l.c.length)) g.sort((x,y)=>{ const a=S.get(x.i),b=S.get(y.i); return b[0]-a[0]||saldo(a,b)||ordemTab(x,y,'s'); }).forEach((c,m)=>t[i+m]=c); } i=j; }
  return t; }
const posicao = c => tabela(G.L[c.l]).indexOf(c)+1;
// a liga já teve jogo? antes disso a tabela é só ordem alfabética
const comecou = l => l.c.some(i=>{ const t=G.C[i].t; return t[1]+t[2]+t[3]>0; });
const fimJanela = i => data(JAN[i][1],FJ).toLocaleDateString('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'});
// em que copa do continente cada clube da primeira divisão entraria hoje
const paraCopas=l=>l.d===1&&!naCopa()?CP.previsao(D.conf[l.p],z=>tabela(z).map(c=>c.i)):{};
function vagas(l){ // sobe/desce
  const irm=G.L.filter(x=>x.p===l.p); const cima=irm.filter(x=>x.d===l.d-1), baixo=irm.filter(x=>x.d===l.d+1), lado=irm.filter(x=>x.d===l.d);
  const lim=Math.max(1,Math.min(...irm.map(x=>Math.floor(x.c.length/4))));
  const q=(sup,inf)=>{ const m=Math.min(...sup.concat(inf).map(x=>x.c.length)); let t=Math.min(m>=20&&sup.length===1?(D.paises[l.p]==='BR'?4:3):m>=14?3:m>=10?2:1,lim+1); return Math.max(t,Math.max(sup.length,inf.length)); };
  let s=0,d=0; if (cima.length) s=Math.ceil(q(cima,lado)/lado.length); if (baixo.length) d=Math.ceil(Math.ceil(q(lado,baixo)/baixo.length)*baixo.length/lado.length);
  return {s,d};
}

const somar = (t,x,y) => { t[0]+=x>y?3:x===y?1:0; if (x>y) t[1]++; else if (x===y) t[2]++; else t[3]++; t[4]+=x; t[5]+=y; };

// ---------- partidas ----------
function poisson(l){ const e=Math.exp(-l); let k=0,p=1; do { k++; p*=R(); } while (p>e); return k-1; }
function xg(A,B,mando){ const at=A.a*.55+A.m*.45, df=B.d*.5+B.m*.25+B.g*.25; return clamp(1.3*Math.exp(.95*Math.tanh((at-df)*.08))*mando,.12,5); }
const PESO=[0,.8,1,.8,1.4,2.6,3,3,4.4,5.2,5.2,6.6], PASS=[.05,2.2,.4,2.2,1.5,3,3.5,3.5,5,4.5,4.5,2.5];
function sorteia(xi, form, pesos, exc, fu){ let t=0; const w=xi.map((id,i)=>{ if (id<0||id===exc) return 0; const q=FORM[form][i][0], v=pesos[q]*(fu?fu(i):1)*Math.exp((G.P[id].o-60)/28); t+=v; return v; }); let r=R()*t; for (let i=0;i<w.length;i++){ r-=w[i]; if (r<=0&&w[i]) return xi[i]; } return xi.find(x=>x>=0&&x!==exc); }
function xiDe(c){ if (c.sel){ return ajeitar(); } forca(c); return c.xi; }
// quanto o mando pesa para o lado i: em campo neutro nada, a não ser para o dono da casa da Copa (anf)
const mando=(o,i)=>o.anf!=null?(o.anf===i?1.11:.91):o.neutro?1:i?.89:1.13, daCasa=(o,h)=>o.anf!=null||o.neutro?0:OB.casa(h); // o estádio reformado empurra um pouco mais
function rapida(h,a,o={}){ // jogo sem narração
  const H=G.C[h],A=G.C[a],rh=forcaJogo(H),ra=forcaJogo(A); const kh=(mando(o,0)+daCasa(o,h))*(o.gf||1), ka=mando(o,1)*(o.gf||1); let gh=poisson(xg(rh,ra,kh)),ga=poisson(xg(ra,rh,ka));
  const ag=o.ag||[0,0], igual=()=>gh+ag[0]===ga+ag[1]; let pro=0, px=[0,0]; if (o.mata&&o.pro&&igual()){ pro=1; const lh=xg(rh,ra,.33), la=xg(ra,rh,.33); px=[poisson(lh),poisson(la)]; if (o.ouro&&px[0]+px[1]) px=R()*(lh+la)<lh?[1,0]:[0,1]; gh+=px[0]; ga+=px[1]; }
  const r={h:gh,a:ga}; if (pro) r.pro=1; if (o.mata&&!o.rep&&igual()){ const s=penaltis(rh,ra); r.ph=s[0]; r.pa=s[1]; }
  r.gols=marcar(H,gh,0,px[0]).concat(marcar(A,ga,1,px[1])).sort((x,y)=>x[1]-y[1]); for (const c of [H,A]){ for (const id of xiDe(c)) if (id>=0) G.P[id].j++; if (!c.sel) depoisDoJogo(c); } return r; }
function forcaJogo(c){ if (c.sel) return minhaForca(xiDe(c),G.tat.fm); const r=forca(c), k=.87+.13*energia(c)/100; return {g:r.g,d:r.d*k,m:r.m*k,a:r.a*k,f:r.f*k}; }
// clubes do computador: energia do time, cartões e lesões depois de cada jogo
const energia=c=>c.en==null?100:Math.min(100,c.en+(naCopa()?7.2:4.7)*(diaAbs()-c.ud));
const LAM={BR:3}, limAm=c=>!D.ultra&&LAM[D.paises[G.L[c.l].p]]||5; // amarelos para suspender
const PCART=[.15,1.2,1.25,1.2,1.6,1,.8,.8,.7,.6,.6,.7];
function sorteiaCartao(t){ let s=0; const w=t.xi.map((id,k)=>{ if (id<0) return 0; const v=PCART[FORM[t.fm][k][0]]*GR.kCartao(G.P[id]); s+=v; return v; }); let r=R()*s; for (let k=0;k<w.length;k++){ r-=w[k]; if (r<=0&&w[k]) return k; } return -1; }
function cumprirSuspensao(c){ if (c.sus?.size){ for (const i of c.sus){ const p=G.P[i]; if (p.su>0) p.su--; if (!p.su) c.sus.delete(i); } suja(c); } }
function suspender(c,p,n){ p.su=(p.su||0)+n; if (!c.sel) (c.sus=c.sus||new Set()).add(p.i); suja(c); }
function machucar(p,sem){ p.le=Math.max(p.le||0,sem); const c=G.C[p.c]; if (c&&!c.sel) G.inj.add(p.i); if (c) suja(c); }
const tempoLesao=()=>Math.min(30,1+Math.floor(-Math.log(1-R())*3.6));
function depoisDoJogo(c,am,ex,les){ if (naCopa()) return MU.aposJogo(c,am,ex,les); const xi=c.xi.filter(i=>i>=0); c.en=Math.max(55,energia(c)-27); c.ud=diaAbs(); cumprirSuspensao(c);
  if (!am){ am=[]; ex=[]; les=[]; for (let k=poisson(1.9);k>0;k--){ const p=G.P[pick(xi)]; if (R()<PCART[p.p[0]]*.6) am.push(p.i); } if (R()<.07) ex.push(pick(xi)); if (R()<.3) les.push(pick(xi)); }
  const lim=limAm(c); for (const i of am){ const p=G.P[i]; p.am=(p.am||0)+1; if (p.am>=lim){ p.am=0; suspender(c,p,1); } } for (const i of ex) suspender(c,G.P[i],1+(R()<.3?1:0)); for (const i of les) machucar(G.P[i],tempoLesao()); }
function curarRivais(){ for (const i of G.inj){ const p=G.P[i], c=G.C[p.c]; if (p.c<0||c?.sel){ G.inj.delete(i); continue; } if (p.le>0) p.le--; if (!p.le){ G.inj.delete(i); if (c) suja(c); } } }
// ex: quantos dos n gols saíram na prorrogação
function marcar(c,n,lado,ex=0){ const xi=xiDe(c),fm=c.sel?G.tat.fm:c.fm,out=[]; for (let i=0;i<n;i++){ const id=sorteia(xi,fm,PESO); G.P[id].g++; let as=-1; if (R()<.72){ as=sorteia(xi,fm,PASS,id); if (as!=null&&as>=0) G.P[as].as++; } out.push([lado,i<ex?91+ri(30):1+ri(92),id,as]); } return out; }
// reg: recebe o lado e o resultado de cada cobrança, para a lista de batedores
function penaltis(rh,ra,q,reg){ const r=[rh,ra], g=q?q.g.slice():[0,0], n=q?q.n.slice():[0,0]; let v=q?q.vez:0; const fim=()=>n[0]<=5&&n[1]<=5?g[0]>g[1]+5-n[1]||g[1]>g[0]+5-n[0]:n[0]===n[1]&&g[0]!==g[1];
  while (!fim()){ const ok=R()<clamp(.76+(r[v].a-r[1-v].g)*.004,.55,.92); if (ok) g[v]++; reg?.(v,ok,n[v]); n[v]++; v=1-v; } return g; }
// quem bate: os de linha que terminaram o jogo, do melhor chute para o pior
function anotaPen(M){ M.pq=M.pq||[]; const l=M.t.map(t=>t.xi.filter((id,k)=>id>=0&&FORM[t.fm][k][0]).sort((a,b)=>atributos(G.P[b])[1]-atributos(G.P[a])[1])); return (v,ok,n)=>M.pq.push([v,l[v].length?l[v][n%l[v].length]:-1,ok?1:0]); }
function terminarPenaltis(M,q){ const r=M.t.map(t=>setores(t.xi,t.fm,t)); M.pen=penaltis(r[0],r[1],q,anotaPen(M)); M.fim=true; const e={m:M.min,x:`Nos pênaltis: ${M.pen[0]} a ${M.pen[1]}. ${G.C[M.t[M.pen[0]>M.pen[1]?0:1].c].n} vence!`,k:'g'}; M.ev.push(e); return M.pen; }
function ajeitar(){ // corrige a escalação do usuário (lesões, suspensões, vendidos)
  const c=meu(), t=G.tat, tem=new Set(c.e), vis=new Set(); let falta=false;
  // t.vt guarda quem está no lugar de quem: s é o reserva, o é o titular, k é a vaga na formação fm
  const vt=(t.vt||[]).filter(r=>{ if (r.fm!==t.fm){ r.k=t.xi.indexOf(r.s); r.fm=t.fm; } if (r.k<0||t.xi[r.k]!==r.s||!tem.has(r.o)||t.xi.includes(r.o)) return false; if (!disp(G.P[r.o])) return true; t.xi[r.k]=r.o; return false; }), era=t.xi.slice();
  t.xi=t.xi.map(i=>{ if (i>=0&&tem.has(i)&&disp(G.P[i])&&!vis.has(i)){ vis.add(i); return i; } falta=true; return -1; });
  if (falta){ const sl=FORM[t.fm]; t.xi.forEach((id,k)=>{ if (id>=0) return; let b=-1,bv=0; for (const q of c.e){ if (vis.has(q)) continue; const p=G.P[q]; if (!disp(p)) continue; const v=val(p,sl[k][0])*(.7+.3*p.en/100); if (v>bv){bv=v;b=q;} } if (b>=0){ const r=vt.findIndex(z=>z.k===k), o=r>=0?vt.splice(r,1)[0].o:era[k]; t.xi[k]=b; vis.add(b); if (o>=0&&tem.has(o)&&!disp(G.P[o])) vt.push({s:b,o,k,fm:t.fm}); } }); }
  if (vt.length) t.vt=vt; else delete t.vt;
  return t.xi; }
function reservas(c,xi){ const s=new Set(xi), l=c.e.filter(i=>!s.has(i)&&disp(G.P[i])).sort((a,b)=>G.P[b].o-G.P[a].o); const g=l.filter(i=>G.P[i].p[0]===0).slice(0,1); return g.concat(l.filter(i=>G.P[i].p[0]!==0).slice(0,11)); }

// clima do jogo pela região, pelo mês e pela data: média, variação no ano, chuva no verão e no inverno, hemisfério
const REG={des:[27,9,.02,.08,1],fri:[6,13,.3,.36,1],nor:[11,8.5,.28,.37,1],med:[17,7.5,.08,.3,1],tro:[26,2,.42,.16,1],sul:[17,6.5,.26,.32,-1],bra:[24,4,.38,.2,-1]};
const REGP={des:'SA AE QA KW OM BH IQ IR EG DZ TN LY JO',fri:'RU FI SE NO IS EE LV LT BY KZ CA UA GE AM',med:'ES PT IT GR CY IL MA MT TR AL ME MK',tro:'CO EC VE PE BO MX CR GT HN SV PA NI DO JM TT NG GH CI CM SN ML BF KE UG TZ ET CD AO MZ ZM IN ID TH VN MY SG PH MM KH BD LK',sul:'AR UY CL PY ZA AU NZ ZW',bra:'BR'};
const REGD={}; for (const k in REGP) for (const p of REGP[k].split(' ')) REGD[p]=k;
const CLIMAS={sol:'Sol',nublado:'Nublado',chuva:'Chuva',temporal:'Temporal',neve:'Neve',calor:'Calor forte',vento:'Vento forte'};
const CLG={chuva:.97,temporal:.9,neve:.88,vento:.94}, CLE={calor:1.22,neve:1.1,temporal:1.12,chuva:1.05}; // efeito nos gols e no cansaço
const climaTx=k=>k.teto?`${CLIMAS[k.fora]||'Chuva'} lá fora e teto fechado`:CLIMAS[k.t];
function climaDe(jg,s=G.sem,f=G.fase){ if (naCopa()){ const d=MU.dataDe(jg.dia??G.hoje); s=(Math.floor((d-Date.UTC(d.getUTCFullYear(),0,1))/864e5)-20)/7; f=jg.dia??G.hoje; } const c=G.C[jg.h], k=REG[REGD[D.paises[naCopa()?G.L[c.l].p:paisC(c)]]||'nor'], h=mist(jg.h*911+s*37+f*7+G.ano*131), a=(h%1000)/1000, b=(h>>>10)%1000/1000, e=(h>>>20)%1000/1000, m=((s*7+20)%365)/365, v=Math.cos((m-.54)*6.283)*k[4], tp=Math.round(k[0]+k[1]*v+(e-.5)*9-(f&&!naCopa()?2.5:0)); const pc=k[2]+(k[3]-k[2])*(1-(v+1)/2);
  let t=a<pc?(tp<=1?'neve':a<pc*.2?'temporal':'chuva'):tp>=31?'calor':b<.11?'vento':b<.42?'nublado':'sol'; const w=(h>>>5)%628/100, molha=['chuva','temporal','neve'].includes(t); if (molha&&typeof ARENAS!=='undefined'&&ARENAS.teto(jg)) return {t:'nublado',temp:Math.max(16,tp),noite:f===1||(h>>>7)%5===0?1:0,tarde:0,v:[0,0],teto:1,fora:t}; return {t,temp:tp,noite:naCopa()?(G.ano>1966&&(h>>>7)%5<2?1:0):f===1||(h>>>7)%5===0?1:0,tarde:(h>>>7)%5===1?1:0,v:t==='vento'||t==='temporal'?[Math.cos(w)*2.6,Math.sin(w)*2.6]:[0,0]}; }
// partida ao vivo do usuário
// conversa no vestiário, uma vez antes do jogo e uma no intervalo (M é a partida em andamento). Mexe na moral e pesa um pouco naquele jogo
const falou=()=>G.pal?.d===diaAbs();
function conversar(tom,jg,M){ const c=meu(), op=G.C[jg.h===c.i?jg.a:jg.h], t=M?.t[M.eu], u=(G.ult||[]).slice(-3), r=GR.preleca(tom,{meio:!!M,dif:minhaForca(t?t.xi:ajeitar(),t?t.fm:G.tat.fm).f-forca(op).f,sal:M?M.g[M.eu]-M.g[1-M.eu]:0,dec:decisivo(jg)===2,mau:u.length>2&&!u.some(v=>v>0)}); for (const i of t?t.xi.concat(t.bc):c.e) if (i>=0) GR.ouvir(G.P[i],tom,r.v); if (t){ t.an=(t.an||0)*.4+r.an; t.fl=1; } else G.pal={d:diaAbs(),an:r.an}; return r; }
// a pessoa leva a tática dela; os outros times jogam do jeito do técnico de cada um. Com duas pessoas no mesmo jogo ninguém tem vantagem: fica tudo neutro
function taticas(M,h,a){ [h,a].forEach((c,i)=>{ const t=M.t[i], o=i?h:a; if (c.sel){ TT.garantir(G.tat); t.ins={...G.tat.ins}; t.fn=G.tat.fn.slice(); } else if (c.jt!=null) TT.deJeito(t,c,c.jt); else if (!M.jg.dois&&!M.jg.net) TT.doTecnico(t,c,(c.r?.f||c.rep)-(o.r?.f||o.rep)); }); }
function criarPartida(jg){ if (G.jg) suja(JG.clube()); const [h,a]=[G.C[jg.h],G.C[jg.a]]; const lado=c=>{ const xi=(c.sel?ajeitar():(forca(c),c.xi)).slice(), en={}; const eq=c.sel?0:energia(c), tit=new Set(xi); c.e.forEach(i=>{ const p=G.P[i]; en[i]=c.sel?p.en:clamp(eq+(tit.has(i)?rr(-5,3)-Math.max(0,idade(p)-31)*1.5:14),50,100); }); return {c:c.i,fm:c.sel?G.tat.fm:c.fm,xi,bc:reservas(c,xi),en,am:{},ex:[],sb:jg.sb??5,ch:0,al:0,men:c.sel?G.tat.men:2,est:c.sel?G.tat.est:0,press:c.sel?G.tat.press:0,sai:[],bat:c.sel?{...G.tat.bat}:{},ct:capDono(c),cap:null,...(c.sel&&falou()?{an:G.pal.an}:{})}; };
  const M={jg,min:0,g:[0,0],t:[lado(h),lado(a)],ev:[],pos:50,fim:false,eu:h.sel?0:1,les:[],bola:[50,50],sd:ri(1e6),cl:jg.cl||climaDe(jg),cla:jg.am?jg.cla:naCopa()?MU.classico(jg.h,jg.a):VD.classico(jg.h,jg.a)}; if (G.jg) JG.prepara(M); M.dec=decisivo(jg); M.vr=temVar(jg); if (M.dec||M.cla) M.t.forEach(t=>t.dec=1); taticas(M,h,a); if (M.cl.t!=='sol'||M.cl.noite) M.ev.push({m:0,x:`${climaTx(M.cl)}, ${M.cl.temp}°C${M.cl.noite?', jogo à noite':''}.`,k:'i'}); M.ev.push({m:0,x:'Bola rolando! '+h.n+' e '+a.n+' em campo.',k:'i'}); for (const t of M.t) for (const id of t.xi) if (id>=0) G.P[id].j++; return M; }
// ---------- árbitro de vídeo ----------
// campeonatos que usam o VAR na vida real, conferidos em dezembro de 2026: país e divisão
const LVAR=new Set('AE1 AL1 AR1 AT1 AU1 AZ1 BA1 BE1 BG1 BH1 BO1 BR1 BR2 CH1 CL1 CN1 CO1 CR1 CY1 CZ1 DE1 DE2 DK1 DZ1 EC1 EG1 ES1 ES2 FR1 GB-ENG1 GB-SCT1 GE1 GR1 HR1 HU1 ID1 ID2 IL1 IT1 IT2 JO1 JP1 KR1 KR2 KZ1 LY1 MA1 MK1 MX1 MY1 NL1 NO1 PE1 PL1 PL2 PT1 PY1 QA1 RO1 RS1 RU1 SA1 SI1 SK1 TH1 TN1 TR1 UA1 US1 UY1 UZ1 VN1 XK1'.split(' '));
let OPV=0; // a opção: 0 como na vida real, 1 em todas as partidas, 2 em nenhuma
const ligaVar=l=>!!l&&LVAR.has(D.paises[l.p]+l.d), paisVar=p=>LVAR.has(D.paises[p]+1);
function temVar(jg){ if (jg.so||jg.hab||jg.livre) return 0; if (jg.vr!=null) return +jg.vr; return OPV===2?0:OPV===1||realVar(jg)?1:0; }
// na vida real: nas ligas da lista, nas copas nacionais no estádio de quem joga nelas (a Copa do Brasil, na fase dos 32 em diante), nas continentais e nas Copas do Mundo de 2018 para cá
function realVar(jg){ if (jg.sc) return false; if (naCopa()) return G.a>=2018; const h=G.C[jg.h], a=G.C[jg.a]; if (jg.am){ const ano=c=>+(c.ka||c.era||2027); return ano(h)>=2018&&ano(a)>=2018&&!!(jg.neutro||h.ka||paisVar(h.p)); } if (D.ultra) return true;
  const k=jg.k!=null&&G.cups.find(z=>z.id===jg.k), l=ligaVar(G.L[h.l]); if (!k) return l; if (k.t==='p') return false; if (k.t==='i') return true;
  if (k.t==='c'){ if (k.cf==='O') return false; const q=k.et.findIndex(z=>z.f.startsWith('Quartas')); return k.cf==='E'||k.cf==='S'||!k.d&&k.cf!=='A'||k.d!==2&&q>=0&&k.e>=q||l; }
  return k.t==='n'&&D.paises[k.p]==='BR'?k.e>=1:jg.neutro?paisVar(k.p):l; }
// o que a revisão mudou, para a imprensa, a torcida e a ficha do jogo. q: gol ou pen (tirados do lado l), penv (pênalti dado a ele), ver (vermelho para ele), am (vermelho dele que virou amarelo)
const marcaVar=(M,q,l,id)=>{ (M.vl=M.vl||[]).push([q,l,M.min,id]); };
// 2 na decisão de um torneio, 1 nos outros mata-matas
function decisivo(jg){ if (!jg.mata) return 0; if (jg.dec!=null) return jg.dec; const k=G.cups.find(z=>z.id===jg.k); if (k?.t==='p') return 0; return k&&k.e===k.et.length-1&&!(jg.fase||'').includes('ida')?2:1; }
const MA=[.66,.84,1,1.15,1.31], MB=[.78,.89,1,1.12,1.27], MC_=[.95,.98,1,1.04,1.1]; // ataque, defesa e cansaço de cada postura
// a leitura das duas táticas só é refeita quando muda alguém, uma função ou uma instrução
const EFT=new WeakMap();
function efeitoDe(M){ let v=EFT.get(M), novo=!v; if (novo) EFT.set(M,v={q:[{},{}],e:null}); for (let l=0;l<2;l++){ const t=M.t[l], q=v.q[l]; let h=t.ex.length; for (const i of t.xi) h=(h*31+i)|0; if (q.h!==h||q.fm!==t.fm||q.fn!==t.fn||q.ins!==t.ins||q.est!==t.est){ q.h=h; q.fm=t.fm; q.fn=t.fn; q.ins=t.ins; q.est=t.est; novo=true; } } if (novo) v.e=TT.efeito(M.t); return v.e; }
function taxas(M){ const ef=efeitoDe(M), r=M.t.map((t,i)=>i===M.eu&&!M.jog?minhaForca(t.xi,t.fm,t):setores(t.xi,t.fm,t)), cg=CLG[M.cl?.t]||1; return [0,1].map(i=>{ const t=M.t[i],u=M.t[1-i],a=r[i],b=r[1-i]; let v=xg(a,b,mando(M.jg,i)+(i?0:daCasa(M.jg,M.jg.h)))*(M.jg.gf||1)*MA[t.men]*MB[u.men]*cg*.842; if (t.est===2) v*=b.f>a.f?1.09:.95; if (t.est===1) v*=a.m>b.m?1.07:.96; if (u.est===1&&b.m>a.m) v*=.95; if (t.press) v*=1.05; if (u.press) v*=.93; return v*Math.pow(.84,t.ex.length)*Math.pow(1.17,u.ex.length)*ef.x[i]; }).concat([r,ef]); }
const FR={gol:['GOL DO {t}! {j} recebe na área e bate no canto.','GOOOL! {j} aproveita o rebote e manda para a rede. {t} marca!','É GOL! {j} arranca, limpa o zagueiro e finaliza bem. Gol do {t}.','GOL! {j} sobe mais que todo mundo e cabeceia firme para o {t}.','GOLAÇO de {j}! Chute de fora da área, sem chance para o goleiro.'],
 def:['{j} chuta forte e {g} espalma!','Defesaça de {g} na finalização de {j}.','{j} cabeceia e {g} segura firme.','{j} tenta colocar no ângulo, {g} voa e tira.'],
 pen:['Pênalti para o {t}! {j} bate e marca!','{j} cobra o pênalti no canto. GOL do {t}!'],peng:['Pênalti para o {t}! {j} bate e {g} defende!','{j} cobra o pênalti e {g} pega!'],penf:['Pênalti para o {t}! {j} manda para fora!'],fal:['GOLAÇO de falta! {j} coloca no ângulo para o {t}!','{j} cobra a falta por cima da barreira e marca para o {t}!'],falf:['Falta perigosa. {j} bate e {g} espalma.','{j} cobra a falta e a bola passa perto.'],esc:['GOL DO {t}! {a} cobra o escanteio e {j} cabeceia para a rede.','{a} bate o escanteio, {j} sobe sozinho e marca para o {t}!'],
 fora:['{j} finaliza para fora, perto da trave.','{j} isola. Tiro de meta.','{j} bate cruzado e a bola passa raspando.','Na trave! {j} quase marca.'],
 am:['Cartão amarelo para {j}.','{j} chega atrasado e leva o amarelo.'],verm:['Cartão vermelho! {j} está expulso.','Vermelho direto para {j}!'],ver2:['Segundo amarelo para {j}. Expulso!','{j} leva o segundo amarelo e está fora do jogo.'],exp:['O árbitro expulsa {j}!','{j} passa do ponto e é expulso de campo.'],les:['{j} sente a lesão e pede para sair.'],
 // com árbitro de vídeo: gol e pênalti anulados, o que foi confirmado e o cartão trocado
 van:['{j} balança a rede, mas o VAR chama: impedimento por {d} cm. Gol anulado!','Gol do {t}... anulado! A linha do VAR mostra {j} impedido por {d} cm.','{j} marca e corre para a torcida, mas o árbitro ouve o VAR e anula. Impedido por {d} cm.'],
 vok:['O VAR checa o impedimento e confirma: legal por {d} cm.','Depois da revisão, gol confirmado.'],
 vpn:['Pênalti para o {t}? O árbitro vai ao monitor e volta atrás: o zagueiro tocou primeiro na bola.','O árbitro marca pênalti para o {t}, revê o lance no monitor e anula: a falta foi fora da área.'],
 vps:['O VAR chama, o árbitro vê o lance no monitor e marca pênalti.','Mão na área! O pênalti sai depois da revisão no monitor.'],
 vve:['O árbitro dá o amarelo, mas o VAR chama. Depois do monitor, vermelho direto para {j}!'],vam:['O árbitro mostra o vermelho para {j}, vai ao monitor e troca pelo amarelo.']};
// tipo do gol: 0 com a bola rolando, 1 de pênalti, 2 de falta
function golDe(M,i,j,as,tp,add,x){ M.g[i]++; M.t[i].al++; G.P[j].g++; if (as>=0) G.P[as].as++; M.gols=(M.gols||[]).concat([[i,M.min,j,as,...(tp?[tp]:[])]]); add(x,'g',i,j); M.bola=[50,50]; }
// quem cobra: o escolhido na tática, se estiver em campo, ou o melhor no fundamento
const BATE={pen:a=>a[1],fal:a=>a[1]*.5+a[2]*.5,esc:a=>a[2]};
function batedor(t,k){ const q=t.bat?.[k]; if (q!=null&&t.xi.includes(q)) return q; let b=-1,bv=0; t.xi.forEach((id,n)=>{ if (id<0||!n) return; const v=BATE[k](atributos(G.P[id])); if (v>bv){ bv=v; b=id; } }); return b; }
// "DO {t}", "do {t}" e "para o {t}" mudam com o gênero da seleção
const fr=(k,o)=>pick(FR[k]).replace(/(DO|do|para o) \{t\}/g,(_,w)=>{ const c=o.c; if (!c?.sg) return w+' '+o.t; const s=w==='para o'?'para '+art(c,'o'):art(c,'do'); return w==='DO'?s.slice(0,s.length-c.n.length).toUpperCase()+c.n:s; }).replace(/\{(\w)\}/g,(_,x)=>o[x]);
// a chance de cada chute varia em volta da média do minuto: de longe vale pouco, na cara do gol vale muito (a média da lista é 1)
const LUG=[.2,.3,.35,.45,.6,.75,.9,1.2,1.75,3.5];
function minuto(M){ if (M.fim) return []; if (ouro(M)){ M.fim=true; return []; } M.min++; const novo=[], acabou=()=>{ if (!ouro(M)) return false; add('Gol de ouro! Fim de jogo!','i'); M.fim=true; return true; }; const add=(x,k,l,id)=>{ const e={m:M.min,x,k,l,id}; M.ev.push(e); novo.push(e); };
  const tx=taxas(M), r=tx[2], ef=tx[3]; const pm=clamp(50+ef.m+(r[0].m-r[1].m)*1.6+(M.t[0].est===1?5:0)-(M.t[1].est===1?5:0)+(M.jg.anf!=null?(M.jg.anf?-2:2):M.jg.neutro?0:2),24,76); M.pos+=(pm-M.pos)*.08+rr(-1.2,1.2);
  const cansa=(M.min>45?1.15:1); for (let i=0;i<2;i++) M.t[i].xi.forEach((id,k)=>{ if (id<0) return; M.t[i].en[id]=Math.max(5,(M.t[i].en[id]??100)-(FORM[M.t[i].fm][k][0]===0?.06:.29)*cansa*(CLE[M.cl?.t]||1)*(M.t[i].press?1.32:1)*ef.e[i]*MC_[M.t[i].men]*(1+Math.max(0,idade(G.P[id])-30)*.03)); });
  for (const i of [0,1]){ const z=R(); if (z>.0048) continue; const t=M.t[i],u=M.t[1-i], pen=z<.00155, j=batedor(t,pen?'pen':'fal'); if (j<0) continue; const p=G.P[j], a=atributos(p), gk=u.xi[0]>=0?G.P[u.xi[0]]:null, o={j:p.n,t:G.C[t.c].n,c:G.C[t.c],g:gk?.n||'o goleiro'}, va=M.vr&&pen?R():.5; if (va<.13){ marcaVar(M,'pen',i,j); add(fr('vpn',o),'r',i,j); continue; } if (va>.72){ marcaVar(M,'penv',i,j); add(fr('vps',o),'r',i,j); } t.ch++; { const x=pen?94:105-rr(18,27), y=pen?34:34+rr(-15,15); ANL.chute(M,i,j,x,y,ANL.chance(x,y,{pen,fal:!pen}),pen?3:2); } if (pen){ const ok=R()<clamp(.77+(a[1]-72)*.004-((gk?.o||50)-72)*.003,.55,.93); if (ok){ ANL.deu(M,i,2); golDe(M,i,j,-1,1,add,fr('pen',o)); } else { (M.pd=M.pd||{})[j]=1; const d=R()<.7; if (d){ t.al++; ANL.deu(M,i,1); } add(fr(d?'peng':'penf',o),'c',i,j); } } else if (R()<clamp(.09+(a[1]-68)*.003+(a[2]-68)*.003,.02,.24)){ ANL.deu(M,i,2); golDe(M,i,j,-1,2,add,fr('fal',o)); } else { t.al++; ANL.deu(M,i,1); add(fr('falf',o),'c',i,j); } if (acabou()) return novo; }
  ANL.tempo(M,0,M.pos/100*rr(.5,1.1)*tx[0]/1.3*2.2); ANL.tempo(M,1,(1-M.pos/100)*rr(.5,1.1)*tx[1]/1.3*2.2); const li=R()*100<M.pos?0:1; M.bola=[rr(20,80),li?rr(45,82):rr(18,55)];
  for (const i of [0,1]){ const t=M.t[i],u=M.t[1-i], v=tx[i]/92;
    if (R()<v*3.1+.018){ t.ch++; const id=sorteia(t.xi,t.fm,PESO,null,k=>TT.FUN[TT.funcao(t,k)].g||1); if (id==null) continue; const gk=u.xi[0]>=0?G.P[u.xi[0]].n:'o goleiro', o={j:G.P[id].n,t:G.C[t.c].n,c:G.C[t.c],g:gk}; const alvo=clamp(v/(v*3.1+.018)*pick(LUG),.02,.92), pt=ANL.sorteia(R,alvo,FORM[t.fm][t.xi.indexOf(id)]?.[0]), pg=alvo; ANL.chute(M,i,id,pt[0],pt[1],pg,pt[2]); M.bola=[rr(38,62),i?92:8];
      if (R()<pg){ ANL.deu(M,i,2); const be=R()<.17?batedor(t,'esc'):-1; if (be>=0&&be!==id) golDe(M,i,id,be,0,add,fr('esc',{...o,a:G.P[be].n})); else { const as=R()<.72?sorteia(t.xi,t.fm,PASS,id,k=>TT.FUN[TT.funcao(t,k)].c||1)??-1:-1; golDe(M,i,id,as,0,add,fr('gol',o)+(as>=0?' Passe de '+G.P[as].n+'.':'')+(M.vr&&R()<.2?' '+fr('vok',{d:2+ri(48)}):'')); } if (acabou()) return novo; }
      else if (R()<.5){ t.al++; ANL.deu(M,i,1); add(fr('def',o),'c',i,id); } else { if (R()<.3) ANL.deu(M,i,4); add(fr('fora',o),'c',i,id); } }
    else if (M.vr&&R()<v*.055){ const id=sorteia(t.xi,t.fm,PESO); if (id!=null){ marcaVar(M,'gol',i,id); add(fr('van',{j:G.P[id].n,t:G.C[t.c].n,c:G.C[t.c],d:2+ri(48)}),'r',i,id); } }
    if (R()<.019*(t.press?1.25:1)*(M.cla?1.35:1)*(CLE[M.cl?.t]>1.04?1.1:1)){ const k=sorteiaCartao(t); if (k<0) continue; const id=t.xi[k],p=G.P[id]; if (M.jg.sc){ if (R()<.035){ t.ex.push(id); t.xi[k]=-1; add(fr('exp',{j:p.n}),'v',i,id); } } else if (t.am[id]||R()<.02){ const va=M.vr&&!t.am[id]?R():1; if (va<.12){ t.am[id]=1; marcaVar(M,'am',i,id); add(fr('vam',{j:p.n}),'a',i,id); } else { t.ex.push(id); t.xi[k]=-1; if (va<.42) marcaVar(M,'ver',i,id); add(fr(va<.42?'vve':t.am[id]?'ver2':'verm',{j:p.n}),'v',i,id); } } else if (R()<.8){ t.am[id]=1; add(fr('am',{j:p.n}),'a',i,id); } }
    const meuLado=i===M.eu&&!naCopa()&&!M.jog; if (R()<(meuLado?.00136*ME.medio(t):.00154)*(t.sb||!naCopa()?1:.4)){ const ks=t.xi.map((id,k)=>k).filter(k=>t.xi[k]>=0); const k=meuLado&&ks.length?ME.quem(t,ks):pick(ks); if (k!=null){ const id=t.xi[k]; add(fr('les',{j:G.P[id].n}),'l',i,id); M.les.push(id); const s=t.sb>0&&t.bc.length?melhorRes(t,k):-1; t.xi[k]=-1; t.bc=t.bc.filter(x=>x!==id); if (s>=0) trocar(M,i,k,s,add); } } }
  bancoIA(M,add);
  if (M.min===45){ add('Intervalo de jogo.','i'); for (const t of M.t) for (const id of t.xi) if (id>=0) t.en[id]=Math.min(100,t.en[id]+4); M.meio=true; }
  if (M.min>=93&&!M.pro&&prorroga(M)){ iniciarProrrogacao(M); add(txProrroga(M),'i'); M.meio=true; return novo; }
  if (M.min>=(M.pro?121:93)){ M.fim=true; if (empatado(M)){ M.pen=penaltis(r[0],r[1],null,anotaPen(M)); add(`Nos pênaltis: ${M.pen[0]} a ${M.pen[1]}. ${G.C[M.t[M.pen[0]>M.pen[1]?0:1].c].n} vence!`,'g'); } add('Fim de jogo!','i'); }
  return novo; }
// mata-mata: em ida e volta vale a soma dos dois jogos
const soma2=M=>M.g.map((g,i)=>g+(M.jg.ag?.[i]||0)), igualado=M=>{ const [a,b]=soma2(M); return !!M.jg.mata&&a===b; };
// rep: empate depois da prorrogação leva a outro jogo, e não aos pênaltis
const empatado=M=>igualado(M)&&!M.jg.rep, prorroga=M=>!!M.jg.pro&&igualado(M);
// gol de ouro: na prorrogação, o primeiro gol acaba com o jogo
const ouro=M=>!!(M.pro&&M.jg.ouro&&!igualado(M)), txProrroga=M=>'Empate no tempo normal. Vem aí a prorrogação'+(M.jg.ouro?', com gol de ouro: quem marcar primeiro vence.':'!');
function iniciarProrrogacao(M){ M.pro=1; M.min=90; for (const t of M.t){ t.sb=M.jg.sx!=null?t.sb+M.jg.sx:Math.max(t.sb,1); for (const id of t.xi) if (id>=0) t.en[id]=Math.min(100,t.en[id]+5); } }
// um minuto de jogo na partida jogada no campo: cansaço, trocas da IA e postura
function minutoCampo(M,add){ M.min++; const cansa=(M.min>45?1.15:1), ef=TT.efeito(M.t); for (let i=0;i<2;i++) M.t[i].xi.forEach((id,k)=>{ if (id<0) return; const t=M.t[i]; t.en[id]=Math.max(5,(t.en[id]??100)-(FORM[t.fm][k][0]===0?.06:.29)*cansa*(CLE[M.cl?.t]||1)*(t.press?1.32:1)*ef.e[i]*MC_[t.men]*(1+Math.max(0,idade(G.P[id])-30)*.03)); });
  while (M.hist?.length&&M.hist[0][0]<=M.min){ const h=M.hist.shift(); add(h[1],'h',h[2]); } // o que tinha acontecido na vida real
  bancoIA(M,add); }
// o banco do rival. Com M.auto (só ver o resultado, ir ao fim, simular o resto) um auxiliar também troca pelo usuário
// trocas marcadas na tela de tática: minuto, quem sai, quem entra e em que placar
const SE=['Sempre','Se estiver perdendo','Se estiver empatando','Se estiver ganhando'];
function programadas(M,add){ const t=M.t[M.eu], d=M.g[M.eu]-M.g[1-M.eu]; for (const q of G.tat?.prog||[]){ if (M.min!==q.m||q.se&&[0,d<0,d===0,d>0][q.se]!==true) continue; const k=t.xi.indexOf(q.sai); if (k<0||!t.bc.includes(q.en)||t.sb<=0) continue; if (trocar(M,M.eu,k,q.en,add)) M.aviso=(M.aviso||[]).concat(`Troca programada: entra ${G.P[q.en].n}, sai ${G.P[q.sai].n}.`); } }
function bancoIA(M,add){ if (M.jog) JG.tecnico(M,add); else programadas(M,add); for (const l of M.auto||M.jog?[1-M.eu,M.eu]:M.dois?[]:[1-M.eu]){ const t=M.t[l], eu=l===M.eu&&!M.jog; if (!eu&&(M.min===70||M.min===80)){ const d=M.g[l]-M.g[1-l]; t.men=d<0?(M.min>75?4:3):d>0?1:2; }
    if (![58,66,74,80].includes(M.min)||t.sb<(eu?1:2)) continue; for (let n=M.min===66&&t.sb>3?2:1;n>0;n--){ let b=-1,bv=1e9; t.xi.forEach((id,k)=>{ if (!k||id<0||id===M.jog?.p) return; const v=t.en[id]-(t.am[id]?9:0)+(t.novo?.has(id)?80:0); if (v<bv){bv=v;b=k;} }); const s=b>=0?melhorRes(t,b):-1; if (s>=0&&(G.P[s].o>G.P[t.xi[b]].o-9||t.en[t.xi[b]]<48)) trocar(M,l,b,s,add); } } }
function lesaoCampo(M,i,k,add){ const t=M.t[i], id=t.xi[k]; if (id<0||id===M.jog?.p&&R()<.25+(G.jg.eq.fis||0)*.15) return; if (i===M.eu&&!naCopa()&&!M.jog&&R()>clamp(ME.risco(G.P[id],t.en[id]),.4,1)) return; add(fr('les',{j:G.P[id].n}),'l',i,id); M.les.push(id); t.bc=t.bc.filter(x=>x!==id); const s=t.sb>0&&t.bc.length?melhorRes(t,k):-1; t.xi[k]=-1; if (s>=0) trocar(M,i,k,s,add); }
function melhorRes(t,k){ const q=FORM[t.fm][k][0]; let b=-1,bv=0; for (const id of t.bc){ const p=G.P[id],f=fit(p,q); if (f<.75) continue; const v=p.o*f; if (v>bv){bv=v;b=id;} } return b; }
function trocar(M,i,k,id,add){ const t=M.t[i]; if (t.sb<=0) return false; const sai=t.xi[k]; t.xi[k]=id; t.bc=t.bc.filter(x=>x!==id); t.sb--; (t.novo=t.novo||new Set()).add(id); G.P[id].j++; if (sai>=0){ t.sai.push(sai); (t.por=t.por||{})[id]=sai; } const cp0=t.cap, cp=faixa(t), x=`Substituição ${art(G.C[t.c],'no')}: entra ${G.P[id].n}${sai>=0?', sai '+G.P[sai].n:''}.${cp0!=null&&cp!=null&&cp!==cp0?` A braçadeira fica com ${G.P[cp].n}.`:''}`; if (add) add(x,'s',i,[id,sai]); else M.ev.push({m:M.min,x,k:'s',l:i,id:[id,sai]}); return true; }
function fecharPartida(M){ if (M.jog) return JG.fechar(M); const eu=M.t[M.eu], c=meu(), g=M.g[M.eu], s=M.g[1-M.eu], op=G.C[M.t[1-M.eu].c]; let v=g>s?1:g===s?0:-1; if (M.pen) v=M.pen[M.eu]>M.pen[1-M.eu]?1:-1;
  const jogou=new Set(eu.xi.concat(eu.sai,eu.ex).filter(i=>i>=0));
  const lesoes=()=>M.les.forEach(i=>{ const p=G.P[i]; if (p.c===c.i) ME.ferir(p); }), placar={h:M.g[0],a:M.g[1],...(M.pen?{ph:M.pen[0],pa:M.pen[1]}:{}),gols:(M.gols||[])}; if (M.jg.k==='pre'){ PR.fecharJogo(M,v,jogou); lesoes(); AQ.jogo(M,v); return placar; }
  { const [a,b]=soma2(M); M.passa=!!M.jg.mata&&(M.pen?v>0:(M.eu?b-a:a-b)>0); M.elim=!!M.jg.mata&&!M.passa; } VD.aposPartida(M,v); for (const i of jogou) G.P[i].jc=Math.min(40,(G.P[i].jc??14)+1);
  c.e.forEach(i=>{ const p=G.P[i]; p.en=Math.round(eu.en[i]??p.en); }); { const golsDe=i=>(M.gols||[]).filter(x=>x[2]===i).length; GR.depoisDoJogo(jogou,v,golsDe,c); MS.jogo(jogou,golsDe,M.g[1-M.eu]); } c.e.forEach(i=>{ const p=G.P[i]; if (p.su>0) p.su--; });
  const la=limAm(c); Object.keys(eu.am).forEach(i=>{ const p=G.P[i]; p.am=(p.am||0)+1; if (p.am>=la){ p.am=0; p.su=1; } }); eu.ex.forEach(i=>G.P[i].su=1+(R()<.3?1:0));
  { const u=M.t[1-M.eu], meus=new Set(c.e); depoisDoJogo(op,Object.keys(u.am).map(Number),u.ex,M.les.filter(i=>!meus.has(i))); }
  lesoes();
  G.eu.j++; if (v>0) G.eu.v++; else if (v<0) G.eu.d++; else G.eu.em++;
  const dif=op.r?op.r.f-minhaForca(ajeitar(),G.tat.fm).f:0, esp=clamp(.5-dif*.03+(M.eu===0?.06:-.06),.1,.9), pts=v>0?1:v===0?.45:0; G.conf=clamp(G.conf+(pts-esp)*(M.jg.k?8:9.5)*(M.cla?1.5:1),0,100); G.eu.rep=clamp(G.eu.rep+(pts-esp)*.35,35,95);
  if (M.eu===0&&!M.jg.neutro){ const oc=OB.inaug(c)?1:VD.ocupacao(op,M.cla)*OB.tempo(c,M.cl); const jc=G.L[c.l].fx.length/2; const rec=Math.round(G.alvo*.42/jc*(oc/.72)*(G.ing||1)*OB.renda(c)*(M.jg.k?.7:1)); caixa(rec,'Bilheteria: '+op.n); M.pub=Math.min(OB.abertos(c),Math.round(G.estr.est*lotacao(c,oc,M.cla||decisivo(M.jg)===2||OB.inaug(c)))); M.renda=rec; if (OB.inaug(c)) M.inaug=1; OB.jogou(c,M.pub); }
  AQ.jogo(M,v); return placar; }

// ---------- avanço do tempo ----------
function jogoDoUsuario(sem=G.sem,fase=G.fase){ if (G.livre&&(!G.jg||G.jg.fim)) return null; const c=G.eu.c, s=sem*2+fase, l=G.L[meu().l], r=l.sm[s]; if (r!=null){ const j=l.fx[r].find(x=>x[0]===c||x[1]===c); if (j) return {h:j[0],a:j[1],comp:l.n,fase:'Rodada '+(r+1),r}; }
  for (const k of G.cups){ const j=jogoNaCopa(k,c,s); if (j) return j; } return null; }
function jogoNaCopa(k,c,s){ if (!CP.dentro(k,c)) return null; const inf=CP.jogos(k,s); if (!inf) return null; const i=inf.js.findIndex(x=>x[0]===c||x[1]===c); return i<0?null:{h:inf.js[i][0],a:inf.js[i][1],comp:k.n,fase:k.t==='p'&&k.e&&i?'Disputa do 3º lugar':inf.fase,k:k.id,mata:inf.mata,neutro:inf.neutro,pro:inf.pro,ag:inf.ag?.[i]}; }
const agenda=(n=6)=>{ if (naCopa()) return MU.agenda(n); const o=[]; if (G.livre&&!G.jg) return o; for (let s=G.sem,f=G.fase;s<=W&&o.length<n;f?(f=0,s++):f=1){ const j=jogoDoUsuario(s,f); if (j) o.push({...j,s,f}); } return o; };
const participa=(k,c)=>CP.dentro(k,c);
function rodarFase(M){ // fecha a fase atual inteira. M = partida do usuário já encerrada, se houve
  const feito=M?fecharPartida(M):null, out={outros:[]}, jg=!!G.jg&&!G.jg.fim, c=jg?G.eu.c:euC(), s=G.sem*2+G.fase; let usado=false;
  const meuJogo=(h,a,k)=>feito&&!usado&&(M.jg.k||'')===(k||'')&&(h===c||a===c)?(usado=true,feito):null;
  for (const l of G.L){ const r=l.sm[s]; if (r==null) continue; const res=[]; l.fx[r].forEach(([h,a])=>{ const x=meuJogo(h,a)||rapida(h,a); if (jg&&!feito&&(h===c||a===c)) JG.viu(h,a,x,l.n,''); somar(G.C[h].t,x.h,x.a); somar(G.C[a].t,x.a,x.h); res.push(x.h*20+x.a); if (l.i===meu().l&&!M?.jg.k) out.outros.push({h,a,x}); }); l.res[r]=res; if (l.i===meu().l&&!M?.jg.k) { VD.selecaoRodada(l,r,out.outros,M); if (jg) JG.rodada(); } }
  for (const k of G.cups){ const inf=CP.jogos(k,s); if (!inf) continue; const E=CP.atual(k), eu=inf.js.some(j=>j[0]===c||j[1]===c);
    inf.js.forEach((j,i)=>{ const x=meuJogo(j[0],j[1],k.id)||rapida(j[0],j[1],{...inf,ag:inf.ag?.[i]}); CP.gravar(k,inf,i,x); if (M?.jg.k===k.id) out.outros.push({h:j[0],a:j[1],x}); if (jg&&(j[0]===c||j[1]===c)){ if (!feito) JG.viu(j[0],j[1],x,k.n,k.id); if (inf.mata) JG.copa(k,E,CP.venceu(E.js[i])===c); } else if (k.t!=='p'&&(j[0]===c||j[1]===c)){ if (inf.mata) premioMata(k,E,CP.venceu(E.js[i])===c); else if (!inf.m) premioGrupo(k,j[0]===c?x.h-x.a:x.a-x.h); } });
    if (CP.fechar(k,inf)){ if (k.t==='p'){ if (!G.livre) PR.fim(k); } else CP.guardar(k); if (k.camp===c){ if (jg) JG.titulo(k.n,k.t); else if (k.t!=='p') titulo(k.n); out.tit=k; } } else if (eu&&!inf.m&&k.et[k.e]!==E){ if (jg) JG.grupos(k,E); else fimGrupos(k,E,c); } }
  CP.pendentes();
  if (G.fase===0) G.fase=1; else { G.fase=0; fimSemana(); G.sem++; }
  return out; }
// dinheiro das copas: por ponto na fase de grupos e por fase vencida no mata-mata
const cota=k=>G.alvo*(k.im||.012);
function premioGrupo(k,d){ if (d>=0) caixa(Math.round(cota(k)*(d>0?.2:.07)),`${d>0?'Vitória':'Empate'}: ${k.n}`); }
// "nas oitavas de final", "na semifinal", "nos playoffs", "na primeira fase"
const naFase=f=>{ f=f.toLowerCase(); return (/oitavas|quartas/.test(f)?'nas ':/avos|^playoffs/.test(f)?'nos ':/final$|^(primeira|segunda|terceira|quarta|quinta|fase|rodada|repescagem|disputa)/.test(f)?'na ':'na fase: ')+f; };
function premioMata(k,E,passou){ const m=k.et.indexOf(E), n=Art(meu(),'o'); if (passou){ caixa(Math.round(cota(k)*(k.t==='s'?1:1+m*.5)),'Premiação: '+k.n+', '+E.f.toLowerCase()); G.conf=clamp(G.conf+3,0,100); } else msg('diretoria',(m===k.et.length-1?'Vice: ':'Eliminado: ')+k.n,m===k.et.length-1?`${n} perdeu a decisão.`:`${n} caiu ${naFase(E.f)}.${k.id==='lib'&&m===1&&G.cups.some(z=>z.id==='sul')?' O clube vai para a fase de grupos da Copa Sul-Americana.':''}`); }
// terminou a fase de grupos ou de liga: avisa se o clube passou
function fimGrupos(k,E,c){ const g=E.gr.findIndex(q=>q.includes(c)), t=CP.tabela(E,g), pos=t.findIndex(z=>z.c===c)+1, n=Art(meu(),'o'); if (CP.dentro(k,c)){ caixa(Math.round(cota(k)),'Classificação: '+k.n); G.conf=clamp(G.conf+4,0,100); msg('trofeu','Classificado: '+k.n,`${n} terminou em ${pos}º ${E.liga?'na fase de liga':'no grupo'} e segue na competição.`); } else msg('diretoria','Eliminado: '+k.n,`${n} terminou em ${pos}º ${E.liga?'na fase de liga':'no grupo'}.${k.id==='lib'&&pos===3&&!D.ultra?' O clube segue na repescagem da Copa Sul-Americana.':''}`); }
function titulo(n){ G.eu.tit.push([G.ano,n,G.eu.c]); G.eu.rep=clamp(G.eu.rep+2.5,0,97); G.conf=clamp(G.conf+22,0,100); msg('trofeu','Campeão: '+n,`${Art(meu(),'o')} conquistou o título de ${G.ano}. A torcida está em festa.`); AQ.diz(['t'],{t:G.eu.n},3); }
const janela = (s=G.sem) => JAN.some(([a,b])=>s>=a&&s<=b&&!(s===b&&s===G.sem&&((G.dia||0)>FJ||UD.fechou())));
function caixa(v,t){ G.cx+=v; G.fin.push([G.ano,G.sem,v,t]); if (G.fin.length>160) G.fin.splice(0,40); }
function fimSemana(){
  const s=G.sem, c=meu(), livre=G.livre; bansRivais(); curarRivais(); OB.semana(); if (s===15||s===30) evoluir(1/3); if (s===32) anunciarAposentadorias(); G.msgs=G.msgs.filter(m=>!((m.of||m.ev==='ami'||m.ev==='soc')&&!m.ok&&m.s<s-2)).slice(-90);
  if (G.jg) return void JG.semana(); VD.semana(); if (G.livre||livre) return;
  ME.semana(); PC.semana(); GR.semana(); NG.semana(); MS.semana(); JV.semana();
  if (s%4===0&&s>0){ caixa(-Math.round((folha()+NG.custoFora())*12*4/W),'Salários do elenco'); caixa(Math.round(G.alvo*.58*4/W*(1-(G.soc||0))*(1+(G.ng2.midia||0)*.012)),'Cotas de TV e patrocínio'); }
  if (G.cx<-G.alvo*.12) G.conf-=1.2;
  if (s%4===2) contasDoMes(); semanaFinanceira(); olheiros();
  if (s===JAN[1][0]-1) reabrirConversas();
  if (s===18||s===34){ const v=c.e.map(i=>G.P[i]).filter(p=>p.ce<=G.ano&&p.par<0); if (v.length) msg('contrato','Contratos acabando',v.length+' jogador'+(v.length>1?'es ficam':' fica')+' sem contrato no fim do ano: '+v.sort((a,b)=>b.o-a.o).slice(0,6).map(p=>p.n).join(', ')+(v.length>6?' e outros':'')+'. Renove na tela Elenco.'); }
  if (s===JAN[1][0]-1) msg('mercado','A janela abre na próxima semana','Hora de reforçar o elenco para a reta final.');
  if (G.conf<=7&&s>9){ G.demitido=true; VD.aoDemitir(); }
}

// ---------- dias ----------
// A semana vai de quinta (0) a quarta (6): liga no domingo (3), copas na quarta (6).
const inicioAno = a => { const d=new Date(Date.UTC(a,0,8)); while (d.getUTCDay()!==4) d.setUTCDate(d.getUTCDate()+1); return d.getTime(); };
const semAbs = (a=G.ano,s=G.sem) => a*SA+s, diaAbs = () => semAbs()*7+(G.dia||0), dataAbs = n => data(n%SA,0,Math.floor(n/SA));
const dataCurta = n => dataAbs(n).toLocaleDateString('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'});
const dataTx = n => dataAbs(n).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const data = (s=G.sem,d=G.dia,a=G.ano) => new Date((naCopa()?G.ini:inicioAno(a))+(s*7+d)*864e5);
const dabs = () => G.ano*1000+G.sem*7+G.dia;
const diaJogo = f => f?6:3;
const jogoHoje = () => { const j=naCopa()?MU.jogoHoje():G.sem<=W&&(G.dia===3&&G.fase===0||G.dia===6&&G.fase===1)?jogoDoUsuario():null; return j&&G.jg&&!JG.vai()?null:j; };
// com uma Copa dentro da carreira o dia passa nos dois lados
function passarDia(M){ if (naCopa()){ const r=MU.passarDia(M); if (r&&G.car) SL.depoisDaCopa(); return r; } const r=diaClube(M); SL.depoisDoClube(); return r; }
function diaClube(M){ if (G.sem>W) return null; let r=null; rotinaDia(); const d=G.dia; if (d===3) r=rodarFase(M); if (d===6){ r=rodarFase(M); G.dia=0; } else G.dia++; if (d===FJ&&G.ud) UD.limpa(); if (G.sem===0&&G.dia===3&&!G.livre) PR.prazo(); return r; }
function fechaJanela(){ if (!G.livre){ GR.fimDaJanela(); msg('mercado','Janela de transferências fechada',G.sem===JAN[0][1]?`A próxima abre em ${data(JAN[1][0],0).toLocaleDateString('pt-BR',{day:'numeric',month:'long',timeZone:'UTC'})}. Jogadores sem clube podem ser contratados a qualquer momento.`:'Agora só na próxima temporada. Jogadores sem clube seguem disponíveis.'); } }
const ultimaSem=()=>JAN.some(([,b])=>b===G.sem);
function rotinaDia(){ if (G.livre){ if (janela()){ mercadoIA((D.ultra?1:24)*(ultimaSem()&&G.dia===FJ?4:1)); rumores(); } if (G.jg) JG.dia(); return; } const c=meu(), rec=([6.2,4.7,3.2][G.tr.int]+(G.tr.pl===6?3.2:0))*(1+dom('fisico')*.04);
  for (const i of c.e){ const p=G.P[i]; p.en=Math.min(100,(p.en??100)+rec*(idade(p)>31?.88:1)*GR.kRec(p)); }
  if (UD.hoje()) UD.corre(); else if (janela()){ const fim=ultimaSem()&&G.dia>=2; mercadoIA(D.ultra?(fim?2:1):fim?44:24); if (G.dia%2||fim) ofertas(fim?1:.33); rumores(); if (G.jg&&ultimaSem()&&G.dia===FJ) mercadoIA(D.ultra?6:120); }
  negociacoes(); if (G.dia===0) treinoSemana(); if (R()<.02) eventoDia(); }

// ---------- atributos e treino ----------
const ATR=['Ritmo','Chute','Passe','Drible','Defesa','Físico'];
const PERF=[[-25,-45,-12,-30,-30,0],[6,-16,-1,0,1,0],[-8,-28,-9,-14,4,5],[6,-16,-1,0,1,0],[-5,-10,1,-4,2,4],[-2,-4,4,2,-6,0],[6,-3,2,5,-16,-3],[6,-3,2,5,-16,-3],[0,1,4,5,-22,-6],[9,0,-1,6,-26,-6],[9,0,-1,6,-26,-6],[3,5,-8,1,-34,2]];
function atributos(p){ const h=hash(p.n+(p.bo??p.by)), b=G.tb?.[p.i], a=idade(p); return ATR.map((_,k)=>clamp(Math.round(p.o+PERF[p.p[0]][k]+((h>>>(k*4))%11)-5+(b?b[k]:0)-(k===0?Math.max(0,a-29)*1.6:0)),12,99)); }
const PLANOS=['Equilibrado','Físico','Finalização','Passe','Drible','Defesa','Recuperação'];
const INT=['Leve','Normal','Pesado'], PLK=[null,5,1,2,3,4,null];
// semanas para aprender uma posição: quanto mais parecida com a dele e quanto mais novo, mais rápido
const semanasPos=(p,q)=>{ const s=Math.max(...p.p.map(a=>SIM[a*12+q]||(SETOR[a]===SETOR[q]?.86:Math.abs(SETOR[a]-SETOR[q])===1?.8:.68))); return Math.round((s>=.95?8:s>=.91?12:s>=.86?17:s>=.8?24:34)*(idade(p)<=21?.8:idade(p)<=27?1:1.35)); };
const posicoesNovas=p=>p.p[0]===0||p.p.length>=4?[]:POS.map((_,q)=>q).filter(q=>q&&!p.p.includes(q)).map(q=>[q,semanasPos(p,q)]).sort((a,b)=>a[1]-b[1]);
function treinarPos(p,q){ if (q==null) delete G.tr.pos[p.i]; else if (Object.keys(G.tr.pos).length<4||G.tr.pos[p.i]) G.tr.pos[p.i]={q,pr:0}; else return false; return true; }
function treinoSemana(){ const t=G.tr, c=meu(), sub=[], cai=[]; G.tb=G.tb||{};
  for (const i of c.e){ const p=G.P[i], a=idade(p)-(p.p[0]===0?3:0), ant=Math.round(p.o); if (p.le){ if (t.pl===6&&p.le>1&&R()<.35) p.le--; continue; } const esp=t.esp.includes(i), b=G.tb[i]||(G.tb[i]=[0,0,0,0,0,0]);
    const falta=Math.max(0,p.pt-p.o), jg=clamp(p.j/(G.sem*.6+3),0,1), f=[.7,1,1.28][t.int]*(1+(G.estr.ct-2)*.13)*(esp?1.55:1)*(t.pl===6?.45:1)*GR.kTreino(p)*(p.sai?.4:1)*(1+dom('formar')*.04);
    if (falta>0&&a<=28) p.o=Math.min(p.pt,p.o+falta*(a<=21?.3:a<=24?.24:.15)*(.45+.8*jg)/W*f*rr(.3,1.7));
    const ks=[PLK[t.pl],t.foco[i]].filter(k=>k!=null); if (a<=31) for (const k of ks) b[k]=Math.min(a<=23?10:6,b[k]+.085*f);
    if (t.pl===0) p.mo=clamp((p.mo??70)+.25,0,100);
    if (R()<[.0006,.0016,.0042][t.int]*clamp(ME.risco(p),.4,3)*(t.pl===6?.35:1)) ME.ferir(p,1+ri(4),t.int===2?'No treino pesado, que aumenta o risco.':'No treino.');
    if (Math.round(p.o)>ant) sub.push(p); }
  for (const i in t.pos){ const p=G.P[i], z=t.pos[i]; if (!p||p.c!==c.i){ delete t.pos[i]; continue; } if (p.le) continue; z.pr+=1/semanasPos(p,z.q)*[.8,1,1.25][t.int]*GR.kTreino(p)*(1+dom('formar')*.04); if (z.pr>=1){ p.p=p.p.concat(z.q).slice(0,4); p.pp=1; delete t.pos[i]; suja(c); msg('treino',p.n+' aprendeu uma posição',`Agora ele também joga como ${POSN[z.q].toLowerCase()}.`,{p:p.i,pare:1}); } }
  t.esp=t.esp.filter(i=>c.e.includes(i)); if (sub.length) msg('treino',sub.length===1?sub[0].n+' evoluiu':sub.length+' jogadores evoluíram',sub.map(p=>`${p.n} chegou a ${Math.round(p.o)}`).join(', ')+'.',{p:sub[0].i,cal:1}); }

// ---------- finanças: bancos, investimentos e transfer ban ----------
const BANCOS={BR:['Itaú','Bradesco','Banco do Brasil','Santander','BTG Pactual'],PT:['Millennium bcp','Novo Banco','Caixa Geral de Depósitos'],ES:['Santander','BBVA','CaixaBank'],'GB-ENG':['Barclays','HSBC','Lloyds'],IT:['Intesa Sanpaolo','UniCredit','Banco BPM'],DE:['Deutsche Bank','Commerzbank','KfW'],FR:['BNP Paribas','Crédit Agricole','Société Générale'],AR:['Banco Galicia','Banco Macro','Banco Nación'],US:['JPMorgan Chase','Bank of America','Goldman Sachs'],NL:['ING','Rabobank','ABN AMRO'],MX:['BBVA México','Banorte','Citibanamex'],JP:['MUFG','Mizuho','SMBC'],SA:['Saudi National Bank','Al Rajhi Bank','Riyad Bank'],TR:['Ziraat Bankası','İş Bankası','Garanti BBVA']};
const TERMOS=[[.115,.16,6],[.14,.24,10],[.17,.34,12],[.205,.46,18],[.25,.6,24]];
function bancos(){ const l=BANCOS[D.paises[paisC(meu())]]||['JPMorgan Chase','HSBC','Deutsche Bank','BNP Paribas'], div=dividaTotal(), nome=G.calote?.6:1; return l.map((n,k)=>{ const [tx,lim,pz]=TERMOS[(k+hash(meu().n))%TERMOS.length], t=tx+(G.conf<40?.03:0)+(G.calote||0)*.02; return {n,taxa:t,prazo:pz,max:Math.max(0,Math.round((G.alvo*lim*nome-div*.8)/1e4)*1e4)}; }); }
const parcela=(v,tx,n)=>{ const i=Math.pow(1+tx,1/11.5)-1; return Math.round(v*i/(1-Math.pow(1+i,-n))); };
const dividaTotal=()=>(G.emp||[]).reduce((s,e)=>s+e.parc*e.rest,0)+(G.parc||[]).reduce((s,e)=>s+e.parc*e.rest,0);
function pegarEmprestimo(n,v){ const b=bancos().find(x=>x.n===n); if (!b||v<=0||v>b.max||G.emp.length>=3) return false; const p=parcela(v,b.taxa,b.prazo); G.emp.push({n,v,taxa:b.taxa,parc:p,rest:b.prazo,at:0}); caixa(v,'Empréstimo do '+n); return true; }
const quitacao=e=>{ const i=Math.pow(1+e.taxa,1/11.5)-1; return Math.round(e.parc*(1-Math.pow(1+i,-e.rest))/i); };
function quitar(k){ const e=G.emp[k], v=quitacao(e); if (G.cx<v) return false; caixa(-v,'Quitação: '+e.n); G.emp.splice(k,1); aliviarBan(); return true; }
const APL=[{n:'Renda fixa',d:'Rende pouco e nunca perde.',m:.0021,s:0},{n:'Fundo de ações',d:'Pode subir ou cair um pouco toda semana.',m:.0042,s:.026},{n:'Criptomoedas',d:'Pode dobrar ou derreter em meses.',m:.0062,s:.085}];
function aplicar(k,v){ if (v<=0||v>G.cx) return false; caixa(-v,'Aplicação: '+APL[k].n); G.inv[k].v+=v; G.inv[k].p+=v; return true; }
function resgatar(k){ const x=G.inv[k], v=Math.round(x.v); if (v<=0) return 0; caixa(v,'Resgate: '+APL[k].n); G.inv[k]={v:0,p:0,h:[]}; return v; }
const NEGOC=[{k:'loja',n:'Loja oficial',d:'Vende camisas o ano todo.'},{k:'socio',n:'Sócio-torcedor',d:'Mensalidade fixa, cresce com a confiança.'},{k:'midia',n:'Marketing e redes',d:'Patrocínios e público maior.'}];
const custoNeg=k=>Math.round(G.alvo*.05*(1+G.ng2[k]*.7)/1e3)*1e3, rendaNeg=k=>Math.round(G.alvo*.0042*G.ng2[k]*(k==='socio'?.6+G.conf/125:1)*(1-(G.soc||0)));
function investirNeg(k){ const v=custoNeg(k); if (G.ng2[k]>=5||G.cx<v) return false; caixa(-v,'Investimento: '+NEGOC.find(x=>x.k===k).n); G.ng2[k]++; return true; }
const devendo=()=>G.emp.some(e=>e.at)||G.parc.some(e=>e.at);
function banir(mot,sem,div){ const ate=semAbs()+sem; if (G.ban&&G.ban.ate>=ate&&(!div||G.ban.div)) return; G.ban={ate:Math.max(ate,G.ban?.ate||0),mot,...(div||G.ban?.div?{div:1}:{})}; G.conf=clamp(G.conf-6,0,100); msg('ban','Transfer ban',`A FIFA proibiu ${art(meu(),'o')} de contratar até ${dataTx(G.ban.ate)}${div?' e enquanto houver parcela atrasada':''}. Motivo: ${mot}. Vender e renovar contratos continua permitido.`,{pare:1}); for (const p in (G.pend||{})) delete G.pend[p]; }
// ban por dívida não acaba no calendário: só quando não há mais parcela atrasada
const banido=()=>!!G.ban&&(semAbs()<G.ban.ate||!!G.ban.div&&devendo());
const banTx=()=>G.ban?(G.ban.div&&devendo()?'até quitar a dívida atrasada':'até '+dataTx(G.ban.ate)):'';
function aliviarBan(){ if (G.ban?.div&&!devendo()){ G.ban=null; msg('ban','Transfer ban encerrado','A dívida foi paga e o clube pode voltar a contratar.'); } }
function contasDoMes(){ let recusou=0; const cobrar=(l,tit)=>{ for (const e of l.slice()){ const tot=e.parc*(1+(e.at||0)*1.03); if (G.cx>=tot){ caixa(-Math.round(tot),tit(e)); e.rest-=1+(e.at||0); e.at=0; if (e.rest<=0) l.splice(l.indexOf(e),1); } else { e.at=(e.at||0)+1; recusou=Math.max(recusou,e.at); msg('banco','Parcela atrasada',`Faltou dinheiro para pagar ${dm(e.parc)} (${e.n}). ${e.at===1?'Se atrasar de novo, o clube recebe um transfer ban.':'O caso foi para a FIFA.'}`,{pare:1}); } } };
  cobrar(G.emp,e=>'Parcela: '+e.n); cobrar(G.parc,e=>'Parcela da compra: '+e.n); if (recusou>=2){ G.calote=(G.calote||0)+1; banir('dívida atrasada',16,1); } else if (!recusou) aliviarBan();
  for (const n of NEGOC){ const v=rendaNeg(n.k); if (v) caixa(v,n.n); } caixa(-custoFixo(),'Funcionários, viagens e manutenção'); }
// estádio, comissão técnica, viagens e impostos: crescem com a estrutura do clube
const custoFixo=()=>Math.round(G.alvo*(.17+.012*(G.estr.ct+G.estr.base)+.03*Math.max(0,G.estr.est/lugRef(meu())-1))/11.5);
// no fim do ano a diretoria usa parte do que sobra acima deste limite para dívidas antigas e impostos do clube
const limiteCaixa=()=>Math.round(G.alvo*.75/1e5)*1e5+(G.vxa||0), repasse=()=>Math.round(Math.max(0,G.cx-limiteCaixa())*.65);
function semanaFinanceira(){ G.inv.forEach((x,k)=>{ if (x.v){ const a=APL[k]; let u1=Math.max(1e-9,R()); const z=Math.sqrt(-2*Math.log(u1))*Math.cos(6.283*R()); x.v=Math.max(0,x.v*(1+a.m+a.s*z)); } (x.h=x.h||[]).push(Math.round(x.v)); if (x.h.length>26) x.h.shift(); });
  G.neg0=G.cx<-G.alvo*.02?(G.neg0||0)+1:0; if (G.neg0===3) msg('banco','Salários em risco','O caixa está negativo há três semanas. Se continuar, a FIFA pode proibir contratações. Venda jogadores ou pegue um empréstimo.',{pare:1}); if (G.neg0===6) banir('salários atrasados',12);
  if (G.ban&&!banido()){ G.ban=null; msg('ban','Transfer ban encerrado','O clube pode voltar a contratar.'); }
}
function bansRivais(){ G.C.forEach(x=>{ if (x.ban&&x.ban<=semAbs()) x.ban=0; });
  if (G.sem%9===4&&R()<.45){ const c=pick(G.C.filter(x=>!x.sel&&x.rep>66&&!x.ban)); if (c){ c.ban=semAbs()+14; noticia(`${c.n} recebe transfer ban por dívidas e fica ${14} semanas sem contratar.`); } } }
function eventoDia(){ const k=ri(4), c=meu(); if (k===0&&!G.soc&&G.sem>6){ const v=Math.round(G.alvo*rr(.25,.45)/1e4)*1e4; msg('investidor','Grupo investidor quer entrar no clube',`Eles pagam ${dm(v)} agora por 20% do clube. Em troca, o clube perde 20% da cota de TV e das lojas todo mês, para sempre.`,{ev:'soc',v,pare:1}); }
  else if (k===1){ const v=Math.round(G.alvo*rr(.02,.05)/1e3)*1e3; msg('investidor','Patrocínio pontual',`Uma empresa oferece ${dm(v)} por um amistoso comercial. O elenco perde 18% de energia.`,{ev:'ami',v,pare:1}); }
  else { const v=Math.round(G.alvo*rr(.006,.02)/1e3)*1e3; caixa(v,'Venda de camisas acima do esperado'); } }
function responderEvento(m,a){ if (m.ev==='conv') return GR.responder(m,a); if (m.ok) return ''; m.ok=1; if (a!=='sim') return 'Você recusou.'; if (m.ev==='vaga'){ if (semAbs()>m.lim) return 'O prazo passou.'; trocarClube(m.cl); return `Você assinou com ${art(meu(),'o')}.`; } if (m.ev==='soc'){ G.soc=.2; caixa(m.v,'Entrada do investidor'); return 'O investidor entrou no clube.'; } if (m.ev==='ami'){ caixa(m.v,'Amistoso comercial'); meu().e.forEach(i=>{ const p=G.P[i]; p.en=Math.max(20,p.en-18); }); return 'Amistoso realizado. O elenco está mais cansado.'; } return ''; }

// ---------- negociações com prazo ----------
const multaDe=p=>{ const v=pedida(p)*(rankNoClube(p)<4?1.9:1.6), m=Math.pow(10,Math.max(3,Math.floor(Math.log10(v))-1)); return Math.round(v/m)*m; };
// o: { tr: jogadores seus na troca, bon: bônus por 20 jogos, rev: parte de uma venda futura }
function proporPrazo(p,v,vezes,o={}){ G.pend[p.i]={v,n:vezes,st:'espera',d:dabs()+1+ri(3),riv:G.pend[p.i]?.riv,...(o.tr?.length?{tr:o.tr}:{}),...(o.bon?{bon:o.bon}:{}),...(o.rev?{rev:o.rev}:{})}; }
function negociacoes(){ const hj=dabs(), ult=UD.hoje(), pz=n=>ult?'Você tem até a meia-noite.':`Você tem ${n} dias.`; for (const k in G.pend){ const q=G.pend[k], p=G.P[k]; if (!p||p.c<0||p.c===G.eu.c||banido()){ delete G.pend[k]; continue; }
    if (!janela()){ msg('nego','Negociação encerrada',`A janela fechou antes do acerto por ${p.n}.`,{p:p.i}); delete G.pend[k]; continue; }
    if (q.st==='espera'&&(ult||hj>=q.d)){ const custo=q.n>1?1.05:1, ex=NG.extras(p,q), total=q.v/custo+ex, emD=t=>Math.max(0,Math.round((t-ex)*custo/1e3)*1e3), r=proporClube(p,total); G.msgs.forEach(m=>{ if (m.ng===p.i) m.ok=1; });
      if (r.r==='sim'){ if (!q.riv&&!q.jr&&R()<.3){ q.jr=1; const c=rivalPara(p); if (c){ q.riv=c.i; const n=nego(p); n.q=Math.round(total*rr(1.06,1.16)/1e3)*1e3; delete n.ok; q.st='contra'; q.v2=emD(n.q); q.lim=hj+3; if (ult) q.lh=UD.h()+2; msg('nego',`${c.n} entrou na disputa por ${p.n}`,`${Art(G.C[p.c],'o')} agora quer ${dm(q.v2)}${ex?' além do que você já ofereceu':''}. Responda ${ult?q.lh>=24?'até a meia-noite':`até as ${q.lh}h`:'em até 3 dias'} ou ${art(c,'o')} leva o jogador.`,{ng:p.i,p:p.i,pare:1}); continue; } }
        q.st='aceito'; q.lim=hj+6; msg('nego','Proposta aceita: '+p.n,`${Art(G.C[p.c],'o')} aceitou ${dm(q.v)}${q.n>1?` em ${q.n} parcelas`:''}. Falta acertar com o jogador. ${pz(6)}`,{ng:p.i,p:p.i,pare:1}); }
      else if (r.r==='contra'){ q.st='contra'; q.v2=emD(r.v); q.lim=hj+6; msg('nego','Contraproposta por '+p.n,`${Art(G.C[p.c],'o')} recusou ${dm(q.v)} e pede ${dm(q.v2)}${ex?', com o resto da proposta igual':''}.`,{ng:p.i,p:p.i,pare:1}); }
      else { msg('nego','Proposta recusada: '+p.n,r.x,{p:p.i,pare:1}); delete G.pend[k]; } }
    else if (q.lim&&(hj>q.lim||q.lh&&ult&&UD.h()>=q.lh)){ G.msgs.forEach(m=>{ if (m.ng===p.i) m.ok=1; }); if (q.riv!=null&&G.C[q.riv]){ const c=G.C[q.riv], v=q.v2||q.v; noticia(`${c.n} contrata ${p.n} (${G.C[p.c].n}) por ${dm(v)}.`); msg('nego',`${p.n} fechou com ${art(c,'o')}`,'O rival foi mais rápido na negociação.',{p:p.i,pare:1}); mover(p,c.i); p.ce=G.ano+2+ri(3); } else msg('nego','Prazo encerrado: '+p.n,'O clube cansou de esperar a sua resposta.',{p:p.i}); delete G.pend[k]; } } }
function rivalPara(p){ for (let k=0;k<80;k++){ const c=pick(G.C); if (!c.sel&&!c.ban&&c.i!==p.c&&c.e.length<33&&c.rep-p.o>-5&&c.rep-p.o<6) return c; } return null; }
// número fixo de cada jogador do seu elenco. Quem ainda não tem recebe o costume da posição que estiver livre
function camisas(){ const c=meu(); if (D.ultra) return UL.camisas(c); const o={}, u=new Set(), v=[]; for (const p of c.e.map(i=>G.P[i]).sort((a,b)=>b.o-a.o)) if (p.cm&&!u.has(p.cm)){ u.add(p.cm); o[p.i]=p.cm; } else v.push(p); for (const p of v){ let n=UL.COSTUME[p.p[0]].find(z=>!u.has(z)); if (!n){ n=12; while (u.has(n)) n++; } u.add(n); o[p.i]=p.cm=n; } return o; }
// dá um número a alguém; se já tem dono, os dois trocam. Devolve quem ficou com o número antigo
function darCamisa(p,n){ const o=camisas(), q=meu().e.map(i=>G.P[i]).find(z=>z!==p&&o[z.i]===n); if (q) q.cm=o[p.i]; p.cm=n; return q||null; }
// o nome que vai nas costas: o último, com a partícula ou o Júnior junto
function nomeCamisa(n){ const l=n.replace(/[.,]/g,'').split(' ').filter(Boolean), k=l.length-1, jr=/^(jr|júnior|junior|filho|neto|sobrinho)$/i; if (k<1) return n; if (jr.test(l[k])) return l[k-1]+' '+l[k].replace(/^j[uú]nior$/i,'Jr'); let i=k; while (i>0&&/^(de|da|do|dos|das|di|del|della|van|von|der|den|ter|ten|el|al|la|le|mac|san|st|bin|ben)$/i.test(l[i-1])) i--; return l.slice(i).join(' '); }
function fecharCompra(p,w,anos){ const q=G.pend[p.i], de=p.c; const v=q?.v||UL.taxa(p), n=q?.n||1; if (n>1){ const x=Math.round(v/n); contratar(p,x,w,anos); G.parc.push({n:p.n,parc:x,rest:n-1,at:0}); G.trans[0][5]=v; } else contratar(p,v,w,anos); if (q) NG.aoComprar(p,q,de); G.msgs.forEach(m=>{ if (m.ng===p.i) m.ok=1; }); delete G.pend[p.i]; }
function rumores(){ if (R()<.22){ const l=G.C[G.eu.c], cs=G.L[l.l].c.map(i=>G.C[i]).concat(G.C.filter(c=>c.rep>80)); const p=G.P[pick(pick(cs).e)]; if (p&&p.c>=0&&p.o>l.rep-4){ const c=rivalPara(p); if (c) noticia(`Rumor: ${c.n} observa ${p.n}, ${art(G.C[p.c],'do')}.`); } } }

// ---------- olheiros e promessas ----------
// teto de evolução: exato só para quem foi observado, já está quase pronto ou passou dos 28. Para os outros é uma faixa
const conhece=p=>!!G.vis?.[p.i]||idade(p)>=29||p.pt-p.o<3;
function teto(p){ const o=Math.round(p.o), t=idade(p)>=29?o:Math.max(o,p.pt); if (conhece(p)) return {de:t,ate:t,med:t,txt:String(t)}; const l=p.c===G.eu?.c?2:5, h=hash(p.n+p.by)%(l+1), de=Math.max(o,t-h), ate=Math.min(98,Math.max(t,de+l)); return {de,ate,med:(de+ate)/2,txt:de===ate?String(de):de+' a '+ate}; }
const promessas=(n=60,f=()=>true)=>{ const l=G.P.filter(p=>p.c>-2&&idade(p)<=21&&p.pt>=68&&f(p)).map(p=>[teto(p).med,p]); return l.sort((a,b)=>b[0]-a[0]||b[1].o-a[1].o).slice(0,n).map(x=>x[1]); };
const custoOlheiro=()=>Math.round(G.alvo*.006/1e3)*1e3||1000;
function mandarOlheiro(pais,pos){ if (G.olh.length>=3||G.cx<custoOlheiro()) return false; caixa(-custoOlheiro(),'Olheiro: '+D.nomePais(pais)); G.olh.push({pais,pos,d:G.ano*1000+G.sem*7+G.dia+14+ri(14)}); return true; }
function relatorioDe(p){ const a=atributos(p), o=a.map((v,k)=>[v,ATR[k]]).sort((x,y)=>y[0]-x[0]), z=GR.PERS[GR.pers(p)]; return `Força ${Math.round(p.o)}, pode chegar a ${Math.max(Math.round(p.o),p.pt)}. Pontos fortes: ${o[0][1].toLowerCase()} (${o[0][0]}) e ${o[1][1].toLowerCase()} (${o[1][0]}). Ponto fraco: ${o[5][1].toLowerCase()} (${o[5][0]}). Personalidade: ${z[0].toLowerCase()}. ${p.c>=0?`O clube pede perto de ${dm(pedida(p))} e o salário seria de ${dm(pedidaSalario(p))} por mês.`:`Está sem clube e pede ${dm(pedidaSalario(p))} por mês.`}`; }
function olheiros(){ for (const o of G.olh.slice()) if (dabs()>=o.d){ G.olh.splice(G.olh.indexOf(o),1); if (o.pl!=null){ const p=G.P[o.pl]; if (p&&p.c!==-2){ G.vis[p.i]=1; msg('olheiro','Relatório: '+p.n,relatorioDe(p),{p:p.i,pare:1}); } continue; } const c=meu(), l=G.P.filter(p=>p.c!==-2&&p.c!==c.i&&p.na===o.pais&&idade(p)<=22&&(o.pos===''||SETOR[p.p[0]]===+o.pos)&&p.par<0&&interesse(p)).sort((a,b)=>(b.pt*1.2+b.o*.4)-(a.pt*1.2+a.o*.4)).slice(0,4); l.forEach(p=>G.vis[p.i]=1);
    const q=o.pos===''?pick([2,5,8,9,10,11]):pick([0,1,2,3,4,5,6,7,8,9,10,11].filter(x=>SETOR[x]===+o.pos)); const ob=clamp(c.rep-rr(8,16),42,74), g=novoJogador(-1,q,ob,clamp(Math.round(ob+rr(9,20)+G.estr.base),55,94),16+ri(2)); g.na=o.pais; g.n=nomeDe(g.na,g.i,g.by); G.vis[g.i]=1;
    msg('olheiro','Relatório do olheiro: '+D.nomePais(o.pais),`Achado: ${g.n} (${POS[q]}, ${idade(g)} anos), sem clube, pode chegar a ${g.pt}.${l.length?' Outros nomes: '+l.map(p=>`${p.n} (${Math.round(p.o)}, pode chegar a ${p.pt})`).join(', ')+'.':''}`,{p:g.i,ps:[g.i,...l.map(p=>p.i)],pare:1}); } }
function anunciarAposentadorias(){ G.apo=[]; for (const p of G.P){ if (p.c<0||p.i===G.jg?.p||p.ce<=G.ano&&PC.de(p.i)) continue; const a=idade(p)+1, lim=p.p[0]===0?38:35; if (a>=lim&&R()<.3+(a-lim)*.2||a>=43) G.apo.push(p.i); }
  const m=G.apo.map(i=>G.P[i]), meus=m.filter(p=>p.c===euC()); if (meus.length) msg('elenco',meus.length===1?meus[0].n+' vai se aposentar':'Jogadores anunciam aposentadoria',`${meus.map(p=>`${p.n} (${idade(p)} anos)`).join(', ')} ${meus.length===1?'para':'param'} no fim da temporada.${D.ultra?' Daqui a um ano, '+(meus.length===1?'volta garoto ao time de origem.':'voltam garotos ao time de origem.'):''}`,{p:meus[0].i,pare:1}); m.filter(p=>p.c!==G.eu.c).sort((a,b)=>b.o-a.o).slice(0,5).forEach(p=>noticia(`${p.n} (${G.C[p.c].n}) anuncia que para no fim do ano, aos ${idade(p)}.`)); }
function garantirV2(){ G.dia=G.dia??0; G.tr=G.tr||{int:1,pl:0,esp:[],foco:{}}; G.tb=G.tb||{}; G.emp=G.emp||[]; G.parc=G.parc||[]; G.inv=G.inv||[0,1,2].map(()=>({v:0,p:0,h:[]})); G.ng2=G.ng2||{loja:0,socio:0,midia:0}; G.pend=G.pend||{}; G.olh=G.olh||[]; G.apo=G.apo||[]; G.vis=G.vis||{}; G.inj=G.inj||new Set(); G.tr.pos=G.tr.pos||{}; if (!G.eu) return; if (G.tat){ G.tat.bat=G.tat.bat||{}; G.tat.prog=G.tat.prog||[]; TT.garantir(G.tat); } VD.garantir(); NG.garantir(); PC.garantir(); OB.garantir(); if (!G.livre&&G.estr) ME.garantir(); if (G.eu.c!=null&&!G.livre&&!G.sub) JV.criar(); }

// ---------- mensagens ----------
const din = v => { const c=D.moeda||'€', t=c==='R$'?6:1; v*=t; const a=Math.abs(v), s=v<0?'-':''; const f=(x,d)=>x.toLocaleString('pt-BR',{maximumFractionDigits:d}); return s+c+'\u00a0'+(a>=1e9?f(a/1e9,2)+'\u00a0bi':a>=1e6?f(a/1e6,a>=1e8?0:1)+'\u00a0mi':a>=1e3?f(a/1e3,0)+'\u00a0mil':f(a,0)); };
// nas mensagens o valor fica guardado em euros, entre \u0001 e \u0002, e só vira texto na tela, na moeda escolhida
const dm = v => '\u0001'+Math.round(v)+'\u0002', tx = s => String(s??'').replace(/\u0001(-?\d+)\u0002/g,(_,v)=>din(+v));
// textos de carreiras antigas: acha o valor escrito e guarda o número
const desdin = s => typeof s==='string'?s.replace(/(-?)(R\$|€) ([\d.]+(?:,\d+)?)( bi| mi| mil)?/g,(_,n,c,v,u)=>dm((n?-1:1)*parseFloat(v.replace(/\./g,'').replace(',','.'))*({' bi':1e9,' mi':1e6,' mil':1e3}[u]||1)/(c==='R$'?6:1))):s;
function msg(t,ti,x,o={}){ G.msgs.push({id:G.nid++,t,ti,x,s:G.sem,d:G.dia||0,a:G.ano,nv:1,...o}); }
function noticia(x){ G.not.unshift([G.sem,x]); G.not.length=Math.min(G.not.length,30); }

// ---------- transferências ----------
function mover(p,para,emp){ const de=p.c; if (G.eu&&typeof CARR!=='undefined') CARR.saiu(p,de,para); if (de>=0){ const c=G.C[de]; c.e=c.e.filter(i=>i!==p.i); suja(c); if (c.sel) sairDoMeu(p,c); c.sus?.delete(p.i); } p.c=para; p.par=emp?de:-1; if (G.eu) NG.aoMover(p,de,para); if (para>=0){ const c=G.C[para]; c.e.push(p.i); suja(c); if (c.sel) entrarNoMeu(p); else if (p.su) (c.sus=c.sus||new Set()).add(p.i); } }
const rankNoClube=p=>{ const c=G.C[p.c]; let k=0; for (const i of c.e) if (G.P[i].o>p.o) k++; return k; };
function pedida(p){ if (p.c<0) return 0; const k=rankNoClube(p), h=((p.i*7919+G.ano*31)%100)/100; let f=k<3?1.65:k<8?1.38:k<14?1.18:1; f*=.94+h*.16; const v=valor(p)*f, m=Math.pow(10,Math.max(3,Math.floor(Math.log10(v))-1)); return Math.round(v/m)*m; }
const nego = p => (G.ng=G.ng||{})[p.i]||(G.ng[p.i]={t:0,s:0});
// nova janela, conversa nova: quem encerrou a negociação volta a ouvir
function reabrirConversas(){ G.ng={}; }
function interesse(p){ const c=meu(), d=c.rep-p.o+(typeof CARR==='undefined'?0:CARR.volta(p,c.i)); if (p.c<0) return d>-11; if (idade(p)>=33) return d>-10; const cf=D.conf[G.L[G.C[p.c].l].p]!==D.conf[G.L[c.l].p]; return d>(cf?-6.5:-8.5); }
function pedidaSalario(p){ const c=meu(), d=c.rep-p.o; let s=salBase(p.o)*(1+Math.max(0,-d-1)*.07)*(p.c<0?.95:1.08)*(1-dom('negociar')*.015); return Math.round(s/100)*100; }
function proporClube(p,v){ const n=nego(p); if (PC.de(p.i)) return {r:'nao',x:'O jogador já assinou pré-contrato com outro clube.'}; if (n.x) return {r:'nao',x:'O clube encerrou as conversas até a próxima janela.'}; const q=n.q||pedida(p)*(1-dom('negociar')*.015); if (v>=q*.97) { n.ok=v; return {r:'sim',v}; } const baixo=v<q*.45; n.t+=baixo?2:1; /* a primeira oferta muito baixa só gasta a paciência, a segunda encerra */ if (n.t>=4||baixo&&n.b){ n.x=1; return {r:'nao',x:'O clube achou a proposta baixa demais e encerrou as conversas.'}; } if (baixo){ n.b=1; n.q=Math.round(q/1e3)*1e3; return {r:'contra',v:n.q}; } n.q=Math.round((q*.8+Math.max(v,q*.6)*.2)/1e3)*1e3; if (v>=n.q*.97){ n.ok=v; return {r:'sim',v}; } return {r:'contra',v:n.q}; }
function proporJogador(p,w,anos){ if (!NG.cabe(w)) return {r:'teto',x:`A diretoria não aprova: a folha passaria do teto de ${dm(G.tsal)} por mês.`}; const n=nego(p), q=n.w||pedidaSalario(p); if (n.xj) return {r:'nao',x:'O jogador não quer mais negociar.'}; const k=anos===1&&idade(p)<29?1.08:anos>=4&&idade(p)<30?.98:1; if (w>=q*k*.98) return {r:'sim'}; n.s++; if (n.s>=4){ n.xj=1; return {r:'nao',x:'O jogador perdeu o interesse na proposta.'}; } n.w=Math.round(q*.97/100)*100; return {r:'contra',v:Math.round(n.w*k/100)*100}; }
function contratar(p,v,w,anos){ const dc=p.c, de=p.c>=0?G.C[p.c].n:'sem clube'; if (p.c===-1&&UL.lenda(p)) G.cnt.lend=(G.cnt.lend||0)+1; mover(p,G.eu.c); p.w=w; p.ce=G.ano+anos-(G.sem<20?1:0); if (p.ce<G.ano) p.ce=G.ano; p.mo=82; p.jc=0; if (de!=='sem clube'||v){ G.an.cp=(G.an.cp||0)+1; if (!(G.cnt.comM>=v)) G.cnt.comM=v; } if (v) caixa(-v,(de==='sem clube'?'Taxa da Ultraliga: ':'Compra: ')+p.n); G.trans.unshift([G.ano,G.sem,'+',p.n,de,v]); noticia(`${meu().n} contrata ${p.n} (${de})${v?' por '+dm(v):''}.`); if (G.ng) delete G.ng[p.i]; UD.foi('+',p,dc,v); AQ.compra(p,v); }
function podeEmprestar(p){ if (p.c<0||p.par>=0||p.c===G.eu.c) return false; const c=G.C[p.c]; return (rankNoClube(p)>=11||idade(p)<=21&&rankNoClube(p)>=7)&&interesse(p); }
const taxaEmp=(p,op)=>Math.round(valor(p)*(op?.095:.07)/1e3)*1e3;
function emprestar(p,op,v0){ const v=v0??taxaEmp(p,op), de=G.C[p.c].n, preco=NG.precoOpcao(p); const dono=p.c; mover(p,G.eu.c,true); p.par=dono; p.jc=0; if (op) G.opc[p.i]={v:preco,c:dono}; caixa(-v,'Empréstimo: '+p.n); G.trans.unshift([G.ano,G.sem,'+',p.n,de+' (empréstimo)',v]); UD.foi('e',p,dono,v); return v; }
function vender(p,para,v){ const n=G.C[para].n, k=rankNoClube(p); NG.aoVender(p,v); if (!(G.cnt.venM>=v)) G.cnt.venM=v; mover(p,para); p.ce=G.ano+2+ri(3); caixa(v,'Venda: '+p.n); caixa(-Math.round(v*.08),'Agentes e impostos: '+p.n); G.trans.unshift([G.ano,G.sem,'-',p.n,n,v]); noticia(`${n} contrata ${p.n} (${meu().n}) por ${dm(v)}.`); UD.foi('-',p,para,v); AQ.venda(p,v,k); }
function dispensar(p){ const v=p.par>=0?0:Math.round(salario(p)*Math.max(3,Math.min(18,(p.ce-G.ano+1)*5))); delete G.opc[p.i]; if (p.par>=0) mover(p,p.par); else mover(p,-1); if (v) caixa(-v,'Rescisão: '+p.n); return v; }
function renovarJa(p,w,anos){ p.w=w; p.ce=G.ano+anos; p.mo=clamp((p.mo??70)+8,0,100); if (p.pc){ delete p.pc; G.msgs.forEach(m=>{ if (m.ev==='pc'&&m.p===p.i) m.ok=1; }); } if (rankNoClube(p)<6) AQ.diz(['rn'],{j:p.n},1); }
function renovar(p,w,anos){ if (PC.de(p.i)) return {r:'nao',x:p.n+' já assinou pré-contrato com outro clube.'}; if (p.sai) return {r:'nao',x:p.n+' quer sair e não aceita renovar.'}; if (!NG.cabe(w,p.w)) return {r:'teto',x:`A diretoria não aprova: a folha passaria do teto de ${dm(G.tsal)} por mês.`}; const q=pedidaRenov(p); if (w>=q*.98){ renovarJa(p,w,anos); return {r:'sim'}; } const n=nego(p); n.s++; if (n.s>3){ n.xj=1; return {r:'nao',x:'O jogador prefere esperar o fim do contrato.'}; } return {r:'contra',v:q}; }
const pedidaRenov=p=>Math.round(Math.max(salBase(p.o)*(1+Math.max(0,p.o-meu().rep-1)*.05),p.w*(idade(p)>32?.8:1.02))*(p.mo<45?1.2:1)*(p.pc?1.12:1)*GR.kSal(p)*(1-dom('negociar')*.015)/100)*100;
function compradorPara(p,min=-3,max=9){ for (let k=0;k<60;k++){ const c=pick(G.C); if (c.sel||c.i===p.c||c.i===p.par||c.e.length>33) continue; const d=c.rep-p.o; if (d>=min-2&&d<=max-2) return c; } return null; }
function ofertas(k=1,sobe=1){ for (const i of meu().e.slice()){ const p=G.P[i]; if (p.par>=0||PC.de(i)||UD.chegou(i)||G.msgs.some(m=>m.of&&!m.ok&&m.p===i)) continue; const pr=p.sai?.6:p.lst?.33:p.o>=meu().rep?.018:.007; if (R()>=pr*k) continue; const c=compradorPara(p); if (!c||c.ban) continue; const v=Math.round(valor(p)*(p.sai?rr(.62,.9):p.lst?rr(.72,1.08):rr(.95,1.45))*sobe*(1+dom('negociar')*.015)/1e3)*1e3; if (v<1000) continue; msg('oferta','Proposta por '+p.n,`${Art(c,'o')} oferece ${dm(v)}. Valor de mercado: ${dm(valor(p))}.`,{of:1,p:i,cl:c.i,v,pare:1}); } }
function responderOferta(m,a){ const p=G.P[m.p]; if (m.ok||p.c!==G.eu.c) return 'Essa proposta não vale mais.'; if (a==='sim'){ if (meu().e.length<=16){ return 'Seu elenco ficaria pequeno demais. Contrate antes de vender.'; } if (!janela()) return 'A janela está fechada.'; m.ok=1; vender(p,m.cl,m.v); if (m.rv) G.rvd.push({p:p.i,pct:m.rv}); return `${p.n} vendido por ${dm(m.v)}${m.rv?`, com ${Math.round(m.rv*100)}% da próxima venda`:''}.`; } if (a==='revenda'){ if (m.rv||m.md2) return 'O clube não muda mais essa parte.'; m.md2=1; if (R()<.7){ m.rv=.15; m.v=Math.round(m.v*.94/1e3)*1e3; m.x=`${Art(G.C[m.cl],'o')} oferece ${dm(m.v)} e 15% do valor de uma venda futura.`; return 'O clube aceitou: '+dm(m.v)+' e 15% da próxima venda.'; } return 'O clube não aceita dividir uma venda futura.'; } if (a==='mais'){ if (m.md){ m.ok=1; return 'O clube retirou a proposta.'; } m.md=1; if (R()<.55){ m.v=Math.round(m.v*rr(1.08,1.25)/1e3)*1e3; m.x=`${Art(G.C[m.cl],'o')} aumentou para ${dm(m.v)}. É a oferta final.`; return 'A oferta subiu para '+dm(m.v)+'.'; } m.ok=1; return `${Art(G.C[m.cl],'o')} desistiu da negociação.`; } m.ok=1; return 'Proposta recusada.'; }
// o reforço que um clube procura: o setor mais fraco e o melhor nome numa amostra do mercado
function achaNegocio(c,lista=G.P,n=70){ if (c.sel||c.ban||c.e.length>(D.ultra?26:31)) return null; forca(c); let fr=0,fv=1e9; const q=['g','d','m','a']; q.forEach((x,s)=>{ const v=c.r[x]-(s?0:1); if (v<fv){fv=v;fr=s;} }); let b=null,bv=0;
    for (let t=0;t<n;t++){ const p=lista[ri(lista.length)]; if (!p||p.c===-2||p.c===c.i||p.par>=0||p.i===G.jg?.p||SETOR[p.p[0]]!==fr||p.o<c.rep-3||p.o>c.rep+6||p.ce<=G.ano&&PC.de(p.i)) continue; if (p.c>=0){ const d=G.C[p.c]; if (d.sel||d.e.length<(D.ultra?18:20)||d.rep>c.rep+2.5&&p.o>c.rep+1||D.ultra&&UL.casaDe(p)===p.c&&R()<.8) continue; } const v=p.o+Math.min(4,(p.pt-p.o)*.25)-(idade(p)>31?3:0)+(D.conf[G.L[c.l].p]===(p.c>=0?D.conf[G.L[G.C[p.c].l].p]:'')?1.5:0)+(paisC(c)===p.na?1.5:0); if (v>bv){bv=v;b=p;} }
    if (!b) return null; const v=valor(b), de=b.c; if (de>=0&&v>valBase(c.rep)*2.6) return null; return {p:b,c,de,v}; }
function fechaNegocio({p:b,c,de,v},calado){ mover(b,c.i); b.ce=G.ano+1+ri(4); if (de>=0) NG.revenda(b,v); if (!calado&&(v>25e6||(de>=0&&G.L[G.C[de].l].p===G.L[meu().l].p&&v>2e6)||(G.L[c.l].i===meu().l&&v>1.5e6))) noticia(`${c.n} contrata ${b.n}${de>=0?' ('+G.C[de].n+') por '+dm(v):', que estava sem clube'}.`); }
function mercadoIA(N){ let k=0, s=0; for (let i=0;i<N;i++){ const n=achaNegocio(pick(G.C)); if (n){ fechaNegocio(n); k++; if (n.de>=0) s+=n.v; } } return [k,s]; }

// ---------- evolução ----------
function evoluir(k){ for (const p of G.P){ if (p.c===-2||p.i===G.jg?.p) continue; const a=idade(p)-(p.p[0]===0?3:0); const my=!G.livre&&p.c===G.eu.c; const jg=Math.max(clamp(p.j/22,0,1),D.ultra?(my?.35:.75):0); let d=0;
    if (a<=23) d=Math.max(0,p.pt-p.o)*rr(.05,.42)*(.55+.75*jg); else if (a<=27) d=Math.max(0,p.pt-p.o)*rr(0,.28)*(.4+.8*jg); else if (a<=30) d=rr(-.7,.6); else if (a<=32) d=-rr(0,1.5); else d=-rr(.4,1.3)*(1+(a-32)*.32);
    if (my) d=d>0?0:d*(1-(G.estr.ct-2)*.07); p.o=clamp(p.o+d*k,38,D.ultra?98:96); if (p.pt<p.o) p.pt=Math.ceil(p.o); } G.C.forEach(suja); }

// ---------- temporada ----------
function novaTemporada(primeira, classif){
  garantirV2(); G.sem=0; G.fase=0; G.dia=0; G.C.forEach(c=>{ c.t=[0,0,0,0,0,0]; if (!c.sel){ c.en=null; } suja(c); }); G.P.forEach(p=>{ p.g=0;p.as=0;p.j=0; if (p.nn!=null){ delete p.nn; delete p.ns; delete p.cq; } delete p.fv; if (p.am&&p.c!==G.eu?.c) p.am=0; }); G.ng={}; G.not=[];
  G.cal=2; G.L.forEach(l=>{ l.ord=null; l.res=null; montarLiga(l); }); if (!primeira) esquemas(.7); CP.temporada(classif); G.selR=null; G.ent=null; G.metas=[]; G.des=null; if (G.livre) return; VD.zeraAno(); definirMeta(); VD.sortearDesafios(); VD.metasCopas(); NG.fixarTeto(); PR.abrir(); if (!primeira) ajeitar();
}
function definirMeta(){ const c=meu(), l=G.L[c.l], n=l.c.length, r=l.c.map(i=>G.C[i]).sort((a,b)=>b.rep-a.rep).indexOf(c)+1, v=vagas(l); if (D.ultra) return void (G.meta=UL.meta(r)); let pos,txt; if (r<=2){pos=v.s?Math.max(1,v.s):1;txt=v.s?'subir de divisão':'ser campeão da liga';} else if (v.s&&r<=v.s+3){pos=v.s;txt='subir de divisão';} else if (r<=Math.ceil(n*.3)){pos=Math.ceil(n*.3);txt=`terminar entre os ${pos} primeiros`;} else if (r<=Math.ceil(n*.62)||!v.d){pos=Math.min(n-Math.max(1,v.d),Math.ceil(n*.6));txt=`terminar entre os ${pos} primeiros`;} else {pos=n-v.d;txt='não cair de divisão';} G.meta={pos,txt}; }
function fimTemporada(){
  const livre=!!G.livre, c=meu(), res={ano:G.ano,clube:c.n,ci:c.i,...(livre?{livre:1}:{}),li:c.l,d:G.L[c.l].d,liga:G.L[c.l].n,pos:posicao(c),n:G.L[c.l].c.length,tit:[]}; const tab={}; G.L.forEach(l=>tab[l.i]=tabela(l).map(x=>x.i));
  res.meta=G.meta; res.ok=!livre&&res.pos<=G.meta.pos; if (res.pos===1&&!livre) titulo(G.L[c.l].n); res.tit=livre?[]:G.eu.tit.filter(t=>t[0]===G.ano&&t[2]===c.i).map(t=>t[1]);
  res.camp=G.L.filter(l=>l.d===1).map(l=>[l.i,tab[l.i][0]]); res.copas=G.cups.filter(k=>k.camp!=null&&(k.t==='c'||k.t==='i')).map(k=>[k.n,k.camp]); res.art=artilheiros(G.L[c.l],5).map(p=>[p.n,G.C[p.c]?.n||'',p.g,p.i]); res.meuart=c.e.map(i=>G.P[i]).sort((a,b)=>b.g-a.g).slice(0,1).map(p=>[p.n,p.g])[0];
  if (livre){ if (!G.jg) G.eu.rep=clamp(G.eu.rep-1.5,35,96); } else { const pr=Math.round(G.alvo*.24*(res.n-res.pos)/(res.n-1)); caixa(pr,'Premiação da liga: '+res.pos+'º lugar'); res.pr=pr; res.rep=repasse(); if (res.rep) caixa(-res.rep,'Repasse da diretoria: dívidas antigas e impostos'); G.conf=clamp(G.conf+(res.ok?14:-16)-(Math.max(0,res.pos-G.meta.pos)*(D.ultra?.6:1.5)),0,100); G.eu.rep=clamp(G.eu.rep+(res.ok?1.2:-1),35,96); }
  // acesso e rebaixamento
  const mv=[]; for (const p of new Set(G.L.map(l=>l.p))){ const ls=G.L.filter(l=>l.p===p), mx=Math.max(...ls.map(l=>l.d)); for (let d=1;d<mx;d++){ const up=ls.filter(l=>l.d===d), lo=ls.filter(l=>l.d===d+1); if (!up.length||!lo.length) continue; let k=Math.min(up.reduce((s,l)=>s+vagas(l).d,0),lo.reduce((s,l)=>s+vagas(l).s,0)); const cai=[],sobe=[]; for (let r=0;cai.length<k;r++) for (const l of up) if (cai.length<k) cai.push([tab[l.i][tab[l.i].length-1-r],l.i]); for (let r=0;sobe.length<k;r++) for (const l of lo) if (sobe.length<k) sobe.push([tab[l.i][r],l.i]); for (let i=0;i<k;i++) mv.push([cai[i][0],cai[i][1],sobe[i][1],-1],[sobe[i][0],sobe[i][1],cai[i][1],1]); } }
  for (const [ci,de,pa,s] of mv){ const l=G.L[de]; l.c=l.c.filter(x=>x!==ci); } for (const [ci,de,pa,s] of mv){ G.L[pa].c.push(ci); G.C[ci].l=pa; if (ci===c.i) res.mov=s; }
  if (res.mov&&!livre){ G.eu.rep=clamp(G.eu.rep+res.mov*2,35,96); G.conf=clamp(G.conf+res.mov*12,0,100); AQ.diz([res.mov>0?'ac':'re'],{t:G.eu.n},2); }
  const classif={}; G.L.filter(l=>l.d===1).forEach(l=>classif[l.i]=tab[l.i]); G.cups.forEach(k=>{ if (k.t==='n'&&k.camp!=null) classif[k.id]=k.camp; });
  if (!livre) G.hist.push({a:G.ano,c:c.i,l:res.liga,p:res.pos,n:res.n,t:res.tit,mov:res.mov||0}); G.fimT=res; G._cl=classif; VD.fimDoAno(res); if (G.jg){ G.conv=[]; return JG.fimTemporada(res); } if (!livre&&G.conf<=12){ G.demitido=true; VD.aoDemitir(); } if (!livre&&!G.demitido) res.ren=VD.renovacao(); res.fc=!livre&&!G.demitido&&G.eu.ct?.ate<=G.ano; G.conv=convites(); VD.conquistas(); return res; }
function convites(){ const e=G.eu.rep, out=[], fora=G.demitido||G.livre||G.fimT?.fc&&!G.fimT.ren; const alvo=fora?[-13,D.ultra?2.5:-2]:[1.5,8]; const base=fora?Math.max(48,e):Math.max(meu().rep,e-3); let cs=emb(G.C.filter(c=>!c.sel&&c.rep-base>=alvo[0]&&c.rep-base<=alvo[1])); if (D.ultra&&fora&&cs.length<4) cs=G.C.filter(c=>!c.sel).sort((a,b)=>a.rep-b.rep).slice(0,4); if (!fora&&!G.fimT?.ok&&!G.fimT?.tit.length) return []; const mp=G.L[meu().l].p; cs.sort((a,b)=>(G.L[b.l].p===mp)-(G.L[a.l].p===mp)); out.push(...cs.slice(0,2),...cs.slice(-2)); return [...new Set(out)].slice(0,fora?4:3).map(c=>c.i); }
function virarAno(novoClube){
  SL.virarAno();   evoluir(1/3); PC.garantir(); const c0=meu(), livre=!!G.livre, veio=[]; if (!livre) c0.e.forEach(i=>{ if (PC.de(i)) delete G.P[i].sai; }); const saiu=livre?[]:GR.fimDoAno(); if (!livre) NG.voltarTodos(); G.ano++; G.sem=0; G.pend={}; G.dia=0; if (G.ban&&!banido()) G.ban=null;
  for (const p of G.P){ if (p.c===-2||p.i===G.jg?.p) continue; if (p.su) p.su=0; if (p.par>=0){ const d=p.par; mover(p,d); p.par=-1; delete G.opc?.[p.i]; } const a=idade(p); const lim=p.p[0]===0?38:35; if (G.apo.includes(p.i)||a>=44||(p.c===-1&&a>=33&&R()<.5)){ if (p.c===c0.i) saiu.push(p.n+' (aposentou)'); if (p.c>=0) mover(p,-2); p.c=-2; p.ce=G.ano; continue; }
    if (a<=23&&!UL.lenda(p)) p.pt=clamp(p.pt+Math.round(rr(-2.4,2.2)+(p.j>24?1:p.j<5?-.6:0)),Math.ceil(p.o),97);
    const pq=p.c>=0&&p.ce<G.ano&&PC.destino(p); if (pq){ if (p.c===c0.i&&novoClube==null&&!livre) saiu.push(`${p.n} (para ${art(G.C[pq.c],'o')})`); if (PC.chegar(p,pq)) veio.push(p.i); continue; }
    if (p.c>=0&&p.ce<G.ano){ if (p.c===c0.i&&novoClube==null&&!livre){ saiu.push(p.n+' (fim de contrato)'); mover(p,-1); } else if (R()<(UL.casaDe(p)===p.c?.96:.8)||G.C[p.c].e.length<20) p.ce=G.ano+1+ri(4); else mover(p,-1); } }
  G.pcs=[]; if (!livre) ME.virar(); for (const i of [...G.inj]){ const p=G.P[i]; p.le=p.c===-2?0:Math.max(0,(p.le||0)-5); if (!p.le) G.inj.delete(i); } G.C.forEach(c=>{ if (c.sus){ for (const i of c.sus) G.P[i].su=0; c.sus=null; } }); vagar(); if (G.jg) JG.virar();
  if (novoClube!=null){ tomarClube(novoClube); G.demitido=false; } else if (!livre){ if (G.eu.ct?.ate<G.ano) VD.assinar(1,G.eu.ct.w); JV.virar(); } G.pago=0; G.ren=null; const volta=D.ultra?UL.renascer():null;
  // garotos da base
  for (const c of G.C){ const n=c.sel||D.ultra?0:ri(3); for (let i=0;i<n&&c.e.length<36;i++){ const b=nivel(c.rep), o=clamp(c.rep-rr(9,20)+b*.8,40,76), pt=clamp(Math.round(o+rr(4,16)+b*1.4+(R()<.07?9:0)),45,95); novoJogador(c.i,[0,1,2,2,3,4,5,5,8,9,10,11,11][ri(13)],o,pt,16+ri(3)); } completar(c); if (c.sel) c.e.forEach(i=>{ if (!G.P[i].w) entrarNoMeu(G.P[i]); }); suja(c); forca(c); c.rep=c.rep*.55+c.r.f*.45; }
  G.apo=[]; G.C.forEach(c=>{ // enxuga elencos muito grandes
    if (D.ultra) return UL.enxugar(c);
    if (c.sel||c.e.length<=34) return; const s=c.e.map(i=>G.P[i]).sort((a,b)=>(a.o+(a.pt-a.o)*.4)-(b.o+(b.pt-b.o)*.4)); while (c.e.length>32&&s.length){ const p=s.shift(); if (p.p[0]===0||p.i===G.jg?.p) continue; mover(p,-1); } });
  mercadoIA(D.ultra?60:900); const cl=G._cl; delete G._cl; G.fimT=null; G.conv=null; novaTemporada(false,cl); if (G.jg||G.livre) OB.virar(); if (G.jg) return JG.novoAno(); if (G.livre) return msg('vaga','Temporada '+G.ano,'Você segue sem clube. Os clubes demitem mais a partir da sétima semana.'); orcar(); caixa(Math.round(Math.max(0,G.alvo*.13+valBase(meu().rep)*.6)),'Verba da diretoria para a temporada'); OB.virar(); const c=meu(); c.e.forEach(i=>{ const p=G.P[i]; p.en=100; p.su=0; p.am=0; p.mo=clamp((p.mo+72)/2,40,90); }); G.conf=clamp(G.conf*.5+32,25,85);
  if (veio.length&&novoClube==null) msg('contrato',veio.length>1?'Reforços de pré-contrato':G.P[veio[0]].n+' chegou de graça',`${veio.map(i=>G.P[i].n).join(', ')} já treina${veio.length>1?'m':''} com o elenco.`,veio.length>1?{ps:veio}:{p:veio[0]});
  msg('diretoria','Temporada '+G.ano,`Meta: ${G.meta.txt}. Verba disponível: ${dm(G.cx)}.`+(saiu.length&&novoClube==null?' Saíram: '+saiu.slice(0,8).join(', ')+'.':'')); if (D.ultra) UL.avisarVolta(volta); else msg('clube','Uniformes de '+G.ano,'O clube apresentou os uniformes da nova temporada.',{un:c.i}); if (novoClube==null) AQ.diz(['in'],{},2); }
const artilheiros=(l,n=10)=>l.c.flatMap(i=>G.C[i].e).map(i=>G.P[i]).filter(p=>p.g).sort((a,b)=>b.g-a.g||a.j-b.j).slice(0,n);
function melhorar(q){ if (q==='est') return !!OB.comecar('amp'); const e=G.estr, v=custo(q); if (G.cx<v||e[q]>=5) return false; caixa(-v,{ct:'Centro de treinamento',base:'Categorias de base',med:'Departamento médico'}[q]); e[q]++; return true; }
const custo=q=>{ const e=G.estr; return q==='est'?OB.custoAmp():Math.round(G.alvo*({ct:.13,med:.06}[q]||.1)*(1+e[q]*.45)/1e4)*1e4; };

function trocarClube(ci){ tomarClube(ci); G.demitido=false; G.conv=null; definirMeta(); VD.sortearDesafios(); VD.metasCopas(); const c=meu(); msg('diretoria','Bem-vindo '+art(c,'ao'),`O clube aposta em você para o resto da temporada. Meta: ${G.meta.txt}.`); }

// ---------- salvar / carregar ----------
// Cada coluna guarda a diferença para a base do jogo, que na maior parte é zero e comprime bem.
// Aposentado vira zero em tudo; o lugar dos que o jogo criou é reaproveitado um ano depois (vagos).
const EXTRA=['ins','prom','sai','cv','gas','jc','nn','ns','cq','bs','tj','fv','cm','dg','rl','pc','pl','bg','mc','mx'];
function exportar(){ if (naCopa()&&!G.car) return MU.exportar(); return SL.exportar(SL.com(SL.car(),exportarCar)); }
function exportarCar(){ const J=D.J, n0=J.length, P=G.P, meusE=G.livre&&!G.jg?[]:meu().e, meus=new Set(meusE), K={}, fora=p=>p.c===-2;
  K.pt=P.map((p,i)=>fora(p)?0:i<n0?p.pt-J[i][5]:p.pt); K.ce=P.map((p,i)=>p.ce-(i<n0?Math.max(J[i][7],2027):2000));
  K.c=P.map((p,i)=>i<n0&&p.c===J[i][8]?0:p.c+3); K.par=P.map((p,i)=>i<n0?(p.par===J[i][9]?0:p.par+2):p.par+1);
  for (const k of ['g','as','j']) K[k]=P.map(p=>fora(p)?0:p[k]); K.am=P.map(p=>fora(p)||meus.has(p.i)?0:p.am||0); K.o=P.map((p,i)=>fora(p)?0:Math.round((meus.has(i)?Math.round(p.o*1000)/1000:p.o)*10)-(i<n0?J[i][4]*10:0));
  const nb=P.filter(p=>p.y&&(p.i>=n0||!fora(p))), nv={i:[],n:[],na:[],p:[],by:[],ft:[]}, ex={}; let ant=0; for (const p of nb){ const f=fora(p); nv.i.push(p.i-ant); ant=p.i; nv.n.push(f||p.n===nomeDe(p.na,p.i,p.by)?0:p.n); nv.na.push(f?0:p.na); nv.p.push(f?5:p.p.length>1?p.p.join(' '):p.p[0]); nv.by.push(f?0:p.by-2000); nv.ft.push(f?0:p.ft); } meusE.forEach(i=>{ const p=P[i], z={}; for (const k of EXTRA) if (p[k]!=null) z[k]=p[k]; ex[i]=[p.w,p.en,p.mo,p.le||0,p.su||0,p.am||0,p.lst||0,Math.round(p.o*1000)/1000,...(Object.keys(z).length?[z]:[])]; });
  const pp={}; P.forEach((p,i)=>{ if (p.pp&&!fora(p)) pp[i]=p.p; }); const {P:_,C,L,_cl,inj,vagos,...r}=G;
  return JSON.stringify({r:{...r,_cl},K,nv,ex,pp,inj:[...inj].map(i=>[i,P[i].le||0]),C:C.map(c=>[c.l,c.fm,c.t,Math.round(c.rep*100)/100,c.en==null?-1:Math.round(c.en),c.ud||0,c.ban||0,...(c.sus?.size?[[...c.sus].map(i=>[i,P[i].su||0])]:[])]),L:L.map(l=>[l.c,l.ord,l.res]),n0,f:3}); }
function importar(s){ const x=JSON.parse(s); let J=D.J; if (x.modo==='copa') return void MU.importar(x); if (x.n0!==J.length){ const w=D.outro?.(x.n0); if (!w) throw new Error('versão antiga'); carregar(...w); J=D.J; } mundoBase(); const n0=x.n0, novo=x.f===3; G.C.forEach(c=>c.e=[]); if (novo){ const v=x.nv; let i=0; v.i.forEach((d,k)=>{ i+=d; const by=v.by[k]+2000; G.P[i]={i,n:v.n[k]||nomeDe(v.na[k],i,by),na:v.na[k],p:String(v.p[k]).split(' ').map(Number),by,ft:v.ft[k],y:1}; }); } else x.nv.forEach((v,k)=>G.P.push({i:n0+k,n:v[0],na:v[1],p:v[2].split(',').map(Number),by:v[3],ft:v[4],y:1}));
  const {P,C,L}=G, K=x.K; P.forEach((p,i)=>{ const b=i<n0?J[i]:null;
    if (novo){ p.c=b&&!K.c[i]?b[8]:K.c[i]-3; const f=p.c===-2; p.pt=b?b[5]+K.pt[i]:K.pt[i]; p.ce=(b?Math.max(b[7],2027):2000)+K.ce[i]; p.par=b?(K.par[i]?K.par[i]-2:b[9]):K.par[i]-1; p.g=K.g[i]; p.as=K.as[i]; p.j=K.j[i]; if (K.am[i]) p.am=K.am[i]; p.o=((b?b[4]*10:0)+K.o[i])/10; if (f) p.o=p.pt=0; }
    else { for (const k in K) p[k]=K[k][i]; p.o/=x.f||10; }
    if (p.c>=0) C[p.c].e.push(i); });
  Object.assign(G,x.r,{P,C,L}); FU.revisar(); if (D.ultra) for (const i in G.renas||{}) P[i].by=G.renas[i]; if (G.cal!==2&&!G.cups.every(k=>k.et)){ G.cups=CP.converter(G.cups); G.cups.forEach(k=>{ if (k.camp!=null) CP.guardar(k); }); }
  x.C.forEach((v,i)=>{ const c=C[i]; [c.l,c.fm,c.t,c.rep]=v; if (novo){ c.en=v[4]<0?null:v[4]; c.ud=v[5]; c.ban=v[6]; if (v[7]){ c.sus=new Set(); for (const [j,n] of v[7]){ P[j].su=n; c.sus.add(j); } } } }); L.forEach((l,i)=>{ [l.c,l.ord,l.res]=x.L[i]; l.res=l.res||[]; montarLiga(l); }); C[G.eu.c].sel=G.livre?0:1;
  G.inj=new Set(); for (const [i,n] of x.inj||[]) if (n>0){ P[i].le=n; G.inj.add(i); } for (const i in x.pp||{}){ P[i].p=x.pp[i]; P[i].pp=1; }
  for (const i in x.ex){ const p=P[i],v=x.ex[i]; [p.w,p.en,p.mo,p.le,p.su,p.am,p.lst]=v; if (v[7]!=null) p.o=v[7]; Object.assign(p,v[8]); } const velho=G.dia==null; garantirV2(); if (velho&&G.fase===1) G.dia=4; if (!G.fmv) esquemas(); vagar(); SL.importar(x);
  if (!novo){ if (G.ban&&G.ban.ate>150000) G.ban.ate=semAbs(Math.floor(G.ban.ate/100),G.ban.ate%100); G.msgs.forEach(m=>m.x=desdin(m.x)); G.not.forEach(n=>n[1]=desdin(n[1])); } }
// lugares livres na lista de jogadores: criados pelo jogo e aposentados há pelo menos um ano
function vagar(){ G.vagos=[]; for (let i=0;i<G.P.length;i++){ const p=G.P[i]; if (p.c===-2&&p.ce<G.ano&&!UL.lenda(p)) G.vagos.push(i); } if (!G.vagos.length) return; const s=new Set(G.vagos); for (const m of G.msgs){ if (s.has(m.p)) delete m.p; if (m.ps) m.ps=m.ps.filter(i=>!s.has(i)); } for (const q of ['vis','tb','hp','fora','opc','rev','hc','hs']) for (const i of G.vagos) if (G[q]) delete G[q][i]; if (G.fav) G.fav=G.fav.filter(i=>!s.has(i)); }

return {OB,TT,paraCopas,sigla,siglas,MS,JG,PW,nomeDe,PR,ME,PC,FU,AQ,dataCurta,MU,PX,SL,UL,AM,MH,conversar,falou,camisas,darCamisa,nomeCamisa,paisC,art,Art,naCopa,lugares,estadio,estadioBase,lugRef,fundado,lotacao,GR,VD,JV,NG,OUV:MC_OUV,SE,CLIMAS,climaTx,climaDe,decisivo,golDe,batedor,pares,laco,entrosamento,capitao,capReal,capDono,capTime,ehCap,faixa,minhaForca,euC,ficarLivre,pedirDemissao,semanasPos,posicoesNovas,treinarPos,taxaEmp,relatorioDe,xiDe,xg,poisson,dom,custoFixo,limiteCaixa,repasse,injetar,podeInjetar,comecou,fimJanela,val,bonus,teto,conhece,tx,dm,banTx,criterio,CRIT,terminarPenaltis,ouro,txProrroga,remanejar,energia,semAbs,diaAbs,dataTx,limAm,suspender,machucar,minutoCampo,lesaoCampo,passarDia,jogoHoje,data,diaJogo,dabs,ATR,atributos,PLANOS,INT,bancos,parcela,dividaTotal,pegarEmprestimo,quitacao,quitar,APL,aplicar,resgatar,NEGOC,custoNeg,rendaNeg,investirNeg,banido,responderEvento,multaDe,proporPrazo,fecharCompra,promessas,custoOlheiro,mandarOlheiro,trocarClube,agenda,POS,POSN,SETOR,FORM,MENT,ESTILO,W,JAN,FJ,UD,JO,CP,empatado,prorroga,iniciarProrrogacao,soma2,get D(){return D},get G(){return G},set G(v){G=v},carregar,preparar,assumir,meu,folha,valor,salario,idade,fit,disp,escalar,setores,forca,forcaJogo,ajeitar,reservas,tabela,ordemTab,posicao,vagas,jogoDoUsuario,criarPartida,temVar,realVar,marcaVar,get opVar(){return OPV},set opVar(v){OPV=[0,1,2].includes(+v)?+v:0},minuto,trocar,rodarFase,fimTemporada,virarAno,janela,pedida,interesse,pedidaSalario,proporClube,proporJogador,contratar,podeEmprestar,emprestar,dispensar,renovar,pedidaRenov,responderOferta,artilheiros,melhorar,custo,exportar,importar,din,hash,rankNoClube,clamp,capac,participa,semanaDe,nego,convites,venceu,jogoNaCopa};
})();
if (typeof module!=='undefined') module.exports=MC;
