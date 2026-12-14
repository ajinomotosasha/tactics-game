/* 07 Tests: headless checks, not loaded by index.html.
   Run with Node by loading data.js + overdrive.js + resonance.js +
   echo.js + finale.js + guard.js + legend.js + objective.js + encore.js + ai.js +
   engine.js in a VM with a document stub. */
function runResonanceTests(assert){
  assert(MAPS.length===5,'five maps');
  if(typeof LEGEND!=='undefined')assert(LEGEND.length===8&&LEGEND.some(l=>l[0]==='finale')&&LEGEND.some(l=>l[0]==='guard'),'mechanic legend covers eight rules incl Finale and Guard');
  assert(new Set(ALLY.map(a=>TYPES[a].tone)).size===5,'five distinct hero tones for color-coding');
  assert(ALLY.length===5,'five heroes');
  assert(MAPS.every(m=>m.tiles.length===8&&m.tiles.every(r=>r.length===8)),'all maps are 8x8');
  S={map:0,chain:2,units:[{id:0,type:'archer',side:'ally',x:3,y:5,hp:9},{id:1,type:'raider',side:'foe',x:3,y:2,hp:9},{id:2,type:'cleric',side:'ally',x:4,y:5,hp:10}]};
  assert(damage(S.units[0],S.units[1])===7,'archer forecast includes resonance, chain, harmony, and forest');
  assert(harmony(S.units[0])===1,'adjacent heroes sing harmony');
  S.overdrive=true;
  assert(damage(S.units[0],S.units[1])===8,'overdrive adds +1 to the exact forecast');
  assert(forecastParts(S.units[0],S.units[1]).some(p=>p[0]==='Overdrive'),'forecast breakdown names overdrive');
  S.chain=1;S.overdrive=false;S.overdriveReady=false;S.banked=false;S.log=[];
  chargeChain(S.units[0]);
  assert(S.chain===2&&S.overdriveReady===true&&S.overdrive===false,'second KO readies the Ignite-or-Bank choice, not auto-overdrive');
  assert(igniteOverdrive()===true&&S.overdrive===true&&S.overdriveReady===false,'Ignite fires overdrive +1');
  breakChain();
  assert(S.chain===0&&S.overdrive===false&&!S.overdriveReady&&!S.banked,'hero fall breaks chain, choice, bank and overdrive');
  S.chain=1;S.log=[];chargeChain(S.units[0]);
  assert(bankOverdrive()===true&&S.banked===true,'Bank stores the choice for the next skill');
  assert(consumeBank()===2&&S.banked===false&&S.chain===0,'banked skill gains +2 and spends the chain');
  assert(consumeBank()===0,'bank cannot be spent twice');
  S.chain=2;S.overdrive=true;resetChain();
  assert(chainBonus(S.units[0])===0&&overdriveBonus(S.units[0])===0,'round reset clears chain and overdrive');
  assert(TYPES.knight.tone==='Do'&&TYPES.cleric.tone==='Sol','five tone heroes');
  S={map:0,chain:0,units:[{id:0,type:'lancer',side:'ally',x:5,y:1,hp:11},{id:1,type:'raider',side:'foe',x:5,y:4,hp:9}]};
  assert(tileTone(5,1)==='Mi'&&resonanceBonus(S.units[0])===2,'tone match gives +2');
  assert(forecastParts(S.units[0],S.units[1]).some(p=>p[0].includes('Tone match')),'forecast breakdown names tone match');
  assert(MAPS.every(m=>m.foe.length>=5),'every map has enemy force');
  /* Dissonance: enemy on a resonance tile attacks for -1, named in forecast. */
  S={map:0,chain:0,log:[],units:[{id:0,type:'knight',side:'ally',x:2,y:0,hp:14},{id:1,type:'raider',side:'foe',x:2,y:1,hp:9}]};
  assert(resonance(2,1)&&dissonance(S.units[1])===1,'enemy on resonance tile is dissonant');
  assert(damage(S.units[1],S.units[0])===2,'dissonance cuts enemy attack by 1');
  assert(forecastParts(S.units[1],S.units[0]).some(p=>p[0].includes('Dissonance')),'forecast breakdown names dissonance');
  assert(dissonance(S.units[0])===0,'heroes never suffer dissonance');
  /* Cascade: KO beside a resonance-tile enemy strikes it for 1; a cascade
     KO charges the chain and can cascade once more, depth capped at 2. */
  S={map:0,chain:0,log:[],units:[
    {id:0,type:'knight',side:'ally',x:1,y:1,hp:14},
    {id:1,type:'raider',side:'foe',x:2,y:1,hp:1},
    {id:2,type:'raider',side:'foe',x:3,y:2,hp:9},
    {id:3,type:'sniper',side:'foe',x:5,y:1,hp:1}]};
  pops=[];attack(S.units[0],S.units[1]);
  assert(S.units[1].hp===0&&S.chain===1,'hero KO charges chain');
  assert(S.units[2].hp===9,'cascade only hits enemies on resonance tiles');
  S={map:0,chain:0,log:[],units:[
    {id:0,type:'knight',side:'ally',x:1,y:1,hp:14},
    {id:1,type:'raider',side:'foe',x:2,y:2,hp:1},
    {id:2,type:'raider',side:'foe',x:2,y:1,hp:1},
    {id:3,type:'sniper',side:'foe',x:5,y:1,hp:9}]};
  pops=[];attack(S.units[0],S.units[1]);
  assert(S.units[2].hp===0,'cascade KO drops the resonance-tile enemy beside the fallen');
  assert(S.chain===2&&S.overdriveReady===true,'cascade KO charges chain to the Overdrive choice');

  /* Resonance Echo: spawn, merge x2, forecast, decay, cascade x2, AI avoid. */
  S={map:0,chain:0,log:[],echoes:[],units:[
    {id:0,type:'archer',side:'ally',x:3,y:5,hp:9},
    {id:1,type:'raider',side:'foe',x:3,y:2,hp:9},
    {id:2,type:'cleric',side:'ally',x:4,y:5,hp:10}]};
  pops=[];spawnEcho(3,5,'Re',S.units[0]);
  assert(echoAt(3,5).turns===2&&echoBonus(S.units[0])===1,'skill Echo spawns for 2 rounds, hero +1');
  assert(forecastParts(S.units[0],S.units[1]).some(p=>p[0].includes('Echo')),'forecast breakdown names Echo');
  spawnEcho(3,5,'Re',S.units[0]);
  assert(echoAt(3,5).stack===2&&echoBonus(S.units[0])===2,'second Echo merges to x2');
  decayEchoes();assert(echoAt(3,5).turns===1,'Echo decays one round');
  decayEchoes();assert(!echoAt(3,5),'Echo fades after 2 rounds');
  S={map:0,chain:0,log:[],echoes:[{x:2,y:1,tone:'Do',turns:2,stack:2}],units:[
    {id:0,type:'knight',side:'ally',x:1,y:2,hp:14},
    {id:1,type:'raider',side:'foe',x:2,y:2,hp:1},
    {id:2,type:'raider',side:'foe',x:2,y:1,hp:5}]};
  assert(echoPenalty(S.units[2])===2,'merged Echo enemy attack -2');
  pops=[];attack(S.units[0],S.units[1]);
  assert(S.units[2].hp===3,'Cascade onto merged Echo strikes x2');
  S={map:0,chain:0,log:[],echoes:[{x:2,y:4,tone:'Re',turns:2,stack:1}],units:[
    {id:0,type:'knight',side:'ally',x:3,y:6,hp:14},
    {id:1,type:'raider',side:'foe',x:3,y:1,hp:9}]};
  assert(echoTrajectory(S.units[0]).some(p=>p.x===2&&p.y===4),'forecast trajectory finds reachable Echo');
  if(typeof plan==='function'){
    S={map:0,chain:0,log:[],echoes:[{x:3,y:5,tone:'Re',turns:2,stack:2}],units:[
      {id:0,type:'knight',side:'ally',x:3,y:6,hp:14},
      {id:1,type:'raider',side:'foe',x:3,y:3,hp:9}]};
    const pl=plan(S.units[1]);
    assert(!(pl.p.x===3&&pl.p.y===5),'enemy AI avoids merged Echo tile when another attack tile exists');
  }

  /* Pentatonic Finale: five distinct tones in one round heal the squad. */
  S={map:0,chain:0,log:[],echoes:[],tones:[],finale:false,units:ALLY.map((t,i)=>({id:i,type:t,side:'ally',x:i,y:7,hp:5}))};
  pops=[];ALLY.slice(0,4).forEach((t,i)=>soundTone(S.units[i]));
  assert(S.tones.length===4&&!S.finale&&S.units[0].hp===5,'four tones do not fire the Finale yet');
  soundTone(S.units[0]);
  assert(S.tones.length===4,'same tone twice does not double-count');
  assert(soundTone(S.units[4])===true&&S.finale===true,'fifth distinct tone fires the Finale');
  assert(S.units.every(h=>h.hp===7),'Finale heals every hero +2');
  S.units[0].hp=5;soundTone(S.units[4]);
  assert(S.units[0].hp===5,'Finale fires only once per round');
  resetFinale();
  assert(S.tones.length===0&&S.finale===false,'Finale tones reset each round');

  /* Counterpoint Guard: rest beat, forecast -2, spent on hit, AI avoids. */
  S={map:0,chain:0,log:[],echoes:[],units:[
    {id:0,type:'knight',side:'ally',x:3,y:6,hp:14},
    {id:1,type:'raider',side:'foe',x:3,y:5,hp:9},
    {id:2,type:'archer',side:'ally',x:4,y:6,hp:9}]};
  pops=[];assert(takeGuard(S.units[0])===true&&S.units[0].guard===true,'ending without attacking takes Guard');
  assert(damage(S.units[1],S.units[0])===1,'Guard cuts enemy hit by 2, minimum 1');
  assert(forecastParts(S.units[1],S.units[0]).some(p=>p[0]==='Counterpoint Guard'&&p[1]===-2),'forecast breakdown names Counterpoint Guard -2');
  assert(guardPenalty(S.units[0],S.units[1])===0,'Guard never weakens the hero own attack');
  pops=[];attack(S.units[1],S.units[0]);
  assert(S.units[0].hp===13&&S.units[0].guard===false,'Guard absorbs one hit then is spent');
  assert(damage(S.units[1],S.units[0])===2,'spent Guard no longer reduces damage (3 ATK -1 Dissonance)');
  takeGuard(S.units[2]);assert(expireGuard(S.units[2])===true&&!S.units[2].guard,'Guard expires at hero next turn');
  assert(takeGuard(S.units[1])===false,'enemies cannot take Counterpoint Guard');
  if(typeof plan==='function'){
    S={map:0,chain:0,log:[],echoes:[],units:[
      {id:0,type:'knight',side:'ally',x:3,y:6,hp:14,guard:true},
      {id:1,type:'raider',side:'foe',x:3,y:5,hp:9},
      {id:2,type:'archer',side:'ally',x:4,y:5,hp:9}]};
    assert(plan(S.units[1]).t===S.units[2],'enemy AI prefers the unguarded hero');
  }

  /* Objective HUD: campaign/map/enemy progress without changing rules. */
  if(typeof objectiveState==='function'){
    S={map:2,round:4,over:null,units:[
      {id:0,type:'knight',side:'ally',x:0,y:7,hp:14},
      {id:1,type:'archer',side:'ally',x:1,y:7,hp:0},
      {id:2,type:'raider',side:'foe',x:0,y:0,hp:9},
      {id:3,type:'sniper',side:'foe',x:1,y:0,hp:0},
      {id:4,type:'raider',side:'foe',x:2,y:0,hp:0},
      {id:5,type:'warlord',side:'foe',x:3,y:0,hp:12}]};
    const o=objectiveState();
    assert(o.map===3&&o.maps===5&&o.round===4,'objective HUD names map progress and round');
    assert(o.foesLeft===2&&o.foesTotal===4&&o.defeated===2,'objective HUD counts enemies left and defeated');
    assert(o.heroesLeft===1&&o.heroesTotal===2&&o.progress===50,'objective HUD counts heroes and clear progress');
    S.over='win';assert(objectiveState().status==='Victory','objective HUD switches to victory state');
  }

  /* Encore score: performance grade without changing rules. */
  if(typeof encoreState==='function'){
    S={map:0,round:1,chain:0,tones:[],finale:false,over:null,units:[
      {id:0,type:'knight',side:'ally',x:0,y:7,hp:14},
      {id:1,type:'raider',side:'foe',x:0,y:0,hp:9}]};
    assert(encoreState().points===150&&encoreState().grade==='D','encore starts from heroes standing');
    S.units[1].hp=0;S.chain=2;S.tones=['Do','Re','Mi','Fa','Sol'];S.finale=true;S.over='win';
    assert(encoreState().points===1000,'encore counts KO, hero, chain, tones and finale');
    assert(encoreState().grade==='S','clean all-hero clear grades S');
    S.round=5;assert(encoreState().points===900,'slow rounds cost encore points');
    S.units[0].hp=0;S.over='lose';assert(encoreState().grade==='A','encore grade still reflects cleared progress on defeat');
  }

  /* v14.1 polish: threats, lethal, links, undo, Tab order, soft-lock. */
  if(typeof threatsAt==='function'){
    S={map:0,chain:0,log:[],echoes:[],moved:null,over:null,queue:[0,1,2],qi:0,units:[
      {id:0,type:'archer',side:'ally',x:3,y:5,hp:9},
      {id:1,type:'raider',side:'foe',x:3,y:2,hp:4},
      {id:2,type:'cleric',side:'ally',x:4,y:5,hp:10}]};
    assert(threatsAt(3,4).some(e=>e.id===1),'threat-on-hover finds enemy that can strike the tile');
    assert(threatsAt(0,7).length===0,'safe tile has no threat tethers');
    assert(isLethal(S.units[0],S.units[1])===true,'KILL when exact forecast defeats target');
    S.units[1].hp=9;assert(isLethal(S.units[0],S.units[1])===false,'no KILL when target survives forecast');
    assert(resonanceLinks().some(l=>l.kind==='harmony'),'adjacent heroes draw a Harmony link');
    S.moved={x:3,y:6};S.units[0].y=4;
    assert(undoMove()===true&&S.units[0].y===6&&S.moved===null,'undoMove restores pre-move tile');
    assert(undoMove()===false,'undoMove with nothing moved is a no-op');
    assert(nextHeroId(0)===2,'Tab target is next unacted hero in queue');
    assert(nextHeroId(2)===null,'Tab target null after last hero');
    assert(MAPS.every((m,i)=>mapHasMeleePath(i)),'all 5 maps: melee path to every foe, no soft-lock');
  }
}
