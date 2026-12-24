// Câmera da TV em três dimensões: a partida inteira vista da cabine, a festa do gol de perto e o replay de outros ângulos.
// Segue o mesmo ponto do campo que a câmera desenhada de jogar.js, por isso os comandos e as distâncias são os mesmos nas duas.
'use strict';
const TV3=(()=>{
const {L,H,GY,cl}=CAMPO, {cos,sin,tan,atan,atan2,hypot,min,max,abs,exp,PI}=Math;
const CHAVE='modoc:visual', calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// '3d' ou 'pixel', se a pessoa escolheu; 'lento' quando este aparelho não deu conta; vazio vale 3D
const guarda=()=>{ try{ return localStorage.getItem(CHAVE)||''; }catch{ return ''; } }, opcao=()=>{ const v=guarda(); return v==='pixel'||v==='lento'?'pixel':'3d'; };
const grava=v=>{ try{ v?localStorage.setItem(CHAVE,v):localStorage.removeItem(CHAVE); }catch{} };
let x=null, f='', t=0, plano='', V=null, seta=null, tr=0, vt=0;

// ---------- quando entra e quando sai ----------
// ctx: J(), cam(): centro da tela no campo, larg(): metros de campo na largura, autor(): quem marcou e se já faz o gesto, rep(): o replay,
// abre(): quanto da apresentação já passou, arb(): o árbitro com o cartão na mão, dedo(): se há botões na tela, sozinho(): o jogador da carreira, lento(): avisa que voltou ao desenho, marcas(c)
function abre(arena,ctx){ fecha(); x=ctx; const d=document.createElement('div'); d.className='olh'; d.innerHTML='<i class="olb" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 9-14 9z"/></svg></i>'; arena.append(d); seta={d,b:d.firstChild,arena}; }
function fecha(){ seta?.d.remove(); PALCO.base=false; x=seta=V=null; f=plano=''; t=0; }
// aparelho sem placa de vídeo, ou lento demais, fica com a câmera desenhada
const cabe=()=>!!x&&opcao()==='3d'&&PALCO.da&&(x.vitrine?PALCO.custa<34:guarda()==='3d'||!PALCO.fraco);
function pesa(){ if (guarda()==='3d'&&!x?.vitrine) return; grava('lento'); x?.lento?.(); }
function quadro(dt){ if (!x) return; t+=dt; if (f==='on'){ if (cabe()) return; f=''; PALCO.base=false; if (!COBRANCA.on&&!OLHOS.on) x.centra(); seta.b.hidden=true; seta.arena.classList.remove('perto'); return; }
  if (!cabe()){ if (f==='escuro'){ PALCO.escuro(false); f=''; } return; } if (f===''){ if (PALCO.quente){ if (COBRANCA.on||OLHOS.on) return entra(); f='escuro'; t=0; PALCO.escuro(true); } } else if (t>.18){ PALCO.escuro(false); entra(); } }
function entra(){ f='on'; plano=''; V=null; PALCO.base=true; }

// ---------- onde a câmera fica ----------
const junta=(a,b,k)=>a+(b-a)*k, mira=(c,X,Y,Z)=>{ const h=hypot(X-c.x,Y-c.y); return Object.assign(c,{th:atan2(Y-c.y,X-c.x),fi:atan2(Z-c.z,h)}); };
// da cabine: corre junto com a bola, do lado de baixo do campo. As placas e a arquibancada desse lado não aparecem, para não taparem o jogo.
// A imagem para alguns metros depois da linha de cá; no celular um pouco mais, para a bola não ficar debaixo dos botões
function cabine(gx,gy,la,as){ const pe=as<1, c={x:L/2+(gx-L/2)*.9,y:GY+(pe?34:43)+(gy-GY)*.5,z:pe?34:19.5}; mira(c,gx,gy,0); const d=hypot(gx-c.x,gy-c.y,c.z); c.fov=2*atan(la*.86/2/d/as); c.fi=max(c.fi,c.fov/2-atan2(c.z,c.y-H-(!x?.dedo()?4.5:pe?17:9))); return c; }
// o ponto (X,Y) do campo aparece na imagem da câmera c, longe dos quadros e dos botões?
const passo=(a,b,v)=>{ const k=cl((v-a)/(b-a),0,1); return k*k*(3-2*k); };
function dentro(c,X,Y,as){ const e=(X-c.x)*cos(c.th)+(Y-c.y)*sin(c.th), z=.8-c.z, k=e*cos(c.fi)+z*sin(c.fi), s=k*tan(c.fov/2), u=((Y-c.y)*cos(c.th)-(X-c.x)*sin(c.th))/s/as, v=(z*cos(c.fi)-e*sin(c.fi))/s, d=x.dedo(); if (k<1||v>(d&&as>1?.22:.82)) return false;
  if (as<1) return abs(u)<.86&&v>(d?-.4:-.84); return d?v>-.8&&u<junta(.88,.3,passo(.25,-.1,v))&&u>-junta(.88,.6,passo(-.2,-.45,v)):v>-.88&&u>-.88&&u<junta(.88,.56,passo(-.3,-.52,v)); }
// a bola nunca sai da imagem. Na carreira de jogador vale ele, nem que a bola saia. Com dois no mesmo aparelho a câmera abre um pouco para caberem os dois
// bola na ponta, perto da linha de fundo: a câmera abre e cede para o lado do gol, para se ver a área
function segue(J,g,as,dt){ const f=cl((abs(J.B.x-L/2)-30)/14,0,1)*cl((abs(J.B.y-GY)-13)/12,0,1); V.be=junta(V.be??f,f,1-exp(-dt*2.6)); g={x:g.x+(J.B.x>L/2?1:-1)*V.be*(as>1&&x.dedo()?9:2),y:junta(g.y,GY,V.be*(J.B.y>GY?.5:.3))}; const abre=1+V.be*(as<1?.12:x.dedo()?.36:.14); if (J.h2){ const l=[J.P[J.ctl],J.P[J.h2.ctl]].filter(q=>q&&!q.fora); let s=1; for (;s<1.4;s+=.05){ const q=cabine(g.x,g.y,V.la*s*abre,as); if (l.every(o=>dentro(q,o.x,o.y,as))) break; } V.ab=junta(V.ab||1,s,1-exp(-dt*2)); }
  const p=x.sozinho()||J.B, no=k=>cabine(junta(g.x,p.x,k),junta(g.y,p.y,k),V.la*(V.ab||1)*abre,as), c=no(0); if (dentro(c,p.x,p.y,as)) return c; let a=0,b=1; for (let i=0;i<9;i++){ const m=(a+b)/2; if (dentro(no(m),p.x,p.y,as)) b=m; else a=m; } return no(b); }
// a festa: de frente para quem marcou, na altura do peito, andando junto. No gesto ela chega
function festa(a,dt,as){ const p=a.p, pe=as<1, q=V.g=junta(V.g??0,a.gesto?1:0,1-exp(-dt*4.5)), d=junta(pe?10.5:8.6,pe?6.4:4.7,q), al=PI/2-cl((p.x-L/2)/L,-.5,.5)*.9+(calmo?0:sin(t*.35)*.1), k=V.x==null?1:1-exp(-dt*6);
  const X=cl(p.x+cos(al)*d,-4.4,L+4.4), Y=min(H+3.2,p.y+sin(al)*d); V.x=junta(V.x??X,X,k); V.y=junta(V.y??Y,Y,k); V.px=junta(V.px??p.x,p.x,1-exp(-dt*9)); V.py=junta(V.py??p.y,p.y,1-exp(-dt*9)); const c={x:V.x,y:V.y,z:junta(1.9,1.5,q)}; mira(c,V.px,V.py,junta(1.05,1.12,q)); c.fov=pe?.86:.58; return c; }
// o replay: primeiro por trás do ataque, do alto; perto do fim o corte para um dos ângulos do gol
const FIM=2.5; function replay(r,B,dt,as){ const pe=as<1, X=r.l?L:0, d=r.l?1:-1, k=1-exp(-dt*7), foca=(z,m=0)=>{ V.x=junta(V.x??B.x,B.x+d*m,V.x==null?1:k); V.y=junta(V.y??B.y,B.y,V.y==null?1:k); V.z=junta(V.z??z,max(z,B.z*.7),V.z==null?1:k); };
  if (r.fim-r.t>FIM){ foca(.6,5); const c={x:cl(V.x-d*24,-6,L+6),y:GY+(V.y-GY)*.62,z:8.4}; mira(c,V.x,V.y,.4); c.fov=pe?1.1:.62; return c; } foca(.9);
  const s=B.y>GY?1:-1, c=[()=>({x:X+d*7.6,y:GY+(V.y-GY)*.1,z:3.9}),()=>({x:X-d*12.5,y:-2.7,z:2}),()=>({x:X+d*4.7,y:GY-(V.lado??=s)*13.5,z:2.7})][r.n%3](); mira(c,V.x,V.y,V.z); const D=hypot(V.x-c.x,V.y-c.y); c.fov=cl((pe?17:9.5)/D,pe?.7:.42,pe?1.25:.86); return c; }
// a vista aérea: a câmera dá a volta por fora do estádio, sobe e chega perto até mostrar a festa lá dentro. e: as medidas dele (arena3.js); k de 0 a 1
function aerea(v,as){ const e=v.e, k=calmo?.9:v.k*v.k*(3-2*v.k), S=max(e.casca.hx,e.casca.hy*1.25)+e.casca.D, pe=as<1, s=v.s&1?1:-1, a=PI/2+s*junta(1,.34,k), R=S*junta(2.5,1.5,k)*(pe?1.12:1), X=L/2, Y=H/2, c={x:X+cos(a)*R,y:Y+sin(a)*R,z:e.Zt+S*junta(.36,1.16,k)}; mira(c,X,Y-junta(0,e.casca.hy*.5+20,k),junta(e.Zt*.55,-S*.12,k)-(pe?S*.1:0)); c.fov=pe?.98:junta(.62,.56,k); return c; }
// a apresentação: a grua desce do alto do estádio enquanto as escalações estão na tela
function grua(k,as){ const e=calmo?1:1-(1-k)**2.2, c={x:junta(16,L/2-7,e),y:junta(H-6,H+4,e),z:junta(27,15,e)}; mira(c,junta(L*.7,L/2+2,e),junta(-6,8,e),junta(9,3.5,e)-(as<1?13:0)); c.fov=as<1?1.1:.78; return c; }
// o cartão: o árbitro de frente, do lado de onde vem a luz
function cartao(g,as,J){ const d=as<1?6.6:5.4; if ((V.n=(V.n||0)+1)<5){ const na=a=>J.P.filter(p=>{ if (p.fora) return false; const u=(p.x-g.x)*cos(a)+(p.y-g.y)*sin(a), w=(p.y-g.y)*cos(a)-(p.x-g.x)*sin(a); return u>-.4&&u<d+1&&abs(w)<1.3; }).length; V.al=[.42,-.42,.85,-.85].map(k=>g.ang+k).reduce((m,a)=>na(a)<na(m)?a:m); } const al=V.al, c={x:g.x+cos(al)*d,y:min(H+3,g.y+sin(al)*d),z:1.75}; mira(c,g.x,g.y,1.42); c.fov=as<1?.8:.52; return c; }
// o apito final: a câmera da cabine recua e sobe
function fim(g,la,as,dt){ V.f=min(1,(V.f??0)+dt/3.4); const e=calmo?0:V.f*V.f*(3-2*V.f), c=cabine(junta(g.x,L/2,e),junta(g.y,GY-6,e),la*(1+e*.5),as); c.z+=e*4; c.fi-=e*.03; return c; }
// a tela de abertura: a partida ao fundo vista de quatro lugares, um depois do outro. No computador o jogo fica à direita, porque o menu cobre a esquerda
const TROCA=13; function vitrine(J,dt,as,gol){ const B=J.B, largo=PALCO.w>820; vt+=dt; const n=gol?'festa':'v'+(vt/TROCA%4|0); PALCO.escuro(!gol&&vt%TROCA>TROCA-.24); if (n!==plano){ plano=n; V={}; } V.t=(V.t||0)+dt; const k=V.x==null?1:1-exp(-dt*1.9); V.x=junta(V.x??B.x,B.x,k); V.y=junta(V.y??B.y,B.y,k); let c; const g=x.cam();
  if (gol){ c=festa(gol,dt,as); if (largo) c.fov*=1.5; } else if (n==='v0') c=cabine(g.x,g.y,x.larg()*.74,as); else if (n==='v1'){ c={x:L/2+(V.x-L/2)*.82,y:H+2.7,z:2.3}; mira(c,V.x,min(V.y,H-9),1.1); c.fov=.5; } else if (n==='v2'){ V.l??=B.x>L/2?1:-1; c={x:V.l>0?L+6:-6,y:GY+(V.y-GY)*.3,z:7.2}; mira(c,V.l>0?min(V.x,L-14):max(V.x,14),V.y,.6); c.fov=.74; } else { const a=1.1+V.t*.055; c={x:L/2+cos(a)*37,y:GY+sin(a)*25,z:12.5}; mira(c,L/2,GY,1.5); c.fov=.8; }
  if (largo){ c.th-=atan(.34*tan(c.fov/2)*as); c.fi-=atan(max(0,1-min(1,innerHeight/PALCO.h)*1.04)*tan(c.fov/2)); } else c.fi-=c.fov*.1; return c; }
function camera(J,dt){ const as=PALCO.w/max(1,PALCO.h); if (x.vitrine) return vitrine(J,dt,as,x.autor()); const r=x.rep(), v0=x.voo?.(), k=v0?null:x.abre(), a=r||v0||k!=null?null:x.autor(), b=r||a||v0||k!=null?null:x.arb(), n=r?(r.fim-r.t>FIM?'r1':'r2')+r.n:v0?'voo':k!=null?'abre':a?'festa':b?'cartao':J.fase==='fim'?'fim':'jogo'; if (n!==plano){ plano=n; V={}; } const g=x.cam(); V.la=V.la==null?x.larg():junta(V.la,x.larg(),1-exp(-dt*6));
  return r?replay(r,J.B,dt,as):v0?aerea(v0,as):k!=null?grua(k,as):a?festa(a,dt,as):b?cartao(b,as,J):n==='fim'?fim(g,V.la,as,dt):segue(J,g,as,dt); }

// ---------- quadro ----------
// carreira de jogador: bola fora da tela, uma seta na borda mostra o lado
function borda(J,c){ const v=x.sozinho()&&plano==='jogo'; let fora=false; if (v){ const [u,w,k]=VISAO.ponto(J.B.x,J.B.y,J.B.z); fora=k<.2||u<.01||u>.99||w>1.04; seta.b.classList.toggle('esq',u<.5); } seta.b.hidden=!fora; }
// de perto, um adversário parado entre a câmera e quem marcou não aparece; companheiro só some se estiver colado na câmera
function livra(c){ if (plano!=='festa'&&plano!=='cartao') return null; const a=plano==='festa'?x.autor()?.p:x.arb(); if (!a) return null; const X=cos(c.th), Y=sin(c.th), D=(a.x-c.x)*X+(a.y-c.y)*Y; return p=>{ if (p===a) return false; const u=(p.x-c.x)*X+(p.y-c.y)*Y; return u<(plano==='festa'&&p.s===a.s?1.7:D-.8)&&abs((p.y-c.y)*X-(p.x-c.x)*Y)<1+max(0,u)*.7; }; }
function desenha(J,dt){ if (!x||!PALCO.w) return false; const c=camera(J,dt), m=plano==='jogo'?x.marcas(c):null; if (tr>.3&&plano==='jogo'){ c.x+=(Math.random()-.5)*tr*.09; c.z+=(Math.random()-.5)*tr*.09; } seta.arena.classList.toggle('perto',plano==='festa'||plano==='cartao'); const r=PALCO.desenha(dt,c,{...(m||plano==='fim'||plano==='v0'?{semSul:1,marcas:m?.chao,porCima:m?.cima,bolao:cl(hypot(J.B.x-c.x,J.B.y-c.y)/30,1,1.5)}:{some:livra(c),cine:1}),...(plano==='voo'?{fora:1}:{}),...x.filme?.()}); borda(J,c); return r; }
return {CHAVE,pesa,salta(s){ vt=s; },abre,fecha,quadro,desenha,cabine,get on(){ return f==='on'; },get vem(){ return cabe(); },get plano(){ return plano; },set treme(v){ tr=v; },get opcao(){ return opcao(); },set opcao(v){ grava(v); }};
})();
if (typeof module!=='undefined') module.exports=TV3;
