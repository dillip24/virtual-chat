# System Design: Persistent Proximity-Based Chat Windows

## 1. Overview

Convert the current modal-based chat system to an always-visible side-panel chat window system where:
- Chat panel displays on the right side of the screen
- When players enter proximity, they automatically join the chat "room"
- Maximum 5 players per chat window
- All players in the same chat see each other's messages in real-time
- Multiple independent chat groups can exist simultaneously

---

## 2. Architecture

### 2.1 Client-Side Components

#### ChatWindowManager (New)
- Manages multiple chat windows (currently showing 1-N active chats)
- Handles joining/leaving chat groups automatically
- Maintains state of active chat rooms
- Renders chat windows in fixed sidebar on right

#### ChatWindow (Component - New)
- Displays a single chat room (5 players max)
- Always visible, docked on right side
- Shows: player list, message history, input field
- Scrollable message area
- Auto-scrolls to newest messages

#### VirtualCosmosMap (Modified)
- Remove: Modal overlay chat (`ChatScreen`)
- Remove: Press "E" to chat logic
- Keep: Proximity detection
- Socket: Emit proximity change events to manage chat rooms

### 2.2 Server-Side Components

#### ChatRoom (New)
- In-memory representation of a chat group
- Stores: `id`, `players[]`, `messages[]`, `createdAt`
- Maximum 5 players
- Auto-created when first proximity detected
- Auto-destroyed when empty

#### ProximityGroupManager (New)
- Manages chat room assignments
- Detects when players should join/leave rooms
- Handles room creation/destruction
- Prevents duplicate rooms for same player groups

#### Socket Events (New/Modified)
- `joinChatRoom`: Player joins a proximity group
- `leaveChatRoom`: Player leaves a proximity group
- `roomMessage`: Broadcast message to room
- `roomUpdated`: Notify of room member changes
- `chatRoomCreated`: New room formed
- `chatRoomClosed`: Room closed

---

## 3. Data Models

### 3.1 Client State (React)

```javascript
{
  activeChatRooms: [
    {
      id: "room-uuid",
      players: [
        { id: socketId, name: "Alice", color: 0x3498db, isHost: false },
        { id: socketId, name: "Bob", color: 0x2ecc71, isHost: true },
      ],
      messages: [
        { id: 1, sender: "Alice", text: "...", time: "14:30" },
        { id: 2, sender: "Bob", text: "...", time: "14:31" },
      ],
      isMinimized: false,
      unreadCount: 0,
    }
  ]
}
```

### 3.2 Server State (In-Memory)

```javascript
chatRooms: Map<roomId, {
  id: string,
  players: Set<socketId>,
  messages: [],
  createdAt: Date,
  proximityGroup: Set<socketId>,  // Players in proximity
}>
```

---

## 4. Flow Diagrams

### 4.1 Player Entry to Chat Room

```
Player A moves near Player B
  ↓
Client detects proximity (PROXIMITY_DIST)
  ↓
Emit: proximityChange { nearby: [playerId] }
  ↓
Server detectProximityChanges()
  ↓
Create ChatRoom (or add to existing)
  ↓
Emit: joinChatRoom { roomId, players, messages }
  ↓
Client renders ChatWindow
  ↓
Sidebar shows new chat window
```

### 4.2 Group Chat Message Flow

```
Player types message in ChatWindow
  ↓
Emit: roomMessage { roomId, text }
  ↓
Server broadcasts to all players in room
  ↓
Emit: messageReceived { roomId, from, text, time }
  ↓
All clients in room display message
```

### 4.3 Room Closing

```
Last player leaves room
  ↓
Server deletes ChatRoom
  ↓
Emit: roomClosed { roomId }
  ↓
Client closes ChatWindow
```

---

## 5. Implementation Steps

### Phase 1: Client Foundation
1. Create `ChatWindowManager` component
2. Create `ChatWindow` component (single room UI)
3. Create `useChatRooms` hook (state management)
4. Modify `VirtualCosmosMap` to emit proximity events

### Phase 2: Server Infrastructure
1. Create `ChatRoom` class
2. Create `ProximityGroupManager` logic
3. Implement socket events (join, leave, message)
4. Add room lifecycle management

### Phase 3: Integration
1. Connect client proximity → server rooms
2. Connect server events → client rendering
3. Handle room transitions (2+ players entering)
4. Handle disconnections/cleanup

### Phase 4: Polish
1. UI refinements (minimize, collapse)
2. Message persistence (database)
3. Unread indicators
4. Animations

---

## 6. Key Constraints & Rules

1. **Max 5 players per room**: Enforce on server
2. **Automatic joining**: No user action required
3. **Room isolation**: Messages only in room scope
4. **Always visible**: No modal, sidebar persistent
5. **Clean disconnection**: Remove player from all rooms
6. **No room migration**: Player stays in original room if 6th arrives
   - Instead: New player joins different group or starts own room

---

## 7. Edge Cases

| Case | Behavior |
|------|----------|
| 6+ players in proximity | Players 1-5 form room, player 6 starts new room |
| Player A leaves → re-enters proximity | Joins same room or new room (depends on spacing) |
| All players leave room | Room is deleted |
| Server restart | Rooms recreated based on player positions |
| Player disconnects mid-chat | Removed from room, other players see notification |
| Message sent to disconnected player | Server queues (if DB enabled) or discards |

---

## 8. File Structure Changes

```
client/src/
├── components/
│   ├── VirtualCosmosMap.jsx (modified)
│   ├── ChatWindow/
│   │   ├── ChatWindowManager.jsx (new)
│   │   ├── ChatWindow.jsx (new)
│   │   ├── ChatMessage.jsx (new)
│   │   └── styles.js (new)
│   └── ...
└── hooks/
    ├── useChatRooms.js (new)
    └── ...

server/
├── index.js (modified)
├── chat/
│   ├── ChatRoom.js (new)
│   └── ProximityGroupManager.js (new)
└── ...
```

---

## 9. Communication Protocol

### Socket Events

**Client → Server:**
```
proximityChange         // Tells server who is nearby
roomMessage             // Send message to room
acknowledgeJoin         // Confirm room join
```

**Server → Client:**
```
joinChatRoom            // New room or updated room members
leaveChathRoom          // Leave specific room
messageReceived         // New message in room
roomClosed              // Room disbanded
playerJoinedRoom        // Player joined room (notification)
playerLeftRoom          // Player left room (notification)
```

---

## 10. Performance Considerations

1. **Room Updates**: Debounce proximity checks (current: 50ms)
2. **Message Broadcasting**: Only to room members (not all players)
3. **Memory**: Max rooms ≈ Total players / 5
4. **Socket Efficiency**: Batch proximity updates every 100ms
5. **Database**: Defer message persistence to async worker

---

## 11. Testing Strategy

- Unit: Room creation/deletion logic
- Integration: Proximity detection → room assignment
- E2E: 3+ players entering/leaving rooms

---

## Next Steps

1. **Approve Design**: User review
2. **Create Components**: Start with ChatWindow UI
3. **Implement Server**: ChatRoom + ProximityGroupManager
4. **Integration**: Connect client-server
5. **Testing**: Manual testing with multiple players
