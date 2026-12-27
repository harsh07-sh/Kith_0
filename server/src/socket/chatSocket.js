import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getStore } from '../db/store.js';

let io = null;
const onlineSocketsByUser = new Map(); // userId -> Set<socketId>

export function isUserOnline(userId) {
  const set = onlineSocketsByUser.get(userId);
  return Boolean(set && set.size > 0);
}

export function emitMessage(conversationId, message) {
  if (!io) return;
  io.to(`conv:${conversationId}`).emit('message:new', message);
}

export function emitNotification(userId, notification) {
  if (!io) return;
  io.to(`user:${userId}`).emit('notification:new', notification);
}

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      const payload = jwt.verify(token, env.jwtSecret);
      socket.userId = payload.sub;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);

    if (!onlineSocketsByUser.has(userId)) {
      onlineSocketsByUser.set(userId, new Set());
    }
    onlineSocketsByUser.get(userId).add(socket.id);

    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (user?.showOnlineStatus) {
      io.emit('presence:update', { userId, isOnline: true });
    }

    // Join all user's conversation rooms
    const myConvs = store.conversations.filter((c) => c.participantIds.includes(userId));
    for (const c of myConvs) {
      socket.join(`conv:${c.id}`);
    }

    socket.on('conversation:join', (conversationId) => {
      const conv = store.conversations.find((c) => c.id === conversationId);
      if (conv && conv.participantIds.includes(userId)) {
        socket.join(`conv:${conversationId}`);
      }
    });

    socket.on('typing:start', ({ conversationId, userName }) => {
      socket.to(`conv:${conversationId}`).emit('typing:update', {
        conversationId,
        userId,
        userName,
        isTyping: true,
      });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:update', {
        conversationId,
        userId,
        isTyping: false,
      });
    });

    socket.on('disconnect', () => {
      const set = onlineSocketsByUser.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          onlineSocketsByUser.delete(userId);
          io.emit('presence:update', { userId, isOnline: false });
        }
      }
    });
  });

  return io;
}
