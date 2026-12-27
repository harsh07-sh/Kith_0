import { Router } from 'express';
import crypto from 'crypto';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';
import { emitMessage, isUserOnline } from '../socket/chatSocket.js';

const router = Router();

function enrichConversation(store, conv, meId) {
  const participants = conv.participantIds
    .map((pid) => {
      const user = store.users.find((u) => u.id === pid);
      if (!user) return null;
      const safe = sanitizeUser(user, meId);
      return {
        ...safe,
        isOnline: user.showOnlineStatus ? isUserOnline(user.id) : false,
      };
    })
    .filter(Boolean);

  const convMessages = store.messages
    .filter((m) => m.conversationId === conv.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const lastMessage = convMessages[convMessages.length - 1] || null;

  let displayTitle = conv.title;
  let avatar = null;
  if (conv.type === 'DIRECT') {
    const other = participants.find((p) => p.id !== meId) || participants[0];
    displayTitle = other?.name || 'Direct Message';
    avatar = other?.avatarUrl || null;
  } else if (conv.eventId) {
    const evt = store.events.find((e) => e.id === conv.eventId);
    avatar = evt?.coverImage || null;
  } else if (conv.communityId) {
    const com = store.communities.find((c) => c.id === conv.communityId);
    avatar = com?.coverImage || null;
  }

  return {
    ...conv,
    displayTitle,
    avatar,
    participants,
    lastMessage,
  };
}

router.get('/conversations', requireAuth, (req, res) => {
  const store = getStore();
  const meId = req.user.id;
  const mine = store.conversations
    .filter((c) => c.participantIds.includes(meId))
    .map((c) => enrichConversation(store, c, meId))
    .sort((a, b) => {
      const aTime = a.lastMessage?.createdAt || a.createdAt;
      const bTime = b.lastMessage?.createdAt || b.createdAt;
      return new Date(bTime) - new Date(aTime);
    });

  res.json({ conversations: mine });
});

router.post('/conversations/direct', requireAuth, (req, res) => {
  const { targetUserId } = req.body;
  const store = getStore();
  const meId = req.user.id;

  if (!targetUserId || targetUserId === meId) {
    return res.status(400).json({ error: 'Invalid user' });
  }

  const blocked = store.blocks.some(
    (b) =>
      (b.blockerId === meId && b.blockedId === targetUserId) ||
      (b.blockerId === targetUserId && b.blockedId === meId)
  );
  if (blocked) {
    return res.status(403).json({ error: 'Messaging unavailable with this user.' });
  }

  let convo = store.conversations.find(
    (c) =>
      c.type === 'DIRECT' &&
      c.participantIds.includes(meId) &&
      c.participantIds.includes(targetUserId)
  );

  if (!convo) {
    convo = {
      id: `conv_${crypto.randomBytes(5).toString('hex')}`,
      type: 'DIRECT',
      title: null,
      eventId: null,
      communityId: null,
      participantIds: [meId, targetUserId],
      createdAt: new Date().toISOString(),
    };
    store.conversations.push(convo);
    saveStore();
  }

  res.json({ conversation: enrichConversation(store, convo, meId) });
});

router.get('/conversations/:id/messages', requireAuth, (req, res) => {
  const store = getStore();
  const convo = store.conversations.find((c) => c.id === req.params.id);
  if (!convo || !convo.participantIds.includes(req.user.id)) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  const msgs = store.messages
    .filter((m) => m.conversationId === convo.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((m) => ({
      ...m,
      sender: sanitizeUser(store.users.find((u) => u.id === m.senderId), req.user.id),
    }));

  res.json({ messages: msgs });
});

router.post('/conversations/:id/messages', requireAuth, (req, res) => {
  const { content, attachmentUrl } = req.body;
  if ((!content || !content.trim()) && !attachmentUrl) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  const store = getStore();
  const convo = store.conversations.find((c) => c.id === req.params.id);
  if (!convo || !convo.participantIds.includes(req.user.id)) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  const msg = {
    id: `msg_${crypto.randomBytes(5).toString('hex')}`,
    conversationId: convo.id,
    senderId: req.user.id,
    content: (content || '').trim(),
    attachmentUrl: attachmentUrl || null,
    createdAt: new Date().toISOString(),
  };

  store.messages.push(msg);
  saveStore();

  const enriched = {
    ...msg,
    sender: sanitizeUser(req.user, req.user.id),
  };

  emitMessage(convo.id, enriched);
  res.status(201).json({ message: enriched });
});

export default router;
