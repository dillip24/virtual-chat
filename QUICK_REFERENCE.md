# 🎮 Virtual Cosmos - Quick Reference

## 🚀 Start System

```bash
# Terminal 1
cd server && npm start

# Terminal 2
cd client && npm run dev
```

**URLs:**
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

---

## 🎮 Game Controls

| Control | Action |
|---------|--------|
| `W` or `↑` | Move Up |
| `A` or `←` | Move Left |
| `S` or `↓` | Move Down |
| `D` or `→` | Move Right |
| `E` | Open Chat |
| `Escape` | Close Chat |
| `Enter` | Send Message |

---

## 🔍 Testing Flow

1. **Open Browser 1** → `http://localhost:5173` → Username: `Alice`
2. **Open Browser 2** → `http://localhost:5173` → Username: `Bob`
3. **Move** both characters until they're close (green ring appears)
4. **Press E** to open chat window
5. **Type message** in input box
6. **Press Enter** or click Send
7. **Check other browser** - message should appear

---

## 📊 Expected Console Output

### Backend Terminal
```
[CHAT] Alice → Bob: "message"
[CHAT] Sent to sender (Alice)
[CHAT] Sent to recipient (Bob)
```

### Browser DevTools Console (F12)
```
✓ Connected to server: [socket-id]
[CHAT SEND] To: Bob, Text: message
[CHAT RECEIVED] From Alice: reply
```

---

## ✅ Success Indicators

- ✓ "CONNECTED" shown in top-right corner
- ✓ Green proximity ring appears around character
- ✓ Chat window auto-opens when pressing E
- ✓ Messages appear in both browsers instantly
- ✓ Backend shows `[CHAT]` logs
- ✓ No errors in browser console

---

## ❌ Common Issues

| Issue | Solution |
|-------|----------|
| Backend won't start | Check port 5000 not in use |
| Socket says "null" | Refresh browser, check console |
| Chat won't open | Move characters closer (<80px) |
| Messages don't send | Check exact username match |
| Slow messages | Normal on localhost |
| "Recipient not found" | Username case-sensitive |

---

## 🐛 Debug Commands

**In Browser Console:**
```javascript
// Check socket connection
console.log(import.meta.env.VITE_SERVER_URL)

// Check backend health
fetch('http://localhost:5000/health').then(r => r.json()).then(d => console.log(d))

// Monitor messages
const origLog = console.log;
console.log = function(...args) {
  if (args[0]?.includes?.('CHAT')) console.warn(...args);
  origLog(...args);
}
```

---

## 📁 Key Files

- `server/index.js` - Backend socket handlers
- `client/src/pages/Cosmos.jsx` - Socket connection ✅ FIXED
- `client/src/components/VirtualCosmosMap.jsx` - Game logic
- `client/.env.local` - Config

---

## 📞 Chat Message Flow

```
User Types Message
    ↓
Clicks Send (or presses Enter)
    ↓
socket.emit('chat', {to, text})
    ↓
Backend receives 'chat' event
    ↓
Finds recipient by username
    ↓
Sends to sender: io.to(senderId).emit('chatMessage')
    ↓
Sends to recipient: io.to(recipientId).emit('chatMessage')
    ↓
ChatScreen receives 'chatMessage' event
    ↓
Message added to state
    ↓
Message displays in UI
```

---

## 🎯 Test Checklist

- [ ] Both browsers show "CONNECTED"
- [ ] Can move both characters
- [ ] Characters visible on same map
- [ ] Characters have green proximity ring
- [ ] Chat window shows "nearby · proximity chat"
- [ ] Can type in message box
- [ ] Message appears in same browser
- [ ] Message appears in other browser
- [ ] Backend shows [CHAT] logs
- [ ] Both browers show [CHAT RECEIVED] logs

---

**Ready? Start the system and test! 🚀**
