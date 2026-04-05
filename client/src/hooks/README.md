# Custom Hooks

Reusable React hooks for managing state and socket communication.

## useChat

Manages all proximity chat state and socket.io event handling.

### Usage

```javascript
import { useChat } from '../hooks/useChat';

function MyComponent({ socket, playerName }) {
  const {
    currentRoom, // Chat room ID or null
    members,     // Array of room members
    messages,    // Array of messages
    input,       // Message input text
    messagesEndRef, // Ref for auto-scroll
    setInput,    // Update input text
    handleSend,  // Send message function
    handleKeyDown, // Keyboard handler (Enter to send)
  } = useChat(socket, playerName);

  return (
    // Use state and handlers in your component
  );
}
```

### State

- **currentRoom** (string|null): Current chat room ID, null if not in a room
- **members** (Array): List of room members with { username, color, isMe, socketId }
- **messages** (Array): Chat messages with { id, sender, text, time, isMe, isSystem }
- **input** (string): Current message input text
- **messagesEndRef** (React.Ref): Ref to auto-scroll messages

### Handlers

- **setInput(text)**: Update message input
- **handleSend()**: Send current input as message
- **handleKeyDown(event)**: Keyboard event handler (Enter to send, Shift+Enter for newline)

### Events Listened To

The hook listens to:
- `chatRoomJoined` - Player joins a room
- `chatMemberJoined` - New member joins room
- `chatMemberLeft` - Member leaves room
- `chatMessage` - New message received
- `chatRoomClosed` - Room closed (all players left)

### Implementation Details

- Socket listeners are set up only when socket exists
- Listeners are cleaned up on unmount
- currentRoom is used to manage which room's listeners
- Messages auto-sort newest to oldest
- Auto-scroll to latest message
- System messages (join/leave notifications) are styled differently

## Future Hooks

Consider adding:
- `useGameWorld` - Player position, nearby players, camera control
- `useSound` - SFX and music management
- `useSettings` - User preferences
