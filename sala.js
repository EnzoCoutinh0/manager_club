// Liga os aparelhos quando o jogo é aberto pelo servidor.js: cada um manda o seu estado por WebSocket e recebe o dos outros.
// É o transporte que rede.js pede em NUVEM.sala(): presence, peers, onPeers e connected.
'use strict';
self.NUVEM={conectar:async()=>null,
convite:`<p>A outra pessoa abre o mesmo endereço, <b>${/^(localhost|127\.|\[::1\])/.test(location.hostname)?'que aparece no terminal como “No mesmo Wi-Fi”':location.origin}</b>, e entra em Contra um amigo ao mesmo tempo que você.</p>`,
sala:()=>new Promise(pronto=>{ const todos=new Map(), ouv=new Set(); let ws=null, id='', meu={}, lista=Object.freeze([]), aviso=0, envio=0, vez=0, aberto=false;
  const mudou=()=>{ lista=Object.freeze([...todos.values()]); aviso||=setTimeout(()=>{ aviso=0; for (const f of [...ouv]) f({peers:lista}); },8); };
  const poe=(quem,p)=>{ if (p) todos.set(quem,Object.freeze({peer:quem,isMe:quem===id,sameTab:quem===id,kind:'viewer',presence:Object.freeze(p),updatedAt:Date.now()})); else todos.delete(quem); mudou(); };
  const manda=()=>{ envio=0; if (aberto) ws.send(JSON.stringify(meu)); };
  const liga=()=>{ ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/sala`); ws.onmessage=e=>{ const [quem,p]=JSON.parse(e.data); if (quem!=='eu') return poe(quem,p); id=p; aberto=true; vez=0; todos.clear(); poe(id,meu); manda(); pronto?.({presence,peers:()=>lista,onPeers:f=>{ ouv.add(f); mudou(); return ()=>ouv.delete(f); },connected:()=>aberto}); pronto=null; };
    // caiu: tenta de novo, cada vez esperando um pouco mais, até 4 s. Se nem a primeira ligação deu certo, não há servidor de sala aqui
    ws.onclose=()=>{ aberto=false; if (pronto){ pronto(null); pronto=null; return; } setTimeout(liga,Math.min(4000,400*2**vez++)); }; };
  async function presence(o){ const n={...meu}; for (const [k,v] of Object.entries(o)) if (v===null) delete n[k]; else n[k]=v; if (new TextEncoder().encode(JSON.stringify(n)).length>4096) throw Object.assign(Error('estado grande demais'),{code:'invalid_argument'}); meu=n; if (id) poe(id,meu); envio||=setTimeout(manda,33); }
  liga(); })};
