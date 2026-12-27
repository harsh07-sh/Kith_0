import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { getStore, saveStore, sanitizeUser } from '../db/store.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const onboardingSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  avatarUrl: z.string().optional().nullable(),
  age: z.coerce.number().int().min(18, 'You must be at least 18 to join Kith').max(100),
  city: z.string().min(2, 'City is required'),
  neighborhood: z.string().optional().nullable(),
  bio: z.string().min(10, 'Write a short bio (at least 10 characters)').max(400),
  interests: z.array(z.string()).min(3, 'Select at least 3 interests'),
  preferredActivities: z.array(z.string()).min(1, 'Select at least 1 preferred activity'),
  socialPreference: z.string().min(2),
});

router.post('/signup', async (req, res, next) => {
  try {
    const data = signupSchema.parse(req.body);
    const store = getStore();
    const normalizedEmail = data.email.trim().toLowerCase();

    if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));

    const newUser = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      email: normalizedEmail,
      passwordHash,
      name: data.name.trim(),
      avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(data.name.trim())}&backgroundColor=ede9fe`,
      age: null,
      city: 'Bengaluru',
      neighborhood: '',
      bio: '',
      interests: [],
      preferredActivities: [],
      socialPreference: 'Small groups (4-8)',
      isEmailVerified: false,
      emailVerificationToken: verificationCode,
      isPhoneVerified: false,
      phoneLast4: null,
      resetToken: null,
      resetTokenExp: null,
      role: 'USER',
      profileVisibility: 'PUBLIC',
      showOnlineStatus: true,
      locationPrivacy: 'NEIGHBORHOOD',
      isSuspended: false,
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    saveStore();

    const token = signToken(newUser);
    res.status(201).json({
      token,
      user: sanitizeUser(newUser, newUser.id),
      demoVerificationCode: verificationCode,
      message: 'Account created! Verify your email with the 6-digit code.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const store = getStore();
    const user = store.users.find(
      (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ error: 'Account suspended by Trust & Safety.' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: sanitizeUser(user, user.id),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/verify-email', requireAuth, (req, res) => {
  const { code } = req.body;
  const store = getStore();
  const user = store.users.find((u) => u.id === req.user.id);

  if (user.isEmailVerified) {
    return res.json({ user: sanitizeUser(user, user.id), message: 'Email already verified.' });
  }

  if (!code || code.trim() !== user.emailVerificationToken) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = null;
  saveStore();

  res.json({
    user: sanitizeUser(user, user.id),
    message: 'Email verified successfully!',
  });
});

router.post('/resend-verification', requireAuth, (req, res) => {
  const store = getStore();
  const user = store.users.find((u) => u.id === req.user.id);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  user.emailVerificationToken = code;
  saveStore();
  res.json({
    message: 'Verification code regenerated (demo mode).',
    demoVerificationCode: code,
  });
});

router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const store = getStore();
  const user = store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) {
    // Prevent enumeration in response message while remaining helpful in demo
    return res.json({
      message: 'If an account matches that email, a password reset code has been generated.',
    });
  }

  const resetCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  user.resetToken = resetCode;
  user.resetTokenExp = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  saveStore();

  res.json({
    message: 'Password reset code generated.',
    demoResetCode: resetCode,
  });
});

router.post('/reset-password', async (req, res) => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid email, reset code, and password (6+ chars) required.' });
  }

  const store = getStore();
  const user = store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (
    !user ||
    !user.resetToken ||
    user.resetToken !== code.trim().toUpperCase() ||
    new Date(user.resetTokenExp) < new Date()
  ) {
    return res.status(400).json({ error: 'Invalid or expired reset code.' });
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.resetToken = null;
  user.resetTokenExp = null;
  saveStore();

  res.json({ message: 'Password updated successfully. You can now sign in.' });
});

router.post('/onboarding', requireAuth, (req, res, next) => {
  try {
    const data = onboardingSchema.parse(req.body);
    const store = getStore();
    const user = store.users.find((u) => u.id === req.user.id);

    if (data.name) user.name = data.name.trim();
    if (data.avatarUrl) user.avatarUrl = data.avatarUrl;
    user.age = data.age;
    user.city = data.city.trim();
    user.neighborhood = data.neighborhood?.trim() || '';
    user.bio = data.bio.trim();
    user.interests = data.interests;
    user.preferredActivities = data.preferredActivities;
    user.socialPreference = data.socialPreference;
    user.onboardingCompleted = true;

    saveStore();
    res.json({ user: sanitizeUser(user, user.id) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user, req.user.id) });
});

export default router;
