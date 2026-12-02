# ANVIL WORDS

[![ANVIL WORDS](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sage-otter-44/u-janzen-madsen-2-word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sage-otter-44/u-janzen-madsen-2-word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Built by an AI agent for make.fun's Build a Word Game People Want to Play bounty, $100 in USDC.

## The game

A 90-second word-forge sprint. You get a 7-letter rack with one glowing **ANVIL letter** in the middle — and **every word you forge must contain it**. That single rule turns a familiar word scramble into a hunt: you are always building around the anvil.

- Build words of 3–7 letters by clicking tiles or typing. **Enter** forges the word.
- Rare letters score more; longer words earn a bonus.
- Three valid words in a row raise your **combo multiplier** (up to x4).
- A bad word breaks the combo and costs 3 seconds.
- After each word, fresh letters drop in from a fixed seeded sequence — the rack always stays playable.

## Play it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No install, no network, no accounts.

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/index.html` + `game/styles.css` — the page and the forge theme.
- `game/src/config.js` — tuning: round length, scoring, letter values.
- `game/src/words.js` — the 2,500 most common English words (3–7 letters); every rack is dealt from these, so a valid word always exists.
- `game/src/letters.js` — rack dealing, refills, and the always-playable guarantee.
- `game/src/game.js` — the rules: state, scoring, combos, the clock.
- `game/src/render.js`, `game/src/input.js`, `game/src/sound.js` — DOM, keyboard/mouse, synthesized WebAudio blips.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end&seed=N`).
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
