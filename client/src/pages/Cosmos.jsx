import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import VirtualCosmosMap from '../components/VirtualCosmosMap';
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
    <div>
      <VirtualCosmosMap
        socket={socket}
        playerName={username}
        playerColor={color}
        spaceBgUrl="/assets/space-bg.png"
      />

      {/* Connection indicator */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          right: 20,
          padding: '8px 12px',
          fontFamily: 'monospace',
          fontSize: 11,
          background: isConnected ? '#0e2e1e' : '#2e0e0e',
          border: `1px solid ${isConnected ? '#2a7a4a' : '#7a2a2a'}`,
          borderRadius: 4,
          color: isConnected ? '#7ef7a0' : '#ff6b6b',
          zIndex: 10,
        }}
      >
        {isConnected ? '● CONNECTED' : '● DISCONNECTED'}
      </div>
    </div>
  );
}
