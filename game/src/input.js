// ANVIL WORDS — keyboard and mouse input. Typing a letter picks the matching rack
// tile; Enter forges the word, Backspace takes a tile back, Escape clears it.
// Clicking works the same way, tile by tile. The game is read through `getGame`
// so a restart (a fresh game object) needs no re-binding.
import {
  clearCurrent, createGame, deselectLast, endRound, selectTile, startRound, submitWord,
} from './game.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

export function bindInput(getGame, hooks) {
  const root = document.getElementById('app');

  function pickLetter(letter) {
    const game = getGame();
    const tile = game.tiles.find((item) => item.letter === letter && !item.used);
    if (tile !== undefined) {
      selectTile(game, tile.id);
      hooks.onSelect();
    }
  }

  function start() {
    const game = getGame();
    startRound(game);
    hooks.onStart();
  }

  function restart() {
    const game = getGame();
    const fresh = createGame(game.seed + 1);
    hooks.onRestart(fresh);
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const game = getGame();
    const key = event.key;
    if (game.screen === SCREEN_TITLE) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        start();
      }
      return;
    }
    if (game.screen === SCREEN_OVER) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        restart();
      }
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      pickLetter(key.toUpperCase());
    } else if (key === 'Enter') {
      event.preventDefault();
      if (submitWord(game)) hooks.onGood();
      else hooks.onBad();
    } else if (key === 'Backspace') {
      event.preventDefault();
      deselectLast(game);
    } else if (key === 'Escape') {
      clearCurrent(game);
    }
  });

  root.addEventListener('click', (event) => {
    const game = getGame();
    const target = event.target.closest('[data-action], [data-tile-id]');
    if (target === null) return;
    const tileId = target.dataset.tileId;
    if (tileId !== undefined) {
      if (game.screen !== SCREEN_PLAY) return;
      if (selectTile(game, Number(tileId))) hooks.onSelect();
      return;
    }
    const action = target.dataset.action;
    if (action === 'start') start();
    else if (action === 'submit') {
      if (submitWord(game)) hooks.onGood();
      else hooks.onBad();
    } else if (action === 'clear') clearCurrent(game);
    else if (action === 'back') deselectLast(game);
    else if (action === 'end') endRound(game);
    else if (action === 'again') restart();
  });
}
