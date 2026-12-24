// PocketSage — Mini-jeux (sorti de index.html le 12/11/2026)
// Chargé avant le script principal (variables et fonctions globales partagées).
// Contient : configuration + limites quotidiennes, moteur de jeu, les 12 mini-jeux.
// ════════════════════════════════════════════
// JEUX — CONFIG & DAILY LIMITS
// ════════════════════════════════════════════
const JEUX_CFG=[
  {id:'memory',     emoji:'🃏', title:'Memory',        desc:'Retourne les paires',    min_score:0},
  {id:'calcul',     emoji:'⚡', title:'Calcul Éclair',  desc:'Calcul mental rapide',   min_score:0},
  {id:'quiz',       emoji:'🧩', title:'Quiz Rapidité',  desc:'Réponds vite !',         min_score:0},
  {id:'mastermind', emoji:'🎯', title:'Mastermind',     desc:'Déchiffre le code',      min_score:0},
  {id:'paires',     emoji:'🔗', title:'Paires FR↔Ang',  desc:'Associe les traductions',min_score:0},
  {id:'anagrammes', emoji:'🔤', title:'Anagrammes',     desc:'Retrouve le mot',        min_score:0},
  {id:'motcache',   emoji:'🔍', title:'Mot Caché',      desc:'Cherche les mots',       min_score:0},
  {id:'snake',      emoji:'🐍', title:'Snake QCM',      desc:'Mange les bonnes réponses',min_score:0},
  {id:'sort',       emoji:'✨', title:'Magic Sort',     desc:'Classe les éléments',    min_score:0},
  {id:'taquin',     emoji:'🧩', title:'Puzzle coulissant',desc:'Remets dans l\'ordre', min_score:0},
  {id:'hanoi',      emoji:'🗼', title:'Tour de Hanoï',  desc:'Déplace les disques',    min_score:0},
  {id:'blocs',      emoji:'🧱', title:'Blocs Sensei',   desc:'Complète des lignes avec les blocs qui tombent',min_score:0},
  {id:'g2048',      emoji:'💣', title:'Bombe de Mots',  desc:'Trouve le mot avant l\'explosion !',min_score:0},
];
const JEUX_DAILY_MAX=20*60*1000; // 20 min en ms
const JEUX_KEY='psa3_jeux';

function getJeuxState(){
  try{return JSON.parse(localStorage.getItem(JEUX_KEY)||'{}');}catch(e){return{};}
}
function saveJeuxState(st){localStorage.setItem(JEUX_KEY,JSON.stringify(st));}

function getJeuxProfile(){
  const p=P();if(!p)return null;
  const st=getJeuxState();
  const pid=APP.cur;
  if(!st[pid])st[pid]={hs:{},daily:{},date:''};
  const today=new Date().toISOString().slice(0,10);
  if(st[pid].date!==today){st[pid].daily={};st[pid].date=today;saveJeuxState(st);}
  return {st,pid,today};
}

function getHighscore(gameId){
  const jp=getJeuxProfile();if(!jp)return 0;
  const {st,pid}=jp;
  return (st[pid]&&st[pid].hs&&st[pid].hs[gameId])||0;
}
function setHighscore(gameId,score){
  const jp=getJeuxProfile();if(!jp)return;
  const {st,pid}=jp;
  if(!st[pid].hs)st[pid].hs={};
  if(score>(st[pid].hs[gameId]||0)){st[pid].hs[gameId]=score;saveJeuxState(st);}
}
function getDailyMs(gameId){
  const jp=getJeuxProfile();if(!jp)return 0;
  const {st,pid}=jp;
  return (st[pid]&&st[pid].daily&&st[pid].daily[gameId])||0;
}
function addDailyMs(gameId,ms){
  const jp=getJeuxProfile();if(!jp)return;
  const {st,pid}=jp;
  if(!st[pid].daily)st[pid].daily={};
  st[pid].daily[gameId]=(st[pid].daily[gameId]||0)+ms;
  saveJeuxState(st);
}
// ── Limite de jeu TOTALE (tous jeux confondus) ─────────────────────
// Offre gratuite : 15 min/jour (fixe). Abonnés : 45 min par défaut, réglable par le parent (jusqu'à illimité).
// Tant que les abonnements n'existent pas (bêta), tout le monde est traité comme abonné.
function psaPlan(){try{return localStorage.getItem('psa3_plan')||'famille';}catch(e){return 'famille';}}
function isFreePlan(){return psaPlan()==='gratuit';}
function jeuxLimitMin(){if(isFreePlan())return 15;const p=P();const v=p&&p.jeuxMin;return (v===0||v>0)?v:45;} // 0 = illimité
function jeuxLimitMs(){const m=jeuxLimitMin();return m===0?Infinity:m*60000;}
function totalDailyMs(){const jp=getJeuxProfile();if(!jp)return 0;const d=(jp.st[jp.pid]&&jp.st[jp.pid].daily)||{};
  let t=Object.values(d).reduce((a,c)=>a+(+c||0),0);if(GAME&&GAME.startMs&&GAME.id)t+=Date.now()-GAME.startMs;return t;}
function jeuxLeftMs(){return Math.max(0,jeuxLimitMs()-totalDailyMs());}
function isDailyFull(gameId){return jeuxLeftMs()<=0;}
function setJeuxMin(v){const p=P();if(!p)return;p.jeuxMin=+v;saveApp();try{_showParentPanel();}catch(e){}}
function _jeuxMark(el,left){if(el)el.classList.toggle('jeux-low',left!==Infinity&&left<=5*60000);}
function _jeuxWarnedToday(set){const jp=getJeuxProfile();if(!jp)return true;const o=jp.st[jp.pid];if(set){o.warned=jp.today;saveJeuxState(jp.st);}return o.warned===jp.today;}
function _jeuxWatch(){ // toutes les 5 s pendant une partie
  const left=jeuxLeftMs();if(left===Infinity)return;
  if(left<=5*60000&&left>0&&!_jeuxWarnedToday()){_jeuxWarnedToday(true);try{toast('⏰ Plus que 5 minutes de jeu aujourd\'hui !');}catch(e){}try{sndStar();}catch(e){}}
  if(left<=0){GAME.timeUp=true;endGame(GAME.score||0);}
  else{const el=document.getElementById('game-daily-left');if(el){const m=Math.ceil(left/60000);el.textContent=`${left<=5*60000?'⏰ ':''}${m} min de jeu restantes aujourd'hui`;_jeuxMark(el,left);}}
}
// Écran « temps écoulé » : fiche PDF toujours ; histoire et QCM si l'offre le permet.
function jeuxTimeUpHTML(){
  const free=isFreePlan();
  try{setTimeout(()=>{if(typeof coachSay==='function')coachSay(COACH_TXT.dayEnd);},500);}catch(e){}
  return `<div class="jeux-timeup">
    <div style="font-size:42px">⏰</div>
    <h3>Bravo, séance terminée !</h3>
    <p>Montre à tes parents ce que tu as appris aujourd'hui. À demain !<br>Et si on continuait autrement ?</p>
    <button class="go-btn tu-pdf" onclick="openAteliers()">🖨️ Une fiche à imprimer (atelier)</button>
    ${free?`<p class="tu-free">📚 Histoires et questions en plus : avec l'abonnement Famille.</p>`:
      `<button class="go-btn tu-story" onclick="openNuit()">🌙 Écouter une histoire</button>
       <button class="go-btn tu-qcm" onclick="startAdventure()">🗺️ Une aventure de questions</button>`}
    <button class="go-btn" style="background:var(--bg);color:var(--tl)" onclick="goHome()">🏠 Accueil</button>
  </div>`;
}

function openJeux(){
  try{
  show('jeux');
  const hsc=document.getElementById('jeux-hsc');if(hsc)hsc.textContent='⭐ '+(P()?P().score:0);
  try{buildProfBar('jeux-pb');}catch(e){}
  const score=P()?P().score:0;
  const grid=document.getElementById('jeux-grid');grid.innerHTML='';
  JEUX_CFG.forEach(g=>{
    const locked=score<g.min_score;
    const hs=getHighscore(g.id);
    const pct=0;
    const card=document.createElement('button');
    card.className='jeu-card'+(locked?' locked':'');
    card.dataset.game=g.id;
    const art=window.JEUX_ART&&JEUX_ART[g.id]; // pochette illustrée (js/premium-art-*.js)
    card.innerHTML=`<span class="je${art?' art':''}">${art||g.emoji}</span>
      <span class="jt">${g.title}</span>
      <span class="js">${g.desc}</span>
      ${hs>0?`<span class="jhs">🏆 Record : ${hs}</span>`:''}
      ${locked?`<span class="jeu-lock-badge">🔒 ${g.min_score}⭐</span>`:''}
      `;
    if(!locked){
      if(isDailyFull(g.id)){
        card.disabled=true;
        card.querySelector('.js').textContent='Temps de jeu terminé (revient à minuit)';
      } else {
        card.onclick=()=>{sndTap();startGame(g.id);};
      }
    }
    grid.appendChild(card);
  });
  // Daily banner
  const banner=document.getElementById('jeux-daily-banner');
  const totalLeft=jeuxLeftMs();
  if(banner){
    if(totalLeft<=0){banner.style.display='block';_jeuxMark(banner,0);banner.innerHTML='⏰ Temps de jeu terminé pour aujourd\'hui ! <button class="tu-inline" onclick="startGame(\'memory\')">Que faire maintenant ?</button>';}
    else if(totalLeft!==Infinity){banner.style.display='block';_jeuxMark(banner,totalLeft);const mn=Math.ceil(totalLeft/60000);banner.textContent=isFreePlan()?`⏱ ${mn} min de jeu restantes aujourd'hui (offre gratuite : 15 min)`:`⏱ ${mn} min de jeu restantes aujourd'hui`;}
    else banner.style.display='none';
  }
  }catch(e){console.error('openJeux:',e);toast('Erreur jeux: '+e.message,'err');}
}

// buildProfBar est défini plus haut (version unifiée, accepte containerId optionnel)

// ════════════════════════════════════════════
// GAME ENGINE
// ════════════════════════════════════════════
let GAME={id:'',score:0,startMs:0,timerInt:null,sessionInt:null};

// Minuteurs des mini-jeux : tous arrêtés quand on quitte le jeu, qu'on en lance un autre ou qu'on change d'écran
let _gInts=[];
function _gInterval(fn,ms){const id=setInterval(fn,ms);_gInts.push(id);return id;}
let _gTos=[];
function _gTimeout(fn,ms){const id=setTimeout(fn,ms);_gTos.push(id);return id;}
function _gClearAll(){window._gKeyFn=null;_gTos.forEach(clearTimeout);_gTos=[];_gInts.forEach(clearInterval);_gInts=[];if(typeof GAME==='object'&&GAME){if(GAME.timerInt)clearInterval(GAME.timerInt);if(GAME.sessionInt)clearInterval(GAME.sessionInt);}}

// Clavier (tablette avec clavier, ordinateur) — une seule écoute, fonction remplacée par jeu
document.addEventListener('keydown',e=>{if(window._gKeyFn){if(window._gKeyFn(e)!==false)e.preventDefault();}});
// Pavé tactile géant : la zone de jeu est coupée en 4 triangles (haut/bas/gauche/droite)
// + option un rond central (pivot). Grosses flèches transparentes qui s'éclairent au toucher.
// opts : {center:true|false, on:fn(z) avec z='u'|'d'|'l'|'r'|'m', repeat:['l','r','d'], swipe:true}
function _gPad(wrap,opts){
  const ov=document.createElement('div');ov.className='gpad';
  ov.innerHTML='<span class="gp gp-u">▲</span><span class="gp gp-d">▼</span><span class="gp gp-l">◀</span><span class="gp gp-r">▶</span>'+(opts.center?'<span class="gp gp-m">↻</span>':'');
  wrap.appendChild(ov);
  const el={};ov.querySelectorAll('.gp').forEach(x=>{el[x.className.split('gp-')[1]]=x;});
  function flash(z){const x=el[z];if(!x)return;x.classList.add('on');_gTimeout(()=>x.classList.remove('on'),160);}
  function zone(e){const r=ov.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    if(opts.center&&Math.hypot(x*r.width,y*r.height)<Math.min(r.width,r.height)*0.2)return 'm';
    return Math.abs(x)>Math.abs(y)?(x<0?'l':'r'):(y<0?'u':'d');}
  let rep=null,rep0=null,sx=0,sy=0,first=null;
  function stop(){if(rep0){clearTimeout(rep0);rep0=null;}if(rep){clearInterval(rep);rep=null;}}
  ov.addEventListener('pointerdown',e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;const z=zone(e);first=z;flash(z);opts.on(z);
    if(opts.repeat&&opts.repeat.includes(z)){stop();rep0=_gTimeout(()=>{rep=_gInterval(()=>opts.on(z),z==='d'?55:85);},230);}});
  ov.addEventListener('pointerup',e=>{stop();
    if(opts.swipe){const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>35){const z=Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):(dy<0?'u':'d');if(opts.onSwipe){flash(z);opts.onSwipe(z);}else if(z!==first){flash(z);opts.on(z);}}}});
  ov.addEventListener('pointercancel',stop);ov.addEventListener('pointerleave',stop);
  ov.addEventListener('contextmenu',e=>e.preventDefault());
  return ov;
}
function startGame(id){
  _gClearAll();
  if(isDailyFull(id)){show('game');document.getElementById('game-title').textContent='⏰ Jeux';document.getElementById('game-inner').innerHTML=jeuxTimeUpHTML();return;}
  GAME={id,score:0,startMs:Date.now(),timerInt:null,sessionInt:null};
  document.getElementById('scr-game').dataset.game=id; // habillage propre à chaque jeu (css/premium-*.css)
  GAME.sessionInt=setInterval(_jeuxWatch,5000);
  const cfg=JEUX_CFG.find(g=>g.id===id);
  document.getElementById('game-title').textContent=cfg?cfg.emoji+' '+(window.i18nUI?i18nUI.t(cfg.title):cfg.title):'Jeu';
  document.getElementById('game-score').textContent='0';
  document.getElementById('game-hsc').textContent='⭐ '+(P()?P().score:0);
  updateGameDailyLeft(id);
  show('game');
  // Dispatch to game builder
  const fn={memory:buildMemory,calcul:buildCalcul,quiz:buildQuizRapid,
    mastermind:buildMastermind,paires:buildPaires,anagrammes:buildAnagrammes,
    motcache:buildMotCache,snake:buildSnake,sort:buildSort,
    taquin:buildTaquin,hanoi:buildHanoi,g2048:build2048,blocs:buildBlocs}[id]||(window.JEUX_EXTRA&&JEUX_EXTRA[id]);
  if(fn)fn();
}

function updateGameDailyLeft(id){
  const left=jeuxLeftMs();
  const dl=document.getElementById('game-daily-left');dl.textContent=left===Infinity?'Temps de jeu illimité':`${left<=5*60000?'⏰ ':''}${Math.ceil(left/60000)} min de jeu restantes aujourd'hui`;_jeuxMark(dl,left);
}

function updateGameScore(s){
  GAME.score=s;
  document.getElementById('game-score').textContent=s;
}

function endGame(finalScore,maxScore){
  // « Excellent » : 70 % du maximum du jeu quand il est connu, sinon 50 points
  const top=maxScore?finalScore>=0.7*maxScore:finalScore>=50;
  _gClearAll();
  // Record time played
  const elapsed=GAME.startMs?Date.now()-GAME.startMs:0;
  addDailyMs(GAME.id,elapsed);GAME.startMs=0;
  if(window.queteActivite)queteActivite('jeu');
  if(isDailyFull()){const dl=document.getElementById('game-daily-left');if(dl){dl.textContent='Temps de jeu terminé';dl.classList.add('jeux-low');}}
  // Highscore
  const prevHs=getHighscore(GAME.id);
  setHighscore(GAME.id,finalScore);
  const isNew=finalScore>prevHs&&prevHs>0;
  // Award stars
  const starsEarned=Math.floor(finalScore/10);
  if(starsEarned>0&&P()){P().score+=starsEarned;saveApp();}
  if(GAME.timerInt)clearInterval(GAME.timerInt);
  if(GAME.sessionInt)clearInterval(GAME.sessionInt);
  // Show game over
  const inner=document.getElementById('game-inner');
  inner.innerHTML=`<div class="game-over">
    <div class="go-emoji">${top?'🏆':(maxScore&&!finalScore?'💪':'🎮')}</div>
    <h2>${top?'Excellent !':(maxScore&&!finalScore?'Presque ! Retente ta chance !':'Bien joué !')}</h2>
    <div class="go-score">Score : ${finalScore}</div>
    <div class="go-hs">${isNew?'🎉 Nouveau record !':'Record : '+getHighscore(GAME.id)}</div>
    ${starsEarned>0?`<div style="color:var(--y);font-weight:800;margin-bottom:12px">+${starsEarned} ⭐</div>`:''}
    ${isDailyFull()?jeuxTimeUpHTML():`<button class="go-btn" style="background:var(--v);color:#fff" onclick="startGame('${GAME.id}')">🔄 Rejouer</button>
    <button class="go-btn" style="background:var(--bg);color:var(--tl)" onclick="openJeux()">← Jeux</button>`}
  </div>`;
  if(top){celebrate();sndStar();senseiDance();}
}

function quitGame(){
  // une minute de jeu compte pour la quête, même sans écran de fin
  if(GAME.startMs&&Date.now()-GAME.startMs>=60000&&window.queteActivite)queteActivite('jeu');
  _gClearAll();
  if(GAME.timerInt)clearInterval(GAME.timerInt);
  if(GAME.sessionInt)clearInterval(GAME.sessionInt);
  const elapsed=Date.now()-(GAME.startMs||Date.now());
  if(elapsed>3000)addDailyMs(GAME.id,elapsed);
  openJeux();
}

function setGameTimer(seconds,onEnd){
  document.getElementById('game-timer-disp').style.display='';
  document.getElementById('game-timer-val').textContent=seconds;
  GAME.timerInt=setInterval(()=>{
    seconds--;
    document.getElementById('game-timer-val').textContent=seconds;
    if(seconds<=0){clearInterval(GAME.timerInt);onEnd();}
  },1000);
}

// ════════════════════════════════════════════
// GAME 1 — MEMORY
// ════════════════════════════════════════════
function buildMemory(){
  const age=P()?P().age:8;
  const pairs=age<7?4:age<11?6:8;
  // petits : des animaux bien différents (🐭 et 🐹 se ressemblent trop)
  const emojis=(age<7?['🐶','🐸','🦁','🐧']:['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🦁','🐯','🐸','🐧','🦋','🌸','🍕','🎸','🚀','🌈','⚡','🎯']).slice(0,pairs);
  const cards=[...emojis,...emojis];
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}   // mélange équitable
  let flipped=[],matched=[],moves=0,score=0,busy=false;
  const cols=4;   // 2×4, 3×4 ou 4×4 : grille toujours complète
  const maxScore=20*pairs;   // 10 par paire + bonus si peu de coups
  const inner=document.getElementById('game-inner');
  inner.innerHTML=`<p style="text-align:center;font-size:15px;font-weight:800;margin-bottom:4px">Touche 2 cartes pour trouver les paires pareilles !</p>
  <p style="text-align:center;font-size:13px;color:var(--tl);font-weight:700;margin-bottom:6px">Paires : <span id="mem-pairs">0</span>/${pairs} · Coups : <span id="mem-moves">0</span></p>
  <div class="mem-grid" style="grid-template-columns:repeat(${cols},1fr)">
  ${cards.map((e,i)=>`<button type="button" class="mem-card" id="mc${i}" onclick="memClick(${i})" aria-label="Carte cachée">
    <span class="mem-card-front" aria-hidden="true"></span>
    <span class="mem-card-back" aria-hidden="true">${window.PLATEAU_ICONS?PLATEAU_ICONS(e):e}</span>
  </button>`).join('')}
  </div>`;

  window.memClick=function(i){
    if(busy||flipped.length>=2||flipped.includes(i)||matched.includes(i))return;
    const el=document.getElementById('mc'+i);
    el.classList.add('flipped');el.setAttribute('aria-label',cards[i]);flipped.push(i);sndTap();
    if(flipped.length===2){
      busy=true;
      moves++;document.getElementById('mem-moves').textContent=moves;
      const [a,b]=flipped;
      if(cards[a]===cards[b]){
        matched.push(a,b);sndOK();
        _gTimeout(()=>{
          [a,b].forEach(k=>{const c=document.getElementById('mc'+k);c.classList.add('matched');if(window.PFX){PFX.burst(c,{n:12,dist:52});PFX.ring(c);}});
        },200);
        score+=10;updateGameScore(score);
        document.getElementById('mem-pairs').textContent=matched.length/2;
        flipped=[];busy=false;
        if(matched.length===cards.length){
          score+=Math.max(0,3*pairs-moves)*5;updateGameScore(score);   // bonus mémoire : moins de coups = plus de points
          if(window.PFX)_gTimeout(()=>PFX.vague(document.querySelectorAll('.mem-card'),{n:5,dist:40},35),250);
          _gTimeout(()=>endGame(score,maxScore),window.PFX&&!PFX.calme()?1300:700);
        }
      } else {
        sndKO();   // le son tout de suite, pour relier l'erreur aux deux cartes
        [a,b].forEach(k=>document.getElementById('mc'+k).classList.add('shake'));
        _gTimeout(()=>{
          [a,b].forEach(k=>{const c=document.getElementById('mc'+k);c.classList.remove('flipped','shake');c.setAttribute('aria-label','Carte cachée');});
          flipped=[];busy=false;
        },1000);
      }
    }
  };
  document.getElementById('game-timer-disp').style.display='none';
  if(window.PFX)inner.querySelectorAll('.mem-card').forEach((c,i)=>PFX.anim(c,[{opacity:0,transform:'translateY(-30px) rotate(-8deg) scale(.8)'},{opacity:1,transform:'none'}],{duration:380,delay:i*35,easing:'cubic-bezier(.2,.8,.3,1.2)',fill:'backwards'}));   // distribution des cartes
  if(age<7){try{const t='Touche 2 cartes pour trouver les paires pareilles !';ttsSpeak(window.i18nUI?i18nUI.t(t):t);}catch(e){}}   // les petits ne lisent pas encore
}

// ════════════════════════════════════════════
// GAME 2 — CALCUL ÉCLAIR
// ════════════════════════════════════════════
function _melange(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function buildCalcul(){
  const age=P()?P().age:8;
  let score=0,streak=0,total=15;
  const inner=document.getElementById('game-inner');
  function genQ(){
    const ops=age<7?['+']:age<10?['+','−']:['+','−','×'];
    const op=ops[Math.floor(Math.random()*ops.length)];
    let a,b,ans;
    if(op==='+'){a=Math.floor(Math.random()*(age<7?6:age<10?20:50))+1;b=Math.floor(Math.random()*(age<7?6:age<10?20:50))+1;ans=a+b;}
    else if(op==='−'){a=Math.floor(Math.random()*30)+10;b=Math.floor(Math.random()*a)+1;ans=a-b;}
    else{a=Math.floor(Math.random()*9)+2;b=Math.floor(Math.random()*9)+2;ans=a*b;}
    // 3 erreurs tirées au hasard autour du résultat (et, pour ×, une table voisine) : la position ne trahit plus la réponse
    const cand=new Set();
    if(op==='×'){cand.add(a*(b+1));if(b>2)cand.add(a*(b-1));}
    for(let d=-3;d<=3;d++)if(d)cand.add(ans+d);
    const wrong=_melange([...cand].filter(x=>x!==ans&&x>0)).slice(0,3);
    const choices=_melange([ans,...wrong]);
    return{label:`${a} ${op} ${b} = ?`,ans,choices};
  }
  let q=genQ();let remaining=total;let canClick=true;let barInt=null;
  const temps=age<8?15:8;   // « Éclair » : chaque calcul a son temps, avec un bonus de rapidité
  function render(){
    if(barInt)clearInterval(barInt);
    let t=temps;
    inner.innerHTML=`<div class="quiz-timer-bar-wrap"><div class="quiz-timer-bar" id="ctbar" style="width:100%"></div></div>
      <div class="calc-big">${q.label}</div>
      <p class="calc-streak">🔥 Série : ${streak} · Restant : ${remaining}</p>
      <div class="calc-input-row">${q.choices.map(c=>`<button class="calc-btn" onclick="calcAns(${c})">${c}</button>`).join('')}</div>`;
    window.calcAns=function(v){
      if(!canClick)return;canClick=false;clearInterval(barInt);
      const btns=document.querySelectorAll('.calc-btn');
      btns.forEach(b=>{if(Number(b.textContent)===q.ans)b.classList.add('ok');});
      const ardoise=inner.querySelector('.calc-big');
      if(v===q.ans){sndOK();streak++;score+=10+Math.min(streak,5)*2+Math.round(4*t/temps);updateGameScore(score);
        ardoise.classList.add('juste');_arcPop(ardoise);
        btns.forEach(b=>{if(Number(b.textContent)===v)_arcBurst(b,{n:14+Math.min(streak,5)*5,dist:80+Math.min(streak,5)*14,colors:['#fff','#ffd166','#06d6a0','#ff8fc0','#7cc6ff']});});}
      else{sndKO();streak=0;btns.forEach(b=>{if(Number(b.textContent)===v)b.classList.add('ko');});ardoise.classList.add('faux');_arcShake(ardoise,10);
        _arcBurst(ardoise,{n:14,dist:110,size:6,colors:['#fff','#d8e4df'],round:true,gravity:80});}
      remaining--;
      _gTimeout(()=>{canClick=true;if(remaining<=0)endGame(score,total*24);else{q=genQ();render();}},v===null?1200:700);
    };
    barInt=_gInterval(()=>{t--;const bar=document.getElementById('ctbar');if(!bar){clearInterval(barInt);return;}bar.style.width=(t/temps*100)+'%';if(t<=0){clearInterval(barInt);if(canClick)calcAns(null);}},1000);
  }
  render();
  document.getElementById('game-timer-disp').style.display='none';
}

// ════════════════════════════════════════════
// GAME 3 — QUIZ RAPIDITÉ
// ════════════════════════════════════════════
const QUIZ_DATA=[
  {q:'Combien font 7 × 8 ?',a:'56',c:['56','48','54','63']},
  {q:'Capitale de France ?',a:'Paris',c:['Paris','Lyon','Marseille','Nice']},
  {q:'Combien de planètes dans le système solaire ?',a:'8',c:['8','9','7','10']},
  {q:'Quel animal est le plus grand ?',a:'Baleine bleue',c:['Éléphant','Girafe','Baleine bleue','Requin baleine']},
  {q:'Combien font 15 + 27 ?',a:'42',c:['42','41','43','40']},
  {q:'Quelle est la couleur du ciel ?',a:'Bleu',c:['Vert','Bleu','Rouge','Jaune']},
  {q:'Combien de côtés a un hexagone ?',a:'6',c:['5','6','7','8']},
  {q:'Quel est le plus grand océan ?',a:'Pacifique',c:['Atlantique','Indien','Pacifique','Arctique']},
  {q:'Combien font 12 × 12 ?',a:'144',c:['144','132','148','140']},
  {q:'Où se trouve la Tour Eiffel ?',a:'Paris',c:['Rome','Paris','Londres','Madrid']},
  {q:'Combien font 100 ÷ 4 ?',a:'25',c:['20','25','30','22']},
  {q:'Quel gaz notre corps garde-t-il quand on respire ?',a:'Oxygène',c:['Azote','Hélium','Oxygène','Hydrogène']},
  {q:'Combien de jours dans une année non bissextile ?',a:'365',c:['364','365','300','360']},
  {q:'Quel fleuve traverse l\'Égypte ?',a:'Nil',c:['Seine','Nil','Danube','Rhin']},
  {q:'Combien font 9 × 9 ?',a:'81',c:['81','72','88','80']},
];
// questions du quiz : celles de la classe de l'enfant (banque des Savoirs), sinon la petite liste ci-dessus
function _quizClasse(){
  try{
    const p=P();if(!p)return null;
    // le profil enregistre l'âge : la classe est la plus haute de son âge (même règle que les Savoirs)
    const cl=p.classe||(typeof _ageToClasses==='function'?_ageToClasses(p.age).slice(-1)[0]:null);if(!cl)return null;
    const D=(typeof DATA!=='undefined')?DATA:window.DATA,out=[];
    (function tab(o,prof){if(!o||prof>3)return;if(Array.isArray(o)){o.forEach(q=>{if(q&&q.id&&/^(MA|SC|GE|HI|LG)-/.test(q.id)&&q.classe===cl&&!q._masque&&Array.isArray(q.choix)&&q.choix.length>=3&&q.choix.includes(q.rep)&&String(q.enonce||'').length<110)out.push({q:q.enonce,a:String(q.rep),c:q.choix.map(String)});});return;}if(typeof o==='object')for(const k in o)tab(o[k],prof+1);})(D,0);
    return out.length>=10?out:null;
  }catch(e){return null;}
}
function buildQuizRapid(){
  const age=P()?P().age:9;
  const qs=_melange(_quizClasse()||QUIZ_DATA).slice(0,10);
  const duree=age<8?20:age<10?15:10;
  let idx=0,score=0,canAns=true;
  const inner=document.getElementById('game-inner');
  let barInt;const hist=[];   // voyants du plateau (décor) : réussi / raté
  function renderQ(){
    if(barInt)clearInterval(barInt);
    if(idx>=qs.length){endGame(score,qs.length*20);return;}
    const q=qs[idx];let t=duree,canClick=true;
    const ch=_melange(q.c);   // la bonne réponse change de place
    inner.innerHTML=`<div class="quiz-timer-bar-wrap"><div class="quiz-timer-bar" id="qtbar" style="width:100%"></div></div>
      <p class="qz-num">${idx+1}/${qs.length}</p>
      <div class="qz-lamps" aria-hidden="true">${qs.map((_,i)=>`<i class="${i<idx?(hist[i]?'ok':'ko'):i===idx?'cur':''}"></i>`).join('')}</div>
      <div class="quiz-q">${q.q}</div>
      <div class="quiz-choices${ch.some(c=>c.length>28)?' long':''}">${ch.map((c,i)=>`<button class="quiz-btn" onclick="qAns(${i})">${c}</button>`).join('')}</div>`;
    window.qAns=function(i){
      const v=i===null?null:ch[i];
      if(!canClick)return;canClick=false;clearInterval(barInt);
      document.querySelectorAll('.quiz-btn').forEach(b=>{
        if(b.textContent===q.a)b.classList.add('correct');
        else if(b.textContent===v&&v!==q.a)b.classList.add('wrong');
      });
      const avant=score;hist[idx]=v===q.a;
      const lamp=inner.querySelector('.qz-lamps i.cur');if(lamp)lamp.className=hist[idx]?'ok':'ko';
      if(v===q.a){sndOK();score+=10+Math.round(10*Math.max(0,t)/duree);updateGameScore(score);}else{sndKO();}
      if(window.MFX){const b=inner.querySelector('.quiz-btn.correct');
        if(v===q.a){MFX.burst(b,{n:26,colors:['#FFE27A','#FFFFFF','#FFB627','#7CF5C9'],shape:'star'});MFX.ring(b,'#FFE27A');MFX.float(b,'+'+(score-avant),'#FFE27A');MFX.flash('rgba(255,214,90,.30)');}
        else{MFX.shake(inner.querySelector('.quiz-q'));MFX.flash('rgba(255,50,80,.32)');if(b)MFX.ring(b,'#7CF5C9');}}
      _gTimeout(()=>{idx++;renderQ();},v===null?1200:900);   // temps écoulé : on laisse voir la bonne réponse
    };
    barInt=_gInterval(()=>{t--;const _qb=document.getElementById('qtbar');if(!_qb){clearInterval(barInt);return;}_qb.style.width=(t/duree*100)+'%';_qb.parentNode.classList.toggle('urgent',t<=3);if(t<=0){clearInterval(barInt);if(canClick)qAns(null);}},1000);
  }
  renderQ();
  document.getElementById('game-timer-disp').style.display='none';
}

// ════════════════════════════════════════════
// GAME 4 — MASTERMIND
// ════════════════════════════════════════════
function buildMastermind(){
  const age=P()?P().age:10;
  const COLORS=['🔴','🔵','🟡','🟢','🟠','🟣'];
  const NOMS={'🔴':'Rouge','🔵':'Bleu','🟡':'Jaune','🟢':'Vert','🟠':'Orange','🟣':'Violet'};
  // avant 10 ans : 4 couleurs toutes différentes parmi 5 ; après : 6 couleurs, répétitions possibles
  const PALETTE=age<10?COLORS.slice(0,5):COLORS;
  const CODE=age<10?_melange(PALETTE).slice(0,4):Array.from({length:4},()=>COLORS[Math.floor(Math.random()*COLORS.length)]);
  let curRow=0,curSlot=0,selected=COLORS[0],aideOuverte=false;
  const maxRows=8;const grid=Array.from({length:maxRows},()=>Array(4).fill(''));
  const inner=document.getElementById('game-inner');
  let score=80,fini=false,neuf=-1,devoile=false;
  const bille=(c,cls,d)=>c?`<i class="mm-bead mm-b${COLORS.indexOf(c)}${cls||''}"${d!==undefined?` style="--d:${d}ms"`:''}></i>`:'';
  const CADENAS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#C9D4F0" stroke-width="2.4"/><rect x="5" y="10" width="14" height="11" rx="3" fill="#E9BC58"/><circle cx="12" cy="14.5" r="2" fill="#4A2F0A"/><path d="M12 15v3.5" stroke="#4A2F0A" stroke-width="2"/></svg>';
  const coffre=()=>CODE.map((c,i)=>`<span class="mm-dial${devoile?' open':''}">${devoile?bille(c,'',i*140):CADENAS}</span>`).join('');
  const HELP=`<div class="mm-help">
    <b>🎯 Comment jouer ?</b><br>
    Trouve le code secret de 4 couleurs en 8 essais.${age<10?' Les 4 couleurs sont toutes différentes.':' Une couleur peut revenir plusieurs fois.'}<br>
    1️⃣ Choisis une couleur en haut, puis touche une case vide (ou « Placer »). Touche une case remplie pour l'effacer.<br>
    2️⃣ Clique Valider pour voir les indices :<br>
    <span style="background:#333;border-radius:50%;display:inline-block;width:10px;height:10px"></span> Bonne couleur, bonne position &nbsp;
    <span style="background:#fff;border:2px solid #2D2D44;border-radius:50%;display:inline-block;width:8px;height:8px"></span> Bonne couleur, mauvaise position<br>
    Pas de rond : cette couleur n'est pas dans le code.<br>
    <b>Les ronds ne disent pas quelle couleur : à toi de deviner !</b>
  </div>`;
  function render(){
    inner.innerHTML=`${curRow===0||aideOuverte?HELP:''}
    <div class="mm-safe" aria-hidden="true">${coffre()}</div>
    <div class="mm-colors">${PALETTE.map((c,i)=>`<button type="button" class="mm-color-btn${c===selected?' cur':''}" onclick="mmSel('${c}')" aria-label="${NOMS[c]}">${bille(c)}<small style="display:block;font-size:10px;font-weight:800">${i+1}</small></button>`).join('')}</div>
    <div class="mm-actions">
      <button class="mm-btn steel" onclick="mmPlace()">Placer</button>
      <button class="mm-btn" onclick="mmCheck()">Valider</button>
      <button type="button" class="mm-btn steel round" onclick="mmAide()" aria-label="Aide : comment jouer ?" aria-expanded="${curRow===0||aideOuverte}">?</button>
    </div>
    <div id="mm-rows">${renderRows()}</div>`;
    window.mmSel=function(c){selected=c;render();};
    window.mmAide=function(){if(curRow===0)return;aideOuverte=!aideOuverte;render();};  // à la 1re ligne l'aide est déjà affichée
    window.mmPlace=function(){
      const libre=grid[curRow].indexOf('');if(libre<0)return;
      grid[curRow][libre]=selected;curSlot=grid[curRow].filter(Boolean).length;neuf=libre;sndTap();
      document.getElementById('mm-rows').innerHTML=renderRows();neuf=-1;
    };
    // un seul geste : toucher une case vide y pose la couleur choisie ; toucher une case pleine l'efface
    window.mmSlot=function(si){
      if(fini)return;
      const row=grid[curRow];row[si]=row[si]?'':selected;curSlot=row.filter(Boolean).length;neuf=row[si]?si:-1;
      document.getElementById('mm-rows').innerHTML=renderRows();neuf=-1;
    };
    // indices posés un à un sur la ligne qui vient d'être validée
    const animeIndices=()=>{const h=document.querySelectorAll('#mm-rows .mm-hints')[curRow-1];if(h)h.classList.add('neuf');};
    window.mmCheck=function(){
      if(fini)return;
      if(curSlot<4){toast('🎯 Remplis tous les slots !');return;}
      const row=grid[curRow];
      let black=0,white=0;
      const codeCopy=[...CODE],rowCopy=[...row];
      for(let i=0;i<4;i++){if(rowCopy[i]===codeCopy[i]){black++;codeCopy[i]=null;rowCopy[i]=null;}}
      for(let i=0;i<4;i++){if(rowCopy[i]){const j=codeCopy.indexOf(rowCopy[i]);if(j>=0){white++;codeCopy[j]=null;}}}
      if(black===4){
        curRow++;document.getElementById('mm-rows').innerHTML=renderRows();sndOK();   // on voit la ligne gagnante
        fini=true;devoile=true;animeIndices();
        const safe=inner.querySelector('.mm-safe');if(safe){safe.innerHTML=coffre();safe.scrollIntoView({block:'nearest'});}
        if(window.PFX)_gTimeout(()=>{PFX.ring(safe);PFX.vague(safe.children,{n:12,dist:60},130);},350);
        updateGameScore(score);_gTimeout(()=>endGame(score,80),window.PFX&&!PFX.calme()?1800:1200);return;
      }
      score=Math.max(0,score-8);updateGameScore(score);
      curRow++;curSlot=0;aideOuverte=false;
      if(curRow>=maxRows){
        document.getElementById('mm-rows').innerHTML=renderRows();sndKO();fini=true;devoile=true;animeIndices();
        const safe=inner.querySelector('.mm-safe');if(safe){safe.innerHTML=coffre();if(window.PFX)PFX.shake(safe,10);}
        inner.insertAdjacentHTML('afterbegin',`<div class="mm-lost">Presque ! Le code était : <span role="img" aria-label="${CODE.map(c=>NOMS[c]).join(', ')}" style="display:inline-flex;gap:5px">${CODE.map(c=>bille(c)).join('')}</span></div>`);inner.scrollTop=0;
        updateGameScore(0);_gTimeout(()=>endGame(0,80),3000);return;   // on laisse le temps de voir le code
      }
      render();animeIndices();
      if(window.PFX)PFX.shake(document.querySelectorAll('#mm-rows .mm-row')[curRow-1],5);
      const act=inner.querySelector('.mm-row.active');if(act)act.scrollIntoView({block:'nearest'});   // la ligne à jouer reste visible
    };
  }
  function renderRows(){
    return grid.map((row,ri)=>{
      const isActive=ri===curRow;const isDone=ri<curRow;
      let hints='';
      if(isDone){
        const codeCopy=[...CODE],rowCopy=[...row];let b=0,w=0;
        for(let i=0;i<4;i++){if(rowCopy[i]===codeCopy[i]){b++;codeCopy[i]=null;rowCopy[i]=null;}}
        for(let i=0;i<4;i++){if(rowCopy[i]){const j=codeCopy.indexOf(rowCopy[i]);if(j>=0){w++;codeCopy[j]=null;}}}
        const hArr=[...Array(b).fill('black'),...Array(w).fill('white'),...Array(4-b-w).fill('')];
        hints=`<div class="mm-hints">${hArr.map(h=>`<div class="mm-hint ${h}"></div>`).join('')}</div>`;
      } else hints=`<div class="mm-hints vide" aria-hidden="true">${'<div class="mm-hint"></div>'.repeat(4)}</div>`;
      return `<div class="mm-row${isActive&&!fini?' active':''}">
        ${row.map((c,si)=>isActive?`<button type="button" class="mm-slot${c?' full':''}" onclick="mmSlot(${si})" aria-label="${c?NOMS[c]+', toucher pour effacer':'Case vide'}">${bille(c,si===neuf?' neuf':'')}</button>`:`<div class="mm-slot">${bille(c)}</div>`).join('')}
        ${hints}
      </div>`;
    }).join('');
  }
  render();
  document.getElementById('game-timer-disp').style.display='none';
}

// ════════════════════════════════════════════
// GAME 5 — PAIRES FR↔ANG
// ════════════════════════════════════════════
const PAIRES_DATA=[
  ['Chien','Dog'],['Chat','Cat'],['Maison','House'],['Pomme','Apple'],['Livre','Book'],
  ['École','School'],['Voiture','Car'],['Eau','Water'],['Soleil','Sun'],['Lune','Moon'],
  ['Arbre','Tree'],['Fleur','Flower'],['Fenêtre','Window'],['Chaise','Chair'],['Porte','Door'],
];
function buildPaires(){
  const pairs=_melange(PAIRES_DATA).slice(0,6);
  const fr=_melange(pairs.map(p=>p[0]));
  const en=_melange(pairs.map(p=>p[1]));
  let selFr=null,selEn=null,score=0,erreurs=0,matched=[];
  const liens=[],FILS=['#FFD86B','#7CF5E0','#FF9EC4','#B7A6FF','#9BF07C','#FFAE6B'];
  const teinte=k=>{const l=liens.findIndex(x=>x.includes(k));return l<0?'':` style="--fil:${FILS[l%FILS.length]}"`;};
  // le fil lumineux qui relie les deux rives
  function fil(fi,ei,col,anim,casse){
    const g=inner.querySelector('.pairs-grid'),svg=g&&g.querySelector('.pr-fils'),a=document.getElementById('pfr'+fi),b=document.getElementById('pen'+ei);
    if(!svg||!a||!b)return;
    const g0=g.getBoundingClientRect(),ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(),dr=ra.left<rb.left;
    const x1=(dr?ra.right:ra.left)-g0.left,y1=ra.top+ra.height/2-g0.top,x2=(dr?rb.left:rb.right)-g0.left,y2=rb.top+rb.height/2-g0.top,mx=(x1+x2)/2;
    const d=`M${x1} ${y1}C${mx} ${y1+14} ${mx} ${y2+14} ${x2} ${y2}`;
    svg.insertAdjacentHTML('beforeend',`<g class="pr-fil${anim?' neuf':''}${casse?' casse':''}" style="--fil:${col}"><path class="halo" d="${d}" pathLength="100"/><path class="ame" d="${d}" pathLength="100"/><path class="eclat" d="${d}" pathLength="100"/><circle cx="${x1}" cy="${y1}" r="4.5"/><circle cx="${x2}" cy="${y2}" r="4.5"/></g>`);
  }
  const dire=w=>{try{if(typeof speakWord==='function'){speakWord(w.toLowerCase(),'EN');return;}if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(w);u.lang='en-GB';speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}};
  const inner=document.getElementById('game-inner');
  let neuf=false,entree=true;
  function render(){
    inner.innerHTML=`<div class="pairs-grid${entree?' entree':''}"><svg class="pr-fils" aria-hidden="true"></svg>
      <div><h4>🇫🇷 Français</h4>${fr.map((w,i)=>`<button class="pair-btn${matched.includes('fr'+i)?' matched':''}" id="pfr${i}"${teinte('fr'+i)} onclick="pairSel('fr',${i})">${w}</button>`).join('')}</div>
      <div><h4>🇬🇧 Anglais</h4>${en.map((w,i)=>`<button class="pair-btn${matched.includes('en'+i)?' matched':''}" id="pen${i}"${teinte('en'+i)} onclick="pairSel('en',${i})">${w}</button>`).join('')}</div>
    </div>`;
    entree=false;
    liens.forEach((l,k)=>fil(+l[0].slice(2),+l[1].slice(2),FILS[k%FILS.length],neuf&&k===liens.length-1));
    if(neuf&&window.MFX){const l=liens[liens.length-1],col=FILS[(liens.length-1)%FILS.length];l.forEach(k=>{const b=document.getElementById('p'+k);MFX.burst(b,{n:12,colors:[col,'#FFFFFF'],shape:'spark'});});}
    neuf=false;
    // on peut commencer par un mot français OU anglais ; le mot anglais est prononcé
    window.pairSel=function(lang,i){
      if(matched.includes(lang+i))return;
      const el=document.getElementById(`p${lang}${i}`);
      if(lang==='en')dire(en[i]);
      if(lang==='fr'){if(selFr!==null)document.getElementById(`pfr${selFr}`).classList.remove('selected');selFr=i;}
      else{if(selEn!==null)document.getElementById(`pen${selEn}`).classList.remove('selected');selEn=i;}
      el.classList.add('selected');
      if(selFr===null||selEn===null)return;
      const frEl=document.getElementById(`pfr${selFr}`),enEl=document.getElementById(`pen${selEn}`);
      if(pairs.find(p=>p[0]===fr[selFr]&&p[1]===en[selEn])){
        sndOK();score+=15;updateGameScore(Math.max(0,score-5*erreurs));
        matched.push('fr'+selFr,'en'+selEn);liens.push(['fr'+selFr,'en'+selEn]);neuf=true;
        const fini=matched.length===pairs.length*2;
        frEl.className='pair-btn matched';enEl.className='pair-btn matched';selFr=selEn=null;
        if(fini){render();if(window.MFX)MFX.flash('rgba(255,224,130,.35)');_gTimeout(()=>endGame(Math.max(0,score-5*erreurs),pairs.length*15),900);}
        else render();
      } else {
        sndKO();erreurs++;updateGameScore(Math.max(0,score-5*erreurs));
        frEl.classList.add('wrong');enEl.classList.add('wrong');fil(selFr,selEn,'#FF5A6E',true,true);selFr=selEn=null;
        _gTimeout(()=>render(),600);
      }
    };
  }
  render();
  document.getElementById('game-timer-disp').style.display='none';
}

// ════════════════════════════════════════════
// GAME 6 — ANAGRAMMES CHRONO
// ════════════════════════════════════════════
const ANA_WORDS=[
  {w:'CHIEN',h:'Animal qui aboie'},
  {w:'MAISON',h:'On y habite'},
  {w:'SOLEIL',h:'Étoile du jour'},
  {w:'FLEUR',h:'Pousse dans le jardin'},
  {w:'ECOLE',h:'On y apprend'},
  {w:'LAPIN',h:'Animal à longues oreilles'},
  {w:'TABLE',h:'Meuble pour manger'},
  {w:'LIVRE',h:'On le lit'},
  {w:'ARBRE',h:'Il a des feuilles'},
  {w:'LUNE',h:'Satellite de la Terre'},
];
function buildAnagrammes(){
  const age=P()?P().age:8;
  const words=_melange(ANA_WORDS).slice(0,5);
  let idx=0,score=0;
  const inner=document.getElementById('game-inner');
  function nextWord(){
    if(idx>=words.length){endGame(score,words.length*20);return;}
    const word=words[idx].w;const hint=words[idx].h;
    let shuffled=_melange([...word]);
    for(let k=0;k<20&&shuffled.join('')===word;k++)shuffled=_melange([...word]);   // jamais le mot déjà rangé
    let answer=[];let usedIdx=[];let entree=true;
    const tuile=i=>inner.querySelectorAll('.ana-letter')[i],pose=i=>{const s=inner.querySelectorAll('.ana-slot')[i];return s&&s.querySelector('b');};
    function render(){
      inner.innerHTML=`<p class="an-num">Mot ${idx+1}/${words.length}</p>
        <div class="an-note">💡 <span>${hint}</span><button type="button" onclick="anaLire()" aria-label="Lire l'indice">🔊</button></div>
        <div class="ana-answer" id="ana-ans">${answer.map((l,i)=>`<div class="ana-slot filled" onclick="anaRemove(${i})"><b>${l}</b></div>`).join('')}${Array(word.length-answer.length).fill('<div class="ana-slot"></div>').join('')}</div>
        <div class="ana-word${entree?' entree':''}">${shuffled.map((l,i)=>`<div class="ana-letter${usedIdx.includes(i)?' used':''}" onclick="anaAdd(${i},'${l}')"><b>${l}</b></div>`).join('')}</div>
        <div style="display:flex;gap:8px;justify-content:center">
          <button class="adv-continue-btn an-clear" style="padding:10px 20px;font-size:14px" onclick="anaClear()">✕ Effacer</button>
        </div>`;
      entree=false;
      window.anaLire=function(){try{ttsSpeak(window.i18nUI?i18nUI.t(hint):hint);}catch(e){}};
      // validation automatique dès que toutes les cases sont remplies
      window.anaAdd=function(i,l){if(usedIdx.includes(i)||answer.length>=word.length)return;const de=tuile(i).getBoundingClientRect();usedIdx.push(i);answer.push(l);render();if(window.MFX)MFX.fly(de,pose(answer.length-1));if(answer.length===word.length)anaValidate();};
      window.anaRemove=function(i){if(i>=answer.length)return;const de=pose(i).getBoundingClientRect(),vers=usedIdx[i];usedIdx.splice(usedIdx.findIndex((_,j)=>j>=i),1);answer.splice(i,1);render();if(window.MFX)MFX.fly(de,tuile(vers).querySelector('b'));};
      window.anaClear=function(){answer=[];usedIdx=[];render();};
      window.anaValidate=function(){
        if(answer.join('')===word){sndOK();score+=20;updateGameScore(score);celebrate();idx++;_gTimeout(nextWord,600);
          const rail=document.getElementById('ana-ans');rail.classList.add('gagne');
          if(window.MFX){rail.querySelectorAll('.ana-slot').forEach(s=>MFX.burst(s,{n:7,colors:['#FFE08A','#FFF6D8','#E8A552'],shape:'star'}));MFX.float(rail,'+20','#FFE08A');}}
        else{
          // on garde les lettres justes du début, on retire les autres
          let k=0;while(k<answer.length&&answer[k]===word[k])k++;
          sndKO();inner.querySelectorAll('.ana-slot.filled').forEach((e,j)=>{if(j>=k)e.classList.add('bad');});if(window.MFX){MFX.shake(document.getElementById('ana-ans'));MFX.flash('rgba(220,50,40,.20)');}
          _gTimeout(()=>{answer=answer.slice(0,k);usedIdx=usedIdx.slice(0,k);render();},800);
        }
      };
    }
    render();
  }
  nextWord();
  setGameTimer(age<8?90:60,()=>endGame(score,words.length*20));
}

// ════════════════════════════════════════════
// GAME 7 — MOT CACHÉ
// ════════════════════════════════════════════
const MOTCACHE_DATA=[
  {words:['CHAT','CHIEN','LAPIN','VACHE','POULE'],theme:'Animaux'},
  {words:['ROUGE','BLEU','VERT','JAUNE','NOIR'],theme:'Couleurs'},
  {words:['POMME','POIRE','CERISE','RAISIN','BANANE'],theme:'Fruits'},
  {words:['LIVRE','STYLO','CAHIER','REGLE','GOMME'],theme:'École'},
  {words:['MAIN','PIED','BRAS','NEZ','TETE'],theme:'Corps'},
  {words:['PLUIE','NEIGE','VENT','SOLEIL','NUAGE'],theme:'Météo'},
];
function buildMotCache(){
  const age=P()?P().age:9;
  const data=MOTCACHE_DATA[Math.floor(Math.random()*MOTCACHE_DATA.length)];
  const SIZE=age<10?8:10;const words=data.words;
  let grid=Array.from({length:SIZE},()=>Array(SIZE).fill(''));
  let placed=[];
  // avant 9 ans : seulement de gauche à droite et de haut en bas
  const dirs=age<9?[[0,1],[1,0]]:[[0,1],[1,0],[1,1],[0,-1],[-1,0]];
  const debut=Date.now();window._wgPremiere=null;
  function placeWord(word){
    for(let t=0;t<50;t++){
      const dir=dirs[Math.floor(Math.random()*dirs.length)];
      const r=Math.floor(Math.random()*SIZE);const c=Math.floor(Math.random()*SIZE);
      let ok=true;const cells=[];
      for(let i=0;i<word.length;i++){
        const nr=r+dir[0]*i,nc=c+dir[1]*i;
        if(nr<0||nr>=SIZE||nc<0||nc>=SIZE){ok=false;break;}
        if(grid[nr][nc]&&grid[nr][nc]!==word[i]){ok=false;break;}
        cells.push([nr,nc]);
      }
      if(ok){cells.forEach(([nr,nc],i)=>{grid[nr][nc]=word[i];});placed.push({word,cells});return true;}
    }
    return false;
  }
  // si un mot ne trouve pas sa place, on recommence toute la grille (sinon la partie ne pourrait pas finir)
  for(let essai=0;essai<30;essai++){
    grid=Array.from({length:SIZE},()=>Array(SIZE).fill(''));placed=[];
    if(words.every(w=>placeWord(w)))break;
  }
  const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(!grid[r][c])grid[r][c]=ALPHA[Math.floor(Math.random()*ALPHA.length)];
  let selecting=false,selStart=null,selCells=[],foundWords=[],foundCells=[];
  let score=0;
  const inner=document.getElementById('game-inner');
  // surlignage à l'encre : un trait continu sous les lettres, qui glisse jusqu'à la case visée
  const ENCRES=['#E8714A','#3FA7A0','#E0A526','#8E6FD1','#5E9E4C'],traits=[];
  const chemin=(a,b)=>`M${a[1]+.5} ${a[0]+.5}L${b[1]+.501} ${b[0]+.5}`;
  let neuf=false,bout=null,anim=0;
  function tracer(){
    const t=document.getElementById('mc-sel');if(!t)return;
    cancelAnimationFrame(anim);
    if(!selCells.length){t.setAttribute('d','');bout=null;return;}
    const a=selCells[0],z=selCells[selCells.length-1];
    if(!bout||selCells.length<2||(window.MFX&&MFX.calme()))bout=z.slice();
    (function pas(){bout[0]+=(z[0]-bout[0])*.4;bout[1]+=(z[1]-bout[1])*.4;
      if(Math.abs(z[0]-bout[0])+Math.abs(z[1]-bout[1])<.04)bout=z.slice();
      t.setAttribute('d',chemin(a,bout));
      if(bout[0]!==z[0]||bout[1]!==z[1])anim=requestAnimationFrame(pas);})();
  }
  function render(){
    inner.innerHTML=`<p class="mc-consigne">${data.theme} : glisse le doigt sur un mot, ou touche sa première puis sa dernière lettre.</p><div class="wg-wrap"><div class="mc-plan">
      <svg class="mc-traits" viewBox="0 0 ${SIZE} ${SIZE}" preserveAspectRatio="none" aria-hidden="true">${traits.map((t,k)=>`<path class="mc-trait${neuf&&k===traits.length-1?' neuf':''}" d="${chemin(t[0],t[t.length-1])}" stroke="${ENCRES[k%ENCRES.length]}" pathLength="1"/>`).join('')}<path id="mc-sel" d=""/></svg>
      <div class="wg-grid" style="grid-template-columns:repeat(${SIZE},1fr);touch-action:none;${SIZE<=8?'font-size:18px':''}" id="wg">
      ${grid.map((row,r)=>row.map((c,col)=>{
        const idx2=r*SIZE+col;const isSel=selCells.some(([a,b])=>a===r&&b===col);
        const isFound=foundCells.some(([a,b])=>a===r&&b===col);
        return `<div class="wg-cell${isSel?' selecting':''}${isFound?' found':''}" data-r="${r}" data-c="${col}">${c}</div>`;
      }).join('')).join('')}
      </div></div>
    </div>
    <div class="wg-words">${words.map(w=>`<span class="wg-word${foundWords.includes(w)?' found':''}">${w}</span>`).join('')}</div>`;
    bout=null;tracer();
    // au doigt : on suit le geste sur toute la grille (la case sous le doigt est retrouvée à chaque mouvement)
    const wg=document.getElementById('wg');
    const caseSous=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.classList&&el.classList.contains('wg-cell')?[+el.dataset.r,+el.dataset.c]:null;};
    const peindre=()=>{wg.querySelectorAll('.wg-cell').forEach(el=>el.classList.toggle('selecting',selCells.some(([a,b])=>a===+el.dataset.r&&b===+el.dataset.c)));tracer();};
    wg.onpointerdown=e=>{const rc=caseSous(e);if(!rc)return;e.preventDefault();try{wg.setPointerCapture(e.pointerId);}catch(_){}selecting=true;selStart=rc;selCells=[rc];peindre();};
    wg.onpointermove=e=>{
      if(!selecting||!selStart)return;e.preventDefault();
      const rc=caseSous(e);if(!rc)return;
      const dr=rc[0]-selStart[0],dc=rc[1]-selStart[1];
      const len=Math.max(Math.abs(dr),Math.abs(dc));
      if(dr!==0&&dc!==0&&Math.abs(dr)!==Math.abs(dc))return;
      const sr=Math.sign(dr),sc=Math.sign(dc);
      selCells=[];for(let i=0;i<=len;i++)selCells.push([selStart[0]+sr*i,selStart[1]+sc*i]);
      peindre();
    };
    wg.onpointerup=wg.onpointercancel=()=>wgUp();
    window.wgUp=function(){
      if(!selecting)return;selecting=false;
      // simple toucher sur une lettre : elle devient la 1re lettre ; le toucher suivant donne la dernière
      if(selCells.length===1){
        if(!window._wgPremiere){window._wgPremiere=selCells[0];peindre();return;}
        const [r0,c0]=window._wgPremiere,[r1,c1]=selCells[0];window._wgPremiere=null;
        const dr=r1-r0,dc=c1-c0,len=Math.max(Math.abs(dr),Math.abs(dc));
        if(len&&(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){selCells=[];for(let i=0;i<=len;i++)selCells.push([r0+Math.sign(dr)*i,c0+Math.sign(dc)*i]);}
      } else window._wgPremiere=null;
      const word=selCells.map(([r,c])=>grid[r][c]).join('');
      const rword=word.split('').reverse().join('');
      const match=placed.find(p=>p.word===word||p.word===rword);
      if(match&&!foundWords.includes(match.word)){
        foundWords.push(match.word);foundCells.push(...match.cells);traits.push(match.cells);neuf=true;
        score+=20;updateGameScore(score);sndOK();
        if(foundWords.length===words.length){
          const bonus=Math.max(0,Math.round(50-(Date.now()-debut)/6000));   // bonus de rapidité (≈ 5 min max)
          score+=bonus;updateGameScore(score);
          _gTimeout(()=>endGame(score,words.length*20+50),600);
        }
      }else{sndKO();if(window.MFX){MFX.shake(inner.querySelector('.wg-wrap'));MFX.flash('rgba(200,60,40,.18)');}}
      selCells=[];render();
      if(neuf&&window.MFX){const ts=traits[traits.length-1];ts.forEach(([r,c],i)=>MFX.burst(inner.querySelector(`.wg-cell[data-r="${r}"][data-c="${c}"]`),{n:5,colors:['#FFD45C','#FFF1B8','#E89B1C'],shape:'coin',delay:i*55}));
        MFX.float(inner.querySelector('.wg-wrap'),'+20','#FFE08A');}
      neuf=false;
    };
  }
  render();
  document.getElementById('game-timer-disp').style.display='none';
}

// ── Effets communs « arcade » (particules, secousses) : transform/opacity uniquement, coupés si « moins d'animations » ──
function _arcCalm(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
// boucle d'affichage liée au moteur de jeu : s'arrête dès que _gClearAll() a vidé les minuteurs
function _arcRaf(fn){const tok=_gInterval(()=>{},3600000);const f=t=>{if(!_gInts.includes(tok))return;fn(t);requestAnimationFrame(f);};requestAnimationFrame(f);}
function _arcBurst(el,o){
  if(!el||_arcCalm()||!el.animate)return;o=o||{};const r=el.getBoundingClientRect();
  const cx=r.left+r.width*(o.fx==null?.5:o.fx),cy=r.top+r.height*(o.fy==null?.5:o.fy),n=o.n||16,cols=o.colors||['#FFD166','#06D6A0','#FF5C8A','#3A86FF'];
  for(let i=0;i<n;i++){const p=document.createElement('i'),s=(o.size||9)*(.55+Math.random()*.8),a=i/n*6.283+Math.random()*.5,d=(o.dist||80)*(.45+Math.random()*.75),c=cols[i%cols.length];
    p.setAttribute('aria-hidden','true');
    p.style.cssText=`position:fixed;left:${cx-s/2}px;top:${cy-s/2}px;width:${s}px;height:${s}px;background:${c};z-index:9000;pointer-events:none;border-radius:${o.round?'50%':(i%3?'2px':'50%')};${o.glow?`box-shadow:0 0 ${s}px ${c};`:''}`;
    document.body.appendChild(p);
    const dx=Math.cos(a)*d,dy=Math.sin(a)*d,g=o.gravity==null?50:o.gravity;
    const an=p.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},{transform:`translate(${dx*.8}px,${dy*.8}px) scale(1) rotate(160deg)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy+g}px) scale(.2) rotate(320deg)`,opacity:0}],{duration:(o.dur||750)*(.75+Math.random()*.4),easing:'cubic-bezier(.15,.7,.4,1)'});
    an.onfinish=()=>p.remove();}
}
function _arcShake(el,amp){if(!el||_arcCalm()||!el.animate)return;const a=amp||8;
  el.animate([0,-1,.85,-.6,.4,-.2,0].map(k=>({transform:`translateX(${k*a}px)`})),{duration:420});}
function _arcPop(el){if(!el||_arcCalm()||!el.animate)return;el.animate([{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:340});}

// ── Snake : jardin peint au canvas, serpent continu (affichage seul, les règles restent dans buildSnake) ──
function _snakeScene(canvas,W,H,C){
  const M=10,LW=W*C+M*2,LH=H*C+M*2,dpr=Math.min(window.devicePixelRatio||1,2.5),calm=_arcCalm();
  canvas.width=Math.round(LW*dpr);canvas.height=Math.round(LH*dpr);
  const ctx=canvas.getContext('2d'),bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;
  let night=null,st=null,prev=null,t0=0,dead=0,shake=0,parts=[],rings=[],texts=[];
  const rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(73);
  const px=p=>({x:M+(p.x+.5)*C,y:M+(p.y+.5)*C});
  const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.284);g.fill();};
  function ground(){
    const g=bg.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
    g.fillStyle=night?'#12301f':'#5fa83f';g.fillRect(0,0,LW,LH);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){g.fillStyle=(x+y)%2?(night?'#1d4a2c':'#96d35c'):(night?'#1a4328':'#8acb52');g.fillRect(M+x*C,M+y*C,C,C);}
    let l=g.createRadialGradient(LW*.3,LH*.2,10,LW*.5,LH*.5,LW*.75);
    l.addColorStop(0,night?'rgba(120,170,255,.16)':'rgba(255,250,190,.38)');l.addColorStop(.55,'rgba(255,255,255,0)');l.addColorStop(1,night?'rgba(0,0,0,.45)':'rgba(20,80,20,.34)');
    g.fillStyle=l;g.fillRect(M,M,W*C,H*C);
    g.lineCap='round';
    for(let i=0;i<150;i++){const x=M+4+rnd()*(W*C-8),y=M+7+rnd()*(H*C-10);g.strokeStyle=night?'rgba(130,200,140,.20)':(i%3?'rgba(52,120,36,.38)':'rgba(215,250,150,.55)');g.lineWidth=1.1;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-1,y-3,x-3,y-5);g.moveTo(x,y);g.lineTo(x+.5,y-6);g.moveTo(x,y);g.quadraticCurveTo(x+1,y-3,x+3.5,y-4.5);g.stroke();}
    for(let i=0;i<16;i++){const x=M+8+rnd()*(W*C-16),y=M+8+rnd()*(H*C-16),c=['#fff','#ffd8ec','#ffe98a','#cfe0ff'][i%4];g.globalAlpha=night?.35:.85;
      for(let k=0;k<5;k++)dot(g,x+Math.cos(k*1.257)*2.3,y+Math.sin(k*1.257)*2.3,1.7,c);dot(g,x,y,1.4,'#f2a900');g.globalAlpha=1;}
    // barrière en bois : le bord du terrain reste bien la limite
    const ombre=g.createLinearGradient(0,M,0,M+10);ombre.addColorStop(0,'rgba(0,30,0,.35)');ombre.addColorStop(1,'rgba(0,30,0,0)');g.fillStyle=ombre;g.fillRect(M,M,W*C,10);
    const bois=(x,y,w,h)=>{const d=w>h?g.createLinearGradient(0,y,0,y+h):g.createLinearGradient(x,0,x+w,0);
      d.addColorStop(0,night?'#8a623c':'#e3ab68');d.addColorStop(.5,night?'#6b4627':'#b9783d');d.addColorStop(1,night?'#43290f':'#7c4a1f');g.fillStyle=d;g.beginPath();g.roundRect(x,y,w,h,3);g.fill();};
    bois(0,1,LW,M-2);bois(0,LH-M+1,LW,M-2);bois(1,0,M-2,LH);bois(LW-M+1,0,M-2,LH);
    for(let x=0;x<=LW-M;x+=(LW-M)/8){bois(x,0,M,M+1);bois(x,LH-M-1,M,M+1);dot(g,x+M/2,M/2,1.3,'#4a2a10');dot(g,x+M/2,LH-M/2,1.3,'#4a2a10');}
    for(let y=(LH-M)/7;y<LH-M*2;y+=(LH-M)/7){bois(0,y,M+1,M);bois(LW-M-1,y,M+1,M);}
  }
  function path(t){
    const s=st.snake,n=s.length,lerp=(a,b)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
    const pts=[prev&&prev[0]?lerp(prev[0],s[0]):s[0]];
    for(let i=1;i<n;i++)pts.push(s[i]);
    if(prev&&n>1&&prev.length===n)pts.push(lerp(prev[n-1],s[n-1]));
    const P=pts.map(px),out=[P[0]];
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b.x-a.x,b.y-a.y),k=Math.ceil(d/2.6);for(let j=1;j<=k;j++)out.push({x:a.x+(b.x-a.x)*j/k,y:a.y+(b.y-a.y)*j/k});}
    return out;
  }
  function body(p){
    const L=p.length,R=i=>{const q=i/(L-1||1);return C*(q<.55?.52:.52-(q-.55)*.62);};
    const pass=(dx,dy,grow,col,mul)=>{ctx.fillStyle=col;ctx.beginPath();for(let i=L-1;i>=0;i--){const r=R(i)*(mul||1)+grow;ctx.moveTo(p[i].x+dx+r,p[i].y+dy);ctx.arc(p[i].x+dx,p[i].y+dy,r,0,6.284);}ctx.fill();};
    pass(2.5,4,0,'rgba(10,40,10,.28)');
    pass(0,0,1.4,'#2c2076');
    pass(0,0,0,'#6a55e8');
    pass(-.8,-1.2,0,'#8d7bff',.68);
    for(let i=7,k=0;i<L-2;i+=5,k++){const a=p[i-1],b=p[i+1],an=Math.atan2(b.y-a.y,b.x-a.x),r=R(i)*.62;
      ctx.save();ctx.translate(p[i].x,p[i].y);ctx.rotate(an);ctx.fillStyle=k%2?'#ffd45e':'#54409f';
      ctx.beginPath();ctx.moveTo(r*.75,0);ctx.lineTo(0,r*.82);ctx.lineTo(-r*.75,0);ctx.lineTo(0,-r*.82);ctx.fill();ctx.restore();}
    pass(-2,-2.6,0,'rgba(255,255,255,.34)',.2);
  }
  function head(h,now){
    const d=st.dir,an=Math.atan2(d.y,d.x);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(an);
    const u=C/16;ctx.scale(u,u);
    if(!dead&&!calm&&(now%1900)<360){const e=Math.sin((now%1900)/360*3.14)*8;ctx.strokeStyle='#e8335f';ctx.lineWidth=1.6;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(9+e,0);ctx.lineTo(12+e,-2.6);ctx.moveTo(9+e,0);ctx.lineTo(12+e,2.6);ctx.stroke();}
    const g=ctx.createRadialGradient(-1,-4,1,1,0,13);g.addColorStop(0,'#a99bff');g.addColorStop(.6,'#7560ee');g.addColorStop(1,'#4a35b8');
    ctx.fillStyle=g;ctx.strokeStyle='#2c2076';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(1.5,0,11,9.4,0,0,6.284);ctx.fill();ctx.stroke();
    dot(ctx,10,-2.4,.9,'#2c2076');dot(ctx,10,2.4,.9,'#2c2076');
    const blink=!calm&&(now%3400)<130;
    [-1,1].forEach(k=>{const y=k*5;
      if(dead){ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(.5,y-2.8);ctx.lineTo(6,y+2.8);ctx.moveTo(6,y-2.8);ctx.lineTo(.5,y+2.8);ctx.stroke();return;}
      dot(ctx,3,y,4.5,'#2c2076');
      if(blink){ctx.strokeStyle='#a99bff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(3,y-3);ctx.lineTo(3,y+3);ctx.stroke();return;}
      dot(ctx,3.2,y,3.6,'#fff');dot(ctx,4.6,y,2.2,'#191233');dot(ctx,5.3,y-.9,.8,'#fff');});
    ctx.restore();
  }
  function food(now){
    const f=px(st.food),u=C/16,bob=calm?0:Math.sin(now/260)*1.6;
    ctx.fillStyle='rgba(10,40,10,.3)';ctx.beginPath();ctx.ellipse(f.x+1,f.y+8*u,7*u-bob*.4,2.8*u,0,0,6.284);ctx.fill();
    ctx.save();ctx.translate(f.x,f.y-1+bob);ctx.scale(u,u);
    const pulse=calm?0:(now%1200)/1200;ctx.strokeStyle=st.foodIsQ?`rgba(255,224,110,${.9-pulse*.9})`:`rgba(255,255,255,${.8-pulse*.8})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,9+pulse*9,0,6.284);ctx.stroke();
    if(st.foodIsQ){
      const h=ctx.createRadialGradient(0,0,2,0,0,17);h.addColorStop(0,'rgba(255,230,120,.95)');h.addColorStop(1,'rgba(255,200,50,0)');ctx.fillStyle=h;ctx.fillRect(-17,-17,34,34);
      const g=ctx.createRadialGradient(-3,-4,1,0,0,10);g.addColorStop(0,'#fff6bd');g.addColorStop(.5,'#ffc933');g.addColorStop(1,'#d98600');
      ctx.fillStyle=g;ctx.strokeStyle='#8a5200';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(0,0,9,0,6.284);ctx.fill();ctx.stroke();
      ctx.fillStyle='#5a3300';ctx.font='900 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,1);
    }else{
      const g=ctx.createRadialGradient(-3,-3,1,0,1,11);g.addColorStop(0,'#ff9a86');g.addColorStop(.4,'#ef3340');g.addColorStop(1,'#a50d24');
      ctx.fillStyle=g;ctx.strokeStyle='#6d0717';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-5);ctx.bezierCurveTo(12,-11,12,9,3,9);ctx.quadraticCurveTo(0,7,-3,9);ctx.bezierCurveTo(-12,9,-12,-11,0,-5);ctx.fill();ctx.stroke();
      ctx.strokeStyle='#5b3410';ctx.lineWidth=1.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-5);ctx.quadraticCurveTo(0,-9,2,-11);ctx.stroke();
      ctx.fillStyle='#3f9d2f';ctx.beginPath();ctx.ellipse(5,-9,4.5,2.4,-.5,0,6.284);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(-4,-2,1.8,3,.6,0,6.284);ctx.fill();
    }
    ctx.restore();
  }
  function frame(now){
    if(!st||!canvas.isConnected)return;
    const n=document.body.classList.contains('night');if(n!==night){night=n;ground();}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(shake>.3&&!calm){ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.88;}
    if(night&&!calm)for(let i=0;i<9;i++){const x=M+((i*83+now/70*(i%3+1)/2)%(W*C)),y=M+(i*61%(H*C))+Math.sin(now/700+i)*9,a=.35+.35*Math.sin(now/300+i*2);dot(ctx,x,y,3.5,`rgba(230,255,140,${a*.3})`);dot(ctx,x,y,1.2,`rgba(245,255,190,${a})`);}
    food(now);
    const t=calm?1:Math.min(1,(now-t0)/st.ms),p=path(t);
    body(p);head(p[0],now);
    if(dead&&!calm)for(let i=0;i<3;i++){const a=now/180+i*2.09;ctx.fillStyle='#ffd45e';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText('✦',p[0].x+Math.cos(a)*13,p[0].y-11+Math.sin(a)*4);}
    rings=rings.filter(r=>now-r.t<420);rings.forEach(r=>{const k=(now-r.t)/420;ctx.strokeStyle=r.c;ctx.globalAlpha=1-k;ctx.lineWidth=3*(1-k)+.5;ctx.beginPath();ctx.arc(r.x,r.y,6+k*30,0,6.284);ctx.stroke();});ctx.globalAlpha=1;
    parts=parts.filter(q=>q.l>0);parts.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.09;q.a+=q.va;q.l-=.025;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.globalAlpha=Math.max(0,Math.min(1,q.l*1.6));ctx.fillStyle=q.c;ctx.beginPath();ctx.ellipse(0,0,q.s,q.s*.55,0,0,6.284);ctx.fill();ctx.restore();});ctx.globalAlpha=1;
    texts=texts.filter(q=>now-q.t<800);texts.forEach(q=>{const k=(now-q.t)/800;ctx.globalAlpha=1-k*k;ctx.font='900 16px sans-serif';ctx.textAlign='center';ctx.lineWidth=3.5;ctx.strokeStyle='#24330f';ctx.strokeText(q.s,q.x,q.y-10-k*24);ctx.fillStyle=q.c;ctx.fillText(q.s,q.x,q.y-10-k*24);});ctx.globalAlpha=1;
  }
  function burst(cell,cols,n){const c=px(cell);if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.284,v=1+Math.random()*2.6;parts.push({x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,a,va:(Math.random()-.5)*.4,s:2+Math.random()*3,l:.7+Math.random()*.4,c:cols[i%cols.length]});}}
  _arcRaf(frame);
  return {
    // nouvel état ; « avance » = le serpent vient de faire un pas (on glisse depuis l'ancienne position)
    set(snake,dir,f,foodIsQ,ms,avance){prev=avance&&st?st.snake:null;st={snake:snake.map(s=>({x:s.x,y:s.y})),dir:{...dir},food:{...f},foodIsQ,ms};t0=performance.now();frame(t0);},
    miam(cell,pts,quiz){const c=px(cell),t=performance.now();burst(cell,quiz?['#ffd45e','#fff3b0','#ff9f1c']:['#ef3340','#ff9a86','#7fce45','#fff'],18);rings.push({x:c.x,y:c.y,t,c:quiz?'#ffe066':'#fff'});if(pts)texts.push({x:c.x,y:c.y,t,s:'+'+pts,c:'#fff36b'});},
    rate(cell){const c=px(cell);burst(cell,['#8d7bff','#ff5c6c','#54409f'],14);rings.push({x:c.x,y:c.y,t:performance.now(),c:'#ff3b4e'});shake=calm?0:9;},
    die(cell){dead=1;prev=null;shake=calm?0:13;burst(cell,['#8cd04f','#4f9a35','#ffd45e','#8d7bff'],26);}
  };
}

// ════════════════════════════════════════════
// GAME 8 — SNAKE QCM
// ════════════════════════════════════════════
function buildSnake(){
  const W=22,H=20,CELL=16;
  const CW=W*CELL,CH=H*CELL;
  const inner=document.getElementById('game-inner');
  inner.innerHTML=`
    <div id="sn-wrap" class="g-board" style="width:${CW+20}px;position:relative">
      <canvas id="snake-canvas" width="${CW}" height="${CH}" style="display:block;width:100%;height:auto"></canvas>
      <div class="snake-q" id="snake-q" style="display:none;position:absolute;left:8px;right:8px;top:50%;transform:translateY(-50%);margin:0;z-index:4;box-shadow:0 8px 30px rgba(0,0,0,.35)"></div>
    </div>
    <p class="g-help">Touche le haut, le bas, la gauche ou la droite du terrain pour tourner (ou glisse le doigt).</p>`;
  const canvas=document.getElementById('snake-canvas');const scene=_snakeScene(canvas,W,H,CELL);
  let snake=[{x:5,y:10},{x:4,y:10},{x:3,y:10}],dir={x:1,y:0},nextDir={x:1,y:0};
  let food={x:16,y:10},score=0,loop,paused=false;
  let curQ=null,foodIsQ=false;
  const QUESTIONS=_melange(_quizClasse()||QUIZ_DATA);let qIdx=0;   // questions de la classe de l'enfant
  const age=P()?P().age:9;
  let vitesse=age<8?280:age<11?220:190,pommes=0;   // plus lent pour les petits, puis accélère doucement
  function getQ(){return QUESTIONS[qIdx%QUESTIONS.length];}
  function placeFood(){do{food={x:Math.floor(Math.random()*(W-2))+1,y:Math.floor(Math.random()*(H-2))+1};}while(snake.some(s=>s.x===food.x&&s.y===food.y));foodIsQ=Math.random()>.4;}
  function draw(avance){scene.set(snake,dir,food,foodIsQ,vitesse,avance);}
  function step(){
    if(paused)return;
    dir={...nextDir};const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(head.x<0||head.x>=W||head.y<0||head.y>=H||snake.some(s=>s.x===head.x&&s.y===head.y)){clearInterval(loop);scene.die(snake[0]);sndKO();_gTimeout(()=>endGame(score),750);return;}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){
      pommes++;
      if(pommes%3===0&&vitesse>120){vitesse=Math.max(120,vitesse-5);clearInterval(loop);loop=_gInterval(step,vitesse);}
      if(foodIsQ){paused=true;scene.miam(head,0,true);showSnakeQ();}
      else{score+=5;updateGameScore(score);scene.miam(head,5);placeFood();}
    } else {snake.pop();}
    draw(true);
  }
  function showSnakeQ(){
    curQ=getQ();qIdx++;
    const qDiv=document.getElementById('snake-q');qDiv.style.display='block';
    const ch=_melange(curQ.c);
    qDiv.innerHTML=`<p>${curQ.q}</p><div class="snake-choices">${ch.map((c,i)=>`<button class="snake-choice" onclick="snAns(${i})">${c}</button>`).join('')}</div>`;
    window.snAns=function(i){
      const v=ch[i];
      if(v===curQ.a){sndOK();score+=15;updateGameScore(score);scene.miam(snake[0],15,true);placeFood();}else{sndKO();scene.rate(snake[0]);if(snake.length>1)snake.pop();placeFood();}
      qDiv.style.display='none';paused=false;draw();
    };
  }
  window.snDir=function(x,y){if(dir.x===-x&&dir.y===-y)return;nextDir={x,y};};
  const D={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
  _gPad(document.getElementById('sn-wrap'),{center:false,swipe:true,on:z=>{if(D[z])snDir(...D[z]);}});
  window._gKeyFn=e=>{const m={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];if(!m)return false;snDir(...D[m]);};
  placeFood();draw();loop=_gInterval(step,vitesse);
  document.getElementById('game-timer-disp').style.display='none';
}

// ── Blocs Sensei : briques en volume et effets (affichage seul) ──
function _blocShade(hex,k){const n=parseInt(hex.slice(1),16);const f=v=>Math.round(k>0?v+(255-v)*k:v*(1+k));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;}
function _blocSprite(col,g,dpr){
  const c=document.createElement('canvas');c.width=c.height=Math.max(1,Math.round(g*dpr));const x=c.getContext('2d');x.scale(c.width/g,c.width/g);
  const r=Math.max(2,g*.2),b=Math.max(2,g*.17);
  x.fillStyle=_blocShade(col,-.55);x.beginPath();x.roundRect(.5,.5,g-1,g-1,r);x.fill();
  const face=(pts,fill)=>{x.fillStyle=fill;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill();};
  x.save();x.beginPath();x.roundRect(1.2,1.2,g-2.4,g-2.4,r*.85);x.clip();
  face([[0,0],[g,0],[g-b,b],[b,b]],_blocShade(col,.62));face([[0,0],[b,b],[b,g-b],[0,g]],_blocShade(col,.28));
  face([[g,0],[g,g],[g-b,g-b],[g-b,b]],_blocShade(col,-.18));face([[0,g],[b,g-b],[g-b,g-b],[g,g]],_blocShade(col,-.38));
  const gr=x.createLinearGradient(b,b,g-b,g-b);gr.addColorStop(0,_blocShade(col,.3));gr.addColorStop(.55,col);gr.addColorStop(1,_blocShade(col,-.14));
  x.fillStyle=gr;x.fillRect(b,b,g-b*2,g-b*2);
  x.fillStyle='rgba(255,255,255,.38)';x.beginPath();x.moveTo(b,b);x.lineTo(g*.66,b);x.quadraticCurveTo(g*.45,g*.42,b,g*.56);x.closePath();x.fill();
  x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(b+g*.11,b+g*.1,g*.06,0,6.3);x.fill();x.restore();
  return c;
}
// ════════════════════════════════════════════
// GAME 13 — BLOCS SENSEI (blocs qui tombent ; pas « Tetris », marque déposée)
// Centre = tourner · gauche/droite = déplacer · bas = descendre vite · haut = chute directe
// Toutes les 4 lignes : une petite question bonus.
// ════════════════════════════════════════════
function buildBlocs(){
  const COLS=10,ROWS=18;
  const inner=document.getElementById('game-inner');
  const availW=Math.max(200,Math.min((inner.clientWidth||340)-36,420));
  const availH=Math.max(252,window.innerHeight-356);
  const CELL=Math.max(14,Math.floor(Math.min(availW/COLS,availH/ROWS)));
  const BW=COLS*CELL,BH=ROWS*CELL;
  inner.innerHTML=`
    <div class="blocs-hud">
      <div><b id="bl-lines">0</b><span>lignes</span></div>
      <div><b id="bl-level">1</b><span>niveau</span></div>
      <div class="blocs-next"><canvas id="bl-next" width="128" height="88" style="width:64px;height:44px"></canvas><span>suivant</span></div>
      <button type="button" id="bl-pause" onclick="blPause()" aria-label="Pause">⏸</button>
    </div>
    <div class="bl-cab" id="bl-cab"><div id="bl-wrap" class="g-board" style="width:${BW}px;position:relative"><canvas id="bl-canvas" width="${BW}" height="${BH}" style="display:block;width:100%;height:auto"></canvas>
      <div class="snake-q" id="bl-q" style="display:none;position:absolute;left:8px;right:8px;top:50%;transform:translateY(-50%);margin:0;z-index:4;box-shadow:0 8px 30px rgba(0,0,0,.35)"></div></div></div>
    <p class="g-help">Rond du milieu ou haut : tourner · côtés : déplacer · bas : descendre · glisse vers le bas : tout en bas</p>`;
  const cv=document.getElementById('bl-canvas'),ctx=cv.getContext('2d');
  const nx=document.getElementById('bl-next').getContext('2d');nx.scale(2,2);
  const dpr=Math.min(window.devicePixelRatio||1,2.5),calm=_arcCalm(),cab=document.getElementById('bl-cab');
  cv.width=Math.round(BW*dpr);cv.height=Math.round(BH*dpr);
  const SH={I:[[0,0],[1,0],[2,0],[3,0]],O:[[0,0],[1,0],[0,1],[1,1]],T:[[0,0],[1,0],[2,0],[1,1]],
    S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
  const COL={I:'#3ABEF9',O:'#FFD166',T:'#9B5DE5',S:'#06D6A0',Z:'#FF5C8A',J:'#3A86FF',L:'#FF9F1C'};
  const grid=Array.from({length:ROWS},()=>Array(COLS).fill(null));
  const SPR={},SPN={};Object.values(COL).forEach(c=>{SPR[c]=_blocSprite(c,CELL,dpr);SPN[c]=_blocSprite(c,11,2);});
  let dirty=true,parts=[],flash=[],fall=null,trail=null,locked=null,overAt=0,texts=[];
  const age=(P()&&P().age)||8;
  let score=0,lines=0,level=1,paused=false,over=false,bag=[];
  function rnd(){if(!bag.length)bag=Object.keys(SH).sort(()=>Math.random()-.5);return bag.pop();}
  function mk(t){return{t,c:SH[t].map(p=>[...p]),x:3,y:0};}
  let cur=mk(rnd()),nxt=mk(rnd());
  function fits(c,dx,dy){return c.every(([x,y])=>{const X=x+dx,Y=y+dy;return X>=0&&X<COLS&&Y<ROWS&&(Y<0||!grid[Y][X]);});}
  function rotate(){
    if(cur.t==='O')return;
    const cx=cur.c[1][0],cy=cur.c[1][1];
    const r=cur.c.map(([x,y])=>[cx-(y-cy),cy+(x-cx)]);
    for(const k of [0,-1,1,-2,2]){if(fits(r,cur.x+k,cur.y)){cur.c=r;cur.x+=k;sndTapSafe();return;}}
  }
  function sndTapSafe(){try{if(typeof sndTap==='function')sndTap();}catch(e){}}
  function move(dx){if(fits(cur.c,cur.x+dx,cur.y))cur.x+=dx;}
  function down(){if(fits(cur.c,cur.x,cur.y+1)){cur.y++;return true;}lock();return false;}
  function drop(){let n=0;while(fits(cur.c,cur.x,cur.y+1)){cur.y++;n++;}score+=Math.floor(n/2);
    if(n&&!calm){trail={t:performance.now(),n,col:COL[cur.t],c:cur.c.map(([x,y])=>[x+cur.x,y+cur.y])};cab.animate([0,5,-2,0].map(k=>({transform:`translateY(${k}px)`})),{duration:220});}
    lock();}
  function lock(){
    cur.c.forEach(([x,y])=>{const Y=y+cur.y;if(Y>=0)grid[Y][x+cur.x]=COL[cur.t];});
    let cleared=0;const now=performance.now();
    locked={t:now,c:cur.c.map(([x,y])=>[x+cur.x,y+cur.y])};
    const pleines=grid.map((r,y)=>r.every(Boolean)?y:-1).filter(y=>y>=0);
    if(pleines.length)celebre(pleines,now);
    for(let y=ROWS-1;y>=0;y--){if(grid[y].every(Boolean)){grid.splice(y,1);grid.unshift(Array(COLS).fill(null));cleared++;y++;}}
    if(cleared){locked=null;
      score+=[0,10,30,60,100][cleared]*level;const before=lines;lines+=cleared;
      level=1+Math.floor(lines/8);sndOK();
      document.getElementById('bl-lines').textContent=lines;document.getElementById('bl-level').textContent=level;
      restart();
      if(Math.floor(lines/4)>Math.floor(before/4))askQ();
    }
    updateGameScore(score);
    cur=nxt;cur.x=3;cur.y=0;nxt=mk(rnd());drawNext();
    if(!fits(cur.c,cur.x,cur.y)){over=true;overAt=performance.now();_arcShake(cab,10);clearInterval(loop);draw();_gTimeout(()=>endGame(score),600);}
  }
  const QS=_melange(_quizClasse()||QUIZ_DATA);let qi=0;   // questions de la classe de l'enfant
  function askQ(){
    paused=true;const q=QS[qi++%QS.length];const d=document.getElementById('bl-q');d.style.display='block';
    const ch=_melange(q.c);
    d.innerHTML=`<p>⭐ Question bonus : ${q.q}</p><div class="snake-choices">${ch.map((c,i)=>`<button class="snake-choice" onclick="blAns(${i})">${c}</button>`).join('')}</div>`;
    window.blAns=function(i){if(ch[i]===q.a){sndOK();score+=20;updateGameScore(score);}else sndKO();d.style.display='none';paused=false;};
  }
  window.blPause=function(){if(over||document.getElementById('bl-q').style.display==='block')return;paused=!paused;const b=document.getElementById('bl-pause');if(b)b.textContent=paused?'▶️':'⏸';};
  // lignes complètes : éclair, étincelles, puis le tas du dessus retombe
  function celebre(rows,now){
    const off=Array(ROWS).fill(0);let ny=ROWS-1;
    for(let y=ROWS-1;y>=0;y--){if(rows.includes(y))continue;off[ny]=ny-y;ny--;}
    flash=rows.map(y=>({y,t:now}));
    if(!calm){fall={t:now,off};
      rows.forEach(y=>grid[y].forEach((c,x)=>{for(let i=0;i<3;i++)parts.push({x:(x+.5)*CELL,y:(y+.5)*CELL,vx:(Math.random()-.5)*7,vy:-Math.random()*5-1,a:Math.random()*6,va:(Math.random()-.5)*.5,s:CELL*(.14+Math.random()*.24),l:.8+Math.random()*.4,c});}));
      _arcShake(cab,rows.length*4);}
    texts.push({t:now,y:(rows[0]+.5)*CELL,s:'+'+[0,10,30,60,100][rows.length]*level,big:rows.length});
    cab.classList.remove('boom');void cab.offsetWidth;cab.classList.add('boom');
  }
  function paint(now){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const bgr=ctx.createLinearGradient(0,0,0,BH);bgr.addColorStop(0,'#0a0620');bgr.addColorStop(.6,'#17093a');bgr.addColorStop(1,'#2a0f55');
    ctx.fillStyle=bgr;ctx.fillRect(0,0,BW,BH);
    for(let x=0;x<COLS;x+=2){ctx.fillStyle='rgba(150,120,255,.055)';ctx.fillRect(x*CELL,0,CELL,BH);}
    ctx.fillStyle='rgba(190,170,255,.2)';for(let x=1;x<COLS;x++)for(let y=1;y<ROWS;y++)ctx.fillRect(x*CELL-.75,y*CELL-.75,1.5,1.5);
    let dy=()=>0;
    if(fall){const k=Math.min(1,Math.max(0,(now-fall.t-140)/240));if(k>=1)fall=null;else dy=y=>-fall.off[y]*CELL*(1-k*k);}
    grid.forEach((row,y)=>row.forEach((c,x)=>{if(!c)return;
      ctx.drawImage(SPR[c],x*CELL,y*CELL+dy(y),CELL,CELL);
      if(over){const k=(now-overAt)/450;if(calm||(ROWS-y)/ROWS<k){ctx.fillStyle='rgba(20,12,50,.6)';ctx.fillRect(x*CELL,y*CELL,CELL,CELL);}}}));
    if(!over){
      let gy=cur.y;while(fits(cur.c,cur.x,gy+1))gy++;
      // colonne lumineuse + silhouette d'arrivée
      const col=COL[cur.t],xs=cur.c.map(q=>q[0]+cur.x),x0=Math.min(...xs),x1=Math.max(...xs)+1;
      const beam=ctx.createLinearGradient(0,cur.y*CELL,0,(gy+2)*CELL);beam.addColorStop(0,'rgba(255,255,255,0)');beam.addColorStop(1,'rgba(255,255,255,.09)');
      ctx.fillStyle=beam;ctx.fillRect(x0*CELL,cur.y*CELL,(x1-x0)*CELL,(gy-cur.y+2)*CELL);
      cur.c.forEach(([x,y])=>{if(y+gy>=0){ctx.fillStyle=col;ctx.globalAlpha=.16;ctx.beginPath();ctx.roundRect((x+cur.x)*CELL+1.5,(y+gy)*CELL+1.5,CELL-3,CELL-3,CELL*.2);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=1;}});
      ctx.save();ctx.shadowColor=col;ctx.shadowBlur=CELL*.8*dpr;
      cur.c.forEach(([x,y])=>{if(y+cur.y>=0){ctx.fillStyle=col;ctx.fillRect((x+cur.x)*CELL+2,(y+cur.y)*CELL+2,CELL-4,CELL-4);}});ctx.restore();
      cur.c.forEach(([x,y])=>{if(y+cur.y>=0)ctx.drawImage(SPR[col],(x+cur.x)*CELL,(y+cur.y)*CELL,CELL,CELL);});
    }
    if(trail){const k=(now-trail.t)/220;if(k>=1)trail=null;else trail.c.forEach(([x,y])=>{const h=Math.min(trail.n,8)*CELL,g=ctx.createLinearGradient(0,y*CELL-h,0,y*CELL);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,trail.col);ctx.globalAlpha=.6*(1-k);ctx.fillStyle=g;ctx.fillRect(x*CELL+3,y*CELL-h,CELL-6,h);ctx.globalAlpha=1;});}
    if(locked){const k=(now-locked.t)/180;if(k>=1||calm)locked=null;else{ctx.fillStyle=`rgba(255,255,255,${.7*(1-k)})`;locked.c.forEach(([x,y])=>ctx.fillRect(x*CELL+1,y*CELL+1,CELL-2,CELL-2));}}
    flash=flash.filter(f=>now-f.t<280);
    flash.forEach(f=>{const k=(now-f.t)/280,h=CELL*(1-k),g=ctx.createLinearGradient(0,0,BW,0);g.addColorStop(0,'rgba(90,240,255,0)');g.addColorStop(.5,'#fff');g.addColorStop(1,'rgba(255,90,210,0)');
      ctx.globalAlpha=1-k*k;ctx.fillStyle=g;ctx.fillRect(0,f.y*CELL+(CELL-h)/2,BW,h);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(0,f.y*CELL,BW,CELL);ctx.globalAlpha=1;});
    parts=parts.filter(q=>q.l>0);parts.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.28;q.a+=q.va;q.l-=.022;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.globalAlpha=Math.max(0,Math.min(1,q.l*1.5));ctx.drawImage(SPR[q.c],-q.s/2,-q.s/2,q.s,q.s);ctx.restore();});ctx.globalAlpha=1;
    texts=texts.filter(q=>now-q.t<900);texts.forEach(q=>{const k=(now-q.t)/900;ctx.globalAlpha=1-k*k*k;ctx.font=`900 ${18+q.big*4}px sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#3b1178';ctx.strokeText(q.s,BW/2,q.y-k*40);ctx.fillStyle=q.big>2?'#ffe45e':'#fff';ctx.fillText(q.s,BW/2,q.y-k*40);});ctx.globalAlpha=1;
  }
  function draw(){dirty=true;}
  function drawNext(){nx.clearRect(0,0,64,44);const xs=nxt.c.map(p=>p[0]),ys=nxt.c.map(p=>p[1]);
    const ox=(64/11-(Math.max(...xs)+1))/2,oy=(44/11-(Math.max(...ys)+1))/2;
    nxt.c.forEach(([x,y])=>nx.drawImage(SPN[COL[nxt.t]],(x+ox)*11,(y+oy)*11,11,11));}
  function tick(){if(paused||over)return;down();draw();}
  let loop;
  function speed(){const base=age<7?950:age<11?800:650;return Math.max(140,base-(level-1)*70);}
  function restart(){if(loop)clearInterval(loop);loop=_gInterval(tick,speed());}
  function act(z){if(paused||over)return;
    if(z==='m'||z==='u')rotate();else if(z==='l')move(-1);else if(z==='r')move(1);else if(z==='d')down();else if(z==='drop')drop();
    draw();}
  // haut = tourner (comme au clavier) ; la chute directe seulement en glissant le doigt vers le bas
  _gPad(document.getElementById('bl-wrap'),{center:true,repeat:['l','r','d'],swipe:true,onSwipe:z=>act(z==='d'?'drop':z),on:act});
  window._gKeyFn=e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'d',ArrowUp:'m',' ':'drop'}[e.key];if(!m)return false;act(m);};
  drawNext();restart();paint(performance.now());
  _arcRaf(now=>{if(dirty||parts.length||flash.length||fall||trail||locked||texts.length||(over&&now-overAt<600)){dirty=false;paint(now);}});
  document.getElementById('game-timer-disp').style.display='none';
}

// ════════════════════════════════════════════
// GAME 9 — MAGIC SORT
// ════════════════════════════════════════════
const SORT_DATA=[
  {title:'Trie par taille croissante',buckets:['Petit','Moyen','Grand'],
   items:[{t:'Fourmi',b:'Petit'},{t:'Chien',b:'Moyen'},{t:'Éléphant',b:'Grand'},{t:'Souris',b:'Petit'},{t:'Cheval',b:'Grand'},{t:'Chat',b:'Moyen'},{t:'Coccinelle',b:'Petit'},{t:'Vache',b:'Grand'}]},
  {title:'Trie par catégorie',buckets:['Fruit','Légume','Céréale'],
   items:[{t:'Pomme',b:'Fruit'},{t:'Carotte',b:'Légume'},{t:'Blé',b:'Céréale'},{t:'Poire',b:'Fruit'},{t:'Patate',b:'Légume'},{t:'Riz',b:'Céréale'},{t:'Raisin',b:'Fruit'},{t:'Maïs',b:'Céréale'}]},
  {title:'Trie chaud / froid',buckets:['Chaud','Froid'],
   items:[{t:'Soleil',b:'Chaud'},{t:'Glace',b:'Froid'},{t:'Feu',b:'Chaud'},{t:'Neige',b:'Froid'},{t:'Lave',b:'Chaud'},{t:'Banquise',b:'Froid'},{t:'Sauna',b:'Chaud'},{t:'Congélateur',b:'Froid'}]},
];
// ════════════════════════════════════════════
// MAGIC SORT — Water Sort Bottle Game
// Trie les liquides colorés pour remplir
// chaque bouteille d'une seule couleur !
// ════════════════════════════════════════════
const WS_COLORS=[
  {id:0,hex:'#FF6B6B',name:'Rouge'},
  {id:1,hex:'#FF9F1C',name:'Orange'},
  {id:2,hex:'#FFD166',name:'Jaune'},
  {id:3,hex:'#06D6A0',name:'Vert'},
  {id:4,hex:'#6C63FF',name:'Violet'},
  {id:5,hex:'#4FC3F7',name:'Bleu'},
  {id:6,hex:'#F48FB1',name:'Rose'},
  {id:7,hex:'#A5D6A7',name:'Menthe'},
];
const WS_TUBE_SIZE=4; // layers per bottle
function buildSort(){
  const inner=document.getElementById('game-inner');
  document.getElementById('game-timer-disp').style.display='none';

  const age=P()?P().age:8;
  const numColors=age<7?4:age<10?5:age<13?6:7;
  const numEmpty=2; // toujours 2 tubes vides pour manœuvrer

  function makeBottles(){
    let pool=[];
    for(let c=0;c<numColors;c++)
      for(let l=0;l<WS_TUBE_SIZE;l++) pool.push(c);
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    let b=[];
    for(let k=0;k<numColors;k++) b.push(pool.slice(k*WS_TUBE_SIZE,(k+1)*WS_TUBE_SIZE));
    for(let e=0;e<numEmpty;e++) b.push([]);
    // Reroll if any bottle is already complete (too easy start)
    if(b.some(bt=>bt.length===WS_TUBE_SIZE&&bt.every(c=>c===bt[0]))) return makeBottles();
    return b;
  }
  let bottles=makeBottles();
  let selected=null,moves=0,score=0,historique=[];
  let verse=null;   // dernier versement, pour l'animer après le rendu
  const SYMB=['●','▲','■','★','♥','◆','✿','☾'];   // un symbole par couleur (daltonisme)

  function topColor(b){const bt=bottles[b];return bt.length?bt[bt.length-1]:null;}
  function canPour(from,to){
    if(from===to||!bottles[from].length)return false;
    if(bottles[to].length>=WS_TUBE_SIZE)return false;
    if(!bottles[to].length)return true;
    return topColor(from)===topColor(to);
  }
  function isDone(bt){return bt.length===WS_TUBE_SIZE&&bt.every(c=>c===bt[0]);}
  function checkWin(){return bottles.every(bt=>bt.length===0||isDone(bt));}
  // Vérifie si le puzzle est bloqué (aucun mouvement possible)
  function isStuck(){
    for(let f=0;f<bottles.length;f++){
      for(let t=0;t<bottles.length;t++){
        if(canPour(f,t))return false;
      }
    }
    return true;
  }

  function render(){
    const tubeH=window.innerHeight<700?108:140;   // petits écrans : fioles plus courtes
    const layerH=Math.floor(tubeH/WS_TUBE_SIZE);
    const totalBottles=bottles.length;
    // Disposition : 2 rangées si beaucoup de bouteilles
    const perRow=totalBottles<=6?totalBottles:Math.ceil(totalBottles/2);
    const stuck=isStuck()&&!checkWin();

    let html=`<div class="ws-wrap">
      <div class="ws-info" style="margin-bottom:6px">
        💧 Remplis chaque tube d'une seule couleur !
        ${stuck?'<br><b style="color:var(--c)">⚠️ Bloqué — mélange relancé !</b>':''}
        <br><b>Coups : ${moves}</b>
        <span style="display:inline-flex;gap:8px;margin-left:8px;vertical-align:middle">
        <button class="ws-btn" onclick="wsAnnuler()" ${historique.length?'':'disabled'} aria-label="Annuler le dernier coup">↩️ Annuler</button>
        <button class="ws-btn" onclick="wsReset()">🔄 Relancer</button></span>
      </div>
      <div class="ws-bottles" style="flex-wrap:wrap;gap:8px;justify-content:center;max-width:100%">`;

    bottles.forEach((bt,bi)=>{
      const isSel=(selected===bi);
      const done=isDone(bt);
      const doneColor=done?WS_COLORS[bt[0]%WS_COLORS.length].hex:'transparent';
      html+=`<div class="ws-bottle${isSel?' selected':''}${done?' done':''}${done&&verse&&verse.to===bi?' neuf':''}" data-i="${bi}" onclick="wsTap(${bi})" style="width:42px">
        <div class="ws-fiole"><div class="ws-cap"></div>
        <div class="ws-tube" style="height:${tubeH}px;${done?'box-shadow:0 0 16px 4px '+doneColor+'88;border-color:'+doneColor:''}">`;
      const emptyLayers=WS_TUBE_SIZE-bt.length;
      for(let e=0;e<emptyLayers;e++){
        html+=`<div style="flex:0 0 ${layerH}px;background:rgba(200,200,255,0.06)"></div>`;
      }
      const layers=[...bt].reverse();
      layers.forEach((c,li)=>{
        const col=WS_COLORS[c%WS_COLORS.length];
        const isTop=(li===0);
        html+=`<div class="ws-liq${isTop?' top':''}" style="flex:0 0 ${layerH}px;--c:${col.hex}">${SYMB[c%SYMB.length]}</div>`;
      });
      html+=`</div></div>`;
      html+=`<div class="ws-bottle-label">${done?'✅':''}</div>`;
      html+=`</div>`;
    });

    html+=`</div></div>`;
    inner.innerHTML=html;
    if(verse){animeVersement(verse);verse=null;}

    window.wsReset=function(){bottles=makeBottles();selected=null;moves=0;score=0;historique=[];render();};
    window.wsAnnuler=function(){if(!historique.length)return;bottles=historique.pop();moves=Math.max(0,moves-1);selected=null;sndTap();render();};
    window.wsTap=function(bi){
      if(checkWin())return;
      if(selected===null){
        if(!bottles[bi].length){toast('🫙 Tube vide — choisis un autre !');return;}
        if(isDone(bottles[bi])){toast('✅ Déjà complet !');return;}
        selected=bi;render();
      } else if(selected===bi){
        selected=null;render();
      } else {
        if(canPour(selected,bi)){
          historique.push(bottles.map(b=>[...b]));if(historique.length>30)historique.shift();
          const tc=topColor(selected);
          let poured=0;
          while(bottles[selected].length&&topColor(selected)===tc&&bottles[bi].length<WS_TUBE_SIZE){
            bottles[bi].push(bottles[selected].pop());poured++;
          }
          moves++;sndOK();   // pendant la partie, on ne compte que les coups
          verse={from:selected,to:bi,n:poured,color:WS_COLORS[tc%WS_COLORS.length].hex};
          selected=null;
          _gTimeout(()=>{
            render();
            if(checkWin()){
              const fs=Math.max(20,300-moves*5);updateGameScore(fs);
              if(window.PFX)_gTimeout(()=>PFX.vague(inner.querySelectorAll('.ws-bottle.done'),{n:10,dist:50,colors:['#FFD166','#FFF3C4','#9CF6FF']},90),500);
              _gTimeout(()=>endGame(fs,300),window.PFX&&!PFX.calme()?1600:700);
            } else if(isStuck()){
              // Relance auto si bloqué
              _gTimeout(()=>{bottles=makeBottles();selected=null;moves=0;historique=[];render();toast('🔄 Puzzle relancé — tu étais bloqué !');},1200);
            }
          },90);
        } else {
          sndKO();selected=null;render();
          if(window.PFX)PFX.shake(inner.querySelector('.ws-bottle[data-i="'+bi+'"]'));
          toast('❌ Couleurs incompatibles ou tube plein');
        }
      }
    };
  }
  // la fiole source se penche au-dessus de la fiole visée, le filet coule, le niveau monte
  function animeVersement(v){
    if(!window.PFX||PFX.calme())return;
    const src=inner.querySelector('.ws-bottle[data-i="'+v.from+'"]'),dst=inner.querySelector('.ws-bottle[data-i="'+v.to+'"]');
    if(!src||!dst||!src.animate)return;
    const a=src.getBoundingClientRect(),b=dst.getBoundingClientRect(),s=a.left<=b.left?1:-1;
    const dx=b.left-a.left-s*30,dy=b.top-a.top-34,pose='translate('+dx+'px,'+dy+'px) rotate('+(s*68)+'deg)';
    src.style.zIndex=5;
    PFX.anim(src.querySelector('.ws-fiole'),[{transform:'none'},{transform:pose,offset:.32},{transform:pose,offset:.72},{transform:'none'}],{duration:760,easing:'ease-in-out'});
    const liq=[...dst.querySelectorAll('.ws-liq')].slice(0,v.n);
    liq.forEach((l,i)=>PFX.anim(l,[{transform:'scaleY(0)',opacity:0},{transform:'scaleY(.05)',opacity:1,offset:.05},{transform:'scaleY(1)',opacity:1}],{duration:300,delay:250+(liq.length-1-i)*70,fill:'backwards'}));
    const tube=dst.querySelector('.ws-tube').getBoundingClientRect();
    const filet=document.createElement('i');filet.className='ws-stream';filet.setAttribute('aria-hidden','true');
    const bas=tube.bottom-(tube.height/WS_TUBE_SIZE)*(bottles[v.to].length-v.n)-4;
    filet.style.cssText='left:'+(tube.left+tube.width/2)+'px;top:'+(tube.top-24)+'px;height:'+(bas-tube.top+24)+'px;background:'+v.color;
    document.getElementById('scr-game').appendChild(filet);
    const an=filet.animate([{transform:'scaleY(0)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.3},{transform:'scaleY(1)',opacity:1,offset:.75},{transform:'scaleY(1) scaleX(.1)',opacity:0}],{duration:360,delay:220,fill:'both'});
    an.onfinish=an.oncancel=()=>filet.remove();
    _gTimeout(()=>{if(dst.isConnected)PFX.burst(dst.querySelector('.ws-cap'),{n:dst.classList.contains('done')?16:6,dist:dst.classList.contains('done')?58:26,colors:[v.color,'#fff'],size:8});},560);
  }
  render();
}

// ════════════════════════════════════════════
// GAME 10 — PUZZLE COULISSANT (TAQUIN)
// ════════════════════════════════════════════
function buildTaquin(){
  const age=P()?P().age:9;
  const N=age<9?3:4;const total=N*N;   // 3×3 pour les plus jeunes
  let board=Array.from({length:total-1},(_, i)=>i+1);board.push(0);
  // Shuffle
  for(let i=0;i<200;i++){
    const z=board.indexOf(0);const moves=[];
    if(z-N>=0)moves.push(z-N);if(z+N<total)moves.push(z+N);
    if(z%N>0)moves.push(z-1);if(z%N<N-1)moves.push(z+1);
    const pick=moves[Math.floor(Math.random()*moves.length)];
    [board[z],board[pick]]=[board[pick],board[z]];
  }
  let moves=0;let score=0,fini=false;
  const inner=document.getElementById('game-inner');
  const pic=window.PLATEAU_PAYSAGE?PLATEAU_PAYSAGE():'none';
  // chaque tuile porte son morceau du tableau (il se reconstitue quand l'ordre est bon)
  const morceau=v=>`background-size:${N*100}% ${N*100}%;background-position:${((v-1)%N)*100/(N-1)}% ${Math.floor((v-1)/N)*100/(N-1)}%`;
  function isWin(){return board.every((v,i)=>v===(i<total-1?i+1:0));}
  function render(){
    inner.innerHTML=`<div class="taquin-wrap">
      <p style="font-size:12px;color:var(--tl);font-weight:700">Coups : ${moves} · Remets dans l'ordre !</p>
      <div class="taquin-grid" style="grid-template-columns:repeat(${N},1fr)">${board.map((v,i)=>`<div class="taquin-cell${v===0?' empty':''}" data-v="${v}" onclick="taqMove(${i})" style="${v?morceau(v):''}">${v?`<span class="tq-n">${v}</span>`:''}</div>`).join('')}</div>
    </div>`;
    inner.querySelector('.taquin-grid').style.setProperty('--pic',pic);
    // toucher une case sur la même ligne ou colonne que le trou fait glisser toutes les cases entre les deux
    window.taqMove=function(i){
      const z=board.indexOf(0);
      const memeLigne=Math.floor(i/N)===Math.floor(z/N),memeCol=i%N===z%N;
      if(fini)return;
      if(i===z||(!memeLigne&&!memeCol)){if(i!==z&&window.PFX)PFX.shake(inner.querySelectorAll('.taquin-cell')[i],4);return;}
      const pas=memeLigne?(i>z?1:-1):(i>z?N:-N);
      const avant={};inner.querySelectorAll('.taquin-cell:not(.empty)').forEach(c=>{const r=c.getBoundingClientRect();avant[c.dataset.v]=[r.left,r.top];});
      let t=z;while(t!==i){[board[t],board[t+pas]]=[board[t+pas],board[t]];t+=pas;}
      moves++;sndTap();render();
      if(window.PFX)inner.querySelectorAll('.taquin-cell:not(.empty)').forEach(c=>{   // les tuiles déplacées glissent
        const p=avant[c.dataset.v],r=c.getBoundingClientRect(),dx=p[0]-r.left,dy=p[1]-r.top;
        if(Math.abs(dx)<1&&Math.abs(dy)<1)return;
        PFX.anim(c,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+(-dx*.04)+'px,'+(-dy*.04)+'px)',offset:.82},{transform:'none'}],{duration:190,easing:'ease-out'});
        const v=+c.dataset.v;if(board[v-1]===v)_gTimeout(()=>PFX.burst(c,{n:7,dist:38,size:8}),170);
      });
      if(isWin()){
        fini=true;score=50+Math.max(0,150-moves*2);updateGameScore(score);
        const g=inner.querySelector('.taquin-grid'),trou=g.lastElementChild;
        trou.classList.remove('empty');trou.classList.add('last');trou.style.cssText=morceau(total);g.classList.add('won');
        if(window.PFX)_gTimeout(()=>{PFX.ring(g);PFX.burst(g,{n:36,dist:180,size:14});},350);
        _gTimeout(()=>endGame(score,200),window.PFX&&!PFX.calme()?1600:400);
      }
    };
  }
  render();
  document.getElementById('game-timer-disp').style.display='none';
}

// ════════════════════════════════════════════
// GAME 11 — TOUR DE HANOÏ
// ════════════════════════════════════════════
function buildHanoi(){
  const age=P()?P().age:8;
  const disks=age<7?3:age<10?4:age<13?5:6;
  let pegs=[Array.from({length:disks},(_, i)=>disks-i),[],[]];
  let selected=null;let moves=0,fini=false;const historique=[];
  const rectDisque=d=>{const e=inner.querySelector('.hn-disk[data-d="'+d+'"]');return e&&e.getBoundingClientRect();};
  // le disque s'envole en arc jusqu'à sa nouvelle place, avec un petit rebond
  function vol(d,de){
    const e=inner.querySelector('.hn-disk[data-d="'+d+'"]');if(!e||!de||!window.PFX||PFX.calme())return;
    const r=e.getBoundingClientRect(),up=e.classList.contains('up'),base=up?e.style.transform:'';
    const dx=de.left-r.left,dy=de.top-r.top;
    const sommet=inner.querySelector('.hn-stage').getBoundingClientRect().top+4-r.top;
    const t=(x,y)=>'translate('+x+'px,'+y+'px) '+base;
    const haut=Math.min(sommet,dy);
    PFX.anim(e,up||Math.abs(dx)<2?[{transform:t(dx,dy)},{transform:t(0,0)}]:[{transform:t(dx,dy)},{transform:t(dx*.75,haut),offset:.25},{transform:t(dx*.25,haut),offset:.55},{transform:t(0,0),offset:.85},{transform:t(0,-5),offset:.93},{transform:t(0,0)}],{duration:up||Math.abs(dx)<2?170:420,easing:'ease-in-out'});
  }
  // Emojis de couleurs pour chaque disque (du plus grand au plus petit)
  const DISK_COLORS=['#FF6B6B','#FF9F1C','#FFD166','#06D6A0','#6C63FF','#9B6BFF'];
  const DISK_LABELS=['🟥','🟧','🟨','🟩','🟦','🟪'];
  const inner=document.getElementById('game-inner');
  function minMoves(){return Math.pow(2,disks)-1;}
  function isWin(){return pegs[2].length===disks;}
  const PEG_NAMES=['Tour A','Tour B','Tour C'];
  function render(){
    const maxH=disks,dh=window.innerHeight<700?20:28,pas=dh+2;   // petits écrans : disques plus fins
    let html=`
    <div class="hn-info">
      <b>🗼 But :</b> Déplace tous les disques de la Tour A vers la Tour C.<br>
      Règle : un grand disque ne peut jamais se poser sur un plus petit.<br>
      <b>Minimum : ${minMoves()} coups</b> · Coups effectués : <b>${moves}</b>
    </div>
    ${selected!==null?`<div class="hn-msg sel">✋ Disque ${DISK_LABELS[pegs[selected][pegs[selected].length-1]-1]} sélectionné — choisis une tour destination</div>`:'<div class="hn-msg">Appuie sur une tour pour prendre le disque du dessus</div>'}
    <div class="hn-stage" style="height:${maxH*pas+(dh<28?84:106)}px;--dh:${dh}px">`;
    pegs.forEach((peg,pi)=>{
      const isSel=selected===pi;
      html+=`<div class="hn-peg${isSel?' sel':''}" data-p="${pi}" onclick="hanoiSel(${pi})"><div class="hn-rod"></div>`;
      // Disques (du haut vers le bas = petit au grand) ; celui choisi monte en haut de la tige
      [...peg].reverse().forEach((d,k)=>{
        const w=Math.round(44+d*(52/disks)),haut=isSel&&k===0;
        html+=`<div class="hn-disk${haut?' up':''}" data-d="${d}" style="width:${w}%;--c:${DISK_COLORS[(d-1)%6]}${haut?`;transform:translateY(-${(maxH-peg.length)*pas+(dh<28?30:44)}px)`:''}"></div>`;
      });
      html+=`<span class="hn-name">${PEG_NAMES[pi]}</span></div>`;
    });
    html+=`</div>
    <div class="hn-actions">
      <button class="hn-btn" onclick="hanoiAnnuler()" ${historique.length?'':'disabled'}>↩️ Annuler</button>
      <button class="hn-btn" onclick="startGame('hanoi')">🔄 Recommencer</button>
    </div>`;
    inner.innerHTML=html;
    window.hanoiAnnuler=function(){if(!historique.length)return;pegs=historique.pop();moves=Math.max(0,moves-1);selected=null;sndTap();render();};
    window.hanoiSel=function(pi){
      if(fini)return;
      if(selected===null){
        if(pegs[pi].length===0){toast('⚠️ Tour vide !');return;}
        const d=pegs[pi][pegs[pi].length-1],de=rectDisque(d);selected=pi;sndTap();render();vol(d,de);
      } else if(selected===pi){
        const d=pegs[pi][pegs[pi].length-1],de=rectDisque(d);selected=null;render();vol(d,de);
      } else {
        const top=pegs[selected][pegs[selected].length-1];
        const dest=pegs[pi].length?pegs[pi][pegs[pi].length-1]:Infinity;
        const de=rectDisque(top),ok=top<dest;
        if(ok){historique.push(pegs.map(p=>[...p]));pegs[pi].push(pegs[selected].pop());moves++;sndOK();}
        else{toast('❌ Impossible — disque trop grand !');sndKO();}
        selected=null;render();vol(top,de);
        if(window.PFX){
          const col=inner.querySelector('.hn-peg[data-p="'+pi+'"]');
          if(ok)_gTimeout(()=>{const e=inner.querySelector('.hn-disk[data-d="'+top+'"]');if(e)PFX.burst(e,{n:8,dist:44,gravity:10,size:8,colors:[DISK_COLORS[(top-1)%6],'#FFF0D0']});},360);
          else PFX.shake(col);
        }
        if(isWin()){
          fini=true;
          if(window.PFX)_gTimeout(()=>PFX.vague(inner.querySelectorAll('.hn-disk'),{n:12,dist:80},90),420);
          // score selon les coups en trop par rapport au minimum (une partie parfaite vaut le maximum, quel que soit le nombre de disques)
          const sc=Math.max(50,300-10*(moves-minMoves()));updateGameScore(sc);
          if(moves===minMoves())inner.insertAdjacentHTML('afterbegin','<div class="hn-perfect">🏅 Parfait, le minimum !</div>');
          _gTimeout(()=>endGame(sc,300),window.PFX&&!PFX.calme()?1500:(moves===minMoves()?1400:400));
        }
      }
    };
  }
  render();
  document.getElementById('game-timer-disp').style.display='none';
}

// ── Bombe de Mots : la bombe dessinée et sa mèche qui brûle (affichage seul) ──
const _BM_MECHE='M118 46 C126 24 148 18 162 30 C178 44 192 40 196 24 C200 10 214 6 228 14';
function _bombSVG(){return `<svg class="bm-svg" id="bm-svg" viewBox="0 0 260 168" aria-hidden="true">
  <defs><radialGradient id="g2048-b" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#8d93b8"/><stop offset=".25" stop-color="#474c70"/><stop offset=".65" stop-color="#1e2038"/><stop offset="1" stop-color="#0a0a16"/></radialGradient>
  <linearGradient id="g2048-c" x1="0" x2="1"><stop offset="0" stop-color="#6d7190"/><stop offset=".35" stop-color="#d5d8ea"/><stop offset="1" stop-color="#3d405c"/></linearGradient>
  <radialGradient id="g2048-f"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffe566"/><stop offset=".65" stop-color="#ff8a1f" stop-opacity=".85"/><stop offset="1" stop-color="#ff3d00" stop-opacity="0"/></radialGradient></defs>
  <ellipse class="bm-ombre" cx="94" cy="158" rx="64" ry="8" fill="#000" opacity=".45"/>
  <g class="bm-corps">
    <circle cx="94" cy="96" r="60" fill="url(#g2048-b)" stroke="#05050c" stroke-width="3"/>
    <path d="M48 118a54 54 0 0 0 92 3" fill="none" stroke="#ff7a3d" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>
    <ellipse cx="67" cy="68" rx="17" ry="10" transform="rotate(-40 67 68)" fill="#fff" opacity=".55"/><circle cx="55" cy="86" r="3.5" fill="#fff" opacity=".5"/>
    <g transform="rotate(32 94 96)"><rect x="77" y="24" width="34" height="18" rx="4" fill="url(#g2048-c)" stroke="#05050c" stroke-width="2.5"/><rect x="74" y="36" width="40" height="7" rx="3" fill="url(#g2048-c)" stroke="#05050c" stroke-width="2"/></g>
    <g class="bm-face">
      <g class="bm-yeux"><ellipse cx="76" cy="92" rx="10" ry="12" fill="#fff"/><ellipse cx="112" cy="92" rx="10" ry="12" fill="#fff"/><g class="bm-pup"><circle cx="78" cy="94" r="5.5" fill="#0d0d1c"/><circle cx="110" cy="94" r="5.5" fill="#0d0d1c"/><circle cx="80" cy="91.5" r="1.8" fill="#fff"/><circle cx="112" cy="91.5" r="1.8" fill="#fff"/></g></g>
      <path class="bm-b1" d="M82 118q12 10 24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path class="bm-b2" d="M82 122q6-7 12 0t12 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
      <path class="bm-goutte" d="M134 72q9 13 0 17q-9-4 0-17z" fill="#7fd4ff" stroke="#2b6f9e" stroke-width="1.5"/>
    </g>
  </g>
  <path d="${_BM_MECHE}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 6"/>
  <path id="bm-meche" d="${_BM_MECHE}" fill="none" stroke="#d9b377" stroke-width="5.5" stroke-linecap="round"/>
  <path id="bm-tresse" d="${_BM_MECHE}" fill="none" stroke="#8a6232" stroke-width="5.5" stroke-dasharray="2 6"/>
  <g id="bm-feu"><g class="bm-flamme"><circle r="19" fill="url(#g2048-f)"/><path d="M0-17L3-5L14-10L6 0L17 5L4 5L6 16L-1 7L-10 14L-6 3L-17 1L-6-3L-12-13L-2-6Z" fill="#ffd23f"/><circle r="5" fill="#fff"/></g>
    <circle class="bm-et e1" r="2.4" fill="#ffe566"/><circle class="bm-et e2" r="2" fill="#ff9f1c"/><circle class="bm-et e3" r="1.8" fill="#fff"/></g>
</svg>`;}
// place l'étincelle au bout de la mèche restante (pct : 0 à 100)
function _bombMeche(pct){const m=document.getElementById('bm-meche');if(!m||!m.getTotalLength)return;
  const L=m.getTotalLength(),v=L*Math.max(0,pct)/100,q=m.getPointAtLength(v);
  m.style.strokeDasharray=`${v} ${L}`;
  const t=document.getElementById('bm-tresse');let d='',u=0;while(u+2<=v){d+='2 6 ';u+=8;}t.style.strokeDasharray=(d||'0 ')+'0 '+L;
  document.getElementById('bm-feu').style.transform=`translate(${q.x}px,${q.y}px)`;
  const s=document.getElementById('bm-scene');if(s){s.classList.toggle('chaud',pct<=60);s.classList.toggle('panique',pct<=30);}}
// ════════════════════════════════════════════
// GAME 12 — BOMBE DE MOTS (remplace 2048)
// Trouve l'anagramme avant que la bombe explose !
// ════════════════════════════════════════════
const BOMB_WORDS=[
  'CHAT','CHIEN','MAISON','ARBRE','SOLEIL','LUNE','FLEUR','NUAGE','RIVIÈRE','MONTAGNE',
  'LAPIN','TIGRE','ÉCOLE','LIVRE','CRAYON','JARDIN','OISEAU','CHEMIN','ÉTOILE','FORÊT',
  'ENFANT','BATEAU','VOITURE','MUSIQUE','TABLEAU','BALLON','ORANGE','BOUGIE','CERISE','CLOCHE',
];
function build2048(){
  const inner=document.getElementById('game-inner');
  let score=0,round=0,timer=null,timeLeft=0;
  const totalRounds=8;
  const age=P()?P().age:9;
  const tirage=_melange(BOMB_WORDS).slice(0,totalRounds);   // 8 mots différents
  const sansAccent=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();
  function shuffle(s){return _melange([...s]).join('');}
  function nextRound(){
    if(round>=totalRounds){clearInterval(timer);_gTimeout(()=>endGame(score,totalRounds*(10+45*5)),300);return;}
    round++;
    const word=tirage[round-1];
    let tuiles=[],pris=[];   // avant 9 ans : des lettres à toucher plutôt que le clavier
    let scrambled=shuffle(word);
    while(scrambled===word&&word.length>2)scrambled=shuffle(word);
    timeLeft=45;
    clearInterval(timer);
    function renderRound(){
      const pct=timeLeft/45*100;
      const col=pct>60?'#06D6A0':pct>30?'#FFD166':'#FF6B6B';
      inner.innerHTML=`
        <div class="bm-manche">Manche ${round}/${totalRounds} · Score : ${score}</div>
        <div class="bm-scene" id="bm-scene">
          ${_bombSVG()}
          <div class="bm-chrono">💣 <span id="bomb-time" style="color:${col}">${timeLeft}s</span></div>
        </div>
        <div class="bm-consigne">Remets les lettres dans le bon ordre !</div>
        ${age<9?'':`<div class="bm-mot" style="--n:${word.length}">${[...scrambled].map((l,i)=>`<b style="--i:${i}">${l}</b>`).join('')}</div>`}
        ${age<9?`<div class="ana-answer">${[...word].map((_,i)=>`<div class="ana-slot${tuiles[i]?' filled':''}">${tuiles[i]||''}</div>`).join('')}</div>
        <div class="ana-word">${[...scrambled].map((l,i)=>`<div class="ana-letter${pris.includes(i)?' used':''}" onclick="bombTuile(${i})">${l}</div>`).join('')}</div>
        <button class="adv-continue-btn" style="width:100%;margin-top:8px;font-size:16px;background:var(--tl)" onclick="bombEfface()">✕ Effacer</button>`:`<input id="bomb-inp" class="inp" placeholder="Tape le mot..." style="text-align:center;font-size:18px;font-weight:800;letter-spacing:4px" maxlength="${word.length}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false">
        <button class="adv-continue-btn" style="width:100%;margin-top:8px;font-size:16px" onclick="bombCheck()">✅ Valider</button>`}
        <div id="bomb-msg" style="text-align:center;font-size:13px;font-weight:700;margin-top:8px;min-height:20px"></div>`;
      _bombMeche(pct);
      const inp=document.getElementById('bomb-inp');
      if(inp){inp.focus();inp.addEventListener('keydown',e=>{if(e.key==='Enter')window.bombCheck();});}
      window.bombTuile=function(i){if(timeLeft<=0||pris.includes(i)||tuiles.length>=word.length)return;pris.push(i);tuiles.push(scrambled[i]);renderRound();if(tuiles.length===word.length)bombCheck();};
      window.bombEfface=function(){if(timeLeft<=0)return;tuiles=[];pris=[];renderRound();};
      window.bombCheck=function(){
        if(timeLeft<=0||document.querySelector('#bm-scene.sauve'))return; // manche finie
        const el=document.getElementById('bomb-inp');
        const val=el?el.value:tuiles.join('');
        if(sansAccent(val)===sansAccent(word)){   // « ecole » est accepté pour « ÉCOLE »
          clearInterval(timer);
          const bonus=Math.round(timeLeft*5);score+=10+bonus;updateGameScore(score);
          document.getElementById('bomb-msg').innerHTML=`<span class="bm-ok">✅ Bravo ! +${10+bonus} pts (bonus temps : +${bonus})</span>`;
          const sc=document.getElementById('bm-scene');sc.classList.remove('chaud','panique');sc.classList.add('sauve');
          _arcBurst(sc,{n:30,dist:130,fx:.36,fy:.55,colors:['#FFD166','#06D6A0','#3A86FF','#FF5C8A','#fff']});
          _gTimeout(nextRound,900);
        } else {
          document.getElementById('bomb-msg').innerHTML=`<span class="bm-ko">❌ Pas tout à fait…</span>`;
          _arcShake(document.getElementById('bm-scene'),10);_arcShake(el||inner.querySelector('.ana-answer'),10);
          if(!el){_gTimeout(()=>{tuiles=[];pris=[];renderRound();},700);}
        }
      };
    }
    renderRound();
    timer=_gInterval(()=>{
      timeLeft--;
      const tEl=document.getElementById('bomb-time');
      if(tEl)tEl.textContent=timeLeft+'s';
      // Mise à jour barre
      const pct2=timeLeft/45*100;
      const col2=pct2>60?'#06D6A0':pct2>30?'#FFD166':'#FF6B6B';
      _bombMeche(pct2);
      if(tEl)tEl.style.color=col2;
      if(timeLeft<=0){
        clearInterval(timer);
        inner.querySelector('#bomb-msg').innerHTML=`<span class="bm-boom">💥 Boom ! C'était : <b>${word}</b></span>`;
        const sc=inner.querySelector('#bm-scene');if(sc){sc.classList.add('boum');_arcShake(inner,14);
          _arcBurst(sc,{n:46,dist:170,size:15,fx:.36,fy:.55,glow:true,colors:['#fff3b0','#ffd23f','#ff8a1f','#e63946','#555a7a']});}
        _gTimeout(nextRound,1500);
      }
    },1000);
  }
  nextRound();
  document.getElementById('game-timer-disp').style.display='none';
}

