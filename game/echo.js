/* 02c Resonance Echo: spatial tone zones left by hero skills.
   State machine: Idle -> SkillCast/ToneMatchAttack -> EchoSpawn ->
   MergeCheck -> Decay (one step at each new round, gone after 2 rounds).
   A hero skill, or a normal attack made from a tone-matched ◆ tile, leaves
   an Echo of that hero's tone on the target tile for 2 rounds. A hero
   standing in an Echo gains +1 attack (+2 when merged); an enemy standing
   in an Echo attacks for -1 (-2 merged) and a Cascade onto a merged Echo
   strikes for 2 instead of 1. A second Echo on the same tile merges:
   stack 2, timer refreshed. Enemy AI avoids Echo tiles unless braving one
   finishes a weak hero. Kept separate so the zone rules have one testable
   home. Loaded after resonance.js, before engine.js; uses say()/pops/label()
   at call time, never at load time. */
const echoAt=(x,y)=>(S.echoes||[]).find(e=>e.x===x&&e.y===y)||null;
const echoBonus=u=>u.side==='ally'&&echoAt(u.x,u.y)?echoAt(u.x,u.y).stack:0;
const echoPenalty=u=>u.side==='foe'&&echoAt(u.x,u.y)?echoAt(u.x,u.y).stack:0;
function spawnEcho(x,y,tone,source){
  if(!S.echoes)S.echoes=[];
  const old=echoAt(x,y);
  if(old){
    old.stack=Math.min(2,old.stack+1);old.turns=2;old.tone=tone;
    pops.push({x,y,text:'ECHO MERGE x'+old.stack});
    say('Resonance Echoes merge on one tile: Cascade x2, hero +'+old.stack+', enemy -'+old.stack+' for 2 rounds.');
    return old;
  }
  const e={x,y,tone,turns:2,stack:1};
  S.echoes.push(e);
  pops.push({x,y,text:'ECHO '+tone});
  say((source?label(source)+' leaves':'')+' a '+tone+' Resonance Echo for 2 rounds: hero +1, enemy -1 on that tile.');
  return e;
}
function decayEchoes(){
  if(!S.echoes||!S.echoes.length)return;
  S.echoes.forEach(e=>e.turns--);
  const gone=S.echoes.filter(e=>e.turns<=0);
  S.echoes=S.echoes.filter(e=>e.turns>0);
  gone.forEach(e=>say('The '+e.tone+' Resonance Echo fades.'));
}
/* Forecast trajectory: Echo tiles this unit can reach on its next move,
   so the player plans the merge before committing. */
function echoTrajectory(u){
  if(typeof reach!=='function')return [];
  return reach(u).filter(p=>echoAt(p.x,p.y));
}
