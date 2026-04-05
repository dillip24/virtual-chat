// Debug script to run in browser console
// Copy and paste this entire code into browser F12 console

console.log('=== VIRTUAL COSMOS CHAT DEBUG ===');

// 1. Check Socket Connection
console.log('\n📡 SOCKET CONNECTION:');
if (window.io) {
  console.log('✓ Socket.IO library loaded');
} else {
  console.log('✗ Socket.IO library NOT loaded');
}

// 2. Test localStorage
console.log('\n💾 LOCAL STORAGE:');
console.log('Keys:', Object.keys(localStorage));

// 3. Test window variables
console.log('\n🔍 WINDOW VARIABLES:');
console.log('location:', window.location.href);
console.log('import.meta.env:', typeof import?.meta?.env);

// 4. Check for errors
console.log('\n⚠️  RECENT ERRORS:');
const originalError = console.error;
const errors = [];
console.error = function(...args) {
  errors.push(args);
  originalError.apply(console, args);
};

// 5. Test message structure
console.log('\n📨 MESSAGE TEST:');
const testMessage = {
  from: 'TestPlayer',
  text: 'This is a test message',
  timestamp: new Date().toISOString()
};
console.log('Message structure:', testMessage);

// 6. Network check
console.log('\n🌐 NETWORK:');
fetch('http://localhost:5000/health')
  .then(r => r.json())
  .then(data => console.log('✓ Backend responding:', data))
  .catch(e => console.log('✗ Backend error:', e.message));

console.log('\n=== END DEBUG ===');
