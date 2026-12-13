/* 10 Encore score: the battle graded like a performance. Pure calculation,
   no rule change — KOs, surviving heroes, Chain and sounded tones earn
   points, slow rounds cost a little, so a clean fast clear grades S. */
function encoreState(){
  const foes=S.units.filter(u=>u.side==='foe'),heroes=S.units.filter(u=>u.side==='ally');
  const defeated=foes.filter(u=>u.hp<=0).length,heroesLeft=heroes.filter(u=>u.hp>0).length;
  const tones=(S.tones||[]).length,round=S.round||1;
  const points=Math.max(0,defeated*200+heroesLeft*150+(S.chain||0)*100+tones*40+(S.finale?250:0)-(round-1)*25);
  const progress=foes.length?defeated/foes.length:1;
  const grade=S.over==='win'&&heroesLeft===heroes.length?'S':
    S.over==='win'&&heroesLeft>=4?'A':progress>=.75?'A':progress>=.5?'B':progress>=.25?'C':'D';
  return {points,grade,defeated,heroesLeft,tones,round};
}
