// PocketSage — Mon Monde : « Aventures » (facteur, clinique des animaux, chasse au trésor du jour).
// S'appuie sur window.__mp (js/monde-plus.js). Chaque nœud de texte est une phrase fixe (traduite par js/i18n-ui.js) ;
// les variables sont dans leur propre <span>/<b>.
(function(){
'use strict';
const M=()=>window.__mp;
const niveau=()=>{const a=M().age();return a<7?0:a<10?1:2;};
const hasard=(n,r)=>Math.floor((r||Math.random)()*n);
const choix=(a,r)=>a[hasard(a.length,r)];
function melange(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=hasard(i+1,r);[b[i],b[j]]=[b[j],b[i]];}return b;}
const span=t=>`<span>${t}</span>`, gras=t=>`<b>${t}</b>`;
const COL='ABCDE';
function bip(){try{sndTap();}catch(e){}}

const CSS=`
#av-btn{position:absolute;left:6px;z-index:14;width:66px;height:52px;border:0;border-radius:14px;background:rgba(255,255,255,.94);font-size:21px;line-height:1.1;box-shadow:0 3px 10px rgba(0,0,0,.25);padding:0}
#av-btn small{display:block;font-size:9px;font-weight:800;color:#2d2d44;overflow:hidden}
.av-menu{display:flex;flex-direction:column;gap:10px}
.av-menu button{display:flex;align-items:center;gap:12px;text-align:start;border:0;border-radius:16px;padding:12px;background:#eef7ff;color:#14213d;min-height:64px}
.av-menu i{font-style:normal;font-size:36px}.av-menu b{display:block;font-size:17px}.av-menu small{display:block;font-size:13px;color:#4a5568}
.av-consigne{background:#fff6d6;border-radius:14px;padding:10px 48px 10px 12px;position:relative;font-size:16px;line-height:1.5;margin-bottom:10px;min-height:44px}
[dir=rtl] .av-consigne{padding:10px 12px 10px 48px}
.av-son{position:absolute;inset-inline-end:4px;top:4px;border:0;background:none;font-size:22px;width:44px;height:44px}
.av-etapes{text-align:center;font-size:13px;letter-spacing:4px;margin-bottom:6px}
.av-msg{text-align:center;font-weight:800;min-height:22px;margin:8px 0 0;font-size:15px}
.av-plan{display:grid;gap:3px;max-width:340px;margin:0 auto;background:#b7e4a8;border-radius:14px;padding:6px}
.av-plan button{border:0;border-radius:9px;background:#d8f3cb;aspect-ratio:1;min-width:0;padding:0;font-size:22px;position:relative;line-height:1;color:#222}
.av-plan button.ici{background:#ffd166}.av-plan button.ok{background:#8ef0c8}.av-plan button.non{background:#ffc9c9}
.av-plan button.barre{opacity:.35}
.av-plan button small{display:block;font-size:11px;font-weight:900}
.av-tete{display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px}
.av-plan.av-adresses button{aspect-ratio:4/3}
.av-rue{grid-column:1/-1;background:#6b7280;color:#fff;border-radius:6px;font-size:12px;font-weight:800;text-align:center;padding:2px}
.av-fleches{display:grid;grid-template-columns:repeat(3,64px);gap:5px;justify-content:center;margin-top:6px}
.av-fleches button{height:46px;border:0;border-radius:14px;background:#4cc9f0;font-size:26px}
.av-lettre{font-size:28px;vertical-align:middle}
.av-pas{display:inline-block;background:#fff;border-radius:10px;padding:2px 8px;margin:2px}
.av-bete{font-size:64px;text-align:center;line-height:1.15}
.av-balance{display:flex;justify-content:center;align-items:flex-end;gap:14px;height:120px;transition:none}
.av-plateau{width:120px;min-height:52px;border-bottom:7px solid #8d6e63;text-align:center;font-size:40px;transition:transform .35s;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;align-content:flex-end}
.av-plateau em{font-style:normal;font-size:13px;font-weight:900;background:#ffd166;border-radius:6px;padding:2px 4px;margin:1px}
.av-plateau em.cube{font-size:20px;background:none;padding:0}
.av-pivot{font-size:26px}
.av-boutons{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
.av-boutons button{border:0;border-radius:14px;min-width:52px;min-height:48px;padding:6px 12px;font-weight:900;font-size:17px;background:#4cc9f0;color:#06263a}
.av-boutons button.gros{font-size:32px;min-width:64px;min-height:60px}
.av-boutons button.sec{background:#eee;color:#333}
.av-boutons button small{display:block;font-size:12px}
.av-bol{min-height:56px;border:3px dashed #c9a227;border-radius:0 0 40px 40px;text-align:center;font-size:24px;padding:6px;margin:8px 20px;word-break:break-all}
.av-suite{text-align:center;font-size:30px;line-height:1.5;margin:6px 0}
.av-regle{width:100%;height:auto;display:block}
`;
function style(){if(document.getElementById('av-css'))return;const s=document.createElement('style');s.id='av-css';s.textContent=CSS;document.head.appendChild(s);}

// ── Fenêtre commune ────────────────────────────────────────────────────
function ouvrir(){style();return M().modal('','av-box');}
function ecran(o,titre,html){
  const b=o.querySelector('.mp-box');
  b.innerHTML=`<button class="mp-x" aria-label="Fermer">✖</button><h3>${titre}</h3>${html}`;
  b.querySelector('.mp-x').onclick=()=>o.remove();b.scrollTop=0;
  const s=b.querySelector('.av-son');if(s)s.onclick=()=>M().say(b.querySelector('.av-consigne').textContent.replace('🔊','').replace(/\s+/g,' ').trim());
  return b;
}
const consigne=h=>`<div class="av-consigne">${h}<button class="av-son" aria-label="Écouter">🔊</button></div>`;
function msg(o,h){const m=o.querySelector('.av-msg');if(m)m.innerHTML=h;}
// exécute plus tard seulement si la fenêtre est toujours ouverte
function plusTard(o,ms,fn){setTimeout(()=>{if(o.isConnected)fn();},ms);}
function fin(o,titre,icone,phrase,pay,encore){
  const b=ecran(o,titre,`<div class="av-bete">${icone}</div><p class="mp-q">${span(phrase)}</p>
    <p class="mp-q">${pay?`${span('Ton salaire :')} <b>${pay} 🪙</b>`:span('Tu t’entraînes : le salaire reviendra demain.')}</p>
    <div class="av-boutons">${encore?`<button class="av-encore">${encore[0]}</button>`:''}<button class="sec av-menu-r">🎒 <span>Aventures</span></button></div>`);
  if(encore)b.querySelector('.av-encore').onclick=()=>{o.remove();encore[1]();};
  b.querySelector('.av-menu-r').onclick=()=>{o.remove();menu();};
}
function payer(cle,max,somme){const m=M(),pay=m.unePaie(cle,max)?somme:0;if(pay)m.coins(pay);m.xp(10);m.joie(8);m.star();m.save();return pay;}

// ── Menu ───────────────────────────────────────────────────────────────
function menu(){
  const o=ouvrir();
  const item=(k,i,n,d)=>`<button data-j="${k}"><i>${i}</i><span><b>${n}</b><small>${d}</small></span></button>`;
  const b=ecran(o,'🎒 <span>Aventures</span>',`<div class="av-menu">${
    item('f','📮','Facteur','Porte les lettres à la bonne maison.')+
    item('c','🩺','Clinique des animaux','Prends soin des petits patients.')+
    item('t','💎','Trésor du jour','Résous des énigmes et trouve le coffre.')}</div>`);
  b.querySelectorAll('[data-j]').forEach(x=>x.onclick=()=>{o.remove();({f:facteur,c:clinique,t:tresor})[x.dataset.j]();});
}

// ── 1. Facteur ─────────────────────────────────────────────────────────
const SIGNES=['🌻','🐱','🍎','⭐','🎈','🐟','🍄','🔔'];
const FLECHE={h:['⬆️',0,-1,'vers le haut','vers le nord'],b:['⬇️',0,1,'vers le bas','vers le sud'],g:['⬅️',-1,0,'vers la gauche','vers l’ouest'],d:['➡️',1,0,'vers la droite','vers l’est']};
const RUES=['Rue des Tulipes','Rue du Moulin','Rue des Oiseaux','Avenue du Lac','Rue de la Fontaine','Allée des Pommiers'];
function chemin(n,dep,nb){ // suite de trajets en alternant horizontal / vertical, sans sortir du plan
  for(;;){let [x,y]=dep,h=Math.random()<.5;const pas=[];
    for(let i=0;i<nb;i++,h=!h){const opts=[];for(const k of h?['g','d']:['h','b'])for(let q=1;q<=3;q++){const nx=x+FLECHE[k][1]*q,ny=y+FLECHE[k][2]*q;if(nx>=0&&ny>=0&&nx<n&&ny<n)opts.push([k,q,nx,ny]);}
      const [k,q,nx,ny]=choix(opts);pas.push([k,q]);x=nx;y=ny;}
    if(x!==dep[0]||y!==dep[1])return {pas,cible:[x,y]};}
}
function facteur(){
  const o=ouvrir(),lvl=niveau(),TOTAL=3;let num=0;
  const titre='📮 <span>Facteur</span>';
  const points=()=>`<div class="av-etapes">${'✉️'.repeat(TOTAL-num)}${'✅'.repeat(num)}</div>`;
  function suivant(){
    if(num>=TOTAL){const pay=payer('av:facteur',3,10+lvl*5);return fin(o,titre,'📬','Toutes les lettres sont arrivées. Bravo !',pay,['🔁 <span>Nouvelle tournée</span>',facteur]);}
    lvl===0?petit():grand();
  }
  function reussi(el){M().star();if(el)el.classList.add('ok');msg(o,'🎉 '+span('Lettre livrée !'));num++;plusTard(o,1100,suivant);}

  // moins de 7 ans : on avance avec les flèches jusqu'à la maison qui porte le même dessin
  function petit(){
    const n=4,cases=melange([...Array(n*n).keys()]),pos=[cases[0]%n,cases[0]/n|0];
    const signes=melange(SIGNES).slice(0,4),maisons={};let k=1;
    for(const s of signes){while(Math.abs(cases[k]%n-pos[0])+Math.abs((cases[k]/n|0)-pos[1])<2)k++;maisons[cases[k++]]=s;}
    const but=choix(signes);let fini=false;
    const b=ecran(o,titre,points()+consigne(`${span('Trouve la maison avec ce dessin.')} <span class="av-lettre">✉️${but}</span><br>${span('Appuie sur les flèches.')}`)+
      `<div class="av-plan" dir="ltr" style="grid-template-columns:repeat(${n},1fr);max-width:156px"></div>
       <div class="av-fleches" dir="ltr"><i></i><button data-f="h">⬆️</button><i></i><button data-f="g">⬅️</button><button data-f="b">⬇️</button><button data-f="d">➡️</button></div><p class="av-msg"></p>`);
    const plan=b.querySelector('.av-plan');
    const dessine=()=>{plan.innerHTML=[...Array(n*n).keys()].map(i=>{const ici=i===pos[1]*n+pos[0];
      return `<button tabindex="-1" data-c="${i}" class="${ici?'ici':''}">${ici?'🚴':''}${maisons[i]?`<small style="font-size:${ici?11:14}px">${ici?'':'🏠<br>'}${maisons[i]}</small>`:''}</button>`;}).join('');};
    b.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{if(fini)return;const f=FLECHE[x.dataset.f],nx=pos[0]+f[1],ny=pos[1]+f[2];
      if(nx<0||ny<0||nx>=n||ny>=n)return;pos[0]=nx;pos[1]=ny;bip();dessine();const s=maisons[ny*n+nx];
      if(s===but){fini=true;M().compte(true);reussi(plan.querySelector(`[data-c="${ny*n+nx}"]`));}else msg(o,s?span('Ce n’est pas la bonne maison. Continue !'):'');});
    dessine();
  }

  // 7 ans et plus : coordonnées, trajets, adresses
  function grand(){
    const n=lvl===1?5:4,poste=[hasard(n),hasard(n)],adresses=lvl===2&&num!==1;
    let cible,texte,rues=[],numeros=[];
    if(adresses){
      rues=melange(RUES).slice(0,n);numeros=rues.map((_,y)=>{const d=1+2*hasard(4)+(y%2);return [...Array(n)].map((_,x)=>d+2*x);});
      do cible=[hasard(n),hasard(n)];while(cible+''===poste+'');
      const v=numeros[cible[1]][cible[0]],a=1+hasard(v-1||1);
      texte=num===0||v<2?`${span('Livre la lettre à cette adresse :')}<br><b>${v}</b>, <b>${rues[cible[1]]}</b>`
        :`${span('Le numéro de la maison est le résultat du calcul.')}<br><b dir="ltr">${a} + ${v-a}</b>, <b>${rues[cible[1]]}</b>`;
    }else if(num===1){
      const c=chemin(n,poste,lvl===1?2:3);cible=c.cible;
      texte=`${span('Pars de la poste 📮 et suis le chemin. Touche la maison d’arrivée.')}<br>`+
        c.pas.map(([k,q])=>`<span class="av-pas"><b>${q}</b> ${FLECHE[k][0]} ${span(FLECHE[k][lvl===1?3:4])}</span>`).join(' ');
    }else{
      do cible=[hasard(n),hasard(n)];while(cible+''===poste+'');
      texte=`${span('Livre la lettre à la maison de cette case :')} <b class="av-lettre">${COL[cible[0]]}${cible[1]+1}</b><br>${span('La lettre donne la colonne, le chiffre donne la ligne.')}`;
    }
    const aide=num===1&&lvl===2?`<p class="mp-hint">🧭 ${span('Le nord est en haut du plan. Un pas = une case.')}</p>`:num===1?`<p class="mp-hint">${span('Un pas = une case.')}</p>`:'';
    let h='';
    if(!adresses){h+='<i></i>'+[...COL.slice(0,n)].map(c=>`<div class="av-tete">${c}</div>`).join('');}
    for(let y=0;y<n;y++){if(adresses)h+=`<div class="av-rue">${rues[y]}</div>`;else h+=`<div class="av-tete">${y+1}</div>`;
      for(let x=0;x<n;x++){const p=x===poste[0]&&y===poste[1];h+=`<button data-x="${x}" data-y="${y}" class="${p?'ici':''}" aria-label="${adresses?numeros[y][x]:COL[x]+(y+1)}">${p?'📮':'🏠'}${adresses?`<small>${numeros[y][x]}</small>`:''}</button>`;}}
    const b=ecran(o,titre,points()+consigne(texte)+`<div class="av-plan${adresses?' av-adresses':''}" dir="ltr" style="grid-template-columns:${adresses?`repeat(${n},1fr)`:`18px repeat(${n},1fr)`};max-width:${lvl===2?260:300}px">${h}</div>${aide}<p class="av-msg"></p>`);
    let essais=0,fini=false;
    b.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{if(fini)return;const ok=+x.dataset.x===cible[0]&&+x.dataset.y===cible[1];if(!essais)M().compte(ok);essais++;
      if(ok){fini=true;x.textContent='🚴';reussi(x);}
      else{x.classList.add('non');bip();msg(o,span(essais<3?'Ce n’est pas la bonne maison. Relis la lettre.':'Regarde : la bonne maison est en vert.'));if(essais>=3)b.querySelector(`[data-x="${cible[0]}"][data-y="${cible[1]}"]`).classList.add('ok');}});
  }
  suivant();
}

// ── 2. Clinique des animaux ────────────────────────────────────────────
// icône, nom, nourriture, poids en kg (7 ans et plus)
const BETES=[['🐶','Le chien','🦴',[6,15]],['🐱','Le chat','🐟',[3,7]],['🐰','Le lapin','🥕',[2,5]]];
const PETITES=[...BETES,['🐹','Le hamster','🌰'],['🐢','La tortue','🥬'],['🐥','Le poussin','🌾']];
const SOINS=[['💧','Eau','J’ai très soif.'],['🪮','Brosse','Mon poil est tout emmêlé.'],['🧣','Couverture','J’ai un peu froid.'],['🤗','Câlin','J’ai un peu peur.'],['🛏️','Panier','J’ai très sommeil.'],['🌳','Ombre','J’ai trop chaud.']];
function clinique(){
  const o=ouvrir(),lvl=niveau(),bete=choix(lvl===0?PETITES:BETES),[ic,nom,miam]=bete;
  const titre='🩺 <span>Clinique des animaux</span>';
  const etapes=lvl===0?[peser,nourrir,soigner]:[peser,mesurer,nourrir,soigner];
  const poids=lvl===0?1+hasard(5):bete[3][0]+hasard(bete[3][1]-bete[3][0]+1);
  const grammes=lvl===2?poids*1000-500+100*hasard(10):0; // 10 ans et plus : pesée au gramme
  let num=0,essais=0;
  const virgule=v=>{try{return v.toLocaleString((window.i18nUI&&i18nUI.langue()||'FR').toLowerCase()+'-u-nu-latn');}catch(e){return String(v);}};
  const entete=()=>`<div class="av-etapes">${etapes.map((_,i)=>i<num?'✅':i===num?'🟡':'⚪').join('')}</div>`;
  const page=(txt,corps)=>{essais=0;return ecran(o,titre,entete()+consigne(`${gras(nom)} : ${txt}`)+corps+'<p class="av-msg"></p>');};
  function juge(ok,aide){if(!essais&&lvl)M().compte(ok);essais++;if(!ok){bip();msg(o,aide);}return ok;}
  function bravo(){M().star();msg(o,'💚 '+span('Très bien !'));o.querySelectorAll('.av-boutons button').forEach(x=>x.disabled=true);num++;
    plusTard(o,1000,()=>{if(num<etapes.length)etapes[num]();else{const pay=payer('av:clinique',3,10+lvl*5);
      fin(o,titre,ic+'💚','Ton patient va très bien. Merci !',pay,['🔁 <span>Patient suivant</span>',clinique]);}});}
  // choix d'une réponse parmi trois
  function reponses(b,juste,leurres,unite,aide){
    const vals=[juste];for(const v of leurres)if(vals.length<3&&v>0&&!vals.includes(v))vals.push(v);
    const z=b.querySelector('.av-rep');z.innerHTML=melange(vals).map(v=>`<button data-v="${v}"><b>${virgule(v)}</b> ${span(unite)}</button>`).join('');
    z.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{if(juge(+x.dataset.v===juste,aide))bravo();});
  }

  function peser(){
    const but=lvl===2?grammes:poids,pas=lvl===0?[1]:lvl===1?[1,2,5]:[100,500,1000],unite=lvl===2?'g':'kg';
    const b=page(span(lvl===0?'Ajoute des cubes jusqu’à ce que la balance soit droite.':'Ajoute des poids jusqu’à ce que la balance soit droite.'),
      `<div class="av-balance" dir="ltr"><div class="av-plateau av-g">${ic}</div><div class="av-pivot">🔺</div><div class="av-plateau av-d"></div></div>
       <div class="av-boutons av-poids">${pas.map(p=>`<button data-p="${p}"${lvl?'':' class="gros"'}>${lvl?`+ <b>${p}</b> ${span(unite)}`:'➕🧊'}</button>`).join('')}<button class="sec av-zero">🔄</button></div><div class="av-boutons av-rep"></div>`);
    const g=b.querySelector('.av-g'),d=b.querySelector('.av-d'),mis=[];let droit=false;
    const dessine=()=>{const s=mis.reduce((a,c)=>a+c,0),diff=Math.sign(s-but);g.style.transform=`translateY(${diff*14}px)`;d.style.transform=`translateY(${-diff*14}px)`;
      d.innerHTML=mis.map((v,i)=>`<em data-k="${i}"${lvl?'':' class="cube"'}>${lvl?v:'🧊'}</em>`).join('');
      d.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{if(droit)return;mis.splice(+x.dataset.k,1);dessine();});
      msg(o,diff>0?span('C’est trop lourd : retire un poids.'):'');
      if(!diff){droit=true;b.querySelectorAll('.av-poids button').forEach(x=>x.disabled=true);
        if(!lvl){bravo();return;}
        msg(o,'⚖️ '+span(lvl===2?'La balance est droite ! Additionne les poids. Combien cela fait-il en kilos ?':'La balance est droite ! Additionne les poids. Combien pèse l’animal ?'));
        const j=lvl===2?but/1000:but;
        reponses(b,j,melange(lvl===2?[but/100,(but+100)/1000,(but-100)/1000,(but+1000)/1000]:[j+1,j-1,j+2]),'kg',span(lvl===2?'Rappel : 1000 g font 1 kg.':'Recompte les poids un par un.'));}};
    b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{if(droit||mis.length>=18)return;mis.push(+x.dataset.p);bip();dessine();});
    b.querySelector('.av-zero').onclick=()=>{if(droit)return;mis.length=0;dessine();};
    dessine();
  }

  function mesurer(){
    const a=lvl===2?2+hasard(7):0,long=(nom==='Le chien'?16:12)+hasard(lvl===2?9:8),z=a+long,max=lvl===2?34:22,X=v=>14+v*(292/max);
    let r=`<svg class="av-regle" dir="ltr" viewBox="0 0 320 120"><rect x="6" y="72" width="308" height="34" rx="4" fill="#ffe08a"/>`;
    for(let i=0;i<=max;i++){const five=i%(lvl===2?5:1)===0;r+=`<path d="M${X(i)} 72v${i%5===0?13:8}" stroke="#5b4300" stroke-width="1"/>`;
      if(five&&(lvl===2||i%2===0))r+=`<text x="${X(i)}" y="99" font-size="11" text-anchor="middle" fill="#3d2b00">${i}</text>`;}
    r+=`<rect x="${X(a)}" y="50" width="${X(z)-X(a)}" height="12" rx="3" fill="#8d6e63"/><path d="M${X(a)} 30V74M${X(z)} 30V74" stroke="#e63946" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${(X(a)+X(z))/2}" y="44" font-size="38" text-anchor="middle">${ic}</text></svg>`;
    const b=page(span(lvl===2?'Mesure la longueur entre les deux traits rouges. Attention au début !':'Mesure la longueur entre les deux traits rouges.'),r+'<div class="av-boutons av-rep"></div>');
    reponses(b,long,melange(lvl===2?[z,long+1,long-1,long+a+1]:[long+1,long-1,long+2,long-2]),'cm',span(lvl===2?'Soustrais : la fin moins le début.':'Lis le nombre sous le trait rouge de droite.'));
  }

  function nourrir(){
    let but,txt,pas,unite='';
    if(lvl===0){but=1+hasard(5);txt=`${span('Donne-moi autant que sur le dessin.')}<br><span class="av-lettre">${miam.repeat(but)}</span>`;pas=[1];}
    else if(lvl===1){const r=2+hasard(2),q=2+hasard(4);but=r*q;pas=[1];
      txt=`${span('Prépare la nourriture de toute la journée.')}<br>${span('Nombre de repas :')} <b>${r}</b><br>${span('Portions par repas :')} <b>${q}</b> ${miam}`;}
    else{const par=choix([10,20,30]);but=par*poids/2;pas=[5,10,50];unite='g';
      txt=`${span('Prépare un seul repas (il y en a 2 égaux par jour).')}<br>${span('Ration par jour et par kilo :')} <b>${par}</b> ${span('g')}<br>${span('Poids :')} <b>${poids}</b> ${span('kg')}`;}
    const b=page(txt,`<div class="av-bol"></div><div class="av-boutons">${pas.map(p=>`<button data-p="${p}" class="${unite?'':'gros'}">${unite?`+ <b>${p}</b> ${span('g')}`:'➕'+miam}</button>`).join('')}<button class="sec av-zero">🔄</button><button class="av-ok">✅ ${span('Servir')}</button></div>`);
    let mis=0;const bol=b.querySelector('.av-bol');
    const dessine=()=>{bol.innerHTML=unite?`<b>${mis}</b> ${span('g')}`:miam.repeat(mis);};
    b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{if(num!==etapes.indexOf(nourrir)||mis+(+x.dataset.p)>(unite?995:30))return;mis+=+x.dataset.p;bip();msg(o,'');dessine();});
    b.querySelector('.av-zero').onclick=()=>{mis=0;dessine();msg(o,'');};
    b.querySelector('.av-ok').onclick=()=>{if(juge(mis===but,span(mis<but?'Il en manque un peu.':'Il y en a trop.')+(essais&&lvl===2?` ${span('Calcule la journée, puis partage en deux.')}`:'')))bravo();};
    dessine();
  }

  function soigner(){
    const bon=choix(SOINS),liste=melange([bon,...melange(SOINS.filter(s=>s!==bon)).slice(0,lvl===0?2:3)]);
    const b=page(`${span(bon[2])}<br>${span(lvl===0?'Choisis ce qui l’aide.':'Choisis le bon geste doux.')}`,
      `<div class="av-bete">${ic}</div><div class="av-boutons">${liste.map(s=>`<button class="gros" data-s="${s[0]}">${s[0]}<small>${s[1]}</small></button>`).join('')}</div>`);
    b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{if(juge(x.dataset.s===bon[0],span('Écoute encore ce que dit ton patient.')))bravo();});
  }
  etapes[0]();
}

// ── 3. Chasse au trésor du jour ────────────────────────────────────────
function graine(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
  return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
// chaque énigme : {q: texte, corps: html, rep: [[html, juste]], aide}
const E={
  motif(r){const [a,b,c]=melange(['🔴','🔵','🟢','🟡','🟣'],r),m=choix([[a,b],[a,a,b],[a,b,c],[a,b,b]],r),n=m.length*2+hasard(m.length,r),s=[...Array(n)].map((_,i)=>m[i%m.length]);
    return {q:'Quelle image continue la suite ?',corps:`<div class="av-suite" dir="ltr">${s.join('')}❓</div>`,rep:melange([a,b,c],r).map(v=>[v,v===m[n%m.length]]),aide:'Cherche le morceau qui se répète.'};},
  intrus(r){const fam=melange([['🍎','🍌','🍇','🍓','🍐'],['🚗','🚌','🚲','🚜','🚂'],['🐶','🐱','🐰','🐮','🐷'],['⚽','🏀','🎾','🏐','🏈']],r),bon=melange(fam[1],r)[0];
    return {q:'Quel est l’intrus ?',corps:'',rep:melange([...melange(fam[0],r).slice(0,3).map(v=>[v,false]),[bon,true]],r),aide:'Trois images vont ensemble.'};},
  plus(r){const [a,b,c]=melange([2,3,4,5,6],r),f=choix(['⭐','🍪','🐟','🌸'],r),m=Math.max(a,b,c);
    return {q:'Où y en a-t-il le plus ?',corps:'',rep:[a,b,c].map(n=>[`<small>${f.repeat(n)}</small>`,n===m]),aide:'Compte chaque groupe.'};},
  suite(r,l){const t=l===1?choix(['plus','moins'],r):choix(['double','alterne','croit'],r),s=[];let v=t==='moins'?40+hasard(20,r):2+hasard(5,r);const p=2+hasard(l===1?5:6,r),p2=1+hasard(3,r);
    for(let i=0;i<6;i++){s.push(v);v=t==='plus'?v+p:t==='moins'?v-p:t==='double'?v*2:t==='alterne'?v+(i%2?-p2:p+2):v+i+p2;}
    const j=s[5];return {q:'Quel nombre continue la suite ?',corps:`<div class="av-suite" dir="ltr">${s.slice(0,5).join(' · ')} · ❓</div>`,rep:melange([j,j+1+hasard(3,r),j-1-hasard(3,r)],r).map(x=>[x,x===j]),aide:'Regarde ce qui change d’un nombre au suivant.'};},
  fruits(r,l){const a=2+hasard(l===1?6:11,r);let b;do b=1+hasard(l===1?6:11,r);while(b===a);const c=1+hasard(9,r);
    const corps=l===1?`🍎 + 🍎 = ${2*a}<br>🍎 + 🍐 = ${a+b}`:`🍎 + 🍎 + 🍎 = ${3*a}<br>🍎 + 🍐 + 🍐 = ${a+2*b}<br>🍐 + 🍋 = ${b+c}`,j=l===1?b:c;
    return {q:l===1?'Combien vaut la poire 🍐 ?':'Combien vaut le citron 🍋 ?',corps:`<div class="av-suite" dir="ltr">${corps}</div>`,rep:melange([j,j+1+hasard(2,r),j+3+hasard(3,r)],r).map(x=>[x,x===j]),aide:'Trouve d’abord la valeur de la pomme.'};},
  nombre(r,l){const min=l===1?10:100,N=10+hasard(80,r),n=N+(l===2?100:0),d=Math.floor(n/10)*10,som=String(n).split('').reduce((s,x)=>s+ +x,0);
    const autres=melange([...Array(10)].map((_,i)=>d+i).filter(v=>v!==n),r);const memes=autres.filter(v=>v%2===n%2),div=autres.filter(v=>v%2!==n%2);
    return {q:'Quel est le nombre mystère ?',corps:`<p class="mp-q">${span('Il est entre')} <b>${d}</b> ${span('et')} <b>${d+9}</b>.<br>${span(n%2?'Il est impair.':'Il est pair.')}<br>${span('La somme de ses chiffres est')} <b>${som}</b>.</p>`,
      rep:melange([n,memes[0],div[0]],r).map(x=>[x,x===n]),aide:'Vérifie les trois indices un par un.'};},
  poids(r){const [a,b,c]=melange(['🎁','🎒','🧺','📦','👜'],r),leger=r()<.5;
    const ph=(x,y)=>`<span dir="auto">${span(x)} ${span('est plus lourd que')} ${span(y)}</span>`;
    return {q:leger?'Lequel est le plus léger ?':'Lequel est le plus lourd ?',corps:`<p class="mp-q">${span('Dans cette histoire :')}<br>${melange([ph(a,b),ph(b,c)],r).join('<br>')}</p>`,rep:melange([a,b,c],r).map(v=>[v,v===(leger?c:a)]),aide:'Range-les du plus lourd au plus léger.'};}
};
const LIEUX=['🌳','🪨','🌵','🌴','⛺','🪵','🌷','🗿','⛲','🌾','🍄','🪷','🏚️','🚣','🌲','🐚'];
function jeton(){const e=M().X(),j=new Date().toDateString();if(!e.tresor||e.tresor.d!==j)e.tresor={d:j,n:0,fini:false};return e.tresor;}
function tresor(){
  const o=ouvrir(),lvl=niveau(),t=jeton(),titre='💎 <span>Trésor du jour</span>';
  if(t.fini){const b=ecran(o,titre,consigne(`${span('Tu as déjà trouvé le trésor du jour.')} ${span('Un nouveau coffre sera caché demain !')}`)+
      `<div class="av-bete">🏆</div><div class="av-boutons"><button class="sec av-menu-r">🎒 <span>Aventures</span></button></div>`);
    b.querySelector('.av-menu-r').onclick=()=>{o.remove();menu();};return;}
  const r=graine(t.d+'|'+lvl),n=lvl===0?3:4,c=hasard(n,r),l=hasard(n,r),but=l*n+c,lieux=melange(LIEUX,r).slice(0,n*n);
  const sortes=lvl===0?['motif','intrus','plus']:lvl===1?melange(['suite','fruits','nombre','motif'],r).slice(0,3):melange(['suite','fruits','nombre','poids'],r).slice(0,3);
  const enigmes=sortes.map(k=>E[k](r,lvl));
  // indices : moins de 7 ans, des cases se barrent ; ensuite, des phrases sur la colonne et la ligne
  const ordre=melange([...Array(n*n).keys()].filter(i=>i!==but),r),barrees=[ordre.slice(0,4),ordre.slice(4,6),ordre.slice(6,8)];
  const autreC=(c+1+hasard(n-1,r))%n,duo=[c,autreC].sort().map(i=>COL[i]);
  const memeParite=[...Array(n).keys()].filter(y=>y%2===l%2&&y!==l)[0]??0,autreL=(l+1+hasard(n-1,r))%n;
  const ou=(a,b)=>`<b>${a}</b> ${span('ou')} <b>${b}</b>`;
  const indices=lvl===1?[
      `${span('La colonne du trésor est')} <b>${COL[c]}</b>.`,
      `${span('La ligne du trésor est')} ${ou(...[l,autreL].sort().map(i=>i+1))}.`,
      `${span('La ligne du trésor n’est pas')} <b>${autreL+1}</b>.`]:[
      `${span('La colonne du trésor est')} ${ou(...duo)}.`,
      `${span((l+1)%2?'La ligne du trésor est un nombre impair.':'La ligne du trésor est un nombre pair.')}`,
      `${span('La colonne du trésor n’est pas')} <b>${COL[autreC]}</b>. ${span('La ligne du trésor n’est pas')} <b>${memeParite+1}</b>.`];
  function plan(k,creuser){
    const coord=lvl>0;let h=coord?'<i></i>'+[...COL.slice(0,n)].map(x=>`<div class="av-tete">${x}</div>`).join(''):'';
    const b=lvl===0?barrees.slice(0,k).flat():[];
    for(let y=0;y<n;y++){if(coord)h+=`<div class="av-tete">${y+1}</div>`;for(let x=0;x<n;x++){const i=y*n+x,no=b.includes(i);
      h+=`<button data-i="${i}" ${creuser&&!no?'':'tabindex="-1"'} class="${no?'barre':''}" aria-label="${COL[x]}${y+1}">${no?'❌':lieux[i]}</button>`;}}
    return `<div class="av-plan" dir="ltr" style="grid-template-columns:${coord?'18px ':''}repeat(${n},1fr);max-width:${n===3?220:270}px">${h}</div>`;
  }
  const notes=k=>lvl&&k?`<p class="mp-q">${indices.slice(0,k).map(x=>'🗝️ '+x).join('<br>')}</p>`:'';
  const etapes=k=>`<div class="av-etapes">${'🗝️'.repeat(k)}${'🔒'.repeat(3-k)}</div>`;
  function enigme(){
    const k=t.n;if(k>=3)return creuse();
    const q=enigmes[k];
    const b=ecran(o,titre,etapes(k)+consigne(`${k?'':span('Réussis 3 énigmes : chacune te donne un indice pour trouver le coffre.')+'<br>'}<b>${q.q}</b>`)+q.corps+
      `<div class="av-boutons">${q.rep.map(([h],i)=>`<button data-v="${i}" class="gros">${h}</button>`).join('')}</div><p class="av-msg"></p>`);
    let essais=0,fini=false;
    b.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{if(fini)return;const ok=q.rep[+x.dataset.v][1];if(!essais&&lvl)M().compte(ok);essais++;
      if(!ok){x.disabled=true;x.style.opacity=.35;bip();msg(o,span(q.aide));return;}
      fini=true;t.n=k+1;M().save();M().star();indice(k+1);});
  }
  function indice(k){
    const b=ecran(o,titre,etapes(k)+consigne(`🎉 ${span(lvl?'Bravo ! Voici un nouvel indice.':'Bravo ! Regarde les croix : le trésor n’est pas là.')}`)+
      (lvl?`<p class="mp-q">🗝️ ${indices[k-1]}</p>`:'')+plan(k)+
      `<div class="av-boutons"><button class="av-go">${k<3?'➡️ <span>Énigme suivante</span>':'⛏️ <span>Creuser</span>'}</button></div>`);
    b.querySelector('.av-go').onclick=enigme;
  }
  function creuse(){
    const b=ecran(o,titre,etapes(3)+consigne(span(lvl?'Relis tes indices et touche la case du trésor.':'Touche la seule image sans croix !'))+notes(3)+plan(3,true)+'<p class="av-msg"></p>');
    b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{if(t.fini||x.classList.contains('barre'))return;
      if(+x.dataset.i!==but){x.classList.add('non');bip();msg(o,span(lvl?'Rien ici. Relis bien tes indices.':'Rien ici. Essaie une autre image.'));return;}
      t.fini=true;const pay=payer('av:tresor',1,30);x.textContent='💎';x.classList.add('ok');msg(o,'🎉 '+span('Le coffre est là !'));
      plusTard(o,1200,()=>fin(o,titre,'💎🏆','Tu as trouvé le trésor du jour !',pay));});
  }
  enigme();
}

// ── Bouton « Aventures » sur la carte (les deux modes) ─────────────────
let tic=0;
function bouton(){
  const wrap=document.getElementById('world3-wrap');if(!wrap||!M())return;
  let b=document.getElementById('av-btn');
  if(!b){style();b=document.createElement('button');b.id='av-btn';b.title='Aventures';b.setAttribute('aria-label','Aventures');b.innerHTML='🎒<small>Aventures</small>';
    b.onclick=ev=>{ev.stopPropagation();menu();};wrap.appendChild(b);}
  // sous la barre du haut ; s'il y a déjà un autre bouton à gauche, on se place en dessous
  const hud=document.getElementById('w3-hud-div'),w=wrap.getBoundingClientRect();let y=(hud?hud.offsetHeight:42)+8;
  const autres=[...wrap.querySelectorAll('button')].filter(x=>x!==b&&!x.closest('#w3-hud-div,#w3-toolbar-div,#mp-rail,#w3-report,#w3-card')&&x.offsetWidth)
    .map(x=>x.getBoundingClientRect()).filter(q=>q.left-w.left<72).sort((p,q)=>p.top-q.top);
  for(const q of autres){const haut=q.top-w.top,bas=q.bottom-w.top;if(haut<y+52&&bas>y)y=bas+6;}
  b.style.top=y+'px';
}
window.w3Hooks=window.w3Hooks||{draw:[],overlay:[]};
window.w3Hooks.draw.push(()=>{if(++tic%60===1||!document.getElementById('av-btn'))bouton();});
window.__aventures={menu,facteur,clinique,tresor};
})();
