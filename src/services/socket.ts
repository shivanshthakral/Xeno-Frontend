import { io } from 'socket.io-client';

const socketUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1')
  .replace('/api/v1', '');

console.log('[SOCKET CLIENT] Connecting to:', socketUrl);

export const socket = io(socketUrl, {
  autoConnect: false,
  transports: ['websocket', 'polling']
});
