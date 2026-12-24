// Comemorações de gol: o gesto de cada jogador, para onde ele corre e onde os colegas ficam.
// O gesto famoso é de quem o criou. Os outros jogadores recebem um pelo nome, sempre o mesmo, dentro do que se fazia na época.
'use strict';
const COMEMORA=(()=>{
const {PI,sin,cos,min,max,abs,hypot,atan2}=Math, L=105,H=68,GY=34;
// quanto dura a festa antes de a bola voltar ao meio, em segundos. No treino é mais curta
const DURA=4.1, TREINO=2.6, FRENTE=PI/2;
// n: nome na tela. c: movimento enquanto corre. p: quando para, em segundos depois do gol; sem p, corre até o fim.
// g: os gestos em ordem, [movimento, segundos, altura do pulo]; o último fica até o fim. v: segundos de cada volta do movimento.
// lado: de lado para a câmera. giro: roda no ar. escorrega: metros por segundo que ainda desliza ao parar
const GESTO={
  bracos:{n:'Braços erguidos',c:'bracos'}, soco:{n:'Soco no ar',c:'soco'}, umBraco:{n:'Um braço erguido',c:'umBraco'}, aviao:{n:'Avião',c:'aviao'}, grito:{n:'Grito de emoção',c:'grito'}, ouvido:{n:'Mão no ouvido',c:'ouvido'},
  festa:{n:'Pulos',c:'bracos',p:1.35,g:[['festa',0,.28]],v:.7}, abertos:{n:'Braços abertos',c:'corrida',p:1.35,g:[['abertos']],v:1.8}, punho:{n:'Punho cerrado',c:'corrida',p:1.3,g:[['punho']],v:1.2}, apontaCeu:{n:'Dedos para o céu',c:'trote',p:1.25,g:[['apontaCeu']],v:1.6},
  joelhos:{n:'Desliza de joelhos',c:'bracos',p:1.3,g:[['joelhos']],escorrega:5.5}, beijo:{n:'Beijo para a torcida',c:'trote',p:1.25,g:[['beijo']],v:1.5}, coracao:{n:'Coração com as mãos',c:'corrida',p:1.3,g:[['coracao']],v:1.2}, peitoral:{n:'Bate no peito',c:'corrida',p:1.25,g:[['peitoral']],v:.7},
  danca:{n:'Dança',c:'trote',p:1.2,g:[['danca']],v:.85}, muque:{n:'Muque',c:'bracos',p:1.3,g:[['muque']],v:1.2}, cruza:{n:'Braços cruzados',c:'corrida',p:1.35,g:[['cruza']],v:3}, estatua:{n:'Estátua',c:'trote',p:1.1,g:[['estatua']],v:2.8}, reverencia:{n:'Reverência',c:'trote',p:1.3,g:[['reverencia']],v:1.7},
  siu:{n:'Pulo com giro',c:'umBraco',p:1.25,g:[['siuPulo',.72,.8],['siu']],giro:1}, zen:{n:'Meditação',c:'corrida',p:1.3,g:[['zen']],v:3}, ouvidos:{n:'Mãos nas orelhas',c:'trote',p:1.15,g:[['ouvidos']],v:1.9}, embala:{n:'Embala o bebê',c:'bracos',p:1.3,g:[['embala']],v:1.05},
  arco:{n:'Arco e flecha',c:'corrida',p:1.3,g:[['arco']],v:1.4}, tempora:{n:'Dedo na têmpora',c:'trote',p:1.15,g:[['tempora']],v:1.5}, frio:{n:'Com frio',c:'trote',p:1.15,g:[['frio']],v:.4}, mascara:{n:'Máscara',c:'corrida',p:1.25,g:[['mascara']],v:2}, mascara2:{n:'Mãos no rosto',c:'corrida',p:1.25,g:[['mascara2']],v:2},
  dedao:{n:'Dedo na boca',c:'dedao'}, pombo:{n:'Dança do pombo',c:'trote',p:1.15,g:[['pombo']],v:.62,lado:.8}, dab:{n:'Dab',c:'corrida',p:1.25,g:[['dab']],v:1.7}, robo:{n:'Robô',c:'trote',p:1.2,g:[['robo']],v:1.9}, boxe:{n:'Boxe',c:'corrida',p:1.2,g:[['boxe']],v:.6,lado:.9},
  mortal:{n:'Mortal',c:'corrida',p:1.15,g:[['mortal',.85,1.05],['mortal',.85,1.05],['abertos']],lado:.35,escorrega:4.5}, mergulho:{n:'Mergulho no gramado',c:'corrida',p:1.35,g:[['peixe',.8,.32],['deita']],escorrega:5.5}, sujud:{n:'Testa no gramado',c:'trote',p:1.15,g:[['sujud',1.9],['apontaCeu']],lado:.55},
  respeito:{n:'Sem comemorar',c:'trote',p:.95,g:[['desculpa',1.7],['respeito']],v:2.6}
};
// quem ficou conhecido por cada um. O ano de nascimento separa dois jogadores de mesmo nome
const DONO={ siu:'Cristiano Ronaldo', muque:'Gabigol,Gabriel Barbosa,Hulk,Mario Balotelli', cruza:'Kylian Mbappé,Robert Lewandowski', zen:'Erling Haaland', apontaCeu:'Lionel Messi,Kaká,Adriano,Frank Lampard', umBraco:'Alan Shearer,Johan Cruyff,Denis Law,George Best', punho:'Sócrates',
  soco:'Pelé,Zico,Diego Maradona,Eusébio', embala:'Bebeto', coracao:'Gareth Bale,Ángel Di María,Alexandre Pato', ouvidos:'Juan Román Riquelme,Memphis Depay', ouvido:'Luca Toni', beijo:'Raúl,Ahn Jung-hwan,Luis Suárez 1987', arco:'Edinson Cavani,Cuauhtémoc Blanco,Fernando Torres,Paulinho 2000', danca:'Vinícius Júnior,Neymar,Roger Milla,Antoine Griezmann,Ronaldinho,Robinho,Edmundo,Asamoah Gyan,James Rodríguez,Juan Cuadrado,Pablo Armero,Siphiwe Tshabalala,Lamine Yamal,Nico Williams,Lucas Paquetá',
  pombo:'Richarlison', peitoral:'Endrick', robo:'Peter Crouch', boxe:'Tim Cahill', sujud:'Mohamed Salah,Sadio Mané', frio:'Cole Palmer,Morgan Rogers', mascara:'Paulo Dybala', mascara2:'Viktor Gyökeres', dedao:'Francesco Totti', tempora:'Marcus Rashford', dab:'Paul Pogba', abertos:'Jude Bellingham,Zlatan Ibrahimović,Wayne Rooney,David Beckham,Romário',
  estatua:'Éric Cantona', grito:'Marco Tardelli,Filippo Inzaghi,Salvatore Schillaci,Fabio Grosso,Rivellino', mortal:'Miroslav Klose,Nani,Hugo Sánchez,Pierre-Emerick Aubameyang,Hernanes,Obafemi Martins,Julius Aghahowa', joelhos:'Thierry Henry,Didier Drogba,Ole Gunnar Solskjær,Steven Gerrard,Harry Kane,Emmanuel Adebayor,Jairzinho', aviao:'Careca,Vincenzo Montella,Ronaldo', mergulho:'Jürgen Klinsmann' };
const norma=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(), DELE=new Map(); for (const [g,l] of Object.entries(DONO)) for (const n of l.split(',')) DELE.set(norma(n),g);
// o que se via em cada época, com repetição para o que é mais comum
const ERAS=[[1972,'soco umBraco bracos bracos punho festa abertos umBraco soco'],[1992,'soco umBraco bracos punho festa abertos joelhos aviao grito apontaCeu bracos'],[Infinity,'joelhos abertos apontaCeu beijo coracao soco aviao punho bracos ouvido peitoral danca grito cruza umBraco festa joelhos abertos apontaCeu reverencia muque estatua']].map(([a,l])=>[a,l.split(' ')]);
let cara=null;
function de(p,ano=9999){ const x=p.id>=0&&cara?.(p.id)?.cm; if (GESTO[x]) return x; const q=typeof MC==='undefined'?null:MC.G?.P[p.id], n=norma(p.nome||''), d=DELE.get(n+' '+(p.by||q?.nr||q?.by||''))||DELE.get(n); if (d) return d; let h=7; for (const c of n) h=Math.imul(h,31)+c.charCodeAt(0)|0; const l=ERAS.find(e=>ano<e[0])[1]; return l[((h^h>>>13)>>>0)%l.length]; }

// ---------- a festa, passo a passo ----------
const dura=J=>J.tr?TREINO:DURA;
// quem fez: no jogo, o autor do gol; na disputa de pênaltis, quem bateu
const autor=J=>J.fase==='penfim'?J.penC:J.golP;
// decide uma vez por gol: o gesto, para onde quem marcou corre e quem chega perto. Perdendo por dois ou mais ninguém faz festa: é voltar logo
function festa(J){ const g=J.P[J.golP], F=J.fest; if (F&&F.g===J.golP&&F.n===J.M.g[0]+J.M.g[1]) return F; const c=typeof MC==='undefined'?null:MC.G.C[J.M.t[g.s].c], ano=c?.ka||c?.era||(typeof MC!=='undefined'&&MC.naCopa?.()?MC.G.ano:9999), falta=J.M.g[1-g.s]-J.M.g[g.s], frio=falta>1&&!J.tr, ex=!frio&&!J.tr&&!J.semEx&&typeof CARR!=='undefined'&&typeof MC!=='undefined'?CARR.sente(MC.G.P[g.id],J.M.t[1-g.s].c):null, k=frio?'':ex?'respeito':de(g,ano), d=J.dir[g.s], X=d>0?L:0;
  const y=min(H-5,g.y+11+g.y%4), x=g.x+max(-6,min(6,X-d*9-g.x)), l=J.P.map((p,i)=>[p.fora||p.gk||p.s!==g.s||i===J.golP?1e9:hypot(p.x-g.x,p.y-g.y),i]).filter(q=>q[0]<1e9).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  return J.fest={g:J.golP,n:J.M.g[0]+J.M.g[1],k,ex,G:GESTO[k]||null,x,y,l,t:0,frio}; }
// onde os colegas param em volta de quem marcou: atrás, para não esconder o rosto, e depois ao lado
const RODA=[[-1.5,-.95],[1.55,-.9],[-.45,-1.9],[1,-2.1],[-2.4,-1.9],[2.5,-2],[0,-3.2],[-1.9,-3.3],[2,-3.5]], JUNTO=[[-1.02,-.42],[1.04,-.4]];
// destino de cada um de quem marcou, em [x, y, pressa], ou nada para quem fica parado
function destino(J,p,i){ const F=festa(J), g=J.P[J.golP], t=J.golT; if (F.frio) return [L/2-J.dir[p.s]*(3+p.k),GY+(p.k%5-2)*5,i===J.golP?.9:.7]; if (i===J.golP){ if (!F.G.p) return [F.x+(F.x-g.x)*.4,F.y+3,.74]; return t<F.G.p?[F.x,F.y,.8]:null; }
  const r=F.l.indexOf(i); if (r<0||p.gk) return null; const q=F.G.p&&t>F.G.p+1.5&&JUNTO[r]||RODA[r]||RODA[8]; return [g.x+q[0]+g.vx*.2,g.y+q[1],r<2?1:.86]; }
// um passo da festa na simulação: ir e frear são do campo.js
function passo(J,dt,ir,frear){ const F=festa(J), t=J.golT, G=F.G; J.P.forEach((p,i)=>{ if (p.fora) return; const d=p.s===J.golS?destino(J,p,i):null; if (d) return ir(J,p,d[0],d[1],dt,d[2]); const eu=i===J.golP;
    if (eu&&G?.escorrega&&t<G.p+1.1){ const v=hypot(p.vx,p.vy)||1, q=max(0,G.escorrega*(1-(t-G.p)/1.1))/v; p.vx*=q; p.vy*=q; p.x+=p.vx*dt; p.y=min(H-1.2,p.y+p.vy*dt); return; }
    // adversário que ficou no meio da festa sai andando de perto, e só volta a parar quando está longe do grupo
    if (p.s!==J.golS&&!p.gk){ const g=J.P[J.golP], X=p.x-g.x, Y=p.y-g.y-1, m=hypot(X,Y)||1; if (m<4.6) return ir(J,p,p.x+X/m*4,max(2,min(H-2,p.y+Y/m*4-1)),dt,.46); }
    frear(p,dt); if (p.s===J.golS){ const a=eu?FRENTE:atan2(J.P[J.golP].y+1.5-p.y,J.P[J.golP].x-p.x), m=min(1,dt*9); p.fx+=(cos(a)-p.fx)*m; p.fy+=(sin(a)-p.fy)*m; } }); }
// o gesto u segundos depois de parar: [movimento, momento, direção, altura do pulo]
function gesto(G,u){ const l=G.g||[[G.c]], b=FRENTE+(G.lado||0); for (let k=0;;k++){ const [m,d,z=0]=l[k]; if (d&&u<d) return [m,min(.999,u/d),G.giro?b-2*PI*(1-u/d):b,z*max(0,sin(u/d*PI))]; if (k===l.length-1){ const q=u/(G.v||1.4); return [m,q%1,b,z*abs(sin(q*PI))]; } u-=d; } }
// o que quem marcou está fazendo agora, no formato de acao() da cena. r: o momento da passada. v: a velocidade
function quadro(J,p,r,v,ang){ if (J.fase==='penfim') return v>1?['bracos',r,ang,0]:['festa',J.t*1.4%1,FRENTE,abs(sin(J.t*7))*.25]; const F=festa(J), G=F.G, t=J.golT; if (!G) return t<.5||v<1?['parado',0,ang,0]:['corrida',r,ang,0]; if (t<.42) return ['bracos',r,ang,0];
  if (!F.t&&(G.p?t>=G.p||t>.8&&v<.9:t>1&&v<.9)) F.t=t; return F.t?gesto(G,t-F.t):[G.c,r,ang,0]; }
// os colegas chegam de braços erguidos, pulam em volta e os dois primeiros abraçam quem marcou
function colega(J,i,r,v,ang,q){ if (v>1.5) return ['bracos',r,ang,0]; const F=J.fase==='gol'&&J.fest, k=F?F.l.indexOf(i):-1; if (F?.t&&k>=0&&k<2&&J.golT>F.t+1.7&&F.G.p) return ['abraco',q,FRENTE,0,k===1]; return ['festa',q,ang,abs(sin(q*2*PI))*.3]; }
// os momentos do gesto que ainda vem, para a cena desenhar antes da hora
const vem=J=>{ const G=J.fest?.G; return G?.p?Array.from({length:75},(_,k)=>gesto(G,k/30)):[]; };
return {GESTO,DONO,DURA,dura,de,festa,gesto,autor,passo,quadro,colega,vem,set cara(f){ cara=f; }};
})();
if (typeof module!=='undefined') module.exports=COMEMORA;
