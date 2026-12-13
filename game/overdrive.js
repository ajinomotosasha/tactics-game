/* 02 Resonance Overdrive: chain charging, the Ignite-or-Bank choice, resets.
   A hero KO charges the Resonance Chain (+1 hero damage, stacking to +2).
   Reaching +2 readies Overdrive instead of firing it: the player chooses
   Ignite (+1 further damage on every hero attack this round) or Bank
   (spend the Chain so the next hero skill hits or heals for +2).
   Chain, readiness, bank and Overdrive all reset each round or when a
   hero falls. Kept separate from the engine so the signature mechanic
   has one small, testable home. */
const overdriveBonus=u=>u.side==='ally'&&S.overdrive?1:0;
function chargeChain(attacker){
  if(attacker.side!=='ally')return;
  S.chain=Math.min(2,(S.chain||0)+1);
  pops.push({x:attacker.x,y:attacker.y,text:'CHAIN +'+S.chain});
  say('Resonance Chain rises to +'+S.chain+' hero damage.');
  if(S.chain>=2&&!S.overdrive&&!S.overdriveReady&&!S.banked){
    S.overdriveReady=true;
    pops.push({x:attacker.x,y:attacker.y,text:'OVERDRIVE READY'});
    say('Overdrive ready: Ignite for +1 on every hero attack, or Bank it for +2 on the next skill.');
    if(typeof sfx==='function')sfx('ko');
  }
}
function igniteOverdrive(){
  if(!S.overdriveReady)return false;
  S.overdriveReady=false;S.overdrive=true;
  say('Resonance Overdrive ignited: every hero attack gains +1 more damage this round.');
  if(typeof sfx==='function')sfx('ko');
  if(typeof render==='function')render();
  return true;
}
function bankOverdrive(){
  if(!S.overdriveReady)return false;
  S.overdriveReady=false;S.banked=true;
  say('Overdrive banked: the next hero skill hits or heals for +2, spending the Chain.');
  if(typeof render==='function')render();
  return true;
}
function consumeBank(){
  if(!S.banked)return 0;
  S.banked=false;S.chain=0;
  say('Banked Overdrive spent: skill +2, Resonance Chain reset.');
  return 2;
}
function breakChain(){
  if(S.chain||S.overdrive||S.overdriveReady||S.banked){
    S.chain=0;S.overdrive=false;S.overdriveReady=false;S.banked=false;
    say('Resonance Chain broken.');
  }
}
function resetChain(){S.chain=0;S.overdrive=false;S.overdriveReady=false;S.banked=false}
