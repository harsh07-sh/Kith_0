import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

const createCommunitySchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(80),
  category: z.string().min(2),
  description: z.string().min(15, 'Describe what your community does').max(600),
  city: z.string().min(2),
  coverImage: z.string().optional(),
  isPublic: z.boolean().default(true),
});

function enrichCommunity(store, com, viewerId = null) {
  const membersRaw = store.communityMembers.filter((m) => m.communityId === com.id);
  const members = membersRaw
    .map((m) => ({
      ...sanitizeUser(store.users.find((u) => u.id === m.userId), viewerId),
      communityRole: m.role,
    }))
    .filter((m) => m.id);

  const isMember = viewerId ? membersRaw.some((m) => m.userId === viewerId) : false;
  const chat = store.conversations.find((c) => c.communityId === com.id);

  return {
    ...com,
    memberCount: (com.memberDisplayCount || 0) + members.length,
    isMember,
    members,
    conversationId: chat?.id || null,
  };
}

router.get('/', optionalAuth, (req, res) => {
  const store = getStore();
  const { category, city, q } = req.query;
  let communities = [...store.communities];

  if (category && category !== 'All') {
    communities = communities.filter((c) => c.category.toLowerCase() === category.toLowerCase());
  }
  if (city && city !== 'All') {
    communities = communities.filter((c) => c.city.toLowerCase() === city.toLowerCase());
  }
  if (q) {
    const query = q.toLowerCase();
    communities = communities.filter(
      (c) => c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)
    );
  }

  res.json({
    communities: communities.map((c) => enrichCommunity(store, c, req.user?.id || null)),
  });
});

router.get('/:id', optionalAuth, (req, res) => {
  const store = getStore();
  const com = store.communities.find((c) => c.id === req.params.id || c.slug === req.params.id);
  if (!com) return res.status(404).json({ error: 'Community not found' });

  const viewerId = req.user?.id || null;
  const enriched = enrichCommunity(store, com, viewerId);

  const posts = store.communityPosts
    .filter((p) => p.communityId === com.id)
    .map((p) => ({
      ...p,
      author: sanitizeUser(store.users.find((u) => u.id === p.authorId), viewerId),
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const events = store.events
    .filter((e) => e.communityId === com.id && e.status === 'ACTIVE')
    .map((e) => ({
      ...e,
      attendeeCount: store.eventAttendances.filter((a) => a.eventId === e.id).length,
      isJoined: viewerId
        ? store.eventAttendances.some((a) => a.eventId === e.id && a.userId === viewerId)
        : false,
    }));

  res.json({ community: enriched, posts, events });
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const data = createCommunitySchema.parse(req.body);
    const store = getStore();
    const id = `com_${crypto.randomBytes(5).toString('hex')}`;
    const slug = `${data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${id.slice(-4)}`;

    const newCom = {
      id,
      slug,
      name: data.name.trim(),
      category: data.category,
      description: data.description.trim(),
      coverImage: data.coverImage || '/images/hero-adventure.jpg',
      city: data.city.trim(),
      isPublic: data.isPublic,
      creatorId: req.user.id,
      memberDisplayCount: 0,
      createdAt: new Date().toISOString(),
    };

    store.communities.unshift(newCom);
    store.communityMembers.push({
      id: `cm_${crypto.randomBytes(5).toString('hex')}`,
      communityId: id,
      userId: req.user.id,
      role: 'ADMIN',
      joinedAt: new Date().toISOString(),
    });

    const convId = `conv_${crypto.randomBytes(5).toString('hex')}`;
    store.conversations.push({
      id: convId,
      type: 'GROUP',
      title: `${newCom.name} Lounge`,
      eventId: null,
      communityId: id,
      participantIds: [req.user.id],
      createdAt: new Date().toISOString(),
    });

    saveStore();
    res.status(201).json({ community: enrichCommunity(store, newCom, req.user.id) });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/join', requireAuth, (req, res) => {
  const store = getStore();
  const com = store.communities.find((c) => c.id === req.params.id);
  if (!com) return res.status(404).json({ error: 'Community not found' });

  const exists = store.communityMembers.some(
    (m) => m.communityId === com.id && m.userId === req.user.id
  );
  if (!exists) {
    store.communityMembers.push({
      id: `cm_${crypto.randomBytes(5).toString('hex')}`,
      communityId: com.id,
      userId: req.user.id,
      role: 'MEMBER',
      joinedAt: new Date().toISOString(),
    });
    const chat = store.conversations.find((c) => c.communityId === com.id);
    if (chat && !chat.participantIds.includes(req.user.id)) {
      chat.participantIds.push(req.user.id);
    }
    saveStore();
  }

  res.json({ community: enrichCommunity(store, com, req.user.id) });
});

router.delete('/:id/leave', requireAuth, (req, res) => {
  const store = getStore();
  const com = store.communities.find((c) => c.id === req.params.id);
  if (!com) return res.status(404).json({ error: 'Community not found' });

  store.communityMembers = store.communityMembers.filter(
    (m) => !(m.communityId === com.id && m.userId === req.user.id)
  );
  saveStore();
  res.json({ community: enrichCommunity(store, com, req.user.id) });
});

router.post('/:id/posts', requireAuth, (req, res) => {
  const { content, imageUrl } = req.body;
  if (!content || content.trim().length < 2) {
    return res.status(400).json({ error: 'Post content cannot be empty.' });
  }

  const store = getStore();
  const com = store.communities.find((c) => c.id === req.params.id);
  if (!com) return res.status(404).json({ error: 'Community not found' });

  const isMember = store.communityMembers.some(
    (m) => m.communityId === com.id && m.userId === req.user.id
  );
  if (!isMember) {
    return res.status(403).json({ error: 'Join the community to post updates and photos.' });
  }

  const post = {
    id: `cp_${crypto.randomBytes(5).toString('hex')}`,
    communityId: com.id,
    authorId: req.user.id,
    content: content.trim(),
    imageUrl: imageUrl || null,
    createdAt: new Date().toISOString(),
  };
  store.communityPosts.unshift(post);
  saveStore();

  res.status(201).json({
    post: {
      ...post,
      author: sanitizeUser(req.user, req.user.id),
    },
  });
});

export default router;
