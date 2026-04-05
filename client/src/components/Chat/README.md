# Chat Components

Reusable chat UI components that work together to form the ChatSidebar.

## Component Structure

```
ChatSidebar (Main container)
├── ChatHeader (Status display)
├── ChatMembersList (Member list)
├── ChatMessages (Message history)
└── ChatInput (Message input)
```

## Components

### ChatHeader

Status bar showing room info

**Props:**
- `currentRoom` (string|null): Current room ID
- `memberCount` (number): Number of online members

**Usage:**
```jsx
<ChatHeader currentRoom={roomId} memberCount={members.length} />
```

### ChatMembersList

Displays online members with colored avatars

**Props:**
- `members` (Array): List of members with { username, color, isMe, socketId }

**Usage:**
```jsx
<ChatMembersList members={members} />
```

Shows first letter of username in colored circle.
Marks current player with "(You)" label.

### ChatMessages

Scrollable message list with auto-scroll

**Props:**
- `messages` (Array): Messages with { id, sender, text, time, isMe, isSystem }
- `messagesEndRef` (React.Ref): Ref for scrolling

**Usage:**
```jsx
<ChatMessages messages={messages} messagesEndRef={messagesEndRef} />
```

- **System messages** (gray) for join/leave notifications
- **My messages** (green) right-aligned
- **Other messages** (blue) left-aligned
- **Auto-scroll** to latest message on new message

### ChatInput

Message input field + send button

**Props:**
- `input` (string): Current input text
- `setInput` (function): Update input
- `onSend` (function): Send message callback
- `onKeyDown` (function): Keyboard handler

**Usage:**
```jsx
<ChatInput
  input={input}
  setInput={setInput}
  onSend={handleSend}
  onKeyDown={handleKeyDown}
/>
```

**Keyboard:**
- `Enter` - Send message
- `Shift+Enter` - New line

## Styling

All components use inline styles for:
- Easy component reuse
- Self-contained styling
- No CSS file dependencies

Color scheme:
- **Background**: Dark blue `#0e1420`
- **Text**: Light cyan `#c8dff0`
- **Accent**: Green `#7ef7a0`
- **Secondary**: Blue `#5a8aaa`
- **Border**: Dark `#2a4a6a`

## Example Usage

```jsx
import ChatSidebar from './components/ChatSidebar';

function Game({ socket, username }) {
  return (
    <div style={{ display: 'flex' }}>
      <div style={{ flex: 1 }}>
        {/* Game canvas here */}
      </div>
      <ChatSidebar socket={socket} playerName={username} />
    </div>
  );
}
```

## Adding New Features

### Example: Add reaction emojis

1. Create `ChatReaction.jsx` component
2. Import in `ChatSidebar.jsx`
3. Add between messages or input
4. Emit socket event on click
5. Handle on server side

### Example: Add user typing indicator

1. Modify `useChat` hook to listen for `userTyping` event
2. Add typing state to useChat
3. Emit `userTyping` from `ChatInput` when user types
4. Display typing indicator in `ChatMessages`

## Performance Notes

- Messages are rendered with `.map()` - no virtual scrolling
- For 100+ messages, consider virtualizing with `react-window`
- Member list is typically < 5 items, so no optimization needed
- Each message renders independently, no performance bottleneck
