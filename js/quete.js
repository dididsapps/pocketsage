// 🎯 Quête du jour : 3 missions selon l'âge, récompensées en 🪙 (Mon Monde). Par enfant, sur le téléphone.
// L'Aventure n'est pas modifiée : ses réponses comptent simplement pour les missions.
(function(){
  'use strict';
  const PRIME=20, COFFRE=30;
  const MAT={maths:['🔢','Questions de maths','maths'],logique:['🧩','Questions de logique'],sciences:['🔬','Questions de sciences','sci'],
    histoire:['📜',"Questions d'histoire",'hist'],geo:['🌍','Questions de géographie','geo']};
  const PREFIXE={MA:'maths',LG:'logique',DN:'logique',LT:'logique',SC:'sciences',HI:'histoire',GE:'geo'};
  const jour=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
  const profil=()=>(typeof P==='function'?P():null);
  const matiere=item=>PREFIXE[String(item&&item.id||'').split('-')[0]];

  // matière la moins réussie (au moins 5 réponses) ; sinon on tourne chaque jour
  function faible(p){
    const liste=ageNum(p.age)<=6?['maths','logique','sciences']:Object.keys(MAT),s=p.mat||{};
    const connues=liste.filter(k=>s[k]&&s[k][0]>=5&&s[k][1]>0).sort((a,b)=>s[b][1]/s[b][0]-s[a][1]/s[a][0]);
    return connues[0]||liste[jour()%liste.length];
  }
  function quete(p){
    if(p.quete&&p.quete.d===jour())return p.quete;
    const a=ageNum(p.age),n=a<=6?4:a<=9?6:8,c=window.carnetARevoir?carnetARevoir():0;
    p.quete={d:jour(),coffre:false,m:[
      {t:'mat',k:faible(p),but:n,fait:0},
      c?{t:'carnet',but:c,fait:0}:{t:'libre',but:n,fait:0},
      {t:(jour()%2||(typeof isDailyFull==='function'&&isDailyFull()))?'defi':'jeu',but:1,fait:0}]};
    saveApp();return p.quete;
  }
  function avancer(p,test){
    const q=quete(p);
    q.m.forEach(m=>{
      if(m.fait>=m.but||!test(m))return;
      m.fait++;
      if(m.fait>=m.but){prime(PRIME);toast('Mission réussie ! +20 🪙','success');retourVille();}
    });
    if(!q.coffre&&q.m.every(m=>m.fait>=m.but)){q.coffre=true;prime(COFFRE);setTimeout(()=>{toast('🎁 Coffre bonus ! +30 🪙','success');try{celebrate();}catch(e){}},1800);}
    saveApp();
  }
  function retourVille(){
    if(document.querySelector('#scr-world.on')||document.getElementById('h-ville-retour'))return;
    const b=document.createElement('button');b.id='h-ville-retour';b.textContent='🏙️ Voir ma ville';
    b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:88px;z-index:9999;border:0;border-radius:24px;padding:14px 22px;background:#0E9F6E;color:#fff;font-family:var(--f);font-size:16px;font-weight:900;box-shadow:0 6px 20px rgba(0,0,0,.3);white-space:nowrap';
    b.onclick=()=>{b.remove();openWorld();};document.body.appendChild(b);setTimeout(()=>b.remove(),9000);
  }
  function prime(n){try{transferCoinsToWorld(n);}catch(e){console.error('quete:',e);}}

  // réponse à une question (revue = question du carnet prévue ce jour)
  window.queteReponse=function(item,ok,revue){
    try{
      const p=profil();if(!p)return;
      quete(p);
      const k=matiere(item);
      if(k){const s=p.mat||(p.mat={}),x=s[k]||(s[k]=[0,0]);x[0]++;if(!ok)x[1]++;}
      if(ok)p.bonnes=(p.bonnes||0)+1;
      avancer(p,m=>(m.t==='mat'&&m.k===k)||(m.t==='libre'&&ok)||(m.t==='carnet'&&revue));
      if(ok&&window.w3BonneReponse)w3BonneReponse();
    }catch(e){console.error('queteReponse:',e);}
  };
  // 'jeu' (mini-jeu ou jour de parcours) ou 'defi'
  window.queteActivite=function(t){try{const p=profil();if(p)avancer(p,m=>m.t===t);}catch(e){console.error('queteActivite:',e);}};

  function aller(m){
    try{sndTap();}catch(e){}
    if(m.t==='carnet')return carnetOuvrir();
    if(m.t==='jeu')return openJeux();
    if(m.t==='defi')return openMod('defis');
    if(m.t==='libre'||m.k==='logique'&&m.t==='mat')return m.t==='libre'?startAdventure():openMod('logique');
    (APP.tabKey=APP.tabKey||{}).savoirs=MAT[m.k][2];openMod('savoirs');
  }
  // pour Mon Monde : où en est la partie « apprendre » de la journée
  window.queteNiveau=()=>{const p=profil(),a=p?ageNum(p.age):8;return a<=6?4:a<=9?6:8;};
  window.queteEtat=()=>{const p=profil();if(!p)return null;const q=quete(p),m=q.m.find(m=>m.fait<m.but);
    return {faites:q.m.filter(m=>m.fait>=m.but).length,total:q.m.length,suivante:m?libelle(m)[0]+' '+libelle(m)[1]+' '+m.fait+'/'+m.but:'',icone:m?libelle(m)[0]:'',nom:m?libelle(m)[1]:'',compte:m?m.fait+'/'+m.but:''};};
  window.queteSuivante=()=>{const p=profil();if(!p)return;const m=quete(p).m.find(m=>m.fait<m.but);if(!m)return;const bn=document.querySelector('.bnav');if(bn)bn.style.display='';aller(m);};
  function libelle(m){
    if(m.t==='mat')return [MAT[m.k][0],MAT[m.k][1]];
    return {carnet:['📒','Questions du carnet'],libre:['⭐','Bonnes réponses'],jeu:['🎮','Un mini-jeu'],defi:['🏃','Un défi sportif']}[m.t];
  }
  function carte(){
    const p=profil(),sc=document.querySelector('#scr-home .sc');if(!sc)return;
    const vieux=document.getElementById('h-quete');if(vieux)vieux.remove();
    if(!p)return;
    const q=quete(p),d=document.createElement('div');d.id='h-quete';
    d.style.cssText='background:var(--w);border-radius:18px;padding:14px;margin:4px 0 10px;box-shadow:var(--sh)';
    d.innerHTML='<div style="display:flex;justify-content:space-between;font-weight:900;font-size:17px;color:var(--t);margin-bottom:8px"><span>🎯 <span>Quête du jour</span></span><span>'+(q.coffre?'🏆':'🎁')+'</span></div>';
    q.m.forEach(m=>{
      const fini=m.fait>=m.but,l=libelle(m),b=document.createElement('button');
      b.style.cssText='display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin-top:6px;padding:8px 12px;border:none;border-radius:14px;cursor:pointer;font-family:var(--f);font-size:14px;font-weight:800;text-align:start;background:'+(fini?'#DCFCE7':'#F1F0FF')+';color:'+(fini?'#166534':'#2D2D44');
      b.innerHTML='<span style="font-size:22px">'+(fini?'✅':l[0])+'</span><span style="flex:1">'+l[1]+'</span><span dir="ltr">'+m.fait+'/'+m.but+'</span><span style="min-width:52px;text-align:end">'+(fini?'':'+20 🪙')+'</span>';
      if(!fini)b.onclick=()=>aller(m);
      d.appendChild(b);
    });
    const pied=document.createElement('div');pied.style.cssText='font-size:12px;font-weight:700;color:var(--tl);text-align:center;margin-top:8px';
    pied.textContent=q.coffre?'Coffre ouvert ! Reviens demain.':'Les 3 missions ouvrent le coffre : +30 🪙';
    d.appendChild(pied);
    // le carnet a déjà sa mission : pas de second bouton
    const c=document.getElementById('h-carnet');if(c&&q.m.some(m=>m.t==='carnet'))c.remove();
    const mods=sc.querySelector('.home-modules');
    if(mods)sc.insertBefore(d,mods);else sc.appendChild(d);
  }
  const avant=window.buildHome;
  window.buildHome=function(){avant.apply(this,arguments);try{carte();}catch(e){console.error('quete:',e);}};
  if(profil()&&document.querySelector('#scr-home.on'))window.buildHome();
})();
