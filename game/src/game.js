// ANVIL WORDS — the game itself: a 90-second word-forge sprint. The player builds
// words from a 7-letter rack; every word must hold the glowing ANVIL letter. Valid
// words score by letter value plus a length bonus, times a combo multiplier that
// grows with consecutive valid words. An invalid word breaks the combo and costs
// three seconds. Pure state in, pure state out: no clock, no randomness of its own
// (the seeded random is handed in), so a scripted scene replays exactly.
import {
  ANVIL_INDEX, INVALID_PENALTY_SECONDS, LETTER_VALUES, MAX_WORD, MIN_WORD,
  RACK_SIZE, ROUND_SECONDS, comboMultiplier, lengthBonus,
} from './config.js';
import { WORD_SET } from './words.js';
import { createRandom } from './random.js';
import { dealRack, letterCounts, playableWords, refillRack } from './letters.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

let nextTileId = 1;

/** A fresh game for `seed`: title screen, rack dealt, clock at 90 seconds. */
export function createGame(seed) {
  const random = createRandom(seed);
  const { letters, anvil, seedWord } = dealRack(random);
  return {
    seed,
    random,
    screen: SCREEN_TITLE,
    anvil,
    seedWord,
    tiles: letters.map((letter, index) => ({
      id: nextTileId += 1, letter, anvil: index === ANVIL_INDEX, used: false,
    })),
    current: [],
    timeLeft: ROUND_SECONDS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    wordsPlayed: [],
    bestWord: null,
    feedback: { kind: 'info', text: `Every word must hold the anvil letter ${anvil}. Type or click tiles, Enter to forge.` },
    lastTickSecond: ROUND_SECONDS,
  };
}

/** The word the player has built so far, as a string. */
export function currentWord(game) {
  return game.current.map((tile) => tile.letter).join('');
}

/** Points for `word` at the current streak (before this word counts). */
export function scoreWord(word, streak) {
  let base = 0;
  for (const letter of word) base += LETTER_VALUES[letter] ?? 1;
  base += lengthBonus(word.length);
  return { points: base * comboMultiplier(streak), base, mult: comboMultiplier(streak) };
}

/** Why `word` cannot be played, or null when it is legal. */
export function wordError(game, word) {
  if (word.length < MIN_WORD) return `Too short — words need at least ${MIN_WORD} letters.`;
  if (word.length > MAX_WORD) return `Too long — words hold at most ${MAX_WORD} letters.`;
  if (!word.includes(game.anvil)) return `Every word must hold the anvil letter ${game.anvil}.`;
  if (!WORD_SET.has(word.toLowerCase())) return `"${word}" is not in the word list.`;
  const counts = letterCounts(game.tiles.map((tile) => tile.letter));
  for (const letter of word) {
    const left = counts.get(letter) ?? 0;
    if (left === 0) return `No ${letter} left on the rack.`;
    counts.set(letter, left - 1);
  }
  return null;
}

/** Pick a tile into the word being built (a tile can be used once per word). */
export function selectTile(game, tileId) {
  if (game.screen !== SCREEN_PLAY) return false;
  const tile = game.tiles.find((item) => item.id === tileId);
  if (tile === undefined || tile.used) return false;
  tile.used = true;
  game.current.push(tile);
  return true;
}

/** Take the last picked tile back. */
export function deselectLast(game) {
  const tile = game.current.pop();
  if (tile !== undefined) tile.used = false;
  return tile !== undefined;
}

/** Clear the word being built. */
export function clearCurrent(game) {
  for (const tile of game.current) tile.used = false;
  game.current = [];
}

/** Submit the word being built. Returns true when it scored. */
export function submitWord(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  const word = currentWord(game);
  const error = wordError(game, word);
  if (error !== null) {
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - INVALID_PENALTY_SECONDS);
    game.feedback = { kind: 'bad', text: `${error} Combo lost, -${INVALID_PENALTY_SECONDS}s.` };
    clearCurrent(game);
    if (game.timeLeft <= 0) endRound(game);
    return false;
  }
  const { points, mult } = scoreWord(word, game.streak);
  const usedIndexes = game.current.map((tile) => game.tiles.indexOf(tile));
  game.score += points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const entry = { word, points, mult };
  game.wordsPlayed.push(entry);
  if (game.bestWord === null || points > game.bestWord.points) game.bestWord = entry;
  game.feedback = {
    kind: 'good',
    text: mult > 1
      ? `${word} — ${points} pts (combo x${mult})!`
      : `${word} — ${points} pts!`,
  };
  game.current = [];
  const letters = refillRack(
    game.tiles.map((tile) => tile.letter),
    usedIndexes,
    game.anvil,
    game.random,
  );
  game.tiles = letters.map((letter, index) => ({
    id: nextTileId += 1, letter, anvil: index === ANVIL_INDEX, used: false,
  }));
  return true;
}

/** Start the round from the title screen. */
export function startRound(game) {
  if (game.screen !== SCREEN_TITLE) return;
  game.screen = SCREEN_PLAY;
  game.feedback = { kind: 'info', text: `Forge words with ${game.anvil}. Three in a row builds a combo!` };
}

/** End the round early (or when the clock runs out). */
export function endRound(game) {
  game.screen = SCREEN_OVER;
  game.timeLeft = 0;
  clearCurrent(game);
}

/**
 * Advance the clock by `dt` seconds. Returns true on the tick the round ends.
 * The countdown only runs while the round is being played.
 */
export function step(game, dt) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.timeLeft -= dt;
  const whole = Math.ceil(game.timeLeft);
  if (whole !== game.lastTickSecond) game.lastTickSecond = whole;
  if (game.timeLeft <= 0) {
    endRound(game);
    return true;
  }
  return false;
}

/** The best word the rack can make right now (for the autopilot). */
export function bestPlayableWord(game) {
  const letters = game.tiles.map((tile) => tile.letter);
  const options = playableWords(letters, game.anvil);
  let best = null;
  let bestPoints = 0;
  for (const word of options) {
    const { points } = scoreWord(word, game.streak);
    if (points > bestPoints) {
      bestPoints = points;
      best = word;
    }
  }
  return best;
}

/** Play the best word on the rack, tile by tile, then submit. */
export function autopilotPlay(game) {
  const word = bestPlayableWord(game);
  if (word === null) return false;
  const counts = letterCounts(game.tiles.map((tile) => tile.letter));
  const used = new Set();
  for (const letter of word) {
    const tile = game.tiles.find((item) => item.letter === letter && !used.has(item.id) && !item.used);
    if (tile === undefined) return false;
    used.add(tile.id);
    selectTile(game, tile.id);
  }
  return submitWord(game);
}
