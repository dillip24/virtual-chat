# Testing Proximity Chat

## ⚠️ Important: Dummy Players vs Real Connections

The game shows 5 dummy players (Alice, Bob, Carol, Dave, Eve) for visualization, but **these are NOT real socket connections**. Proximity chat only works with **real players connected via WebSocket**.

## How to Test

### Setup
1. Start the server:
   ```bash
   npm run dev --prefix server
   ```
   Look for: `🌌 VIRTUAL COSMOS SERVER STARTED`

2. Start the client (in another terminal):
   ```bash
   npm run dev --prefix client
   ```

### Test Method A: Two Browser Tabs (Recommended)

1. Open `http://localhost:5173` in **Tab 1**
   - Enter username: "Alice"
   - Click Join
   - You're now a real connected player

2. Open `http://localhost:5173` in **Tab 2**
   - Enter username: "Bob"
   - Click Join
   - You're now a second real connected player

3. In Tab 1: Move your player around with WASD
   - Watch the console (F12) for: `[PLAYER MOVED] x: ..., y: ...`
   - Server console should show proximity detection

4. In Tab 2: Move your player close to Alice
   - Both players should be within ~80 units distance
   - Watch for: `[CHAT] Joined room: room_...` in console

5. When both are in proximity:
   - ChatSidebar should show on the right
   - You'll see both players listed as Members
   - Type a message and press Enter

### Debug Checklist

If chat doesn't trigger, check:

**Client Console (F12):**
- ✅ `✓ Connected to server: [socketId]`
- ✅ `[PLAYER MOVED]` messages appearing
- ✅ `[CHAT SIDEBAR] Setting up socket listeners`
- ✅ `[CHAT] Joined room: room_...` when nearby

**Server Console:**
- ✅ `[CONNECT] User connected: socket_1`
- ✅ `[JOIN] Alice ... joined`
- ✅ `[PROXIMITY] Alice found 1 nearby players`
- ✅ `[PROXIMITY] Creating/joining room for Alice`
- ✅ `[CHAT ROOM] Created room: room_...`

### Common Issues

**Issue:** Chat sidebar shows "Waiting..." and doesn't populate
- **Cause:** Players not in proximity
- **Fix:** Move players closer together (you should see proximity ring light up)

**Issue:** No `[PLAYER MOVED]` messages in console
- **Cause:** Player not actually moving or socket not connected
- **Fix:**
  1. Check Tab has focus before pressing WASD
  2. Check Client console for connection errors

**Issue:** Server shows "has no nearby players"
- **Cause:** Only one real player connected (dummy players don't count)
- **Fix:** Open a second tab/window with a different username

## Expected Behavior

```
Tab 1 (Alice):                    Tab 2 (Bob):
1. Join cosmos                    1. Join cosmos
2. Move with WASD                 2. Move with WASD
3. Move close to Bob              3. Move close to Alice
4. ChatSidebar activates          4. ChatSidebar activates
5. See "2 online" in header       5. See "2 online" in header
6. Type message                   6. Message appears instantly
7. See Bob's messages             7. See Alice's messages
```

## Testing Multiple Rooms

To test multiple separate chat groups:

1. Open 4 browser tabs: Alice, Bob, Carol, Dave
2. Alice + Bob move near each other → Form Room 1
3. Carol + Dave move near each other → Form Room 2
4. Alice and Carol can chat in their separate rooms
5. Messages don't cross between rooms

## Socket Events to Monitor (DevTools)

In browser console:
```javascript
// Listen to socket events
socket.on('chatRoomJoined', data => console.log('Joined room:', data.roomId));
socket.on('chatMessage', data => console.log('New message:', data));
socket.on('chatMemberJoined', data => console.log('Member joined:', data.username));
socket.on('chatMemberLeft', data => console.log('Member left:', data.username));
```
