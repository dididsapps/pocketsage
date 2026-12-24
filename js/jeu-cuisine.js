// PocketSage — Mon Monde : jeux tactiles de cuisine (pizza, burger, crêpes, soupe, jus)
// Définit window.w3Jeux.pizza et window.w3Jeux.burger (« Cuisinier » : menu des recettes). Outils partagés : window.__mp (js/monde-plus.js).
// Règle de texte : chaque nœud de texte est une phrase fixe (traduite à l'affichage), les nombres ont leur propre élément.
(function(){
'use strict';
window.w3Jeux=window.w3Jeux||{};
const M=()=>window.__mp;
const TAU=Math.PI*2;
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function son(f,d,t,v){try{beep(f,d,t||'sine',v||.12);}catch(e){}}
const sTap=()=>son(440,.05);
const sOk=()=>{son(660,.08,'sine',.18);setTimeout(()=>son(990,.12,'sine',.16),80);};
const sNon=()=>son(180,.18,'triangle',.18);
const sCoupe=()=>{son(1200,.04,'square',.05);setTimeout(()=>son(500,.05,'triangle',.1),35);};
const sGresille=()=>son(1800+rnd(2500),.025,'sawtooth',.018);
const sPloc=()=>son(260+rnd(120),.07,'sine',.14);
const trad=s=>{try{return window.i18nUI?window.i18nUI.t(s):s;}catch(e){return s;}};

function style(){
  if(document.getElementById('jc-css'))return;
  const s=document.createElement('style');s.id='jc-css';
  s.textContent=`.jc .mp-box{padding-top:12px;max-height:96vh;max-height:96dvh;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:contain}
.jc h3{font-size:17px;margin:0 0 6px;padding:0 50px;text-align:center;min-height:38px}
.jc-steps{display:flex;gap:4px;justify-content:center;margin:0 0 6px}.jc-steps span{font-size:17px;width:32px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#f1f1f5;opacity:.45}.jc-steps span.on{opacity:1;background:#ffe08a}.jc-steps span.fait{opacity:1;background:#c7f0d2}
.jc-order{background:#fff6e0;border:2px solid #ffd479;border-radius:14px;padding:6px 8px;font-size:13px;display:flex;gap:6px;align-items:center}.jc-order .who{font-size:26px}.jc-order .txt{flex:1;min-width:0}
.jc-order button{border:0;background:#fff;border-radius:10px;min-width:40px;min-height:40px;font-size:17px}
.jc-items{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:2px}.jc-items>span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;background:#fff;border-radius:8px;padding:1px 6px}.jc-items>span.fait{background:#c7f0d2}
.jc-instr{text-align:center;font-weight:800;font-size:14px;margin:6px 0 4px;line-height:1.3;min-height:18px}
.jc-cv{display:block;margin:0 auto;touch-action:none;border-radius:18px;cursor:pointer}
.jc-bar{height:16px;border-radius:9px;background:#eee;overflow:hidden;position:relative;margin:6px 12px}.jc-bar i{position:absolute;left:0;top:0;bottom:0;background:#4cc9f0}.jc-bar b{position:absolute;top:0;bottom:0;background:#8fe3a2}.jc-bar u{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#222}
.jc-msg{text-align:center;font-size:13px;min-height:18px;color:#8a4b00;font-weight:700;display:flex;gap:5px;justify-content:center;flex-wrap:wrap}
.jc-tray{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:4px}.jc-tray button{border:2px solid #e6e6ee;background:#fafafe;color:#222;border-radius:14px;min-width:54px;min-height:54px;padding:3px 5px;font-size:24px;line-height:1.1;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center}.jc-tray button small{font-size:10px;font-weight:700}.jc-tray button.sel{border-color:#ff9f1c;background:#fff1d6}
.jc-acts{display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap}.jc-acts button{border:0;border-radius:14px;padding:10px 16px;min-height:44px;font-weight:900;font-size:15px;background:#4cc9f0;color:#06263a;touch-action:manipulation}.jc-acts button.sec{background:#eee;color:#333}.jc-acts button:disabled{opacity:.35}
.jc-ghost{position:fixed;z-index:9600;pointer-events:none;font-size:38px;transform:translate(-50%,-80%)}
.jc-menu{display:grid;grid-template-columns:1fr 1fr;gap:10px}.jc-menu button{border:0;border-radius:18px;background:#fff1d6;color:#222;padding:16px 6px;font-size:44px;min-height:104px}.jc-menu small{display:block;font-size:15px;font-weight:900}
.jc-stars{text-align:center;font-size:38px;letter-spacing:4px;animation:jc-pop .5s}
@keyframes jc-pop{0%{transform:scale(.2)}70%{transform:scale(1.25)}100%{transform:scale(1)}}
.jc-shake{animation:jc-shake .35s}@keyframes jc-shake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
@media (max-height:600px){.jc-steps{display:none}.jc-tray button{min-width:48px;min-height:48px;font-size:21px}}`;
  document.head.appendChild(s);
}
function el(tag,cls,txt){const d=document.createElement(tag);if(cls)d.className=cls;if(txt!=null)d.textContent=txt;return d;}

// ── Partie : une fenêtre, des étapes. Tout s'arrête quand la fenêtre est fermée. ──
function partie(titre,icones){
  style();
  const age=M().age(),lvl=age<7?0:age<10?1:2;
  const o=M().modal(`<h3></h3><div class="jc-steps"></div><div class="jc-head"></div><div class="jc-body"></div>`,'jc-box');
  o.classList.add('jc');
  // un doigt qui glisse hors de la fenêtre ne doit pas la fermer (seul ✖ ferme)
  o.addEventListener('click',e=>{if(e.target===o)e.stopImmediatePropagation();},true);
  o.querySelector('h3').textContent=titre;
  const steps=o.querySelector('.jc-steps');icones.forEach(i=>steps.appendChild(el('span','',i)));
  const P={o,lvl,head:o.querySelector('.jc-head'),body:o.querySelector('.jc-body'),stars:3,etape:0,timers:new Set(),raf:0,ghost:null,clients:null};
  const vivant=()=>o.isConnected;
  P.stop=()=>{cancelAnimationFrame(P.raf);P.raf=0;P.timers.forEach(clearTimeout);P.timers.clear();if(P.ghost){P.ghost.remove();P.ghost=null;}};
  P.later=(fn,ms)=>{const t=setTimeout(()=>{P.timers.delete(t);if(vivant())fn();},ms);P.timers.add(t);return t;};
  P.loop=fn=>{let prev=performance.now();const f=now=>{if(!vivant()){P.stop();return;}const dt=Math.min(.05,(now-prev)/1000);prev=now;fn(dt,now/1000);P.raf=requestAnimationFrame(f);};P.raf=requestAnimationFrame(f);};
  // surveille la fermeture même quand aucune animation ne tourne
  new MutationObserver((_,ob)=>{if(!vivant()){P.stop();ob.disconnect();}}).observe(document.body,{childList:true});
  P.malus=()=>{P.stars=Math.max(1,P.stars-1);};
  // nouvelle étape : n° (pour les pastilles) et consigne (phrase fixe)
  P.page=(n,consigne)=>{P.stop();P.etape++;
    [...steps.children].forEach((s,i)=>s.className=i<n?'fait':i===n?'on':'');
    P.body.innerHTML='';P.instr=el('div','jc-instr',consigne);P.body.appendChild(P.instr);P.o.querySelector('.mp-box').scrollTop=0;};
  P.canvas=(h)=>{ // zone de dessin de 300 × h unités
    h=h||300;const cv=el('canvas','jc-cv');const larg=Math.min(P.body.clientWidth||290,360);
    const haut=clamp(window.innerHeight*.42,190,340);const sc=Math.min(larg/300,haut/h);
    const dpr=Math.min(2,window.devicePixelRatio||1);cv.style.width=300*sc+'px';cv.style.height=h*sc+'px';cv.width=Math.round(300*sc*dpr);cv.height=Math.round(h*sc*dpr);
    const g=cv.getContext('2d');g.scale(sc*dpr,sc*dpr);P.body.appendChild(cv);
    cv.xy=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*300/r.width,y:(e.clientY-r.top)*h/r.height};};
    return {cv,g,h};};
  P.drag=(cv,down,move,up)=>{let id=null;
    cv.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{cv.setPointerCapture(id);}catch(x){}e.preventDefault();down&&down(cv.xy(e));});
    cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;move&&move(cv.xy(e));});
    const fin=e=>{if(e.pointerId!==id)return;id=null;up&&up(cv.xy(e),e.type==='pointercancel');};
    cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);};
  P.bar=(zone)=>{const b=el('div','jc-bar');let z=null;if(zone){z=el('b');z.style.left=zone[0]*100+'%';z.style.width=(zone[1]-zone[0])*100+'%';b.appendChild(z);}
    const i=el(zone?'u':'i');b.appendChild(i);P.body.appendChild(b);return v=>{if(zone)i.style.left=clamp(v,0,1)*100+'%';else i.style.width=clamp(v,0,1)*100+'%';};};
  P.msgBox=()=>{const m=el('div','jc-msg');P.body.appendChild(m);P.msg=m;return m;};
  // message : phrase fixe, suivie éventuellement de « icône : nombre »
  P.dire=(t,extra)=>{if(!P.msg)return;P.msg.replaceChildren(el('span','',t));if(extra)extra.forEach(x=>P.msg.appendChild(el('b','',x)));};
  P.acts=()=>{const a=el('div','jc-acts');P.body.appendChild(a);return a;};
  P.btn=(box,txt,fn,cls)=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;box.appendChild(b);return b;};
  P.secoue=n=>{n.classList.remove('jc-shake');void n.offsetWidth;n.classList.add('jc-shake');};
  // bouton « Suite » : apparaît quand l'étape est réussie
  P.suite=(box,next,txt)=>{const b=P.btn(box,txt||'➡️ Suite',()=>{sTap();next();});P.later(()=>b.scrollIntoView({block:'nearest'}),30);return b;};
  P.client=(phraseFixe,items)=>{ // bulle de commande : phrase + liste « icône nom : nombre »
    const qui=pick(['👵','👴','👩','👨','🧑','👧','👦','👮','👨‍🌾','👩‍⚕️']);P.qui=qui;
    const b=el('div','jc-order'),t=el('div','txt'),s=el('button','', '🔊');s.type='button';s.setAttribute('aria-label','Écouter');
    const ph=el('div','',phraseFixe),liste=el('div','jc-items');t.append(ph,liste);b.append(el('span','who',qui),t,s);P.head.replaceChildren(b);
    const chips=(items||[]).map(it=>{const c=el('span');c.appendChild(el('span','',it.ic));if(it.nom)c.appendChild(el('span','',it.nom));if(it.n!=null){c.appendChild(el('span','',':'));c.appendChild(el('b','',String(it.n)));}liste.appendChild(c);return c;});
    s.onclick=()=>{const parts=[trad(phraseFixe)].concat((items||[]).map(it=>(it.nom?trad(it.nom):it.ic)+(it.n!=null?' : '+it.n:'')));try{M().say(parts.join('. '));}catch(e){}};
    return {chips,liste,ph};};
  P.fin=(cle,encore)=>{P.stop();const pay=M().unePaie('job:'+cle,3)?10+lvl*5:0;M().coins(pay);M().xp(10);M().joie(8);M().save();try{sndStar();}catch(e){}
    [...steps.children].forEach(s=>s.className='fait');P.head.innerHTML='';P.body.innerHTML='';
    P.body.appendChild(el('div','jc-stars','⭐'.repeat(P.stars)));
    P.body.appendChild(el('p','mp-q',P.qui?P.qui+' 😋':'😋'));
    P.body.appendChild(el('p','mp-q','Bravo, c’est délicieux !'));
    const p=el('p','mp-q');if(pay){p.append(el('span','','Ton salaire :'),' ',el('b','',pay+' 🪙'));}else p.textContent='Tu t’entraînes : le salaire reviendra demain.';P.body.appendChild(p);
    const a=P.acts();P.btn(a,'🔁 Client suivant',()=>{o.remove();encore();});P.btn(a,'Terminer',()=>o.remove(),'sec');};
  return P;
}

// ── Dessins ────────────────────────────────────────────────────────────
function emoji(g,e,x,y,t){g.font=t+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(e,x,y);}
function disque(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill();}
function fond(g,h,c){g.fillStyle=c;g.fillRect(0,0,300,h);}
function planche(g,h){fond(g,h,'#e9c99a');g.strokeStyle='rgba(140,90,40,.18)';g.lineWidth=2;for(let y=20;y<h;y+=34){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(90,y+7,200,y-7,300,y+3);g.stroke();}}
function mel(a,b,t){const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const x=p(a),y=p(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*clamp(t,0,1))).join(',')+')';}

// « 1 / 3 » reste de gauche à droite, même en arabe
function ratio(n,total){const s=el('span');s.dir='ltr';s.append(n,el('span','',' / '),el('b','',String(total)));return s;}

// ══ PIZZA ══════════════════════════════════════════════════════════════
const ING=[['🍄','champignon'],['🫒','olive'],['🍅','tomate'],['🫑','poivron'],['🧀','fromage'],['🍍','ananas']];
const CX=150,CY=150,R=132,NS=36;
function commandePizza(lvl){
  const pool=shuffle(ING);
  if(lvl===0){const n=1+rnd(2);return {mode:'libre',items:pool.slice(0,n).map(i=>({ic:i[0],nom:i[1],n:1+rnd(3)+(n===1?1:0),zone:0}))};}
  if(lvl===1){if(Math.random()<.6)return {mode:'moities',items:[0,1].map(z=>({ic:pool[z][0],nom:pool[z][1],n:2+rnd(4),zone:z+1}))};
    return {mode:'libre',items:pool.slice(0,3).map(i=>({ic:i[0],nom:i[1],n:2+rnd(4),zone:0}))};}
  const total=pick([8,12]),fr=total===12?pick([['1/2','1/4','1/4'],['1/3','1/3','1/3'],['1/2','1/3','1/6']]):pick([['1/2','1/4','1/4'],['1/2','3/8','1/8']]);
  return {mode:'fractions',total,items:fr.map((f,i)=>{const [a,b]=f.split('/').map(Number);return {ic:pool[i][0],nom:pool[i][1],n:total*a/b,frac:f,zone:0};})};
}
function pizza(){
  const P=partie('🍕 Pizzaïolo',['🫓','🍅','🧀','🔥','🔪']),lvl=P.lvl,C=commandePizza(lvl);
  const phrase=C.mode==='libre'?'Je voudrais une pizza avec :':C.mode==='moities'?'Une pizza moitié-moitié, s’il te plaît :':'Une pizza avec ces fractions, s’il te plaît :';
  let chips=[];
  const bulle=()=>{const items=C.items.map(it=>({ic:it.ic,nom:it.nom,n:C.mode==='fractions'?it.frac:it.n}));
    const b=P.client(phrase,items);chips=b.chips;
    if(C.mode==='moities')C.items.forEach((it,i)=>chips[i].prepend(el('span','',it.zone===1?'⬅️':'➡️')));
    if(C.mode==='fractions'){const t=el('span');t.append(el('span','','Ingrédients en tout'),el('span','',':'),el('b','',String(C.total)));b.liste.prepend(t);}};
  bulle();
  const pate=new Array(NS).fill(.45),taches=[],poses=[];
  const contour=(g,k)=>{g.beginPath();for(let i=0;i<=NS;i++){const j=i%NS,a=j/NS*TAU,r=(pate[j]*2+pate[(j+1)%NS]+pate[(j+NS-1)%NS])/4*R*k;const x=CX+Math.cos(a)*r,y=CY+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();};
  // dessine la pizza ; cuit : 0 (crue) → 1 (dorée) → 1.6 (très grillée)
  function peindre(g,cuit){
    contour(g,1);g.fillStyle=cuit<=1?mel('#f6e3b4','#d99a45',cuit):mel('#d99a45','#6b3d1c',(cuit-1)/.6);g.fill();g.lineWidth=3;g.strokeStyle='rgba(120,70,20,.35)';g.stroke();
    g.save();contour(g,.87);g.clip();
    taches.forEach(t=>disque(g,t.x,t.y,21,cuit<=1?mel('#d7321f','#b52a14',cuit):mel('#b52a14','#4a1c10',(cuit-1)/.6)));
    g.restore();
    poses.forEach(p=>{const s=p.t?Math.min(1,(performance.now()-p.t)/220):1;emoji(g,p.ic,p.x,p.y,26*(1.7-.7*s));});
    if(cuit>1.25){g.save();contour(g,1);g.clip();g.fillStyle='rgba(40,20,5,'+Math.min(.45,cuit-1.25)+')';g.fillRect(0,0,300,300);g.restore();}
  }

  function etaler(){
    P.page(0,'Étale la pâte : glisse ton doigt du milieu vers le bord.');
    const {cv,g}=P.canvas(),jauge=P.bar(),acts=P.acts();let fini=false,doigt=null,dernier=0;const seuil=lvl===0?.82:.9;
    const pousse=p=>{doigt=p;if(fini)return;const dx=p.x-CX,dy=p.y-CY,d=Math.hypot(dx,dy)/R,a=Math.atan2(dy,dx);
      for(let i=0;i<NS;i++){let e=Math.abs(((i/NS*TAU-a+Math.PI*3)%TAU)-Math.PI);if(e<.7&&d>.2)pate[i]=Math.min(1,Math.max(pate[i],pate[i]+(Math.min(1,d+.2)-pate[i])*.22*(1-e/.7)*(lvl===0?1.8:1)));}
      const moy=pate.reduce((s,v)=>s+v,0)/NS;jauge((moy-.45)/(seuil-.45));
      if(performance.now()-dernier>90){dernier=performance.now();son(150+moy*200,.04,'sine',.08);}
      if(moy>=seuil){fini=true;for(let i=0;i<NS;i++)pate[i]=1;sOk();P.instr.textContent='Belle pâte bien ronde !';P.suite(acts,sauce);}};
    P.drag(cv,pousse,pousse,()=>doigt=null);
    P.loop((dt,t)=>{planche(g,300);g.setLineDash([8,8]);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(CX,CY,R,0,TAU);g.stroke();g.setLineDash([]);peindre(g,0);
      if(!doigt&&!fini&&pate.every(v=>v<.5)){const k=(t*.8)%1;emoji(g,'👆',CX+k*110,CY+14,34);}
      if(doigt&&!fini)emoji(g,'✋',doigt.x,doigt.y+10,34);});
  }

  function sauce(){
    P.page(1,'Étale la sauce tomate avec ton doigt.');
    const {cv,g}=P.canvas(),jauge=P.bar(),acts=P.acts(),cases=[];let fini=false,av=null,n=0,dernier=0;const seuil=lvl===0?.55:lvl===1?.72:.82;
    for(let x=CX-R;x<=CX+R;x+=18)for(let y=CY-R;y<=CY+R;y+=18)if(Math.hypot(x-CX,y-CY)<R*.83)cases.push({x,y});
    const peint=p=>{const a=av||p,d=Math.hypot(p.x-a.x,p.y-a.y),k=Math.max(1,Math.ceil(d/9));
      for(let i=1;i<=k;i++){const x=a.x+(p.x-a.x)*i/k,y=a.y+(p.y-a.y)*i/k;if(Math.hypot(x-CX,y-CY)>R)continue;
        if(taches.length<900)taches.push({x,y});cases.forEach(c=>{if(!c.ok&&Math.hypot(c.x-x,c.y-y)<23){c.ok=1;n++;}});}
      av=p;jauge(n/cases.length/seuil);if(performance.now()-dernier>140){dernier=performance.now();sPloc();}
      if(!fini&&n/cases.length>=seuil){fini=true;cases.forEach(c=>{if(!c.ok)taches.push({x:c.x,y:c.y});});sOk();P.instr.textContent='Miam, bien saucée !';P.suite(acts,garnir);}};
    P.drag(cv,p=>{av=null;peint(p);},peint,()=>av=null);
    P.loop((dt,t)=>{planche(g,300);peindre(g,0);if(!taches.length)emoji(g,'👆',CX+Math.cos(t*3)*45,CY+Math.sin(t*3)*45,34);if(av&&!fini)emoji(g,'🥄',av.x+8,av.y-8,34);});
  }

  function garnir(){
    P.page(2,'Glisse les ingrédients sur la pizza. Touche-en un sur la pizza pour l’enlever.');
    const {cv,g}=P.canvas(),msg=P.msgBox();
    const tray=el('div','jc-tray');P.body.appendChild(tray);const acts=P.acts();
    let choisi=C.items[0].ic,essais=0,compte=false,fini=false;
    const nb=(ic,z)=>poses.filter(p=>p.ic===ic&&(!z||(p.x<CX?1:2)===z)).length;
    const maj=()=>{if(C.mode!=='fractions'&&lvl===0)C.items.forEach((it,i)=>chips[i].classList.toggle('fait',nb(it.ic)===it.n));};
    const pose=(ic,p)=>{if(fini||Math.hypot(p.x-CX,p.y-CY)>R*.9)return false;
      const it=C.items.find(i=>i.ic===ic);
      if(lvl===0){if(!it){sNon();P.dire('Le client n’a pas demandé ceci :',[ic]);return false;}if(nb(ic)>=it.n){sNon();P.dire('Il y en a assez :',[ic]);return false;}}
      poses.push({ic,x:p.x,y:p.y,t:performance.now()});sPloc();P.dire('',null);maj();
      if(lvl===0&&C.items.every(i=>nb(i.ic)===i.n))reussi();return true;};
    const reussi=()=>{if(fini)return;fini=true;if(!compte){compte=true;M().compte(true);}sOk();tray.remove();acts.innerHTML='';P.instr.textContent='La garniture est parfaite !';P.dire('',null);P.suite(acts,four,'🔥 Au four !');};
    const autres=shuffle(ING.filter(i=>!C.items.some(x=>x.ic===i[0]))).slice(0,lvl===0?1:2);
    shuffle(C.items.map(i=>[i.ic,i.nom]).concat(autres)).forEach(([ic,nom])=>{const b=el('button');b.type='button';b.dataset.ing=nom;b.append(el('span','',ic),el('small','',nom));tray.appendChild(b);
      let dep=null;
      b.addEventListener('pointerdown',e=>{e.preventDefault();choisi=ic;[...tray.children].forEach(x=>x.classList.toggle('sel',x===b));sTap();dep={x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId);}catch(x){}});
      b.addEventListener('pointermove',e=>{if(!dep)return;if(!P.ghost&&Math.hypot(e.clientX-dep.x,e.clientY-dep.y)>8){P.ghost=el('div','jc-ghost',ic);document.body.appendChild(P.ghost);}
        if(P.ghost){P.ghost.style.left=e.clientX+'px';P.ghost.style.top=e.clientY+'px';}});
      const lache=e=>{if(!dep)return;dep=null;if(!P.ghost)return;P.ghost.remove();P.ghost=null;const r=cv.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom+20)pose(ic,cv.xy({clientX:e.clientX,clientY:e.clientY-18}));};
      b.addEventListener('pointerup',lache);b.addEventListener('pointercancel',()=>{dep=null;if(P.ghost){P.ghost.remove();P.ghost=null;}});
      if(ic===choisi)b.classList.add('sel');});
    P.drag(cv,p=>{if(fini)return;for(let i=poses.length-1;i>=0;i--)if(Math.hypot(poses[i].x-p.x,poses[i].y-p.y)<17){poses.splice(i,1);sTap();maj();return;}pose(choisi,p);});
    if(lvl>0)P.btn(acts,'✅ Vérifier',()=>{
      let faux=null;
      for(const it of C.items){const v=nb(it.ic,it.zone),tot=nb(it.ic);if(v!==it.n||tot!==it.n){faux={it,trop:tot>it.n,cote:v!==it.n&&tot===it.n};break;}}
      const intrus=poses.find(p=>!C.items.some(i=>i.ic===p.ic));
      if(!faux&&!intrus){reussi();return;}
      essais++;sNon();P.secoue(cv);if(!compte){compte=true;M().compte(false);}P.malus();
      if(intrus)P.dire('Le client n’a pas demandé ceci :',[intrus.ic]);
      else if(essais>=3)P.dire('Voici le bon nombre :',[faux.it.ic+' '+faux.it.n]);
      else if(faux.cote)P.dire('Regarde bien le bon côté pour :',[faux.it.ic]);
      else if(C.mode==='fractions'&&essais===2)P.dire('Partage le total en parts égales, selon la fraction de :',[faux.it.ic]);
      else P.dire(faux.trop?'Il y en a trop :':'Il en manque :',[faux.it.ic]);
      msg.scrollIntoView({block:'nearest'});});
    P.loop(()=>{planche(g,300);peindre(g,0);if(C.mode==='moities'){g.setLineDash([7,6]);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(CX,8);g.lineTo(CX,292);g.stroke();g.setLineDash([]);
      emoji(g,C.items[0].ic,20,22,26);emoji(g,C.items[1].ic,280,22,26);}});
  }

  function four(){
    P.page(3,lvl===0?'Attends que la pizza soit dorée, puis sors-la.':'Surveille le four ! Sors la pizza quand le repère est dans le vert.');
    const zone=lvl===0?[.6,1]:lvl===1?[.6,.84]:[.66,.82],duree=lvl===0?6:lvl===1?9:8;
    const {cv,g}=P.canvas(),jauge=P.bar(zone);P.msgBox();const acts=P.acts();let v=0,sorti=false,cr=0,prevenu=false;
    const cuit=()=>v<zone[0]?v/zone[0]*.95:v<=zone[1]?1:1+(v-zone[1])/(1-zone[1])*.6;
    const sortir=()=>{if(sorti)return;
      if(v<zone[0]){sNon();P.dire('Pas encore cuite, attends un peu.');return;}
      sorti=true;if(v>zone[1]&&lvl>0){P.malus();P.instr.textContent='Un peu grillée, mais ça se mange !';}else{sOk();P.instr.textContent='Cuisson parfaite !';}
      b.remove();re.remove();P.msg.textContent='';P.suite(acts,couper);};
    const b=P.btn(acts,'🧤 Sortir du four',sortir);
    const re=P.btn(acts,'🔄 Recommencer la cuisson',()=>{v=0;prevenu=false;P.msg.textContent='';re.style.display='none';},'sec');re.style.display='none';
    P.loop((dt,t)=>{if(!sorti){v=Math.min(lvl===0?.8:1,v+dt/duree);cr-=dt;if(cr<0){cr=.09+Math.random()*.12;sGresille();}
        if(lvl>0&&v>=1){re.style.display='';if(!prevenu){prevenu=true;P.dire('Oh, elle est très grillée !');}}
        if(lvl===0&&v>=zone[0]&&!prevenu){prevenu=true;sOk();P.dire('Elle est prête !');}}
      jauge(v);fond(g,300,sorti?'#e9c99a':'#3a2a26');
      if(!sorti){const gr=g.createRadialGradient(150,150,40,150,150,200);gr.addColorStop(0,'rgba(255,140,30,'+(.35+Math.sin(t*9)*.07)+')');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(0,0,300,300);
        for(let i=0;i<7;i++)emoji(g,'🔥',25+i*42,290+Math.sin(t*8+i*2)*4,24);}
      g.save();g.translate(150,145);g.scale(.88,.88);g.translate(-150,-150);peindre(g,cuit());g.restore();
      if(v>zone[1]&&!sorti&&lvl>0)for(let i=0;i<4;i++){const k=(t*.6+i/4)%1;disque(g,80+i*48+Math.sin(t*3+i)*8,140-k*130,8+k*16,'rgba(190,190,190,'+(.5*(1-k))+')');}});
  }

  function couper(){
    const parts=lvl===0?2+2*rnd(2):lvl===1?pick([4,6]):pick([6,8]),traits=parts/2,tol=lvl===0?40:lvl===1?20:13;
    P.page(4,'Coupe en parts égales : glisse ton doigt à travers la pizza.');
    const nbEl=el('div','jc-msg');nbEl.append(el('span','','Nombre de parts'),el('span','',':'),el('b','',String(parts)));P.body.appendChild(nbEl);
    const {cv,g}=P.canvas(),cuts=[];P.msgBox();const acts=P.acts();let a=null,b=null,fini=false,t1=0;
    const lache=()=>{if(fini||!a||!b){a=b=null;return;}const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);
      if(L<R){a=b=null;P.dire('Traverse toute la pizza.');sNon();return;}
      const dist=Math.abs(dx*(CY-a.y)-dy*(CX-a.x))/L;if(dist>R*(lvl===0?.5:.3)){a=b=null;P.dire('Passe par le milieu de la pizza.');sNon();return;}
      const ang=(Math.atan2(dy,dx)*180/Math.PI+360)%180;a=b=null;
      if(cuts.some(c=>{const e=Math.abs(c-ang);return Math.min(e,180-e)<180/traits-tol;})){P.dire(lvl===0?'Coupe ailleurs, à côté !':'Ces parts ne seraient pas égales. Essaie un autre angle.');sNon();P.malus();return;}
      cuts.push(ang);sCoupe();P.dire('',null);
      if(cuts.length>=traits){
        // parts égales : les traits sont répartis régulièrement
        const tri=[...cuts].sort((x,y)=>x-y),ok=tri.every((c,i)=>{const s=i+1<tri.length?tri[i+1]-c:tri[0]+180-c;return Math.abs(s-180/traits)<=tol;});
        if(!ok){P.dire('Les parts ne sont pas égales. Recommence.');P.malus();sNon();if(lvl>0)M().compte(false);P.later(()=>{cuts.length=0;},900);return;}
        fini=true;t1=performance.now();if(lvl>0)M().compte(true);sOk();P.instr.textContent='Des parts bien égales !';P.suite(acts,()=>P.fin('pizza',pizza),'🍽️ Servir');}};
    P.drag(cv,p=>{a=b=p;},p=>{b=p;},(p,annule)=>{if(annule){a=b=null;return;}b=p;lache();});
    P.loop(()=>{planche(g,300);const ec=fini?Math.min(1,(performance.now()-t1)/500)*9:0;
      if(fini){for(let i=0;i<parts;i++){const tri=[...cuts,...cuts.map(c=>c+180)].sort((x,y)=>x-y),d=tri[i]*Math.PI/180,f=(i+1<parts?tri[i+1]:tri[0]+360)*Math.PI/180,m=(d+f)/2;
          g.save();g.translate(Math.cos(m)*ec,Math.sin(m)*ec);g.beginPath();g.moveTo(CX,CY);g.arc(CX,CY,R+14,d,f);g.closePath();g.clip();peindre(g,1);g.restore();}}
      else{peindre(g,1);g.lineCap='round';
        if(lvl===0){g.setLineDash([6,8]);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;for(let i=0;i<traits;i++){const r=(90+i*180/traits)*Math.PI/180;g.beginPath();g.moveTo(CX-Math.cos(r)*R,CY-Math.sin(r)*R);g.lineTo(CX+Math.cos(r)*R,CY+Math.sin(r)*R);g.stroke();}g.setLineDash([]);}
        g.strokeStyle='#fff8e6';g.lineWidth=5;cuts.forEach(c=>{const r=c*Math.PI/180;g.beginPath();g.moveTo(CX-Math.cos(r)*R,CY-Math.sin(r)*R);g.lineTo(CX+Math.cos(r)*R,CY+Math.sin(r)*R);g.stroke();});
        if(a&&b){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();emoji(g,'🔪',b.x,b.y,34);}}});
  }
  etaler();
}

// ══ CUISINIER : gestes communs ═════════════════════════════════════════
// Découper en N tranches : il faut N − 1 coups de couteau, de haut en bas.
function decouper(P,n,leg,tranches,next){
  P.page(n,'Découpe en tranches : glisse le couteau de haut en bas.');
  const cpt=el('div','jc-msg');const c=el('b','','1');cpt.append(el('span','',leg[0]),el('span','',leg[1]),el('span','','·'),el('span','','Tranches'),el('span','',':'),ratio(c,tranches));P.body.appendChild(cpt);
  const {cv,g}=P.canvas(200);P.msgBox();const acts=P.acts(),cuts=[],X0=45,X1=255;let a=null,b=null,fini=false;
  P.drag(cv,p=>{a=b=p;},p=>{b=p;},(p,annule)=>{const d=a;a=b=null;if(!d||fini||annule)return;
    if(Math.abs(p.y-d.y)<60||Math.abs(p.x-d.x)>Math.abs(p.y-d.y)){P.dire('Un grand coup de couteau de haut en bas !');return;}
    let x=(d.x+p.x)/2;if(x<X0+10||x>X1-10){P.dire('Coupe sur le légume.');return;}
    const mini=Math.min(30,(X1-X0)/tranches*.55);if(cuts.some(v=>Math.abs(v-x)<mini)){P.dire('Coupe un peu plus loin.');return;}
    cuts.push(x);sCoupe();c.textContent=String(cuts.length+1);P.dire('',null);
    if(cuts.length>=tranches-1){fini=true;sOk();P.instr.textContent='Bien découpé !';P.suite(acts,next);}});
  P.loop((dt,t)=>{planche(g,200);const bords=[X0,...[...cuts].sort((u,v)=>u-v),X1];
    for(let i=0;i<bords.length-1;i++){const dx=(i-(bords.length-2)/2)*5;g.save();g.translate(dx,0);g.beginPath();g.rect(bords[i],0,bords[i+1]-bords[i],200);g.clip();
      g.fillStyle=leg[2];g.beginPath();g.ellipse(150,100,108,58,0,0,TAU);g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=4;g.stroke();
      for(let k=0;k<3;k++)emoji(g,leg[0],90+k*60,100,46);g.restore();}
    if(!cuts.length&&!a){emoji(g,'🔪',110,40+((t*.9)%1)*110,38);}
    if(a&&b){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();emoji(g,'🔪',b.x,b.y,38);}});
}
// Cuire et retourner : « faces » faces à dorer ; retourner d'un toucher ou d'un coup vers le haut.
function poeler(P,n,o,next){
  P.page(n,o.consigne);
  const lvl=P.lvl,zone=lvl===0?[.55,1]:lvl===1?[.55,.82]:[.58,.82],duree=lvl===0?4.5:6;let brule=false;
  const cpt=el('div','jc-msg'),num=el('b','','1');cpt.append(el('span','',o.nom),el('span','',':'),ratio(num,o.combien));P.body.appendChild(cpt);
  const {cv,g}=P.canvas(230),jauge=P.bar(zone);P.msgBox();const acts=P.acts();
  let v=0,face=0,piece=0,faces=[0,0],vol=0,fini=false,cr=0,dep=null,pret=false;
  const coul=x=>x<=1?mel(o.cru,o.dore,x):mel(o.dore,'#2b160b',(x-1)/.6);
  const note=()=>v<zone[0]?v/zone[0]*.9:v<=zone[1]?1:1+(v-zone[1])/(1-zone[1])*.6;
  const bouton=P.btn(acts,'🔄 Retourner',()=>geste());
  function geste(){if(fini||vol>0)return;
    if(v<zone[0]){sNon();P.dire('Pas encore doré, attends un peu.');return;}
    if(v>zone[1]&&lvl>0){if(!brule){brule=true;P.malus();}P.dire('Un peu trop cuit, mais ça va !');}else{sOk();P.dire('Juste à point !');}
    faces[face]=note();v=0;pret=false;
    if(face===0){face=1;vol=.001;son(520,.1,'triangle');bouton.textContent='⬆️ Retirer du feu';}
    else{piece++;if(piece>=o.combien){fini=true;bouton.remove();P.instr.textContent='C’est cuit à la perfection !';P.suite(acts,next);}
      else{face=0;faces=[0,0];vol=.001;num.textContent=String(piece+1);bouton.textContent='🔄 Retourner';}}}
  P.drag(cv,p=>{dep=p;},null,(p,annule)=>{if(!annule&&dep)geste();dep=null;});
  P.loop((dt,t)=>{
    if(!fini){if(vol>0){vol+=dt*2;if(vol>=1)vol=0;}else{v=Math.min(lvl===0?.8:1,v+dt/duree);cr-=dt;if(cr<0){cr=.07+Math.random()*.1;sGresille();}
        if(v>=zone[0]&&!pret){pret=true;son(990,.1,'sine',.15);P.dire(face?'Retire du feu !':'Retourne maintenant !');}}}
    jauge(v);fond(g,230,'#4a4e69');
    g.fillStyle='#1d1d22';g.fillRect(226,108,74,22);disque(g,130,120,103,'#1d1d22');disque(g,130,120,88,'#34343c');
    const h=vol>0?Math.sin(vol*Math.PI):0,ry=vol>0?Math.max(.08,Math.abs(Math.cos(vol*Math.PI))):1;
    const cote=fini?faces[1]:faces[0];
    g.save();g.translate(130,120-h*75);g.scale(1+h*.15,ry);disque(g,0,0,o.r,coul(face===1||fini?cote:note()));g.lineWidth=4;g.strokeStyle=coul((face===1||fini?cote:note())+.15);g.stroke();
    // petites taches de cuisson
    for(let i=0;i<7;i++)disque(g,Math.cos(i*2.4)*o.r*.55,Math.sin(i*2.4)*o.r*.55,4,'rgba(70,35,10,'+(face||fini?.3:.12)+')');g.restore();
    if(!fini&&!vol)for(let i=0;i<5;i++){const k=(t*(1+i*.2)+i*.37)%1;disque(g,75+i*27,120-o.r*.5-k*55,3+k*5,'rgba(255,255,255,'+(.35*(1-k))+')');}
    emoji(g,'🔥',95+Math.sin(t*7)*3,222,20);emoji(g,'🔥',165-Math.sin(t*8)*3,222,20);});
}
// Tourner en rond avec le doigt (fouetter, remuer)
function tourner(P,n,o,next){
  P.page(n,o.consigne);
  const {cv,g}=P.canvas(260),jauge=P.bar();const acts=P.acts();const tours=P.lvl===0?3:P.lvl===1?5:6;
  let total=0,prev=null,fini=false,ang=0,dernier=0;
  const bouge=p=>{const a=Math.atan2(p.y-130,p.x-150);if(prev!==null&&Math.hypot(p.x-150,p.y-130)>15){let d=a-prev;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;total+=Math.min(Math.abs(d),.8);ang+=d;}prev=a;
    jauge(total/(tours*TAU));if(performance.now()-dernier>160){dernier=performance.now();sPloc();}
    if(!fini&&total>=tours*TAU){fini=true;sOk();P.instr.textContent=o.bravo;P.suite(acts,next);}};
  P.drag(cv,p=>{prev=null;bouge(p);},bouge,()=>prev=null);
  P.loop((dt,t)=>{const k=clamp(total/(tours*TAU),0,1);planche(g,260);disque(g,150,130,122,o.bord);disque(g,150,130,108,mel(o.c1,o.c2,k));
    o.dedans.forEach((e,i)=>{const a=ang+i*TAU/o.dedans.length,r=38+(i%3)*24;g.globalAlpha=o.fond?1-k*.85:1;emoji(g,e,150+Math.cos(a)*r,130+Math.sin(a)*r,30);g.globalAlpha=1;});
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=5;for(let i=0;i<3;i++){g.beginPath();g.arc(150,130,30+i*27,ang+i*2,ang+i*2+1.3);g.stroke();}
    const a=prev===null?t*3:prev;emoji(g,o.outil,150+Math.cos(a)*65,130+Math.sin(a)*65,prev===null&&total===0?34:44);});
}
// Ajouter dans un récipient la bonne quantité de chaque ingrédient
function doser(P,n,o,next){
  P.page(n,o.consigne);
  const {cv,g}=P.canvas(220);P.msgBox();const tray=el('div','jc-tray');P.body.appendChild(tray);const acts=P.acts();
  const dedans=[];let compte=false,fini=false,essais=0;const nb=ic=>dedans.filter(d=>d.ic===ic).length;
  const reussi=()=>{if(fini)return;fini=true;M().compte(true);sOk();tray.remove();acts.innerHTML='';P.instr.textContent='C’est la bonne recette !';P.dire('',null);P.suite(acts,next);};
  const ajoute=it=>{if(fini)return;const w=o.items.find(i=>i.ic===it[0]);
    if(P.lvl===0){if(!w||nb(it[0])>=w.n){sNon();P.dire(w?'Il y en a assez :':'Pas dans cette recette :',[it[0]]);return;}}
    if(dedans.length>=30)return;dedans.push({ic:it[0],x:95+rnd(110),y:105+rnd(70),t:performance.now()});sPloc();P.dire('',null);
    if(P.lvl===0&&o.items.every(i=>nb(i.ic)===i.n))reussi();};
  o.choix.forEach(it=>{const b=el('button');b.type='button';b.dataset.ing=it[1];b.append(el('span','',it[0]),el('small','',it[1]));b.onclick=()=>ajoute(it);tray.appendChild(b);});
  P.drag(cv,p=>{if(fini)return;for(let i=dedans.length-1;i>=0;i--)if(Math.hypot(dedans[i].x-p.x,dedans[i].y-p.y)<20){dedans.splice(i,1);sTap();return;}});
  if(P.lvl>0){P.btn(acts,'🔄 Vider',()=>{dedans.length=0;sTap();},'sec');
    P.btn(acts,'✅ Vérifier',()=>{const intrus=dedans.find(d=>!o.items.some(i=>i.ic===d.ic)),f=o.items.find(i=>nb(i.ic)!==i.n);
      if(!intrus&&!f){reussi();return;}essais++;sNon();P.secoue(cv);P.malus();if(!compte){compte=true;M().compte(false);}
      if(intrus)P.dire('Pas dans cette recette :',[intrus.ic]);else if(essais>=3)P.dire('Voici le bon nombre :',[f.ic+' '+f.n]);else P.dire(nb(f.ic)>f.n?'Il y en a trop :':'Il en manque :',[f.ic]);});}
  P.loop(()=>{planche(g,220);g.fillStyle='#74a7d8';g.beginPath();g.moveTo(45,75);g.quadraticCurveTo(60,215,150,210);g.quadraticCurveTo(240,215,255,75);g.closePath();g.fill();
    g.fillStyle='#d6ebff';g.beginPath();g.ellipse(150,75,105,24,0,0,TAU);g.fill();
    dedans.forEach(d=>{const k=Math.min(1,(performance.now()-d.t)/300);emoji(g,d.ic,d.x,30+(d.y-30)*k*k,30);});});
}

// ── Burger ─────────────────────────────────────────────────────────────
const COUCHES={pain:['#e9b872','🍞'],steak:['#7f3b22','🥩'],fromage:['#f4c430','🧀'],salade:['#74c69d','🥬'],tomate:['#e63946','🍅'],oignon:['#d4a5e6','🧅']};
function burger(){
  const P=partie('🍔 Burger',['🔪','🔥','🍔']),lvl=P.lvl;
  const extra=shuffle(['fromage','salade','tomate','oignon']).slice(0,lvl===0?1:lvl===1?2:3);
  const seq=['pain',...shuffle(['steak',...extra]),'pain'];
  const items=seq.map(x=>({ic:COUCHES[x][1],nom:x}));
  const b=P.client('Un burger, du bas vers le haut :',items);
  const legumes=[['🍅','tomate','#e63946'],['🧅','oignon','#d4a5e6'],['🥒','concombre','#74c69d']];
  const leg=legumes.find(l=>extra.includes(l[1]))||legumes[0];
  const assembler=()=>{
    P.page(2,'Empile dans l’ordre, du bas vers le haut.');
    const {cv,g}=P.canvas(230);P.msgBox();const tray=el('div','jc-tray');P.body.appendChild(tray);const acts=P.acts();
    const pile=[];let fini=false,err=0;
    if(lvl===2){b.liste.style.display='none';const v=P.btn(acts,'👀 Revoir la commande',()=>{b.liste.style.display='';P.later(()=>{if(!fini)b.liste.style.display='none';},2500);},'sec');v.dataset.v=1;
      P.instr.textContent='De mémoire ! Empile du bas vers le haut.';}
    const marque=()=>{if(lvl<2)b.chips.forEach((c,i)=>c.classList.toggle('fait',i<pile.length));
      [...tray.children].forEach(x=>x.classList.toggle('sel',lvl===0&&x.dataset.ing===seq[pile.length]));};
    shuffle(['pain','steak','fromage','salade','tomate','oignon'].filter(k=>lvl>0||seq.includes(k))).forEach(k=>{const x=el('button');x.type='button';x.dataset.ing=k;x.append(el('span','',COUCHES[k][1]),el('small','',k));tray.appendChild(x);
      x.onclick=()=>{if(fini)return;if(k!==seq[pile.length]){sNon();P.secoue(x);err++;if(err===1)P.malus();P.dire(lvl===0?'Regarde celui qui brille !':'Ce n’est pas le suivant. Regarde la commande.');return;}
        pile.push({k,t:performance.now()});sPloc();P.dire('',null);marque();
        if(pile.length===seq.length){fini=true;sOk();b.liste.style.display='';tray.remove();acts.innerHTML='';P.instr.textContent='Quel beau burger !';P.suite(acts,()=>P.fin('burger',burger),'🍽️ Servir');}};});
    marque();
    P.loop(()=>{fond(g,230,'#cdeaf6');g.fillStyle='#fff';g.beginPath();g.ellipse(150,208,125,17,0,0,TAU);g.fill();
      pile.forEach((p,i)=>{const k=Math.min(1,(performance.now()-p.t)/300),y=198-i*26,yy=-20+(y+20)*k*k;g.fillStyle=COUCHES[p.k][0];g.beginPath();
        const top=p.k==='pain'&&i>0;g.roundRect(65,yy-(top?26:13),170,top?38:24,top?[60,60,10,10]:11);g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;g.stroke();
        emoji(g,COUCHES[p.k][1],150,yy-(top?8:1),20);});});
  };
  const cuire=()=>poeler(P,1,{consigne:'Fais cuire le steak : retourne-le quand le repère est dans le vert.',nom:'Steak',combien:1,r:58,cru:'#e56b6f',dore:'#7f3b22'},assembler);
  decouper(P,0,leg,lvl===0?3:lvl===1?4:6,cuire);
}

// ── Crêpes ─────────────────────────────────────────────────────────────
function crepes(){
  const P=partie('🥞 Crêpes',['🥚','🌀','🔥']),lvl=P.lvl;
  const BASE=[['🥚','œuf'],['🥣','farine'],['🥛','lait']];
  let q=lvl===0?[1+rnd(2),1+rnd(2),1+rnd(2)]:lvl===1?[2+rnd(3),2+rnd(3),1+rnd(4)]:[1+rnd(3),2+rnd(2),2+rnd(3)];
  const fois=lvl===2?pick([2,3]):1;
  const items=BASE.map((b,i)=>({ic:b[0],nom:b[1],n:q[i]}));
  const b=P.client(lvl===2?'Voici la recette pour 4 personnes :':'Des crêpes, s’il te plaît ! La recette :',items);
  if(fois>1){const t=el('span');t.append(el('span','','Nous serons'),el('span','',':'),el('b','',String(4*fois)),el('span','','👥'));b.liste.appendChild(t);}
  const wanted=items.map(i=>({ic:i.ic,n:i.n*fois}));
  const combien=lvl===0?1:lvl===1?2:3;
  doser(P,0,{consigne:fois>1?'Calcule les quantités pour tout le monde, puis mets-les dans le saladier.':'Mets les ingrédients de la recette dans le saladier.',items:wanted,choix:shuffle(BASE.concat([['🧂','sel']])).filter(x=>x[1]!=='sel'||lvl>0)},
    ()=>tourner(P,1,{consigne:'Fouette en tournant ton doigt pour enlever les grumeaux.',bravo:'La pâte est bien lisse !',outil:'🥄',bord:'#74a7d8',c1:'#f3e3b0',c2:'#ffe9a8',dedans:['🥚','🥣','🥛','🥚','🥣','🥛'],fond:true},
    ()=>poeler(P,2,{consigne:'Fais dorer la crêpe et fais-la sauter !',nom:'Crêpe',combien,r:74,cru:'#fff1b8',dore:'#e0a045'},()=>P.fin('burger',crepes))));
}

// ── Soupe ──────────────────────────────────────────────────────────────
function soupe(){
  const P=partie('🍲 Soupe',['🔪','🔪','🌀']),lvl=P.lvl;
  const V=shuffle([['🥕','carotte','#f77f00'],['🥔','pomme de terre','#d9ae61'],['🎃','courge','#f4a11d'],['🥒','courgette','#52b788']]).slice(0,2);
  const col=V[0][2];
  P.client('Une bonne soupe, s’il te plaît, avec :',V.map(v=>({ic:v[0],nom:v[1]})));
  const n=lvl===0?3:lvl===1?4:5;
  decouper(P,0,V[0],n,()=>decouper(P,1,V[1],lvl===2?n+1:n,()=>tourner(P,2,{consigne:'Remue la soupe en tournant ton doigt, jusqu’à ce qu’elle soit prête.',bravo:'La soupe est prête, ça sent bon !',outil:'🥄',bord:'#8d99ae',c1:'#bfe3f5',c2:col,dedans:[V[0][0],V[1][0],V[0][0],V[1][0],V[0][0],V[1][0]],fond:true},()=>P.fin('burger',soupe))));
}

// ── Jus de fruits : doser, mixer (maintenir), verser jusqu'au trait ──────
function jus(){
  const P=partie('🧃 Jus de fruits',['🍓','🌀','🥤']),lvl=P.lvl;
  const F=shuffle([['🍓','fraise','#ef476f'],['🍊','orange','#ff9f1c'],['🍎','pomme','#e9c46a'],['🍌','banane','#ffe66d'],['🥝','kiwi','#90be6d']]);
  const A=F[0],B=F[1];
  const na=lvl===0?1+rnd(3):lvl===1?2+rnd(4):2+rnd(2),nbq=lvl===0?1+rnd(2):lvl===1?1+rnd(4):1,verres=lvl===2?2+rnd(3):1;
  const items=[{ic:A[0],nom:A[1],n:na},{ic:B[0],nom:B[1],n:nbq}];
  const b=P.client(lvl===2?'Un jus ! Pour 1 verre, il faut :':'Un jus de fruits, s’il te plaît, avec :',items);
  if(verres>1){const t=el('span');t.append(el('span','','Nombre de verres'),el('span','',':'),el('b','',String(verres)));b.liste.appendChild(t);}
  const wanted=items.map(i=>({ic:i.ic,n:i.n*verres}));
  // bouton à maintenir : « tenu » vaut vrai tant que le doigt reste posé
  const maintenir=(acts,txt)=>{const x=P.btn(acts,txt,null);const s={tenu:false,b:x};x.style.touchAction='none';
    x.addEventListener('pointerdown',e=>{e.preventDefault();try{x.setPointerCapture(e.pointerId);}catch(z){}s.tenu=true;});
    ['pointerup','pointercancel','lostpointercapture'].forEach(n=>x.addEventListener(n,()=>s.tenu=false));
    x.addEventListener('contextmenu',e=>e.preventDefault());return s;};
  const mixer=()=>{
    P.page(1,'Maintiens le bouton pour mixer les fruits.');
    const {cv,g}=P.canvas(240),jauge=P.bar();const acts=P.acts(),h=maintenir(acts,'🌀 Mixer');let v=0,fini=false,cr=0;const duree=lvl===0?2.5:4;
    P.loop((dt,t)=>{if(h.tenu&&!fini){v=Math.min(1,v+dt/duree);cr-=dt;if(cr<0){cr=.07;son(90+v*80+rnd(30),.08,'sawtooth',.06);}
          if(v>=1){fini=true;sOk();h.b.remove();P.instr.textContent='Bien mixé !';P.suite(acts,verser);}}
      jauge(v);planche(g,240);const sx=h.tenu&&!fini?Math.sin(t*60)*3:0;g.save();g.translate(sx,0);
      g.fillStyle='rgba(255,255,255,.75)';g.fillRect(90,30,120,160);g.fillStyle=mel(A[2],B[2],nbq/(na+nbq));g.globalAlpha=.3+v*.7;g.fillRect(94,80,112,108);g.globalAlpha=1;
      for(let i=0;i<8;i++){const a=(h.tenu?t*11:0)+i*.8;g.globalAlpha=1-v;emoji(g,i%2?A[0]:B[0],150+Math.cos(a)*38,135+Math.sin(a*1.3)*38,26);g.globalAlpha=1;}
      g.fillStyle='#555';g.fillRect(80,190,140,36);g.fillRect(100,18,100,14);disque(g,150,208,9,h.tenu?'#8fe3a2':'#ddd');g.restore();});
  };
  const verser=()=>{
    P.page(2,'Maintiens pour verser, lâche quand le jus arrive au trait.');
    const but=lvl===0?.6:pick([.5,.75]),tol=lvl===0?.3:lvl===1?.1:.07;
    if(lvl>0){const m=el('div','jc-msg');m.append(el('span','','Remplis le verre jusqu’à'),el('b','',but===.5?'1/2':'3/4'));P.body.appendChild(m);}
    const {cv,g}=P.canvas(240);P.msgBox();const acts=P.acts(),h=maintenir(acts,'🫗 Verser');let v=0,etait=false,fini=false;
    const bon=()=>{fini=true;sOk();h.b.remove();P.instr.textContent='Un verre parfait !';P.dire('',null);P.suite(acts,()=>P.fin('burger',jus),'🍽️ Servir');};
    P.loop((dt,t)=>{if(!fini){if(h.tenu){v=Math.min(1,v+dt*(lvl===0?.25:.3));if(Math.random()<.2)sPloc();if(lvl===0&&v>=but)bon();}
          else if(etait){if(v>=but-tol&&v<=but+tol){bon();}else if(v<but){P.dire('Encore un peu !');}
            else{P.dire('C’est trop plein, on recommence.');P.malus();sNon();P.later(()=>{v=0;},700);}}
          etait=h.tenu;}
      planche(g,240);const y0=215,H=170,yl=y0-v*H;
      g.fillStyle='rgba(255,255,255,.6)';g.fillRect(95,y0-H,110,H);g.fillStyle=mel(A[2],B[2],nbq/(na+nbq));g.fillRect(100,yl,100,v*H);
      if(h.tenu&&!fini){g.fillRect(146,0,9,yl);emoji(g,'🫗',150,24,38);}
      if(lvl===2){g.strokeStyle='#999';g.lineWidth=2;for(let i=1;i<4;i++){g.beginPath();g.moveTo(188,y0-H*i/4);g.lineTo(205,y0-H*i/4);g.stroke();}}
      else{g.setLineDash([8,6]);g.strokeStyle='#d00';g.lineWidth=4;g.beginPath();g.moveTo(85,y0-H*but);g.lineTo(215,y0-H*but);g.stroke();g.setLineDash([]);}
      g.strokeStyle='#5b7f99';g.lineWidth=5;g.strokeRect(97,y0-H,106,H);});
  };
  doser(P,0,{consigne:verres>1?'Calcule les fruits pour tous les verres, puis mets-les dans le bol.':'Mets les fruits dans le bol.',items:wanted,choix:shuffle(F.slice(0,4).map(x=>[x[0],x[1]]))},mixer);
}

// ── Menu du cuisinier ──────────────────────────────────────────────────
function cuisinier(){
  style();
  const o=M().modal(`<h3>👩‍🍳 Cuisinier : que prépare-t-on ?</h3><div class="jc-menu"></div>`,'jc-box');o.classList.add('jc');
  const m=o.querySelector('.jc-menu');
  [['🍔','Burger',burger],['🥞','Crêpes',crepes],['🍲','Soupe',soupe],['🧃','Jus de fruits',jus]].forEach(([ic,nom,fn])=>{const b=el('button');b.type='button';b.append(el('span','',ic),el('small','',nom));b.onclick=()=>{sTap();o.remove();fn();};m.appendChild(b);});
}
window.w3Jeux.pizza=()=>pizza();
window.w3Jeux.burger=()=>cuisinier();
})();
