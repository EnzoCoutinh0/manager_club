// Análise da partida: de onde saíram os chutes, por onde cada um andou, quem passou para quem e quem mandou no jogo.
// A parte dos dados não usa DOM e roda também no Node. Tudo fica em M.an, na direção do ataque de cada time (x de 0 a 105, y de 0 a 68).
'use strict';
const ANALISE=(()=>{
const L=105, H=68, GY=34, NX=15, NY=10, BL=5;
const novo=()=>({c:[],d:[],k:{},p:{},r:{}}), de=M=>M.an||(M.an=novo());
// a chance de gol de um chute dali. Conta tirada de milhares de chutes do próprio jogo: distância, ângulo aberto para o gol, cabeça e marcação
function chance(a,b,o={}){ if (o.pen) return .78; const d=Math.hypot(L-a,b-GY), g=Math.abs(Math.atan2(b-GY+3.66,L-a)-Math.atan2(b-GY-3.66,L-a)); const z=2.44-.196*d+.2*g-(o.cab?1.2:0)-(o.ap?.34:0)-(o.fal?.3:0); return Math.min(.95,Math.max(.01,1/(1+Math.exp(-z)))); }
// res: 0 para fora, 1 defendido, 2 gol, 3 na trave, 4 travado. tp: 0 com o pé, 1 de cabeça, 2 de falta, 3 de pênalti
const chute=(M,s,id,a,b,xg,tp=0,res=0)=>{ const l=de(M).c; l.push([s,M.min,id,Math.round(a*10)/10,Math.round(b*10)/10,Math.round(xg*100),res,tp]); return l.length-1; };
const deu=(M,s,res)=>{ const l=M.an?.c; for (let i=(l?.length||0)-1;i>=0;i--) if (l[i][0]===s){ if (!l[i][6]) l[i][6]=res; return; } };
const passe=(M,a,b)=>{ const r=de(M).r, k=a+'>'+b; r[k]=(r[k]||0)+1; };
// peso de cada momento para "quem mandou": ter a bola conta pouco, ter a bola perto da área conta muito
const tempo=(M,s,v)=>{ const d=de(M).d, k=Math.floor(Math.max(0,M.min-1)/BL); while (d.length<=k) d.push([0,0]); d[k][s]+=v; };
function anda(M,id,a,b){ const n=de(M), g=n.k[id]=n.k[id]||new Array(NX*NY).fill(0), p=n.p[id]=n.p[id]||[0,0,0]; g[Math.min(NY-1,Math.max(0,Math.floor(b/H*NY)))*NX+Math.min(NX-1,Math.max(0,Math.floor(a/L*NX)))]++; p[0]+=a; p[1]+=b; p[2]++; }
// um chute na partida sem campo: procura um lugar de onde a chance seja parecida com a que o motor sorteou
function sorteia(R,alvo,q){ let m=null, e=9; const cab=q===11&&R()<.24||q===2&&R()<.8, lado=q===9||q===6||q===1?1:q===10||q===7||q===3?-1:0; for (let i=0;i<26;i++){ const a=L-3-Math.pow(R(),1.3)*(cab?11:29), b=GY+(R()+R()-1)*(cab?9:21)+lado*R()*7, ap=R()<.4, x=chance(a,b,{cab,ap}), v=Math.abs(Math.log(x/alvo)); if (v<e){ e=v; m=[a,b,cab?1:0]; } } return m; }
const somaXg=(M,s)=>(M.an?.c||[]).filter(c=>c[0]===s).reduce((t,c)=>t+c[5]/100,0);
return {L,H,NX,NY,BL,novo,de,chance,chute,deu,passe,tempo,anda,sorteia,somaXg};
})();
if (typeof module!=='undefined') module.exports=ANALISE;
