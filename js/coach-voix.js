// PocketSage — Voix du Coach Sportif + mode « Mains libres » (12/11/2026)
// - Toutes les phrases du coach sont construites ici (mêmes textes pour l'appli ET pour le
//   générateur de MP3 tools/sport_texts.js → gen_sport_mp3.py).
// - coachSay() joue le MP3 Google (voix énergique) s'il existe, sinon la voix du téléphone.
// - hfListen() écoute « GO », « NEXT », « RÉPÈTE » (mode mains libres, micro autorisé par le parent).
(function(root){
'use strict';
const clean=s=>String(s||'').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim();
// Version « à dire » : abréviations écrites en toutes lettres pour la voix (10s → 10 secondes, 5x → 5 fois, → → puis)
const speak=s=>clean(s)
  .replace(/\b1\s?s\b/g,'1 seconde').replace(/(\d+)\s?s\b/g,'$1 secondes')
  .replace(/(\d+)\s?min\b/g,'$1 minutes').replace(/(\d+)\s?x\b/gi,'$1 fois')
  .replace(/\s*→\s*/g,', puis ').replace(/\s+—\s+/g,', ')
  // MOTS EN MAJUSCULES → minuscules (sinon lus lettre par lettre), sauf les commandes GO / NEXT
  .replace(/\b[A-ZÀ-Ý]{2,}\b/g,w=>/^(GO|NEXT|SAUTE)$/.test(w)?w:w.toLowerCase());
const T={
  intro:(label,m)=>`Séance pour ${label} ! Environ ${m} minutes. Prépare-toi !`,
  warmIntro:"On commence par l'échauffement, tout en douceur.",
  round:(n,R)=>n>=R?`Dernier tour ! On donne tout !`:`Tour numéro ${n} ! On refait le circuit.`,
  coolIntro:"Retour au calme. On s'étire tranquillement.",
  sayGoWarm:'Quand tu es prêt, crie GO ! Ou crie SAUTE pour passer l\'échauffement.',
  first:'Premier exercice !',
  phase:lbl=>clean(lbl)+' !',
  nom:item=>speak(item.nom)+'.',
  consigne:item=>speak(item.consigne),
  count:['Un !','Deux !','Trois !'],
  bravo:['Bravo ! Super !','Génial, c\'est réussi !','Trop fort !','Champion !','Excellent travail !','Magnifique, bravo !','Tu as assuré !','Waouh, quelle énergie !','Parfait, bien joué !','Super, tu peux être fier de toi !'],
  sayGo:'Quand tu es prêt, crie GO !',
  sayNext:"Pour l'exercice suivant, crie NEXT !",
  sayNextLast:'Pour terminer la séance, crie NEXT !',
  end:'Bravo ! Séance complète terminée, comme un vrai champion !',
  left:n=>`Encore ${n} secondes !`,
  side:'Change de côté !',
  otherSide:"De l'autre côté !",
  firstMove:'Premier mouvement !',
  warmGuide:(n,seg)=>`${n} mouvements doux de ${seg} secondes chacun. Je te dis quand changer !`,
  nextMove:'Mouvement suivant !',
  water:"Pause eau ! Bois quelques gorgées d'eau et reprends ton souffle.",
  rest:["Petite pause. Respire calmement.","On souffle un peu. Inspire par le nez, souffle par la bouche.","Récupère bien, tu l'as mérité.","Pause ! Secoue doucement les bras et les jambes.","Respire profondément, on repart bientôt."],
  waterEnd:"Et maintenant, bois un grand verre d'eau. Ton corps te dit merci !",
  dayEnd:"Bravo, séance terminée ! Montre à tes parents ce que tu as appris aujourd'hui. À demain !"
};
// Durée estimée d'une séance (minutes) : exercices + petites pauses + pauses eau + annonces du coach
function estimate(c,len){const R=c.rounds[len];const m=c.circuit*R,k=c.stretch+c.resp,n=m+k+1,w=(c.warm+3)*(c.work<=20?20:30);
  return Math.max(3,Math.round((w+m*c.work+k*55+(n-1)*c.rest+(R-1)*25+n*8)/60));}
function allTexts(defis,plans,phases,msgs){
  const out=new Set([T.otherSide,T.firstMove,T.nextMove,T.side,T.end,T.warmIntro,T.coolIntro,T.sayGoWarm,T.first,T.water,T.waterEnd,...T.rest,...T.bravo,T.sayGo,T.sayNext,T.sayNextLast,T.dayEnd,...T.count]);
  for(let n=10;n<=120;n+=10)out.add(T.left(n));
  for(let n=3;n<=8;n++)[20,30].forEach(g=>out.add(T.warmGuide(n,g)));out.add('Échauffement guidé.');
  Object.values(plans).forEach(c=>{[0,1,2].forEach(l=>out.add(T.intro(c.label,estimate(c,l))));c.rounds.forEach(R=>{for(let n=2;n<=R;n++)out.add(T.round(n,R));});});
  Object.values(phases).forEach(a=>a.forEach(l=>out.add(T.phase(l))));
  Object.values(msgs).forEach(a=>a.forEach(m=>out.add(speak(m))));
  defis.forEach(d=>{out.add(T.nom(d));out.add(T.consigne(d));});
  return [...out].filter(Boolean).sort();
}
// Relecture avant génération : repère ce que la voix risque de mal lire
function lint(t){const pb=[];
  if(/\d\s?(s|x|min|m|km|kg)\b/i.test(t))pb.push('abréviation (10s, 5x…) à écrire en toutes lettres');
  if(/[→/%&+*#@|<>_]/.test(t))pb.push('symbole lu bizarrement');
  if(/\b(?!GO\b|NEXT\b|SAUTE\b)[A-ZÀ-Ý]{2,}\b/.test(t))pb.push('mot en MAJUSCULES (lu lettre par lettre)');
  if(/\b(dis|dites)\s+(go|next)\b/i.test(t))pb.push('« Dis » + mot anglais (prononcé « disse »)');
  if(/\b(time|boost|core|interval|ok|cool|let's|ready|stop|top|fun|run|jump)\b/i.test(t.replace(/\b(GO|NEXT)\b/g,'')))pb.push('mot anglais dans une phrase française');
  if(t.length>220)pb.push('phrase très longue (à couper)');
  return pb;}
root.coachLint=lint;
root.coachEstimateMin=estimate;root.COACH_TXT=T;root.coachClean=clean;root.coachSpeakTxt=speak;root.coachAllTexts=allTexts;
if(typeof module!=='undefined'&&module.exports)module.exports={T,clean,speak,allTexts,lint,estimate};
if(typeof window==='undefined')return;

// ── Lecture : MP3 Google si dispo, sinon voix du téléphone ─────────────────
let _man=null,_manP=null,_aud=null,_sayTok=0;
function loadMan(){if(_man)return Promise.resolve(_man);if(_manP)return _manP;
  _manP=fetch('data/sport/fr.audio.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>(_man=m||{}));return _manP;}
function coachStopVoice(){_sayTok++;try{if(_aud){_aud.pause();_aud=null;}}catch(e){}try{ttsStop();}catch(e){}}
function coachSay(text,done){
  const tok=++_sayTok;const fin=()=>{if(tok===_sayTok&&done)done();};
  text=clean(text);
  if(!text||(typeof APP!=='undefined'&&APP&&APP.silent)){setTimeout(fin,150);return;}
  loadMan().then(m=>{
    if(tok!==_sayTok)return;
    const h=m[text];
    const phone=()=>{try{ttsSpeak(text,'fr-FR');}catch(e){}setTimeout(fin,Math.min(9000,700+text.length*62));};
    if(!h){phone();return;}
    try{
      const base=(typeof AUDIO_CDN!=='undefined'?AUDIO_CDN:'https://audio.pocketsage.org');
      const a=new Audio(`${base}/audio/sport/fr/${h}.mp3`);_aud=a;
      let ended=false;const end=()=>{if(ended)return;ended=true;fin();};
      a.onended=end;a.onerror=()=>{if(!ended){ended=true;phone();}};
      const p=a.play();if(p&&p.catch)p.catch(()=>{if(!ended){ended=true;phone();}});
    }catch(e){phone();}
  });
}
function coachSayList(list,done){const l=list.filter(Boolean);let i=0;const nx=()=>{if(i>=l.length){done&&done();return;}coachSay(l[i++],nx);};nx();}

// ── Mains libres : écoute de « GO », « NEXT », « RÉPÈTE » ──────────────────
const HF_WORDS={
  go:['go','gogo','gau','gaux','goh','gogh','ego','got','gaud','partez','c est parti','cest parti','top depart','vas y','vasy','on y va','allez'],
  next:['next','nexte','nest','neste','necks','nex','nexe','nexus','suivant','suivante','continue','continuer','exercice suivant'],
  repeat:['repete','repeter','repetes','encore une fois','redis','repeat','again','say it again','one more time','repite','otra vez','wiederhole','noch einmal','ripeti','di nuovo'],
  skip:['saute','sauter','sautes','je saute','passe','passer','skip','skip it','salta','saltar','überspringen','salta','saltare']
};
function hfMatch(t){
  const s=' '+String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim()+' ';
  for(const k in HF_WORDS)if(HF_WORDS[k].some(w=>s.includes(' '+w+' ')))return k;
  return null;
}
let _hf=null;
function hfBadge(label,onTap){
  let b=document.getElementById('hf-badge');
  if(!label){if(b)b.remove();return;}
  if(!b){b=document.createElement('button');b.id='hf-badge';document.body.appendChild(b);}
  b.innerHTML='<span class="hf-dot"></span>🎤 '+label;b.onclick=onTap||null;
}
function hfStop(){if(_hf){_hf.stopped=true;clearInterval(_hf.wd);try{_hf.rec&&_hf.rec.abort();}catch(e){}_hf=null;}hfBadge(null);}
function hfAvailable(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;return !!SR&&(typeof micAllowed!=='function'||micAllowed());}
// cmds : {go:fn, next:fn, repeat:fn} ; label : texte du badge ; tap : action si on touche le badge
function hfListen(cmds,label,tap){
  hfStop();
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!hfAvailable())return false;
  const st={stopped:false};_hf=st;hfBadge(label,tap?()=>{hfStop();tap();}:null);
  const android=/Android/i.test(navigator.userAgent);
  const etat=on=>{const b=document.getElementById('hf-badge');if(b)b.classList.toggle('hf-off',!on);};
  st.wd=setInterval(()=>{if(st.stopped){clearInterval(st.wd);return;}
    // chien de garde : si l'écoute est coupée depuis plus de 2 s, on la relance
    if(!st.on&&Date.now()-(st.fin||0)>2000)run();
    // sécurité : on renouvelle l'écoute toutes les 20 s (certains téléphones la coupent sans prévenir)
    else if(st.on&&Date.now()-st.debut>20000){try{st.rec.stop();}catch(_){}}},1000);
  const run=()=>{
    if(st.stopped||st.on)return;
    let rec;try{rec=new SR();}catch(e){return;}
    st.rec=rec;rec.lang='fr-FR';rec.continuous=!android;rec.interimResults=true;rec.maxAlternatives=5;
    rec.onstart=()=>{st.on=true;st.debut=Date.now();etat(true);};
    try{if('processLocally' in rec&&typeof _micLocal!=='undefined'&&_micLocal['fr-FR']==='available')rec.processLocally=true;}catch(e){}
    rec.onresult=e=>{
      const fire=f=>{st.stopped=true;clearInterval(st.wd);try{rec.abort();}catch(_){}if(_hf===st)_hf=null;hfBadge(null);try{sndTap();}catch(_){}f();};
      for(let i=e.resultIndex;i<e.results.length;i++){
        for(let k=0;k<e.results[i].length;k++){const c=hfMatch(e.results[i][k].transcript);if(c&&cmds[c]){fire(cmds[c]);return;}}
      }
    };
    rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){st.stopped=true;clearInterval(st.wd);hfBadge(null);try{toast('🎤 Micro non autorisé : utilise les boutons.');}catch(_){}}};
    rec.onend=()=>{st.on=false;st.fin=Date.now();etat(false);if(!st.stopped)setTimeout(run,120);};
    try{rec.start();}catch(e){st.on=false;st.fin=Date.now();}
  };
  run();return true;
}
Object.assign(window,{coachSay,coachSayList,coachStopVoice,hfListen,hfStop,hfAvailable,hfMatch});
})(typeof window!=='undefined'?window:globalThis);
