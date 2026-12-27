import { Router } from 'express';
import { getStore, saveStore } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, (req, res) => {
  const store = getStore();
  const mine = store.notifications
    .filter((n) => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({
    notifications: mine,
    unreadCount: mine.filter((n) => !n.isRead).length,
  });
});

router.patch('/:id/read', requireAuth, (req, res) => {
  const store = getStore();
  const notif = store.notifications.find(
    (n) => n.id === req.params.id && n.userId === req.user.id
  );
  if (notif) {
    notif.isRead = true;
    saveStore();
  }
  res.json({ ok: true });
});

router.post('/read-all', requireAuth, (req, res) => {
  const store = getStore();
  for (const n of store.notifications) {
    if (n.userId === req.user.id) n.isRead = true;
  }
  saveStore();
  res.json({ ok: true });
});

export default router;
