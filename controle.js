// Controle de videogame, por fio ou Bluetooth. Não há o que configurar: o navegador só mostra o controle depois do primeiro botão apertado.
// Embaixo passa, à direita chuta, à esquerda cruza e em cima enfia, como nos jogos de futebol. Fora da partida e nas janelas abertas por cima dela, quem lê o controle é o navega.js.
'use strict';
const CONTROLE=(()=>{
const {hypot,min}=Math, BT=[[0,'passe'],[1,'chute'],[2,'cruzamento'],[3,'enfiada'],[4,'troca']], ZONA=.24, CHAVE='modoc:vibra';
const novo=()=>({b:{},x:0,y:0,cor:0,fx:0,fy:0,sol:1});
let est=[novo(),novo()], nome='', ps=false, dono=[[],[]];
const zona=(x,y)=>{ const m=hypot(x,y); return m<ZONA?[0,0]:[x/m*min(1,(m-ZONA)/.68),y/m*min(1,(m-ZONA)/.68)]; };
// só vale o controle com os botões na ordem padrão. Navegador antigo ou página sem permissão fica sem controle
function lista(){ try{ return [...(navigator.getGamepads?.()||[])].filter(g=>g?.connected&&g.mapping==='standard'&&g.buttons.length>9); }catch{ return []; } }
// uma vez por quadro. x: {acao(a,desce,lado), pausa, volta, camera, dentro(), vira(gx,gy), dois, parado, chegou}
// dois jogadores: com dois controles, um para cada; com um só, ele é de quem joga à direita e o teclado é do outro
function passo(x){ const l=lista(); if (!l.length){ if (nome){ nome=''; solta(); } return; } if (nome!==l[0].id){ nome=l[0].id; ps=/054c|sony|playstation|dualsense|dualshock/i.test(nome); x.chegou(); }
  dono=x.dois?l.length>1?[[l[0]],[l[1]]]:[[],[l[0]]]:[l,[]];
  dono.forEach((g,s)=>{ if (!g.length) return; const E=est[s], ap=i=>g.some(p=>p.buttons[i]?.pressed), muda=i=>{ const v=ap(i); if (v===!!E.b[i]) return 0; E.b[i]=v; return v?1:-1; }, eixo=i=>{ for (const p of g){ const r=zona(p.axes[i]||0,p.axes[i+1]||0); if (r[0]||r[1]) return r; } return [0,0]; };
    if (x.parado){ const v=muda(9)>0; E.x=E.y=E.cor=0; E.par=1; if (v) x.volta(); return; }
    // o botão que fechou o menu não vira passe nem chute
    if (E.par){ E.par=0; for (const i of [0,1,2,3,4,8,9]) E.b[i]=ap(i); }
    if (muda(9)>0) return x.pausa(); if (muda(8)>0) x.camera();
    const cx=(ap(15)?1:0)-(ap(14)?1:0), cy=(ap(13)?1:0)-(ap(12)?1:0); [E.x,E.y]=cx||cy?[cx,cy]:eixo(0); E.cor=ap(7)||ap(5)?1:0;
    // o direcional da direita vira a cabeça na primeira pessoa e, na câmera da TV, dribla para o lado em que foi empurrado
    const [gx,gy]=eixo(2), m=hypot(gx,gy); if (!s&&x.dentro()){ x.vira(gx,gy); E.sol=0; } else if (m>.7&&E.sol){ E.sol=0; E.fx=gx/m; E.fy=gy/m; x.acao('troca',true,s); x.acao('troca',false,s); E.fx=E.fy=0; } else if (m<.3) E.sol=1;
    for (const [i,a] of BT){ const v=muda(i); if (v) x.acao(a,v>0,s); } }); }
// soma o controle ao que veio do teclado e do toque
function soma(e,s){ const E=est[s]; if (E.fx||E.fy){ e.x=E.fx; e.y=E.fy; return; } e.x+=E.x; e.y+=E.y; e.cor=e.cor||!!E.cor; }
// larga os direcionais, sem esquecer os botões que continuam apertados
const solta=()=>est.forEach(E=>{ E.x=E.y=E.cor=E.fx=E.fy=0; });
const vibra=()=>{ try{ return localStorage.getItem(CHAVE)!=='0'; }catch{ return true; } }, dedo=matchMedia('(pointer:coarse)').matches;
// s: de quem é o controle. f: motor forte, m: motor leve. No celular é o aparelho que vibra
function treme(s,ms,f,m=f){ if (!vibra()) return; for (const g of dono[s]||[]) try{ g.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:f,weakMagnitude:m})?.catch?.(()=>{}); }catch{} if (dedo&&!s&&!dono[0].length) try{ navigator.vibrate?.(ms*.5|0); }catch{} }
const nomes=()=>ps?{p:'✕',c:'○',z:'□',e:'△',d:'L1',u:'R1',r:'R2',s:'Options',v:'Create'}:{p:'A',c:'B',z:'X',e:'Y',d:'LB',u:'RB',r:'RT',s:'Menu',v:'View'};
const tabela=()=>{ const n=nomes(); return [['Direcional esquerdo','Correr'],[n.r,'Arrancada'],[n.p,'Passe. Sem a bola: dar o bote'],[n.c,'Chute: segure para dar força. Sem a bola: carrinho'],[n.e,'Enfiada'],[n.z,'Cruzamento ou lançamento'],[n.d,'Drible. Sem a bola: trocar de jogador'],['Direcional direito','Drible para o lado empurrado. Na primeira pessoa, virar a cabeça'],[n.v,'Trocar a câmera'],[n.s,'Pausar']]; }, menus=()=>{ const n=nomes(); return `Nos menus, o direcional anda pelos botões, ${n.p} escolhe, ${n.c} volta, ${n.d} e ${n.u} trocam de aba e ${n.s} avança os dias.`; };
return {lista,menus,passo,soma,solta,treme,nomes,tabela,get on(){ return !!lista().length; },get vibra(){ return vibra(); },set vibra(v){ try{ v?localStorage.removeItem(CHAVE):localStorage.setItem(CHAVE,'0'); }catch{} },get pode(){ return dedo?'vibrate' in navigator:!!lista().length; }};
})();
if (typeof module!=='undefined') module.exports=CONTROLE;
