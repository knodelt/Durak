const assert=require('node:assert/strict'),E=require('./engine.js');
for(let i=0;i<1000;i++){
 let s=E.create(),k=0;
 while(s.phase!=='over'&&k++<2000){
  const cards=[...s.deck,...s.hands.flat(),...s.discard,...s.table.flatMap(x=>[x.attack,x.defense].filter(Boolean))];
  assert.equal(cards.length,36);assert.equal(new Set(cards.map(c=>c.id)).size,36);
  assert(s.table.length<=s.limit);
  const p=E.actor(s),m=E.choose(s,p);assert(m.id?E.play(s,p,m.id):E.act(s,p,m.action));
 }
 assert.equal(s.phase,'over');
}
console.log('1000 vollständige Partien: Kartenbestand, gültige Züge und Spielende geprüft.');
