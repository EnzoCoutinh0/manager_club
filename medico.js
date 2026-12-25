// Departamento médico: diagnóstico, prazo de volta, tratamento e risco de lesão de cada jogador do seu elenco.
'use strict';
const MEDICO = x => {
const {R,ri,pick,clamp,idade,msg,caixa,dm,art,semAbs}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i];
const mil=v=>Math.round(v/1e3)*1e3, sem_=n=>`${n} semana${n===1?'':'s'}`;
// [nome, parte do corpo, mínimo e máximo de semanas, quantas vezes aparece, chance de sentir de novo ao apressar a volta]
const LES=[
 ['Pancada no tornozelo','tornozelo',1,1,5,.1],['Contusão na coxa','coxa',1,1,5,.12],['Dores no joelho','joelho',1,2,3,.2],['Dores nas costas','costas',1,2,2,.2],
 ['Estiramento na coxa','coxa',2,3,9,.32],['Distensão na panturrilha','panturrilha',2,4,6,.3],['Entorse no tornozelo','tornozelo',3,6,7,.22],['Lesão muscular na coxa','coxa',4,7,8,.38],
 ['Pubalgia','quadril',4,9,3,.32],['Luxação no ombro','ombro',5,10,1.5,.2],['Lesão no ligamento do joelho','joelho',6,11,4,.25],['Lesão no menisco','joelho',6,12,3,.25],
 ['Fratura no pé','pe',8,16,2,.18],['Fratura na perna','canela',14,24,.7,.16],['Ruptura do tendão de Aquiles','tornozelo',20,32,.7,.22],['Ruptura do ligamento cruzado do joelho','joelho',24,34,1.4,.25]];
const NIVEL=['Baixo','Médio','Alto'];
const nivel=()=>G().estr?.med??2;
// quantas semanas: a maior parte é curta e uma em cada setenta é grave
const sorteio=()=>R()<.014?20+ri(14):Math.min(16,Math.max(1,Math.round((1+Math.floor(-Math.log(1-R())*3.9))*(1-(nivel()-2)*.05))));
// o diagnóstico que combina com o prazo. Goleiro machuca mais o ombro
function diagnostico(p,n){ const l=LES.map((d,k)=>[k,n>=d[2]&&n<=d[3]?d[4]*(d[1]==='ombro'&&p.p[0]===0?6:1):0]).filter(z=>z[1]); if (!l.length) return LES.findIndex(d=>d[3]>=n); let r=R()*l.reduce((s,z)=>s+z[1],0); for (const [k,w] of l){ r-=w; if (r<=0) return k; } return l[0][0]; }
const volta=p=>x.dataCurta(semAbs()+p.le);
// dias que faltam para a volta, que acontece sempre na virada da semana
const dias=(p,le=p.le)=>le*7-(G().dia||0), prazo=d=>d<14?`${d} dia${d===1?'':'s'}`:sem_(Math.round(d/7)), falta=p=>{ const d=dias(p); return d<2?'amanhã':'daqui a '+prazo(d); };

// ---------- risco ----------
// 1 é o risco normal de um titular descansado. Conta energia, idade, volta recente, lesões seguidas e o trabalho do departamento
function risco(p,en=p.en??100){ const g=G(), a=idade(p)-(p.p[0]===0?4:0); let v=en>=85?.85:en>=70?1:en>=55?1.5:2.3; if (a>=30) v*=1+(a-29)*.07; if (p.rl&&semAbs()<p.rl[0]) v*=p.rl[1]; v*=1+Math.min(.6,(g.med?.n?.[p.i]||0)*.2); return v*(x.gramado?.()||1)*x.PR.protege()*(1-(nivel()-2)*.08)*(1-x.dom('fisico')*.06)*(p.p[0]===0?.55:1); }
const faixa=v=>v<1.2?0:v<2?1:2;
// chance, em porcento, de sair machucado de uma partida inteira
const chance=p=>Math.max(1,Math.round(1.15*risco(p)));
function motivos(p){ const o=[], a=idade(p)-(p.p[0]===0?4:0), en=p.en??100, n=G().med?.n?.[p.i]||0; if (p.rl&&semAbs()<p.rl[0]) o.push(p.rl[1]>2?'voltou antes da hora':'voltou de lesão há pouco'); if (en<70) o.push(`está com ${Math.round(en)}% de energia`); if (n>1) o.push(`${n} lesões no último ano`); if (a>=32) o.push(`tem ${idade(p)} anos`); return o; }
// quem sente a lesão em campo: soma do risco do time e sorteio com peso
const medio=t=>{ let s=0,n=0; t.xi.forEach(i=>{ if (i>=0){ s+=risco(P(i),t.en[i]); n++; } }); return n?s/n:1; };
function quem(t,ks){ const w=ks.map(k=>risco(P(t.xi[k]),t.en[t.xi[k]])), s=w.reduce((a,b)=>a+b,0); let r=R()*s; for (let i=0;i<ks.length;i++){ r-=w[i]; if (r<=0) return ks[i]; } return ks[0]; }

// ---------- lesão, tratamento e volta ----------
const garantir=()=>{ const g=G(); g.med=g.med||{n:{},sem:0}; if (g.estr&&g.estr.med==null) g.estr.med=clamp(Math.round(((g.estr.ct||2)+(g.estr.base||2))/2),1,5); };
function ferir(p,n=sorteio(),onde){ garantir(); const g=G(), k=diagnostico(p,n), d=LES[k]; p.le=n+((g.dia||0)>4?1:0); p.dg={k,t:p.le,s:semAbs(),tr:n>=3?null:0}; delete p.rl; g.med.n[p.i]=(g.med.n[p.i]||0)+1; const tit=g.tat?.xi?.includes(p.i);
  msg('medico',`${p.n}: ${d[0].toLowerCase()}`,`${onde?onde+' ':''}Fica fora por ${n>1?'cerca de ':''}${prazo(dias(p))} e volta em ${volta(p)}.${n>=3?' Escolha o tratamento.':tit?' Volta ao time quando se recuperar.':''}`,{p:p.i,...(n>=3?{ev:'med',pare:1}:{})}); if (n>=6&&x.rankNoClube(p)<8) x.torcida(['le'],{j:p.n,n},1); }
const custoClinica=p=>mil(Math.max(5e3,G().alvo*.0011*Math.min(16,p.dg?.t||p.le)));
// 0 no clube, 1 volta mais cedo com risco de sentir de novo, 2 clínica paga
const TRAT=['Tratar no clube','Apressar a volta','Clínica especializada'];
const ganho=(p,t)=>Math.max(1,Math.round(p.le*(t===1?.62:.8)));
const podeTratar=p=>!!p.le&&!!p.dg&&p.dg.tr==null&&p.le>=2;
function tratar(p,t){ if (!podeTratar(p)) return ''; const g=G(); if (t===2){ const v=custoClinica(p); if (g.cx<v) return 'O caixa não cobre a clínica.'; caixa(-v,'Clínica: '+p.n); } p.dg.tr=t; if (t) p.le=ganho(p,t); g.msgs.forEach(m=>{ if (m.ev==='med'&&m.p===p.i) m.ok=1; });
  return t===1?`${p.n} deve voltar em ${volta(p)}, mas pode sentir de novo.`:t===2?`${p.n} vai para a clínica e deve voltar em ${volta(p)}.`:`${p.n} segue o tratamento normal e volta em ${volta(p)}.`; }
// toda semana: menos um no prazo de cada um. Quem volta fica alguns jogos com mais risco
function semana(){ garantir(); const g=G(); for (const i of meu().e){ const p=P(i); if (!(p.le>0)) continue; g.med.sem++; if (p.dg&&p.dg.tr==null&&semAbs()-p.dg.s>=1) p.dg.tr=0; if (--p.le) continue; const d=p.dg&&LES[p.dg.k], t=p.dg?.tr||0, longa=(p.dg?.t||1)>=3; delete p.dg; p.en=Math.min(p.en??100,longa?82:92); if (d&&longa) p.rl=[semAbs()+(t===1?6:4),t===1?1+d[5]*7:t===2?1.2:1.5]; if (longa) msg('medico',`${p.n} está liberado`,t===1?'Voltou antes do prazo. Nas próximas 6 semanas o risco de sentir de novo é maior.':'Terminou a recuperação e já pode jogar.',{p:i}); } }
// entre uma temporada e outra passam cinco semanas: só as lesões longas continuam
function virar(){ garantir(); const g=G(); g.med.sem=0; for (const i in g.med.n){ g.med.n[i]=Math.floor(g.med.n[i]/2); if (!g.med.n[i]) delete g.med.n[i]; } for (const i of meu().e){ const p=P(i); p.le=Math.max(0,(p.le||0)-5); if (!p.le) delete p.dg; delete p.rl; } }
const machucados=()=>meu().e.map(P).filter(p=>p.le).sort((a,b)=>a.le-b.le);
// quem corre mais risco entre os que podem jogar
const emRisco=(n=6)=>meu().e.map(P).filter(p=>!p.le).map(p=>[p,risco(p)]).filter(z=>faixa(z[1])>0).sort((a,b)=>b[1]-a[1]).slice(0,n).map(z=>z[0]);
return {LES,NIVEL,TRAT,nivel,sorteio,diagnostico,risco,faixa,chance,motivos,medio,quem,ferir,custoClinica,ganho,podeTratar,tratar,semana,virar,garantir,machucados,emRisco,volta,dias,prazo,falta};
};
if (typeof module!=='undefined') module.exports=MEDICO;
