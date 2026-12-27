import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import { getDbMode, initDatabase } from './db/store.js';
import { initSocket } from './socket/chatSocket.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import connectionRoutes from './routes/connections.js';
import eventRoutes from './routes/events.js';
import communityRoutes from './routes/communities.js';
import messageRoutes from './routes/messages.js';
import notificationRoutes from './routes/notifications.js';
import safetyRoutes from './routes/safety.js';
import paymentRoutes from './routes/payments.js';
import uploadRoutes from './routes/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function bootstrap() {
  await initDatabase();

  const app = express();
  const server = http.createServer(app);
  initSocket(server);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(morgan('dev'));
  app.use(express.json({ limit: '4mb' }));
  app.use(cookieParser());

  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'kith-api',
      dbMode: getDbMode(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/connections', connectionRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/communities', communityRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/safety', safetyRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/upload', uploadRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  server.listen(env.port, () => {
    console.log(`[Kith API] Running on http://localhost:${env.port} (${getDbMode()})`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
