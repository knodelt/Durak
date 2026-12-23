(()=>{'use strict';
const E=Durak,$=id=>document.getElementById(id),dialog=$('dialog'),names={'♠':'Pik','♥':'Herz','♣':'Kreuz','♦':'Karo'},rankNames={B:'Bube',D:'Dame',K:'König',A:'Ass'};
let s,timer,settled=false,overlay='',seen=new Set(),audio;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let stats=read('durak-stats-v1',{win:0,loss:0,draw:0}),sound=read('durak-sound-v1',true);
const stored=read('durak-game-v1',null);s=stored?.state?.hands&&stored.state.phase!=='over'?stored.state:E.create();
function store(){save('durak-game-v1',{state:s})}
const isRed=c=>c.suit==='♥'||c.suit==='♦';
function card(c,cls='',button=false){
 const el=document.createElement(button?'button':'div');el.className='playing-card '+cls;
 if(!c){el.classList.add('back');el.innerHTML='<span class="back-ink">D</span>';el.setAttribute('aria-hidden','true');return el}
 if(isRed(c))el.classList.add('red');
 el.setAttribute('aria-label',names[c.suit]+' '+(rankNames[c.label]||c.label));el.dataset.card=c.id;
 const corner='<span class="corner"><span>'+c.label+'</span><span class="suit">'+c.suit+'</span></span>';
 let center=c.rank<5?'<span class="card-center pip-grid">'+Array.from({length:Number(c.label)},()=>'<span>'+c.suit+'</span>').join('')+'</span>':c.label==='A'?'<span class="card-center">'+c.suit+'</span>':'<span class="card-center royal">'+c.label+'<span class="royal-suit">'+c.suit+'</span></span>';
 el.innerHTML=corner+center+corner.replace('corner"','corner bottom-corner"');return el;
}
function tick(kind='card'){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});const n=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;n.type='triangle';n.frequency.setValueAtTime(kind==='win'?480:kind==='take'?115:190,now);n.frequency.exponentialRampToValueAtTime(kind==='win'?780:65,now+.11);g.gain.setValueAtTime(.055,now);g.gain.exponentialRampToValueAtTime(.001,now+.16);n.connect(g).connect(audio.destination);n.start(now);n.stop(now+.17);}catch{}}
function fitHand(){
 const hand=$('hand'),el=hand.firstElementChild;if(el){const n=hand.children.length,w=el.offsetWidth,avail=hand.clientWidth-16;
 const spacing=n<=1?0:Math.min(w-8,(avail-w)/(n-1));const min=32;
 hand.style.setProperty('--overlap',Math.min(0,Math.max(min,spacing)-w)+'px');hand.classList.toggle('long-hand',n>1&&spacing<min);}
 const enemy=$('enemy-hand'),ec=enemy.firstElementChild;if(ec){const n=enemy.children.length,w=ec.offsetWidth,spacing=Math.min(w*.53,(enemy.clientWidth-20-w)/Math.max(1,n-1));enemy.style.setProperty('--enemy-overlap',(Math.max(5,spacing)-w)+'px')}
}
function render(){
 const old=seen;seen=new Set();
 $('enemy-count').textContent=s.hands[1].length;$('player-count').textContent=s.hands[0].length;$('deck-count').textContent=s.deck.length;$('discard-count').textContent=s.discard.length;
 $('round').textContent='Runde '+String(s.round).padStart(2,'0');$('player-role').textContent=s.phase==='over'?'Spiel beendet':s.attacker===0?'Angreifer':'Verteidiger';
 $('trump-symbol').textContent=s.trump;$('trump-symbol').classList.toggle('red-suit',isRed({suit:s.trump}));$('wins').textContent=stats.win;$('losses').textContent=stats.loss;
 $('sound').textContent=sound?'♪':'♩';$('sound').setAttribute('aria-pressed',String(sound));
 const enemy=$('enemy-hand');enemy.replaceChildren();s.hands[1].forEach((_,i)=>{const a=card(null);a.style.setProperty('--tilt',((i-(s.hands[1].length-1)/2)*1.8)+'deg');enemy.append(a)});
 const deck=$('deck-visual');deck.replaceChildren();if(s.deck.length){deck.append(card(s.trumpCard,'trump-card'));if(s.deck.length>1)deck.append(card(null,'stack-card'))}else{const d=document.createElement('div');d.className='empty-deck';d.textContent='—';deck.append(d)}
 const board=$('board');board.replaceChildren();board.dataset.size=s.table.length;
 if(!s.table.length){const empty=document.createElement('div');empty.className='empty-table';empty.textContent='Spielmitte';board.append(empty)}
 s.table.forEach(p=>{const pair=document.createElement('div');pair.className='pair'+(!p.defense?' uncovered':'');[p.attack,p.defense].filter(Boolean).forEach((c,i)=>{const el=card(c,(i?'defense ':'')+(!old.has(c.id)?'fresh':''));pair.append(el);seen.add(c.id)});board.append(pair)});
 const hand=$('hand'),valid=new Set(E.legal(s,0).map(c=>c.id)),scroll=hand.scrollLeft;hand.replaceChildren();const sorted=s.hands[0].slice().sort((a,b)=>(a.suit===s.trump)-(b.suit===s.trump)||E.SUITS.indexOf(a.suit)-E.SUITS.indexOf(b.suit)||a.rank-b.rank);
 sorted.forEach((c,i)=>{const el=card(c,valid.has(c.id)?'legal':'',true);el.style.setProperty('--z',i+1);el.disabled=!valid.has(c.id);el.addEventListener('click',()=>move(0,{id:c.id}));hand.append(el)});
 const a=$('actions');a.replaceChildren();E.actions(s,0).forEach(action=>{const b=document.createElement('button');b.className='action-btn'+(action==='take'?' take':'');b.textContent={take:'Karten aufnehmen',pass:'Angriff beenden',finish:'Aufnahme bestätigen'}[action];b.addEventListener('click',()=>move(0,{action}));a.append(b)});
 let title,detail,note='';const human=E.actor(s)===0;
 if(s.phase==='over'){title=s.result==='win'?'Du gewinnst.':s.result==='loss'?'Du bist Durak.':'Unentschieden.';detail='Die Partie ist beendet.'}
 else if(!human){title='Kira überlegt …';detail=s.phase==='defend'?'Sie versucht, deinen Angriff abzuwehren.':s.phase==='throw'?'Sie kann weitere Karten nachlegen.':'Die Gegnerin ist am Zug.';note='Warte auf den nächsten Zug.'}
 else if(s.phase==='defend'){title='Deine Verteidigung';detail=valid.size?'Schlage die offene Karte.':'Keine passende Karte. Du musst aufnehmen.';note=valid.size?'Spielbare Karten sind hell markiert.':'Du kannst den Angriff nicht abwehren.'}
 else if(s.phase==='throw'){title='Kira nimmt auf';detail=valid.size?'Lege passende Karten nach oder bestätige.':'Bestätige die Aufnahme.';note='Gleiche Werte dürfen nachgelegt werden.'}
 else if(s.table.length){title='Dein Angriff';detail=valid.size?'Lege einen passenden Wert nach oder beende.':'Beende den abgewehrten Angriff.';note='Werte vom Tisch dürfen nachgelegt werden.'}
 else{title='Dein Angriff';detail='Wähle die Karte, mit der du angreifen willst.';note='Tippe eine Karte, um sie zu spielen.'}
 $('status-title').textContent=title;$('status-detail').textContent=detail;$('hand-note').textContent=note;fitHand();hand.scrollLeft=scroll;store();
}
function move(p,m){if(E.actor(s)!==p||dialog.open)return;const ok=m.id?E.play(s,p,m.id):E.act(s,p,m.action);if(!ok)return;tick(m.action==='take'?'take':'card');if(p===0&&navigator.vibrate)navigator.vibrate(12);render();next()}
function next(){clearTimeout(timer);if(dialog.open)return;if(s.phase==='over'){if(!settled){settled=true;stats[s.result]++;save('durak-stats-v1',stats);render();timer=setTimeout(result,620)}return}if(E.actor(s)===1)timer=setTimeout(()=>move(1,E.choose(s,1)),600+Math.random()*400)}
function newGame(){clearTimeout(timer);if(dialog.open)dialog.close();overlay='';settled=false;seen=new Set();s=E.create();render();next()}
function show(title,body,buttons){clearTimeout(timer);$('dialog-content').innerHTML='<div class="dialog-top"><h2>'+title+'</h2><button class="dialog-close" aria-label="Schließen">×</button></div><div class="dialog-body">'+body+'</div><div class="dialog-buttons"></div>';
 $('dialog-content').querySelector('.dialog-close').onclick=()=>dialog.close();const box=$('dialog-content').querySelector('.dialog-buttons');buttons.forEach((b,i)=>{const el=document.createElement('button');el.textContent=b[0];if(i===0)el.className='primary';el.onclick=b[1];box.append(el)});if(!dialog.open)dialog.showModal();}
function rules(){overlay='rules';show('So spielst du','<p>Werde alle Karten los. Wer als Letzter Karten hat, ist der Durak.</p><ol><li><b>Angriff:</b> Spiele eine Karte. Weitere Karten müssen denselben Wert wie eine Karte auf dem Tisch haben.</li><li><b>Verteidigung:</b> Schlage mit einer höheren Karte derselben Farbe oder mit Trumpf. Trumpf schlägt nur ein höherer Trumpf.</li><li><b>Aufnehmen:</b> Kannst oder willst du nicht schlagen, nimm alle Karten vom Tisch auf. Der Gegner darf passende Karten nachlegen.</li><li><b>Rundenende:</b> Bei erfolgreicher Abwehr greift der Verteidiger als Nächstes an. Sonst bleibt der Angreifer gleich. Beide ziehen auf sechs Karten nach, zuerst der Angreifer.</li><li>Maximal sechs Angriffskarten pro Runde, nie mehr als der Verteidiger zu Beginn hatte. Sind beide Hände bei leerem Stapel gleichzeitig leer, ist es remis.</li></ol>',[['Weiterspielen',()=>dialog.close()]])}
function menu(){overlay='menu';show('Spielmenü','<p>Klassisches Durak · 36 Karten · Duell gegen Kira</p><p>Deine Bilanz: <b>'+stats.win+' Siege</b> · '+stats.loss+' Niederlagen · '+stats.draw+' Remis</p>',[['Weiterspielen',()=>dialog.close()],['Spielregeln',rules],['Neues Spiel',confirmNew],['Ton '+(sound?'ausschalten':'einschalten'),()=>{toggle();menu()}]])}
function confirmNew(){overlay='confirm';show('Neu mischen?','<p>Die laufende Partie wird beendet. Sie zählt nicht als Niederlage.</p>',[['Neue Partie starten',newGame],['Abbrechen',()=>dialog.close()]])}
function result(){overlay='result';tick(s.result==='win'?'win':'take');show(s.result==='win'?'Gewonnen!':s.result==='loss'?'Verloren.':'Unentschieden','<div class="result-sign '+(s.result==='loss'?'loss':'')+'">'+(s.result==='draw'?'REMIS':'DURAK.')+'</div><p>'+(s.result==='win'?'Kira bleibt mit Karten zurück. Du bist den Durak-Titel los.':s.result==='loss'?'Du trägst den Durak-Titel. Zeit für eine Revanche.':'Ihr habt beide keine Karten mehr.')+'</p><p>'+s.round+' Runden · '+stats.win+' Siege · '+stats.loss+' Niederlagen</p>',[['Revanche',newGame],['Spieltisch ansehen',()=>dialog.close()]])}
function toggle(){sound=!sound;save('durak-sound-v1',sound);render();if(sound)tick()}
$('new-game').onclick=()=>s.phase==='over'?newGame():confirmNew();$('rules').onclick=rules;$('menu').onclick=menu;$('sound').onclick=toggle;$('home').onclick=e=>{e.preventDefault();menu()};dialog.addEventListener('close',()=>{overlay='';next()});window.addEventListener('resize',fitHand);render();next();
})();
