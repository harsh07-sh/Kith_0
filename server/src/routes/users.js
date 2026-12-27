import { Router } from 'express';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';
import { isUserOnline } from '../socket/chatSocket.js';

const router = Router();

function getBlockedSet(store, userId) {
  const blocked = new Set();
  for (const b of store.blocks) {
    if (b.blockerId === userId) blocked.add(b.blockedId);
    if (b.blockedId === userId) blocked.add(b.blockerId);
  }
  return blocked;
}

function getConnectionStatus(store, meId, otherId) {
  const conn = store.connections.find(
    (c) =>
      (c.requesterId === meId && c.addresseeId === otherId) ||
      (c.requesterId === otherId && c.addresseeId === meId)
  );
  if (!conn) return { status: 'NONE', connectionId: null, direction: null };
  return {
    status: conn.status,
    connectionId: conn.id,
    direction: conn.requesterId === meId ? 'OUTGOING' : 'INCOMING',
  };
}

function enrichPerson(store, me, person) {
  const safe = sanitizeUser(person, me.id);
  const sharedInterests = (person.interests || []).filter((i) =>
    (me.interests || []).includes(i)
  );
  const myCommunityIds = new Set(
    store.communityMembers.filter((m) => m.userId === me.id).map((m) => m.communityId)
  );
  const mutualCommunities = store.communityMembers
    .filter((m) => m.userId === person.id && myCommunityIds.has(m.communityId))
    .map((m) => {
      const c = store.communities.find((com) => com.id === m.communityId);
      return c ? { id: c.id, name: c.name } : null;
    })
    .filter(Boolean);

  const connection = getConnectionStatus(store, me.id, person.id);
  const online = person.showOnlineStatus ? isUserOnline(person.id) : false;

  return {
    ...safe,
    sharedInterests,
    mutualCommunities,
    connection,
    isOnline: online,
  };
}

// Personalized dashboard payload
router.get('/dashboard', requireAuth, (req, res) => {
  const store = getStore();
  const me = req.user;
  const blocked = getBlockedSet(store, me.id);

  // Recommended people sorted by shared interest count + same city
  const recommendedPeople = store.users
    .filter(
      (u) =>
        u.id !== me.id &&
        !u.isSuspended &&
        u.onboardingCompleted &&
        !blocked.has(u.id) &&
        u.profileVisibility !== 'EVENTS_ONLY'
    )
    .map((u) => enrichPerson(store, me, u))
    .sort((a, b) => {
      const aScore = a.sharedInterests.length * 2 + (a.city === me.city ? 3 : 0);
      const bScore = b.sharedInterests.length * 2 + (b.city === me.city ? 3 : 0);
      return bScore - aScore;
    })
    .slice(0, 6);

  // Events user is attending or upcoming in their city
  const myAttendingIds = new Set(
    store.eventAttendances.filter((a) => a.userId === me.id).map((a) => a.eventId)
  );

  const activeEvents = store.events.filter((e) => e.status === 'ACTIVE');
  const upcomingEvents = activeEvents
    .map((e) => {
      const attendees = store.eventAttendances.filter((a) => a.eventId === e.id);
      const host = sanitizeUser(store.users.find((u) => u.id === e.hostId), me.id);
      return {
        ...e,
        attendeeCount: attendees.length,
        isJoined: myAttendingIds.has(e.id),
        host,
      };
    })
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const myCommunityIds = new Set(
    store.communityMembers.filter((m) => m.userId === me.id).map((m) => m.communityId)
  );

  const enrichedCommunities = store.communities.map((c) => ({
    ...c,
    isMember: myCommunityIds.has(c.id),
    memberCount: c.memberDisplayCount + store.communityMembers.filter((m) => m.communityId === c.id).length,
  }));

  const recentlyJoinedGroups = enrichedCommunities.filter((c) => c.isMember);
  const suggestedCommunities = enrichedCommunities.filter((c) => !c.isMember).slice(0, 4);

  const nearbyActivities = upcomingEvents.filter(
    (e) => e.city.toLowerCase() === (me.city || '').toLowerCase()
  );

  res.json({
    recommendedPeople,
    upcomingEvents: upcomingEvents.slice(0, 4),
    nearbyActivities: nearbyActivities.slice(0, 4),
    suggestedCommunities,
    recentlyJoinedGroups,
  });
});

// People discovery with filters
router.get('/discover', requireAuth, (req, res) => {
  const store = getStore();
  const me = req.user;
  const blocked = getBlockedSet(store, me.id);
  const { interest, city, activity, q } = req.query;

  let people = store.users.filter(
    (u) =>
      u.id !== me.id &&
      !u.isSuspended &&
      u.onboardingCompleted &&
      !blocked.has(u.id) &&
      u.role !== 'ADMIN'
  );

  // Respect profile visibility
  people = people.filter((u) => {
    if (u.profileVisibility === 'PUBLIC') return true;
    const conn = getConnectionStatus(store, me.id, u.id);
    if (u.profileVisibility === 'CONNECTIONS') return conn.status === 'ACCEPTED';
    return false;
  });

  if (city && city !== 'All') {
    people = people.filter((u) => u.city.toLowerCase() === city.toLowerCase());
  }
  if (interest && interest !== 'All') {
    people = people.filter((u) => (u.interests || []).includes(interest));
  }
  if (activity && activity !== 'All') {
    people = people.filter((u) =>
      (u.preferredActivities || []).some((a) => a.toLowerCase().includes(activity.toLowerCase()))
    );
  }
  if (q) {
    const query = q.toLowerCase();
    people = people.filter(
      (u) =>
        u.name.toLowerCase().includes(query) ||
        (u.bio || '').toLowerCase().includes(query) ||
        (u.interests || []).some((i) => i.toLowerCase().includes(query))
    );
  }

  const enriched = people
    .map((u) => enrichPerson(store, me, u))
    .sort((a, b) => b.sharedInterests.length - a.sharedInterests.length);

  res.json({ people: enriched });
});

// Get single user profile
router.get('/:id', requireAuth, (req, res) => {
  const store = getStore();
  const me = req.user;
  const blocked = getBlockedSet(store, me.id);
  const target = store.users.find((u) => u.id === req.params.id);

  if (!target || blocked.has(target.id)) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  const enriched = enrichPerson(store, me, target);
  const attendingEvents = store.eventAttendances
    .filter((a) => a.userId === target.id)
    .map((a) => store.events.find((e) => e.id === a.eventId))
    .filter((e) => e && e.status === 'ACTIVE');

  res.json({ user: enriched, attendingEvents });
});

// Update profile & privacy settings
router.patch('/me', requireAuth, (req, res) => {
  const store = getStore();
  const user = store.users.find((u) => u.id === req.user.id);
  const allowed = [
    'name',
    'avatarUrl',
    'age',
    'city',
    'neighborhood',
    'bio',
    'interests',
    'preferredActivities',
    'socialPreference',
    'profileVisibility',
    'showOnlineStatus',
    'locationPrivacy',
  ];

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  }
  saveStore();
  res.json({ user: sanitizeUser(user, user.id) });
});

// Optional phone verification (demo OTP)
router.post('/me/verify-phone', requireAuth, (req, res) => {
  const { phone } = req.body;
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 10) {
    return res.status(400).json({ error: 'Enter a valid 10-digit phone number.' });
  }
  const store = getStore();
  const user = store.users.find((u) => u.id === req.user.id);
  user.isPhoneVerified = true;
  user.phoneLast4 = digits.slice(-4);
  saveStore();
  res.json({
    user: sanitizeUser(user, user.id),
    message: 'Phone number verified! Safety badge added to your profile.',
  });
});

export default router;
