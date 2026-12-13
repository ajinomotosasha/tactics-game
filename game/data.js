/* 01 Data: icons, unit types, five maps, shared state. */
const ICON={
  knight:'<circle cx="12" cy="6" r="3.2"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8zM12 2v3M8 4l4-2 4 2M18 5l3 9M21 14l-4-1"/>',
  archer:'<circle cx="10" cy="6" r="3.2"/><path d="M3 21c0-5 3-8 7-8s6 3 6 8zM17 3c4 4 4 10 0 15M17 3v15M8 12l9-3M17 9l-3-1 1 3"/>',
  lancer:'<circle cx="10" cy="6" r="3.2"/><path d="M3 21c0-5 3-8 7-8s6 3 6 8zM6 3l8 5M20 2l-9 13M20 2l-1 5M20 2l-5 1"/>',
  mage:'<circle cx="12" cy="8" r="3"/><path d="M5 21c0-5 3-7 7-7s7 2 7 7zM6 7l6-5 6 5-6-1zM19 8v12M19 4l1 3-1 2-1-2z"/>',
  cleric:'<circle cx="12" cy="6" r="3.2"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8zM12 1v5M9 3h6M19 10v10M16 13h6"/>',
  raider:'<circle cx="11" cy="6" r="3.2"/><path d="M4 21c0-5 3-8 7-8s6 3 6 8zM7 3l4 2 4-2M18 4c3 1 4 4 3 7l-5-2zM16 9l-3 8"/>',
  sniper:'<circle cx="10" cy="6" r="3.2"/><path d="M3 21c0-5 3-8 7-8s6 3 6 8zM6 4h9l-2 3H8zM14 12l8-4M22 8l-3 0 1 3"/>',
  warlord:'<circle cx="12" cy="8" r="3"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8zM5 7l3-4 4 4 4-4 3 4-7-2zM20 11l2 9M18 15h4"/>'
};
const TYPES={
  knight:{tone:'Do',short:'Bellguard',name:'Kael, Bellguard of the Fifth Tone',skill:'Cleave: hit every adjacent enemy for 3',hp:14,atk:5,move:3,min:1,max:1,spd:5},
  archer:{tone:'Re',short:'String',name:'Lyra, Stringshot Cantor',skill:'Piercing Shot: 5 damage to weakest enemy in range 4',hp:9,atk:4,move:3,min:2,max:3,spd:7},
  lancer:{tone:'Mi',short:'Windlancer',name:'Zephyr, Windlancer',skill:'Sky Lunge: 4 damage and push the nearest enemy',hp:11,atk:4,move:4,min:1,max:2,spd:6},
  mage:{tone:'Fa',short:'Cantor',name:'Vex, Void Cantor',skill:'Resonance Blast: 3 damage to enemies within 2 tiles',hp:8,atk:5,move:3,min:1,max:2,spd:6},
  cleric:{tone:'Sol',short:'Mender',name:'Terra, Dawn Mender',skill:'Renewal: heal the weakest ally for 5',hp:10,atk:3,move:3,min:1,max:2,spd:4},
  raider:{short:'Dissonant',name:'Dissonant Axe Raider',hp:9,atk:3,move:3,min:1,max:1,spd:4},
  sniper:{short:'Silencer',name:'Silencer Sniper',hp:7,atk:3,move:2,min:2,max:3,spd:6},
  warlord:{short:'Conductor',name:'The False Conductor',hp:14,atk:4,move:2,min:1,max:1,spd:3}
};
const ALLY=['knight','archer','lancer','mage','cleric'];
const MAPS=[
 {name:'Garden of Five Bells',short:'Garden',tiles:['........','..◆..◆..','...TT...','...~~...','...~~...','.T.◆..T.','........','........'],ally:[[0,7],[2,7],[4,7],[6,7],[7,6]],foe:[['raider',2,1],['raider',5,1],['raider',3,0,4],['sniper',4,0],['raider',6,2]]},
 {name:'River of Broken Strings',short:'River',tiles:['........','.◆....◆.','...TT...','~~.~~.~~','~~.~~.~~','..T◆.T..','........','........'],ally:[[0,7],[2,7],[4,7],[6,7],[7,6]],foe:[['raider',2,2],['raider',5,2],['raider',3,0,3],['sniper',1,1],['sniper',6,1],['raider',4,1]]},
 {name:'Whisperwood Choir',short:'Forest',tiles:['.T....T.','..T◆T...','.T....T.','...TT...','..T..T..','T..◆..T.','........','........'],ally:[[0,7],[2,7],[4,7],[6,7],[7,6]],foe:[['raider',1,1],['raider',6,1],['sniper',3,0],['sniper',4,2],['raider',5,3],['warlord',2,0]]},
 {name:'Frozen Bell Lake',short:'Frost',tiles:['........','.~.◆..~.','.~....~.','...~~...','..~◆~...','T......T','........','........'],ally:[[0,7],[2,7],[4,7],[6,7],[7,6]],foe:[['warlord',3,0],['raider',2,2],['raider',5,2],['sniper',4,1],['raider',6,3],['sniper',1,3]]},
 {name:'Ruins of the First Note',short:'Ruins',tiles:['T..◆...T','.~~..~~.','..T..T..','.◆.TT.◆.','..~..~..','T......T','...◆....','........'],ally:[[0,7],[2,7],[4,7],[6,7],[7,6]],foe:[['warlord',4,0],['raider',1,2],['raider',6,2],['sniper',2,1],['sniper',5,1],['raider',3,3],['raider',4,3]]}
];
const N=8,$=id=>document.getElementById(id);
let S,gen=0,inspect=null,aim=null,armed=null,armTimer,turnAt=0,pops=[],FAST=false;
