const ITEM_DATA={
  key:{name:'Iron Key',icon:'⚿'},magnifier:{name:'Magnifier',icon:'◉'},bell:{name:'Silver Bell',icon:'🔔'},letter:{name:'Wax Letter',icon:'✉'},runes:{name:'Rune Tiles',icon:'ᚱ'},candle:{name:'Candle',icon:'♨'},charm:{name:'Cat Charm',icon:'✧'},moon:{name:'Moon Locket',icon:'☾'},feather:{name:'Black Feather',icon:'⌁'},thorn:{name:'Thorn Key',icon:'♆'}
};
const inventory=[];
let view=0,selected=[],hintCount=1,soundOn=true,clockSolved=false,panelSolved=false,doorSolved=false;
const scenes=[
  {label:'THE PARLOR',caption:'The fire is dying. Something watches from the dark.',objective:'Search the parlor for useful relics.',journal:'The storm has locked every door. Find what the cats are keeping, and let the old house tell its story.'},
  {label:'THE PIANO NOOK',caption:'Dust lies thick, but the ivory keys remember.',objective:'Inspect the Siamese cat and the pianoforte.',journal:'A silver thread catches the moon. The sapphire-eyed pair seem fixed on the same secret.'},
  {label:'THE SECRET ALCOVE',caption:'The clock has stopped at nine. Or so it seems.',objective:'Solve the clock cipher, open the panel, and find the door key.',journal:'Nine for the moon, four for the raven. The final door requires moonlight and silver.'}
];
const captured=[];

function svgFrame(view){
  let art='';
  if(view===0) art=`
  <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2a2230"/><stop offset="1" stop-color="#17131d"/></linearGradient><radialGradient id="lamp"><stop stop-color="#e8b85f" stop-opacity=".75"/><stop offset=".45" stop-color="#c18a43" stop-opacity=".18"/><stop offset="1" stop-color="#100d17" stop-opacity="0"/></radialGradient><filter id="blur"><feGaussianBlur stdDeviation="8"/></filter></defs>
  <rect width="1000" height="540" fill="#17131d"/><rect x="0" y="0" width="1000" height="540" fill="url(#wall)"/>
  <rect x="0" y="390" width="1000" height="150" fill="#17131a"/><path d="M0 405H1000M0 432H1000M0 460H1000M0 490H1000" stroke="#211a21"/><ellipse cx="530" cy="440" rx="410" ry="100" fill="#09090c" opacity=".28"/>
  <rect x="0" y="0" width="1000" height="20" fill="#100d14"/><path d="M0 78H1000M0 294H1000" stroke="#3c3040" stroke-width="3" opacity=".7"/>
  <path d="M62 40V370M938 40V370" stroke="#4c3b52" stroke-width="11"/><path d="M70 44V370M930 44V370" stroke="#201823" stroke-width="3"/>
  <path d="M64 100H936M64 112H936" stroke="#aa8550" stroke-width="2" opacity=".5"/>
  <!-- window -->
  <rect x="360" y="62" width="280" height="265" rx="2" fill="#17151f" stroke="#64516a" stroke-width="10"/><rect x="377" y="79" width="246" height="230" fill="#171a28"/><circle cx="500" cy="150" r="58" fill="#b9bfd1" opacity=".28"/><circle cx="500" cy="150" r="38" fill="#e1e1df" opacity=".54"/><path d="M500 79V309M377 194H623" stroke="#3b3144" stroke-width="10"/><path d="M370 68L630 312M630 68L370 312" stroke="#271d30" stroke-width="3" opacity=".5"/>
  <path d="M344 88Q360 38 386 88V330H344Z" fill="#31233a"/><path d="M615 88Q643 38 670 88V330H615Z" fill="#31233a"/><path d="M348 82Q360 130 348 190M653 82Q640 130 653 190" stroke="#9b769d" stroke-width="2" opacity=".3"/>
  <!-- fireplace mantel -->
  <rect x="698" y="194" width="220" height="197" fill="#211924" stroke="#4e3d4a" stroke-width="7"/><rect x="723" y="234" width="170" height="157" fill="#0e0c11" stroke="#503e4a" stroke-width="5"/><rect x="704" y="172" width="208" height="34" fill="#342837" stroke="#5d4a5b"/><path d="M720 170V115H732V170M886 170V115H898V170" stroke="#aa8a58"/><ellipse cx="810" cy="300" rx="92" ry="92" fill="url(#lamp)"/><path d="M767 365Q810 290 853 365Z" fill="#b66d32"/><path d="M780 365Q810 305 838 365Z" fill="#e3a24d"/><path d="M798 355Q810 322 822 355Z" fill="#ffe3a1"/><rect x="750" y="365" width="120" height="12" fill="#3a2c28"/>
  <!-- clock -->
  <g class="hotspot" role="button" tabindex="0" data-action="clock" data-name="Grandfather clock"><circle cx="782" cy="108" r="43" fill="#221923" stroke="#9a7b4d" stroke-width="7"/><circle cx="782" cy="108" r="33" fill="#c8c5b5" opacity=".48"/><path d="M782 108V85M782 108L799 120" stroke="#332435" stroke-width="4"/><circle cx="782" cy="108" r="3" fill="#332435"/><circle cx="782" cy="108" r="54" fill="transparent" class="target"/><g class="hot-label" transform="translate(755 155)"><rect width="72" height="23" rx="2"/><text x="36" y="15" text-anchor="middle">INSPECT</text></g></g>
  <!-- chaise and rug -->
  <ellipse cx="280" cy="417" rx="220" ry="57" fill="#3a263e" opacity=".65"/><ellipse cx="280" cy="417" rx="190" ry="42" fill="#211622" stroke="#72506f" stroke-width="3"/><path d="M100 342Q99 315 125 302H365Q395 310 405 342L420 400H80Z" fill="#32223a"/><rect x="80" y="385" width="340" height="62" rx="10" fill="#24172a"/><path d="M96 398H405M112 416H390" stroke="#694b69" stroke-width="3"/><circle cx="104" cy="445" r="9" fill="#9a7c50"/><circle cx="396" cy="445" r="9" fill="#9a7c50"/>
  <!-- black cat -->
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="charm" data-name="Black cat"><ellipse cx="168" cy="373" rx="40" ry="23" fill="#08070a"/><circle cx="177" cy="337" r="30" fill="#09080b"/><path d="M156 318L151 292L171 311M185 310L204 291L202 319" fill="#09080b"/><circle cx="166" cy="336" r="3" fill="#9dc1bb"/><circle cx="188" cy="336" r="3" fill="#9dc1bb"/><path d="M199 373Q145 359 128 333" fill="none" stroke="#08070a" stroke-width="13"/><ellipse cx="168" cy="373" rx="75" ry="44" fill="transparent" class="target"/><g class="hot-label" transform="translate(123 390)"><rect width="92" height="23" rx="2"/><text x="46" y="15" text-anchor="middle">THE SHADOW</text></g></g>
  <!-- white cat on cushion -->
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="moon" data-name="White cat"><ellipse cx="310" cy="359" rx="34" ry="18" fill="#cfced2"/><circle cx="326" cy="329" r="25" fill="#dedde0"/><path d="M310 314L303 289L322 310M337 308L351 289L348 317" fill="#dedde0"/><circle cx="317" cy="327" r="3" fill="#758f97"/><circle cx="335" cy="327" r="3" fill="#758f97"/><ellipse cx="310" cy="359" rx="65" ry="45" fill="transparent" class="target"/><g class="hot-label" transform="translate(278 380)"><rect width="98" height="23" rx="2"/><text x="49" y="15" text-anchor="middle">MOONLIGHT</text></g></g>
  <!-- table -->
  <ellipse cx="530" cy="430" rx="175" ry="38" fill="#251a29" stroke="#60465a" stroke-width="5"/><ellipse cx="530" cy="398" rx="178" ry="40" fill="#382940" stroke="#76604f" stroke-width="5"/><path d="M402 424L386 500M658 424L674 500M437 440L440 500M622 440L619 500" stroke="#1b151d" stroke-width="12"/>
  <!-- candle, magnifier -->
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="candle" data-name="Candle"><rect x="448" y="365" width="18" height="43" rx="4" fill="#dfd1a7"/><path d="M457 365Q447 354 457 342Q467 354 457 365Z" fill="#e49b43"/><circle cx="457" cy="355" r="42" fill="url(#lamp)"/><rect x="421" y="390" width="70" height="28" fill="transparent" class="target"/><g class="hot-label" transform="translate(421 342)"><rect width="72" height="23" rx="2"/><text x="36" y="15" text-anchor="middle">CANDLE</text></g></g>
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="magnifier" data-name="Magnifying glass"><circle cx="585" cy="385" r="24" fill="#8b795e" fill-opacity=".12" stroke="#c5a86d" stroke-width="5"/><path d="M602 403L634 434" stroke="#ad8c58" stroke-width="8"/><circle cx="585" cy="385" r="45" fill="transparent" class="target"/><g class="hot-label" transform="translate(542 438)"><rect width="94" height="23" rx="2"/><text x="47" y="15" text-anchor="middle">MAGNIFY</text></g></g>
  <ellipse cx="530" cy="402" rx="120" ry="28" fill="#cf9a4b" opacity=".06" filter="url(#blur)"/>`;
  if(view===1) art=`
  <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b2130"/><stop offset="1" stop-color="#17121b"/></linearGradient><radialGradient id="lamp"><stop stop-color="#eecb78" stop-opacity=".7"/><stop offset="1" stop-color="#a66e32" stop-opacity="0"/></radialGradient></defs>
  <rect width="1000" height="540" fill="url(#wall)"/><rect y="405" width="1000" height="135" fill="#17131a"/><path d="M0 440H1000M0 480H1000M160 405L100 540M400 405L380 540M640 405L660 540M880 405L940 540" stroke="#2a2029"/>
  <rect x="0" y="70" width="1000" height="12" fill="#0f0d13"/><rect x="0" y="286" width="1000" height="12" fill="#3a2b3d"/>
  <rect x="68" y="82" width="280" height="245" fill="#1b1722" stroke="#5d4a61" stroke-width="10"/><rect x="86" y="100" width="244" height="208" fill="#20273a"/><circle cx="208" cy="170" r="62" fill="#d9d6c9" opacity=".24"/><circle cx="208" cy="170" r="44" fill="#e7e5df" opacity=".4"/><path d="M208 100V308M86 203H330" stroke="#3c3449" stroke-width="8"/><path d="M65 65H353" stroke="#a18458" stroke-width="4"/>
  <!-- piano -->
  <path d="M390 270H760V425H390Z" fill="#18131a" stroke="#4c3b4a" stroke-width="7"/><path d="M425 270V210H695V270" fill="#251b27" stroke="#745d68" stroke-width="5"/><path d="M455 256V220H665V256" fill="#100e14"/><path d="M410 295H740V350H410Z" fill="#19151a"/><rect x="418" y="299" width="314" height="46" fill="#ddd3b7"/><g fill="#1b171d"><rect x="425" y="299" width="29" height="31"/><rect x="465" y="299" width="29" height="31"/><rect x="505" y="299" width="29" height="31"/><rect x="545" y="299" width="29" height="31"/><rect x="585" y="299" width="29" height="31"/><rect x="625" y="299" width="29" height="31"/><rect x="665" y="299" width="29" height="31"/></g><path d="M420 425L405 503M730 425L748 503" stroke="#2a202a" stroke-width="18"/>
  <!-- siamese cats -->
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="runes" data-name="Siamese cat"><ellipse cx="482" cy="262" rx="38" ry="20" fill="#c9c1aa"/><circle cx="484" cy="229" r="28" fill="#e2dac4"/><path d="M464 216L457 190L478 207M494 207L513 190L508 218" fill="#ddd5bf"/><path d="M470 211L468 241H500L497 210Z" fill="#2a1b29"/><circle cx="475" cy="225" r="3.5" fill="#668d9d"/><circle cx="495" cy="225" r="3.5" fill="#668d9d"/><ellipse cx="484" cy="230" rx="64" ry="51" fill="transparent" class="target"/><g class="hot-label" transform="translate(447 282)"><rect width="78" height="23" rx="2"/><text x="39" y="15" text-anchor="middle">RUNE TILES</text></g></g>
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="bell" data-name="Second Siamese"><ellipse cx="624" cy="263" rx="36" ry="19" fill="#bdb39f"/><circle cx="620" cy="229" r="27" fill="#dcd3bc"/><path d="M600 216L594 190L615 207M629 207L648 190L644 218" fill="#d9d1ba"/><path d="M607 210L604 240H634L632 210Z" fill="#2a1b29"/><circle cx="611" cy="225" r="3.5" fill="#668d9d"/><circle cx="630" cy="225" r="3.5" fill="#668d9d"/><ellipse cx="620" cy="230" rx="62" ry="49" fill="transparent" class="target"/><g class="hot-label" transform="translate(585 282)"><rect width="78" height="23" rx="2"/><text x="39" y="15" text-anchor="middle">SAPPHIRE</text></g></g>
  <!-- letter and feather -->
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="letter" data-name="Wax-sealed letter"><rect x="560" y="326" width="82" height="48" rx="2" fill="#c7b58d" transform="rotate(-5 560 326)"/><circle cx="604" cy="350" r="10" fill="#7d2032"/><circle cx="604" cy="350" r="5" fill="#ad5260"/><rect x="540" y="305" width="120" height="70" fill="transparent" class="target"/><g class="hot-label" transform="translate(542 370)"><rect width="100" height="23" rx="2"/><text x="50" y="15" text-anchor="middle">SEALED LETTER</text></g></g>
  <!-- shelf and key -->
  <rect x="825" y="128" width="118" height="190" fill="#231923" stroke="#5c4a5d" stroke-width="7"/><rect x="840" y="145" width="88" height="7" fill="#715940"/><rect x="840" y="217" width="88" height="7" fill="#715940"/><rect x="850" y="171" width="12" height="38" fill="#7d5d39"/><rect x="875" y="160" width="18" height="49" fill="#a38a58"/><rect x="902" y="178" width="15" height="31" fill="#4f5c62"/>
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="key" data-name="Iron key"><circle cx="885" cy="243" r="10" fill="none" stroke="#a88c58" stroke-width="5"/><path d="M892 250L925 282M915 272L923 264M924 281L934 271" stroke="#a88c58" stroke-width="6"/><circle cx="885" cy="243" r="35" fill="transparent" class="target"/><g class="hot-label" transform="translate(852 286)"><rect width="70" height="23" rx="2"/><text x="35" y="15" text-anchor="middle">IRON KEY</text></g></g>
  <ellipse cx="680" cy="420" rx="250" ry="100" fill="#c69a50" opacity=".025"/>`;
  if(view===2) art=`
  <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#302337"/><stop offset="1" stop-color="#15121a"/></linearGradient><radialGradient id="moon"><stop stop-color="#dbe1e4" stop-opacity=".42"/><stop offset="1" stop-color="#c1c9d6" stop-opacity="0"/></radialGradient></defs>
  <rect width="1000" height="540" fill="url(#wall)"/><rect y="410" width="1000" height="130" fill="#17131a"/><path d="M0 445H1000M0 484H1000M180 410L120 540M500 410V540M820 410L880 540" stroke="#2a2029"/>
  <rect x="88" y="65" width="185" height="280" fill="#17131d" stroke="#5a485f" stroke-width="9"/><path d="M180 65V345M88 205H273" stroke="#46364d" stroke-width="8"/><circle cx="180" cy="160" r="78" fill="url(#moon)"/><circle cx="180" cy="160" r="44" fill="#d3d5d5" opacity=".32"/><path d="M105 84Q180 10 255 84V345H105Z" fill="#31243a" opacity=".5"/>
  <!-- clock cabinet -->
  <g class="hotspot" role="button" tabindex="0" data-action="clock" data-name="Clock cipher"><rect x="363" y="55" width="274" height="352" fill="#211923" stroke="#80654a" stroke-width="9"/><rect x="382" y="74" width="236" height="110" fill="#100f15" stroke="#5e4a43" stroke-width="5"/><circle cx="500" cy="129" r="44" fill="#aaa99d" opacity=".35"/><circle cx="500" cy="129" r="34" fill="#cfd0c3" opacity=".22"/><path d="M500 129V99M500 129L523 142" stroke="#c6ae75" stroke-width="4"/><circle cx="500" cy="129" r="4" fill="#d1b478"/><rect x="420" y="205" width="160" height="172" fill="#161219" stroke="#594a51" stroke-width="5"/><rect x="439" y="224" width="122" height="134" fill="#1d1921"/><text x="500" y="270" text-anchor="middle" font-family="IM Fell English,serif" font-size="27" fill="#bba167">IX · IV</text><text x="500" y="310" text-anchor="middle" font-family="Manrope,sans-serif" font-size="9" letter-spacing="3" fill="#9e8b77">MOON · RAVEN</text><circle cx="500" cy="129" r="62" fill="transparent" class="target"/><g class="hot-label" transform="translate(444 162)"><rect width="112" height="23" rx="2"/><text x="56" y="15" text-anchor="middle">INSPECT CLOCK</text></g></g>
  <!-- secret door -->
  <g class="hotspot" role="button" tabindex="0" data-action="panel" data-name="Secret panel"><rect x="708" y="66" width="185" height="345" fill="#1c1720" stroke="#745d69" stroke-width="9"/><rect x="731" y="90" width="139" height="298" fill="#221825" stroke="#3e3041" stroke-width="4"/><path d="M801 90V388M731 240H870" stroke="#514052" stroke-width="4"/><circle cx="847" cy="250" r="8" fill="#b0935c"/><circle cx="801" cy="278" r="62" fill="transparent" class="target"/><g class="hot-label" transform="translate(754 305)"><rect width="94" height="23" rx="2"/><text x="47" y="15" text-anchor="middle">SECRET PANEL</text></g></g>
  <!-- siamese staring right -->
  <g class="hotspot" role="button" tabindex="0" data-action="item" data-item="feather" data-name="Siamese cat"><ellipse cx="330" cy="420" rx="48" ry="25" fill="#c9c1ac"/><circle cx="358" cy="385" r="31" fill="#e4dcc5"/><path d="M339 369L332 340L354 360M369 360L390 340L384 372" fill="#e1dac3"/><path d="M345 361L342 392H374L371 361Z" fill="#322138"/><circle cx="348" cy="379" r="4" fill="#69abc3"/><circle cx="369" cy="379" r="4" fill="#69abc3"/><ellipse cx="358" cy="385" rx="76" ry="62" fill="transparent" class="target"/><g class="hot-label" transform="translate(320 438)"><rect width="82" height="23" rx="2"/><text x="41" y="15" text-anchor="middle">SIAMESE</text></g></g>
  <!-- door at far right / thorn -->
  <g class="hotspot" role="button" tabindex="0" data-action="door" data-name="Wrought-iron door"><rect x="914" y="170" width="70" height="270" fill="#17121b" stroke="#5a4a5d" stroke-width="6"/><path d="M950 170V440M914 240H984M914 320H984M914 400H984" stroke="#a18a61" stroke-width="4"/><circle cx="950" cy="303" r="9" fill="#b49a67"/><circle cx="950" cy="303" r="30" fill="transparent" class="target"/><g class="hot-label" transform="translate(904 330)"><rect width="86" height="23" rx="2"/><text x="43" y="15" text-anchor="middle">IRON DOOR</text></g></g>
  <ellipse cx="180" cy="375" rx="100" ry="90" fill="url(#moon)"/>`;
  return `<svg viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Gothic Victorian parlor">${art}</svg>`;
}

function clueMarkers(view){
  const markers={
    0:[['CHARM','168','373'],['MOON','310','359'],['CANDLE','457','355'],['MAGNIFY','585','385'],['CLOCK','782','108']],
    1:[['IRON KEY','885','243'],['RUNE TILES','484','229'],['SILVER BELL','620','229'],['SEALED LETTER','604','350']],
    2:[['CLOCK 9 · 4','500','129'],['SECRET PANEL','801','278'],['FEATHER','358','385'],['IRON DOOR','950','303']]
  };
  return (markers[view]||[]).map(([label,x,y])=>`<g class="clue-marker" transform="translate(${x} ${y})" aria-label="${label} clue"><circle r="27"/><circle r="33"/><text y="3">✧</text></g>`).join('');
}

function render(){
  document.getElementById('scene').innerHTML=svgFrame(view).replace('</svg>','<g class="clue-markers">'+clueMarkers(view)+'</g></svg>');
  document.querySelectorAll('#scene .hotspot').forEach(el=>{el.addEventListener('click',onHotspot);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')onHotspot.call(el,e)})});
  document.querySelectorAll('#view-dots button').forEach((b,i)=>b.classList.toggle('active',i===view));
  document.getElementById('view-label').textContent=scenes[view].label;
  document.getElementById('scene-caption').textContent=scenes[view].caption;
  document.getElementById('objective-text').textContent=scenes[view].objective;
  document.getElementById('journal-text').textContent=scenes[view].journal;
}

function onHotspot(e){
  e.preventDefault();const action=this.dataset.action,name=this.dataset.name;
  if(action==='item'){collectItem(this.dataset.item,name)}
  if(action==='clock')openClock();
  if(action==='panel')openPanel();
  if(action==='door')openDoor();
}

function collectItem(id,name){
  if(captured.includes(id)){toast(name+' has already surrendered its secret.');return}
  captured.push(id);inventory.push(id);renderInventory();updateProgress();toast(id==='key'||id==='thorn'?`${name} added to your pockets.`:`The ${name} watches from the dark—and yields a relic.`);
  if(captured.length===4){toast('A clue stirs: “Nine for the moon, four for the raven.”')}
}

function renderInventory(){
  const el=document.getElementById('inventory');if(!inventory.length){el.innerHTML='<div class="empty-slot">The house has not yet yielded its secrets…</div>';return}
  el.innerHTML=inventory.map(id=>`<button class="item-slot" data-id="${id}" title="${ITEM_DATA[id].name}" aria-label="${ITEM_DATA[id].name}"><span class="item-icon">${ITEM_DATA[id].icon}</span><span class="item-name">${ITEM_DATA[id].name}</span></button>`).join('');
  el.querySelectorAll('.item-slot').forEach(b=>b.onclick=()=>toggleSelect(b));
  el.scrollLeft=el.scrollWidth;
}

function toggleSelect(b){const id=b.dataset.id;if(b.classList.contains('selected')){b.classList.remove('selected');selected=selected.filter(x=>x!==id)}else{if(selected.length>=2){document.querySelectorAll('.item-slot.selected').forEach(x=>x.classList.remove('selected'));selected=[]}b.classList.add('selected');selected.push(id)}document.getElementById('combine-button').disabled=selected.length!==2}

function updateProgress(){const n=captured.length;document.getElementById('progress-label').innerHTML=`${n} <i>/</i> 10 relics`;document.getElementById('progress-fill').style.width=(n/10*100)+'%'}

function moveView(delta){view=(view+delta+scenes.length)%scenes.length;render();}
function initDots(){const dots=document.getElementById('view-dots');dots.innerHTML=scenes.map((_,i)=>`<button class="view-dot${i===0?' active':''}" aria-label="View ${i+1}" data-view="${i}"></button>`).join('');dots.querySelectorAll('button').forEach(b=>b.onclick=()=>{view=+b.dataset.view;render()})}

function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(el.hideTimer);el.hideTimer=setTimeout(()=>el.classList.remove('show'),2800)}

function openDialog(html){const layer=document.getElementById('dialog-layer');layer.innerHTML=`<div class="dialog-card">${html}</div>`;layer.classList.add('open')}
function closeDialog(){document.getElementById('dialog-layer').classList.remove('open')}

function openClock(){
  if(clockSolved){openDialog('<div class="dialog-kicker">CLOCK CIPHER · RESOLVED</div><h2>The hands stand still.</h2><p>The hidden mechanism has yielded a silver collar bell.</p><div class="dialog-actions"><button class="action-button primary" onclick="closeDialog()">RETURN</button></div>');return}
  openDialog(`<div class="dialog-kicker">CLOCK CIPHER</div><h2>Turn the hands of night</h2><p>Find the two numbers hidden in the house.<br><span class="subtle">Moonlight marks the hour. Raven ink marks the minute.</span></p><div class="puzzle-code"><input id="hour" inputmode="numeric" maxlength="2" aria-label="Hour"><input id="minute" inputmode="numeric" maxlength="2" aria-label="Minute"></div><div class="dialog-actions"><button class="action-button" onclick="closeDialog()">NOT YET</button><button class="action-button primary" onclick="solveClock()">SET THE CLOCK</button></div>`);
}
function solveClock(){const h=document.getElementById('hour').value.trim(),m=document.getElementById('minute').value.trim();if(h==='9'&&m==='4'){clockSolved=true;collectItem('bell','Silver collar bell');openDialog('<div class="dialog-kicker">CIPHER COMPLETE</div><h2>Four beats in the moon</h2><p>The clock springs open. Inside, a silver collar bell is tied with a black ribbon.</p><div class="dialog-actions"><button class="action-button primary" onclick="closeDialog()">TAKE THE BELL</button></div>')}else{toast('The clock shivers—and remains shut.')} }

function openPanel(){
  if(panelSolved){openDialog('<div class="dialog-kicker">SECRET PANEL · OPEN</div><h2>The passage waits.</h2><p>The rune-marked compartment is empty now. The wrought-iron door is closer.</p><div class="dialog-actions"><button class="action-button primary" onclick="closeDialog()">RETURN</button></div>');return}
  openDialog(`<div class="dialog-kicker">SECRET PANEL</div><h2>A little silver music</h2><p>Three relics bear the manor’s final sigil. Combine the clock bell with moonlight, or with the rune tiles, to choose the proper rite.</p><div class="puzzle-runes"><span class="rune">☾</span><span class="rune">ᚱ</span><span class="rune">⚿</span></div><p class="subtle">Select items in your pockets, then press Combine.</p><div class="dialog-actions"><button class="action-button" onclick="closeDialog()">RETURN</button></div>`);
}

function combineSelected(){
  if(selected.length!==2)return;
  const pair=[...selected].sort().join('|');
  if((pair.includes('bell')&&pair.includes('moon'))||(pair.includes('bell')&&pair.includes('runes'))){
    panelSolved=true;selected=[];document.querySelectorAll('.item-slot.selected').forEach(x=>x.classList.remove('selected'));document.getElementById('combine-button').disabled=true;
    openDialog('<div class="dialog-kicker">THE PANEL OPENS</div><h2>Silver summons moonlight</h2><p>As the bell rings, the rune tiles align. Behind the velvet panel waits the Thorn Key—and beyond it, the wrought-iron door.</p><div class="dialog-actions"><button class="action-button primary" onclick="takeThornKey()">TAKE THE THORN KEY</button></div>');
  }else{toast('The relics resist each other. Try a bell with moonlight.');}
}
function takeThornKey(){collectItem('thorn','Thorn Key');closeDialog();view=2;render();toast('The panel clicks shut behind you. Search the last door.')}

function openDoor(){
  if(inventory.includes('thorn'))openVictory();else openDialog('<div class="dialog-kicker">WROUGHT-IRON DOOR</div><h2>A thorned lock bars the way.</h2><p>The lock has no ordinary keyhole. The manor seems to be asking for silver, moonlight, and a little courage.</p><div class="dialog-actions"><button class="action-button primary" onclick="closeDialog()">RETURN</button></div>')
}

function openVictory(){openDialog(`<div class="victory-seal">☾</div><div class="dialog-kicker">MIDNIGHT ESCAPED</div><h2>The Gloam &amp; Whisker</h2><p>You found ${captured.length} relics and returned the manor to silence.<br>The cats watch you leave—not as captors, but as witnesses.</p><div class="dialog-actions"><button class="action-button" onclick="closeDialog()">ADMIRE THE NIGHT</button><button class="action-button primary" onclick="replay()">PLAY AGAIN</button></div>`)}
function replay(){location.reload()}

function initSound(){try{window.AudioContext=window.AudioContext||window.webkitAudioContext;window.__audio=new AudioContext()}catch(e){}}
function playCue(kind='tick'){if(!soundOn||!window.__audio)return;const ctx=window.__audio;if(ctx.state==='suspended')ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind==='purr'?'sine':'triangle';o.frequency.value=kind==='purr'?92:240;g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(kind==='purr'?0.025:.018,ctx.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.19)}

document.getElementById('prev-view').onclick=()=>moveView(-1);document.getElementById('next-view').onclick=()=>moveView(1);document.getElementById('combine-button').onclick=combineSelected;
document.getElementById('sound-toggle').onclick=e=>{soundOn=!soundOn;initSound();e.currentTarget.title=soundOn?'Sound on':'Sound off';document.getElementById('sound-icon').textContent=soundOn?'♫':'♩';if(soundOn)playCue('purr')};
document.getElementById('hint-button').onclick=()=>{if(hintCount>0){hintCount--;document.getElementById('hint-count').textContent=hintCount;toast(view===0?'The black cat guards a charm. The moon-white cat marks the moon.':view===1?'The Siamese look toward the clock. Their paws hide rune and bell.':'Set the clock to nine, then four.');playCue('purr')}else toast('The cats have no more hints to spare.')};
document.getElementById('journal-toggle').onclick=e=>{const list=document.getElementById('clue-list'),open=list.hidden;list.hidden=!open;e.currentTarget.setAttribute('aria-expanded',open?'true':'false');e.currentTarget.querySelector('span:last-child').textContent=open?'－':'＋'};
window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')moveView(-1);if(e.key==='ArrowRight')moveView(1);if(e.key==='Escape')closeDialog()});
initDots();render();initSound();
