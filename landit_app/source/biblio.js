/* Bibliothèque & Atelier : suit le thème de l'appli et anime les écrans. */
(function(){
'use strict';
const root=document.documentElement;

/* ---------- thème du parent (la bibliothèque marche aussi seule) ---------- */
const MAP={'--bg':'--bg','--surface':'--panel','--surface-2':'--panel2','--line':'--line','--muted':'--muted','--text':'--text',
  '--violet':'--purple','--violet-2':'--purple2','--silver':'--silver','--ok':'--green','--warn':'--amber','--danger':'--red'};
const cx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
/* encre lisible (contraste WCAG) sur une couleur quelconque */
function ink(color){cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=color;cx.fillRect(0,0,1,1);
  const [r,g,b]=[...cx.getImageData(0,0,1,1).data].slice(0,3).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b>.179?'#000000':'#ffffff'}
function theme(P,id){
  const t=id||P.documentElement.getAttribute('data-theme')||'violet';
  root.setAttribute('data-theme',t);
  [...Object.keys(MAP),'--on-violet','--on-silver','--hi'].forEach(k=>root.style.removeProperty(k));
  if(t!=='violet'){
    const cs=P.defaultView.getComputedStyle(P.documentElement);
    for(const [mine,theirs] of Object.entries(MAP)){const v=cs.getPropertyValue(theirs).trim();if(v)root.style.setProperty(mine,v)}
    const own=getComputedStyle(root);
    const on=ink(own.getPropertyValue('--violet'));root.style.setProperty('--on-violet',on);
    /* le dégradé des boutons s'éloigne toujours de la couleur du texte */
    root.style.setProperty('--hi',on==='#ffffff'?'#000':'#fff');
    root.style.setProperty('--on-silver',ink(own.getPropertyValue('--silver')));
  }
  const pcs=P.defaultView.getComputedStyle(P.documentElement);
  ['argent','argent2','vif','fonce'].forEach(k=>{const v=pcs.getPropertyValue('--logo-'+k).trim();if(v)root.style.setProperty('--logo-'+k,v)});
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=getComputedStyle(root).getPropertyValue('--bg').trim();
}
let P=null,W=null,frame=null;
try{if(parent!==window){
  W=parent;P=W.document;
  const h=e=>{try{theme(P,e.detail&&e.detail.theme);requestAnimationFrame(()=>indicators())}catch(err){console.error(err)}};
  theme(P);
  P.addEventListener('landit:theme',h);
  addEventListener('pagehide',()=>P.removeEventListener('landit:theme',h));
  frame=window.frameElement;
}}catch(e){P=W=null;/* parent inaccessible : thème d'origine */}

/* « accueil » : ce cadre montre seulement le premier écran du rôle, à la place de l'accueil de l'appli */
const monCoach=!!frame&&frame.id==='coachBiblio';/* même principe pour l'onglet « Mon coach » de l'appli */
const accueil=monCoach||!!frame&&frame.id==='accueilBiblio';
/* ---------- une seule barre de défilement : l'iframe prend la place sous l'en-tête du parent ---------- */
const headH=()=>{const t=P.querySelector('.top');return t?t.offsetHeight:0};
/* barre fixe du bas du parent (téléphone) : offsetHeight vaut 0 quand elle est masquée */
const footH=()=>{const b=P.querySelector('.mobilebar');return b?b.offsetHeight:0};
/* après un geste, la bibliothèque se cale sous l'en-tête du parent */
function align(){if(!frame||accueil)return;const dy=frame.getBoundingClientRect().top-headH()-8;if(Math.abs(dy)>4)W.scrollBy({top:dy,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
if(frame&&!accueil){try{
  root.classList.add('bx-embed');
  /* la hauteur ne dépend que de la fenêtre du parent : aucune boucle possible */
  const fit=()=>{frame.style.height=Math.max(420,W.innerHeight-headH()-footH()-16)+'px'};
  const sb=P.documentElement.style;sb.scrollbarColor='color-mix(in srgb,var(--purple) 55%,var(--bg)) var(--bg)';
  fit();W.addEventListener('resize',fit);
  /* les barres du parent peuvent changer de taille après le chargement de l'iframe */
  const ro=new W.ResizeObserver(fit);for(const b of P.querySelectorAll('.top,.mobilebar'))ro.observe(b);
  addEventListener('pagehide',()=>{ro.disconnect();W.removeEventListener('resize',fit);sb.scrollbarColor=''});
}catch(e){console.error(e)}}

/* ---------- animations (WAAPI : rien n'est masqué si ce script échoue) ---------- */
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const ELAN='cubic-bezier(.2,.9,.3,1.25)';
const play=(el,frames,o)=>{if(!calm.matches&&el&&el.animate)el.animate(frames,Object.assign({duration:320,easing:ELAN,fill:'backwards'},o))};
const BLOCS='.topbar,.tags,.card,.section,.row,.pre,.opt,.at-tile,.at-task,.at-stat,.node,.chips,.seg,.field,.scan-btn,.joko,.tierrow>.tier,.gauge,.lvl-row,.h1,.btn.block,.mis,.mis-niveau,.mis-parcours';
/* cascade des seuls blocs visibles, 16 au plus, sans imbrication */
function cascade(x,y,from){
  if(calm.matches)return;
  const done=[];
  for(const el of document.querySelectorAll('main :is('+BLOCS+'),.ob>*')){
    if(done.length>=12)break;
    if(from&&!(from.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))continue;
    if(done.some(p=>p.contains(el)))continue;
    const r=el.getBoundingClientRect();
    if(!r.height||r.bottom<0||r.top>innerHeight)continue;
    play(el,[{opacity:0,translate:x+'px '+y+'px'},{opacity:1,translate:'0 0'}],{delay:done.length*22});
    done.push(el);
  }
}
const screenKey=()=>S.user.onboarded?[R.tab,R.screen,R.param,R.screen==='atelier'?[R.seg.atelierPage,R.seg.atSessionPage,R.seg.atToolsPage]:''].join('|'):'ob'+OB.step;
/* filtres sans le texte cherché : taper dans la recherche ne rejoue rien */
const filterKey=()=>JSON.stringify(Object.assign({},R.seg,{q:0,atelierPage:0,atSessionPage:0,atToolsPage:0}));

/* ---------- sens de la navigation : 1 = on avance (arrive de droite), -1 = on revient ---------- */
const PAGES=['overview','sessions','goals','tools'];
const where=()=>({tab:((typeof TABS==='object'&&TABS[S.user.role])||[]).findIndex(t=>t[0]===R.tab),screen:R.screen,param:R.param,
  d:(history.state&&history.state.d)||0,page:PAGES.indexOf(R.seg.atelierPage||'overview'),
  sub:['planning','session','history'].indexOf(R.seg.atSessionPage||'planning')+['videos','combos','safety'].indexOf(R.seg.atToolsPage||'videos'),step:OB.step});
function direction(a,b){
  if(!S.user.onboarded)return b.step>=a.step?1:-1;
  if(a.screen!==b.screen||a.param!==b.param){
    if(!a.screen)return 1;
    if(!b.screen)return a.tab!==b.tab&&b.tab<a.tab?-1:a.tab!==b.tab?1:-1;
    return b.d<a.d?-1:1;
  }
  if(a.tab!==b.tab)return b.tab>a.tab?1:-1;
  if(a.page!==b.page)return b.page>a.page?1:-1;
  return b.sub>=a.sub?1:-1;
}

/* dernier élément touché : origine des fiches et des célébrations */
let tap=null;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(b){const r=b.getBoundingClientRect();tap={x:r.left+r.width/2,y:r.top+r.height/2,t:performance.now()}}},true);
const recentTap=()=>tap&&performance.now()-tap.t<800?tap:null;

/* ---------- indicateur glissant (filtres, onglets, barre du bas) ---------- */
const GROUPS='.chips,.seg,.tabbar';
/* rang parmi les groupes de même classe : la barre du bas garde sa clé d'un écran à l'autre */
const groupKey=(g,vu)=>{const c=g.className.replace(' bx-has','');vu[c]=(vu[c]||0)+1;return c+vu[c]};
function boxes(){
  const m=new Map(),vu={};
  document.querySelectorAll(GROUPS).forEach(g=>{const i=g.querySelector(':scope>.bx-ind');if(i)m.set(groupKey(g,vu),{x:i.offsetLeft,y:i.offsetTop,w:i.offsetWidth,h:i.offsetHeight})});
  return m;
}
function indicators(prev){
  const vu={};
  document.querySelectorAll(GROUPS).forEach(g=>{
    const key=groupKey(g,vu);
    g.querySelectorAll(':scope>.bx-ind').forEach(i=>i.remove());g.classList.remove('bx-has');
    const on=g.querySelector(':scope>.on');if(!on||!on.offsetWidth)return;
    const i=document.createElement('i');i.className='bx-ind';i.setAttribute('aria-hidden','true');
    let x=on.offsetLeft,y=on.offsetTop,w=on.offsetWidth,h=on.offsetHeight;
    if(g.classList.contains('tabbar')){
      if(getComputedStyle(g).flexDirection==='column'){x=0;y+=12;w=3;h-=24}else{x+=w/2-14;y=0;w=28;h=3}
    }else{
      const c=getComputedStyle(on);
      for(const k of ['backgroundColor','backgroundImage','borderRadius','boxShadow'])i.style[k]=c[k];
    }
    Object.assign(i.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    g.prepend(i);g.classList.add('bx-has');
    const o=prev&&prev.get(key);
    if(o&&(o.x!==x||o.y!==y))play(i,[{translate:(o.x-x)+'px '+(o.y-y)+'px',width:o.w+'px',height:o.h+'px'},{translate:'0 0',width:w+'px',height:h+'px'}],{duration:280});
  });
}

/* ---------- barres de niveau et d'étapes : depuis zéro sur un nouvel écran, depuis l'ancienne valeur sinon ---------- */
const barValues=()=>[...document.querySelectorAll('main .progress>i')].map(i=>parseFloat(i.style.width)||0);
function bars(old){
  const o={duration:480,easing:'cubic-bezier(.2,.8,.2,1)'};let n=0;
  document.querySelectorAll('main .progress>i').forEach((i,k)=>{
    const to=parseFloat(i.style.width)||0,from=old?old[k]:0,r=i.parentElement.getBoundingClientRect();
    if(n>=6||!to||from===undefined||from===to||r.bottom<0||r.top>innerHeight)return;
    i.style.transformOrigin='left';play(i,[{scale:from/to+' 1'},{scale:'1 1'}],Object.assign({delay:100+n++*40},o));
  });
  if(old)return;
  [...document.querySelectorAll('main :is(.steps4 i.on,.scale7 .on i)')].slice(0,7).forEach((i,k)=>{i.style.transformOrigin='left';play(i,[{scale:'0 1'},{scale:'1 1'}],{duration:240,delay:140+k*70})});
}

/* ---------- arbre : liens tracés depuis les prérequis existants (cible, ou nœud survolé) ---------- */
function chain(id){
  const out=[],seen=new Set(),todo=[id];
  /* chaîne complète jusqu'au premier trick ; chaque trick n'est parcouru qu'une fois, donc une boucle dans les données s'arrête */
  while(todo.length){
    const to=todo.shift(),t=TR[to];if(!t||!t.pre||seen.has(to))continue;seen.add(to);
    for(const from of t.pre.et.concat(bestPath(t)||[]))if(!isC(from)){out.push([from,to]);todo.push(from)}
  }
  return out;
}
let linked=null,tracee=new Set();/* les tricks reliés par les traits affichés */
function links(id,animate){
  const main=document.querySelector('main');if(!main)return;
  main.querySelectorAll(':scope>.bx-links').forEach(n=>n.remove());linked=id;tracee=new Set([id]);
  if(R.tab!=='tree'||R.screen||!id)return;
  const base=main.getBoundingClientRect(),NS='http://www.w3.org/2000/svg';
  const dot=k=>{const d=main.querySelector('.node[data-id="'+CSS.escape(k)+'"] .dot');if(!d)return null;const r=d.getBoundingClientRect();return{x:r.left+r.width/2-base.left,y:r.top+r.height/2-base.top,r:r.width/2}};
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','bx-links');svg.setAttribute('aria-hidden','true');
  chain(id).forEach(([from,to],k,tous)=>{
    const a=dot(from),b=dot(to);if(!a||!b)return;
    const s=b.y>a.y?1:-1,y1=a.y+s*a.r,y2=b.y-s*b.r,m=(y1+y2)/2,p=document.createElementNS(NS,'path');
    p.setAttribute('d',Math.abs(a.y-b.y)<a.r?`M${a.x} ${a.y-a.r}C${a.x} ${a.y-a.r-22} ${b.x} ${b.y-b.r-22} ${b.x} ${b.y-b.r}`:`M${a.x} ${y1}C${a.x} ${m} ${b.x} ${m} ${b.x} ${y2}`);
    p.setAttribute('pathLength','1');if(mastered(from))p.setAttribute('class','done');
    const halo=p.cloneNode();halo.setAttribute('class','halo');svg.prepend(halo);/* lueur, visible seulement quand le reste s'efface */
    svg.appendChild(p);tracee.add(from).add(to);
    /* 40 ms entre deux traits ; les longs chemins se resserrent pour ne pas traîner */
    if(animate)play(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:420,delay:120+k*Math.min(40,280/(tous.length-1)),easing:'ease-out'});
  });
  if(svg.firstChild)main.appendChild(svg);
}

/* ---------- arbre : au survol ou au focus d'un trick, tout sauf son chemin s'efface ----------
   Un voile couvre l'écran ; les tricks reliés et leurs traits passent au-dessus (biblio.css). La page de l'appli
   estompe aussi ses deux barres. Après un clic, un défilement ou au clavier, la souris ne compte plus avant de bouger. */
let allume=null,voile=null,attente=0,sortie=0,finie=0,muette=false,clavierA=0,souris='';
const surArbre=()=>R.tab==='tree'&&!R.screen;
const ombre=on=>{if(P&&!accueil)P.documentElement.classList.toggle('bx-ombre',on)};
const attendre=()=>{clearTimeout(attente);attente=0};
/* tactile : un appui long « verrouille » le chemin (voir plus bas) ; tant qu'il l'est, rien d'automatique ne l'éteint */
let verrou=null,verrouVue='',appui=null,avale=false,doigt=false;
const cleVue=()=>screenKey()+JSON.stringify(R.seg);
const lacherAppui=()=>{if(appui){clearTimeout(appui.t);appui=null}};
const deverrouiller=()=>{verrou=null;root.classList.remove('bx-verrou')};
function eclairer(id){
  attente=0;clearTimeout(sortie);clearTimeout(finie);
  const main=document.querySelector('main');if(!main||!surArbre())return;
  if(linked!==id)links(id,true);
  const deja=root.classList.contains('bx-chemin-on'),avant=new Set(main.querySelectorAll('.node.bx-lit'));
  main.querySelectorAll('.node').forEach(n=>{
    const k=n.dataset.id,lit=tracee.has(k);
    n.classList.toggle('bx-lit',lit);n.classList.toggle('bx-lui',k===id);
    if(lit&&deja&&!avant.has(n))play(n,[{opacity:.25},{opacity:1}],{duration:160,easing:'ease-out'});
  });
  allume=id;
  if(!voile){voile=document.createElement('div');voile.className='bx-voile';voile.setAttribute('aria-hidden','true')}
  if(!voile.isConnected)document.body.appendChild(voile);
  root.classList.add('bx-chemin');void voile.offsetWidth;root.classList.add('bx-chemin-on');ombre(true);
}
/* net : sans fondu, quand l'écran va être redessiné */
function eteindre(net){
  attendre();clearTimeout(sortie);
  if(!allume&&!(net&&root.classList.contains('bx-chemin')))return;
  allume=null;root.classList.remove('bx-chemin-on');ombre(false);clearTimeout(finie);
  const fin=()=>{
    root.classList.remove('bx-chemin');voile.remove();
    document.querySelectorAll('.node.bx-lit').forEach(n=>n.classList.remove('bx-lit','bx-lui'));
    if(!attente&&surArbre()&&linked!==cibleChoisie())links(cibleChoisie(),!net);
  };
  if(net||calm.matches)fin();else finie=setTimeout(fin,190);
}
const hover=e=>{
  if(verrou){/* seuls une souris qui bouge ou le clavier reprennent la main */
    if(e.type==='focusin'?!e.target.matches(':focus-visible'):e.pointerType!=='mouse'||e.type==='pointerover'&&muette)return;
    deverrouiller();
  }
  if(!surArbre()||e.type==='pointerover'&&muette&&e.pointerType!=='touch')return;
  const n=e.target.closest&&e.target.closest('.node[data-id]'),clavier=e.type==='focusin';
  if(n&&(!clavier||n.matches(':focus-visible'))){
    const id=n.dataset.id;
    if(clavier){muette=true;clavierA=performance.now()}
    attendre();clearTimeout(sortie);
    if(id===allume)return;
    if(!allume&&id!==linked)links(id,true);
    /* petit délai : traverser l'écran ne fait pas clignoter ; d'un trick à l'autre, le voile reste */
    attente=setTimeout(()=>eclairer(id),allume?60:e.pointerType==='touch'?220:140);
  }else{
    attendre();clearTimeout(sortie);
    if(allume){if(clavier)eteindre();else sortie=setTimeout(eteindre,180)}
    else{const id=n?n.dataset.id:cibleChoisie();if(id!==linked)links(id,true)}
  }
};
const lacher=()=>{muette=true;eteindre()};
document.addEventListener('pointerover',hover);document.addEventListener('focusin',hover);
document.addEventListener('pointermove',e=>{
  const ici=e.screenX+','+e.screenY;if(ici===souris)return;souris=ici;
  if(muette&&e.pointerType==='mouse'){muette=false;hover(e)}
});
root.addEventListener('pointerleave',()=>{if(verrou)return;attendre();clearTimeout(sortie);if(allume)sortie=setTimeout(eteindre,180)});
document.addEventListener('click',e=>{
  /* le clic qui suit un appui long n'ouvre pas la fiche (un clic au clavier a detail=0) */
  if(avale){avale=false;if(e.detail){e.preventDefault();e.stopImmediatePropagation();return}}
  deverrouiller();muette=true;eteindre(true)},true);
document.addEventListener('pointerup',e=>{lacherAppui();if(e.pointerType==='touch'&&!verrou)eteindre()});
document.addEventListener('pointercancel',()=>{lacherAppui();muette=true;if(!verrou)eteindre()});
document.addEventListener('keydown',e=>{doigt=avale=false;if(e.key==='Escape'){deverrouiller();eteindre()}});

/* ---------- arbre, au doigt ou au stylet : appui long = le chemin reste allumé ----------
   Doigt immobile 450 ms : on peut le lever et défiler pour suivre le chemin. Un appui court l'éteint (sur un trick,
   il ouvre aussi la fiche), comme un changement de vue ou Échap ; un appui long sur un autre trick passe à lui. */
const vibrer=()=>{try{if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12)}catch(e){/* sans vibreur */}};
document.addEventListener('pointerdown',e=>{
  lacherAppui();doigt=e.pointerType!=='mouse';
  if(!e.isPrimary)return;/* un second doigt annule l'appui */
  avale=false;
  const n=doigt&&surArbre()&&e.target.closest&&e.target.closest('.tnodes .node[data-id]');if(!n)return;
  appui={x:e.clientX,y:e.clientY,t:setTimeout(()=>{
    appui=null;if(!n.isConnected||!surArbre())return;
    verrou=n.dataset.id;verrouVue=cleVue();avale=muette=true;root.classList.add('bx-verrou');
    attendre();eclairer(verrou);vibrer();
  },450)};
},true);
document.addEventListener('pointermove',e=>{if(appui&&Math.hypot(e.clientX-appui.x,e.clientY-appui.y)>10)lacherAppui()},{passive:true});
document.addEventListener('contextmenu',e=>{if(doigt&&e.target.closest&&e.target.closest('.tnodes .node'))e.preventDefault()});
/* toucher les barres de l'appli (autour du cadre) l'éteint aussi */
if(P&&!accueil){const dehors=()=>{if(verrou){deverrouiller();eteindre(true)}};
  P.addEventListener('click',dehors,true);addEventListener('pagehide',()=>P.removeEventListener('click',dehors,true))}

/* le défilement qui amène à l'écran le trick atteint au clavier ne compte pas */
const defile=()=>{lacherAppui();if(verrou){muette=true;return}if(performance.now()-clavierA>500){attendre();lacher()}};
addEventListener('scroll',defile,{capture:true,passive:true});addEventListener('blur',()=>{lacherAppui();if(!verrou)eteindre()});
if(W){W.addEventListener('scroll',defile,{passive:true});addEventListener('pagehide',()=>{W.removeEventListener('scroll',defile);ombre(false)})}
let raf=0;addEventListener('resize',()=>{if(!verrou)eteindre(true);cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{indicators();links(linked)})});

const caler=()=>{const a=accueil&&document.getElementById('app');if(a)frame.style.height=Math.ceil(a.getBoundingClientRect().height)+'px'};
let lastScreen=screenKey(),lastFilter=filterKey(),last=where();
const baseRender=render;

/* ---------- flèche retour de l'appli (page.html) : ce cadre lui dit d'où il vient et se remet où on lui demande ----------
   VU = écran affiché au dernier rendu. suivi : faux pendant le démarrage. retourne : un retour n'ajoute pas d'étape.
   VISE : écran demandé, le temps que l'historique du navigateur recule d'un cran. */
let VU=null,suivi=false,retourne=false,memeOnglet=false,VISE=null;
const lieu=()=>{const p=R.screen==='atelier'?R.seg.atelierPage||'overview':'';
  return{tab:R.tab,screen:R.screen||null,param:R.param??null,sous:p==='sessions'?p+'/'+(R.seg.atSessionPage||'planning'):p==='tools'?p+'/'+(R.seg.atToolsPage||'videos'):p,role:S.user.role}};
const cleLieu=l=>[l.tab,l.screen,l.param,l.sous].join('|');
const photo=()=>VU&&Object.assign({},VU,{seg:Object.assign({},R.seg),y:scrollY,py:W.scrollY,chips:chipsX(),mis:R.misOuverte});
const suivre=()=>{suivi=true;VU=lieu();W.majRetour();W.cadrePret()};
/* les filtres et la sous-page de l'écran retrouvé ; le reste de R.seg (combo en préparation…) ne bouge pas */
const FILTRES_ECRAN={tree:['level','branch','treeStatus','q','searchOn'],missions:['mis'],entrants:['ent'],leaderboard:['lbl','lbs'],courses:['day'],sessions:['sesT'],myqr:['qrSel']};
function remettre(t){
  retourne=true;
  try{
    for(const k of FILTRES_ECRAN[t.screen||t.tab]||[]){if(k in t.seg)R.seg[k]=t.seg[k];else delete R.seg[k]}
    const [page,sous]=(t.sous||'').split('/');
    if(page){R.seg.atelierPage=page;if(sous)R.seg[page==='tools'?'atToolsPage':'atSessionPage']=sous}
    Object.assign(R,{tab:t.tab,screen:t.screen,param:t.param,joko:null,scan:null,misOuverte:t.mis});
    closeSheet();render();
    scrollTo({top:t.y,behavior:'instant'});fixChips(t.chips);garderFiltres();
  }finally{retourne=false}
}
window.photoBiblio=()=>suivi?photo():null;
window.allerBiblio=t=>{
  if(VISE){VISE=t;return}
  const s=history.state,autre=t.tab!==R.tab||t.screen!==R.screen||t.param!==R.param;
  if(autre&&s&&s.landit&&s.d>0){VISE=t;history.back();setTimeout(()=>window.retourVise(),350)}
  else{remettre(t);navReplace()}
};
window.retourVise=()=>{const t=VISE;if(!t)return false;VISE=null;remettre(t);navReplace();W.majRetour();return true};
window.menuOuvert=()=>!!MENU;
window.fermerPanneau=()=>{if(MENU){menuFermer(true);return true}if(document.getElementById('sheet')){closeSheet();return true}return false};
window.fermerEcran=()=>{if(!R.screen)return;retourne=true;R.screen=null;R.param=null;R.scan=null;render();navReplace();retourne=false};
window.repartirHistorique=()=>{if(W){VU=null;W.oublierHistorique()}};

render=function(){
  const avant=suivi&&!retourne?photo():null;
  relire();if(W&&!S.user.onboarded)lier();/* jamais de seconde inscription dans l'appli */
  if(monCoach)R.tab='coach';else if(accueil){R.tab=TABS[S.user.role][0][0];R.screen=null}
  let prev,old;try{prev=boxes();old=barValues()}catch(e){console.error(e)}
  const y=scrollY;
  try{lacherAppui();if(verrou&&cleVue()!==verrouVue)deverrouiller();eteindre(true)}catch(e){console.error(e)}
  baseRender.apply(this,arguments);
  /* avant toute mesure : la carte en fête reprend sa place, et le défilement ne bouge pas */
  try{if(FETES.size&&poserFetes())scrollTo({top:y,behavior:'instant'})}catch(e){console.error(e)}
  try{
    logo();
    const s=screenKey(),f=filterKey(),now=where(),moved=s!==lastScreen;
    indicators(prev);
    if(moved){
      const dir=direction(last,now),t=recentTap(),main=document.querySelector('main');
      /* fiche : elle grandit depuis la carte touchée ; sinon elle glisse dans le sens du menu */
      if(dir>0&&t&&main&&/^(trick|concept)$/.test(R.screen)){
        const m=main.getBoundingClientRect();
        main.style.transformOrigin=(t.x-m.left)+'px '+(t.y-m.top)+'px';
        play(main,[{opacity:0,scale:'.9'},{opacity:1,scale:'1'}],{duration:300});
      }else cascade(dir*36,0);
      bars();
      if(t)align();
    }else{
      if(f!==lastFilter){
        const groups=document.querySelectorAll('main :is(.chips,.seg,.filtres)');/* le titre et les cases ne rejouent pas */
        cascade(0,8,groups[groups.length-1]);
      }
      bars(old);
    }
    links(cibleChoisie(),moved);
    /* même vue redessinée : le chemin verrouillé revient */
    if(verrou){if(document.querySelector('.tnodes .node[data-id="'+CSS.escape(verrou)+'"]'))eclairer(verrou);else deverrouiller()}
    const a=document.activeElement;if(surArbre()&&a&&a.matches('.node:focus-visible'))eclairer(a.dataset.id);
    caler();
    lastScreen=s;lastFilter=f;last=now;
  }catch(e){console.error(e)}
  if(suivi)try{
    const n=lieu();
    VU=n;
    if(avant&&!memeOnglet&&n.role===avant.role&&cleLieu(n)!==cleLieu(avant))W.etapeBiblio(avant,!!window.parNavigateur);
    W.majRetour();
  }catch(e){console.error(e)}
};

/* ---------- logo : l'emblème officiel du parent ; sinon le logo d'origine reste ---------- */
function logo(){
  try{
    const mark=P&&P.querySelector('.official-mark');if(!mark)return;
    document.querySelectorAll('.brand>svg:not(.official-mark)').forEach(s=>{s.outerHTML=mark.outerHTML.replace(/lg-m/g,'bx-lg-m')});
  }catch(e){console.error(e)}
}

/* ---------- célébration : seulement si la mission ou la séance a vraiment été comptée ---------- */
function burst(at,n=28,portee=1,duree=500){
  if(calm.matches)return;
  const box=document.createElement('div');box.className='bx-burst';box.setAttribute('aria-hidden','true');
  box.style.left=at.x+'px';box.style.top=at.y+'px';
  const C=['--violet','--violet-3','--silver','--ok'];
  for(let k=0;k<n;k++){
    const p=document.createElement('i'),a=k/n*2*Math.PI+Math.random()*.3,d=(50+Math.random()*80)*portee,x=Math.cos(a)*d,y=Math.sin(a)*d;
    p.style.background='var('+C[k%4]+')';box.appendChild(p);
    p.animate([{translate:'0 0',scale:'1',opacity:1},{translate:x+'px '+(y-20)+'px',opacity:1,offset:.6},{translate:x*1.15+'px '+(y+40)+'px',scale:'.3',opacity:0}],{duration:duree,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'});
  }
  document.body.appendChild(box);setTimeout(()=>box.remove(),duree+20);
}
const score=()=>S.user.xp+'|'+(typeof atStats==='function'?atStats().done:0);
for(const name of ['sessionDone','conceptWork','atelierFinish']){
  const base=ACT[name];if(!base)continue;
  ACT[name]=el=>{
    const before=score(),r=el.getBoundingClientRect();base(el);
    if(score()!==before)burst({x:r.left+r.width/2,y:r.top+r.height/2});
  };
}

/* ---------- mission terminée : la carte se fête là où elle était, puis les suivantes remontent ----------
   Tout est déjà enregistré et les points crédités quand la fête commence. La carte d'avant le rendu est reposée,
   inerte, à sa place : ce n'est qu'un décor, qu'un changement d'écran ou de filtre enlève aussitôt. */
const FETES=new Set();
const DOUX='cubic-bezier(.2,.8,.2,1)';
const COCHE='<svg class="ico mis-coche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.6" pathLength="1"/></svg>';
const cleFete=()=>R.tab+'|'+R.screen+'|'+(R.seg.mis||'mine')+'|'+today();
const faite=id=>!!(S.missions[id]||{}).done;
const creer=(tag,cls,parent)=>{const n=document.createElement(tag);n.className=cls;n.setAttribute('aria-hidden','true');if(parent)parent.appendChild(n);return n};

/* ce que la mission vient de terminer : elle seule, son niveau ou tout le parcours */
function bilan(m){
  const N=D.missions.filter(x=>x.level===m.level),tout=D.missions.every(x=>faite(x.id));
  const niveau=!tout&&N.every(x=>faite(x.id))?m.level_label||LEVELS[m.level]||'':'';
  return{tout,niveau,n:tout?D.missions.length:N.length,titre:tout?'Parcours terminé':niveau?'Niveau '+niveau+' terminé':'Mission terminée'};
}
/* annonce discrète pour les lecteurs d'écran : le « +30 pts » de l'animation n'est que visuel */
const annonce=document.body.appendChild(document.createElement('div'));
annonce.className='mis-annonce';annonce.setAttribute('role','status');
let COMPTEE=null,tAnnonce;
annoncerMission=m=>{
  COMPTEE=m;const b=bilan(m);
  if(calm.matches){toast(b.titre+' · +'+(m.xp||0)+'\u00a0pts');return}
  clearTimeout(tAnnonce);annonce.textContent='';
  tAnnonce=setTimeout(()=>{annonce.textContent=b.titre+' : '+m.title+'. +'+(m.xp||0)+' points.'},80);
};

/* la carte d'avant devient un décor : coche à la place du bouton et du numéro, plus aucune action */
function preparer(f){
  const g=f.ghost,bouton=g.querySelector('[data-act="missionDone"]'),rond=g.querySelector('.mis-pastille,.row>.lead');
  if(g.classList.contains('ouverte')){g.classList.remove('ouverte');const c=g.querySelector('.mis-tete .chev');if(c)c.style.rotate='90deg'}
  g.classList.remove('neuf','ouvre','mis-attend','mis-compacte');g.classList.add('mis-fantome');g.dataset.fete=f.id;g.inert=true;g.setAttribute('aria-hidden','true');
  g.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  g.querySelectorAll('[data-act]').forEach(n=>{delete n.dataset.act;delete n.dataset.id});
  if(bouton){bouton.style.width=f.r.width+'px';bouton.classList.add('mis-btn-ok');bouton.innerHTML=COCHE;f.bouton=bouton}
  if(rond){rond.classList.add('mis-ok');rond.innerHTML=COCHE;creer('i','mis-onde',rond);f.rond=rond}
  const sur=g.querySelector('.mis-sur'),meta=g.querySelector('.mis-meta');
  if(sur)sur.textContent='Mission terminée';
  else if(meta){meta.querySelector('.mis-mot')?.remove();creer('span','mis-mot',meta).textContent='Terminée'}
  creer('i','mis-reflet',g);
  f.pret=true;
}
/* identifiant d'une carte, décor compris */
const idCarte=n=>n.dataset.fete||n.querySelector('.mis-tete')?.dataset.id;
const cartesAccueil=()=>[...document.querySelectorAll('main .missions>.mis')];
const cacher=(f,n)=>{n.classList.add('mis-cachee');f.cachees.add(n)};
/* remet le décor à sa place dans l'écran qui vient d'être dessiné */
function poser(f){
  const g=f.ghost,main=document.querySelector('main');if(!main)return false;
  if(!f.pret)preparer(f);
  f.cachees.clear();
  if(f.court){
    const zone=main.querySelector('.missions');if(!zone)return false;
    /* la carte a quitté la liste : sa place est devant celles qui la suivaient ; les nouvelles attendent la fin de la fête */
    const cartes=cartesAccueil(),neuves=cartes.filter(c=>!f.vues.includes(idCarte(c))),fin=zone.querySelector(':scope>.mis-fin');
    const suite=f.apres.map(id=>cartes.find(c=>idCarte(c)===id)).find(Boolean)||neuves[0];
    zone.insertBefore(g,suite||fin);
    neuves.forEach(n=>cacher(f,n));
    if(fin)cacher(f,fin);/* « Parcours terminé » arrive après la fête */
    return true;
  }
  const page=main.querySelector('.mis-page');if(!page)return false;
  const cartes=[...page.querySelectorAll(':scope>.mis')];
  const neuve=cartes.find(c=>!c.classList.contains('mis-fantome')&&c.querySelector('.mis-tete').dataset.id===f.id);
  if(neuve){neuve.before(g);cacher(f,neuve)}
  else{
    /* elle a quitté le filtre : sa place se retrouve par l'ordre du parcours, sous le titre de son niveau */
    let suite=cartes.find(c=>+c.dataset.ordre>f.ordre)||null;
    if(suite){const p=suite.previousElementSibling;if(p&&p.matches('.mis-niveau')&&+p.dataset.n!==f.niveau)suite=p}
    page.insertBefore(g,suite||page.querySelector(':scope>.mis-vide'));
  }
  if(f.tete&&!page.querySelector(':scope>.mis-niveau[data-n="'+f.niveau+'"]')){f.tete.classList.add('mis-tete-partie');g.before(f.tete)}
  const vide=page.querySelector(':scope>.mis-vide');if(vide)cacher(f,vide);
  /* la nouvelle prochaine mission attend la fin pour prendre ses couleurs ; en dessous, son bouton sert tout de suite */
  const j=page.querySelector(':scope>.mis.jour:not(.mis-fantome)');
  if(j&&j.querySelector('.mis-tete').dataset.id!==f.jourAvant){j.classList.add('mis-attend');
    if(j.compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING)j.classList.add('mis-compacte')}
  return true;
}
/* la barre et les compteurs n'avancent qu'au moment où la fête le montre */
function compteurs(){
  const page=document.querySelector('main .mis-page');if(!page)return;
  const retenues=new Set([...FETES].filter(f=>!f.comptee).map(f=>f.id)),vue=x=>faite(x.id)&&!retenues.has(x.id);
  const n=D.missions.filter(vue).length,score=page.querySelector('.mis-score b');
  page.querySelectorAll('.mis-barre i').forEach((i,k)=>i.classList.toggle('faite',k<n));
  if(score&&score.textContent!==String(n))score.textContent=n;
  page.querySelectorAll('.mis-niveau').forEach(h=>{const N=D.missions.filter(x=>(x.level||0)===+h.dataset.n),em=h.querySelector('em');
    if(em)em.textContent=N.filter(vue).length+'/'+N.length});
}
function compter(f){
  if(f.comptee)return;f.comptee=true;compteurs();
  if(P)P.querySelectorAll('.puce-pts').forEach(p=>{if(!calm.matches&&p.animate)p.animate([{scale:'1'},{scale:'1.16',offset:.4},{scale:'1'}],{duration:480,easing:'ease-out'})});
  const page=document.querySelector('main .mis-page');if(!page)return;
  const pleins=[...page.querySelectorAll('.mis-barre i.faite')],dernier=pleins[pleins.length-1];
  if(dernier){
    if(dernier.animate&&!calm.matches)dernier.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{pseudoElement:'::after',duration:440,easing:DOUX,fill:'backwards'});
    play(dernier,[{scale:'1 1'},{scale:'1 2.3',offset:.55},{scale:'1 1'}],{duration:620,easing:'ease-out'});
  }
  play(page.querySelector('.mis-score b'),[{opacity:0,translate:'0 9px',scale:'1.5'},{opacity:1,translate:'0 0',scale:'1'}],{duration:420});
  const em=page.querySelector('.mis-niveau[data-n="'+f.niveau+'"] em');
  play(em,[{scale:'1'},{scale:'1.45',offset:.4},{scale:'1'}],{duration:460,easing:'ease-out'});
  if(f.fin.niveau||f.fin.tout){
    if(em)em.classList.add('mis-plein');
    /* la barre salue le niveau : les cases sautent l'une après l'autre */
    pleins.forEach((i,k)=>play(i,[{translate:'0 0'},{translate:'0 -7px',offset:.45},{translate:'0 0'}],{duration:420,delay:260+k*55,easing:'ease-out'}));
  }
}
/* fin d'une fête : le décor s'en va, ce qui suivait glisse jusqu'à sa nouvelle place */
function finir(f,net){
  if(!FETES.delete(f))return;
  f.minuteurs.forEach(clearTimeout);
  const g=f.ghost,zone=g.parentNode,glisse=!net&&g.isConnected&&!calm.matches;
  if(net)f.fx.forEach(n=>n.remove());
  let liste=[];
  if(glisse){liste=[...zone.children];if(f.court)for(let n=zone.nextElementSibling;n;n=n.nextElementSibling)liste.push(n)}
  const avant=new Map(liste.map(n=>[n,n.getBoundingClientRect()]));
  if(!f.pret)return;/* jamais posé : la carte n'a pas été remplacée, on n'y touche pas */
  g.remove();
  document.querySelectorAll('.mis-tete-partie').forEach(h=>{if(!h.nextElementSibling?.matches('.mis-fantome'))h.remove()});
  const reste=[...FETES].some(x=>!x.court),revenues=[];
  f.cachees.forEach(n=>{if(n.matches('.mis-vide')&&reste)return;n.classList.remove('mis-cachee');revenues.push(n)});
  const promues=reste?[]:[...document.querySelectorAll('.mis-attend')];
  const depliees=promues.filter(n=>n.matches('.mis-compacte'));
  promues.forEach(n=>n.classList.remove('mis-attend','mis-compacte'));
  compteurs();
  if(!glisse)return;
  depliees.forEach(n=>n.querySelectorAll('.mis-sur,.mis-action').forEach(x=>play(x,[{opacity:0},{opacity:1}],{duration:320,delay:40,easing:'ease-out'})));
  for(const n of liste){
    const a=avant.get(n);if(!n.isConnected||!a.height)continue;
    const dy=a.top-n.getBoundingClientRect().top;
    if(Math.abs(dy)>1)play(n,[{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:380,easing:DOUX});
  }
  /* à l'accueil, la mission suivante entre en bas, une fois les autres parties vers le haut */
  revenues.forEach(n=>play(n,[{opacity:0,translate:f.court?'0 14px':'0 10px'},{opacity:1,translate:'0 0'}],{duration:340,delay:f.court?160:0,easing:DOUX}));
  /* le clavier retourne sur la carte terminée si elle reste à l'écran et qu'il n'a pas bougé entre-temps */
  const retour=revenues.find(n=>n.matches('.mis:not(.mis-vide)'));
  if(retour&&(!f.court||f.clavier&&f.foyer===document.body)&&document.activeElement===f.foyer)retour.querySelector('.mis-tete')?.focus({preventScroll:true});
}
const plus=(f,ms,fn)=>f.minuteurs.push(setTimeout(fn,ms));
/* la carte se retire : un léger retrait, puis les suivantes remontent */
function sortir(f,ms){
  compter(f);
  /* carte qui reste dans la liste : simple fondu vers son état rangé ; sinon elle s'efface */
  const reste=!f.court&&[...f.cachees].some(n=>n.matches('.mis'));
  if(f.ghost.animate&&!calm.matches)f.ghost.animate([{opacity:1,scale:'1',translate:'0 0'},reste?{opacity:.25,scale:'1',translate:'0 0'}:f.court?{opacity:0,scale:'.96 .4',translate:'0 0'}:{opacity:0,scale:'.93',translate:'0 -8px'}],{duration:ms,easing:'ease-in',fill:'forwards'});
  plus(f,ms,()=>finir(f,false));
}
/* une autre action arrive : la fête en cours abrège sa fin */
function abreger(f){
  if(f.abregee)return;f.abregee=true;
  f.minuteurs.forEach(clearTimeout);f.minuteurs=[];saluer(f);sortir(f,170);
}
/* un rendu vient d'effacer l'écran : reposer les fêtes qui ont encore leur place, oublier les autres */
function poserFetes(){
  let posee=false;const cle=cleFete();
  for(const f of [...FETES]){if(f.cle===cle&&faite(f.id)&&poser(f))posee=true;else finir(f,true)}
  compteurs();return posee;
}
/* à la première pose, la carte touchée reste au même endroit de l'écran */
function ancrer(f){
  if(!f.ghost.isConnected||!f.pret)return;
  const d=f.ghost.getBoundingClientRect().top-f.haut;if(Math.abs(d)>1)scrollBy({top:d,behavior:'instant'});
}
/* « +30 pts » quitte le bouton et s'envole */
function envol(f,m){
  const r=f.bouton?.isConnected&&f.bouton.offsetParent?f.bouton.getBoundingClientRect():f.r;
  const e=creer('div','mis-envol',document.body);e.textContent='+'+(m.xp||0)+' pts';
  /* sur un bouton large, il part vers la droite : le titre reste lisible */
  e.style.left=r.left+r.width*(r.width>220?.76:.5)+'px';e.style.top=r.top+r.height/2+'px';f.fx.push(e);
  /* il grossit en partant : il ne doit pas sortir de l'écran */
  const demi=e.offsetWidth*.62+4;e.style.left=Math.max(demi,Math.min(document.documentElement.clientWidth-demi,parseFloat(e.style.left)))+'px';
  const a=(dy,sc,op)=>({translate:'-50% calc(-50% - '+dy+'px)',scale:String(sc),opacity:op});
  const duree=f.court?900:1100;
  e.animate([{...a(0,.5,0),easing:'cubic-bezier(.2,.9,.3,1.5)'},{...a(30,1.22,1),offset:.2},{...a(34,1,1),offset:.34,easing:'linear'},{...a(44,1,1),offset:.7,easing:'ease-in'},a(96,.85,0)],{duration:duree,fill:'both'});
  setTimeout(()=>e.remove(),duree+30);
}
/* niveau ou parcours terminé : une bannière et un éclat plus large */
function bravo(b){
  document.querySelectorAll('.mis-bravo').forEach(n=>n.remove());
  const e=creer('div','mis-bravo',document.body);
  e.style.top=menuZone().haut+14+'px';/* sous l'en-tête de l'appli, même si la page a défilé */
  e.innerHTML=`<span>${COCHE}</span><div><b>${b.tout?'Parcours terminé':'Niveau terminé'}</b><small>${b.niveau?esc(b.niveau)+' · ':''}${b.n} mission${b.n>1?'s':''} sur ${b.n}</small></div>`;
  e.animate([{opacity:0,translate:'-50% -26px',scale:'.8',easing:'cubic-bezier(.2,.9,.3,1.4)'},{opacity:1,translate:'-50% 0',scale:'1',offset:.18},{opacity:1,translate:'-50% 0',scale:'1',offset:.86,easing:'ease-in'},{opacity:0,translate:'-50% -14px',scale:'.96'}],{duration:1800,fill:'both'});
  setTimeout(()=>e.remove(),1830);
  setTimeout(()=>{if(!e.isConnected)return;const r=e.getBoundingClientRect();burst({x:r.left+r.width/2,y:r.top+r.height/2},40,1.5,800)},220);
}
/* le niveau ou le parcours terminé se salue une fois, même si la fête est abrégée */
function saluer(f){if(f.saluee||!(f.fin.niveau||f.fin.tout))return;f.saluee=true;compter(f);bravo(f.fin)}
/* le déroulé : coche, reflet, éclats, points, un temps pour savourer, puis repli et barre (accueil : en plus bref) */
function feter(f,m){
  const g=f.ghost,court=f.court,grand=!!(f.fin.niveau||f.fin.tout),pose=g.isConnected&&g.classList.contains('mis-fantome');
  if(pose){
    play(g,[{scale:'1'},{scale:'1.02',offset:.45},{scale:'1'}],{duration:460,delay:60,easing:'ease-out'});
    play(f.bouton,[{scale:'.9'},{scale:'1.05',offset:.55},{scale:'1'}],{duration:380,easing:'ease-out'});
    play(f.rond,[{scale:'.55'},{scale:'1.2',offset:.6},{scale:'1'}],{duration:460,delay:60,easing:'ease-out'});
    g.querySelectorAll('.mis-coche path').forEach(p=>play(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:360,delay:p.closest('.btn')?30:160,easing:'ease-out'}));
    play(g.querySelector('.mis-onde'),[{opacity:.9,scale:'1'},{opacity:0,scale:'2.3'}],{duration:620,delay:380,easing:'ease-out',fill:'none'});
    const reflet=g.querySelector('.mis-reflet');
    if(reflet?.animate)reflet.animate([{translate:'-110% 0'},{translate:'270% 0'}],{pseudoElement:'::after',duration:court?520:760,delay:court?140:300,easing:'ease-in-out'});
  }
  plus(f,court?220:400,()=>{const p=f.rond?.isConnected?f.rond.getBoundingClientRect():f.r;burst({x:p.left+p.width/2,y:p.top+p.height/2},court?14:20,court?.6:.75,court?500:700)});
  plus(f,court?160:380,()=>envol(f,m));
  if(grand)plus(f,court?500:950,()=>saluer(f));
  if(pose)plus(f,court?900:grand?1650:1350,()=>sortir(f,court?200:260));
  else plus(f,1400,()=>finir(f,false));/* plus de carte à habiller : éclats et points seulement */
}

const baseMission=ACT.missionDone;
ACT.missionDone=el=>{
  const id=el.dataset.id,avant=S.missions[id]||{},deja=!!(avant.done||avant.pending);
  const carte=el.closest('.mis'),court=!!carte&&!!carte.closest('.missions'),r=el.getBoundingClientRect();/* court : à l'accueil */
  const clavier=el.matches(':focus-visible');
  /* à l'accueil : les cartes présentes avant la validation, et celles qui suivaient la carte touchée */
  const vues=court?cartesAccueil().map(idCarte):[],apres=court?vues.slice(vues.indexOf(id)+1):[];
  let f=null;
  if(carte&&!deja&&!calm.matches&&el.animate){
    let tete=court?null:carte.previousElementSibling;while(tete&&!tete.matches('.mis-niveau'))tete=tete.previousElementSibling;
    const m=D.missions.find(x=>x.id===id)||{};
    f={id,court,vues,apres,clavier,ghost:carte,tete,niveau:+m.level||0,ordre:+m.ordre||0,r,cle:cleFete(),comptee:false,minuteurs:[],fx:[],cachees:new Set(),
      jourAvant:document.querySelector('main .mis.jour:not(.mis-fantome) .mis-tete')?.dataset.id,fin:{}};
    FETES.add(f);
  }
  const autres=[...FETES].filter(x=>x!==f);
  if(f)f.haut=carte.getBoundingClientRect().top;
  COMPTEE=null;baseMission(el);
  const m=COMPTEE;
  if(!m){
    if(f)FETES.delete(f);
    /* demande au coach : rien n'est terminé, juste l'étiquette qui part */
    if(!deja&&(S.missions[id]||{}).pending){
      autres.forEach(abreger);
      const c=document.querySelector('main .mis-tete[data-id="'+CSS.escape(id)+'"]')?.closest('.mis');
      play(c?.querySelector(court?'.mis-mot':'.tag.warn'),[{opacity:0,translate:'-26px 8px',scale:'.7'},{opacity:1,translate:'0 0',scale:'1'}],{duration:480});
      /* quatre missions en attente : la cinquième entre en bas */
      if(court)cartesAccueil().filter(n=>!vues.includes(idCarte(n))&&!n.classList.contains('mis-cachee')).forEach(n=>play(n,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:340,easing:DOUX}));
    }
    return;
  }
  autres.forEach(abreger);
  if(f){f.fin=bilan(m);ancrer(f)}
  /* le bouton a pu disparaître : le clavier passe à la mission qui suit, sans rien faire défiler */
  if(document.activeElement===document.body){
    let cible=null;
    if(!court){
      const L=[...document.querySelectorAll('main .mis:not(.mis-fantome):not(.mis-cachee)')];
      const c=L.find(x=>+x.dataset.ordre>(+m.ordre||0))||L[L.length-1];
      cible=c?c.querySelector('.mis-tete'):document.querySelector('main .mis-seg button.on');
    }else if(clavier){/* la mission qui prend sa place, sinon la dernière */
      const L=cartesAccueil().filter(n=>!n.matches('.mis-fantome,.mis-cachee'));
      const c=apres.map(x=>L.find(n=>idCarte(n)===x)).find(Boolean)||L[L.length-1];
      cible=c?c.querySelector('.mis-valider')||c.querySelector('.mis-tete'):document.querySelector('main .missions>.mis-vide:not(.mis-cachee)');
    }
    cible?.focus({preventScroll:true});if(f)f.foyer=document.activeElement;
  }
  if(f)feter(f,m);
  else if(!calm.matches)burst({x:r.left+r.width/2,y:r.top+r.height/2});
};
/* ouvrir une carte pendant la fête : la carte s'ouvre tout de suite, la fête se dépêche */
const baseOuvrir=ACT.misOuvrir;
ACT.misOuvrir=el=>{baseOuvrir(el);FETES.forEach(abreger)};

const baseFav=ACT.toggleFavorite;
ACT.toggleFavorite=el=>{
  const {id,kind}=el.dataset;baseFav(el);
  play(document.querySelector('[data-act="toggleFavorite"][data-id="'+CSS.escape(id)+'"][data-kind="'+kind+'"]'),[{scale:'.86'},{scale:'1'}]);
};

/* ---------- feuilles : fermeture animée via un fantôme inerte ; remplacement sans rejouer l'entrée ---------- */
const baseOpen=openSheet,baseClose=closeSheet;
let swapping=false;
closeSheet=function(){
  const s=document.getElementById('sheet');
  if(!s||swapping||calm.matches||!s.animate)return baseClose();
  /* les ids sont retirés tout de suite pour ne pas gêner le code qui suit */
  s.removeAttribute('id');s.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  s.inert=true;s.style.pointerEvents='none';finFiche();
  const o={duration:180,easing:'ease-in',fill:'forwards'};
  s.animate([{opacity:1},{opacity:0}],o);
  /* une seule image clé : part de la position actuelle (geste en cours compris) */
  if(s.firstElementChild)s.firstElementChild.animate([{translate:s.dataset.swiped?'0 100%':'0 24px'}],o);
  setTimeout(()=>s.remove(),190);
};
openSheet=function(html){
  const had=!!document.getElementById('sheet');
  swapping=true;try{baseOpen(html)}finally{swapping=false}
  const bg=document.getElementById('sheet'),n=bg&&bg.firstElementChild;if(!n)return;
  swipe(bg,n);
  if(had){bg.classList.add('bx-swap');return}
  const t=recentTap();if(t)align();
  if(!t||calm.matches)return;
  bg.classList.add('bx-from');
  const r=n.getBoundingClientRect();
  play(n,[{opacity:0,translate:(t.x-r.left-r.width/2)*.6+'px '+(t.y-r.top-r.height/2)*.6+'px',scale:'.8'},{opacity:1,translate:'0 0',scale:'1'}],{duration:340});
};
/* glisser vers le bas ferme la fiche, seulement quand son défilement est tout en haut */
function swipe(bg,n){
  let x0,y0,dy=0,on=false;
  n.addEventListener('touchstart',e=>{on=e.touches.length===1&&n.scrollTop<=0&&!e.target.closest('input,textarea,select');x0=e.touches[0].clientX;y0=e.touches[0].clientY;dy=0},{passive:true});
  n.addEventListener('touchmove',e=>{
    if(!on)return;
    const d=e.touches[0].clientY-y0;
    if(!dy&&(d<=0||Math.abs(e.touches[0].clientX-x0)>d)){on=false;return}
    e.preventDefault();dy=Math.max(0,d);n.style.translate='0 '+dy+'px';
  },{passive:false});
  const end=e=>{
    if(!on)return;on=false;
    if(e.type==='touchend'&&dy>90){bg.dataset.swiped='1';closeSheet();return}
    if(dy){n.style.translate='';play(n,[{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:220})}
  };
  n.addEventListener('touchend',end);n.addEventListener('touchcancel',end);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('sheet'))closeSheet()});

/* ---------- un seul profil ----------
   L'appli (« landit-etat ») fait foi pour le nom, le rôle et l'objectif ; la bibliothèque (« landit.v1 ») les recopie
   à l'ouverture et renvoie ses changements. user.lienObjectif = dernier objectif reçu de l'appli : tant qu'il ne
   bouge pas, un trick choisi ici et absent de l'arbre reste en place. */
/* figure de l'arbre de l'appli -> trick de la bibliothèque (pour un même trick, la première ligne l'emporte) */
const PONT={'k-cork':'cork',cork:'cork',round:'rondade',back:'salto-arriere',bhs:'flic-flac',triple:'triple-cork',
  'k-hook':'hook','k-balar':'balayage-arriere','k-balav':'balayage-avant','k-round':'round','k-skip-hook':'skip-hook','k-360':'pop-360',
  'k-360-hyper':'pop-360-hyper','k-palmkick':'palmkick','k-ekick':'ekick','k-tornado':'tornado','k-540':'540','k-blaster':'blaster-scoot',
  'k-machine':'machine','k-spyder':'spyder','k-coindrop':'coin-drop','k-raiz':'raiz','k-narabong':'narabong','k-feilong':'feilong',
  'k-mcdirty':'mcdirty','k-wacknife':'wacknife','k-gainer':'gainer','k-720':'cheat-720','k-720-double':'cheat-720-double',
  'k-sideswipe':'sideswipe','k-jacknife':'jacknife','k-swing-900':'swing-900','k-900':'cheat-900','k-dragonfly':'cork-dragonfly',
  'k-snapuswipe':'snapu','k-900-hyper':'cheat-900-hyper','k-swipe-knife':'swipe-knife','k-double-snapu':'dub-snapu',
  'k-1080':'cheat-1080','k-hurriken':'hurricane-kick','k-1260':'cheat-1260','k-1440':'cheat-1440','k-1620':'cheat-1620'};
const trickDe=id=>PONT[id]&&TR[PONT[id]]?PONT[id]:'arbre-'+id;
const noeudDe=id=>!id?null:id.startsWith('arbre-')?id.slice(6):Object.keys(PONT).find(k=>PONT[k]===id)||null;
/* « Choisis ton objectif » : la règle est celle de l'appli (page.html, etapeChoix). Un trick pris ici et absent de l'arbre
   compte comme un choix : l'appli n'en sait rien, la bibliothèque le montre. */
objectifAChoisir=()=>{try{return !!W&&!!W.etapeChoix()&&(!S.user.targetTrick||S.user.targetTrick===trickDe(S.user.lienObjectif))}catch(e){return false}};
/* reprendre ici la figure de départ est aussi un choix : l'objectif de l'appli ne change pas, elle doit l'apprendre */
objectifChoisi=id=>{try{if(W&&!S.avantDemo&&noeudDe(id)===W.profilCommun().objectif)W.finirChoix()}catch(e){console.error(e)}};
/* les figures sans fiche dans la bibliothèque y gardent leur nom : objectif lisible, hors de l'arbre et des compteurs */
function figuresArbre(){
  for(const x of W.profilCommun().noeuds)if(trickDe(x.id).startsWith('arbre-'))
    TR['arbre-'+x.id]={id:'arbre-'+x.id,name:x.nom,summary:x.desc,branch:x.kicks?'kicks':'acro',level:0,level_display:'Arbre',type:'trick',
      pre:{et:x.deps.map(d=>PONT[d]).filter(d=>d&&TR[d]),ou:[]},finitions:[],aliases:[],steps:[],mistakes:[],safety:''};
}
/* sans stockage, le profil recopié reste valable en mémoire */
const persister=()=>{if(!ecrire())SUR=JSON.stringify(S)};
function lier(){recopierProfil();persister();signalerEcriture()}
/* L'appli vers la bibliothèque. Pendant la démo (S.avantDemo), rôle et objectif ne suivent l'appli que si elle en change,
   et rien ne remonte jamais dans « landit-etat ». */
recopierProfil=function(){
  const u=S.user,demo=!!S.avantDemo;let p=W.profilCommun();
  const premier=u.lienObjectif===undefined;
  if(premier&&!demo&&!S.settings.demo){/* première liaison : on ne perd pas ce qui n'existait que dans la bibliothèque */
    if(!p.nom&&u.name)W.majProfilCommun({nom:u.name});
    const n=noeudDe(u.targetTrick),x=p.noeuds.find(x=>x.id===n);
    if(p.objectif==='k-900'&&x&&!x.fait)W.majProfilCommun({objectif:n});
    p=W.profilCommun();
  }
  if(p.nom)u.name=p.nom;
  if(!demo||p.role!==u.lienRole)u.role=p.role==='organisateur'?'evenement':p.role;
  u.lienRole=p.role;
  if(p.objectif!==u.lienObjectif){
    const cible=trickDe(p.objectif);
    if(u.targetTrick!==cible){if(premier&&u.targetTrick)u.objectifAvant=u.targetTrick;u.targetTrick=cible}
    u.lienObjectif=p.objectif;
  }
  u.lienCible=u.targetTrick;
  if(!u.onboarded){
    if(!Object.keys(S.concepts).length&&!Object.keys(S.progress).length)applyStart(0);
    u.onboarded=true;
  }
};
function remonter(){
  if(S.avantDemo)return;
  const u=S.user,p=W.profilCommun(),maj={},role=u.role==='evenement'?'organisateur':u.role;
  if(u.name&&u.name!==p.nom)maj.nom=u.name;
  if(role!==p.role)maj.role=role;
  if(u.targetTrick&&u.targetTrick!==u.lienCible){
    const n=noeudDe(u.targetTrick),x=p.noeuds.find(x=>x.id===n);
    if(x&&!x.fait){maj.objectif=n;u.lienObjectif=n}
    else if(!x)toast('Ce trick n’est pas dans l’arbre : l’objectif de l’arbre ne change pas');
    u.lienCible=u.targetTrick;persister();
  }
  if(role!==u.lienRole){u.lienRole=role;persister()}
  if(Object.keys(maj).length)W.majProfilCommun(maj);
}

/* changement de jour (l'appli ouverte) : date, séance du jour et « reviens demain » se remettent à jour */
let jourVu=today();
const horloge=setInterval(()=>{const j=today();if(j!==jourVu){jourVu=j;rafraichir()}},1000);
addEventListener('pagehide',()=>clearInterval(horloge));

if(W){try{
  /* l'appli annonce ses changements de points : les nombres changent sur place, sans rien écrire */
  const pts=()=>{try{majChiffres()}catch(e){console.error(e)}};
  P.addEventListener('landit:points',pts);addEventListener('pagehide',()=>P.removeEventListener('landit:points',pts));
  figuresArbre();lier();PROFIL_PRET=true;subscribe(remonter);
  root.classList.add('bx-fleche');/* la flèche retour est dans l'en-tête de l'appli */
  if(accueil){
    root.classList.add('bx-accueil');const ici=monCoach?'coach':null;
    /* tout ce qui quitte l'écran s'ouvre dans l'appli : son arbre, ou la page Bibliothèque */
    const ailleurs=tab=>{if(tab==='tree')W.go('tree');else if(tab==='coach'&&S.user.role==='pratiquant')W.voirMonCoach();else W.ouvrirBiblio({tab})};
    go=tab=>{if(tab===(ici||TABS[S.user.role][0][0])){memeOnglet=!!R.screen;R.screen=null;R.scan=null;render();memeOnglet=false;return}ailleurs(tab)};
    open=(screen,param)=>{
      /* le scanner et le QR restent dans l'onglet « Mon coach » ; les fiches s'ouvrent dans la Bibliothèque */
      if(monCoach&&(screen==='scan'||screen==='myqr')){R.screen=screen;R.param=param;R.scan=null;render();W.scrollTo(0,0);return}
      W.ouvrirBiblio({screen,param})};
    back=()=>W.retourArriere();
    /* choix fait ailleurs, même sans changer de figure : le bloc habituel revient */
    addEventListener('storage',e=>{if(e.key==='landit-ouverture')render()});
    render();
    const app=document.getElementById('app');
    new ResizeObserver(caler).observe(app);caler();
    const visible=()=>{const r=frame.getBoundingClientRect(),haut=Math.max(0,headH()-r.top),bas=Math.min(r.height,W.innerHeight-footH()-r.top);
      root.style.setProperty('--vt',haut+'px');root.style.setProperty('--vh',Math.max(240,bas-haut)+'px')};
    visible();W.addEventListener('scroll',visible,{passive:true});W.addEventListener('resize',visible);document.addEventListener('click',visible,true);
    addEventListener('pagehide',()=>{W.removeEventListener('scroll',visible);W.removeEventListener('resize',visible)});
    const c=monCoach&&W.prendreCible();if(c&&c.etat)remettre(c.etat);
    suivre();
  }else{
    /* « Aujourd'hui » du pratiquant est l'accueil de l'appli : pas de doublon ici */
    TABS.pratiquant=TABS.pratiquant.filter(t=>t[0]!=='today'&&t[0]!=='coach');/* « Mon coach » est dans Coachs / Événements */
    const aller=go;
    go=tab=>{const p=S.user.role==='pratiquant';if(p&&tab==='today')W.go('home');else if(p&&tab==='coach')W.voirMonCoach();else{memeOnglet=tab===R.tab&&!!R.screen;aller(tab);memeOnglet=false}};
    back=()=>W.retourArriere();
    render();
    const c=W.prendreCible();
    if(c&&c.etat){const t=c.etat;
      /* la racine de l'onglet d'abord : le retour du navigateur y ramène, comme après une ouverture normale */
      if(t.screen){R.tab=t.tab;R.screen=null;R.param=null;navReplace();navPush()}
      remettre(t);navReplace()}
    else if(c&&c.screen)open(c.screen,c.param);else if(c)go(c.tab);
    suivre();
  }
}catch(e){console.error(e)}}else PROFIL_PRET=true;

try{logo();indicators();links(cibleChoisie(),true)}catch(e){console.error(e)}
cascade(0,14);bars();
})();
