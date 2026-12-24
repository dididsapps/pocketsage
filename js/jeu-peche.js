// PocketSage — Mon Monde : la pêche (viser, ferrer, remonter), appâts, aquarium et « Le savais-tu ? »
// Remplace window.w3Fish (défini dans monde-plus.js). Données dans W3.extra.peche ; l'album existant est conservé.
(function(){
'use strict';
const M=window.__mp;if(!M)return;

// rareté : 0 commun, 1 peu commun, 2 rare, 3 légendaire ; photo = animal protégé, on ne le pêche pas
const ESP={
  poisson:{r:0,min:12,max:40,f:'Les poissons respirent avec des branchies, qui prennent l’oxygène dans l’eau.'},
  crevette:{r:0,min:4,max:15,f:'La crevette s’enfuit à reculons en donnant un grand coup de queue.'},
  crabe:{r:0,min:6,max:20,f:'Pour grandir, le crabe quitte sa carapace et en fabrique une neuve.'},
  clown:{r:1,min:6,max:11,f:'Le poisson-clown vit entre les tentacules des anémones, protégé par une couche de mucus.'},
  globe:{r:1,min:10,max:45,f:'Le poisson-globe avale de l’eau pour se gonfler comme un ballon et faire peur.'},
  pieuvre:{r:2,min:30,max:90,f:'La pieuvre a trois cœurs et son sang est bleu.'},
  requin:{r:2,min:60,max:180,f:'Le squelette du requin n’est pas fait d’os, mais de cartilage, comme le bout de ton nez.'},
  tortue:{r:2,min:60,max:120,photo:1,f:'La tortue de mer respire de l’air et revient pondre ses œufs sur une plage.'},
  dauphin:{r:3,min:180,max:300,photo:1,f:'Le dauphin est un mammifère : il respire par un trou sur le dessus de la tête.'},
  baleine:{r:3,min:1500,max:3000,photo:1,f:'La baleine bleue est le plus grand animal connu : elle peut dépasser 25 mètres.'}};
const RAR=['Commun','Peu commun','Rare','Légendaire'],PAIE=[3,6,12,25];
const APPATS={pain:{e:'🍞',n:'Pain',prix:0,lot:0,p:[70,22,7,1]},ver:{e:'🪱',n:'Vers',prix:10,lot:3,p:[42,36,18,4]},or:{e:'✨',n:'Appât doré',prix:15,lot:1,p:[8,30,42,20]}};

const niveau=()=>{const a=M.age();return a<7?0:a<10?1:2;};
const hasard=(a,b)=>a+Math.random()*(b-a);
const entier=(a,b)=>Math.floor(hasard(a,b+1));
const item=id=>M.ALB.poissons.find(x=>x[0]===id);
function D(){const e=M.X();const p=e.peche=e.peche||{};p.stock=p.stock||{ver:0,or:0};p.rec=p.rec||{};p.choix=p.choix||'pain';if(p.choix!=='pain'&&!p.stock[p.choix])p.choix='pain';return p;}
function tirer(appat){const p=APPATS[appat].p;let x=Math.random()*100,r=0;while(r<3&&x>=p[r]){x-=p[r];r++;}
  return M.pick(Object.keys(ESP).filter(k=>ESP[k].r===r));}

const CSS=`.pk h3 .pk-or{font-size:14px;color:#7a5b00;background:#fff3c4;border-radius:10px;padding:3px 8px;margin-inline-start:6px;white-space:nowrap}
.pk canvas{display:block;width:100%;border-radius:16px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}
.pk-msg{height:58px;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:15px;line-height:1.25;margin:6px 0}
.pk-eau{position:relative}.pk-jauges{display:none;position:absolute;left:8px;right:8px;top:8px;background:rgba(255,255,255,.93);color:#222;border-radius:12px;padding:4px 8px;pointer-events:none}.pk-jauges.on{display:block}.pk-j{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;margin:3px 0}
.pk-j span{width:96px;flex:none}.pk-j div{flex:1;height:14px;border-radius:8px;background:#e8e8ef;overflow:hidden}.pk-j i{display:block;height:100%;width:0;background:#38b000}
.pk-go{display:block;width:100%;min-height:54px;border:0;border-radius:16px;font-weight:900;font-size:18px;background:#4cc9f0;color:#06263a;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.pk-go.bite{background:#ff5d5d;color:#fff;animation:pkb .35s infinite alternate}@keyframes pkb{to{transform:scale(1.03)}}.pk-go:disabled{background:#e8e8ef;color:#666}
.pk-apps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.pk-apps button{min-height:58px;border:2px solid #e8e8ef;border-radius:14px;background:#fff;color:#222;font-weight:800;font-size:12px;line-height:1.3;padding:4px}
.pk-apps button.on{border-color:#ff9f1c;background:#fff3c4}.pk-apps button:disabled{opacity:.45}
.pk-fiche{text-align:center}.pk-fiche .pk-gros{font-size:64px;line-height:1.15}.pk-fiche h4{margin:2px 0;font-size:20px}
.pk-badge{display:inline-block;border-radius:10px;padding:2px 10px;font-weight:900;font-size:12px;background:#e9ecef}.pk-badge.r1{background:#c7f0d8}.pk-badge.r2{background:#cfe3ff}.pk-badge.r3{background:#ffe08a}
.pk-fiche p{margin:8px 0}.pk-savais{background:#eef8ff;border-radius:14px;padding:10px;text-align:start;font-size:15px}.pk-savais b{display:block}
.pk-savais button{border:0;background:#fff;border-radius:10px;min-width:44px;min-height:44px;float:inline-end;margin-inline-start:6px}
.pk-duel{display:flex;flex-direction:column;gap:8px;margin:8px 0}.pk-duel button{display:flex;align-items:center;min-height:60px;border:2px solid #cde;border-radius:14px;background:#fff}
.pk-duel button span{display:block;text-align:center;line-height:1;overflow:hidden}
.pk-alb{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.pk-alb button{border:0;border-radius:14px;background:#f0f4f8;color:#222;min-height:84px;padding:6px 2px;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;overflow-wrap:anywhere}
.pk-alb button>span:first-child{font-size:28px}.pk-alb button b{font-size:12px}`;
function style(){if(document.getElementById('pk-css'))return;const s=document.createElement('style');s.id='pk-css';s.textContent=CSS;document.head.appendChild(s);}

function ouvrir(){
  style();document.querySelectorAll('.mp-peche').forEach(x=>x.closest('.mp-ov').remove());
  const o=M.modal(`<h3><span>🎣</span> <span>La pêche</span> <span class="pk-or"><span class="pk-sous">0</span> 🪙</span></h3>
    <div class="mp-tabs"><button data-t="p" class="on"><span>🎣</span> <span>Pêcher</span></button><button data-t="a"><span>🐠</span> <span>Aquarium</span></button></div><div class="pk-corps"></div>`,'mp-peche pk');
  const box=o.querySelector('.mp-box'),corps=o.querySelector('.pk-corps');
  let vue=null,raf=0,avant=performance.now();
  // une seule boucle d'animation, arrêtée dès que la fenêtre est fermée (aucune minuterie)
  function boucle(t){if(!o.isConnected){cancelAnimationFrame(raf);return;}const dt=Math.min(.05,Math.max(0,(t-avant)/1000));avant=t;if(vue)vue(dt,t/1000);raf=requestAnimationFrame(boucle);}
  raf=requestAnimationFrame(boucle);
  const sous=()=>{o.querySelector('.pk-sous').textContent=M.W().coins;};
  function onglet(k){o.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===k));vue=null;box.scrollTop=0;sous();k==='a'?aquarium():peche();}
  o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>onglet(b.dataset.t));

  function toile(h){const cv=corps.querySelector('canvas'),w=cv.clientWidth||300,d=Math.min(2,window.devicePixelRatio||1);cv.style.height=h+'px';cv.width=w*d;cv.height=h*d;
    const g=cv.getContext('2d');g.scale(d,d);return {cv,g,w,h};}
  function eau(g,w,h,t){const d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'#86d9f5');d.addColorStop(1,'#14608f');g.fillStyle=d;g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;for(let i=0;i<6;i++){const y=(i+.5)*h/6;g.beginPath();for(let x=0;x<=w;x+=12){const yy=y+Math.sin(x*.04+t*1.6+i*2)*3;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();}}
  function emoji(g,e,x,y,taille,versDroite,alpha){g.save();g.translate(x,y);if(versDroite)g.scale(-1,1);g.globalAlpha=alpha==null?1:alpha;g.font=taille+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(e,0,0);g.restore();}

  // ── La partie de pêche ───────────────────────────────────────────────
  function peche(){
    const lvl=niveau(),P=D();
    corps.innerHTML=`<div class="pk-eau"><canvas></canvas>
      <div class="pk-jauges"><div class="pk-j"><span>Poisson remonté</span><div><i class="pk-prog"></i></div></div><div class="pk-j"><span>Tension du fil</span><div><i class="pk-tens"></i></div></div></div></div><div class="pk-msg"></div>
      <button class="pk-go"></button><div class="pk-apps"></div>`;
    const {cv,g,w,h}=toile(Math.max(180,Math.min(320,window.innerHeight-370)));
    const msg=corps.querySelector('.pk-msg'),go=corps.querySelector('.pk-go'),jauges=corps.querySelector('.pk-jauges'),prog=corps.querySelector('.pk-prog'),tens=corps.querySelector('.pk-tens'),apps=corps.querySelector('.pk-apps');
    const canne={x:w*.82,y:h-6};
    let etat='viser',cible={x:w/2,y:h*.4},bouchon=null,pris=null,temps=0,duree=0,touches=0,tient=false,p=0,T=0,ruee=0,calme=0,vise=false,dernierMsg='';
    const dire=s=>{if(s!==dernierMsg){dernierMsg=s;msg.textContent=s;}};
    const bouton=(ic,s,off)=>{go.innerHTML=`<span>${ic}</span> <span></span>`;go.lastChild.textContent=s;go.disabled=!!off;go.classList.remove('bite');};
    const nouvelle=()=>{const id=tirer(P.choix),r=ESP[id].r;return {id,x:hasard(30,w-30),y:hasard(24,h-60),vx:(Math.random()<.5?-1:1)*hasard(14,34),ph:hasard(0,6),t:20+r*5+(ESP[id].max>100?8:0)};};
    let bancs=[0,1,2,3,4].map(nouvelle);

    function appats(){apps.innerHTML=Object.entries(APPATS).map(([k,a])=>{const n=P.stock[k]||0;
        return `<button data-k="${k}" class="${P.choix===k?'on':''}" ${etat!=='viser'?'disabled':''}><span>${a.e}</span> <span>${a.n}</span><br>${!a.prix?'<span>Gratuit</span>':n?`<span>Il t’en reste :</span> <b>${n}</b>`:`<b>${a.lot}</b> × <b>${a.prix}</b> 🪙`}</button>`;}).join('');
      apps.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,a=APPATS[k];if(etat!=='viser')return;
        if(a.prix&&!P.stock[k]){if(M.W().coins<a.prix){dire('Pas assez de pièces pour cet appât.');return;}M.W().coins-=a.prix;P.stock[k]=a.lot;M.star();}
        if(P.choix!==k){P.choix=k;bancs=[0,1,2,3,4].map(nouvelle);}M.save();sous();appats();});}
    function viser(){if(P.choix!=='pain'&&!P.stock[P.choix]){P.choix='pain';bancs=[0,1,2,3,4].map(nouvelle);}apps.style.visibility='';etat='viser';bouchon=null;pris=null;tient=false;jauges.classList.remove('on');bouton('🎣','Lancer la ligne');appats();
      dire(lvl===0?'Touche l’eau près d’un poisson !':'Vise une ombre : plus elle est grande, plus la prise est belle.');}
    function lancer(){if(etat!=='viser')return;etat='vol';temps=0;bouchon={x:canne.x,y:canne.y};bouton('⏳','Attends…',true);appats();dire('La ligne s’envole…');try{sndTap();}catch(e){}}
    function fuite(texte){etat='fin';temps=0;tient=false;jauges.classList.remove('on');dire(texte);bouton('🔁','Réessayer');if(pris){bancs.splice(bancs.indexOf(pris),1,nouvelle());pris=null;}bouchon=null;}
    function mordre(){etat='mord';temps=0;if(P.choix!=='pain'){P.stock[P.choix]--;M.save();}
      const e=ESP[pris.id];
      if(e.photo){etat='photo';duree=[1e9,6,4][lvl];bouton('📸','Prendre la photo !');dire('Un animal protégé sort de l’eau ! On ne le pêche pas : photographie-le.');}
      else{duree=[4,2,1.4][lvl];bouton('❗','Ferre !');dire('Ça mord ! Vite !');}
      go.classList.add('bite');try{sndTap();navigator.vibrate&&navigator.vibrate(60);}catch(x){}}
    function ferrer(){etat='remonte';temps=0;p=15;T=20;ruee=0;calme=hasard(1.2,2.4);jauges.classList.add('on');apps.style.visibility='hidden';bouton('💪','Maintiens pour remonter');dire('Maintiens le bouton, relâche quand la tension monte.');}
    function reussi(){
      const id=pris.id,e=ESP[id],it=item(id),cm=entier(e.min,e.max),ancien=P.rec[id]||0,record=cm>ancien;
      if(record)P.rec[id]=cm;const paye=M.unePaie('peche:prise',10)?PAIE[e.r]:0;if(P.choix!=='pain'&&!P.stock[P.choix])P.choix='pain';
      M.gotIt('poissons',it);if(paye)M.coins(paye);M.joie(5);M.save();M.star();vue=null;fiche(id,{cm,record,ancien,paye});}

    // commandes : viser au doigt sur l'eau, bouton unique pour lancer, ferrer, remonter
    const viserA=ev=>{const r=cv.getBoundingClientRect();cible={x:Math.max(14,Math.min(w-14,(ev.clientX-r.left)*w/r.width)),y:Math.max(14,Math.min(h-44,(ev.clientY-r.top)*h/r.height))};};
    cv.addEventListener('pointerdown',ev=>{ev.preventDefault();try{cv.setPointerCapture(ev.pointerId);}catch(e){}
      if(etat==='fin')viser();if(etat==='viser'){vise=true;viserA(ev);}else if(etat==='remonte')tient=true;else appui();});
    cv.addEventListener('pointermove',ev=>{if(vise)viserA(ev);});
    const lacher=()=>{tient=false;if(vise){vise=false;lancer();}};
    cv.addEventListener('pointerup',lacher);cv.addEventListener('pointercancel',()=>{tient=false;vise=false;});
    function appui(){
      if(etat==='mord')ferrer();else if(etat==='photo')reussi();
      else if(etat==='attend'){if(lvl===0)dire('Pas encore… attends que le bouchon plonge.');else fuite('Trop tôt ! Le poisson a eu peur.');}}
    go.addEventListener('pointerdown',ev=>{ev.preventDefault();if(go.disabled)return;try{go.setPointerCapture(ev.pointerId);}catch(e){}
      if(etat==='viser')lancer();else if(etat==='fin')viser();else if(etat==='remonte')tient=true;else{appui();if(etat==='remonte')tient=true;}});
    ['pointerup','pointercancel','lostpointercapture'].forEach(n=>go.addEventListener(n,()=>{tient=false;}));
    go.addEventListener('contextmenu',ev=>ev.preventDefault());
    go.addEventListener('keydown',ev=>{if(ev.key!==' '&&ev.key!=='Enter')return;ev.preventDefault();if(etat==='remonte')tient=true;else if(etat==='viser')lancer();else if(etat==='fin')viser();else appui();});
    go.addEventListener('keyup',()=>{tient=false;});

    viser();
    vue=(dt,t)=>{
      temps+=dt;
      bancs.forEach(f=>{if(f===pris)return;f.x+=f.vx*dt;f.y+=Math.sin(t+f.ph)*6*dt;if(f.x<20){f.x=20;f.vx=Math.abs(f.vx);}if(f.x>w-20){f.x=w-20;f.vx=-Math.abs(f.vx);}f.y=Math.max(20,Math.min(h-50,f.y));});
      if(etat==='vol'){const k=Math.min(1,temps/.6);bouchon={x:canne.x+(cible.x-canne.x)*k,y:canne.y+(cible.y-canne.y)*k-Math.sin(k*Math.PI)*70};
        if(k>=1){etat='attend';temps=0;pris=bancs.reduce((a,f)=>Math.hypot(f.x-cible.x,f.y-cible.y)<Math.hypot(a.x-cible.x,a.y-cible.y)?f:a);touches=lvl===0?1:entier(1,3);duree=0;bouton('👀','Surveille le bouchon…');dire('Un poisson approche…');}}
      else if(etat==='attend'){const dx=cible.x-pris.x,dy=cible.y-pris.y,d=Math.hypot(dx,dy);
        if(d>16){const v=Math.min(d-14,(lvl===0?110:60)*(P.choix==='pain'?1:1.5)*dt);pris.x+=dx/d*v;pris.y+=dy/d*v;pris.vx=Math.sign(dx||1)*Math.abs(pris.vx);temps=0;}
        else if(temps>.9){temps=0;if(touches>0){touches--;duree=t+.3;dire('Il goûte… pas encore !');}else mordre();}}
      else if(etat==='mord'||etat==='photo'){if(temps>duree){if(lvl===0&&etat==='mord'){etat='attend';temps=0;touches=1;bouton('👀','Surveille le bouchon…');dire('Il revient ! Regarde bien le bouchon.');if(P.choix!=='pain'){P.stock[P.choix]++;M.save();}}else fuite('Oh, il est parti !');}}
      else if(etat==='remonte'){const r=ESP[pris.id].r,dur=1+r*.12;
        calme-=dt;if(calme<=0){if(ruee){ruee=0;calme=hasard(1.4,2.8);dire('Il se calme : remonte !');}else{ruee=1;calme=hasard(.7,1.1);if(lvl)dire('Il tire fort ! Relâche !');}}
        if(tient){p+=[32,20,17][lvl]/dur*(ruee&&lvl?.4:1)*dt;T+=[25,30,36][lvl]*dur*(ruee&&lvl?2:1)*dt;}
        else{T-=55*dt;p-=[0,3,6][lvl]*(ruee?1.6:1)*dt;}
        T=Math.max(0,lvl===0?Math.min(85,T):T);
        prog.style.width=Math.max(0,Math.min(100,p))+'%';tens.style.width=Math.min(100,T)+'%';tens.style.background=T>75?'#e63946':T>50?'#ff9f1c':'#38b000';
        if(T>=100)fuite('Clac ! Le fil a cassé. Relâche plus tôt la prochaine fois.');
        else if(p>=100)reussi();else if(p<=0)fuite('Oh, il est parti !');}
      if(!vue)return;
      // dessin
      eau(g,w,h,t);
      bancs.forEach(f=>{const e=ESP[f.id],d=f===pris&&etat!=='remonte'?cible.x-f.x:f.vx,s=d<0?-1:1,q=f.t,bat=Math.sin(t*8+f.ph)*q*.12;
        if(f===pris&&(etat==='photo'||etat==='remonte'))return;
        g.save();g.translate(f.x,f.y);g.scale(s,1);g.fillStyle='rgba(4,30,56,.45)';g.beginPath();g.ellipse(0,0,q,q*.45,0,0,7);g.fill();g.beginPath();g.moveTo(-q*.8,0);g.lineTo(-q*1.55,-q*.45+bat);g.lineTo(-q*1.55,q*.45+bat);g.fill();g.restore();
        if(lvl===0)emoji(g,item(f.id)[1],f.x,f.y,q,s>0,.85);
        else if(e.r===3)emoji(g,'✨',f.x+Math.sin(t*3)*q,f.y-q*.5,12);});
      if(etat==='remonte'){const k=p/100,x=cible.x+(canne.x-cible.x)*k*.8+Math.sin(t*(ruee?22:7))*(ruee?14:5),y=cible.y+(h-50-cible.y)*k;bouchon={x,y};pris.x=x;pris.y=y+14;
        g.fillStyle='rgba(4,30,56,.5)';g.beginPath();g.ellipse(x,y+14,pris.t,pris.t*.5,Math.sin(t*9)*.3,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<5;i++){g.beginPath();g.arc(x+Math.sin(t*6+i*2)*20,y+6+Math.cos(t*5+i)*9,2.5,0,7);g.fill();}}
      if(etat==='viser'){g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.arc(cible.x,cible.y,16+Math.sin(t*4)*2,0,7);g.stroke();g.setLineDash([]);}
      g.strokeStyle='#7a4a21';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(w-4,h);g.lineTo(canne.x,canne.y-34);g.stroke();
      if(bouchon){const plonge=etat==='mord'?8+Math.sin(t*25)*3:(etat==='attend'&&t<duree?5:Math.sin(t*3)*1.5);
        g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1;g.beginPath();g.moveTo(canne.x,canne.y-34);g.lineTo(bouchon.x,bouchon.y+plonge-7);g.stroke();
        if(etat==='photo'){emoji(g,item(pris.id)[1],cible.x,cible.y+Math.sin(t*3)*5,56);}
        else if(etat!=='remonte'){g.fillStyle='#fff';g.beginPath();g.arc(bouchon.x,bouchon.y+plonge,7,0,7);g.fill();g.fillStyle='#e63946';g.beginPath();g.arc(bouchon.x,bouchon.y+plonge,7,Math.PI,0);g.fill();
          if(etat==='attend'||etat==='mord'){g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(bouchon.x,bouchon.y+9,10+(t*18)%14,4+(t*6)%5,0,0,7);g.stroke();}}
        if(etat==='mord')emoji(g,'❗',bouchon.x,bouchon.y-24,28);}
    };
  }

  // ── Fiche d'un animal (après la prise ou depuis l'aquarium) ──────────
  function fiche(id,prise){
    const e=ESP[id],it=item(id),cm=prise?prise.cm:D().rec[id];box.scrollTop=0;sous();
    const titre=prise?(e.photo?'Belle photo !':'Bravo, belle prise !'):'';
    corps.innerHTML=`<div class="pk-fiche">${titre?`<p><b>${titre}</b></p>`:''}<div class="pk-gros">${it[1]}</div><h4>${it[2][0]}</h4><span class="pk-badge r${e.r}">${RAR[e.r]}</span>
      ${cm?`<p><span>${prise?'Taille :':'Ton record :'}</span> <b>${cm}</b> <span>cm</span></p>`:''}
      ${prise&&prise.record&&prise.ancien?'<p><span>🏆</span> <b>Nouveau record !</b></p>':''}
      ${prise?`<p>${prise.paye?`<span>Tu gagnes :</span> <b>+${prise.paye}</b> 🪙`:'<span>Plus de pièces de pêche aujourd’hui, mais ta collection continue.</span>'}</p>`:''}
      <div class="pk-savais"><button class="pk-dire" aria-label="Écouter">🔊</button><b>Le savais-tu ?</b><span>${e.f}</span></div>
      ${prise&&!e.photo?'<p><span>Il retourne ensuite dans l’eau, en pleine forme.</span></p>':''}</div>
      <div class="mp-opts">${prise?'<button class="pk-calc"><span>📏</span> <span>Petit calcul</span></button><button class="pk-encore sec"><span>🎣</span> <span>Encore</span></button>':'<button class="pk-retour">Retour</button>'}</div>`;
    corps.querySelector('.pk-dire').onclick=()=>M.say(e.f);
    const b=s=>corps.querySelector(s);
    if(prise){b('.pk-calc').onclick=()=>calcul(id,cm);b('.pk-encore').onclick=()=>onglet('p');}else b('.pk-retour').onclick=()=>onglet('a');
  }

  // ── Mesurer et comparer : une question selon l'âge ───────────────────
  function calcul(id,cm){
    const lvl=niveau(),ic=item(id)[1],e=ESP[id];box.scrollTop=0;
    let autre,bon,html,choix,fini=false;
    if(lvl===0){const grandAvant=Math.random()<.5,l=[100,48];if(!grandAvant)l.reverse();bon=grandAvant?0:1;
      html=`<p class="mp-q">Touche le poisson le plus long.</p><div class="pk-duel">${l.map((v,i)=>`<button data-v="${i}"><span style="width:${v}%;font-size:40px"><span style="display:inline-block;transform:scaleX(${v/48})">${ic}</span></span></button>`).join('')}</div>`;}
    else{
      do{autre=entier(e.min,e.max);}while(autre===cm);
      if(lvl===2&&(cm+autre)%2)autre+=autre+1===cm?-1:1;if(autre===cm)autre+=2;
      const moyenne=lvl===2&&Math.random()<.5;
      const question=lvl===1?'Combien de centimètres de différence y a-t-il entre les deux ?':moyenne?'Quelle est leur longueur moyenne, en centimètres ?':'Mis bout à bout, combien mesurent-ils, en millimètres ?';
      bon=lvl===1?Math.abs(cm-autre):moyenne?(cm+autre)/2:(cm+autre)*10;
      const pas=lvl===2&&!moyenne?10:1;
      choix=[...new Set([bon,bon+pas*entier(1,3),Math.max(0,bon-pas*entier(1,3)),lvl===1?cm+autre:bon+pas*10])];
      for(let k=4;choix.length<3;k++)choix.push(bon+pas*k);
      choix=[bon,...choix.filter(v=>v!==bon).slice(0,2)].sort(()=>Math.random()-.5);
      html=`<p class="mp-q"><span>${ic}</span> <span>Le tien :</span> <b>${cm}</b> <span>cm</span><br><span>${ic}</span> <span>Un autre :</span> <b>${autre}</b> <span>cm</span></p><p class="mp-q">${question}</p>
        <div class="mp-opts">${choix.map(v=>`<button data-v="${v}">${v}</button>`).join('')}</div>`;}
    corps.innerHTML=`<div class="pk-fiche">${html}<div class="pk-res"></div></div>`;
    corps.querySelectorAll('[data-v]').forEach(btn=>btn.onclick=()=>{if(fini)return;
      const ok=+btn.dataset.v===bon;const res=corps.querySelector('.pk-res');
      // les tout-petits peuvent réessayer autant qu'ils veulent
      if(!ok&&lvl===0){res.innerHTML='<p><b>Essaie encore : regarde les longueurs.</b></p>';return;}
      fini=true;M.compte(ok);let paye=0;if(ok){M.star();M.xp(4);if(M.unePaie('peche:calc',5)){paye=5;M.coins(5);}}sous();
      res.innerHTML=`<p><b>${ok?'Bravo, c’est juste !':'Presque !'}</b></p>${ok?'':`<p><span>La bonne réponse :</span> <b>${bon}</b></p>`}${paye?`<p><span>Tu gagnes :</span> <b>+${paye}</b> 🪙</p>`:''}<div class="mp-opts"><button class="pk-encore"><span>🎣</span> <span>Encore</span></button></div>`;
      res.querySelector('.pk-encore').onclick=()=>onglet('p');res.scrollIntoView({block:'nearest'});});
  }

  // ── Aquarium et carnet de collection ────────────────────────────────
  function aquarium(){
    const album=M.X().album,P=D(),ids=Object.keys(ESP),eus=ids.filter(k=>album['poissons:'+k]);
    corps.innerHTML=`<canvas></canvas><p class="mp-hint">${eus.length?'Touche un animal pour lire sa fiche.':'Ton aquarium est vide. Va pêcher !'}</p>
      <p class="mp-hint"><span>Collection :</span> <b>${eus.length}</b> / <b>${ids.length}</b></p>
      <div class="pk-alb">${ids.map(k=>{const n=album['poissons:'+k];return n?`<button data-id="${k}"><span>${item(k)[1]}</span><b>${item(k)[2][0]}</b><span>×${n}</span>${P.rec[k]?`<span><span>🏆</span> <b>${P.rec[k]}</b> <span>cm</span></span>`:''}</button>`:`<button disabled><span>❓</span><span>${RAR[ESP[k].r]}</span></button>`;}).join('')}</div>`;
    const {g,w,h}=toile(160);
    const nageurs=eus.map((k,i)=>({k,x:hasard(25,w-25),y:22+(i%4)*34+hasard(-5,5),vx:(i%2?-1:1)*hasard(14,32),t:ESP[k].max>100?38:28}));
    corps.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{vue=null;fiche(b.dataset.id);});
    vue=(dt,t)=>{eau(g,w,h,t);g.fillStyle='#e9d8a6';g.fillRect(0,h-12,w,12);emoji(g,'🌿',24,h-20,26);emoji(g,'🪸',w-30,h-20,26);
      nageurs.forEach((f,i)=>{f.x+=f.vx*dt;if(f.x<22){f.x=22;f.vx=Math.abs(f.vx);}if(f.x>w-22){f.x=w-22;f.vx=-Math.abs(f.vx);}emoji(g,item(f.k)[1],f.x,f.y+Math.sin(t*2+i)*4,f.t,f.vx>0);});};
  }
  onglet('p');
}
window.w3Fish=ouvrir;
})();
