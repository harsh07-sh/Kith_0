import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { emitNotification } from '../socket/chatSocket.js';

const router = Router();

const createEventSchema = z.object({
  title: z.string().min(4, 'Title must be at least 4 characters').max(100),
  description: z.string().min(15, 'Description must be at least 15 characters').max(2000),
  category: z.string().min(2),
  coverImage: z.string().optional(),
  venueName: z.string().min(3, 'Venue name is required'),
  neighborhood: z.string().min(2, 'Neighborhood or area is required'),
  city: z.string().min(2, 'City is required'),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  startTime: z.string().min(4, 'Start date & time required'),
  endTime: z.string().optional().nullable(),
  maxParticipants: z.coerce.number().int().min(2).max(200).default(20),
  isPaid: z.boolean().default(false),
  priceInr: z.coerce.number().int().min(0).default(0),
  communityId: z.string().optional().nullable(),
  visibility: z.enum(['PUBLIC', 'COMMUNITY', 'CONNECTIONS']).default('PUBLIC'),
});

const CITY_COORDS = {
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.209 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
};

function enrichEvent(store, event, viewerId = null) {
  const host = sanitizeUser(store.users.find((u) => u.id === event.hostId), viewerId);
  const attendeesRaw = store.eventAttendances.filter((a) => a.eventId === event.id && a.status === 'GOING');
  const attendees = attendeesRaw
    .map((a) => sanitizeUser(store.users.find((u) => u.id === a.userId), viewerId))
    .filter(Boolean);

  const community = event.communityId
    ? store.communities.find((c) => c.id === event.communityId)
    : null;

  const isJoined = viewerId ? attendeesRaw.some((a) => a.userId === viewerId) : false;

  // Compute participants' shared interests
  const interestCounts = {};
  for (const person of attendees) {
    for (const interest of person.interests || []) {
      interestCounts[interest] = (interestCounts[interest] || 0) + 1;
    }
  }
  const topSharedInterests = Object.entries(interestCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const eventChat = store.conversations.find((c) => c.eventId === event.id);

  return {
    ...event,
    host,
    attendeeCount: attendees.length,
    spotsLeft: Math.max(0, event.maxParticipants - attendees.length),
    attendees,
    isJoined,
    community: community ? { id: community.id, name: community.name } : null,
    topSharedInterests,
    conversationId: eventChat?.id || null,
  };
}

router.get('/', optionalAuth, (req, res) => {
  const store = getStore();
  const viewerId = req.user?.id || null;
  const { q, category, city, price, date, hostId } = req.query;

  let events = store.events.filter((e) => e.status !== 'FLAGGED');

  if (hostId) {
    events = events.filter((e) => e.hostId === hostId);
  } else {
    events = events.filter((e) => e.status === 'ACTIVE');
  }

  if (category && category !== 'All') {
    events = events.filter((e) => e.category.toLowerCase() === category.toLowerCase());
  }
  if (city && city !== 'All') {
    events = events.filter((e) => e.city.toLowerCase() === city.toLowerCase());
  }
  if (price === 'free') {
    events = events.filter((e) => !e.isPaid);
  } else if (price === 'paid') {
    events = events.filter((e) => e.isPaid);
  }
  if (date === 'weekend') {
    events = events.filter((e) => {
      const d = new Date(e.startTime).getDay();
      return d === 0 || d === 6;
    });
  } else if (date === 'week') {
    const weekOut = Date.now() + 7 * 86400000;
    events = events.filter((e) => new Date(e.startTime).getTime() <= weekOut);
  }
  if (q) {
    const query = q.toLowerCase();
    events = events.filter(
      (e) =>
        e.title.toLowerCase().includes(query) ||
        e.description.toLowerCase().includes(query) ||
        e.venueName.toLowerCase().includes(query) ||
        e.neighborhood.toLowerCase().includes(query)
    );
  }

  const enriched = events
    .map((e) => enrichEvent(store, e, viewerId))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  res.json({ events: enriched });
});

router.get('/:id', optionalAuth, (req, res) => {
  const store = getStore();
  const event = store.events.find((e) => e.id === req.params.id || e.slug === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json({ event: enrichEvent(store, event, req.user?.id || null) });
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const data = createEventSchema.parse(req.body);
    const store = getStore();
    const baseCoords = CITY_COORDS[data.city] || CITY_COORDS.Bengaluru;

    const id = `evt_${crypto.randomBytes(5).toString('hex')}`;
    const slug = `${data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${id.slice(-4)}`;

    const newEvent = {
      id,
      slug,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      coverImage: data.coverImage || '/images/hero-cafe.jpg',
      venueName: data.venueName.trim(),
      neighborhood: data.neighborhood.trim(),
      city: data.city.trim(),
      latitude: data.latitude ?? baseCoords.lat + (Math.random() - 0.5) * 0.03,
      longitude: data.longitude ?? baseCoords.lng + (Math.random() - 0.5) * 0.03,
      startTime: new Date(data.startTime).toISOString(),
      endTime: data.endTime ? new Date(data.endTime).toISOString() : null,
      maxParticipants: data.maxParticipants,
      isPaid: data.isPaid && data.priceInr > 0,
      priceInr: data.isPaid ? data.priceInr : 0,
      visibility: data.visibility,
      status: 'ACTIVE',
      hostId: req.user.id,
      communityId: data.communityId || null,
      createdAt: new Date().toISOString(),
    };

    store.events.push(newEvent);
    store.eventAttendances.push({
      id: `ea_${crypto.randomBytes(5).toString('hex')}`,
      eventId: id,
      userId: req.user.id,
      status: 'GOING',
      paymentStatus: 'NONE',
      joinedAt: new Date().toISOString(),
    });

    // Automatically create Event group chat
    const convId = `conv_${crypto.randomBytes(5).toString('hex')}`;
    store.conversations.push({
      id: convId,
      type: 'EVENT',
      title: `${newEvent.title} — Group Chat`,
      eventId: id,
      communityId: null,
      participantIds: [req.user.id],
      createdAt: new Date().toISOString(),
    });
    store.messages.push({
      id: `msg_${crypto.randomBytes(5).toString('hex')}`,
      conversationId: convId,
      senderId: req.user.id,
      content: `Hey everyone! Welcome to ${newEvent.title}. Drop a quick intro or question before we meet!`,
      attachmentUrl: null,
      createdAt: new Date().toISOString(),
    });

    saveStore();
    res.status(201).json({ event: enrichEvent(store, newEvent, req.user.id) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAuth, (req, res) => {
  const store = getStore();
  const event = store.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  if (event.hostId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Only the host can edit this event' });
  }

  const allowed = ['title', 'description', 'venueName', 'neighborhood', 'maxParticipants', 'status', 'startTime'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) event[key] = req.body[key];
  }
  saveStore();
  res.json({ event: enrichEvent(store, event, req.user.id) });
});

router.post('/:id/join', requireAuth, (req, res) => {
  const store = getStore();
  const event = store.events.find((e) => e.id === req.params.id);
  if (!event || event.status !== 'ACTIVE') {
    return res.status(404).json({ error: 'Active event not found' });
  }

  const existing = store.eventAttendances.find(
    (a) => a.eventId === event.id && a.userId === req.user.id
  );
  if (existing) {
    return res.json({ event: enrichEvent(store, event, req.user.id), message: 'Already joined' });
  }

  const currentCount = store.eventAttendances.filter((a) => a.eventId === event.id).length;
  if (currentCount >= event.maxParticipants) {
    return res.status(400).json({ error: 'This meetup is currently full.' });
  }

  if (event.isPaid && !req.body?.paymentVerified) {
    return res.status(402).json({
      error: 'Payment required before confirming RSVP for paid events.',
      requiresPayment: true,
      priceInr: event.priceInr,
    });
  }

  store.eventAttendances.push({
    id: `ea_${crypto.randomBytes(5).toString('hex')}`,
    eventId: event.id,
    userId: req.user.id,
    status: 'GOING',
    paymentStatus: event.isPaid ? 'PAID' : 'NONE',
    paymentId: req.body?.paymentId || null,
    joinedAt: new Date().toISOString(),
  });

  // Add user to Event group chat
  const eventChat = store.conversations.find((c) => c.eventId === event.id);
  if (eventChat && !eventChat.participantIds.includes(req.user.id)) {
    eventChat.participantIds.push(req.user.id);
  }

  if (event.hostId !== req.user.id) {
    const notif = {
      id: `notif_${crypto.randomBytes(5).toString('hex')}`,
      userId: event.hostId,
      type: 'EVENT_JOIN',
      title: `${req.user.name} RSVP’d to ${event.title}`,
      body: `${currentCount + 1}/${event.maxParticipants} spots filled`,
      link: `/events/${event.id}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    store.notifications.unshift(notif);
    emitNotification(event.hostId, notif);
  }

  saveStore();
  res.json({ event: enrichEvent(store, event, req.user.id) });
});

router.delete('/:id/leave', requireAuth, (req, res) => {
  const store = getStore();
  const event = store.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  if (event.hostId === req.user.id) {
    return res.status(400).json({ error: 'Hosts cannot leave their own event; cancel it from Manage instead.' });
  }

  store.eventAttendances = store.eventAttendances.filter(
    (a) => !(a.eventId === event.id && a.userId === req.user.id)
  );
  saveStore();
  res.json({ event: enrichEvent(store, event, req.user.id) });
});

export default router;
