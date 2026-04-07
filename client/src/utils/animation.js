import { ANIMATION_CONFIG, GAME_CONFIG } from '../constants/gameConstants.js';

export function calculateAnimationValues(animCounter, isMoving) {
  const tick = ANIMATION_CONFIG.MOVEMENT_TICK;

  return {
    bounce: isMoving ? Math.abs(Math.sin(animCounter * tick)) * ANIMATION_CONFIG.BOUNCE_MAGNITUDE : 0,
    legSwing: isMoving ? Math.sin(animCounter * tick) * ANIMATION_CONFIG.LEG_SWING_MAGNITUDE : 0,
    armSwing: isMoving ? Math.sin(animCounter * tick + Math.PI) * ANIMATION_CONFIG.ARM_SWING_MAGNITUDE : 0,
  };
}

export function applyAnimationToContainer(container, animation) {
  container.y = container.y + animation.bounce;
}

export function applyLimbAnimation(parts, animation) {
  if (parts.leftLeg) {
    parts.leftLeg.rotation = (animation.legSwing * Math.PI) / 180;
    if (parts.leftLeg.cache) parts.leftLeg.clearCache();
  }
  if (parts.rightLeg) {
    parts.rightLeg.rotation = -(animation.legSwing * Math.PI) / 180;
    if (parts.rightLeg.cache) parts.rightLeg.clearCache();
  }
  if (parts.leftArm) {
    parts.leftArm.rotation = (animation.armSwing * Math.PI) / 180;
    if (parts.leftArm.cache) parts.leftArm.clearCache();
  }
  if (parts.rightArm) {
    parts.rightArm.rotation = -(animation.armSwing * Math.PI) / 180;
    if (parts.rightArm.cache) parts.rightArm.clearCache();
  }
}

export function updatePositionWithAnimation(container, x, y, animation) {
  container.x = x;
  container.y = y - animation.bounce;
}
