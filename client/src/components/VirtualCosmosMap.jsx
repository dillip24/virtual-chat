import { useEffect, useRef, useState, useCallback } from "react";
import { Application, Graphics, Text, TextStyle, Container, Ticker, Sprite, Assets  } from "pixi.js";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const ZOOM = 1.8;
const WORLD_W = 1600;
const WORLD_H = 1100;
const SPEED = 2.8;
const PLAYER_W = 20;
const PLAYER_H = 26;
const PROXIMITY_DIST = 80;
const CAM_LERP = 0.1;
// Map border visual inset (where the "space" bg ends and the map begins)
const MAP_BORDER = 60;

// ─── MAP DATA ─────────────────────────────────────────────────────────────────
const ROOMS = [
  { name: "Main Hall",     x: 560,  y: 350, w: 280, h: 200, fill: 0x1a2a3a, border: 0x2d4a6a, tableFill: 0x1e3a4a, tables: [{ x: 80,  y: 50,  r: 35 }, { x: 160, y: 50,  r: 35 }, { x: 120, y: 110, r: 35 }] },
  { name: "Concert Room",  x: 120,  y: 100, w: 320, h: 200, fill: 0x1a1a2e, border: 0x3a1a5e, tableFill: 0x2a1a4e, tables: [{ x: 40,  y: 40,  w: 240, h: 30 }, { x: 80,  y: 90,  w: 160, h: 25 }, { x: 60,  y: 130, w: 200, h: 20 }] },
  { name: "Chat Room",     x: 1060, y: 100, w: 280, h: 220, fill: 0x1a2a1a, border: 0x2a4a2a, tableFill: 0x1e3a1e, tables: [{ x: 40,  y: 40,  w: 80,  h: 80 }, { x: 160, y: 40,  w: 80,  h: 80 }, { x: 80,  y: 140, w: 120, h: 60 }] },
  { name: "Server Room",   x: 1160, y: 440, w: 260, h: 240, fill: 0x1a1a1a, border: 0x2a2a4a, tableFill: 0x0a0a2a, tables: [{ x: 20,  y: 20,  w: 30,  h: 200 }, { x: 60,  y: 20,  w: 30,  h: 200 }, { x: 100, y: 20,  w: 30,  h: 200 }, { x: 140, y: 20,  w: 30,  h: 200 }, { x: 180, y: 20,  w: 30,  h: 200 }] },
  { name: "Lounge",        x: 120,  y: 600, w: 280, h: 200, fill: 0x2a1a1a, border: 0x4a2a2a, tableFill: 0x3a1a1a, tables: [{ x: 40,  y: 50,  r: 40 }, { x: 200, y: 50,  r: 40 }, { x: 120, y: 120, r: 35 }] },
  { name: "Meeting Room",  x: 560,  y: 700, w: 280, h: 200, fill: 0x1a2a2a, border: 0x2a4a4a, tableFill: 0x1e3a3a, tables: [{ x: 40,  y: 40,  w: 200, h: 120 }] },
  { name: "Comms Room",    x: 1000, y: 700, w: 260, h: 200, fill: 0x2a2a1a, border: 0x4a4a1a, tableFill: 0x3a3a0a, tables: [{ x: 30,  y: 30,  w: 80,  h: 60 }, { x: 150, y: 30,  w: 80,  h: 60 }, { x: 30,  y: 120, w: 200, h: 50 }] },
  { name: "Lab",           x: 560,  y: 80,  w: 280, h: 200, fill: 0x1a2a1e, border: 0x2a5a3a, tableFill: 0x1a3a2a, tables: [{ x: 30,  y: 30,  w: 100, h: 140 }, { x: 150, y: 30,  w: 100, h: 140 }] },
];

const WALLS = [
  { x: 0,              y: 0,              w: WORLD_W, h: 60 },
  { x: 0,              y: WORLD_H - 60,   w: WORLD_W, h: 60 },
  { x: 0,              y: 0,              w: 60,      h: WORLD_H },
  { x: WORLD_W - 60,   y: 0,              w: 60,      h: WORLD_H },
  { x: 0,              y: 0,              w: 120,     h: 200 },
  { x: 0,              y: 0,              w: 200,     h: 100 },
  { x: WORLD_W - 200,  y: 0,              w: 200,     h: 100 },
  { x: WORLD_W - 120,  y: 0,              w: 120,     h: 200 },
  { x: 0,              y: WORLD_H - 200,  w: 120,     h: 200 },
  { x: 0,              y: WORLD_H - 100,  w: 200,     h: 100 },
  { x: WORLD_W - 200,  y: WORLD_H - 100,  w: 200,     h: 100 },
  { x: WORLD_W - 120,  y: WORLD_H - 200,  w: 120,     h: 200 },
  { x: 60,   y: 60,   w: 60,  h: 240 },
  { x: 440,  y: 60,   w: 120, h: 20 },
  { x: 840,  y: 60,   w: 220, h: 20 },
  { x: 440,  y: 280,  w: 120, h: 70 },
  { x: 840,  y: 280,  w: 220, h: 70 },
  { x: 60,   y: 300,  w: 60,  h: 300 },
  { x: 400,  y: 360,  w: 160, h: 20 },
  { x: 400,  y: 540,  w: 160, h: 20 },
  { x: 840,  y: 360,  w: 60,  h: 20 },
  { x: 840,  y: 540,  w: 60,  h: 20 },
  { x: 900,  y: 360,  w: 260, h: 80 },
  { x: 1420, y: 300,  w: 60,  h: 200 },
  { x: 1420, y: 680,  w: 60,  h: 200 },
  { x: 60,   y: 600,  w: 60,  h: 60 },
  { x: 400,  y: 700,  w: 160, h: 20 },
  { x: 400,  y: 900,  w: 160, h: 20 },
  { x: 840,  y: 700,  w: 160, h: 20 },
  { x: 840,  y: 900,  w: 160, h: 20 },
  { x: 1260, y: 700,  w: 60,  h: 200 },
  { x: 60,   y: 800,  w: 60,  h: 240 },
  { x: 60,   y: 940,  w: 240, h: 60 },
  { x: 1200, y: 940,  w: 240, h: 60 },
];

const CORRIDORS = [
  { x: 400, y: 150, w: 160, h: 30  },
  { x: 400, y: 420, w: 160, h: 120 },
  { x: 840, y: 150, w: 220, h: 30  },
  { x: 900, y: 420, w: 260, h: 60  },
  { x: 400, y: 750, w: 160, h: 100 },
  { x: 840, y: 750, w: 160, h: 100 },
  { x: 700, y: 540, w: 140, h: 160 },
  { x: 160, y: 300, w: 90,  h: 300 },
  { x: 700, y: 280, w: 140, h: 70  },
  { x: 700, y: 150, w: 140, h: 30  },
];

const OTHER_PLAYERS_INIT = [
  { id: "alice", name: "Alice", x: 680,  y: 420, color: 0x3498db },
  { id: "bob",   name: "Bob",   x: 1180, y: 500, color: 0x2ecc71 },
  { id: "carol", name: "Carol", x: 250,  y: 680, color: 0xf39c12 },
  { id: "dave",  name: "Dave",  x: 680,  y: 780, color: 0x9b59b6 },
  { id: "eve",   name: "Eve",   x: 1100, y: 780, color: 0xe67e22 },
];

// ─── AABB ─────────────────────────────────────────────────────────────────────
function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function resolveCollision(px, py) {
  let rx = px, ry = py;
  for (const w of WALLS) {
    if (aabb(rx, ry, PLAYER_W, PLAYER_H, w.x, w.y, w.w, w.h)) {
      const oL = rx + PLAYER_W - w.x;
      const oR = w.x + w.w - rx;
      const oT = ry + PLAYER_H - w.y;
      const oB = w.y + w.h - ry;
      const mX = Math.min(oL, oR);
      const mY = Math.min(oT, oB);
      if (mX < mY) rx += oL < oR ? -oL : oR;
      else         ry += oT < oB ? -oT : oB;
    }
  }
  return { x: rx, y: ry };
}

// ─── DRAW HELPERS ─────────────────────────────────────────────────────────────

// Build tiled space background using a provided image URL (or fallback stars)
function buildSpaceBg(world, bgImageUrl) {
  const bgContainer = new Container();

if (bgImageUrl) {
  Assets.load(bgImageUrl).then(tex => {
    const tileW = tex.width  || 512;
    const tileH = tex.height || 512;
    const cols  = Math.ceil((WORLD_W + 800) / tileW) + 1;
    const rows  = Math.ceil((WORLD_H + 800) / tileH) + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = new Sprite(tex);
        s.x = -400 + c * tileW;
        s.y = -400 + r * tileH;
        bgContainer.addChild(s);
      }
    }
  }).catch(() => buildFallbackStars(bgContainer));
} else {
  buildFallbackStars(bgContainer);
}

  world.addChildAt(bgContainer, 0);
  return bgContainer;
}

function buildFallbackStars(container) {
  const g = new Graphics();
  // Deep space fill
  g.rect(-400, -400, WORLD_W + 800, WORLD_H + 800).fill({ color: 0x04060f });
  // Stars
  const rng = mulberry32(42);
  for (let i = 0; i < 400; i++) {
    const sx   = -400 + rng() * (WORLD_W + 800);
    const sy   = -400 + rng() * (WORLD_H + 800);
    const sr   = rng() * 1.5 + 0.3;
    const sa   = rng() * 0.6 + 0.4;
    g.circle(sx, sy, sr).fill({ color: 0xffffff, alpha: sa });
  }
  // Nebula blobs (cheap: soft large circles)
  const nebulas = [
    { x: -200, y: -150, r: 300, color: 0x1a0a3a, a: 0.5 },
    { x: WORLD_W + 100, y: 200, r: 250, color: 0x0a1a2a, a: 0.4 },
    { x: 300, y: WORLD_H + 100, r: 280, color: 0x0a2a1a, a: 0.4 },
    { x: WORLD_W - 100, y: WORLD_H + 50, r: 220, color: 0x2a0a0a, a: 0.35 },
  ];
  for (const n of nebulas) {
    g.circle(n.x, n.y, n.r).fill({ color: n.color, alpha: n.a });
  }
  container.addChild(g);
}

// Seeded RNG so stars are deterministic
function mulberry32(a) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Map border — glowing frame drawn ON TOP of the space bg, just outside map area
function buildMapBorder(g) {
  // Outer glow rings
  const glowColors = [
    { color: 0x4a7aaa, alpha: 0.15, inset: -18 },
    { color: 0x4a7aaa, alpha: 0.25, inset: -10 },
    { color: 0x5a9aca, alpha: 0.5,  inset: -4  },
    { color: 0x7bbcee, alpha: 0.9,  inset: 0   },
  ];
  for (const glow of glowColors) {
    const i = glow.inset;
    g.setStrokeStyle({ width: i === 0 ? 3 : 6 - Math.abs(i) * 0.3, color: glow.color, alpha: glow.alpha });
    g.rect(
      MAP_BORDER + i, MAP_BORDER + i,
      WORLD_W - MAP_BORDER * 2 - i * 2,
      WORLD_H - MAP_BORDER * 2 - i * 2
    ).stroke();
  }
  // Corner accents
  const corners = [
    [MAP_BORDER, MAP_BORDER],
    [WORLD_W - MAP_BORDER, MAP_BORDER],
    [MAP_BORDER, WORLD_H - MAP_BORDER],
    [WORLD_W - MAP_BORDER, WORLD_H - MAP_BORDER],
  ];
  const L = 24;
  g.setStrokeStyle({ width: 3, color: 0xaaddff, alpha: 0.9 });
  for (const [cx, cy] of corners) {
    const sx = cx === MAP_BORDER ? 1 : -1;
    const sy = cy === MAP_BORDER ? 1 : -1;
    g.moveTo(cx, cy + sy * L).lineTo(cx, cy).lineTo(cx + sx * L, cy).stroke();
  }
}

function buildFloor(g) {
  g.rect(0, 0, WORLD_W, WORLD_H).fill({ color: 0x0e141c });
  g.setStrokeStyle({ width: 0.5, color: 0x1a2030 });
  for (let x = 0; x < WORLD_W; x += 40) {
    g.moveTo(x, 0).lineTo(x, WORLD_H).stroke();
  }
  for (let y = 0; y < WORLD_H; y += 40) {
    g.moveTo(0, y).lineTo(WORLD_W, y).stroke();
  }
  g.setStrokeStyle({ width: 5, color: 0x2a3a4a });
  g.ellipse(WORLD_W / 2, WORLD_H / 2, WORLD_W / 2 - 40, WORLD_H / 2 - 40).stroke();
  for (const w of WALLS) {
    if (w.w > 10 && w.h > 10) g.rect(w.x, w.y, w.w, w.h).fill({ color: 0x090c12 });
  }
}

function buildCorridors(g) {
  for (const c of CORRIDORS) {
    g.rect(c.x, c.y, c.w, c.h).fill({ color: 0x131820 });
    g.setStrokeStyle({ width: 1, color: 0x1e2d3a });
    g.rect(c.x, c.y, c.w, c.h).stroke();
  }
}

function buildRooms(g) {
  for (const r of ROOMS) {
    g.rect(r.x, r.y, r.w, r.h).fill({ color: r.fill });
    g.setStrokeStyle({ width: 3, color: r.border });
    g.rect(r.x, r.y, r.w, r.h).stroke();
    for (const t of r.tables) {
      if (t.r !== undefined) {
        g.circle(r.x + t.x, r.y + t.y, t.r).fill({ color: r.tableFill });
        g.setStrokeStyle({ width: 2, color: r.border });
        g.circle(r.x + t.x, r.y + t.y, t.r).stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.circle(r.x + t.x + Math.cos(a) * (t.r + 10), r.y + t.y + Math.sin(a) * (t.r + 10), 5).fill({ color: 0x334455 });
        }
      } else {
        g.rect(r.x + t.x, r.y + t.y, t.w, t.h).fill({ color: r.tableFill });
        g.setStrokeStyle({ width: 1.5, color: r.border });
        g.rect(r.x + t.x, r.y + t.y, t.w, t.h).stroke();
        if (t.w > t.h) {
          const count = Math.max(1, Math.floor(t.w / 40));
          for (let i = 0; i < count; i++) {
            const cx = r.x + t.x + 20 + i * (t.w / count);
            g.rect(cx - 7, r.y + t.y - 12, 14, 10).fill({ color: 0x334455 });
            g.rect(cx - 7, r.y + t.y + t.h + 2, 14, 10).fill({ color: 0x334455 });
          }
        }
      }
    }
  }
}

function buildRoomLabels(world) {
  const style = new TextStyle({ fill: 0xffffff, fontSize: 11, fontFamily: "monospace", fontWeight: "bold", alpha: 0.4 });
  for (const r of ROOMS) {
    const label = new Text({ text: r.name, style });
    label.anchor.set(0.5, 0);
    label.x = r.x + r.w / 2;
    label.y = r.y + 6;
    world.addChild(label);
  }
}

// ─── PLAYER CONTAINER ─────────────────────────────────────────────────────────
function createPlayerContainer(color, playerName, isSelf) {
  const container  = new Container();
  const shadow     = new Graphics();
  const leftArm    = new Graphics();
  const rightArm   = new Graphics();
  const leftLeg    = new Graphics();
  const rightLeg   = new Graphics();
  const body       = new Graphics();
  const visor      = new Graphics();
  const reflection = new Graphics();
  const backpack   = new Graphics();
  const nameTag    = new Text({
    text: playerName,
    style: new TextStyle({
      fill: isSelf ? 0x7ef7a0 : 0xffffff,
      fontSize: 10,
      fontFamily: "monospace",
      fontWeight: "bold",
      dropShadow: { color: 0x000000, blur: 4, distance: 0 },
    }),
  });
  const proxRing   = new Graphics();
  const chatBubble = new Container();
  const chatBg     = new Graphics();
  const chatText   = new Text({
    text: "Press E to chat",
    style: new TextStyle({ fill: 0x7ef7a0, fontSize: 9, fontFamily: "monospace" }),
  });

  chatBubble.addChild(chatBg, chatText);
  chatBubble.visible = false;

  const darkerColor = Math.max(0, color - 0x282828);

  shadow.ellipse(PLAYER_W / 2, PLAYER_H + 4, 14, 5).fill({ color: 0x000000, alpha: 0.3 });
  leftArm.rect(-5, 0, 6, 14).fill({ color });
  leftArm.x = 2; leftArm.y = 10;
  rightArm.rect(0, 0, 6, 14).fill({ color });
  rightArm.x = PLAYER_W - 2; rightArm.y = 10;
  leftLeg.rect(-3, 0, 8, 12).fill({ color: darkerColor });
  leftLeg.x = 5; leftLeg.y = PLAYER_H - 4;
  rightLeg.rect(-3, 0, 8, 12).fill({ color: darkerColor });
  rightLeg.x = PLAYER_W - 5; rightLeg.y = PLAYER_H - 4;
  body.roundRect(1, 4, PLAYER_W - 2, PLAYER_H - 8, 6).fill({ color });
  visor.roundRect(4, 6, PLAYER_W - 8, 10, 4).fill({ color: 0xa0d8ff, alpha: 0.9 });
  reflection.rect(6, 8, 3, 3).fill({ color: 0xffffff, alpha: 0.4 });
  backpack.rect(PLAYER_W - 2, 10, 5, 10).fill({ color: darkerColor });

  nameTag.anchor.set(0.5, 1);
  nameTag.x = PLAYER_W / 2;
  nameTag.y = -4;

  proxRing.setStrokeStyle({ width: 1.5, color: 0x7ef7a0, alpha: 0.25 });
  const segments = 20;
  for (let i = 0; i < segments; i += 2) {
    const a1 = (i / segments) * Math.PI * 2;
    const a2 = ((i + 1) / segments) * Math.PI * 2;
    proxRing.moveTo(PLAYER_W / 2 + Math.cos(a1) * PROXIMITY_DIST, PLAYER_H / 2 + Math.sin(a1) * PROXIMITY_DIST);
    proxRing.lineTo(PLAYER_W / 2 + Math.cos(a2) * PROXIMITY_DIST, PLAYER_H / 2 + Math.sin(a2) * PROXIMITY_DIST);
    proxRing.stroke();
  }
  proxRing.visible = false;

  chatBg.roundRect(-40, -20, 80, 20, 4).fill({ color: 0x1e2a1e, alpha: 0.9 });
  chatBg.setStrokeStyle({ width: 1, color: 0x7ef7a0, alpha: 0.4 });
  chatBg.roundRect(-40, -20, 80, 20, 4).stroke();
  chatText.anchor.set(0.5, 1);
  chatText.x = 0; chatText.y = -3;
  chatBubble.x = PLAYER_W / 2;
  chatBubble.y = -22;

  container.addChild(shadow, leftLeg, rightLeg, leftArm, rightArm, body, visor, reflection, backpack, nameTag);
  if (isSelf) container.addChild(proxRing);
  container.addChild(chatBubble);

  return { container, parts: { leftArm, rightArm, leftLeg, rightLeg, proxRing, chatBubble } };
}

// ─── CHAT SCREEN COMPONENT ────────────────────────────────────────────────────
function ChatScreen({ peer, playerName, onClose, socket }) {
  const [messages, setMessages]   = useState([
    { id: 1, sender: peer.name, text: "Hey! You walked into my proximity 👋", time: "now" },
  ]);
  const [input, setInput]         = useState("");
  const bottomRef                 = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Close on Escape
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Listen for incoming messages from socket
  useEffect(() => {
    if (!socket) {
      console.warn('[CHAT] Socket not available');
      return;
    }

    console.log('[CHAT] Setting up message listener on socket:', socket.id);

    const handleMessage = (data) => {
      const { from, text, timestamp } = data;
      console.log(`[CHAT RECEIVED] From ${from}: ${text}`);
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: from,
        text,
        time: new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }]);
    };

    socket.on('chatMessage', handleMessage);
    return () => socket.off('chatMessage', handleMessage);
  }, [socket]);

  const send = useCallback(() => {
    const text = input.trim();
    if (!text) {
      console.warn('[CHAT] Empty message');
      return;
    }
    if (!socket) {
      console.error('[CHAT] Socket not available');
      return;
    }

    console.log(`[CHAT SEND] To: ${peer.name}, Text: ${text}, Socket: ${socket.id}`);

    setInput("");

    // Send via socket (server will echo back and socket listener will add to messages)
    socket.emit("chat", { to: peer.name, text }, (ack) => {
      console.log('[CHAT] Server acknowledged message');
    });
  }, [input, playerName, socket, peer.name]);

  const onKey = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div style={styles.overlay}>
      <div style={styles.chatWindow}>
        {/* Header */}
        <div style={styles.chatHeader}>
          <div style={styles.chatHeaderLeft}>
            <div style={{ ...styles.avatar, background: `#${peer.color.toString(16).padStart(6, "0")}` }}>
              {peer.name[0]}
            </div>
            <div>
              <div style={styles.chatPeerName}>{peer.name}</div>
              <div style={styles.chatStatus}>
                <span style={styles.statusDot} />
                nearby · proximity chat
              </div>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Messages */}
        <div style={styles.messageList}>
          {messages.map(m => {
            const isSelf = m.sender === playerName;
            return (
              <div key={m.id} style={{ ...styles.messageRow, justifyContent: isSelf ? "flex-end" : "flex-start" }}>
                {!isSelf && (
                  <div style={{ ...styles.msgAvatar, background: `#${peer.color.toString(16).padStart(6, "0")}` }}>
                    {m.sender[0]}
                  </div>
                )}
                <div style={{ maxWidth: "68%" }}>
                  {!isSelf && <div style={styles.msgSender}>{m.sender}</div>}
                  <div style={{ ...styles.bubble, ...(isSelf ? styles.bubbleSelf : styles.bubbleOther) }}>
                    {m.text}
                  </div>
                  <div style={{ ...styles.msgTime, textAlign: isSelf ? "right" : "left" }}>{m.time}</div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={styles.inputRow}>
          <input
            autoFocus
            style={styles.textInput}
            placeholder={`Message ${peer.name}...`}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
          />
          <button style={styles.sendBtn} onClick={send}>Send</button>
        </div>
        <div style={styles.inputHint}>Enter to send · Esc to close</div>
      </div>
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = {
  overlay: {
    position: "absolute", inset: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(0,0,0,0.65)",
    zIndex: 100,
    backdropFilter: "blur(3px)",
  },
  chatWindow: {
    width: 420, maxWidth: "92vw",
    background: "#0e1420",
    border: "1px solid #2a4a6a",
    borderRadius: 12,
    display: "flex", flexDirection: "column",
    fontFamily: "monospace",
    overflow: "hidden",
    boxShadow: "0 0 40px rgba(74,122,170,0.25)",
  },
  chatHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "12px 16px",
    borderBottom: "1px solid #1a2a3a",
    background: "#0a1018",
  },
  chatHeaderLeft: { display: "flex", alignItems: "center", gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff", fontWeight: "bold", fontSize: 14,
  },
  chatPeerName: { color: "#e0f0ff", fontSize: 14, fontWeight: "bold" },
  chatStatus: { color: "#7ef7a0", fontSize: 11, display: "flex", alignItems: "center", gap: 5, marginTop: 2 },
  statusDot: {
    width: 7, height: 7, borderRadius: "50%", background: "#7ef7a0",
    display: "inline-block",
    boxShadow: "0 0 6px #7ef7a0",
  },
  closeBtn: {
    background: "none", border: "none", color: "#5a7a9a",
    fontSize: 16, cursor: "pointer", padding: "4px 8px",
    borderRadius: 6,
  },
  messageList: {
    flex: 1, overflowY: "auto", padding: "14px 16px",
    display: "flex", flexDirection: "column", gap: 12,
    minHeight: 300, maxHeight: 380,
  },
  messageRow: { display: "flex", gap: 8, alignItems: "flex-end" },
  msgAvatar: {
    width: 26, height: 26, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff", fontSize: 11, fontWeight: "bold", flexShrink: 0,
  },
  msgSender: { color: "#5a8aaa", fontSize: 10, marginBottom: 3 },
  bubble: {
    padding: "8px 12px", borderRadius: 10,
    fontSize: 13, lineHeight: 1.5, wordBreak: "break-word",
  },
  bubbleOther: { background: "#1a2a3a", color: "#c8dff0", borderBottomLeftRadius: 3 },
  bubbleSelf:  { background: "#1a4a2a", color: "#a0f0c0", borderBottomRightRadius: 3 },
  msgTime: { color: "#3a5a7a", fontSize: 10, marginTop: 3 },
  inputRow: {
    display: "flex", gap: 8, padding: "12px 16px 6px",
    borderTop: "1px solid #1a2a3a",
  },
  textInput: {
    flex: 1, background: "#0a1828", border: "1px solid #2a4a6a",
    borderRadius: 8, color: "#c8dff0", fontFamily: "monospace",
    fontSize: 13, padding: "8px 12px", outline: "none",
  },
  sendBtn: {
    background: "#1a4a2a", border: "1px solid #2a7a4a",
    color: "#7ef7a0", fontFamily: "monospace", fontSize: 12,
    padding: "8px 14px", borderRadius: 8, cursor: "pointer",
  },
  inputHint: { color: "#2a4a5a", fontSize: 10, textAlign: "center", padding: "4px 0 10px" },
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function VirtualCosmosMap({
  socket = null,            // Socket.IO connection
  playerName    = "You",
  playerColor   = 0xe74c3c,
  spaceBgUrl    = null,      // ← pass your background image URL here
  onProximityChange = () => {},
}) {
  const containerRef = useRef(null);
  const appRef       = useRef(null);
  const stateRef     = useRef({
    player: { x: 420, y: 420, anim: 0, moving: false },
    camX: 420, camY: 420,
    keys: {},
    otherPlayers: OTHER_PLAYERS_INIT.map(p => ({ ...p, anim: 0, moving: false, inProximity: false })),
    nearbyIds: [],
    chatBlocked: false,   // true while chat is open (suppress movement)
  });

  const [chatPeer, setChatPeer] = useState(null); // null = closed
  const lastUpdateRef = useRef(0); // Rate limit position updates

  const closeChatRef = useRef(null);
  closeChatRef.current = () => {
    setChatPeer(null);
    stateRef.current.chatBlocked = false;
  };

  useEffect(() => {
    let isDestroyed = false;
    const app = new Application();
    appRef.current = app;

    app.init({
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0x04060f,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    }).then(() => {
      if (isDestroyed) {
        try { app.destroy(true, { children: true }); } catch (_) {}
        return;
      }
      containerRef.current.appendChild(app.canvas);

      // ── World container ───────────────────────────────────────────────────
      const world = new Container();
      app.stage.addChild(world);

      // ── Space background (behind everything) ─────────────────────────────
      buildSpaceBg(world, spaceBgUrl);

      // ── Static map layers ─────────────────────────────────────────────────
      const floorG    = new Graphics();
      const corridorG = new Graphics();
      const roomG     = new Graphics();

      buildFloor(floorG);
      buildCorridors(corridorG);
      buildRooms(roomG);

      world.addChild(floorG);
      world.addChild(corridorG);
      world.addChild(roomG);
      buildRoomLabels(world);

      // ── Map border (glowing frame, drawn above map, below players) ────────
      const borderG = new Graphics();
      buildMapBorder(borderG);
      world.addChild(borderG);

      // ── Server rack blink layer ───────────────────────────────────────────
      const blinkG = new Graphics();
      world.addChild(blinkG);

      // ── Players ──────────────────────────────────────────────────────────
      const { container: selfContainer, parts: selfParts } =
        createPlayerContainer(playerColor, playerName, true);
      world.addChild(selfContainer);

      const otherContainers = stateRef.current.otherPlayers.map(op => {
        const { container, parts } = createPlayerContainer(op.color, op.name, false);
        world.addChild(container);
        return { container, parts };
      });

      // ── Socket.IO Event Listeners ────────────────────────────────────────
      if (socket) {
        console.log('[SOCKET] Setting up event listeners');

        // Receive other players' positions
        socket.on('playerPosition', (data) => {
          const { playerId, position, username } = data;
          let player = stateRef.current.otherPlayers.find(p => p.id === playerId);

          if (!player) {
            player = {
              id: playerId,
              name: username,
              x: position.x,
              y: position.y,
              color: Math.floor(Math.random() * 0xffffff),
              anim: 0,
              moving: false,
              inProximity: false,
            };
            stateRef.current.otherPlayers.push(player);

            // Create container for newly discovered player
            const { container, parts } = createPlayerContainer(player.color, player.name, false);
            world.addChild(container);
            otherContainers.push({ container, parts });
          } else {
            player.x = position.x;
            player.y = position.y;
          }
        });

        // Handle player joined
        socket.on('playerJoined', (data) => {
          const { playerId, username, position, color } = data;
          console.log(`[SOCKET] Player joined: ${username}`);
          const newPlayer = {
            id: playerId,
            name: username,
            x: position.x,
            y: position.y,
            color: color || Math.floor(Math.random() * 0xffffff),
            anim: 0,
            moving: false,
            inProximity: false,
          };

          stateRef.current.otherPlayers.push(newPlayer);
          const { container, parts } = createPlayerContainer(newPlayer.color, newPlayer.name, false);
          world.addChild(container);
          otherContainers.push({ container, parts });
        });

        // Handle player disconnected
        socket.on('playerDisconnected', (data) => {
          const { username } = data;
          console.log(`[SOCKET] Player disconnected: ${username}`);
          const idx = stateRef.current.otherPlayers.findIndex(p => p.name === username);
          if (idx >= 0) {
            world.removeChild(otherContainers[idx].container);
            stateRef.current.otherPlayers.splice(idx, 1);
            otherContainers.splice(idx, 1);
          }
        });

        // Handle user nearby for chat
        socket.on('userNearby', (data) => {
          const { username, socketId } = data;
          console.log(`[SOCKET] User nearby: ${username}`);
          const player = stateRef.current.otherPlayers.find(p => p.id === socketId);
          if (player) {
            player.inProximity = true;
          }
        });

        // Handle user left proximity
        socket.on('userLeft', (data) => {
          const { username } = data;
          console.log(`[SOCKET] User left: ${username}`);
          const player = stateRef.current.otherPlayers.find(p => p.name === username);
          if (player) {
            player.inProximity = false;
          }
        });

      }

      // ── Input ─────────────────────────────────────────────────────────────
      const onKeyDown = e => {
        stateRef.current.keys[e.key] = true;
        // Open chat on E if someone is nearby
        if (e.key === "e" || e.key === "E") {
          const nearby = stateRef.current.otherPlayers.find(p => p.inProximity);
          if (nearby && !stateRef.current.chatBlocked) {
            stateRef.current.chatBlocked = true;
            // decode color for display
            setChatPeer({ id: nearby.id, name: nearby.name, color: nearby.color });
          }
        }
      };
      const onKeyUp = e => { stateRef.current.keys[e.key] = false; };
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup",   onKeyUp);

      // ── Resize ────────────────────────────────────────────────────────────
      const onResize = () => {
        if (isDestroyed || !app.renderer) return;
        app.renderer.resize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", onResize);

      // ── Game Loop ─────────────────────────────────────────────────────────
      const ticker = new Ticker();
      ticker.add(() => {
        if (isDestroyed) return;

        const s   = stateRef.current;
        const { keys, player } = s;
        const W   = app.renderer.width;
        const H   = app.renderer.height;

        // Block movement while chat is open
        if (!s.chatBlocked) {
          let dx = 0, dy = 0;
          if (keys["ArrowLeft"]  || keys["a"] || keys["A"]) dx -= SPEED;
          if (keys["ArrowRight"] || keys["d"] || keys["D"]) dx += SPEED;
          if (keys["ArrowUp"]    || keys["w"] || keys["W"]) dy -= SPEED;
          if (keys["ArrowDown"]  || keys["s"] || keys["S"]) dy += SPEED;

          player.moving = dx !== 0 || dy !== 0;
          if (player.moving) player.anim += 1;

          const resolved = resolveCollision(player.x + dx, player.y + dy);
          player.x = resolved.x;
          player.y = resolved.y;

          // Send position to server (rate limited)
          if (socket && Date.now() - lastUpdateRef.current > 50) {
            socket.emit('playerMoved', {
              x: player.x,
              y: player.y,
            });
            lastUpdateRef.current = Date.now();
          }
        } else {
          player.moving = false;
        }

        // Camera — always track player center
        const targetX = player.x + PLAYER_W / 2;
        const targetY = player.y + PLAYER_H / 2;
        s.camX += (targetX - s.camX) * CAM_LERP;
        s.camY += (targetY - s.camY) * CAM_LERP;

        world.scale.set(ZOOM);
        world.x = Math.round(W / 2 - s.camX * ZOOM);
        world.y = Math.round(H / 2 - s.camY * ZOOM);

        // Animate self
        const t        = player.anim;
        const bounce   = player.moving ? Math.abs(Math.sin(t * 0.35)) * 2 : 0;
        const legSwing = player.moving ? Math.sin(t * 0.35) * 10 : 0;
        const armSwing = player.moving ? Math.sin(t * 0.35 + Math.PI) * 12 : 0;

        selfContainer.x = player.x;
        selfContainer.y = player.y - bounce;
        selfParts.leftLeg.rotation  =  (legSwing * Math.PI) / 180;
        selfParts.rightLeg.rotation = -(legSwing * Math.PI) / 180;
        selfParts.leftArm.rotation  =  (armSwing * Math.PI) / 180;
        selfParts.rightArm.rotation = -(armSwing * Math.PI) / 180;

        // Proximity detection
        const newNearby = [];
        s.otherPlayers.forEach((op, i) => {
          const { container: oc, parts: op2 } = otherContainers[i];
          if (!oc) return;
          oc.x = op.x;
          oc.y = op.y;

          const ddx  = op.x + PLAYER_W / 2 - (player.x + PLAYER_W / 2);
          const ddy  = op.y + PLAYER_H / 2 - (player.y + PLAYER_H / 2);
          const dist = Math.sqrt(ddx * ddx + ddy * ddy);
          op.inProximity = dist < PROXIMITY_DIST;

          if (op2.chatBubble) {
            op2.chatBubble.visible = op.inProximity && !s.chatBlocked;
          }
          if (op.inProximity) newNearby.push(op.id);
        });

        selfParts.proxRing.visible = newNearby.length > 0 && !s.chatBlocked;

        const changed =
          newNearby.length !== s.nearbyIds.length ||
          newNearby.some((id, i) => id !== s.nearbyIds[i]);
        if (changed) {
          s.nearbyIds = newNearby;
          onProximityChange(newNearby);
        }

        // Server rack blink
        if (Math.floor(t) % 30 === 0) {
          blinkG.clear();
          const sr = ROOMS.find(r => r.name === "Server Room");
          if (sr) {
            sr.tables.forEach((tb, idx) => {
              const on = Math.floor(Date.now() / 500 + idx) % 2 === 0;
              blinkG.rect(sr.x + tb.x + 5, sr.y + tb.y + 10 + (idx * 30) % (tb.h - 20), 4, 4)
                    .fill({ color: on ? 0x00ff44 : 0x003311 });
              blinkG.rect(sr.x + tb.x + 5, sr.y + tb.y + 25, 4, 4)
                    .fill({ color: 0xff4400, alpha: 0.5 });
            });
          }
        }
      });
      ticker.start();

      stateRef.current._cleanup = () => {
        ticker.stop();
        ticker.destroy();
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup",   onKeyUp);
        window.removeEventListener("resize",  onResize);
        try {
          if (app.canvas?.parentNode) app.canvas.parentNode.removeChild(app.canvas);
          app.destroy(true, { children: true });
        } catch (_) {}
      };
    });

    return () => {
      isDestroyed = true;
      if (stateRef.current._cleanup) {
        stateRef.current._cleanup();
        stateRef.current._cleanup = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#04060f", position: "relative" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {/* HUD */}
      <div style={{
        position: "absolute", top: 10, left: 10,
        color: "#7ef7a0", fontFamily: "monospace", fontSize: 12,
        pointerEvents: "none", userSelect: "none",
      }}>
        VIRTUAL COSMOS
      </div>
      <div style={{
        position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)",
        color: "#ffffff44", fontFamily: "monospace", fontSize: 11,
        pointerEvents: "none", userSelect: "none",
      }}>
        WASD to move · E to chat when nearby · Esc to close chat
      </div>

      {/* Chat overlay */}
      {chatPeer && (
        <ChatScreen
          peer={chatPeer}
          playerName={playerName}
          onClose={closeChatRef.current}
          socket={socket}
        />
      )}
    </div>
  );
}