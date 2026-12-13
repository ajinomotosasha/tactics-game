# Resonance Tactics

Original offline turn-based tactics game for make.fun. Command five named tone-heroes — Bellguard, Stringshot, Windlancer, Void Cantor and Dawn Mender — across five maps against enemy AI. Units act in visible speed order, with exact attack forecasts, move/range overlays, numbered danger-zone threat counts, forest cover, water, sound, keyboard and mouse.

## Signature mechanics

**Harmony:** a hero standing beside another hero gains +1 attack damage, so formation is a weapon. Resonance tiles ◆ carry a note (Do/Re/Mi/Fa/Sol) and add +1 attack damage, or +2 when the hero's own tone matches the tile. The forecast panel breaks down every bonus — ATK, tone match, chain, harmony, forest cover — before you confirm. Each hero KO charges the **Resonance Chain**: every hero attack gains +1 damage, stacking to +2. At +2, Overdrive is ready and the player chooses: **Ignite** for +1 further damage on every hero attack this round, or **Bank** it so the next hero skill hits or heals for +2, spending the Chain. A hero KO also **Cascades**: every enemy standing on a ◆ tile beside the fallen one takes 1, and a Cascade KO can cascade once more. Enemies attacking from ◆ tiles suffer **Harmonic Dissonance** (-1 damage, named in the forecast), and enemy AI avoids those tiles. A hero skill — or an attack from a tone-matched ◆ tile — leaves a **Resonance Echo**: a 2-round tone zone on the target tile (hero +1 attack there, enemy -1). A second Echo on the same tile merges to x2 (hero +2, enemy -2, Cascade onto it strikes for 2), dashed →ECHO markers show Echo tiles the acting hero can reach next move so the merge is planned, not luck, and enemy AI avoids Echo tiles unless braving one finishes a weak hero. Echo state machine: Idle → SkillCast/ToneMatchAttack → EchoSpawn → MergeCheck → Decay. **Pentatonic Finale:** every hero attack or skill sounds that hero's tone; sound Do, Re, Mi, Fa and Sol inside one round and every living hero heals 2, once per round, tracked by Finale pips in the Chain bar. **Counterpoint Guard:** ending a hero turn without attacking or using a skill Guards that hero — the next enemy hit deals 2 less (minimum 1, named in forecasts and enemy intent), then Guard is spent; it also expires at that hero next turn, and enemy AI prefers unguarded heroes, so Guarding the hero the intent preview names can redirect the enemy turn. **Encore score** grades the battle like a performance — KOs, heroes standing, Chain and sounded tones earn points, slow rounds cost a little, and a clean all-hero clear grades S — shown live in the objective HUD and on the victory screen. The Chain bar also previews **enemy intent** — the next enemy and the hero it will strike, for how much — so the player plans the whole round, not one unit. Chain, choice, bank and Overdrive reset each round or when a hero falls, so finishing weakened enemies in the right order changes the whole round.

Each hero also has a once-per-battle skill: Knight Cleave, Archer Piercing Shot, Lancer Sky Lunge, Mage Resonance Blast, and Cleric Renewal.

## Play

Open `game/index.html` in desktop Chrome. No network requests or build step.

## Source outline

- `game/index.html` — semantic shell and module loading order
- `game/styles.css` — midnight-resonance art direction, terrain decoration, board lighting and responsive layout
- `game/data.js` — icons, unit types, five maps, shared state
- `game/overdrive.js` — Resonance Chain charging, Ignite-or-Bank Overdrive choice, reset rules
- `game/resonance.js` — Resonance Cascade KOs and Harmonic Dissonance field rules
- `game/guard.js` — Counterpoint Guard: rest-beat stance, forecast -2, spent on hit, AI target preference
- `game/finale.js` — Pentatonic Finale: five tones sounded in one round heal the squad, Finale pips, round reset
- `game/echo.js` — Resonance Echo zones: spawn on skill/tone-match, merge x2, 2-round decay, forecast trajectory
- `game/engine.js` — movement, forecast damage, turns, win/lose
- `game/ai.js` — enemy target scoring and enemy turns
- `game/sprites.js` — hand-built filled SVG character sprites: distinct silhouette, face, armor and weapon for all five heroes and three foe classes, no external assets
- `game/audio.js` — progress, sound effects, unit tokens with tone badges
- `game/legend.js` — always-visible mechanic legend chips and phase HUD, so screenshots read in two seconds
- `game/objective.js` — objective HUD: map/round progress, enemies and heroes left, clear percentage, win/lose state
- `game/encore.js` — Encore score: performance points and S/A/B/C/D grade from KOs, heroes standing, Chain, tones and rounds
- `game/ui.js` — board rendering, threat counts, skills, keyboard/mouse input
- `game/tests.js` — headless checks for maps, heroes, forecast, chain, choice, cascade and dissonance
- `main.ts` + `vendor/makefun-game.ts` — make.fun dossier builder from the official kit

## Quick reference

| Mechanic | Rule |
|---|---|
| Harmony | hero beside hero: +1 attack |
| Tone match | hero tone = ◆ note (color-coded Do/Re/Mi/Fa/Sol): +2, other ◆: +1 |
| Resonance Chain | hero KO: +1 all hero attacks, stack +2 |
| Overdrive | at Chain +2 choose Ignite (+1 all attacks this round) or Bank (next skill +2) |
| Cascade | hero KO strikes ◆ enemies beside the fallen for 1, can cascade once more |
| Dissonance | enemy attacking from ◆: -1 damage |
| Pentatonic Finale | sound Do/Re/Mi/Fa/Sol in one round: every hero heals 2 |
| Counterpoint Guard | end turn without attacking: next enemy hit -2, then spent; AI prefers unguarded |
| Enemy intent | Chain bar names next enemy target and damage before it acts |
| Resonance Echo | skill/tone-match attack leaves 2-round zone: hero +1, enemy -1; second Echo merges x2 (Cascade -2) |
| Danger n | n enemies can strike that tile |
| Forecast | exact damage breakdown before confirming |
| Objective HUD | map/round, enemies/heroes left and clear progress always visible |
| Encore score | KOs + heroes standing + Chain + tones − slow rounds; clean all-hero clear grades S |

## Vision

Formation is music: where heroes stand relative to each other and to the note-tiles decides damage before anyone swings. Every screenshot should read at a glance — character sprites with distinct silhouettes, turn queue, danger counts, exact forecast, chain pips, portrait panel.

## Tests

`game/tests.js` headless checks (61) cover five maps/heroes, tone-match +2, forecast breakdown, harmony, Overdrive ready at chain +2, Ignite and Bank paths, Cascade KOs, Dissonance -1, Resonance Echo spawn/merge/decay/Cascade-x2/trajectory/AI-avoid, Pentatonic Finale five-tone heal/once-per-round/reset, Counterpoint Guard take/forecast/spend/expire/AI-avoid, objective HUD progress/state, Encore score/grade, and chain/overdrive reset. Run by loading data+overdrive+resonance+engine+tests in Node VM.
