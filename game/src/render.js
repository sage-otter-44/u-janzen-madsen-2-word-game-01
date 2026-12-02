// ANVIL WORDS — DOM rendering. The page skeleton lives in index.html; this module
// keeps it in step with the game state, rebuilding only the parts that changed so
// tiles keep their hover and animation state between frames.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, currentWord, scoreWord, wordError } from './game.js';
import { ROUND_SECONDS, comboMultiplier } from './config.js';

const seen = {
  rack: '',
  tray: '',
  preview: '',
  words: -1,
  feedback: null,
  screen: '',
  over: false,
};

function rackSignature(game) {
  return game.tiles.map((tile) => `${tile.id}:${tile.letter}:${tile.used ? 1 : 0}:${tile.anvil ? 1 : 0}`).join('|');
}

function renderRack(game) {
  const signature = rackSignature(game);
  if (signature === seen.rack) return;
  seen.rack = signature;
  const rack = document.getElementById('rack');
  rack.innerHTML = '';
  for (const tile of game.tiles) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tile${tile.anvil ? ' anvil' : ''}${tile.used ? ' used' : ''}`;
    button.dataset.tileId = String(tile.id);
    button.setAttribute('aria-label', tile.anvil ? `Anvil letter ${tile.letter}` : `Letter ${tile.letter}`);
    const letter = document.createElement('span');
    letter.className = 'tile-letter';
    letter.textContent = tile.letter;
    button.appendChild(letter);
    if (tile.anvil) {
      const tag = document.createElement('span');
      tag.className = 'tile-tag';
      tag.textContent = 'ANVIL';
      button.appendChild(tag);
    }
    rack.appendChild(button);
  }
}

function renderTray(game) {
  const word = currentWord(game);
  if (word === seen.tray) return;
  seen.tray = word;
  const tray = document.getElementById('tray');
  tray.innerHTML = '';
  if (word === '') {
    const hint = document.createElement('span');
    hint.className = 'tray-hint';
    hint.textContent = 'Pick tiles to build a word…';
    tray.appendChild(hint);
    return;
  }
  for (const letter of word) {
    const span = document.createElement('span');
    span.className = 'tray-letter';
    span.textContent = letter;
    tray.appendChild(span);
  }
}

function renderPreview(game) {
  const word = currentWord(game);
  const preview = document.getElementById('preview');
  if (game.screen !== SCREEN_PLAY || word === '') {
    if (seen.preview !== '') {
      seen.preview = '';
      preview.textContent = '';
      preview.className = 'preview info';
    }
    return;
  }
  const error = wordError(game, word);
  const key = error === null ? `good:${word}` : `bad:${error}`;
  if (key === seen.preview) return;
  seen.preview = key;
  if (error === null) {
    const { points, mult } = scoreWord(word, game.streak);
    preview.textContent = mult > 1
      ? `${word} — forge it for ${points} pts (combo x${mult})`
      : `${word} — forge it for ${points} pts`;
    preview.className = 'preview good';
  } else {
    preview.textContent = error;
    preview.className = 'preview bad';
  }
}

function renderWords(game) {
  if (game.wordsPlayed.length === seen.words) return;
  seen.words = game.wordsPlayed.length;
  const list = document.getElementById('words-list');
  list.innerHTML = '';
  const recent = game.wordsPlayed.slice(-6).reverse();
  if (recent.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'words-empty';
    empty.textContent = 'No words forged yet.';
    list.appendChild(empty);
    return;
  }
  for (const entry of recent) {
    const item = document.createElement('li');
    const word = document.createElement('span');
    word.className = 'played-word';
    word.textContent = entry.word;
    const points = document.createElement('span');
    points.className = 'played-points';
    points.textContent = entry.mult > 1 ? `+${entry.points} (x${entry.mult})` : `+${entry.points}`;
    item.appendChild(word);
    item.appendChild(points);
    list.appendChild(item);
  }
}

function renderOver(game) {
  if (seen.over) return;
  seen.over = true;
  document.getElementById('final-score').textContent = String(game.score);
  document.getElementById('final-words').textContent = String(game.wordsPlayed.length);
  document.getElementById('final-best').textContent = game.bestWord === null
    ? '—'
    : `${game.bestWord.word} (+${game.bestWord.points})`;
  document.getElementById('final-combo').textContent = game.bestStreak >= 3 ? `x${comboMultiplier(game.bestStreak)}` : '—';
}

/** Bring the whole page in line with `game`. Cheap enough to call every frame. */
export function render(game) {
  document.body.dataset.screen = game.screen;
  const seconds = Math.max(0, Math.ceil(game.timeLeft));
  document.getElementById('timer-seconds').textContent = `${seconds}s`;
  document.getElementById('timer-bar').style.width = `${(game.timeLeft / ROUND_SECONDS) * 100}%`;
  document.getElementById('timer-bar').classList.toggle('low', game.timeLeft <= 10);
  document.getElementById('score-value').textContent = String(game.score);
  const mult = comboMultiplier(game.streak);
  const combo = document.getElementById('combo-value');
  combo.textContent = game.streak >= 3 ? `COMBO x${mult}` : `STREAK ${game.streak}`;
  combo.classList.toggle('hot', game.streak >= 3);
  document.getElementById('anvil-letter').textContent = game.anvil;
  if (game.feedback !== seen.feedback) {
    seen.feedback = game.feedback;
    const feedback = document.getElementById('feedback');
    feedback.textContent = game.feedback.text;
    feedback.className = `feedback ${game.feedback.kind}`;
  }
  renderRack(game);
  renderTray(game);
  renderPreview(game);
  renderWords(game);
  const best = document.getElementById('best-word');
  best.textContent = game.bestWord === null ? '—' : `${game.bestWord.word} (+${game.bestWord.points})`;
  if (game.screen === SCREEN_OVER) renderOver(game);
  if (game.screen === SCREEN_TITLE) {
    seen.over = false;
    document.getElementById('title-anvil').textContent = game.anvil;
  }
  if (game.screen === SCREEN_PLAY) seen.over = false;
}
