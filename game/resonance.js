/* 02b Resonance field: Cascade KOs and Harmonic Dissonance.
   Cascade: when a hero KO drops an enemy, every other enemy standing on a
   resonance tile beside the fallen one takes 1 Cascade damage; a Cascade KO
   charges the Chain and can cascade once more (depth 2), never further.
   Dissonance: resonance tiles sing for heroes and clash for enemies, so an
   enemy attacking from a ◆ tile deals -1 damage, named in the forecast.
   Kept separate from the engine so the field rules have one testable home.
   Loaded after overdrive.js, before engine.js; uses at()/near()/label()
   from the engine at call time, never at load time. */
const dissonance=u=>u.side==='foe'&&resonance(u.x,u.y)?1:0;
function cascade(x,y,attacker,depth){
  if(!attacker||attacker.side!=='ally'||(depth||0)>=2)return;
  for(const t of S.units.filter(t=>t.hp>0&&t.side==='foe'&&Math.abs(t.x-x)+Math.abs(t.y-y)===1&&(resonance(t.x,t.y)||echoAt(t.x,t.y)))){
    const cd=(echoAt(t.x,t.y)&&echoAt(t.x,t.y).stack>=2)?2:1;
    t.hp=Math.max(0,t.hp-cd);
    pops.push({x:t.x,y:t.y,text:t.hp?'CASCADE -'+cd:'CASCADE KO'});
    say('Resonance Cascade strikes '+label(t)+' (-'+cd+(cd===2?', Echo merge x2':'')+')'+(t.hp?'.':'. '+label(t)+' defeated!'));
    if(!t.hp){chargeChain(attacker);cascade(t.x,t.y,attacker,(depth||0)+1)}
  }
}
