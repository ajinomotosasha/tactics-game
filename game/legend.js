/* 09 Legend/HUD: mechanic legend chips and phase summary, always visible
   so a screenshot reads in two seconds without opening How to play. */
const LEGEND=[
 ['harmony','Harmony +1','hero beside hero'],
 ['tone','Tone match +2','hero tone = ◆ note'],
 ['chain','Chain / Overdrive','KO charges, Ignite or Bank'],
 ['cascade','Cascade -1','KO strikes ◆ enemies beside'],
 ['guard','Guard -2','end turn w/o attacking: next hit -2'],
 ['echo','Echo 2r','skill leaves tone zone, merge x2'],
 ['finale','Finale 5 tones','sound Do-Sol in 1 round: heal +2'],
 ['danger','Danger n','n enemies can strike tile']
];
function renderLegend(phase,enemies,heroes){
  const el=document.getElementById('legend');if(!el)return;
  el.innerHTML='<span class="phase">'+phase+'</span><span class="hudcount">Enemies '+enemies+' · Heroes '+heroes+'</span>'+
    LEGEND.map(l=>'<span class="lchip '+l[0]+'" title="'+l[2]+'"><b>'+l[1]+'</b><small>'+l[2]+'</small></span>').join('');
}
