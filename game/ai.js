/* 04 Enemy AI: tactical target scoring and enemy turns. */
/* AI: attack when reachable, preferring KOs; otherwise approach the best target. */
function plan(u){
  const targets=S.units.filter(t=>t.hp>0&&t.side!==u.side),spots=reach(u);
  let best=null;
  for(const p of spots)for(const t of targets){
    if(!inRange(u,p,t))continue;
    const exposed=targets.filter(e=>e!==t&&inRange(e,e,p)).length;
    const ep=echoAt(p.x,p.y)?echoAt(p.x,p.y).stack:0;const score=(t.hp<=damage(u,t)?1000:0)-t.hp*10+dist(p,t)*3-exposed*2+(forest(p.x,p.y)?2:0)-(t.guard?18:0)-(resonance(p.x,p.y)?3:0)-ep*4+(ep&&t.hp<=6?ep*3:0);
    if(!best||score>best.score)best={p,t,score};
  }
  if(best)return best;
  /* jarak jalan (memutari air) ke posisi serang terdekat */
  const d=new Map(),q=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)
    if(!water(x,y)&&targets.some(t=>inRange(u,{x,y},t))){d.set(x+','+y,0);q.push([x,y])}
  while(q.length){
    const [x,y]=q.shift();
    for(const [a,b] of near(x,y))if(!d.has(a+','+b)){d.set(a+','+b,d.get(x+','+y)+1);q.push([a,b])}
  }
  const val=p=>d.has(p.x+','+p.y)?d.get(p.x+','+p.y):99;
  const cost=p=>val(p)+(echoAt(p.x,p.y)?echoAt(p.x,p.y).stack:0);return {p:spots.reduce((m,p)=>cost(p)<cost(m)?p:m),t:null};
}
function enemyTurn(){
  const g=gen,u=cur(),wait=ms=>new Promise(r=>setTimeout(r,FAST?0:ms));
  (async()=>{
    aim=null;inspect=u.id;render();await wait(250);if(g!==gen)return;
    const a=plan(u);inspect=null;move(u,a.p.x,a.p.y);render();
    await wait(200);if(g!==gen)return;
    if(a.t){attack(u,a.t);render();await wait(250);if(g!==gen)return}
    endTurn();
  })();
}

function tap(x,y){
  const u=cur(),o=at(x,y),mine=!S.over&&u.side==='ally';
  if(mine&&o&&o.side==='foe'&&inRange(u,u,o)){
    if(aim===o.id){aim=null;attack(u,o);endTurn()}
    else{aim=o.id;inspect=null;render()}
    return;
  }
  const closing=inspect!=null||aim!=null;aim=null;
  if(mine&&!closing&&!o&&!S.moved&&reach(u).some(p=>p.x===x&&p.y===y)){
    S.moved={x:u.x,y:u.y};move(u,x,y);render();return;
  }
  inspect=o&&o!==u?o.id:null;render();
}
