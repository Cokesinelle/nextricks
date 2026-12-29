// Page de comparaison ancien / nouveau : node essai.mjs -> essai_4_figures.html
import fs from 'node:fs'; import { script } from './dessin.mjs';
const D = new URL('.', import.meta.url), js = script();
fs.writeFileSync(new URL('essai_4_figures.html', D), `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>LandIt : essai du nouveau moteur</title>
<style>body{margin:0;background:#0e0b14;color:#eee;font:16px system-ui;padding:18px}h1{font-size:22px;margin:0 0 4px}p{margin:0 0 12px;color:#b9b0c9}
nav{position:sticky;top:0;z-index:2;background:#0e0b14;padding:8px 0;display:flex;gap:8px;flex-wrap:wrap}button{font:600 15px system-ui;color:#eee;background:#2a2138;border:1px solid #55407a;border-radius:8px;padding:9px 14px;cursor:pointer}button[aria-pressed=true]{background:#8a2be2}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(620px,100%),1fr));gap:14px}section{background:#17121f;border-radius:12px;padding:12px}h2{margin:0 0 8px;font-size:18px}
.duo{display:grid;grid-template-columns:1fr 1.6fr;gap:8px}canvas{width:100%;height:330px;display:block;background:#1b1426;border-radius:8px;cursor:grab;touch-action:pan-y}small{color:#b9b0c9}input{width:100%;margin-top:8px;accent-color:#a03cf5}</style>
<h1>Essai du nouveau moteur</h1><p>À gauche l’ancien, à droite le nouveau. Glisse sur un bonhomme pour tourner autour, utilise la barre pour chercher un moment.</p>
<nav></nav><main></main><script>${js}
const couleurs={peau:'#dcc8ee',haut:'#59d3f2',bas:'#b04bf2',vif:'#d08bff'};let vitesse=.5;
const nav=document.querySelector('nav');for(const [v,t] of [[1,'Vitesse réelle'],[.5,'Moitié'],[.25,'Quart']]){const b=document.createElement('button');b.textContent=t;b.ariaPressed=v===vitesse;b.onclick=()=>{vitesse=v;nav.querySelectorAll('button').forEach(x=>x.ariaPressed=x===b)};nav.append(b)}
// le nouveau est recalculé à l'instant exact (avec les images voisines pour la traînée) : fluide même au ralenti
const fin=m=>{const M=Mouvement(m),haut=M.anim().haut;return{duree:M.duree,peindre:(g,L,H,u,vue)=>BonhommeDos.peindre(g,L,H,{haut,images:Array.from({length:29},(_,k)=>M.a(u*M.duree+(k-14)/60))},14,vue,couleurs)}};
const vieux=o=>{const A=Figures.lire(o);return{peindre:(g,L,H,u,vue)=>Bonhomme.peindre(g,L,H,A,Math.round(u*(A.images.length-1)),vue,couleurs)}};
const cartes=['k-540','k-tornado','k-cork','k-raiz','k-palmkick','bhs','back'].map(n=>{const s=document.createElement('section');s.innerHTML='<h2>'+MOUVEMENTS[n].nom+'</h2><div class="duo"><div><small>Ancien</small><canvas></canvas></div><div><small>Nouveau</small><canvas></canvas></div></div><input type="range" min="0" max="1" step=".001" aria-label="Moment du mouvement">';document.querySelector('main').append(s);
const c={s,cv:[...s.querySelectorAll('canvas')],an:[vieux(n),fin(MOUVEMENTS[n].m)],a:MOUVEMENTS[n].vue,h:.16,u:0,barre:s.querySelector('input'),tenu:0};c.duree=c.an[1].duree;
c.barre.oninput=()=>{c.u=+c.barre.value;c.tenu=performance.now()+2500};for(const v of c.cv){v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);c.p=[e.clientX,e.clientY]};v.onpointermove=e=>{if(!c.p)return;c.a+=(e.clientX-c.p[0])*.012;c.h=Math.min(1.2,Math.max(0,c.h+(e.clientY-c.p[1])*.008));c.p=[e.clientX,e.clientY]};v.onpointerup=v.onpointercancel=()=>c.p=null}return c});
let av=0;function img(t){const d=Math.min(.05,(t-av)/1000);av=t;for(const c of cartes){if(t>c.tenu){c.u=(c.u+d*vitesse/c.duree)%1;c.barre.value=c.u}
c.cv.forEach((v,k)=>{const L=v.clientWidth,H=v.clientHeight,r=devicePixelRatio||1;if(v.width!==Math.round(L*r)){v.width=Math.round(L*r);v.height=Math.round(H*r)}const g=v.getContext('2d');g.setTransform(r,0,0,r,0,0);c.an[k].peindre(g,L,H,c.u,{a:c.a,h:c.h})})}requestAnimationFrame(img)}requestAnimationFrame(img);
</script></html>`);
