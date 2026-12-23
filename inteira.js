// Tela cheia e tela acesa. A tela cheia só começa num toque ou clique da pessoa, então entra quando a partida é aberta.
// Enquanto a bola rola o aparelho não apaga a tela. Onde o navegador não oferece uma das duas, o jogo segue sem ela.
'use strict';
const INTEIRA=(()=>{
const CHAVE='modoc:cheia', MODOS=['','jogo','sempre'], da=()=>!!document.fullscreenEnabled;
const opcao=()=>{ try{ const v=localStorage.getItem(CHAVE)||''; return MODOS.includes(v)?v:''; }catch{ return ''; } };
let luz=null, jogando=false, minha=false;
function entra(){ if (!da()||document.fullscreenElement) return; document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{ minha=true; }).catch(()=>{}); }
function sai(){ if (minha&&document.fullscreenElement) document.exitFullscreen().catch(()=>{}); minha=false; }
async function acende(){ if (!jogando||luz||document.hidden) return; try{ const l=await navigator.wakeLock?.request('screen'); if (!l) return; if (!jogando) return l.release(); luz=l; l.addEventListener('release',()=>{ if (luz===l) luz=null; }); }catch{} }
function comeca(){ jogando=true; acende(); if (opcao()) entra(); }
function acaba(){ if (!jogando) return; jogando=false; luz?.release().catch(()=>{}); luz=null; if (opcao()!=='sempre') sai(); }
document.addEventListener('visibilitychange',acende);
// no jogo todo: entra no primeiro toque depois de abrir a página
if (opcao()==='sempre') document.addEventListener('pointerup',()=>opcao()==='sempre'&&entra(),{once:true});
return {comeca,acaba,get da(){ return da(); },get opcao(){ return opcao(); },set opcao(v){ try{ v?localStorage.setItem(CHAVE,v):localStorage.removeItem(CHAVE); }catch{} if (v==='sempre'||v&&jogando) entra(); else sai(); }};
})();
if (typeof module!=='undefined') module.exports=INTEIRA;
