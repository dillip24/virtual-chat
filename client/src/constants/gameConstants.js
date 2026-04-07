export const GAME_CONFIG = {
  ZOOM: 1.8,
  WORLD_WIDTH: 1600,
  WORLD_HEIGHT: 1100,
  SPEED: 2.8,
  PLAYER_WIDTH: 20,
  PLAYER_HEIGHT: 26,
  PROXIMITY_DISTANCE: 80,
  CAMERA_LERP: 0.1,
  MAP_BORDER: 60,
};

export const ANIMATION_CONFIG = {
  MOVEMENT_TICK: 0.35,
  LEG_SWING_MAGNITUDE: 10,
  ARM_SWING_MAGNITUDE: 12,
  BOUNCE_MAGNITUDE: 2,
};

export const COLORS = {
  PLAYER_NAME_SELF: 0x7ef7a0,
  PLAYER_NAME_OTHER: 0xffffff,
  VISOR: 0xa0d8ff,
  VISOR_REFLECTION: 0xffffff,
  PROXIMITY_RING: 0x7ef7a0,
  CHAT_BUBBLE_BG: 0x1e2a1e,
  CHAT_BUBBLE_TEXT: 0x7ef7a0,
  SHADOW: 0x000000,
};

export const SOCKET_EVENTS = {
  PLAYER_MOVED: 'playerMoved',
  PLAYER_POSITION: 'playerPosition',
  PLAYER_JOINED: 'playerJoined',
  PLAYER_DISCONNECTED: 'playerDisconnected',
  USER_NEARBY: 'userNearby',
  USER_LEFT: 'userLeft',
};

export const UPDATE_RATES = {
  POSITION_SEND_INTERVAL: 50,
};

export const DEFAULT_PLAYER_STATE = {
  x: 420,
  y: 420,
  anim: 0,
  moving: false,
};
