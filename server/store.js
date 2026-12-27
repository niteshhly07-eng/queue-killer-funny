import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import {
  INITIAL_QUEUE_PEOPLE,
  INITIAL_MENU,
  INITIAL_STOCKS,
} from '../src/data/canteenData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DB_PATH = path.join(__dirname, 'db.json')

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex')
  return { salt, hash }
}

export function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false
  const candidate = crypto.scryptSync(String(password), salt, 64)
  const expected = Buffer.from(expectedHash, 'hex')
  if (candidate.length !== expected.length) return false
  return crypto.timingSafeEqual(candidate, expected)
}

function createSeedData() {
  const demoCreds = hashPassword('samosa123')
  return {
    users: [
      {
        rollNo: '0103CS231001',
        name: 'Demo Bhukkad',
        salt: demoCreds.salt,
        hash: demoCreds.hash,
        strikes: 0,
        cooldownUntil: 0,
        bannedUntil: 0,
        createdAt: new Date().toISOString(),
      },
    ],
    sessions: {},
    queue: INITIAL_QUEUE_PEOPLE.map((p) => ({ ...p, ownerRollNo: null })),
    nextTokenNum: 22,
    menu: INITIAL_MENU.map((m) => ({ ...m, dibs: 0 })),
    stocks: INITIAL_STOCKS.map((s) => ({ ...s, history: [...s.history] })),
    portfolio: { balance: 0, trades: 0, lastTrade: null },
    aunty: {
      mood: 64,
      roastCount: 42,
      roastHistory: [
        {
          id: 1,
          spice: 'spicy',
          query: 'Mera friend aa raha hai',
          reply: '“Mera friend aa raha hai!” — Haan aur mere padosi ki bhains UFO se utarne wali hai. Ek insaan, ek spot!',
          at: new Date().toISOString(),
        },
      ],
    },
    biscuits: 3,
    signedRules: {},
    crewClaps: { p1: 3, p2: 5, p3: 4, p4: 6 },
    receipts: [],
    nextBillNum: 1001,
    leaderboard: [
      { id: 1, name: 'Nitesh Pal', score: 120, at: new Date().toISOString() },
      { id: 2, name: 'Shishu Pal', score: 105, at: new Date().toISOString() },
      { id: 3, name: 'Suhani Rathore', score: 95, at: new Date().toISOString() },
      { id: 4, name: 'Karan Patel', score: 80, at: new Date().toISOString() },
    ],
    stats: {
      totalTokensServed: 138,
      totalVipAttempts: 19,
      totalBiscuitsEaten: 11,
      totalReceiptsPrinted: 0,
    },
  }
}

let db = null

export function loadDB() {
  if (db) return db
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8')
      db = JSON.parse(raw)
      if (!Array.isArray(db.users)) {
        const demoCreds = hashPassword('samosa123')
        db.users = [
          {
            rollNo: '0103CS231001',
            name: 'Demo Bhukkad',
            salt: demoCreds.salt,
            hash: demoCreds.hash,
            strikes: 0,
            cooldownUntil: 0,
            bannedUntil: 0,
            createdAt: new Date().toISOString(),
          },
        ]
      }
      if (!db.sessions || typeof db.sessions !== 'object') db.sessions = {}
      return db
    }
  } catch (err) {
    console.warn('[DB] Failed to load db.json, reseeding:', err.message)
  }
  db = createSeedData()
  saveDB()
  return db
}

export function saveDB() {
  if (!db) return
  try {
    const tmp = `${DB_PATH}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf-8')
    fs.renameSync(tmp, DB_PATH)
  } catch (err) {
    console.error('[DB] Failed to write db.json:', err.message)
  }
}

export function resetDB() {
  db = createSeedData()
  saveDB()
  return db
}
