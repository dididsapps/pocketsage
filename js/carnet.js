// 📒 Carnet du Sensei : chaque question ratée revient à 1, 3, 7 puis 21 jours. Par enfant, sur le téléphone.
// p.carnet[id] = {e: étape 0..3, d: jour prévu, q: copie de la question}
(function(){
  'use strict';
  const DELAIS=[1,3,7,21], MAX=150;
  const jour=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
  const profil=()=>(typeof P==='function'?P():null);
  // nombre de révisions par jour selon l'âge : les petits en ont moins
  function quota(p){const a=ageNum(p.age);return a<=6?3:a<=9?5:10;}
  function faitesAujourdhui(p){return p.carnetJour&&p.carnetJour.d===jour()?p.carnetJour.n:0;}
  function dues(p){
    const j=jour(),C=p.carnet||{};
    return Object.keys(C).filter(id=>C[id].d<=j).sort((a,b)=>C[a].d-C[b].d).map(id=>C[id].q);
  }
  function aRevoir(p){return dues(p).slice(0,Math.max(0,quota(p)-faitesAujourdhui(p)));}

  window.carnetNote=function(item,ok){
    try{
      const p=profil();if(!p)return;
      markStreakToday();
      if(!item||!item.id){if(window.queteReponse)queteReponse(item,ok,false);return;}
      const C=p.carnet||(p.carnet={}),e=C[item.id],j=jour();
      const due=!!e&&e.d<=j;
      if(!ok){
        const q=Object.assign({},item);delete q._reprise;
        C[item.id]={e:0,d:j+DELAIS[0],q:q};
        const ids=Object.keys(C);
        if(ids.length>MAX)delete C[ids.find(i=>i!==item.id)];
      }else if(due){   // une bonne réponse avant la date prévue ne fait pas avancer
        e.e++;
        if(e.e>=DELAIS.length){delete C[item.id];p.carnetOk=(p.carnetOk||0)+1;}
        else e.d=j+DELAIS[e.e];
      }
      if(due)p.carnetJour={d:j,n:faitesAujourdhui(p)+1};
      saveApp();
      if(window.queteReponse)queteReponse(item,ok,due);
    }catch(err){console.error('carnetNote:',err);}
  };

  window.carnetOuvrir=function(){
    const p=profil();if(!p)return;
    const l=aRevoir(p);if(!l.length){goHome();return;}
    startEx(l[0],'carnet',0,l.slice());
  };
  window.carnetARevoir=function(){const p=profil();return p?aRevoir(p).length:0;};
  window.carnetResume=function(){
    const p=profil();if(!p)return null;
    return {enCours:Object.keys(p.carnet||{}).length,maitrisees:p.carnetOk||0};
  };

  function bouton(){
    const p=profil(),sc=document.querySelector('#scr-home .sc');if(!sc)return;
    const vieux=document.getElementById('h-carnet');if(vieux)vieux.remove();
    if(!p)return;
    const n=aRevoir(p).length;let fl=0;try{const d=_flDay();fl=Math.min(Object.values(_flL()).filter(x=>x.b<4&&x.d<=d).length,quota(p));}catch(e){}
    if(!n&&!fl)return;
    const b=document.createElement('button');b.id='h-carnet';
    b.style.cssText='display:flex;align-items:center;gap:14px;width:100%;margin:4px 0 10px;padding:16px 18px;border:none;border-radius:18px;background:linear-gradient(135deg,#B45309,#D97706);color:#fff;font-family:var(--f);text-align:start;cursor:pointer';
    b.innerHTML='<span style="font-size:36px;line-height:1">📒</span><span style="flex:1"><span style="display:block;font-size:17px;font-weight:900">À revoir</span><span style="display:block;font-size:13px;font-weight:700">'+(n?(n===1?'1 question à revoir':n+' questions à revoir'):'')+(n&&fl?' · ':'')+(fl?fl+' ⚡ Flash':'')+'</span></span><span style="font-size:22px">▶️</span>';
    b.onclick=()=>{try{sndTap();}catch(e){}if(n)carnetOuvrir();else openFlash().then(()=>{if(FLASH_CARDS.length){_flashMode='review';renderFlashTabs();renderFlashReview();}});};
    const mods=sc.querySelector('.home-modules');
    if(mods)sc.insertBefore(b,mods);else sc.appendChild(b);
  }
  const avant=window.buildHome;
  window.buildHome=function(){avant.apply(this,arguments);try{bouton();}catch(e){console.error('carnet:',e);}};
  if(profil()&&document.querySelector('#scr-home.on'))window.buildHome();
})();
