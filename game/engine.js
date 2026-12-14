/* 03 Engine: movement, forecast damage, turns, win/lose.
   Chain/Overdrive rules live in overdrive.js. */
function load(m){
  gen++;inspect=null;aim=null;armed=null;pops=[];
  const units=[];
  const add=(type,side,x,y,hp)=>units.push({id:units.length,type,side,x,y,hp:hp||TYPES[type].hp});
  MAPS[m].ally.forEach((p,i)=>add(ALLY[i],'ally',p[0],p[1]));
  MAPS[m].foe.forEach(f=>add(f[0],'foe',f[1],f[2],f[3]));
  S={map:m,units,round:1,queue:[],qi:0,moved:null,over:null,log:[],skillUsed:{},chain:0,overdrive:false,overdriveReady:false,banked:false,echoes:[],tones:[],finale:false};
  newQueue();say('Map '+(m+1)+': '+MAPS[m].name+'. Defeat every enemy.');
  begin();
}
function newQueue(){
  S.queue=S.units.filter(u=>u.hp>0).sort((a,b)=>TYPES[b.type].spd-TYPES[a.type].spd||(a.side==='ally'?-1:1)-(b.side==='ally'?-1:1)||a.id-b.id).map(u=>u.id);
  S.qi=0;
}
const cur=()=>S.units[S.queue[S.qi]];
const at=(x,y)=>S.units.find(u=>u.hp>0&&u.x===x&&u.y===y);
const water=(x,y)=>MAPS[S.map].tiles[y][x]==='~';
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const inRange=(u,pos,t)=>{const d=dist(pos,t),k=TYPES[u.type];return d>=k.min&&d<=k.max};
const near=(x,y)=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N&&!water(a,b));

/* Reachable tiles: allies may pass through, enemies block movement. */
function reach(u){
  const seen=new Map([[u.x+','+u.y,0]]),q=[[u.x,u.y,0]],out=[{x:u.x,y:u.y}];
  while(q.length){
    const [x,y,d]=q.shift();
    if(d>=TYPES[u.type].move)continue;
    for(const [a,b] of near(x,y)){
      const o=at(a,b),key=a+','+b;
      if(seen.has(key)||(o&&o.side!==u.side))continue;
      seen.set(key,d+1);q.push([a,b,d+1]);
      if(!o)out.push({x:a,y:b});
    }
  }
  return out;
}
function say(t){S.log.unshift(t);S.log.length=Math.min(S.log.length,30)}
function move(u,x,y){u.x=x;u.y=y}
const forest=(x,y)=>MAPS[S.map].tiles[y][x]==='T';
const resonance=(x,y)=>MAPS[S.map].tiles[y][x]==='◆';
const TONES=['Do','Re','Mi','Fa','Sol'];
const tileTone=(x,y)=>resonance(x,y)?TONES[(x+2*y+S.map)%5]:null;
const resonanceBonus=u=>u.side!=='ally'||!resonance(u.x,u.y)?0:(TYPES[u.type].tone&&TYPES[u.type].tone===tileTone(u.x,u.y)?2:1);
const chainBonus=u=>u.side==='ally'?Math.min(2,S.chain||0):0;
const harmony=u=>u.side==='ally'&&S.units.some(t=>t!==u&&t.hp>0&&t.side==='ally'&&dist(u,t)===1)?1:0;
const damage=(u,t)=>Math.max(1,TYPES[u.type].atk+resonanceBonus(u)+chainBonus(u)+overdriveBonus(u)+harmony(u)+echoBonus(u)-echoPenalty(u)-dissonance(u)-guardPenalty(u,t)-(forest(t.x,t.y)?1:0));
function forecastParts(u,t){const parts=[['ATK',TYPES[u.type].atk]];if(resonanceBonus(u))parts.push([resonanceBonus(u)===2?'Tone match '+tileTone(u.x,u.y):'Resonance ◆',resonanceBonus(u)]);if(chainBonus(u))parts.push(['Chain',chainBonus(u)]);if(overdriveBonus(u))parts.push(['Overdrive',1]);if(harmony(u))parts.push(['Harmony',1]);if(echoBonus(u))parts.push([echoBonus(u)===2?'Echo merge x2':'Echo '+echoAt(u.x,u.y).tone,echoBonus(u)]);if(echoPenalty(u))parts.push(['Echo penalty',-echoPenalty(u)]);if(dissonance(u))parts.push(['Dissonance ◆',-1]);if(guardPenalty(u,t))parts.push(['Counterpoint Guard',-2]);if(forest(t.x,t.y))parts.push(['Forest cover',-1]);return parts}
function threat(){
  const counts=new Map();
  for(const e of S.units.filter(e=>e.hp>0&&e.side==='foe')){
    const seen=new Set();
    for(const p of reach(e))for(let y=0;y<N;y++)for(let x=0;x<N;x++)
      if(!water(x,y)&&inRange(e,p,{x,y}))seen.add(x+','+y);
    seen.forEach(k=>counts.set(k,(counts.get(k)||0)+1));
  }
  return counts;
}
function attack(u,t){
  const dmg=damage(u,t),guarded=guardPenalty(u,t)>0;
  t.hp=Math.max(0,t.hp-dmg);
  pops.push({x:t.x,y:t.y,text:!t.hp?'KILL':'-'+dmg+(guarded?' GUARD':resonanceBonus(u)?' RESONANCE +'+resonanceBonus(u):'')});
  if(typeof hitstopUntil!=='undefined')hitstopUntil=performance.now()+(t.hp?50:60);
  if(typeof sfx==='function')sfx(t.hp?'hit':'ko');
  if(guarded)spendGuard(u,t);
  say(label(u)+' attacks '+label(t)+' (-'+dmg+')'+(t.hp?'.':'. '+label(t)+' defeated!'));
  if(u.side==='ally')soundTone(u);
  if(u.side==='ally'&&resonanceBonus(u)===2)spawnEcho(t.x,t.y,TYPES[u.type].tone,u);
  if(!t.hp&&u.side==='ally'){chargeChain(u);cascade(t.x,t.y,u,0)}
  if(!t.hp&&u.side==='foe')breakChain();
}
const label=u=>TYPES[u.type].name+(u.side==='foe'?' enemy':'');

function checkOver(){
  const alive=side=>S.units.some(u=>u.side===side&&u.hp>0);
  if(!alive('foe'))S.over='win';else if(!alive('ally'))S.over='lose';
  if(S.over){if(typeof sfx==='function')sfx(S.over);if(S.over==='win')saveStars()}
  return S.over;
}
function endTurn(){
  S.moved=null;inspect=null;aim=null;
  if(checkOver()){say(S.over==='win'?'Map won.':'Map lost.');render();return}
  do{
    S.qi++;
    if(S.qi>=S.queue.length){S.round++;resetChain();resetFinale();decayEchoes();newQueue()}
  }while(cur().hp<=0);
  begin();
}
function begin(){
  expireGuard(cur());
  turnAt=performance.now();
  render();
  if(cur().side==='foe'&&!S.over)enemyTurn();
}
