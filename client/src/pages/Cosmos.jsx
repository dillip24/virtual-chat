import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import VirtualCosmosMap from '../components/VirtualCosmosMap';
import ChatSidebar from '../components/ChatSidebar';
import io from 'socket.io-client';

export default function Cosmos() {
  const location = useLocation();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [color, setColor] = useState(0xe74c3c);
  const [socket, setSocket] = useState(null); // Move to state so re-render happens when connected
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  // Get username from navigation state, redirect to join if missing
  useEffect(() => {
    const state = location.state;
    if (!state?.username) {
      navigate('/');
      return;
    }
    setUsername(state.username);
    // Generate random color for variety
    setColor(Math.floor(Math.random() * 0xffffff));
  }, [location, navigate]);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!username) return;

    // Connect to server
    const socket = io(
      import.meta.env.VITE_SERVER_URL || 'http://localhost:5000',
      {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      }
    );

    socketRef.current = socket;

    // Connection event
    socket.on('connect', () => {
      console.log('✓ Connected to server:', socket.id);
      setSocket(socket); // Update state so VirtualCosmosMap re-renders with socket
      setIsConnected(true);

      // Notify server that player joined
      socket.emit('joinCosmos', {
        username,
        color,
      });
    });

    // Connection error
    socket.on('connect_error', (error) => {
      console.error('✗ Connection error:', error);
    });

    // Handle errors
    socket.on('error', (err) => {
      console.error('✗ Socket error:', err);
    });

    // Disconnect event
    socket.on('disconnect', () => {
      console.log('✗ Disconnected from server');
      setIsConnected(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [username, color]);

  if (!username) {
    return <div>Redirecting...</div>;
  }

  return (
    <div style={styles.appContainer}>
      {/* GAME WORLD - Takes up remaining space */}
      <div style={styles.gameContainer}>
        <VirtualCosmosMap
          socket={socket}
          playerName={username}
          playerColor={color}
          spaceBgUrl="/assets/space-bg.png"
        />

        {/* Player info display */}
        <div style={styles.playerInfo}>
          CREW: {username.toUpperCase()}
        </div>

        {/* Connection indicator */}
        <div style={styles.connectionIndicator(isConnected)}>
          {isConnected ? '● CONNECTED' : '● DISCONNECTED'}
        </div>
      </div>

      {/* CHAT SIDEBAR - Fixed 350px width on right */}
      {socket && (
        <ChatSidebar
          socket={socket}
          playerName={username}
          playerColor={color}
        />
      )}
    </div>
  );
}

/**
 * Inline styles for Cosmos page layout
 *
 * Layout Pattern:
 * - Flex container with row direction
 * - Game takes remaining space (flex: 1)
 * - Chat sidebar fixed width (350px)
 * - Both full viewport height
 */
const styles = {
  appContainer: {
    display: 'flex',
    width: '100vw',
    height: '100vh',
    background: '#04060f',
    overflow: 'hidden',
  },

  gameContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },

  connectionIndicator: (isConnected) => ({
    position: 'absolute',
    top: 20,
    right: 20,
    padding: '10px 16px',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: 'bold',
    background: isConnected ? 'rgba(14, 46, 30, 0.9)' : 'rgba(46, 14, 14, 0.9)',
    border: `2px solid ${isConnected ? '#2a7a4a' : '#7a2a2a'}`,
    borderRadius: 8,
    color: isConnected ? '#7ef7a0' : '#ff6b6b',
    zIndex: 100,
    backdropFilter: 'blur(10px)',
    boxShadow: isConnected ? '0 0 20px rgba(42, 122, 74, 0.3)' : '0 0 20px rgba(122, 42, 42, 0.3)',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    transition: 'all 0.3s ease',
  }),

  playerInfo: {
    position: 'absolute',
    top: 20,
    left: 20,
    padding: '10px 16px',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: 'bold',
    background: 'rgba(0, 20, 40, 0.9)',
    border: '2px solid #4a7aaa',
    borderRadius: 8,
    color: '#7ef7a0',
    zIndex: 100,
    backdropFilter: 'blur(10px)',
    boxShadow: '0 0 20px rgba(74, 122, 170, 0.3)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
};
