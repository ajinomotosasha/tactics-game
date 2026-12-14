/* 06 UI/input: board rendering, threat counts, skills, keyboard and mouse.
   v14.1: threat tethers on hover/focus, KILL badge, resonance links,
   hitstop/shake, full keyboard cursor (WASD/Tab/1-5/Enter/Z). */
let hoverPos=null,cursorPos=null,hitstopUntil=0;
function render(){
  document.body.dataset.map=S.map;document.body.dataset.chain=S.chain||0;document.body.dataset.overdrive=S.overdrive?1:0;document.body.dataset.finale=S.finale?1:0;
  const u=cur(),mine=!S.over&&u.side==='ally',seen=inspect!=null?S.units[inspect]:null;
  const target=aim!=null?S.units[aim]:null;
  const moves=seen?reach(seen):mine&&!S.moved?reach(u):[];
  const strikes=(x,y)=>moves.some(p=>inRange(seen,p,{x,y}));
  const danger=showThreat&&!S.over?threat():new Map();
  const board=$('board'),focused=document.activeElement&&document.activeElement.dataset.pos;
  board.textContent='';
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const b=document.createElement('button'),o=at(x,y);
    b.className='tile'+((x+y)%2?' alt':'');b.dataset.pos=x+','+y;
    let desc='Column '+(x+1)+', row '+(y+1);
    b.insertAdjacentHTML('beforeend','<span class="decor d'+((x*7+y*13+S.map*5)%4)+'" aria-hidden="true"></span>');
    if(forest(x,y)){b.classList.add('forest');b.innerHTML=TREE;desc+=', forest'}
    if(danger.has(x+','+y)){b.classList.add('danger');b.insertAdjacentHTML('beforeend','<span class="threatn">'+danger.get(x+','+y)+'</span>');desc+=', threatened by '+danger.get(x+','+y)+' enemies'}
    if(water(x,y)){b.classList.add('water');desc+=', water'} if(resonance(x,y)){b.classList.add('resonance');b.dataset.tone=tileTone(x,y);b.insertAdjacentHTML('beforeend','<span class="node">◆<small>'+tileTone(x,y)+'</small></span>');desc+=', '+tileTone(x,y)+' resonance tile'}
    const ech=echoAt(x,y);if(ech){b.classList.add('echo');if(ech.stack>=2)b.classList.add('echomerge');b.dataset.echo=ech.tone;b.insertAdjacentHTML('beforeend','<span class="echoring" aria-hidden="true"></span><span class="echolabel">ECHO '+ech.tone+(ech.stack>=2?' x2':'')+' · '+ech.turns+'r</span>');desc+=', '+ech.tone+' Resonance Echo'+(ech.stack>=2?' merged x2':'')+', '+ech.turns+' rounds left'}
    if(mine&&ech&&echoTrajectory(u).some(p=>p.x===x&&p.y===y)&&!(u.x===x&&u.y===y)){b.classList.add('echopath');b.insertAdjacentHTML('beforeend','<span class="echopathmark" aria-hidden="true">→ECHO</span>');desc+=', Echo reachable next move'}
    else if(seen){
      if(!o&&moves.some(p=>p.x===x&&p.y===y)){b.classList.add(seen.side==='foe'?'foemove':'move');desc+=', reachable'}
      else if(strikes(x,y)){b.classList.add('range');desc+=', in strike range'}
    }else{
      if(!o&&moves.some(p=>p.x===x&&p.y===y)){b.classList.add('move');desc+=', reachable'}
      if(mine&&!o&&inRange(u,u,{x,y})){b.classList.add('own');desc+=', in attack range'}
    }
    if(o){
      b.insertAdjacentHTML('beforeend',token(o)+bar(o));desc+=', '+label(o)+', HP '+o.hp;
      if(o===u&&!S.over)b.classList.add('active'); if(harmony(o))b.classList.add('harmony'); if(resonanceBonus(o)===2)b.classList.add('tonematch'); if(o.guard){b.classList.add('guarded');desc+=', Counterpoint Guard: next enemy hit -2'} if(dissonance(o)){b.classList.add('dissonance');desc+=', dissonant: attack -1'}
      if(mine&&o.side==='foe'&&inRange(u,u,o)){
        b.classList.add('hit');desc+=', can be attacked';
        if(o===target)b.classList.add('aim');
        const d=damage(u,o);
        b.insertAdjacentHTML('beforeend','<span class="dmg'+(isLethal(u,o)?' ko">KILL':'">-'+d)+'</span>');if(isLethal(u,o)){b.classList.add('lethal');desc+=', lethal: forecast defeats this enemy'}
      }
    }
    pops.filter(p=>p.x===x&&p.y===y).forEach(p=>{b.querySelector('.unit')?.classList.add('shake');b.insertAdjacentHTML('beforeend','<span class="pop">'+p.text+'</span>')});
    if(cursorPos&&cursorPos.x===x&&cursorPos.y===y)b.classList.add('cursor');
    b.setAttribute('aria-label',desc);b.onclick=()=>{cursorPos={x,y};tap(x,y)};
    b.onmouseenter=()=>{if(!hoverPos||hoverPos.x!==x||hoverPos.y!==y){hoverPos={x,y};drawTethers()}};
    b.onfocus=()=>{cursorPos={x,y};hoverPos={x,y};drawTethers()};
    board.appendChild(b);
  }
  pops=[];
  drawTethers();
  /* Slide tokens from their previous tile to the new tile. */
  const step=board.firstChild.offsetWidth+2,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  for(const w of S.units){
    const old=lastPos[w.id];
    if(lastGen===gen&&old&&w.hp>0&&(old.x!==w.x||old.y!==w.y)){
      sfx('move');
      if(!still)board.querySelector('[data-pos="'+w.x+','+w.y+'"] .unit').animate(
        [{translate:(old.x-w.x)*step+'px '+(old.y-w.y)*step+'px'},{translate:'0 0'}],{duration:220,easing:'ease-out'});
    }
    lastPos[w.id]={x:w.x,y:w.y};
  }
  lastGen=gen;
  if(focused)board.querySelector('[data-pos="'+focused+'"]').focus({preventScroll:true});

  $('queue').innerHTML='<b>Round '+S.round+'</b>'+S.queue.map((id,i)=>{const q=S.units[id];
    return q.hp>0?'<button class="chip'+(i===S.qi&&!S.over?' now':i<S.qi?' done':'')+'" data-id="'+id+'" aria-label="'+label(q)+', HP '+q.hp+(i===S.qi?', acting now':'')+'">'+token(q)+bar(q)+'<small>'+TYPES[q.type].short+'</small></button>':''}).join('');
  renderObjective();renderLegend(S.over?(S.over==='win'?'VICTORY':'DEFEAT'):mine?'YOUR TURN':label(u).split(',')[0].toUpperCase()+' ACTS',alive('foe'),alive('ally'));
  $('chain').innerHTML='<b>'+(S.overdrive?'Resonance Overdrive':S.overdriveReady?'Overdrive Ready — choose':S.banked?'Overdrive Banked':'Resonance Chain')+'</b><span class="chainpips">'+'◆'.repeat(S.chain||0)+'◇'.repeat(2-(S.chain||0))+'</span><span>'+(S.overdrive?'Chain +2 and Overdrive +1: every hero attack hits +3 harder this round.':S.overdriveReady?'Ignite: +1 on every hero attack this round · Bank: next skill +2, spending the Chain.':S.banked?'Next hero skill hits or heals for +2, then the Chain resets.':S.chain?'+'+S.chain+' damage on every hero attack · one more KO readies the Overdrive choice':'KO an enemy to charge +1 hero damage · adjacent heroes sing Harmony +1 · KOs Cascade onto ◆ enemies')+'</span>';
  const nextFoeId=S.queue.slice(S.qi+1).find(id=>S.units[id].hp>0&&S.units[id].side==='foe');
  const intent=!S.over&&nextFoeId!=null?(()=>{const f=S.units[nextFoeId],pl=plan(f);return pl.t?'Next enemy: '+TYPES[f.type].short+' will strike '+TYPES[pl.t.type].short+' for -'+damage(f,pl.t):'Next enemy: '+TYPES[f.type].short+' is closing in'})():'';
  $('chain').insertAdjacentHTML('beforeend','<span class="finale"><b>Finale</b>'+finalePips()+'</span>'+(intent?'<span class="intent">'+intent+'</span>':''));
  $('ignite').hidden=!S.overdriveReady;$('bank').hidden=!S.overdriveReady;
  $('threat').setAttribute('aria-pressed',showThreat);
  $('sound').setAttribute('aria-pressed',sound);$('sound').textContent=sound?'Sound: on':'Sound: off';

  const s=target||seen||u,k=TYPES[s.type];
  const anyTarget=S.units.some(t=>t.hp>0&&t.side==='foe'&&inRange(u,u,t));
  const hint=S.over?'Battle finished.':
    target?(isLethal(u,target)?'KILL — Forecast: ':'Forecast: ')+forecastParts(u,target).map(p=>p[0]+' '+(p[1]>0?'+':'')+p[1]).join(' · ')+' = -'+damage(u,target)+' damage, target HP left '+Math.max(0,target.hp-damage(u,target))+(echoAt(target.x,target.y)?' Echo trajectory: target stands in a '+echoAt(target.x,target.y).tone+' Echo ('+echoAt(target.x,target.y).turns+' round'+(echoAt(target.x,target.y).turns>1?'s':'')+(echoAt(target.x,target.y).stack>=2?', merged: Cascade -2':'')+').':'')+(echoTrajectory(u).length?' Dashed →ECHO tiles are Echoes you can reach next move; a second Echo there merges x2.':'')+(damage(u,target)>=target.hp?(S.overdrive?' — KO keeps Overdrive burning.':S.overdriveReady?' — KO Cascades onto adjacent ◆ enemies.':S.chain>=1?' — KO readies the Ignite-or-Bank Overdrive choice and Cascades onto adjacent ◆ enemies.':' — KO charges Resonance Chain and Cascades onto adjacent ◆ enemies.'):'.')+' Click again to confirm attack.':
    seen?'Colored tiles: reachable. Red dashed tiles: extended strike range.':
    !mine?'Enemy is moving.':
    S.moved?(anyTarget?'Click a red enemy twice to attack, use Skill, or Guard / End turn (-2 next hit).':'No enemy in range. Use Skill, end turn, or undo move.'):
    'Blue: move. Gold: attack range. ◆ note tile +1, tone match +2, enemies on ◆ suffer Dissonance -1. Skills leave a 2-round Echo: hero +1, enemy -1 there; merge Echoes for x2 Cascade. Adjacent heroes: Harmony +1. KOs charge Chain and Cascade onto adjacent ◆/Echo enemies; at +2 choose Ignite or Bank. Click a red enemy twice to attack, or Guard / End turn: next enemy hit on that hero deals 2 less.';
  $('info').innerHTML='<div class="portrait">'+token(s)+'</div><p class="mute">'+(target?'Forecast':seen?'Unit info':mine?'Your turn':S.over?'Last unit':'Enemy turn')+'</p><h2>'+label(s)+'</h2>'+
    '<dl><div><dt>HP</dt><dd>'+s.hp+'/'+k.hp+'</dd></div><div><dt>ATK</dt><dd>'+k.atk+'</dd></div><div><dt>Move</dt><dd>'+k.move+
    '</dd></div><div><dt>Range</dt><dd>'+(k.min===k.max?k.min:k.min+'-'+k.max)+'</dd></div><div><dt>Speed</dt><dd>'+k.spd+'</dd></div></dl>'+(k.skill?'<p><b>Skill:</b> '+k.skill+'</p>':'')+(forest(s.x,s.y)&&s.hp>0?'<p class="mute">In forest: damage taken -1.</p>':'')+(resonance(s.x,s.y)&&s.hp>0?'<p class="mute">On '+tileTone(s.x,s.y)+' resonance ◆: attack damage +'+resonanceBonus(s)+(resonanceBonus(s)===2?' (tone match!)':'')+'.</p>':'')+(k.tone?'<p class="mute">Tone: '+k.tone+' — stand on a '+k.tone+' ◆ tile for +2 damage.</p>':'')+(s.hp>0&&harmony(s)?'<p class="mute">Harmony: adjacent hero adds +1 attack damage.</p>':'')+(S.overdrive&&s.side==='ally'&&s.hp>0?'<p class="mute">Overdrive active: +1 attack damage this round.</p>':'')+(s.hp>0&&dissonance(s)?'<p class="mute">Dissonance: this enemy stands on a ◆ tile, attack damage -1, and a hero KO beside it Cascades -1 onto it.</p>':'')+(s.hp>0&&echoAt(s.x,s.y)?'<p class="mute">In a '+echoAt(s.x,s.y).tone+' Resonance Echo ('+echoAt(s.x,s.y).turns+' rounds): '+(s.side==='ally'?'attack +'+echoBonus(s):'attack -'+echoPenalty(s))+(echoAt(s.x,s.y).stack>=2?', merged x2 — Cascade here strikes -2':'')+'.</p>':'')+(s.hp>0&&s.guard?'<p class="mute">Counterpoint Guard: next enemy hit on this hero deals 2 less, then Guard is spent.</p>':'')+(S.banked&&s.side==='ally'&&s.hp>0?'<p class="mute">Banked Overdrive: this hero skill would hit or heal for +2.</p>':'')+'<p>'+hint+'</p>';

  $('log').innerHTML=S.log.map(t=>'<li>'+t+'</li>').join('');
  $('end').disabled=!mine;$('undo').disabled=!(mine&&S.moved);$('skill').disabled=!(mine&&!S.skillUsed[u.id]);$('skill').textContent=mine?TYPES[u.type].skill.split(':')[0]+(S.skillUsed[u.id]?' used':''):'Skill';
  [...$('maps').children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===S.map);
    b.innerHTML=armed===i?'Confirm':(i+1)+'. '+MAPS[i].short+(stars[i]?' <span class="stars">'+starText(stars[i])+'</span>':'')});
  $('restart').textContent=armed==='restart'?'Click again to restart':'Restart map';
  $('result').hidden=!S.over;
  if(S.over){
    const win=S.over==='win',last=S.map===MAPS.length-1;
    $('rStars').textContent=win?starText(alive('ally')):'';
    $('rTitle').textContent=win?'Victory!':'Defeat';
    $('rText').textContent=win?(last?'All five maps conquered · Encore '+encoreState().points+' Grade '+encoreState().grade+'.':MAPS[S.map].name+' cleared in '+S.round+' rounds · '+alive('ally')+'/5 heroes standing · Chain x'+(S.chain||0)+' · Encore '+encoreState().points+' Grade '+encoreState().grade+'.'):'All heroes fell in '+S.round+' rounds. Use range, forest and resonance tiles.';
    $('rNext').hidden=!win;$('rNext').textContent=last?'Play from map 1':'Next map';
  }
}

MAPS.forEach((m,i)=>{const b=document.createElement('button');b.onclick=()=>confirmLoad(i,i);$('maps').appendChild(b)});
function useSkill(){const u=cur();if(S.over||u.side!=='ally'||S.skillUsed[u.id])return;S.skillUsed[u.id]=1;const bank=consumeBank();const foes=S.units.filter(t=>t.hp>0&&t.side==='foe');const hurt=(t,d)=>{d+=bank;t.hp=Math.max(0,t.hp-d);pops.push({x:t.x,y:t.y,text:t.hp?'-'+d:'KO'});spawnEcho(t.x,t.y,TYPES[u.type].tone,u);if(!t.hp){chargeChain(u);cascade(t.x,t.y,u,0)}};
 if(u.type==='knight')foes.filter(t=>dist(u,t)===1).forEach(t=>hurt(t,3));
 else if(u.type==='archer'){const t=foes.filter(t=>dist(u,t)<=4).sort((a,b)=>a.hp-b.hp)[0];if(t)hurt(t,5)}
 else if(u.type==='lancer'){const t=foes.sort((a,b)=>dist(u,a)-dist(u,b))[0];if(t){hurt(t,4);const nx=t.x+Math.sign(t.x-u.x),ny=t.y+Math.sign(t.y-u.y);if(nx>=0&&ny>=0&&nx<N&&ny<N&&!water(nx,ny)&&!at(nx,ny)){t.x=nx;t.y=ny}}}
 else if(u.type==='mage')foes.filter(t=>dist(u,t)<=2).forEach(t=>hurt(t,3));
 else if(u.type==='cleric'){const t=S.units.filter(t=>t.hp>0&&t.side==='ally').sort((a,b)=>a.hp/TYPES[a.type].hp-b.hp/TYPES[b.type].hp)[0];if(t){t.hp=Math.min(TYPES[t.type].hp,t.hp+5+bank);pops.push({x:t.x,y:t.y,text:'+'+(5+bank)});spawnEcho(t.x,t.y,TYPES[u.type].tone,u)}}
 document.body.classList.remove('screenshake');void document.body.offsetWidth;document.body.classList.add('screenshake');hitstopUntil=performance.now()+55;soundTone(u);say(label(u)+' uses '+TYPES[u.type].skill.split(':')[0]+'.');sfx('ko');endTurn()}
$('skill').onclick=useSkill;
$('ignite').onclick=()=>igniteOverdrive();
$('bank').onclick=()=>bankOverdrive();
$('end').onclick=()=>{if(cur().side==='ally'&&!S.over&&(FAST||performance.now()-turnAt>400)){takeGuard(cur());endTurn()}};
$('undo').onclick=()=>{if(undoMove())render()};
$('board').oncontextmenu=e=>{e.preventDefault();if(undoMove())render()};
$('board').onmouseleave=()=>{hoverPos=null;drawTethers()};
$('restart').onclick=()=>confirmLoad('restart',S.map);
$('rRetry').onclick=()=>load(S.map);
$('rNext').onclick=()=>load((S.map+1)%MAPS.length);
$('threat').onclick=()=>{showThreat=!showThreat;render()};
$('sound').onclick=()=>{sound=!sound;render()};
$('queue').onclick=e=>{const c=e.target.closest('.chip');if(!c)return;const id=+c.dataset.id;aim=null;inspect=id===cur().id?null:id;render()};
document.addEventListener('keydown',e=>{
  const k=e.key;
  if(k==='Escape'){inspect=null;aim=null;render();return}
  if((k==='z'||k==='Z'||k==='Backspace')&&undoMove()){e.preventDefault();render();return}
  if(k==='Tab'){
    e.preventDefault();const id=nextHeroId(S.qi);
    if(id!=null){inspect=id===cur().id?null:id;cursorPos={x:S.units[id].x,y:S.units[id].y};render();focusCursor()}
    return;
  }
  if(/^[1-5]$/.test(k)){
    const heroes=S.units.filter(u=>u.hp>0&&u.side==='ally'),h=heroes[+k-1];
    if(h){inspect=h.id===cur().id?null:h.id;aim=null;cursorPos={x:h.x,y:h.y};render();focusCursor()}
    return;
  }
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],
           a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],A:[-1,0],D:[1,0],W:[0,-1],S:[0,1]}[k];
  if(d){
    e.preventDefault();
    const p=cursorPos||{x:cur().x,y:cur().y};
    cursorPos={x:Math.max(0,Math.min(N-1,p.x+d[0])),y:Math.max(0,Math.min(N-1,p.y+d[1]))};
    hoverPos={...cursorPos};render();focusCursor();return;
  }
  if(k==='Enter'||k===' '){
    const p=cursorPos||(document.activeElement?.dataset.pos?(()=>{const[a,b]=document.activeElement.dataset.pos.split(',').map(Number);return{x:a,y:b}})():null);
    if(p){e.preventDefault();tap(p.x,p.y)}
  }
});
function focusCursor(){
  if(!cursorPos)return;
  $('board').querySelector('[data-pos="'+cursorPos.x+','+cursorPos.y+'"]')?.focus({preventScroll:true});
  hoverPos={...cursorPos};drawTethers();
}

function drawTethers(){
  const wrap=document.querySelector('.boardwrap');if(!wrap)return;
  let svg=wrap.querySelector('#tethers');
  if(!svg){svg=document.createElementNS(document.querySelector('svg').namespaceURI,'svg');svg.id='tethers';svg.setAttribute('viewBox','0 0 8 8');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');wrap.appendChild(svg)}
  const lines=[];
  for(const l of resonanceLinks())lines.push('<line class="link '+l.kind+'" x1="'+(l.a.x+.5)+'" y1="'+(l.a.y+.5)+'" x2="'+(l.b.x+.5)+'" y2="'+(l.b.y+.5)+'"/>');
  if(hoverPos&&!S.over)for(const e of threatsAt(hoverPos.x,hoverPos.y))
    lines.push('<line class="tether" x1="'+(e.x+.5)+'" y1="'+(e.y+.5)+'" x2="'+(hoverPos.x+.5)+'" y2="'+(hoverPos.y+.5)+'"/><circle class="tetherdot" cx="'+(hoverPos.x+.5)+'" cy="'+(hoverPos.y+.5)+'" r=".14"/>');
  const u=cur(),target=aim!=null?S.units[aim]:null;
  if(target&&u&&u.side==='ally')lines.push('<line class="aimline'+(isLethal(u,target)?' lethal':'')+'" x1="'+(u.x+.5)+'" y1="'+(u.y+.5)+'" x2="'+(target.x+.5)+'" y2="'+(target.y+.5)+'"/>');
  svg.innerHTML=lines.join('');
}
function confirmLoad(key,map){
  if(S.over||S.log.length<2&&!S.moved||armed===key){load(map);return}
  armed=key;clearTimeout(armTimer);armTimer=setTimeout(()=>{armed=null;render()},2500);render();
}
function start(data){
  if(data&&data.S){S=data.S;begin()}else load(0);
}
window.claude?.hot?.snapshot?.(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
