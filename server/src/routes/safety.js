import { Router } from 'express';
import crypto from 'crypto';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

// File a safety report against a user or event
router.post('/reports', requireAuth, (req, res) => {
  const { targetUserId, targetEventId, reason, details } = req.body;
  if (!reason || (!targetUserId && !targetEventId)) {
    return res.status(400).json({ error: 'Target and reason are required.' });
  }

  const store = getStore();
  const report = {
    id: `rep_${crypto.randomBytes(5).toString('hex')}`,
    reporterId: req.user.id,
    targetUserId: targetUserId || null,
    targetEventId: targetEventId || null,
    reason,
    details: details?.trim() || '',
    status: 'OPEN',
    adminNote: '',
    createdAt: new Date().toISOString(),
  };

  store.reports.unshift(report);
  saveStore();
  res.status(201).json({ report, message: 'Report submitted to our Trust & Safety team.' });
});

// Block a user
router.post('/blocks', requireAuth, (req, res) => {
  const { blockedId } = req.body;
  if (!blockedId || blockedId === req.user.id) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }
  const store = getStore();
  const exists = store.blocks.some(
    (b) => b.blockerId === req.user.id && b.blockedId === blockedId
  );
  if (!exists) {
    store.blocks.push({
      id: `blk_${crypto.randomBytes(5).toString('hex')}`,
      blockerId: req.user.id,
      blockedId,
      createdAt: new Date().toISOString(),
    });
    // Also remove any connection between them
    store.connections = store.connections.filter(
      (c) =>
        !(
          (c.requesterId === req.user.id && c.addresseeId === blockedId) ||
          (c.requesterId === blockedId && c.addresseeId === req.user.id)
        )
    );
    saveStore();
  }
  res.json({ message: 'User blocked. You will no longer see each other or receive messages.' });
});

router.get('/blocks', requireAuth, (req, res) => {
  const store = getStore();
  const blockedUsers = store.blocks
    .filter((b) => b.blockerId === req.user.id)
    .map((b) => sanitizeUser(store.users.find((u) => u.id === b.blockedId), req.user.id))
    .filter(Boolean);
  res.json({ blockedUsers });
});

router.delete('/blocks/:blockedId', requireAuth, (req, res) => {
  const store = getStore();
  store.blocks = store.blocks.filter(
    (b) => !(b.blockerId === req.user.id && b.blockedId === req.params.blockedId)
  );
  saveStore();
  res.json({ message: 'User unblocked.' });
});

// Admin moderation queue
router.get('/admin/reports', requireAuth, requireAdmin, (req, res) => {
  const store = getStore();
  const reports = store.reports.map((r) => ({
    ...r,
    reporter: sanitizeUser(store.users.find((u) => u.id === r.reporterId), req.user.id),
    targetUser: r.targetUserId
      ? sanitizeUser(store.users.find((u) => u.id === r.targetUserId), req.user.id)
      : null,
    targetEvent: r.targetEventId
      ? store.events.find((e) => e.id === r.targetEventId) || null
      : null,
  }));

  const stats = {
    totalUsers: store.users.length,
    activeEvents: store.events.filter((e) => e.status === 'ACTIVE').length,
    flaggedEvents: store.events.filter((e) => e.status === 'FLAGGED').length,
    openReports: store.reports.filter((r) => r.status === 'OPEN').length,
  };

  res.json({ reports, stats, users: store.users.map((u) => sanitizeUser(u, req.user.id)) });
});

router.patch('/admin/reports/:id', requireAuth, requireAdmin, (req, res) => {
  const { status, adminNote, action } = req.body;
  const store = getStore();
  const report = store.reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });

  if (status) report.status = status;
  if (adminNote !== undefined) report.adminNote = adminNote;

  if (action === 'FLAG_EVENT' && report.targetEventId) {
    const evt = store.events.find((e) => e.id === report.targetEventId);
    if (evt) evt.status = 'FLAGGED';
    report.status = 'ACTION_TAKEN';
  }
  if (action === 'SUSPEND_USER' && report.targetUserId) {
    const usr = store.users.find((u) => u.id === report.targetUserId);
    if (usr && usr.role !== 'ADMIN') usr.isSuspended = true;
    report.status = 'ACTION_TAKEN';
  }

  saveStore();
  res.json({ report });
});

router.patch('/admin/users/:id/suspend', requireAuth, requireAdmin, (req, res) => {
  const store = getStore();
  const usr = store.users.find((u) => u.id === req.params.id);
  if (!usr || usr.role === 'ADMIN') {
    return res.status(400).json({ error: 'Cannot modify this user' });
  }
  usr.isSuspended = Boolean(req.body.isSuspended);
  saveStore();
  res.json({ user: sanitizeUser(usr, req.user.id) });
});

export default router;
