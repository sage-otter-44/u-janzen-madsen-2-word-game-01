// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed stretch, steered by an autopilot that
// always forges the best word on the rack, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { ROUND_SECONDS } from './config.js';
import { autopilotPlay, createGame, startRound, step } from './game.js';

const STEP = 1 / 30;
/** Simulated seconds the play scene runs before its frame is taken. */
const PLAY_SECONDS = 22;
/** Simulated seconds between the autopilot's words. */
const WORD_EVERY_SECONDS = 1.1;

/** Play the round forward in fixed steps until `seconds` have passed or it ends. */
function simulate(game, seconds) {
  let t = 0;
  let nextWordAt = 0.8;
  while (t < seconds && game.screen === 'play') {
    step(game, STEP);
    t += STEP;
    if (t >= nextWordAt) {
      autopilotPlay(game);
      nextWordAt = t + WORD_EVERY_SECONDS;
    }
  }
}

/**
 * Set a fresh game to the named scene (start, play or end; any other name is
 * start) and return it, ready to render once.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name !== 'play' && name !== 'end') return game;
  startRound(game);
  if (name === 'play') {
    simulate(game, PLAY_SECONDS);
    return game;
  }
  simulate(game, ROUND_SECONDS + 1);
  return game;
}
