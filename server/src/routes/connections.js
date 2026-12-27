import { Router } from 'express';
import crypto from 'crypto';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';
import { emitNotification } from '../socket/chatSocket.js';

const router = Router();

router.get('/', requireAuth, (req, res) => {
  const store = getStore();
  const meId = req.user.id;

  const accepted = [];
  const incoming = [];
  const outgoing = [];

  for (const conn of store.connections) {
    if (conn.requesterId !== meId && conn.addresseeId !== meId) continue;
    const otherId = conn.requesterId === meId ? conn.addresseeId : conn.requesterId;
    const otherUser = sanitizeUser(store.users.find((u) => u.id === otherId), meId);
    if (!otherUser) continue;

    const item = { ...conn, user: otherUser };
    if (conn.status === 'ACCEPTED') accepted.push(item);
    else if (conn.status === 'PENDING' && conn.addresseeId === meId) incoming.push(item);
    else if (conn.status === 'PENDING' && conn.requesterId === meId) outgoing.push(item);
  }

  res.json({ accepted, incoming, outgoing });
});

router.post('/', requireAuth, (req, res) => {
  const { targetUserId, note } = req.body;
  const store = getStore();
  const meId = req.user.id;

  if (!targetUserId || targetUserId === meId) {
    return res.status(400).json({ error: 'Invalid target user' });
  }

  const target = store.users.find((u) => u.id === targetUserId);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const blocked = store.blocks.some(
    (b) =>
      (b.blockerId === meId && b.blockedId === targetUserId) ||
      (b.blockerId === targetUserId && b.blockedId === meId)
  );
  if (blocked) {
    return res.status(403).json({ error: 'Cannot connect with this user.' });
  }

  const existing = store.connections.find(
    (c) =>
      (c.requesterId === meId && c.addresseeId === targetUserId) ||
      (c.requesterId === targetUserId && c.addresseeId === meId)
  );
  if (existing) {
    return res.status(409).json({ error: `Connection already ${existing.status.toLowerCase()}` });
  }

  const conn = {
    id: `conn_${crypto.randomBytes(5).toString('hex')}`,
    requesterId: meId,
    addresseeId: targetUserId,
    status: 'PENDING',
    note: note?.trim() || '',
    createdAt: new Date().toISOString(),
  };
  store.connections.push(conn);

  const notif = {
    id: `notif_${crypto.randomBytes(5).toString('hex')}`,
    userId: targetUserId,
    type: 'CONNECTION_REQUEST',
    title: `${req.user.name} wants to connect`,
    body: note?.trim() || 'Shared interests on Kith',
    link: '/messages?tab=requests',
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  store.notifications.unshift(notif);
  saveStore();
  emitNotification(targetUserId, notif);

  res.status(201).json({ connection: conn });
});

router.patch('/:id', requireAuth, (req, res) => {
  const { action } = req.body; // 'ACCEPT' | 'DECLINE'
  const store = getStore();
  const conn = store.connections.find((c) => c.id === req.params.id);

  if (!conn || conn.addresseeId !== req.user.id) {
    return res.status(404).json({ error: 'Connection request not found' });
  }

  if (action === 'ACCEPT') {
    conn.status = 'ACCEPTED';

    // Ensure a DIRECT conversation exists
    let convo = store.conversations.find(
      (cv) =>
        cv.type === 'DIRECT' &&
        cv.participantIds.includes(conn.requesterId) &&
        cv.participantIds.includes(conn.addresseeId)
    );
    if (!convo) {
      convo = {
        id: `conv_${crypto.randomBytes(5).toString('hex')}`,
        type: 'DIRECT',
        title: null,
        eventId: null,
        communityId: null,
        participantIds: [conn.requesterId, conn.addresseeId],
        createdAt: new Date().toISOString(),
      };
      store.conversations.push(convo);
    }

    const notif = {
      id: `notif_${crypto.randomBytes(5).toString('hex')}`,
      userId: conn.requesterId,
      type: 'CONNECTION_ACCEPTED',
      title: `${req.user.name} accepted your connection`,
      body: 'Say hello and plan your next meetup!',
      link: `/messages?conversation=${convo.id}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    store.notifications.unshift(notif);
    saveStore();
    emitNotification(conn.requesterId, notif);

    return res.json({ connection: conn, conversationId: convo.id });
  }

  if (action === 'DECLINE') {
    conn.status = 'DECLINED';
    saveStore();
    return res.json({ connection: conn });
  }

  res.status(400).json({ error: 'Invalid action' });
});

export default router;
