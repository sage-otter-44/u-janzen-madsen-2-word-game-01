// ANVIL WORDS — tuning constants. One small, complete word game: a 90-second sprint
// where every word you forge must contain the glowing ANVIL letter.

export const ROUND_SECONDS = 90;
export const RACK_SIZE = 7;
/** The rack slot that always holds the anvil letter. */
export const ANVIL_INDEX = 3;
export const MIN_WORD = 3;
export const MAX_WORD = 7;
/** Seconds an invalid word costs you. */
export const INVALID_PENALTY_SECONDS = 3;
/** Streak needed for each combo step up (x1 -> x2 at 3, x3 at 6, x4 at 9). */
export const COMBO_STEP = 3;
export const COMBO_MAX = 4;

/** Scrabble-style letter values. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

/** Length bonus on top of the letters' values. */
export function lengthBonus(length) {
  if (length >= 7) return 15;
  if (length === 6) return 10;
  if (length === 5) return 5;
  return 0;
}

/** Combo multiplier for a streak of consecutive valid words. */
export function comboMultiplier(streak) {
  return Math.min(1 + Math.floor(streak / COMBO_STEP), COMBO_MAX);
}

/** The refill bag: Scrabble-style letter frequencies, as one string to draw from. */
export const BAG =
  'EEEEEEEEEEEE' +
  'AAAAAAAAAIIIIIIIIIOOOOOOOO' +
  'NNNNNNRRRRRRTTTTTT' +
  'LLLLSSSSUUUU' +
  'DDDDGGG' +
  'BBCCMMPP' +
  'FFHHVVWWYY' +
  'KJXQZ';

/**
 * Letters that make a fair anvil: common enough that the rack can almost always
 * build a word around them. Rare letters (J, Q, X, Z) never become the anvil.
 */
export const PREFERRED_ANVIL = new Set([
  'A', 'E', 'I', 'O', 'N', 'R', 'T', 'L', 'S', 'U', 'D', 'G', 'B', 'C', 'M', 'P', 'F', 'H',
]);
