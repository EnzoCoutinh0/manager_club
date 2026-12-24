// Servidor do jogo. Entrega os arquivos da pasta e liga os aparelhos para a partida contra um amigo.
//   node servidor.js [porta]
// Precisa só do Node 18 ou mais novo. A porta também pode vir da variável PORT, como os serviços de hospedagem fazem.
'use strict';
const http=require('http'), fs=require('fs'), path=require('path'), os=require('os'), zlib=require('zlib'), {createHash,randomBytes}=require('crypto');
const RAIZ=__dirname+path.sep, PORTA=+(process.argv[2]??process.env.PORT??8000);
const TIPOS={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',md:'text/plain; charset=utf-8',txt:'text/plain; charset=utf-8',webp:'image/webp',mp3:'audio/mpeg',opus:'application/octet-stream'};
const TEXTO=/^(html|js|css|json|md|txt)$/;

// ---------- arquivos ----------
// o texto vai comprimido e fica guardado na memória até o arquivo mudar
const prontos=new Map();
function arquivo(f,st,ext){ const marca=`"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`; let p=prontos.get(f); if (p?.marca===marca) return p;
  let d=fs.readFileSync(f); if (f===RAIZ+'index.html') d=Buffer.from(String(d).replace('<script ','<script src="sala.js"></script>\n<script ')); // sala.js só entra na página quando existe um servidor para ele falar
  p={marca,d,gz:TEXTO.test(ext)?zlib.gzipSync(d):null}; if (p.gz) prontos.set(f,p); return p; }
const srv=http.createServer((q,r)=>{ const nega=(c,h={})=>{ r.writeHead(c,h); r.end(); }; if (q.method!=='GET'&&q.method!=='HEAD') return nega(405,{allow:'GET, HEAD'});
  let v; try{ v=decodeURIComponent(q.url.split(/[?#]/)[0]); }catch{ return nega(400); } if (v.endsWith('/')) v+='index.html';
  const f=path.join(RAIZ,v), ext=path.extname(f).slice(1).toLowerCase(); if (!f.startsWith(RAIZ)||/[\\/]\./.test(v)||v.includes('\0')||!TIPOS[ext]) return nega(404);
  fs.stat(f,(e,st)=>{ if (e||!st.isFile()) return nega(404); let p; try{ p=arquivo(f,st,ext); }catch(e){ console.error(e.message); return nega(500); }
    const h={'content-type':TIPOS[ext],etag:p.marca,'cache-control':'no-cache','x-content-type-options':'nosniff'}; if (q.headers['if-none-match']===p.marca) return nega(304,h);
    const gz=p.gz&&/\bgzip\b/.test(q.headers['accept-encoding']||''), d=gz?p.gz:p.d; if (p.gz) h.vary='accept-encoding'; if (gz) h['content-encoding']='gzip'; h['content-length']=d.length; r.writeHead(200,h); r.end(q.method==='HEAD'?undefined:d); }); });

// ---------- sala ----------
// Cada aparelho manda o seu estado inteiro e recebe o dos outros. O servidor só repassa: quem confere o que chegou é a página de cada um.
// Por WebSocket vão: ["eu",código] para quem chega, [código,estado] quando alguém muda e [código,null] quando alguém sai.
const LOTA=64, MAIOR=4096, POR_SEGUNDO=150, gente=new Map();
const quadro=(op,d)=>{ const n=d.length, h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):null; if (!h){ const g=Buffer.alloc(10); g[0]=128|op; g[1]=127; g.writeBigUInt64BE(BigInt(n),2); return Buffer.concat([g,d]); } return Buffer.concat([h,d]); };
const recado=x=>quadro(1,Buffer.from(JSON.stringify(x)));
const paraOutros=(id,b)=>{ for (const [k,p] of gente) if (k!==id&&p.s.writableLength<1e6) p.s.write(b); };
srv.on('upgrade',(q,s)=>{ s.on('error',()=>{}); const k=q.headers['sec-websocket-key'], casa=[q.headers.host,q.headers['x-forwarded-host']]; let de=''; try{ de=new URL(q.headers.origin).host; }catch{}
  if (q.url!=='/sala'||!k||!casa.includes(de)||gente.size>=LOTA) return s.end('HTTP/1.1 403 Forbidden\r\nconnection: close\r\n\r\n');
  const id=randomBytes(9).toString('base64url'), p={s,visto:Date.now(),estado:null}; let buf=Buffer.alloc(0), parte=[], n=0, seg=0;
  s.setNoDelay(true); s.write(`HTTP/1.1 101 Switching Protocols\r\nupgrade: websocket\r\nconnection: Upgrade\r\nsec-websocket-accept: ${createHash('sha1').update(k+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`);
  s.write(recado(['eu',id])); for (const [k,o] of gente) if (o.estado) s.write(recado([k,o.estado])); gente.set(id,p);
  const sai=()=>{ if (!gente.delete(id)) return; paraOutros(id,recado([id,null])); s.destroy(); };
  const chegou=t=>{ const a=Date.now()/1000|0; if (a!==seg) seg=a,n=0; if (++n>POR_SEGUNDO) return sai(); let o; try{ o=JSON.parse(t); }catch{ return sai(); } if (!o||typeof o!=='object'||Array.isArray(o)) return sai(); p.estado=o; paraOutros(id,recado([id,o])); };
  s.on('data',d=>{ p.visto=Date.now(); buf=buf.length?Buffer.concat([buf,d]):d;
    while (buf.length>=2&&gente.has(id)){ const fim=buf[0]&128, op=buf[0]&15; let t=buf[1]&127, i=2; if (!(buf[1]&128)||t===127) return sai(); if (t===126){ if (buf.length<4) return; t=buf.readUInt16BE(2); i=4; } if (t>MAIOR) return sai(); if (buf.length<i+4+t) return;
      const m=buf.subarray(i,i+4), c=Buffer.from(buf.subarray(i+4,i+4+t)); for (let j=0;j<t;j++) c[j]^=m[j&3]; buf=buf.subarray(i+4+t);
      if (op===8){ s.write(quadro(8,c.subarray(0,2))); return sai(); } if (op===9) s.write(quadro(10,c)); else if (op===0||op===1){ parte.push(c); if (parte.reduce((a,b)=>a+b.length,0)>MAIOR) return sai(); if (fim){ chegou(String(Buffer.concat(parte))); parte=[]; } } else if (op!==10) return sai(); } });
  s.on('close',sai); s.on('end',sai); });
setInterval(()=>{ for (const p of [...gente.values()]) if (Date.now()-p.visto>20000) p.s.destroy(); else p.s.write(quadro(9,Buffer.alloc(0))); },6000).unref();

srv.on('error',e=>{ console.error(e.code==='EADDRINUSE'?`A porta ${PORTA} já está em uso. Tente outra: node servidor.js ${PORTA+1}`:e.message); process.exit(1); });
srv.listen(PORTA,()=>{ const pt=srv.address().port; console.log(`Neste computador: http://localhost:${pt}`); for (const l of Object.values(os.networkInterfaces())) for (const e of l) if (e.family==='IPv4'&&!e.internal) console.log(`No mesmo Wi-Fi:   http://${e.address}:${pt}`); });
