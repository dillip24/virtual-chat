import { SOCKET_EVENTS } from '../constants/gameConstants.js';

export function setupSocketListeners(socket, handlers) {
  if (!socket) return;

  socket.on(SOCKET_EVENTS.PLAYER_POSITION, handlers.onPlayerPosition);
  socket.on(SOCKET_EVENTS.PLAYER_JOINED, handlers.onPlayerJoined);
  socket.on(SOCKET_EVENTS.PLAYER_DISCONNECTED, handlers.onPlayerDisconnected);
  socket.on(SOCKET_EVENTS.USER_NEARBY, handlers.onUserNearby);
  socket.on(SOCKET_EVENTS.USER_LEFT, handlers.onUserLeft);

  return () => {
    socket.off(SOCKET_EVENTS.PLAYER_POSITION);
    socket.off(SOCKET_EVENTS.PLAYER_JOINED);
    socket.off(SOCKET_EVENTS.PLAYER_DISCONNECTED);
    socket.off(SOCKET_EVENTS.USER_NEARBY);
    socket.off(SOCKET_EVENTS.USER_LEFT);
  };
}

export function emitPlayerMove(socket, x, y) {
  if (socket) {
    socket.emit(SOCKET_EVENTS.PLAYER_MOVED, { x, y });
  }
}
