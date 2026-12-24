// Vídeo do gol: os quadros do replay e o som viram um arquivo MP4, feito no próprio aparelho e sem enviar nada para fora.
// Onde o navegador sabe codificar vídeo, os quadros são feitos um a um, sem pressa, e o vídeo sai liso até em aparelho lento.
// Nos outros a tela é gravada enquanto o replay passa.
'use strict';
const FILME=(()=>{
const FPS=30, TAXA=48000, {min,max,round,floor,ceil,PI}=Math, F='Archivo,"Helvetica Neue",Arial,sans-serif';

// ---------- arquivo MP4 ----------
const letras=s=>[...s].map(c=>c.charCodeAt(0)), n16=v=>[v>>8&255,v&255], n32=v=>[v>>>24,v>>>16&255,v>>>8&255,v&255], zer=n=>new Array(n).fill(0);
// uma caixa: tamanho, nome e o que vai dentro
function cx(nome,...l){ const p=l.map(x=>x instanceof Uint8Array?x:new Uint8Array(x)), n=p.reduce((s,x)=>s+x.length,8), u=new Uint8Array(n); u.set(n32(n)); u.set(letras(nome),4); let i=8; for (const x of p){ u.set(x,i); i+=x.length; } return u; }
const MATRIZ=[...n32(65536),...zer(12),...n32(65536),...zer(12),...n32(0x40000000)];
// junta iguais seguidos: [[quantos, valor]]
const corre=l=>{ const r=[]; for (const v of l){ const u=r.at(-1); if (u&&u[1]===v) u[0]++; else r.push([1,v]); } return r; };
const tabela=(nome,l)=>{ const u=new Uint8Array(4+l.length*8); u.set(n32(l.length)); l.forEach(([a,b],i)=>{ u.set(n32(a),4+i*8); u.set(n32(b),8+i*8); }); return cx(nome,zer(4),u); };
const lista=l=>{ const u=new Uint8Array(l.length*4); l.forEach((v,i)=>u.set(n32(v),i*4)); return u; };
// as cores do vídeo como o codificador disse que gravou
const COR={p:{bt709:1,bt470bg:5,smpte170m:6},t:{bt709:1,smpte170m:6,'iec61966-2-1':13},m:{rgb:0,bt709:1,bt470bg:5,smpte170m:6}};
function amostra(t){ if (t.som){ const base=[...zer(6),...n16(1),...zer(8),...n16(2),...n16(16),...zer(4),...n32(TAXA*65536)], d=[...t.desc]; if (t.som==='opus') return cx('Opus',base,cx('dOps',[0,2,...n16(t.pula),...n32(TAXA),0,0,0]));
    const dec=[5,d.length,...d], conf=[4,13+dec.length,64,21,0,0,0,...n32(160000),...n32(128000),...dec], es=[3,3+conf.length+3,0,0,0,...conf,6,1,2]; return cx('mp4a',base,cx('esds',zer(4),es)); }
  const c=t.cores, k=c&&COR.p[c.primaries]!=null?[cx('colr',letras('nclx'),n16(COR.p[c.primaries]),n16(COR.t[c.transfer]??1),n16(COR.m[c.matrix]??1),[c.fullRange?128:0])]:[];
  return cx('avc1',[...zer(6),...n16(1),...zer(16),...n16(t.w),...n16(t.h),...n32(0x480000),...n32(0x480000),...zer(4),...n16(1),...zer(32),...n16(24),255,255],cx('avcC',t.desc),...k); }
// t: {id, w, h ou som, desc, esc: tiques por segundo, am: [{d: bytes, n: duração em tiques, k: quadro inteiro, c: atraso até aparecer}], bl: [[primeira amostra, quantas, posição]]}
function trilha(t){ const seg=t.am.reduce((s,a)=>s+a.n,0), dur=round(seg/t.esc*1000), ch=t.am.filter(a=>a.k).length; let fala=[]; const porBloco=[]; t.bl.forEach(([,n],i)=>{ if (n!==porBloco.at(-1)?.[1]) porBloco.push([i+1,n]); });
  if (t.am.some(a=>a.c)) fala=[tabela('ctts',corre(t.am.map(a=>a.c)))]; const sc=new Uint8Array(4+porBloco.length*12); sc.set(n32(porBloco.length)); porBloco.forEach(([i,n],k)=>sc.set([...n32(i),...n32(n),...n32(1)],4+k*12));
  const stbl=cx('stbl',cx('stsd',zer(4),n32(1),amostra(t)),tabela('stts',corre(t.am.map(a=>a.n))),...fala,...(ch<t.am.length?[cx('stss',zer(4),n32(ch),lista(t.am.flatMap((a,i)=>a.k?[i+1]:[])))]:[]),cx('stsc',zer(4),sc),cx('stsz',zer(8),n32(t.am.length),lista(t.am.map(a=>a.d.length))),cx('stco',zer(4),n32(t.bl.length),lista(t.bl.map(b=>b[2]))));
  return cx('trak',cx('tkhd',[0,0,0,3],zer(8),n32(t.id),zer(4),n32(dur),zer(8),zer(4),n16(t.som?256:0),zer(2),MATRIZ,n32((t.w||0)*65536),n32((t.h||0)*65536)),...(t.ini?[cx('edts',cx('elst',zer(4),n32(1),n32(dur),n32(t.ini),n32(65536)))]:[]),
    cx('mdia',cx('mdhd',zer(12),n32(t.esc),n32(seg),[0x55,0xc4,0,0]),cx('hdlr',zer(8),letras(t.som?'soun':'vide'),zer(12),letras(t.som?'som':'imagem'),[0]),cx('minf',t.som?cx('smhd',zer(8)):cx('vmhd',[0,0,0,1],zer(8)),cx('dinf',cx('dref',zer(4),n32(1),cx('url ',[0,0,0,1]))),stbl))); }
// imagem e som em blocos de meio segundo, um depois do outro, com o índice na frente: assim o vídeo já começa enquanto o arquivo chega
const utf=s=>new TextEncoder().encode(s), ficha=o=>{ const l=Object.entries(o||{}).filter(x=>x[1]); return l.length?[cx('udta',cx('meta',zer(4),cx('hdlr',zer(8),letras('mdirappl'),zer(9)),cx('ilst',...l.map(([k,v])=>cx('\xa9'+k,cx('data',n32(1),zer(4),utf(v)))))))]:[]; };
// txt: {nam: título, cmt: créditos}, que os programas mostram nas informações do arquivo
function mp4(ts,txt){ const ordem=[], pos=ts.map(()=>[0,0]); for (;;){ let feito=true; ts.forEach((t,k)=>{ const p=pos[k], a=p[0], alvo=(ordem.filter(o=>o[0]===k).length+1)*t.esc/2; while (p[0]<t.am.length&&(p[0]===a||p[1]+t.am[p[0]].n<=alvo)) p[1]+=t.am[p[0]++].n; if (p[0]>a){ ordem.push([k,a,p[0]-a]); feito=false; } }); if (feito) break; }
  const cab=cx('ftyp',letras('isom'),n32(512),letras('isomiso2avc1mp41')), dur=max(...ts.map(t=>t.am.reduce((s,a)=>s+a.n,0)/t.esc)), moov=()=>cx('moov',cx('mvhd',zer(12),n32(1000),n32(round(dur*1000)),n32(65536),n16(256),zer(10),MATRIZ,zer(24),n32(ts.length+1)),...ts.map(trilha),...ficha(txt));
  const poe=ini=>{ ts.forEach(t=>{ t.bl=[]; }); let i=ini; for (const [k,a,n] of ordem){ const t=ts[k]; t.bl.push([a,n,i]); for (let q=a;q<a+n;q++) i+=t.am[q].d.length; } return i; }; poe(0); const antes=cab.length+moov().length+8, fim=poe(antes);
  return new Blob([cab,moov(),new Uint8Array([...n32(fim-antes+8),...letras('mdat')]),...ordem.flatMap(([k,a,n])=>ts[k].am.slice(a,a+n).map(x=>x.d))],{type:'video/mp4'}); }

// ---------- codificadores ----------
const bytes=k=>{ const d=new Uint8Array(k.byteLength); k.copyTo(d); return d; }, copia=x=>x&&new Uint8Array(x.buffer?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x.slice(0));
async function qual(w,h){ if (typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined') return null; for (const codec of ['avc1.64001f','avc1.4d401f','avc1.42e01f']){ const c={codec,width:w,height:h,bitrate:5.5e6,framerate:FPS,avc:{format:'avc'}}; try{ if ((await VideoEncoder.isConfigSupported(c)).supported) return c; }catch{} } return null; }
async function codificaSom(b){ if (!b||typeof AudioEncoder==='undefined') return null; for (const [codec,som] of [['mp4a.40.2','aac'],['opus','opus']]) try{ const c={codec,sampleRate:TAXA,numberOfChannels:2,bitrate:128000}; if (!(await AudioEncoder.isConfigSupported(c)).supported) continue;
    const am=[]; let desc=null, erro=null; const e=new AudioEncoder({output:(k,m)=>{ desc=desc||copia(m?.decoderConfig?.description); am.push({d:bytes(k),n:som==='aac'?1024:round((k.duration||20000)*TAXA/1e6),k:1}); },error:x=>{ erro=x; }}); e.configure(c);
    for (let i=0;i<b.length;i+=4800){ const n=min(4800,b.length-i), f=new Float32Array(n*2); f.set(b.getChannelData(0).subarray(i,i+n)); f.set(b.getChannelData(b.numberOfChannels>1?1:0).subarray(i,i+n),n); const a=new AudioData({format:'f32-planar',sampleRate:TAXA,numberOfFrames:n,numberOfChannels:2,timestamp:round(i/TAXA*1e6),data:f}); e.encode(a); a.close(); }
    await e.flush(); e.close(); if (!erro&&am.length) return {som,am,esc:TAXA,desc:desc||new Uint8Array([0x11,0x90]),pula:som==='opus'&&desc?.length>11?desc[10]|desc[11]<<8:312}; }catch(x){ console.warn('som do vídeo',x); } return null; }
const TIPOS=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'], tipoVivo=()=>typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream?'':TIPOS.find(t=>MediaRecorder.isTypeSupported(t))||'';
const pode=()=>typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined'||!!tipoVivo();

// tela: onde cada quadro é composto. som: promessa da mistura pronta. vivo: grava enquanto passa
async function abre(tela,som,{vivo=false,txt}={}){ const cfg=vivo?null:await qual(tela.width,tela.height); if (!cfg) return aoVivo(tela,await som);
  const am=[]; let desc=null, cores=null, erro=null, n=0; const e=new VideoEncoder({output:(k,m)=>{ const c=m?.decoderConfig; if (c){ desc=desc||copia(c.description); cores=cores||c.colorSpace; } am.push({d:bytes(k),t:k.timestamp,k:k.type==='key'?1:0}); },error:x=>{ erro=x; }}); e.configure(cfg);
  return {vivo:false,tipo:'mp4',get fila(){ return e.encodeQueueSize; },get erro(){ return erro; },
    quadro(){ if (erro) throw erro; const f=new VideoFrame(tela,{timestamp:round(n*1e6/FPS),duration:round(1e6/FPS)}); e.encode(f,{keyFrame:n%60===0}); f.close(); n++; },
    async fim(){ await e.flush(); if (erro) throw erro; e.close(); const U=512, tq=t=>round(t*FPS/1e6)*U, atraso=max(0,...am.map((a,i)=>i*U-tq(a.t))); const v={id:1,w:tela.width,h:tela.height,esc:FPS*U,desc,cores,ini:atraso,am:am.map((a,i)=>({d:a.d,k:a.k,n:U,c:tq(a.t)+atraso-i*U}))}, s=await codificaSom(await som.catch(()=>null)); return mp4(s?[v,{id:2,...s}]:[v],txt); },
    para(){ try{ e.close(); }catch{} }}; }
function aoVivo(tela,b){ const tipo=tipoVivo(); if (!tipo) throw new Error('este navegador não grava vídeo'); const st=tela.captureStream(FPS); let f=null; if (b){ const {A}=SOM.canal(), d=A.createMediaStreamDestination(); f=A.createBufferSource(); f.buffer=b; f.connect(d); f.connect(A.destination); st.addTrack(d.stream.getAudioTracks()[0]); }
  const l=[], r=new MediaRecorder(st,{mimeType:tipo,videoBitsPerSecond:5.5e6}); let erro=null; r.ondataavailable=e=>{ if (e.data.size) l.push(e.data); }; r.onerror=e=>{ erro=e.error||new Error('gravação'); }; let foi=false;
  const solta=()=>{ try{ f?.stop(); }catch{} st.getTracks().forEach(t=>t.stop()); };
  return {vivo:true,tipo:tipo.includes('mp4')?'mp4':'webm',fila:0,get erro(){ return erro; },quadro(){ if (erro) throw erro; if (!foi){ foi=true; r.start(500); f?.start(); } },fim:()=>new Promise((ok,no)=>{ r.onstop=()=>{ solta(); erro?no(erro):ok(new Blob(l,{type:tipo.split(';')[0]})); }; r.stop(); }),para(){ try{ r.stop(); }catch{} solta(); }}; }

// ---------- o que vai por cima da imagem ----------
const dim=(x,y)=>x<y?[720,1280]:[1280,720], suave=t=>{ t=max(0,min(1,t)); return t*t*(3-2*t); }, lum=h=>{ const n=parseInt(h,16); return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255); };
const fonte=(g,p,h)=>{ g.font=`${p} ${h}px ${F}`; g.textBaseline='middle'; };
// escreve s em (x,y) e encolhe se passar de w. al: 0 à esquerda, .5 no meio
function linha(g,s,x,y,h,w,cor,p=800,al=0){ fonte(g,p,h); const m=g.measureText(s).width, k=min(1,w/m); g.save(); g.translate(x-m*k*al,y); g.scale(k,max(k,.8)); g.fillStyle=cor; g.textAlign='left'; g.fillText(s,0,h*.05); g.restore(); return m*k; }
function caixa(g,x,y,w,h,r,cor){ g.fillStyle=cor; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill(); }
async function brasao(c){ const f=CENAS.gente?.escudo(c); if (!f) return null; return new Promise(ok=>{ const i=new Image(), z=v=>ok(v?{im:i,f}:null); i.onload=()=>z(1); i.onerror=()=>z(0); setTimeout(()=>z(i.complete&&i.naturalWidth),2500); i.src=f.src||CENAS.gente.desenho(f.svg,f.larga?200:240,f.larga?136:274); }); }
function poeBrasao(g,e,x,y,h){ if (!e) return; const {im,f}=e; g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; if (f.n!=null){ const l=im.naturalWidth/f.cols; g.drawImage(im,f.n%f.cols*l,floor(f.n/f.cols)*l,l,l,x-h/2,y-h/2,h,h); } else { const W=im.naturalWidth||200, H=im.naturalHeight||228, k=min(h/H,h*1.1/W); g.drawImage(im,x-W*k/2,y-H*k/2,W*k,H*k); } }
// minuto, escudos, nomes e gols, como o placar do jogo. gol: 0 a 1 enquanto o número novo pisca
function placar(g,W,I,pl,gol){ const pe=g.canvas.height>W, x0=pe?28:36, y0=pe?64:32, H=pe?56:52, mx=pe?166:250, m=H*1.18; fonte(g,750,25); const n=I.nomes.map(s=>min(mx,g.measureText(s).width)), li=H*.94, w=m+n[0]+n[1]+li*2+H*2+44; caixa(g,x0,y0,w,H,8,'#0f1a15f0'); g.save(); g.beginPath(); g.roundRect?g.roundRect(x0,y0,w,H,8):g.rect(x0,y0,w,H); g.clip(); g.fillStyle='#ffd21f'; g.fillRect(x0,y0,m,H); linha(g,I.min,x0+m/2,y0+H/2,25,m-10,'#13211a',850,.5);
  let x=x0+m; const lado=i=>{ poeBrasao(g,I.br[i],x+li/2,y0+H/2,H*.7); linha(g,I.nomes[i],x+li,y0+H/2,25,mx,'#fff',750); x+=li+n[i]+14; }, num=i=>{ const novo=i===I.lado&&gol>0; g.fillStyle=novo?'#ffd21f':'#f3f6f3'; g.fillRect(x,y0,H,H); const k=novo?1+.35*(1-suave(gol)):1; linha(g,''+pl[i],x+H/2,y0+H/2,30*k,H,'#13211a',900,.5); x+=H; };
  lado(0); num(0); g.fillStyle='#0f1a15'; g.fillRect(x-1,y0,2,H); num(1); x+=8; lado(1); g.restore(); }
// quem marcou, na faixa amarela que entra da esquerda. u: 0 a 1 na entrada
function legenda(g,W,Hh,I,u){ const pe=Hh>W, e=1-(1-min(1,u))**3, mx=W-(pe?56:420); fonte(g,900,38); const a=g.measureText(I.titulo).width; fonte(g,600,26); const b=max(...I.linhas.map(s=>g.measureText(s).width)), w=min(mx,max(a,b)+52), h=64+I.linhas.length*36+14, x=(pe?28:36)-(1-e)*(w+80), y=Hh-(pe?150:36)-h; caixa(g,x,y,w,h,10,'#ffd21f'); linha(g,I.titulo,x+26,y+42,38,w-52,'#13211a',900); I.linhas.forEach((s,i)=>linha(g,s,x+26,y+82+i*36,26,w-52,'#13211a',600)); }
// uma faixa com as cores e o escudo do clube atravessa a tela na troca de cena. t: segundos desde a troca; entre -.05 e .05 a tela está toda coberta
const VIRA=.32; function faixa(g,W,H,I,t){ if (t<=-VIRA||t>=VIRA) return; const d=H*.3, L=W*2, k=t/VIRA, x=(W-L-d)/2+(W+L+d*2)/2*Math.sign(k)*Math.abs(k)**1.35, [a,b]=I.cores, corta=(x0,x1,c)=>{ g.fillStyle='#'+c; g.beginPath(); g.moveTo(x0+d,0); g.lineTo(x1+d,0); g.lineTo(x1,H); g.lineTo(x0,H); g.fill(); }; const w=W*.09; corta(x-w,x+L+w,b); corta(x,x+L,a); poeBrasao(g,I.br[I.lado],x+L/2+d/2,H/2,min(W,H)*.46); }
// nome, gols e nome numa linha, com os gols em quadros. al: 0 começa em x, .5 fica no meio dele
function linhaPlacar(g,I,x,y,h,w,claro,al){ const cx1=claro?'#13211a':'#fff', cx2=claro?'#fff':'#13211a'; fonte(g,750,h); const n=I.cheios.map(s=>g.measureText(s).width), q=h*1.32, v=h*.42, tot=n[0]+n[1]+q*2+v*2+h*.12, k=min(1,w/tot); g.save(); g.translate(x-tot*k*al,y); g.scale(k,k); linha(g,I.cheios[0],0,0,h,9e3,cx1,750); let i=n[0]+v; for (const s of [0,1]){ caixa(g,i,-q/2,q,q,h*.14,cx1); linha(g,''+I.depois[s],i+q/2,0,h*.96,q,cx2,900,.5); i+=q+(s?v:h*.12); } linha(g,I.cheios[1],i,0,h,9e3,cx1,750); g.restore(); }
// o cartão do fim: escudo, quem marcou e o placar daquele momento. u: 0 a 1 na entrada
function cartao(g,W,H,I,u){ const [a,b]=I.cores, tx=lum(a)>150?'#13211a':'#fff', pe=H>W, e=suave(u*1.6); g.fillStyle='#'+a; g.fillRect(0,0,W,H); g.save(); g.globalAlpha=.16; g.fillStyle='#'+b; for (let i=-3;i<9;i+=2){ const x=i*W*.17; g.beginPath(); g.moveTo(x+H*.35,0); g.lineTo(x+H*.35+W*.1,0); g.lineTo(x+W*.1,H); g.lineTo(x,H); g.fill(); } g.restore();
  const k=.9+.1*e; g.save(); g.globalAlpha=e; g.translate(W/2,H/2); g.scale(k,k); g.translate(-W/2,-H/2); const br=I.br[I.lado], claro=lum(a)>150;
  if (pe){ poeBrasao(g,br,W/2,H*.31,300); linha(g,I.nome,W/2,H*.505,86,W-90,tx,900,.5); linhaPlacar(g,I,W/2,H*.578,42,W-90,claro,.5); linha(g,I.quando,W/2,H*.628,28,W-90,tx,600,.5); linha(g,'Modo Carreira',W/2,H*.88,30,W-90,tx,850,.5); if (I.cred) linha(g,I.cred,W/2,H*.915,17,W-90,tx,500,.5); }
  else { const x=W*.41, w=W-x-70; poeBrasao(g,br,W*.225,H*.5,330); linha(g,I.nome,x,H*.4,96,w,tx,900); linhaPlacar(g,I,x,H*.54,46,w,claro,0); linha(g,I.quando,x,H*.632,30,w,tx,600); linha(g,'Modo Carreira',x,H*.8,30,w,tx,850); if (I.cred) linha(g,I.cred,W/2,H*.95,16,W-90,tx,500,.5); } g.restore(); }
// entrega o arquivo: a janela do visualizador, quando existe, ou o download comum. false se a pessoa desistiu
async function salva(b,nome){ try{ if (await self.NUVEM?.baixar?.(nome,b)) return true; }catch(e){ if (/cancel|abort|declin/i.test(e?.name+e?.message+e?.code)) return false; console.warn('vídeo',e); } const u=URL.createObjectURL(b), a=document.createElement('a'); a.href=u; a.download=nome; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); return true; }
return {FPS,VIRA,pode,vivo:()=>!!tipoVivo(),abre,salva,dim,brasao,poeBrasao,placar,legenda,faixa,cartao,_:{mp4,qual,codificaSom,tipoVivo}};
})();
if (typeof module!=='undefined') module.exports=FILME;
