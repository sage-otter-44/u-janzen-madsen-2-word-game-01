// ANVIL WORDS — bootstrap. Normal play runs on requestAnimationFrame with a real
// clock; ?shot=start|play|end stages one deterministic scene instead (the same
// seed always gives the same frame), and ?fast=N speeds the countdown up for
// testing. ?seed=N picks the rack's seed (default 1).
import { SCREEN_OVER, SCREEN_PLAY, createGame, step } from './game.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import {
  soundBad, soundEnd, soundGood, soundSelect, soundStart, soundTick, unlockSound,
} from './sound.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const fast = Number(params.get('fast') ?? 1) || 1;
const shot = params.get('shot');

let game;
if (shot !== null) {
  game = stageShot(shot, seed);
  render(game);
  document.documentElement.dataset.shotReady = 'true';
} else {
  game = createGame(seed);
  const hooks = {
    onSelect: () => { unlockSound(); soundSelect(); },
    onStart: () => { unlockSound(); soundStart(); },
    onGood: () => { soundGood(); },
    onBad: () => { soundBad(); },
    onRestart: (fresh) => { game = fresh; },
  };
  bindInput(() => game, hooks);
  render(game);
  let last = performance.now();
  let lastWhole = -1;
  let ended = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000) * fast;
    last = now;
    if (game.screen === SCREEN_PLAY) {
      step(game, dt);
      const whole = Math.ceil(game.timeLeft);
      if (whole !== lastWhole) {
        lastWhole = whole;
        if (whole <= 10 && whole > 0) soundTick();
      }
      if (game.screen === SCREEN_OVER && !ended) {
        ended = true;
        soundEnd();
      }
    }
    if (game.screen !== SCREEN_PLAY) ended = false;
    render(game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A small handle for automated playtests (the live game object, read mostly).
// It never changes how the game plays.
window.__anvil = { get game() { return game; }, createGame };
