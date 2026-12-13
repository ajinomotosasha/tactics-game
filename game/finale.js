/* 02d Pentatonic Finale: the whole squad is one instrument.
   Every hero attack or skill sounds that hero's tone (Do/Re/Mi/Fa/Sol).
   Sound all five distinct tones inside one round and the Finale fires
   once: every living hero heals 2 and the squad glows. Tones reset each
   round, so the player plans the order of the whole round, not one unit.
   Kept separate so the round-planning rule has one testable home.
   Loaded after echo.js, before engine.js; uses say()/pops/label() and
   sfx() at call time, never at load time. */
function soundTone(u){
  if(!u||u.side!=='ally'||!TYPES[u.type].tone)return false;
  if(!S.tones)S.tones=[];
  const tone=TYPES[u.type].tone;
  if(!S.tones.includes(tone)){
    S.tones.push(tone);
    pops.push({x:u.x,y:u.y,text:'♪ '+tone+' '+S.tones.length+'/5'});
    say(label(u)+' sounds '+tone+' ('+S.tones.length+'/5 tones this round).');
  }
  if(S.tones.length>=5&&!S.finale){
    S.finale=true;
    for(const h of S.units.filter(t=>t.side==='ally'&&t.hp>0)){
      h.hp=Math.min(TYPES[h.type].hp,h.hp+2);
      pops.push({x:h.x,y:h.y,text:'FINALE +2'});
    }
    say('Pentatonic Finale! Do-Re-Mi-Fa-Sol all sounded: every hero heals 2.');
    if(typeof sfx==='function')sfx('ko');
    return true;
  }
  return false;
}
function resetFinale(){S.tones=[];S.finale=false}
const finalePips=()=>TONES.map(t=>'<span class="fpip'+((S.tones||[]).includes(t)?' lit':'')+'" data-tone="'+t+'">'+t+'</span>').join('');
