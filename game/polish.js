/* 06b Polish v14.1: threat tethers, lethal read, resonance links,
   undo, keyboard cursor helpers, anti-soft-lock map proof.
   Pure helpers (no DOM) so headless tests can verify every rule. */
/* Enemies that can strike tile (x,y) next turn: reach a tile in range. */
function threatsAt(x,y){
  return S.units.filter(e=>e.hp>0&&e.side==='foe'&&reach(e).some(p=>inRange(e,p,{x,y})));
}
const isLethal=(u,t)=>damage(u,t)>=t.hp;
/* Resonance links drawn on the board: adjacent heroes (Harmony) and a
   hero standing on a resonance/Echo tile linked to its nearest ally. */
function resonanceLinks(){
  const heroes=S.units.filter(u=>u.hp>0&&u.side==='ally'),links=[];
  for(let i=0;i<heroes.length;i++)for(let j=i+1;j<heroes.length;j++)
    if(dist(heroes[i],heroes[j])===1)links.push({a:heroes[i],b:heroes[j],kind:'harmony'});
  for(const h of heroes){
    if(!(resonance(h.x,h.y)||echoAt(h.x,h.y)))continue;
    const near=heroes.filter(o=>o!==h).sort((a,b)=>dist(h,a)-dist(h,b))[0];
    if(near&&dist(h,near)<=3&&!links.some(l=>l.a===h&&l.b===near||l.a===near&&l.b===h))
      links.push({a:h,b:near,kind:'resonance'});
  }
  return links;
}
/* Undo a move before attacking/using a skill. Returns true if undone. */
function undoMove(){
  if(!S.moved||S.over)return false;
  const u=cur();if(!u||u.side!=='ally')return false;
  move(u,S.moved.x,S.moved.y);S.moved=null;aim=null;return true;
}
/* Next hero in queue order who has not acted this round (Tab target). */
function nextHeroId(fromQi){
  for(let i=fromQi+1;i<S.queue.length;i++){
    const u=S.units[S.queue[i]];
    if(u.hp>0&&u.side==='ally')return u.id;
  }
  return null;
}
/* Anti-soft-lock: BFS over non-water tiles of a map (units ignored).
   Every foe spawn must have a melee-attack tile reachable from an ally
   spawn, so no melee unit can be stranded without a path to the foe. */
function mapHasMeleePath(m){
  const tiles=MAPS[m].tiles,seen=new Set(),q=[];
  for(const [x,y] of MAPS[m].ally){seen.add(x+','+y);q.push([x,y])}
  while(q.length){
    const [x,y]=q.shift();
    for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      if(a<0||b<0||a>=N||b>=N||tiles[b][a]==='~'||seen.has(a+','+b))continue;
      seen.add(a+','+b);q.push([a,b]);
    }
  }
  return MAPS[m].foe.every(([,fx,fy])=>
    [[fx+1,fy],[fx-1,fy],[fx,fy+1],[fx,fy-1]].some(([a,b])=>seen.has(a+','+b)));
}
