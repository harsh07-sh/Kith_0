import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';
import { getStore } from '../db/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const hasRazorpayKeys = Boolean(env.razorpay.keyId && env.razorpay.keySecret);
const razorpay = hasRazorpayKeys
  ? new Razorpay({ key_id: env.razorpay.keyId, key_secret: env.razorpay.keySecret })
  : null;

router.post('/create-order', requireAuth, async (req, res, next) => {
  try {
    const { eventId } = req.body;
    const store = getStore();
    const event = store.events.find((e) => e.id === eventId);

    if (!event || !event.isPaid) {
      return res.status(400).json({ error: 'Valid paid event required.' });
    }

    if (razorpay) {
      const order = await razorpay.orders.create({
        amount: event.priceInr * 100,
        currency: 'INR',
        receipt: `kith_${event.id}_${Date.now()}`,
      });
      return res.json({
        mode: 'razorpay',
        keyId: env.razorpay.keyId,
        order,
        eventTitle: event.title,
      });
    }

    // Demo test simulation when Razorpay keys are not configured
    res.json({
      mode: 'demo',
      order: {
        id: `order_demo_${crypto.randomBytes(5).toString('hex')}`,
        amount: event.priceInr * 100,
        currency: 'INR',
      },
      eventTitle: event.title,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/verify', requireAuth, (req, res) => {
  const { mode, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (mode === 'razorpay' && hasRazorpayKeys) {
    const expected = crypto
      .createHmac('sha256', env.razorpay.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }
    return res.json({ verified: true, paymentId: razorpay_payment_id });
  }

  // Demo checkout confirmation
  res.json({
    verified: true,
    paymentId: `pay_demo_${crypto.randomBytes(5).toString('hex')}`,
  });
});

export default router;
