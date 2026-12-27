import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';
import { buildInitialData } from './seedData.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../../data');
const storeFile = path.join(dataDir, 'store.json');

let prismaClient = null;
let dbMode = 'json-fallback';
let state = null;

export function getDbMode() {
  return dbMode;
}

export function getPrisma() {
  return prismaClient;
}

function ensureDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

export function saveStore() {
  ensureDir();
  fs.writeFileSync(storeFile, JSON.stringify(state, null, 2), 'utf-8');
}

export async function initDatabase() {
  if (env.databaseUrl) {
    try {
      const client = new PrismaClient();
      await client.$connect();
      prismaClient = client;
      dbMode = 'postgresql-prisma';
      console.log('[DB] Connected to PostgreSQL via Prisma ORM');
    } catch (err) {
      console.warn('[DB] PostgreSQL not reachable, activating local JSON persistence store:', err.message);
      prismaClient = null;
      dbMode = 'json-fallback';
    }
  } else {
    console.log('[DB] DATABASE_URL not set, running with local JSON persistence store (server/data/store.json)');
  }

  ensureDir();
  if (fs.existsSync(storeFile)) {
    try {
      const raw = fs.readFileSync(storeFile, 'utf-8');
      state = JSON.parse(raw);
    } catch {
      state = await buildInitialData();
      saveStore();
    }
  } else {
    state = await buildInitialData();
    saveStore();
  }

  return state;
}

export function getStore() {
  return state;
}

export function sanitizeUser(user, viewerId = null) {
  if (!user) return null;
  const {
    passwordHash,
    emailVerificationToken,
    resetToken,
    resetTokenExp,
    ...safe
  } = user;

  // Enforce location privacy: never expose precise home address; respect CITY_ONLY setting
  const isSelf = viewerId && viewerId === user.id;
  if (!isSelf && user.locationPrivacy === 'CITY_ONLY') {
    safe.neighborhood = null;
  }
  if (!isSelf) {
    delete safe.email;
    delete safe.phoneLast4;
  }
  return safe;
}
