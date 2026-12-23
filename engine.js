(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.Durak=e;})(globalThis,function(){
const SUITS=['♠','♥','♣','♦'],RANKS=['6','7','8','9','10','B','D','K','A'];
const cardValue=(c,t)=>c.rank+(c.suit===t?20:0);
function beats(c,a,t){return(c.suit===a.suit&&c.rank>a.rank)||(c.suit===t&&a.suit!==t)}
function create(random=Math.random){
 const deck=SUITS.flatMap(s=>RANKS.map((r,i)=>({id:s+r,suit:s,rank:i,label:r})));
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 const trump=deck[0].suit,trumpCard=deck[0],hands=[[],[]];
 for(let i=0;i<6;i++)for(let p=0;p<2;p++)hands[p].push(deck.pop());
 const lowest=p=>Math.min(...hands[p].filter(c=>c.suit===trump).map(c=>c.rank));
 const attacker=lowest(0)===lowest(1)?Math.floor(random()*2):lowest(0)<lowest(1)?0:1;
 return {deck,trump,trumpCard,hands,attacker,table:[],discard:[],limit:Math.min(6,hands[1-attacker].length),phase:'attack',round:1,result:null,last:'',moves:0};
}
const ranks=s=>new Set(s.table.flatMap(p=>p.defense?[p.attack.rank,p.defense.rank]:[p.attack.rank]));
const actor=s=>s.phase==='attack'||s.phase==='throw'?s.attacker:s.phase==='defend'?1-s.attacker:null;
function legal(s,p){if(actor(s)!==p)return [];const h=s.hands[p];
 if(s.phase==='defend'){const pair=s.table.find(x=>!x.defense);return pair?h.filter(c=>beats(c,pair.attack,s.trump)):[]}
 if(s.table.length>=s.limit)return [];const r=ranks(s);return h.filter(c=>!s.table.length||r.has(c.rank));
}
function actions(s,p){if(actor(s)!==p)return [];if(s.phase==='defend')return ['take'];if(s.phase==='throw')return ['finish'];if(s.phase==='attack'&&s.table.length)return ['pass'];return []}
function finish(s,taken){
 const a=s.attacker,d=1-a,cards=s.table.flatMap(p=>p.defense?[p.attack,p.defense]:[p.attack]);
 if(taken)s.hands[d].push(...cards);else s.discard.push(...cards);
 s.table=[];for(const p of [a,d])while(s.hands[p].length<6&&s.deck.length)s.hands[p].push(s.deck.pop());
 s.moves++;s.last=taken?(d===0?'Du hast aufgenommen.':'Kira hat aufgenommen.'):'Angriff abgewehrt.';
 if(!s.deck.length&&(!s.hands[0].length||!s.hands[1].length)){s.result=!s.hands[0].length&&!s.hands[1].length?'draw':!s.hands[0].length?'win':'loss';s.phase='over';return}
 s.attacker=taken?a:d;s.phase='attack';s.limit=Math.min(6,s.hands[1-s.attacker].length);s.round++;
}
function play(s,p,id){if(!legal(s,p).some(c=>c.id===id))return false;
 const h=s.hands[p],card=h.splice(h.findIndex(c=>c.id===id),1)[0];s.moves++;
 if(s.phase==='defend'){s.table.find(x=>!x.defense).defense=card;s.phase='attack';s.last='Karte abgewehrt.';
  if(s.table.length>=s.limit||!s.hands[s.attacker].length||!s.hands[1-s.attacker].length)finish(s,false);
 }else{const throwing=s.phase==='throw';s.table.push({attack:card,defense:null});s.last=throwing?'Eine Karte nachgelegt.':'Angriff gespielt.';if(!throwing)s.phase='defend';else if(s.table.length>=s.limit||!s.hands[s.attacker].length)finish(s,true)}
 return true;
}
function act(s,p,action){if(!actions(s,p).includes(action))return false;
 if(action==='take'){s.phase='throw';s.moves++;s.last=p===0?'Du nimmst auf.':'Kira nimmt auf.';if(!legal(s,s.attacker).length)finish(s,true)}
 else finish(s,action==='finish');return true;
}
function choose(s,p){
 const own=s.hands[p],t=s.trump,opts=legal(s,p).slice().sort((a,b)=>cardValue(a,t)-cardValue(b,t));
 if(s.phase==='defend'){if(!opts.length)return {action:'take'};const best=opts[0],pair=s.table.find(x=>!x.defense);
  if(s.deck.length>5&&own.length>=4&&best.suit===t&&best.rank>=6&&pair.attack.suit!==t&&pair.attack.rank<4)return {action:'take'};return {id:best.id}}
 if(s.phase==='throw')return opts.length?{id:opts[0].id}:{action:'finish'};
 if(!s.table.length){const sorted=opts.sort((a,b)=>(cardValue(a,t)-own.filter(c=>c.rank===a.rank).length*.65)-(cardValue(b,t)-own.filter(c=>c.rank===b.rank).length*.65));return {id:sorted[0]?.id}}
 if(!opts.length)return {action:'pass'};const best=opts[0];if(s.deck.length>3&&(best.suit===t||best.rank>=6)&&own.length>1)return {action:'pass'};return {id:best.id};
}
return {SUITS,RANKS,create,legal,actions,actor,play,act,choose,beats,cardValue};
});
