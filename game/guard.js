/* 02e Counterpoint Guard: the rest beat is a decision, not a pass.
   Ending a hero turn without attacking or using a skill puts that hero
   in Guard stance: the next enemy hit on them deals 2 less damage
   (minimum 1), named in every forecast and in the enemy-intent preview,
   then the Guard is spent. Guard also expires when that hero's next
   turn begins. Enemy AI scores guarded heroes lower, so Guarding the
   hero the intent preview names can redirect the whole enemy turn.
   Loaded after finale.js, before engine.js; uses say()/pops/label()
   and sfx() at call time, never at load time. */
const guardPenalty=(u,t)=>t&&t.guard&&u.side!==t.side?2:0;
function takeGuard(u){
  if(!u||u.side!=='ally'||u.hp<=0)return false;
  u.guard=true;
  pops.push({x:u.x,y:u.y,text:'GUARD -2'});
  say(label(u)+' takes Counterpoint Guard: next enemy hit deals 2 less.');
  if(typeof sfx==='function')sfx('move');
  return true;
}
function spendGuard(u,t){
  if(!t||!t.guard||u.side===t.side)return false;
  t.guard=false;
  pops.push({x:t.x,y:t.y,text:'GUARD SPENT'});
  say(label(t)+' Guard absorbs 2 damage and is spent.');
  return true;
}
function expireGuard(u){
  if(!u||!u.guard)return false;
  u.guard=false;
  return true;
}
