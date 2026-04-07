import { GAME_CONFIG } from '../constants/gameConstants.js';

export function updateCamera(camera, targetX, targetY, lerp = GAME_CONFIG.CAMERA_LERP) {
  return {
    x: camera.x + (targetX - camera.x) * lerp,
    y: camera.y + (targetY - camera.y) * lerp,
  };
}

export function applyCameraToWorld(world, camera, viewportWidth, viewportHeight) {
  world.scale.set(GAME_CONFIG.ZOOM);
  world.x = Math.round(viewportWidth / 2 - camera.x * GAME_CONFIG.ZOOM);
  world.y = Math.round(viewportHeight / 2 - camera.y * GAME_CONFIG.ZOOM);
}

export function getCameraTarget(playerX, playerY) {
  return {
    x: playerX + GAME_CONFIG.PLAYER_WIDTH / 2,
    y: playerY + GAME_CONFIG.PLAYER_HEIGHT / 2,
  };
}
