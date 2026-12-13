/* 08 Objective HUD: mission, campaign progress and win/lose state at a glance.
   Pure state calculation is separate from rendering so headless tests can
   verify the counts without a browser. */
function objectiveState(){
  const foes=S.units.filter(u=>u.side==='foe'),heroes=S.units.filter(u=>u.side==='ally');
  const foesLeft=foes.filter(u=>u.hp>0).length,heroesLeft=heroes.filter(u=>u.hp>0).length;
  const defeated=foes.length-foesLeft;
  return {
    map:S.map+1,maps:MAPS.length,mapName:MAPS[S.map].name,round:S.round||1,
    foesLeft,foesTotal:foes.length,defeated,heroesLeft,heroesTotal:heroes.length,
    progress:foes.length?Math.round(defeated/foes.length*100):100,
    status:S.over==='win'?'Victory':S.over==='lose'?'Defeat':'Defeat every enemy'
  };
}
function renderObjective(){
  const o=objectiveState();
  $('goal').innerHTML='<span class="objective-main"><b>Objective</b> '+o.status+' · '+MAPS[S.map].short+'</span>'+
    '<span class="objective-meta">Map '+o.map+'/'+o.maps+' · Round '+o.round+' · Enemies '+o.foesLeft+'/'+o.foesTotal+' left · Heroes '+o.heroesLeft+'/'+o.heroesTotal+'</span>'+
    '<span class="objective-progress" role="progressbar" aria-label="Enemies defeated" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+o.progress+'"><i style="width:'+o.progress+'%"></i></span>'+
    '<span class="objective-pct">'+o.progress+'% cleared</span>'+(typeof encoreState==='function'?'<span class="encore" title="Encore score: KOs, heroes standing, Chain and tones, minus slow rounds">♪ Encore '+encoreState().points+(S.over?' · Grade '+encoreState().grade:'')+'</span>':'');
}
