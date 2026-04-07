import { GAME_CONFIG } from '../constants/gameConstants.js';

export function parseMovementInput(keys) {
  let dx = 0;
  let dy = 0;

  if (keys['ArrowLeft'] || keys['a'] || keys['A']) dx -= GAME_CONFIG.SPEED;
  if (keys['ArrowRight'] || keys['d'] || keys['D']) dx += GAME_CONFIG.SPEED;
  if (keys['ArrowUp'] || keys['w'] || keys['W']) dy -= GAME_CONFIG.SPEED;
  if (keys['ArrowDown'] || keys['s'] || keys['S']) dy += GAME_CONFIG.SPEED;

  return { dx, dy };
}

export function isInputElement(element) {
  return element.tagName === 'TEXTAREA' || element.tagName === 'INPUT';
}

export function setupInputListeners(onKeyDown, onKeyUp) {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
