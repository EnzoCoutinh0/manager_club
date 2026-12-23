// Treino guiado: uma lição por vez, conferida pelo que a pessoa faz em campo. Sem DOM, roda também no Node.
// campo.js anota em J.tr.ev o que aconteceu; aqui cada lição prepara o campo e decide quando está cumprida.
'use strict';
const TREINO=(()=>{
const C=CAMPO, {L,GY}=C;
// n: nome; k: texto para o teclado; d: texto para o toque (o que está entre colchetes vira tecla ou botão);
// k3 e d3: o texto quando a cobrança tem a câmera atrás de quem bate; b: botão que brilha no celular; pre: arruma o campo; ok: diz se a lição foi cumprida
const segura=(t,sim,dt,s)=>{ if (sim) t.v+=dt; return t.v>s; };
const LICOES=[
 {n:'Correr',k:'Corra com [W] [A] [S] [D] ou com as setas.',d:'Use o direcional para correr.',b:'pad',pre:t=>t.com(L/2-14,GY),ok:(t,ev,dt)=>segura(t,t.J.ent.x||t.J.ent.y,dt,1.4)},
 {n:'Arrancar',k:'Segure [Shift] enquanto corre. Cansa mais.',d:'Segure [Correr] e use o direcional. Cansa mais.',b:'cor',pre:t=>t.com(L/2-22,GY),ok:(t,ev,dt)=>segura(t,t.J.ent.cor&&(t.J.ent.x||t.J.ent.y),dt,1.1)},
 {n:'Passe',k:'Aponte para um colega e aperte [J].',d:'Aponte para um colega e toque em [Passe].',b:'passe',pre:t=>t.com(L/2-10,GY),ok:(t,ev)=>{ if (ev.includes('passe')) t.v=1; return t.v&&ev.includes('recebeu'); }},
 {n:'Tabela',k:'Segure [Shift] e passe com [J]: quem passou sai correndo para receber de volta.',d:'Segure [Correr] e toque em [Passe]: quem passou sai correndo para receber de volta.',b:'cor',pre:t=>t.com(L/2+2,GY+5),ok:(t,ev)=>{ if (ev.includes('passe')&&t.J.ent.cor) t.v=1; return t.v&&ev.includes('recebeu'); }},
 {n:'Drible',k:'Chegue perto do rival e aperte [Espaço] para passar por ele. A direção escolhe o drible.',d:'Chegue perto do rival e toque em [Drible] para passar por ele. A direção escolhe o drible.',b:'drible',pre:t=>t.marcado(L/2+8,GY-4),ok:(t,ev)=>ev.includes('drible')},
 {n:'Enfiada',k:'Aperte [I] para lançar a bola na frente de um colega.',d:'Toque em [Enfiada] para lançar a bola na frente de um colega.',b:'enfiada',pre:t=>t.com(L/2+4,GY-6),ok:(t,ev)=>ev.includes('enfiada')},
 {n:'Cruzamento',k:'Você está na ponta. Aperte [L] para jogar a bola na área.',d:'Você está na ponta. Toque em [Cruzar] para jogar a bola na área.',b:'cruzamento',pre:t=>t.com(L-17,7),ok:(t,ev)=>ev.includes('cruzamento')},
 {n:'Chute',k:'Segure [K] e solte. Quanto mais tempo, mais forte.',d:'Segure [Chute] e solte. Quanto mais tempo, mais forte.',b:'chute',pre:t=>t.com(L-21,GY+3),ok:(t,ev)=>ev.includes('chute')},
 {n:'Gol',k:'Agora faça um gol. [W] e [S] escolhem o canto do chute.',d:'Agora faça um gol. O direcional escolhe o canto do chute.',b:'chute',pre:t=>t.com(L-Math.max(11,24-t.nt*4),GY-4),ok:(t,ev)=>ev.includes('gol')},
 {n:'Pênalti',k3:'Mire com [W] [A] [S] [D] ou com o mouse e segure [K] para dar força.',d3:'Arraste para mirar e segure [Chute] para dar força.',k:'Escolha o canto com [W] ou [S] e segure [K].',d:'Escolha o canto com o direcional e segure [Chute].',b:'chute',pre:t=>t.penalti(),ok:(t,ev)=>ev.includes('chute')},
 {n:'Falta',k3:'Mire por cima da barreira e segure [K]. Sem soltar, puxe [A] ou [D] para dar efeito.',d3:'Arraste para mirar por cima da barreira e segure [Chute]. Sem soltar, puxe o direcional para dar efeito.',k:'Escolha o canto com [W] ou [S] e segure [K]. Um toque rápido passa por baixo da barreira.',d:'Escolha o canto com o direcional e segure [Chute]. Um toque rápido passa por baixo da barreira.',b:'chute',pre:t=>t.falta(),ok:(t,ev)=>ev.includes('chute')},
 {n:'Goleiro',k:'Seu goleiro está com a bola. Aponte para um colega e aperte [J]. O [K] lança longe.',d:'Seu goleiro está com a bola. Aponte para um colega e toque em [Passe]. [Lançar] manda longe.',b:'passe',pre:t=>t.goleiro(),ok:(t,ev)=>{ if (ev.includes('passe')) t.v=1; return t.v&&ev.includes('recebeu'); }},
 {n:'Trocar de jogador',k:'O rival tem a bola. Aperte [Espaço] para controlar outro jogador.',d:'O rival tem a bola. Toque em [Trocar] para controlar outro jogador.',b:'passe',pre:t=>t.rival(true),ok:(t,ev)=>ev.includes('troca')},
 {n:'Tirar a bola',k:'Chegue perto do rival e dê o bote com [J]. O carrinho é no [K].',d:'Chegue perto do rival e toque em [Bote].',b:'chute',pre:t=>t.rival(false),ok:(t,ev)=>ev.includes('roubou')}];
const LIVRE='Ataque contra a defesa. Marcou ou perdeu, a bola volta para você.';

// J: o jogo do campo. aviso(t): chamado quando muda o que a tela mostra
function criar(J,aviso,livre){ const h=J.hum, r=1-h, eu=J.M.t[h], ele=J.M.t[r], xi=[eu.xi.slice(),ele.xi.slice()], setor=(t,k)=>MC.SETOR[MC.FORM[t.fm][k][0]];
  // nt: quantas vezes a lição da vez já voltou ao ponto de partida (o gol começa mais perto a cada tentativa)
  const t={J,n:0,nt:0,v:0,ok:0,rz:0,par:0,fim:false,total:LICOES.length,licao:()=>LICOES[t.n],LIVRE};
  const monta=(meus,deles)=>{ eu.xi=xi[0].map((id,k)=>meus(k)?id:-1); ele.xi=xi[1].map((id,k)=>deles(k)?id:-1); for (const id of eu.xi) if (id>=0) eu.en[id]=100; C.sincronizar(J); };
  const melhor=(s,nota)=>{ let b=-1,bv=-1e9; J.P.forEach((p,i)=>{ if (p.s!==s||p.fora||p.gk) return; const v=nota(p); if (v>bv){ bv=v; b=i; } }); return b; };
  // seu time inteiro contra o goleiro (e contra a defesa, no treino livre), com a bola no pé de quem joga mais perto do ponto
  t.com=(x,y,def)=>{ if (J.dir[h]<0) x=L-x; monta(()=>true,k=>!k||def&&setor(ele,k)===1); C.arruma(J,x,y,h); C.entrega(J,melhor(h,p=>(p.sec===3?14:0)-Math.hypot(p.x-x,p.y-y)),x,y); };
  t.penalti=()=>{ monta(()=>true,k=>!k); C.arruma(J); C.batida(J,'penalti',h); };
  // um rival só, parado na frente de quem tem a bola
  t.marcado=(x,y)=>{ const zg=xi[1].findIndex((id,k)=>setor(ele,k)===1), d=J.dir[h]; if (d<0) x=L-x; monta(()=>true,k=>!k||k===zg); C.arruma(J,x,y,h); C.entrega(J,melhor(h,p=>(p.sec===3?14:0)+p.dri*.2-Math.hypot(p.x-x,p.y-y)),x,y); const q=J.P.find(p=>p.s===r&&p.k===zg); q.x=x+d*6; q.y=y; q.fx=-d; q.fy=0; };
  t.falta=()=>{ J.tr.barra=1; monta(()=>true,()=>true); C.arruma(J,J.dir[h]>0?L-22:22,GY,h); C.batida(J,'falta',h,21,GY+6); };
  // seu goleiro com a bola na mão e os atacantes do rival por perto
  t.goleiro=()=>{ monta(()=>true,k=>!k||setor(ele,k)===3); const x=J.dir[h]>0?8:L-8; C.arruma(J,x,GY,h); C.entrega(J,J.P.findIndex(p=>p.s===h&&p.gk&&!p.fora),x,GY); };
  // rival com a bola: contra o seu time todo, para trocar de jogador; só com um zagueiro seu, para tirar a bola
  t.rival=todos=>{ const at=xi[1].length-1, zg=xi[0].findIndex((id,k)=>setor(eu,k)===1), x=J.dir[r]<0?L*.62:L*.38; monta(k=>!k||todos||k===zg,k=>!k||k===at); C.arruma(J,x,GY,r); C.entrega(J,J.P.findIndex(p=>p.s===r&&p.k===at),x,GY); const m=todos?melhor(h,p=>Math.hypot(p.x-x,p.y-GY)):J.P.findIndex(p=>p.s===h&&p.k===zg), q=J.P[m]; if (!todos){ q.x=x+J.dir[r]*13; q.y=GY+3; } J.ctl=m; };
  const prepara=()=>{ t.rz=t.par=0; t.nt++; J.tr.ev.length=0; J.tr.livre=t.fim; J.tr.barra=0; if (t.fim) t.com(L*.6,GY,true); else LICOES[t.n].pre(t); };
  const abre=()=>{ t.v=t.ok=0; t.nt=-1; t.fim=t.n>=LICOES.length; prepara(); t.novo=true; aviso(t); t.novo=false; };
  t.pula=()=>{ if (!t.fim){ t.n++; abre(); } }; t.volta=()=>{ t.n=0; abre(); };
  t.passo=dt=>{ const ev=J.tr.ev.splice(0), B=J.B; if (t.ok){ if ((t.ok-=dt)<=0){ t.n++; abre(); } return; }
    if (!t.fim&&LICOES[t.n].ok(t,ev,dt)){ t.ok=ev.includes('gol')?3.4:1.7; return aviso(t); }
    // bola perdida ou parada longe de todos: um instante para ver o lance e tudo volta ao ponto de partida
    if (ev.includes('volta')) return prepara(); if (ev.includes('perdeu')&&!t.rz) t.rz=1.2; if (t.rz&&(t.rz-=dt)<=0) return prepara();
    if (J.fase==='jogo'&&B.own<0&&Math.hypot(B.vx,B.vy)<.4){ if ((t.par+=dt)>4) prepara(); } else t.par=0; };
  if (livre) t.n=LICOES.length; abre(); return t; }
return {criar,LICOES};
})();
if (typeof module!=='undefined') module.exports=TREINO;
