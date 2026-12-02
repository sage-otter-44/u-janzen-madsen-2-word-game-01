// The rack: seven letter tiles, one of them the ANVIL letter. Racks are always dealt
// from real words in the list, so every rack can make at least one valid word.
import {
  ANVIL_INDEX, BAG, MAX_WORD, MIN_WORD, PREFERRED_ANVIL, RACK_SIZE,
} from './config.js';
import { WORDS } from './words.js';
import { shuffle } from './random.js';

/** Count of each letter in a list of letters. */
export function letterCounts(letters) {
  const counts = new Map();
  for (const letter of letters) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  return counts;
}

/** Can `word` be spelled from the rack letters (each tile at most once)? */
export function canForm(word, letters) {
  const counts = letterCounts(letters);
  for (const letter of word) {
    const left = counts.get(letter) ?? 0;
    if (left === 0) return false;
    counts.set(letter, left - 1);
  }
  return true;
}

/** Every word in the list that the rack can spell and that holds the anvil letter. */
export function playableWords(letters, anvil) {
  const found = [];
  for (const word of WORDS) {
    const upper = word.toUpperCase();
    if (upper.length < MIN_WORD || upper.length > MAX_WORD) continue;
    if (!upper.includes(anvil)) continue;
    if (canForm(upper, letters)) found.push(upper);
  }
  return found;
}

function drawBag(random) {
  return BAG[Math.floor(random() * BAG.length)];
}

/** A word from the list that holds `anvil`, picked with the seeded random. */
function seedWordWithAnvil(random, anvil) {
  for (let tries = 0; tries < 300; tries += 1) {
    const word = WORDS[Math.floor(random() * WORDS.length)].toUpperCase();
    if (word.length >= 4 && word.length <= MAX_WORD && word.includes(anvil)) return word;
  }
  return null;
}

/**
 * Deal a fresh rack: a real word's letters plus bag fillers, shuffled, with one
 * anvil tile moved to the centre slot. Returns { letters, anvil, seedWord }.
 */
export function dealRack(random) {
  let seedWord = null;
  let anvil = null;
  for (let tries = 0; tries < 300; tries += 1) {
    const word = WORDS[Math.floor(random() * WORDS.length)].toUpperCase();
    if (word.length < 4 || word.length > MAX_WORD) continue;
    const pick = [...word].find((letter) => PREFERRED_ANVIL.has(letter));
    if (pick === undefined) continue;
    seedWord = word;
    anvil = pick;
    break;
  }
  if (seedWord === null || anvil === null) {
    seedWord = 'FORGE';
    anvil = 'R';
  }
  const letters = [...seedWord];
  while (letters.length < RACK_SIZE) letters.push(drawBag(random));
  shuffle(letters, random);
  const at = letters.indexOf(anvil);
  const tmp = letters[ANVIL_INDEX];
  letters[ANVIL_INDEX] = letters[at];
  letters[at] = tmp;
  return { letters, anvil, seedWord };
}

/**
 * After a word is played, refill the consumed tiles: the anvil slot gets the anvil
 * letter back, the rest draw from the bag. Then guarantee the rack can still play:
 * if no listed word holding the anvil can be spelled, force a fresh seed word's
 * letters into the non-anvil slots.
 */
export function refillRack(letters, consumedIndexes, anvil, random) {
  const next = [...letters];
  for (const index of consumedIndexes) {
    next[index] = index === ANVIL_INDEX ? anvil : drawBag(random);
  }
  if (playableWords(next, anvil).length === 0) {
    const word = seedWordWithAnvil(random, anvil);
    if (word !== null) {
      const needed = [...word];
      const anvilSlot = needed.indexOf(anvil);
      if (anvilSlot !== -1) needed.splice(anvilSlot, 1);
      let slot = 0;
      for (const letter of needed) {
        while (slot < next.length && slot === ANVIL_INDEX) slot += 1;
        if (slot >= next.length) break;
        next[slot] = letter;
        slot += 1;
      }
    }
  }
  return next;
}
