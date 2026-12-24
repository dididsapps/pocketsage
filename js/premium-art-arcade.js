// Pochettes illustrées des mini-jeux (arcade) — SVG originaux, 100% hors ligne
window.JEUX_ART=window.JEUX_ART||{};
(function(){
const svg=(body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
const lg=(id,a,b,v)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rg=(id,a,b,cx,cy)=>`<radialGradient id="${id}" cx="${cx||'35%'}" cy="${cy||'30%'}" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;

// ── Snake : serpent violet dans le jardin ──
JEUX_ART.snake=svg(`<defs>${lg('snake-bg','#b9ec74','#4f9a3c',1)}${rg('snake-h','#b3a6ff','#4a35b8')}${rg('snake-a','#ff9a86','#b30f27')}</defs>
<rect width="160" height="120" fill="url(#snake-bg)"/>
<g fill="#fff" opacity=".1"><path d="M0 0h32v30H0zM64 0h32v30H64zM128 0h32v30h-32zM32 30h32v30H32zM96 30h32v30H96zM0 60h32v30H0zM64 60h32v30H64zM128 60h32v30h-32zM32 90h32v30H32zM96 90h32v30H96z"/></g>
<g fill="#2f7d35" opacity=".85"><path d="M0 0h46C36 16 22 8 18 24C10 18 4 28 0 30z"/><path d="M160 120h-52c8-16 22-6 28-20c8 8 16-4 24-6z"/></g>
<g fill="#fff"><circle cx="24" cy="100" r="3.5"/><circle cx="18" cy="100" r="3"/><circle cx="21" cy="95" r="3"/><circle cx="21" cy="104" r="3"/><circle cx="138" cy="20" r="3"/><circle cx="144" cy="20" r="3"/><circle cx="141" cy="16" r="3"/><circle cx="141" cy="24" r="3"/></g><g fill="#f2a900"><circle cx="21" cy="100" r="2"/><circle cx="141" cy="20" r="2"/></g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 74C30 100 62 104 70 82S88 40 104 52" stroke="#1d5a20" stroke-opacity=".35" stroke-width="18" transform="translate(3 6)"/>
<path d="M22 74C30 100 62 104 70 82" stroke="#2c2076" stroke-width="15"/><path d="M14 58Q16 68 22 74" stroke="#2c2076" stroke-width="8"/><path d="M66 90C76 70 80 44 104 52" stroke="#2c2076" stroke-width="21"/>
<path d="M14 58Q16 68 22 74" stroke="#7a66f0" stroke-width="5"/><path d="M22 74C30 100 62 104 70 82" stroke="#7a66f0" stroke-width="12"/><path d="M66 90C76 70 80 44 104 52" stroke="#7a66f0" stroke-width="18"/>
<path d="M24 75C32 96 58 100 68 80S86 44 102 49" stroke="#b3a6ff" stroke-width="4"/>
<path d="M28 84C38 98 56 99 66 87S76 56 90 50" stroke="#ffd45e" stroke-width="5" stroke-dasharray="0 11"/></g>
<path d="M126 62l13 4m-13-4l12 9" stroke="#e8335f" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="108" cy="55" rx="23" ry="19" transform="rotate(14 108 55)" fill="url(#snake-h)" stroke="#2c2076" stroke-width="3"/>
<g><circle cx="104" cy="41" r="10" fill="#2c2076"/><circle cx="104" cy="41" r="8" fill="#fff"/><circle cx="107" cy="42" r="4.6" fill="#191233"/><circle cx="108.6" cy="40" r="1.7" fill="#fff"/>
<circle cx="123" cy="46" r="9" fill="#2c2076"/><circle cx="123" cy="46" r="7" fill="#fff"/><circle cx="125.5" cy="47" r="4" fill="#191233"/><circle cx="127" cy="45.4" r="1.5" fill="#fff"/></g>
<circle cx="103" cy="62" r="4" fill="#ff7bac" opacity=".6"/><path d="M110 66q8 4 15-2" fill="none" stroke="#2c2076" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="142" cy="96" rx="12" ry="3.5" fill="#123c14" opacity=".35"/><path d="M142 76c14-8 17 20 3 20q-3-3-6 0c-15 0-12-28 3-20z" fill="url(#snake-a)" stroke="#6d0717" stroke-width="1.5"/><path d="M142 76q0-6 3-8" stroke="#5b3410" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="149" cy="70" rx="6" ry="3" transform="rotate(-28 149 70)" fill="#3f9d2f"/><ellipse cx="136" cy="82" rx="2" ry="4" transform="rotate(30 136 82)" fill="#fff" opacity=".7"/>`);

// ── Blocs : briques brillantes dans la nuit néon ──
const brique=(x,y,c,hi,lo)=>`<g transform="translate(${x} ${y})"><rect width="18" height="18" rx="3.5" fill="${lo}"/><path d="M1 1h16l-3.5 3.5h-9z" fill="#fff" opacity=".65"/><path d="M1 1l3.5 3.5v9L1 17z" fill="${hi}"/><rect x="4" y="4" width="10" height="10" rx="1.5" fill="${c}"/><path d="M5 5h6q-5 1-6 6z" fill="#fff" opacity=".55"/></g>`;
const cy=['#3ad2ff','#8ee6ff','#12608f'],ro=['#ff4f9a','#ff9ac4','#8f1450'],ja=['#ffcf33','#ffe58f','#9a6a00'],ve=['#2ee6a0','#94f7cd','#0a7350'],vi=['#a466ff','#cdaaff','#4a1f94'];
JEUX_ART.blocs=svg(`<defs>${lg('blocs-bg','#14062e','#3b1070',1)}${lg('blocs-n','#48e5ff','#ff4fb8')}${lg('blocs-b','#ffffff00','#ffffff55',1)}</defs>
<rect width="160" height="120" fill="url(#blocs-bg)"/>
<g stroke="#ff52c0" stroke-opacity=".4" fill="none"><path d="M0 98h160M0 108h160M80 90L10 120M80 90L52 120M80 90l28 30M80 90l70 30"/></g>
<g fill="#fff"><circle cx="14" cy="18" r="1.2"/><circle cx="146" cy="30" r="1"/><circle cx="24" cy="62" r=".8"/><circle cx="138" cy="66" r="1.3"/></g>
<rect x="31" y="6" width="98" height="108" rx="12" fill="#0a0620" stroke="url(#blocs-n)" stroke-width="5"/>
<rect x="62" y="30" width="36" height="46" fill="url(#blocs-b)" opacity=".5"/>
${[[62,12,vi],[80,12,vi],[98,12,vi],[80,30,vi]].map(a=>brique(a[0],a[1],...a[2])).join('')}
${[[35,92,cy],[53,92,cy],[71,92,ja],[89,92,ja],[107,92,ro],[35,74,cy],[71,74,ve],[89,74,ja],[107,74,ro],[53,74,ve],[35,56,ro],[107,56,ve]].map(a=>brique(a[0],a[1],...a[2])).join('')}
<g transform="translate(80 83)"><path d="M-62 0L-10-3L0-13L10-3L62 0L10 3L0 13L-10 3z" fill="#fff" opacity=".9"/></g>
<g fill="#ffe566"><path d="M136 46l3 8l8 3l-8 3l-3 8l-3-8l-8-3l8-3z"/><path d="M20 82l2 5l5 2l-5 2l-2 5l-2-5l-5-2l5-2z"/></g>`);

// ── Bombe de mots ──
JEUX_ART.g2048=svg(`<defs>${rg('g2048-bg','#8a3a3a','#1f0b1a','45%','45%')}${rg('g2048-pb','#8d93b8','#0c0c1a')}${rg('g2048-pf','#fff6c0','#ff6a00','50%','50%')}${lg('g2048-t','#fff3cf','#f0bd5e',1)}</defs>
<rect width="160" height="120" fill="url(#g2048-bg)"/>
<g stroke="#ffb347" stroke-opacity=".16" stroke-width="9">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M118 28L${[0,60,160,160,160,100,20,0][i]} ${[0,-20,0,60,120,140,140,70][i]}"/>`).join('')}</g>
<ellipse cx="72" cy="108" rx="40" ry="6" fill="#000" opacity=".45"/>
<circle cx="72" cy="68" r="39" fill="url(#g2048-pb)" stroke="#05050c" stroke-width="2.5"/>
<ellipse cx="55" cy="50" rx="11" ry="6.5" transform="rotate(-40 55 50)" fill="#fff" opacity=".55"/><path d="M42 82a33 33 0 0 0 60 1" fill="none" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round" opacity=".6"/>
<g transform="rotate(38 72 68)"><rect x="61" y="21" width="22" height="13" rx="3" fill="#aab0c9" stroke="#05050c" stroke-width="2"/></g>
<g fill="#fff"><ellipse cx="60" cy="66" rx="7" ry="8.5"/><ellipse cx="84" cy="66" rx="7" ry="8.5"/></g><g fill="#0d0d1c"><circle cx="62" cy="68" r="4"/><circle cx="82" cy="68" r="4"/></g><g fill="#fff"><circle cx="63.4" cy="66" r="1.4"/><circle cx="83.4" cy="66" r="1.4"/></g>
<path d="M62 84q10 8 21 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<path d="M97 37q7-18 20-13" fill="none" stroke="#d9b377" stroke-width="4.5" stroke-linecap="round"/>
<circle cx="120" cy="24" r="17" fill="url(#g2048-pf)" opacity=".75"/><path d="M120 6l4 12l13-7l-7 13l12 4l-13 3l6 11l-12-7l-4 12l-2-13l-12 6l8-10l-11-6l13-1l-5-12l10 8z" fill="#ffd23f"/><circle cx="120" cy="25" r="5" fill="#fff"/>
<g stroke="#8a5a1e" stroke-width="1.2"><g transform="rotate(-10 130 84)"><rect x="120" y="74" width="22" height="22" rx="4" fill="url(#g2048-t)"/><path d="M125 91l6-13l6 13m-10-5h8" fill="none" stroke="#4a2405" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
<g transform="rotate(12 20 30)"><rect x="10" y="20" width="21" height="21" rx="4" fill="url(#g2048-t)"/><path d="M16 25v11h4.5a5.5 5.5 0 0 0 0-11z" fill="none" stroke="#4a2405" stroke-width="2.6" stroke-linejoin="round"/></g></g>`);

// ── Labyrinthe : haies, hérisson et drapeau ──
const haie='M14 14H146V106H14zM14 46H50M50 14V30M80 30V62H50M80 30H112M112 30V74M146 58H128M44 78H94M94 78V106M44 78V92';
JEUX_ART.laby=svg(`<defs>${lg('laby-bg','#ffe9b8','#e8c27c',1)}${rg('laby-l','#ffe05acc','#ffe05a00','50%','50%')}</defs>
<rect width="160" height="120" fill="url(#laby-bg)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${haie}" stroke="#6b4a1c" stroke-opacity=".28" stroke-width="12" transform="translate(3 6)"/><path d="${haie}" stroke="#1f5a22" stroke-width="12"/><path d="${haie}" stroke="#3f9634" stroke-width="9" transform="translate(0 -1)"/><path d="${haie}" stroke="#63bf45" stroke-width="7" stroke-dasharray="0 7" transform="translate(0 -2)"/><path d="${haie}" stroke="#cdf58a" stroke-width="2.4" stroke-dasharray="0 11" transform="translate(-1 -3.5)"/></g>
<path d="M32 72V66M32 60h32M64 60V46" fill="none" stroke="#a8722f" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="0 8" opacity=".75"/>
<circle cx="127" cy="84" r="24" fill="url(#laby-l)"/><path d="M119 100V66" stroke="#6b3d18" stroke-width="3" stroke-linecap="round"/><circle cx="119" cy="65" r="3" fill="#ffd23f"/>
<path d="M120 68q9-4 14 0t12 0v18q-6 4-12 0t-14 0z" fill="#fff"/><g fill="#1d1d2b"><path d="M120 68q4-2 8-1v7q-4-1-8 1zM136 69q5 2 10-1v7q-5 3-10 1zM128 74q5 0 8 2v7q-3-2-8-3z"/></g>
<g transform="translate(34 84) scale(1.05)"><ellipse cx="0" cy="15" rx="17" ry="4" fill="#3a2408" opacity=".3"/><path d="M-10 13L-19 12L-16 7L-23 4L-17 0L-22-6L-15-7L-17-14L-9-12L-8-19L-2-14L3-19L6-12L2 14z" fill="#5b3a24"/>
<path d="M-7-6Q10-14 13 0Q21 4 18 7Q10 14 0 13Q-10 11-7-6z" fill="#f6d3a6"/><circle cx="18.5" cy="5" r="2.8" fill="#2b1a12"/><g fill="#23150d"><circle cx="4" cy="1" r="2.7"/><circle cx="11.5" cy="1" r="2.4"/></g><g fill="#fff"><circle cx="5" cy="0" r=".9"/><circle cx="12.3" cy="0" r=".8"/></g><circle cx="5" cy="7" r="2.6" fill="#ff6e6e" opacity=".5"/>
<ellipse cx="2" cy="-9" rx="13" ry="3.4" fill="#e8503f"/><path d="M-6-10a8 8 0 0 1 16 0z" fill="#e8503f"/><path d="M-6-12h16" stroke="#ffd23f" stroke-width="2.6"/><g fill="#2b1a12"><ellipse cx="-4" cy="14" rx="4.5" ry="2.6"/><ellipse cx="8" cy="14" rx="4.5" ry="2.6"/></g></g>`);

// ── Simon : console ronde lumineuse ──
JEUX_ART.simon=svg(`<defs>${rg('simon-bg','#4a37a8','#120c30','50%','50%')}${rg('simon-k','#5a5d7c','#0d0d18')}${rg('simon-v','#9dffd8','#04805c')}${rg('simon-r','#ffc0d4','#b01a52')}${rg('simon-j','#fff8c8','#f5a300','50%','50%')}${rg('simon-b','#a9ccff','#1b4fc0')}${rg('simon-h','#ffd166bb','#ffd16600','50%','50%')}</defs>
<rect width="160" height="120" fill="url(#simon-bg)"/>
<g fill="#fff"><circle cx="16" cy="22" r="1.3"/><circle cx="142" cy="16" r="1"/><circle cx="150" cy="86" r="1.4"/><circle cx="12" cy="92" r=".9"/></g>
<ellipse cx="80" cy="110" rx="46" ry="7" fill="#000" opacity=".4"/>
<circle cx="80" cy="62" r="52" fill="#08080f"/><circle cx="80" cy="58" r="52" fill="url(#simon-k)"/>
<path d="M76 13A45 45 0 0 0 35 54H59A21 21 0 0 1 76 37z" fill="url(#simon-v)"/>
<path d="M84 13A45 45 0 0 1 125 54H101A21 21 0 0 0 84 37z" fill="url(#simon-r)"/>
<path d="M76 103A45 45 0 0 1 35 62H59A21 21 0 0 0 76 79z" fill="url(#simon-j)"/>
<path d="M84 103A45 45 0 0 0 125 62H101A21 21 0 0 1 84 79z" fill="url(#simon-b)"/>
<circle cx="52" cy="86" r="30" fill="url(#simon-h)"/>
<path d="M73 19A40 40 0 0 0 41 49M87 19a40 40 0 0 1 32 30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<circle cx="80" cy="58" r="19" fill="#12121f" stroke="#7c80a3" stroke-width="3"/><circle cx="80" cy="58" r="13" fill="#2a2458"/>
<g fill="#fff"><ellipse cx="76" cy="63" rx="4.5" ry="3.5" transform="rotate(-20 76 63)"/><path d="M79 63V48q9 2 8 11q-2-5-6-5v9z"/></g>
<g fill="#fff6a8"><path d="M24 58l2 6l6 2l-6 2l-2 6l-2-6l-6-2l6-2z"/><path d="M137 46l1.5 4l4 1.5l-4 1.5l-1.5 4l-1.5-4l-4-1.5l4-1.5z"/></g>`);

// ── Réflexes : feux de départ ──
JEUX_ART.reflexes=svg(`<defs>${lg('reflexes-bg','#141a3c','#a05580',1)}${rg('reflexes-g','#eafff2','#05b862','40%','35%')}${rg('reflexes-h','#3bff9cbb','#3bff9c00','50%','50%')}${lg('reflexes-b','#474a5c','#12131a',1)}</defs>
<rect width="160" height="120" fill="url(#reflexes-bg)"/>
<path d="M0 82h160v38H0z" fill="#23242f"/><path d="M62 82L20 120h120L98 82z" fill="#33353f"/><path d="M80 86v7m0 6v9m0 6v6" stroke="#fff" stroke-width="3" opacity=".75"/>
<g transform="translate(0 82)" fill="#fff">${[...Array(16)].map((_,i)=>`<rect x="${i*10}" y="${i%2?0:4}" width="10" height="4"/>`).join('')}</g>
<path d="M20 90V28M140 90V28" stroke="#c7cbda" stroke-width="6" stroke-linecap="round"/>
<rect x="16" y="14" width="128" height="34" rx="11" fill="url(#reflexes-b)" stroke="#000" stroke-width="2"/>
${[0,1,2,3,4].map(i=>`<circle cx="${34+i*23}" cy="31" r="17" fill="url(#reflexes-h)"/><circle cx="${34+i*23}" cy="31" r="9" fill="url(#reflexes-g)" stroke="#000" stroke-width="1.5"/>`).join('')}
<g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M26 66h24M18 76h20M122 62h20M116 72h28"/></g>
<path d="M86 52L64 82h15l-7 28l28-36H84l9-22z" fill="#ffd23f" stroke="#7a4a00" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 56L69 78h10" fill="none" stroke="#fff6bd" stroke-width="2.5" stroke-linecap="round"/>`);

// ── Calcul : tableau noir et craies ──
JEUX_ART.calcul=svg(`<defs>${lg('calcul-bg','#f9e6c0','#e6bd80',1)}${lg('calcul-t','#357259','#193a2d')}${rg('calcul-a','#9b90ff','#4a35b8')}${rg('calcul-b','#ff8fc0','#a81a58')}</defs>
<rect width="160" height="120" fill="url(#calcul-bg)"/>
<rect x="10" y="9" width="140" height="86" rx="8" fill="#6d4119"/><rect x="11" y="9" width="138" height="82" rx="7" fill="#c1854a"/><rect x="18" y="16" width="124" height="68" rx="3" fill="url(#calcul-t)"/>
<g stroke="#f7f5e8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">
<path d="M32 38q10-8 15 1c3 8-8 13-15 22h18"/><path d="M62 50h16M70 42v16"/><path d="M101 38q-9-2-11 12c-2 17 17 16 16 3s-13-10-15-1"/><path d="M118 46h14M118 56h14"/></g>
<g stroke="#f7f5e8" stroke-width="1.5" fill="none" opacity=".4"><path d="M28 70q8-6 16 0t16 0t16 0M122 22l3 6l7 1l-5 5l1 6l-6-3l-6 3l1-6l-5-5l7-1zM30 24h12l-6-7z"/></g>
<rect x="30" y="91" width="18" height="5" rx="2" fill="#fff"/><rect x="52" y="91" width="14" height="5" rx="2" fill="#f08cb0"/><rect x="112" y="89" width="24" height="8" rx="2" fill="#5b7fd0"/>
<path d="M92 68L66 108h15l-3 14l24-36H87l10-18z" fill="#ffd23f" stroke="#7a4a00" stroke-width="2.5" stroke-linejoin="round" transform="translate(6 -8)"/>
<circle cx="24" cy="104" r="13" fill="url(#calcul-a)" stroke="#fff3da" stroke-width="3"/><path d="M19 99l10 10m0-10l-10 10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="140" cy="106" r="12" fill="url(#calcul-b)" stroke="#fff3da" stroke-width="3"/><path d="M134 106h12M140 101v.1M140 111v.1" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`);
})();
