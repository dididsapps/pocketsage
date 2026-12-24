// PocketSage — Mon Monde : « Ma boutique » (magasin d'habits). Inventaire, réassort, habillage, caisse, vitrine.
// Dessins originaux en SVG. Textes en français, traduits à l'affichage par i18n-ui.js (un nœud = une phrase fixe).
(function(){
'use strict';
const M=()=>window.__mp;
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const niveau=()=>{const a=M().age();return a<7?0:a<10?1:2;};
function etat(){const e=M().X();e.boutique=e.boutique||{etoiles:0,vitrine:[],fond:0};return e.boutique;}
const son=()=>{try{sndTap();}catch(e){}};

// ── Articles : dessin dans le repère du mannequin (120×220) ─────────────
const COUL=[['rouge','Rouge','#e63946'],['bleu','Bleu','#3a86ff'],['jaune','Jaune','#ffbe0b'],['vert','Vert','#2a9d5c'],['violet','Violet','#8e5bd9'],['rose','Rose','#ff70a6']];
const C=id=>COUL.find(c=>c[0]===id);
const S='stroke="#2b2d42" stroke-width="1.6" stroke-linejoin="round"';
const P=(d,f)=>`<path d="${d}" fill="${f}" ${S}/>`;
const L=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c||'#fff'}" stroke-width="${w||2}" stroke-linecap="round"/>`;
// nom, pluriel, place sur le mannequin, prix, étoiles requises, cadrage de la vignette, dessin
const ART={
 tee:['T-shirt','T-shirts','haut',4,0,'26 52 68 66',f=>P('M46 60 L32 68 L36 84 L45 80 L45 114 L75 114 L75 80 L84 84 L88 68 L74 60 Q60 70 46 60Z',f)],
 pull:['Pull','Pulls','haut',7,0,'20 52 80 76',f=>P('M46 59 L30 68 L24 112 L35 115 L43 86 L43 118 L77 118 L77 86 L85 115 L96 112 L90 68 L74 59 Q60 68 46 59Z',f)+L('M45 112H75M50 80l5 6 5-6 5 6 5-6')],
 pantalon:['Pantalon','Pantalons','bas',8,0,'30 106 60 84',f=>P('M44 110H76L79 184H64L60 134L56 184H41Z',f)+L('M46 116H74',1.6)],
 short:['Short','Shorts','bas',5,0,'34 104 52 52',f=>P('M44 110H76L79 146H63L60 132L57 146H41Z',f)+L('M46 116H74',1.6)],
 jupe:['Jupe','Jupes','bas',6,3,'30 104 60 56',f=>P('M46 110H74L86 152Q60 161 34 152Z',f)+L('M53 118L48 150M67 118L72 150',1.6)],
 robe:['Robe','Robes','robe',9,0,'26 54 68 106',f=>P('M47 60L36 68L40 82L47 78L48 106L32 154Q60 166 88 154L72 106L73 78L80 82L84 68L73 60Q60 70 47 60Z',f)+L('M48 106H72')],
 salopette:['Salopette','Salopettes','bas',10,20,'30 68 60 122',f=>P('M48 78H72V108H76L79 184H64L60 134L56 184H41L44 108H48Z',f)+L('M49 80L46 62M71 80L74 62',3,f)+L('M54 90H66V100H54Z',1.6)],
 manteau:['Manteau','Manteaux','veste',14,0,'20 52 80 108',f=>P('M46 59L29 68L23 114L35 117L42 90L37 154H83L78 90L85 117L97 114L91 68L74 59L60 76Z',f)+L('M60 76V152',1.6,'#2b2d42')+'<g fill="#fff"><circle cx="66" cy="94" r="2.4"/><circle cx="66" cy="112" r="2.4"/><circle cx="66" cy="130" r="2.4"/></g>'],
 impermeable:['Imperméable','Imperméables','veste',12,3,'20 42 80 118',f=>P('M46 59L29 68L23 114L35 117L42 90L34 154H86L78 90L85 117L97 114L91 68L74 59Q76 46 60 50Q44 46 46 59Z',f)+L('M60 62V152',2)+L('M44 130h9M67 130h9',3)],
 cape:['Cape étoilée','Capes étoilées','veste',15,15,'18 52 84 120',f=>P('M46 62Q20 100 22 168Q34 160 42 166L44 82Q60 72 76 82L78 166Q86 160 98 168Q100 100 74 62Q60 72 46 62Z',f)+'<g fill="#fff"><path d="M31 110l2 5 5 0-4 3 2 5-5-3-4 3 1-5-4-3 5 0z"/><path d="M88 134l2 5 5 0-4 3 2 5-5-3-4 3 1-5-4-3 5 0z"/></g>'],
 bottes:['Bottes','Paires de bottes','pieds',9,0,'30 154 60 46',f=>P('M42 160H56V194H32Q30 184 42 182Z',f)+P('M64 160H78V182Q90 184 88 194H64Z',f)+L('M43 165H55M65 165H77')],
 baskets:['Baskets','Paires de baskets','pieds',8,0,'30 172 60 28',f=>P('M42 180H56V194H32Q30 184 42 180Z',f)+P('M64 180H78Q90 184 88 194H64Z',f)+L('M34 191H54M66 191H86M45 184l8 3M75 184l-8 3')],
 sandales:['Sandales','Paires de sandales','pieds',5,0,'30 174 60 24',f=>P('M33 189H56V195H33Z',f)+P('M64 189H87V195H64Z',f)+L('M38 189L50 182L55 189M82 189L70 182L65 189',3.4,f)],
 bonnet:['Bonnet','Bonnets','tete',4,0,'34 0 52 42',f=>P('M42 30Q40 8 60 7Q80 8 78 30Z',f)+P('M40 27H80V36H40Z',f)+'<circle cx="60" cy="7" r="6" fill="#fff" '+S+'/>'+L('M45 31.5H75',1.4)],
 casquette:['Casquette','Casquettes','tete',4,0,'34 6 64 34',f=>P('M42 30Q42 11 60 11Q78 11 78 30Z',f)+P('M70 26Q94 24 94 32L70 32Z',f)+'<circle cx="60" cy="11" r="2.5" fill="#fff"/>'],
 chapeau:['Chapeau de soleil','Chapeaux de soleil','tete',6,10,'24 4 72 36',f=>P('M44 28Q42 8 60 8Q78 8 76 28Z',f)+'<ellipse cx="60" cy="29" rx="32" ry="6" fill="'+f+'" '+S+'/>'+L('M45 23Q60 27 75 23',3)],
 lunettes:['Lunettes de soleil','Lunettes de soleil','yeux',5,6,'40 28 40 20',f=>`<g fill="#333" stroke="${f}" stroke-width="3"><circle cx="52" cy="38" r="6"/><circle cx="68" cy="38" r="6"/></g>`+L('M58 37q2-2 4 0',2.4,f)],
 echarpe:['Écharpe','Écharpes','cou',4,6,'40 50 40 54',f=>P('M46 55Q60 66 74 55L75 64Q60 75 45 64Z',f)+P('M64 67L74 65L78 100L67 101Z',f)+L('M68 94H77M67 87H75',1.6)]};
const nb=()=>etat().etoiles;
const dispo=()=>Object.keys(ART).filter(k=>ART[k][4]<=nb());
const vign=(k,coul,w)=>`<svg viewBox="${ART[k][5]}" width="${w||40}" height="${w||40}" aria-hidden="true">${ART[k][6](C(coul)[2])}</svg>`;
const nom=k=>`<span>${ART[k][0]}</span>`;
const noms=k=>`<span>${ART[k][1]}</span>`;
const nomC=c=>`<span>${C(c)[1]}</span>`;
const pastille=c=>`<i class="bt-dot" style="background:${C(c)[2]}"></i>`;

const ORDRE=['bas','pieds','haut','robe','veste','cou','yeux','tete'];
function mannequin(porte,peau,cheveux){
  const corps=`<ellipse cx="60" cy="199" rx="36" ry="6" fill="#0002"/>
   <path d="M38 38Q34 14 60 14Q86 14 82 38L84 54H36Z" fill="${cheveux}"/>
   <path d="M49 110V192H57L60 134L63 192H71V110Z" fill="${peau}"/><ellipse cx="50" cy="191" rx="8" ry="4" fill="${peau}"/><ellipse cx="70" cy="191" rx="8" ry="4" fill="${peau}"/>
   <path d="M46 62L33 70L28 116L35 117L44 84V112H76V84L85 117L92 116L87 70L74 62Z" fill="${peau}"/><rect x="55" y="50" width="10" height="14" fill="${peau}"/>
   <path d="M47 63H73L76 112H44Z" fill="#fff" stroke="#ccd"/>
   <circle cx="60" cy="37" r="18" fill="${peau}"/><path d="M42 34Q44 17 60 18Q76 17 78 34Q68 30 62 24Q54 32 42 34Z" fill="${cheveux}"/>
   <g fill="#2b2d42"><circle cx="53" cy="39" r="2"/><circle cx="67" cy="39" r="2"/></g><path d="M54 46Q60 51 66 46" fill="none" stroke="#2b2d42" stroke-width="1.8" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 206" class="bt-man" role="img">${corps}${ORDRE.map(s=>porte[s]?ART[porte[s].k][6](C(porte[s].c)[2]):'').join('')}</svg>`;
}
const PEAUX=['#f8d5b8','#e0ac69','#a5673f','#6f4329'],CHEV=['#3b2417','#c8702a','#f2c14e','#1d1d28'];

// ── Fenêtre unique : on remplace son contenu d'un écran à l'autre ───────
function style(){if(document.getElementById('bt-css'))return;const s=document.createElement('style');s.id='bt-css';s.textContent=`
.bt{overflow-x:hidden}.mp-box.bt h3{margin:0 54px 10px 0;min-height:36px}.bt button{font-family:inherit;color:#222;touch-action:manipulation}
.bt-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}
.bt-top button{border:0;border-radius:12px;background:#f0f0f4;min-height:44px;min-width:44px;font-weight:800;padding:6px 12px}
.bt-menu{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bt-menu button{border:0;border-radius:18px;background:#f3ecff;padding:14px 6px;font-weight:900;font-size:15px}
.bt-menu button:last-child{grid-column:1/-1}.bt-menu big{display:block;font-size:36px}
.bt-rack{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;border-top:4px solid #8d6e63;border-radius:6px;padding:4px 0;margin:6px 0;background:#faf6f0}
.bt-rack svg{display:block}
.bt-grille{display:grid;gap:1px;justify-content:center;background:#faf6f0;border-bottom:4px solid #8d6e63;border-radius:6px;padding:4px;margin:4px 0}
.bt-tab{width:100%;border-collapse:collapse;font-size:13px;text-align:center}.bt-tab td,.bt-tab th{border:1px solid #ddd;padding:4px 2px;vertical-align:middle}
.bt-tab td.faux,.bt-ligne.faux{background:#ffd7d7}.bt-tab td.juste{background:#d8f5dd}
.bt-pm{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}.bt-pm button{width:40px;height:44px;border:0;border-radius:10px;background:#e8e8f0;font-size:22px;font-weight:900;padding:0}
.bt-pm b{display:inline-block;min-width:24px;font-size:19px;text-align:center}
.bt-in{width:74px;height:44px;font-size:19px;text-align:center;border:2px solid #bbb;border-radius:10px;background:#fff;color:#222}
.bt-ligne{display:flex;align-items:center;gap:6px;justify-content:space-between;border:1px solid #e4e4ee;border-radius:12px;padding:6px;margin:6px 0;font-size:13px}
.bt-ligne .info{flex:1;min-width:0;line-height:1.5}
.bt-bulle{display:flex;gap:8px;align-items:center;background:#fff6dd;border-radius:14px;padding:8px 10px;font-size:14px;line-height:1.5}
.bt-bulle .txt{flex:1}.bt-say{border:0;background:#fff;border-radius:12px;min-width:44px;min-height:44px;font-size:20px}
.bt-habille{display:flex;gap:8px;margin-top:8px;align-items:flex-start}.bt-man{width:42%;max-width:190px;flex:none;background:#eef7ff;border-radius:14px}
.bt-coul{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-bottom:6px}.bt-coul button{width:40px;height:40px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #ccc;padding:0}
.bt-coul button.on{border-color:#222;box-shadow:0 0 0 2px #222}
.bt-arts{display:grid;grid-template-columns:repeat(auto-fill,minmax(48px,1fr));gap:4px}.bt-arts button{border:2px solid #e4e4ee;border-radius:12px;background:#fff;padding:2px;min-height:50px;font-size:11px}
.bt-arts button.on{border-color:#2b9348;background:#e6f7e9}.bt-arts button svg{display:block;margin:auto}.bt-arts button span{display:block}
.bt-dot{display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:middle;border:1px solid #0003;margin:0 4px}
.bt-act{display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap}.bt-act button{border:0;border-radius:14px;padding:12px 18px;font-weight:900;font-size:16px;background:#2b9348;color:#fff;min-height:46px}
.bt-act button.sec{background:#eee;color:#333}
.bt-msg{margin-top:10px;background:#fff0f0;border-radius:12px;padding:8px 10px;font-size:14px;text-align:center}.bt-msg>div{margin:2px 0}
.bt-pieces{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
.bt-pieces button{min-width:46px;height:46px;border-radius:23px;border:3px solid #c99700;background:#ffe066;font-weight:900;font-size:15px}
.bt-plateau{min-height:60px;border:2px dashed #bbb;border-radius:14px;align-items:center}
.bt-vitrine{display:block;width:100%;border:8px solid #8d6e63;border-radius:12px;box-sizing:border-box;touch-action:manipulation}`;
  document.head.appendChild(s);}
let ov=null;
function ecran(titre,html,retour){
  if(!ov||!ov.isConnected){ov=M().modal('','bt');}
  const box=ov.querySelector('.mp-box'),x=box.querySelector('.mp-x');
  const d=document.createElement('div');
  d.innerHTML=`<h3>${titre}</h3><div class="bt-top">${retour?'<button class="bt-back" aria-label="Retour">⬅️</button>':'<span></span>'}<span>⭐ <b>${nb()}</b></span></div>${html}`;
  box.replaceChildren(x,d);box.scrollTop=0;
  const b=d.querySelector('.bt-back');if(b)b.onclick=menu;
  return d;
}
function efface(d){const m=d.querySelector('.bt-msg');if(m)m.remove();}
function message(d,lignes){let m=d.querySelector('.bt-msg');if(!m){m=document.createElement('div');m.className='bt-msg';d.querySelector('.bt-act').before(m);}
  m.innerHTML=lignes.map(l=>`<div>${l}</div>`).join('');m.scrollIntoView({block:'nearest'});}
// réussite : étoile, salaire (3 par jour et par activité), nouveaux articles
function gagne(act,encore,explication){
  const B=etat(),avant=dispo();B.etoiles++;
  const nouveaux=dispo().filter(k=>!avant.includes(k));
  const pay=M().unePaie('job:boutique-'+act,3)?10+niveau()*5:0;
  M().coins(pay);M().xp(10);M().joie(8);M().save();M().star();
  const d=ecran('🎉 <span>Bravo, c’est parfait !</span>',`${explication?`<p class="mp-q">${explication}</p>`:''}
    <p class="mp-q">${pay?`<span>Ton salaire :</span> <b>${pay} 🪙</b>`:'<span>Tu t’entraînes : le salaire reviendra demain.</span>'}</p>
    <p class="mp-q">⭐ <span>Une étoile de plus pour ta boutique !</span></p>
    ${nouveaux.map(k=>`<p class="mp-q">🎁 <span>Nouvel article :</span><br>${vign(k,'violet',70)}<br><b>${nom(k)}</b></p>`).join('')}
    <div class="bt-act"><button class="bt-again">🔁 <span>Encore</span></button><button class="bt-fin sec">🏬 <span>La boutique</span></button></div>`);
  d.querySelector('.bt-again').onclick=encore;d.querySelector('.bt-fin').onclick=menu;
}
// première réponse de l'exercice seulement
function note(ex,ok){if(ex.note)return;ex.note=1;M().compte(ok);}
// compteur − n +
function compteur(el,val,max,change,pas){
  el.className='bt-pm';
  const dessine=()=>{el.innerHTML=`<button data-d="-1" aria-label="Moins">−</button><b>${val}</b><button data-d="1" aria-label="Plus">+</button>`;
    el.querySelectorAll('button').forEach(b=>b.onclick=()=>{val=Math.max(0,Math.min(max,val+(+b.dataset.d)*(pas||1)));son();dessine();change(val);});};
  dessine();
}

// ── 1. Inventaire ───────────────────────────────────────────────────────
function inventaire(){
  const n=niveau(),ex={};
  if(n===2)return reserve(ex);
  const types=shuffle(dispo().filter(k=>ART[k][2]!=='yeux'&&ART[k][2]!=='cou')).slice(0,n?3:2+rnd(2));
  const coul=shuffle(COUL.map(c=>c[0])).slice(0,n?2:types.length);
  const cases=[];types.forEach((k,i)=>(n?coul:[coul[i]]).forEach(c=>cases.push({k,c,q:n?1+rnd(4):1+rnd(5),v:0})));
  const habits=shuffle(cases.flatMap(x=>Array(x.q).fill(x)));
  const corps=n?`<table class="bt-tab"><tr><th></th>${coul.map(c=>`<th>${pastille(c)}<br>${nomC(c)}</th>`).join('')}</tr>
      ${types.map(k=>`<tr><th>${vign(k,coul[0],30)}<br>${noms(k)}</th>${coul.map(c=>`<td><span data-i="${cases.findIndex(x=>x.k===k&&x.c===c)}"></span></td>`).join('')}</tr>`).join('')}</table>`
    :`<table class="bt-tab">${cases.map((x,i)=>`<tr><th>${vign(x.k,x.c,54)}</th><td><span data-i="${i}"></span></td></tr>`).join('')}</table>`;
  const d=ecran('📋 <span>Inventaire</span>',`<p class="mp-q">${n?'<span>Compte les habits du portant et remplis le tableau.</span>':'<span>Compte !</span> 👀'}</p>
    <div class="bt-rack">${habits.map(x=>vign(x.k,x.c,n?44:56)).join('')}</div>${corps}
    <div class="bt-act"><button class="bt-ok">✅ <span>Vérifier</span></button></div>`,true);
  d.querySelectorAll('[data-i]').forEach(el=>{const x=cases[+el.dataset.i];compteur(el,0,20,v=>{x.v=v;el.parentNode.className='';efface(d);});});
  d.querySelector('.bt-ok').onclick=()=>{
    let faux=0;d.querySelectorAll('[data-i]').forEach(el=>{const x=cases[+el.dataset.i],ok=x.v===x.q;el.parentNode.className=ok?'juste':'faux';if(!ok)faux++;});
    note(ex,!faux);
    if(!faux)return gagne('inventaire',inventaire);
    message(d,['🤔 <span>Recompte les cases rouges.</span>']);
  };
}
// 10 ans et plus : la réserve, avec des rangées à multiplier
function reserve(ex){
  const types=shuffle(dispo().filter(k=>ART[k][2]!=='yeux'&&ART[k][2]!=='cou')).slice(0,3),coul=shuffle(COUL.map(c=>c[0]));
  const piles=types.map((k,i)=>({k,c:coul[i],t:['S','M','L'][rnd(3)],r:3+rnd(3),p:5+rnd(4),s:rnd(4)}));
  piles.forEach(x=>x.q=x.r*x.p+x.s);
  const total=piles.reduce((a,x)=>a+x.q,0);
  const d=ecran('📋 <span>Inventaire de la réserve</span>',`<p class="mp-q"><span>Calcule combien il y a d’articles : les rangées, puis ceux qui sont à part.</span></p>
    ${piles.map((x,i)=>`<div class="bt-ligne" data-l="${i}"><div class="info"><b>${noms(x.k)}</b><br><span>Taille :</span> <b class="no-i18n">${x.t}</b>
      <div class="bt-grille" style="grid-template-columns:repeat(${x.p},22px)">${Array(x.r*x.p).fill(vign(x.k,x.c,22)).join('')}</div>
      ${x.s?`<span>À part :</span> ${Array(x.s).fill(vign(x.k,x.c,22)).join('')}`:''}</div>
      <input class="bt-in" type="number" inputmode="numeric" data-i="${i}" placeholder="?" aria-label="Total"></div>`).join('')}
    <div class="bt-ligne" data-l="3"><div class="info"><b><span>Total de la réserve</span></b></div><input class="bt-in" type="number" inputmode="numeric" data-i="3" placeholder="?" aria-label="Total"></div>
    <div class="bt-act"><button class="bt-ok">✅ <span>Vérifier</span></button></div>`,true);
  d.querySelector('.bt-ok').onclick=()=>{
    const ins=[...d.querySelectorAll('.bt-in')];
    if(ins.some(i=>i.value===''))return message(d,['✏️ <span>Remplis toutes les cases.</span>']);
    let faux=0;ins.forEach((el,i)=>{const ok=+el.value===(i<3?piles[i].q:total);d.querySelector(`[data-l="${i}"]`).classList.toggle('faux',!ok);if(!ok)faux++;});
    note(ex,!faux);
    if(!faux)return gagne('inventaire',inventaire,piles.map(x=>`<span dir="ltr">${x.r} × ${x.p}${x.s?' + '+x.s:''} = <b>${x.q}</b></span>`).join('<br>'));
    message(d,['🤔 <span>Regarde les cases rouges : rangées × articles par rangée, plus ceux à part.</span>']);
  };
}

// ── 2. Réassort avec un budget ──────────────────────────────────────────
function reassort(){
  const n=niveau(),ex={},types=shuffle(dispo()).slice(0,n?3:2),coul=shuffle(COUL.map(c=>c[0]));
  const LOT=5;
  const l=types.map((k,i)=>{const pu=n===0?1+rnd(2):n===1?2+rnd(6):4+rnd(7);
    const besoin=n===0?1+rnd(3):n===1?2+rnd(4):6+rnd(9);
    const lot=n===2?pu*LOT-(3+rnd(6)):0;return {k,c:coul[i],pu,lot,besoin,u:0,g:0};});
  // coût le plus bas possible (lots de 5 pour les grands)
  const mini=x=>{if(!x.lot)return x.pu*x.besoin;let m=1e9;for(let g=0;g<=Math.ceil(x.besoin/LOT);g++)m=Math.min(m,g*x.lot+Math.max(0,x.besoin-g*LOT)*x.pu);return m;};
  const budget=l.reduce((s,x)=>s+mini(x),0)+(n===0?0:n===1?rnd(5):rnd(4));
  const d=ecran('📦 <span>Réassort</span>',`<p class="mp-q">${n?'<span>Commande au moins la quantité demandée, sans dépasser le budget.</span>':'<span>Remplis la boutique !</span>'}</p>
    <p class="mp-q">👛 <span>Budget :</span> <b>${budget} 🪙</b></p>
    ${l.map((x,i)=>`<div class="bt-ligne">${vign(x.k,x.c,44)}<div class="info">${n?`<b>${noms(x.k)}</b><br>`:''}<span>Il en faut :</span> <b>${x.besoin}</b>${n?'':'<br>'+vign(x.k,x.c,34).repeat(x.besoin)}<br>
      <span>Prix d’un :</span> <b>${x.pu} 🪙</b>${x.lot?`<br><span>Lot de 5 :</span> <b>${x.lot} 🪙</b><br><span>Lots :</span> <span data-g="${i}"></span><br><span>À l’unité :</span> `:'<br>'}<span data-u="${i}"></span></div></div>`).join('')}
    <p class="mp-q bt-somme"></p>
    <div class="bt-act"><button class="bt-ok">🚚 <span>Commander</span></button></div>`,true);
  const cout=()=>l.reduce((s,x)=>s+x.u*x.pu+x.g*x.lot,0);
  const somme=()=>{d.querySelector('.bt-somme').innerHTML=n<2?`<span>Total de la commande :</span> <b dir="ltr">${cout()} / ${budget} 🪙</b>`:'';};
  d.querySelectorAll('[data-u]').forEach(el=>{const x=l[+el.dataset.u];compteur(el,0,20,v=>{x.u=v;somme();efface(d);});});
  d.querySelectorAll('[data-g]').forEach(el=>{const x=l[+el.dataset.g];compteur(el,0,6,v=>{x.g=v;somme();efface(d);});});
  somme();
  d.querySelector('.bt-ok').onclick=()=>{
    const manque=l.filter(x=>x.u+x.g*LOT<x.besoin),c=cout(),ok=!manque.length&&c<=budget;
    note(ex,ok);
    if(ok)return gagne('reassort',reassort,`<span>Total de la commande :</span> <b>${c} 🪙</b>`);
    const m=manque.map(x=>`🤔 <span>Il n’y en a pas assez :</span> <b>${noms(x.k)}</b>`);
    if(c>budget)m.push(`💸 <span>Tu dépasses le budget. Ta commande coûte :</span> <b>${c} 🪙</b>`);
    if(c>budget&&n===2)m.push('💡 <span>Compare le prix d’un lot de 5 avec 5 articles à l’unité.</span>');
    message(d,m);
  };
}

// ── 3. Habiller un client ───────────────────────────────────────────────
const SORTIES=[
 {e:'🏖️',m:'☀️',t:'Je vais à la plage.',w:'Il fait très chaud.',besoins:[['haut',['tee','robe']],['bas',['short','jupe','robe']],['pieds',['sandales']],['tete',['casquette','chapeau']]],non:['manteau','impermeable','pull','bonnet','bottes','echarpe','pantalon','cape','salopette']},
 {e:'🏫',m:'🌧️',t:'Je vais à l’école.',w:'Il pleut.',besoins:[['haut',['tee','pull']],['bas',['pantalon','salopette']],['veste',['impermeable','manteau']],['pieds',['bottes']]],non:['sandales','short','chapeau']},
 {e:'⛄',m:'❄️',t:'Je vais jouer dans la neige.',w:'Il fait très froid.',besoins:[['haut',['pull']],['bas',['pantalon','salopette']],['veste',['manteau']],['pieds',['bottes']],['tete',['bonnet']]],non:['short','sandales','jupe','casquette','chapeau']},
 {e:'🎂',m:'🏠',t:'Je vais à un anniversaire.',w:'Il fait doux, à l’intérieur.',besoins:[['haut',['tee','pull','robe']],['bas',['pantalon','jupe','robe','salopette']],['pieds',['baskets','sandales']]],non:['bottes','manteau','impermeable','bonnet','echarpe']},
 {e:'⚽',m:'⛅',t:'Je vais faire du sport.',w:'Il fait doux.',besoins:[['haut',['tee']],['bas',['short','pantalon']],['pieds',['baskets']]],non:['sandales','bottes','robe','jupe','manteau','impermeable','cape','salopette','echarpe']}];
const MANQUE={haut:'Il manque un haut adapté.',bas:'Il manque un bas adapté.',pieds:'Il manque des chaussures adaptées.',veste:'Il manque une veste adaptée.',tete:'Il manque quelque chose sur la tête.'};
function prixMini(s){const min=ids=>Math.min(...ids.filter(k=>dispo().includes(k)).map(k=>ART[k][3]));
  let haut=0,bas=0,autres=0,robe=false;s.besoins.forEach(([p,ids])=>{const sans=ids.filter(k=>k!=='robe');if(p==='haut'){haut=min(sans);robe=ids.includes('robe');}else if(p==='bas')bas=min(sans);else autres+=min(ids);});
  return autres+(robe?Math.min(haut+bas,ART.robe[3]):haut+bas);}
function habiller(){
  const n=niveau(),ex={},s=pick(SORTIES),voulu=pick(COUL)[0],budget=n===2?prixMini(s)+3+rnd(6):0;
  const peau=pick(PEAUX),chev=pick(CHEV),porte={};let coul=voulu;
  const d=ecran('🧍 <span>Habiller le client</span>',`<div class="bt-bulle"><div class="txt">
      ${n?`<span>${s.t}</span> ${s.m} <span>${s.w}</span><br><span>Je voudrais quelque chose dans cette couleur :</span> ${pastille(voulu)}<b>${nomC(voulu)}</b>${budget?`<br><span>Mon budget :</span> <b>${budget} 🪙</b>`:''}`
        :`<div style="font-size:36px">${s.e} ${s.m} ${pastille(voulu)}</div><span>${s.t}</span> <span>${s.w}</span>`}
     </div><button class="bt-say" aria-label="Écouter">🔊</button></div>
    <div class="bt-habille"><div class="bt-mz" style="display:contents"></div><div style="flex:1;min-width:0"><div class="bt-coul">${COUL.map(c=>`<button data-c="${c[0]}" style="background:${c[2]}" aria-label="${c[1]}"></button>`).join('')}</div><div class="bt-arts"></div></div></div>
    ${budget?'<p class="mp-q bt-somme"></p>':''}
    <div class="bt-act"><button class="bt-clear sec">🔄 <span>Tout enlever</span></button><button class="bt-ok">✅ <span>Voilà !</span></button></div>`,true);
  d.querySelector('.bt-say').onclick=()=>M().say(d.querySelector('.bt-bulle .txt').textContent.replace(/\s+/g,' ').trim());
  const mz=d.querySelector('.bt-mz'),arts=d.querySelector('.bt-arts');
  const portes=()=>Object.values(porte).filter(Boolean);
  const cout=()=>portes().reduce((a,x)=>a+ART[x.k][3],0);
  const dessine=()=>{
    mz.innerHTML=mannequin(porte,peau,chev);
    d.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===coul));
    arts.innerHTML=dispo().map(k=>`<button data-k="${k}" aria-label="${ART[k][0]}" class="${porte[ART[k][2]]&&porte[ART[k][2]].k===k?'on':''}">${vign(k,coul,40)}${n===2?`<span>${ART[k][3]} 🪙</span>`:''}</button>`).join('');
    arts.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,p=ART[k][2],x=porte[p];
      if(x&&x.k===k&&x.c===coul)delete porte[p];
      else{porte[p]={k,c:coul};if(p==='robe'){delete porte.haut;delete porte.bas;}else if(p==='haut'||p==='bas')delete porte.robe;}
      son();efface(d);dessine();});
    const so=d.querySelector('.bt-somme');if(so)so.innerHTML=`<span>Prix de la tenue :</span> <b>${cout()} 🪙</b>`;
  };
  d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{coul=b.dataset.c;dessine();});
  d.querySelector('.bt-clear').onclick=()=>{Object.keys(porte).forEach(k=>delete porte[k]);dessine();};
  d.querySelector('.bt-ok').onclick=()=>{
    const ids=portes().map(x=>x.k),m=[];
    ids.filter(k=>s.non.includes(k)).forEach(k=>m.push(`🙅 <span>Cet article ne convient pas :</span> <b>${nom(k)}</b>`));
    s.besoins.forEach(([p,ok])=>{if(!ids.some(k=>ok.includes(k)))m.push(`🤔 <span>${MANQUE[p]}</span>`);});
    if(!portes().some(x=>x.c===voulu))m.push(`🎨 <span>Il manque la couleur demandée :</span> ${pastille(voulu)}<b>${nomC(voulu)}</b>`);
    if(budget&&cout()>budget)m.push('💸 <span>La tenue coûte trop cher pour mon budget.</span>');
    note(ex,!m.length);
    if(!m.length)return gagne('client',habiller,mannequin(porte,peau,chev).replace('class="bt-man"','class="bt-man" style="width:130px"'));
    message(d,m);
  };
  dessine();
}

// ── 4. Caisse : total, soldes (10 ans et plus) et monnaie ───────────────
function caisse(){
  const n=niveau(),ex={};
  const achats=shuffle(dispo()).slice(0,n===0?1+rnd(2):2+rnd(2)).map(k=>({k,c:pick(COUL)[0],p:n===0?1+rnd(4):n===1?ART[k][3]:ART[k][3]*5}));
  const brut=achats.reduce((s,x)=>s+x.p,0),total=n===2?brut*4/5:brut;
  const billet=n===0?10:[10,20,50,100,200,500].find(v=>v>total),rendu=billet-total;
  const tickets=`<div class="bt-rack">${achats.map(x=>`<div style="text-align:center;padding:2px 8px">${vign(x.k,x.c,56)}<b>${x.p} 🪙</b></div>`).join('')}</div>`;
  const monnaie=()=>{
    const pieces=[];
    const d=ecran('🧾 <span>La caisse</span>',`${tickets}
      <p class="mp-q"><span>Total à payer :</span> <b>${total} 🪙</b><br><span>Le client donne :</span> <b>${billet} 🪙</b></p>
      <p class="mp-q"><span>Rends la monnaie !</span></p>
      <div class="bt-pieces">${[1,2,5,10,20,50,100].filter(v=>v<billet&&(n||v<10)).map(v=>`<button data-v="${v}">${v}</button>`).join('')}</div>
      <div class="bt-pieces bt-plateau"></div>
      <div class="bt-act"><button class="bt-clear sec">🔄 <span>Recommencer</span></button><button class="bt-ok">✅ <span>Rendre</span></button></div>`,true);
    const pl=d.querySelector('.bt-plateau');
    const dessine=()=>{pl.innerHTML=pieces.length?pieces.map((v,i)=>`<button data-k="${i}">${v}</button>`).join(''):'<em>Pose les pièces ici</em>';
      pl.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{pieces.splice(+b.dataset.k,1);dessine();});};
    d.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(pieces.length<20)pieces.push(+b.dataset.v);son();dessine();});
    d.querySelector('.bt-clear').onclick=()=>{pieces.length=0;dessine();};
    let essais=0;
    d.querySelector('.bt-ok').onclick=()=>{
      const s=pieces.reduce((a,b)=>a+b,0);note(ex,s===rendu);
      if(s===rendu)return gagne('caisse',caisse,`<b dir="ltr">${billet} − ${total} = ${rendu} 🪙</b>`);
      const m=[s<rendu?'🤔 <span>Il manque de la monnaie.</span>':'🤔 <span>Tu rends trop de monnaie.</span>'];
      if(++essais>=2)m.push(`💡 <span>Compte du total jusqu’à la somme donnée :</span> <b dir="ltr">${total} + ${rendu} = ${billet}</b>`);
      message(d,m);
    };
    dessine();
  };
  if(n===0)return monnaie();
  const d=ecran('🧾 <span>La caisse</span>',`${tickets}
    ${n===2?'<p class="mp-q">🏷️ <b><span>Soldes : −20 % sur tous les articles !</span></b></p>':''}
    <p class="mp-q"><span>Combien le client doit-il payer ?</span></p>
    <div style="text-align:center"><input class="bt-in" type="number" inputmode="numeric" placeholder="?" aria-label="Total"> 🪙</div>
    <div class="bt-act"><button class="bt-ok">✅ <span>Vérifier</span></button></div>`,true);
  d.querySelector('.bt-ok').onclick=()=>{
    const v=d.querySelector('.bt-in').value;if(v==='')return;
    if(+v===total)return monnaie();
    note(ex,false);
    message(d,[n===2?'💡 <span>Additionne les prix, puis enlève 20 % : c’est un cinquième du total.</span>':'🤔 <span>Additionne les prix un par un.</span>']);
  };
}

// ── 5. Vitrine à décorer (dessinée sur canvas) ──────────────────────────
const FONDS=['#cdeafe','#ffe3ef','#e6f7d9','#2b2d5c'];
const DECO={ballon:'Ballon',plante:'Plante',etoile:'Étoile',cadeau:'Cadeau',lampe:'Lampe',guirlande:'Guirlande',mannequin:'Mannequin'};
const images={};
function imageMannequin(i,redessine){
  if(images[i])return images[i];
  const ids=dispo(),porte={};
  const tenues=[['pull','pantalon','bottes','bonnet'],['robe','sandales','casquette'],['tee','short','baskets'],ids.slice(-4)];
  tenues[i%4].forEach((k,j)=>{if(ids.includes(k))porte[ART[k][2]]={k,c:COUL[(i*2+j)%6][0]};});
  const im=new Image();im.onload=redessine;
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mannequin(porte,PEAUX[i%4],CHEV[i%4]).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="240" height="412" '));
  return images[i]=im;
}
function peint(g,o,redessine){
  const x=o.x,y=o.y,c=C(o.c)[2];g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle='#2b2d42';g.lineWidth=1.5;g.lineJoin='round';
  const rect=(a,b,w,h,f)=>{g.fillStyle=f;g.fillRect(a,b,w,h);g.strokeRect(a,b,w,h);};
  if(o.k==='ballon'){g.beginPath();g.moveTo(0,16);g.quadraticCurveTo(8,30,0,46);g.stroke();g.beginPath();g.ellipse(0,0,13,16,0,0,7);g.fill();g.stroke();g.fillStyle='#fff8';g.beginPath();g.ellipse(-5,-6,3,5,.5,0,7);g.fill();}
  else if(o.k==='plante'){g.fillStyle='#2a9d5c';[[-10,-4,-.6],[0,-14,0],[10,-4,.6]].forEach(([a,b,r])=>{g.beginPath();g.ellipse(a,b,6,15,r,0,7);g.fill();g.stroke();});rect(-11,6,22,18,c);}
  else if(o.k==='etoile'){g.beginPath();for(let i=0;i<10;i++){const r=i%2?7:17,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.fill();g.stroke();}
  else if(o.k==='cadeau'){rect(-16,-10,32,26,c);rect(-3,-10,6,26,'#fff');rect(-18,-15,36,7,c);g.beginPath();g.ellipse(-6,-19,6,4,.4,0,7);g.ellipse(6,-19,6,4,-.4,0,7);g.stroke();}
  else if(o.k==='lampe'){g.fillStyle='rgba(255,230,120,.45)';g.beginPath();g.moveTo(-8,0);g.lineTo(8,0);g.lineTo(26,48);g.lineTo(-26,48);g.fill();g.beginPath();g.moveTo(0,-30);g.lineTo(0,-12);g.stroke();g.fillStyle=c;g.beginPath();g.arc(0,0,13,Math.PI,0);g.closePath();g.fill();g.stroke();}
  else if(o.k==='guirlande'){g.beginPath();g.moveTo(-44,-6);g.quadraticCurveTo(0,18,44,-6);g.stroke();for(let i=0;i<5;i++){const t=(i+.5)/5,a=-44+88*t,b=-6+48*t*(1-t);g.fillStyle=COUL[(i+COUL.findIndex(q=>q[0]===o.c))%6][2];g.beginPath();g.moveTo(a-6,b);g.lineTo(a+6,b);g.lineTo(a,b+13);g.closePath();g.fill();g.stroke();}}
  else{const im=imageMannequin(o.v||0,redessine);if(im.complete&&im.naturalWidth)g.drawImage(im,-42,-75,84,144);}
  g.restore();
}
function vitrine(){
  const B=etat(),W=320,H=240;let outil='mannequin',coul='rouge',modifie=false;Object.keys(images).forEach(k=>delete images[k]);
  const d=ecran('🪟 <span>Ma vitrine</span>',`<p class="mp-hint"><span>Choisis un objet, puis touche la vitrine. Touche un objet posé pour l’enlever.</span></p>
    <canvas class="bt-vitrine" width="${W*2}" height="${H*2}"></canvas>
    <div class="bt-coul" style="margin-top:8px">${COUL.map(c=>`<button data-c="${c[0]}" style="background:${c[2]}" aria-label="${c[1]}"></button>`).join('')}</div>
    <div class="bt-arts" style="grid-template-columns:repeat(auto-fill,minmax(68px,1fr))">${Object.entries(DECO).map(([k,v])=>`<button data-k="${k}"><canvas width="96" height="96" style="width:44px;height:44px;display:block;margin:auto"></canvas><span>${v}</span></button>`).join('')}</div>
    <div class="bt-act"><button class="bt-fond sec">🎨 <span>Fond</span></button><button class="bt-ok">✨ <span>Ouvrir la vitrine</span></button></div>`,true);
  const cv=d.querySelector('.bt-vitrine'),g=cv.getContext('2d');
  const dessine=()=>{if(!cv.isConnected)return;g.setTransform(2,0,0,2,0,0);g.fillStyle=FONDS[B.fond%4];g.fillRect(0,0,W,H);g.fillStyle='#d7b899';g.fillRect(0,H-34,W,34);g.fillStyle='#b08968';g.fillRect(0,H-34,W,4);
    B.vitrine.forEach(o=>peint(g,o,dessine));};
  const vignettes=()=>d.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,c=b.querySelector('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,96,96);
    const z=k==='guirlande'?1:k==='mannequin'?.65:k==='lampe'?1.1:1.5;c.setTransform(z,0,0,z,48,k==='ballon'?34:k==='lampe'?42:48);peint(c,{k,c:coul,x:0,y:0,v:0},vignettes);});
  const choix=()=>{d.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===outil));d.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===coul));};
  d.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{outil=b.dataset.k;choix();});
  d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{coul=b.dataset.c;choix();vignettes();});
  d.querySelector('.bt-fond').onclick=()=>{B.fond=(B.fond+1)%4;modifie=true;M().save();dessine();};
  cv.onclick=ev=>{const r=cv.getBoundingClientRect(),bw=cv.clientLeft,x=Math.round((ev.clientX-r.left-bw)/cv.clientWidth*W),y=Math.round((ev.clientY-r.top-bw)/cv.clientHeight*H);
    let i=-1;B.vitrine.forEach((o,j)=>{const m=o.k==='mannequin';if(Math.abs(o.x-x)<(m?24:18)&&Math.abs(o.y-y)<(m?60:18))i=j;});
    if(i>=0)B.vitrine.splice(i,1);else if(B.vitrine.length<18)B.vitrine.push({k:outil,c:coul,x,y,v:B.vitrine.filter(o=>o.k==='mannequin').length%4});
    else return message(d,['🧺 <span>La vitrine est pleine : enlève un objet.</span>']);
    modifie=true;son();M().save();dessine();};
  d.querySelector('.bt-ok').onclick=()=>{
    if(B.vitrine.length<4)return message(d,['🤔 <span>Pose au moins quatre objets.</span>']);
    if(!modifie)return message(d,['💡 <span>Change la vitrine avant de la rouvrir.</span>']);
    modifie=false;
    const pay=M().unePaie('job:boutique-vitrine',3)?10+niveau()*5:0;M().coins(pay);M().joie(8);M().xp(6);M().save();M().star();
    message(d,['🤩 <span>Les passants adorent ta vitrine !</span>',pay?`<span>Ton salaire :</span> <b>${pay} 🪙</b>`:'<span>Le salaire reviendra demain.</span>']);
  };
  choix();vignettes();dessine();
}

// ── Accueil de la boutique ──────────────────────────────────────────────
function menu(){
  const prochain=Object.keys(ART).filter(k=>ART[k][4]>nb()).sort((a,b)=>ART[a][4]-ART[b][4])[0];
  const d=ecran('👗 <span>Ma boutique</span>',`<div class="bt-menu">
      <button data-j="inv"><big>📋</big><span>Inventaire</span></button><button data-j="rea"><big>📦</big><span>Réassort</span></button>
      <button data-j="cli"><big>🧍</big><span>Habiller le client</span></button><button data-j="cai"><big>🧾</big><span>La caisse</span></button>
      <button data-j="vit"><big>🪟</big><span>Ma vitrine</span></button></div>
    ${prochain?`<p class="mp-hint" style="text-align:center">🎁 <span>Prochain nouvel article à :</span> <b>${ART[prochain][4]} ⭐</b></p>`:'<p class="mp-hint" style="text-align:center">🏆 <span>Tous les articles sont dans ta boutique !</span></p>'}`);
  const J={inv:inventaire,rea:reassort,cli:habiller,cai:caisse,vit:vitrine};
  d.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{son();J[b.dataset.j]();});
}
window.w3Jeux=window.w3Jeux||{};
window.w3Jeux.habits=()=>{if(!M())return;style();if(ov)ov.remove();ov=null;menu();};
})();
