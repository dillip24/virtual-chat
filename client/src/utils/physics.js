import { GAME_CONFIG } from '../constants/gameConstants.js';

export function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function resolveCollision(px, py, collisionWalls) {
  let rx = px;
  let ry = py;

  for (const wall of collisionWalls) {
    if (aabb(rx, ry, GAME_CONFIG.PLAYER_WIDTH, GAME_CONFIG.PLAYER_HEIGHT, wall.x, wall.y, wall.w, wall.h)) {
      const overlapLeft = rx + GAME_CONFIG.PLAYER_WIDTH - wall.x;
      const overlapRight = wall.x + wall.w - rx;
      const overlapTop = ry + GAME_CONFIG.PLAYER_HEIGHT - wall.y;
      const overlapBottom = wall.y + wall.h - ry;

      const minX = Math.min(overlapLeft, overlapRight);
      const minY = Math.min(overlapTop, overlapBottom);

      if (minX < minY) {
        rx += overlapLeft < overlapRight ? -overlapLeft : overlapRight;
      } else {
        ry += overlapTop < overlapBottom ? -overlapTop : overlapBottom;
      }
    }
  }

  return { x: rx, y: ry };
}

export function calculateProximity(player, otherPlayer) {
  const dx = otherPlayer.x + GAME_CONFIG.PLAYER_WIDTH / 2 - (player.x + GAME_CONFIG.PLAYER_WIDTH / 2);
  const dy = otherPlayer.y + GAME_CONFIG.PLAYER_HEIGHT / 2 - (player.y + GAME_CONFIG.PLAYER_HEIGHT / 2);
  return Math.sqrt(dx * dx + dy * dy);
}

export function isInProximity(distance) {
  return distance < GAME_CONFIG.PROXIMITY_DISTANCE;
}
