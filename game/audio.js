/* 05 Audio + tokens: progress, sound effects, SVG unit tokens. */
/* Progress and sound are optional; the game still runs without either. */
let stars={};try{stars=JSON.parse(localStorage.getItem('bt-stars'))||{}}catch(e){}
const starText=n=>'★'.repeat(n)+'☆'.repeat(Math.max(0,5-n));
const alive=side=>S.units.filter(u=>u.side===side&&u.hp>0).length;
function saveStars(){stars[S.map]=Math.max(stars[S.map]||0,alive('ally'));try{localStorage.setItem('bt-stars',JSON.stringify(stars))}catch(e){}}
let audio,sound=true,showThreat=false,lastPos={},lastGen=-1;
const NOTES={move:[[330,.05]],hit:[[160,.09]],ko:[[220,.07],[110,.16]],win:[[523,.1],[659,.1],[784,.22]],lose:[[294,.15],[196,.3]]};
function sfx(name){
  if(!sound||FAST)return;
  try{
    audio=audio||new AudioContext();const rp=audio.resume();if(rp&&rp.catch)rp.catch(()=>{});const pitch=0.94+Math.random()*0.12;
    let t=audio.currentTime;
    for(const [f,d] of NOTES[name]){
      const o=audio.createOscillator(),g=audio.createGain();
      o.type='triangle';o.frequency.value=f*pitch;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
      o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d);t+=d;
    }
  }catch(e){}
}
const TREE='<svg class="tree" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14h2.4v7H6zM16 16h2v5h-2z" fill="#5b3410"/><path d="M7 2l5 8H2z" fill="#2f8f5b"/><path d="M7 6l4.4 7H2.6z" fill="#3fae6d"/><path d="M17 7l4.4 7h-8.8z" fill="#2f8f5b"/><path d="M17 10.5l3.8 6h-7.6z" fill="#57c47e"/><circle cx="7" cy="9" r="1.1" fill="#ffc94d"/><circle cx="17" cy="13" r="1" fill="#ffe29a"/></svg>';
const token=u=>'<span class="unit '+u.side+'" data-type="'+u.type+'"'+(TYPES[u.type].tone?' data-tone="'+TYPES[u.type].tone+'"':'')+'>'+sprite(u.type)+(TYPES[u.type].tone?'<small class="tone">'+TYPES[u.type].tone+'</small>':'')+(u.guard?'<small class="guardbadge">🛡-2</small>':'')+'</span>';
const bar=u=>'<span class="hp '+u.side+'"><i style="width:'+(u.hp/TYPES[u.type].hp*100)+'%"></i></span>';
