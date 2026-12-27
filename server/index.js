import express from 'express'
import cors from 'cors'
import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { loadDB, saveDB, resetDB, hashPassword, verifyPassword } from './store.js'
import {
  RANDOM_STUDENT_NAMES,
  RANDOM_QUEUE_THOUGHTS,
  RANDOM_EMOJIS,
  INVEST_QUOTES,
  AUNTY_ROASTS,
  AUNTY_KEYWORD_ROASTS,
  INITIAL_MENU,
} from '../src/data/canteenData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 4000
const app = express()
const startedAt = Date.now()

app.use(cors())
app.use(express.json())

// Initialize persistent JSON database
const db = loadDB()

// Server-side live stock ticker (ticks every 2.8s & updates history)
setInterval(() => {
  const state = loadDB()
  state.stocks = state.stocks.map((s) => {
    const drift =
      s.id === 'AUNTY'
        ? (state.aunty.mood - s.price) * 0.18
        : (Math.random() - 0.48) * 1.4
    const delta = drift + (Math.random() - 0.5) * 1.2
    const next = Math.max(s.base * 0.65, Number((s.price + delta).toFixed(1)))
    const change = Number((((next - s.base) / s.base) * 100).toFixed(1))
    return {
      ...s,
      price: s.id === 'AUNTY' ? Math.round(next) : next,
      change,
      history: [...s.history.slice(1), next],
    }
  })
}, 2800)

// Periodic background save for stock history
setInterval(() => saveDB(), 15000)

function makeRandomStudent(token) {
  return {
    token,
    name: RANDOM_STUDENT_NAMES[Math.floor(Math.random() * RANDOM_STUDENT_NAMES.length)],
    status: 'waiting',
    line: RANDOM_QUEUE_THOUGHTS[Math.floor(Math.random() * RANDOM_QUEUE_THOUGHTS.length)],
    emoji: RANDOM_EMOJIS[Math.floor(Math.random() * RANDOM_EMOJIS.length)],
  }
}

const FUNNY_FEES = [
  { label: '“Friend Aa Raha Hai” Tax', amt: 99 },
  { label: 'Aunty Eye-Contact Fee', amt: 45 },
  { label: 'Class Bunk Insurance', amt: 25 },
  { label: 'Izzat Discount (Sorry)', amt: -2 },
]

const CANCEL_COOLDOWN_MS = 30 * 1000 // 30s demo cooldown (set 10 min in prod)
const BAN_DURATION_MS = 30 * 60 * 1000 // 30 min temp block after 2 no-shows

function sanitizeUser(user, queue = []) {
  if (!user) return null
  const active = queue.find((p) => p.ownerRollNo === user.rollNo)
  return {
    rollNo: user.rollNo,
    name: user.name,
    strikes: user.strikes || 0,
    cooldownUntil: user.cooldownUntil || 0,
    bannedUntil: user.bannedUntil || 0,
    activeToken: active ? active.token : null,
  }
}

function getAuthUser(req) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return null
  const state = loadDB()
  const rollNo = state.sessions[token]
  if (!rollNo) return null
  const user = state.users.find((u) => u.rollNo === rollNo)
  return user ? { user, token } : null
}

function requireAuth(req, res, next) {
  const auth = getAuthUser(req)
  if (!auth) {
    return res.status(401).json({
      error: 'Pehle Student Login karo! (Fake bookings rokne ke liye)',
      code: 'AUTH_REQUIRED',
    })
  }
  req.authUser = auth.user
  req.authToken = auth.token
  next()
}

// ==================== AUTH API ====================
app.post('/api/auth/signup', (req, res) => {
  const state = loadDB()
  const rollNo = String(req.body?.rollNo || '').trim().toUpperCase().slice(0, 32)
  const name = String(req.body?.name || '').trim().slice(0, 36)
  const password = String(req.body?.password || '')

  if (rollNo.length < 4) {
    return res.status(400).json({ error: 'Valid Roll No. ya College ID daalo (min 4 chars).' })
  }
  if (name.length < 2) {
    return res.status(400).json({ error: 'Apna naam likho (min 2 chars).' })
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password kam se kam 4 characters ka rakho.' })
  }
  if (state.users.some((u) => u.rollNo === rollNo)) {
    return res.status(409).json({ error: `Roll No. ${rollNo} already registered hai! Login tab pe jao.` })
  }

  const { salt, hash } = hashPassword(password)
  const user = {
    rollNo,
    name,
    salt,
    hash,
    strikes: 0,
    cooldownUntil: 0,
    bannedUntil: 0,
    createdAt: new Date().toISOString(),
  }
  state.users.push(user)
  const token = crypto.randomBytes(32).toString('hex')
  state.sessions[token] = user.rollNo
  saveDB()
  res.status(201).json({ token, user: sanitizeUser(user, state.queue) })
})

app.post('/api/auth/login', (req, res) => {
  const state = loadDB()
  const rollNo = String(req.body?.rollNo || '').trim().toUpperCase()
  const password = String(req.body?.password || '')
  const user = state.users.find((u) => u.rollNo === rollNo)

  if (!user || !verifyPassword(password, user.salt, user.hash)) {
    return res.status(401).json({ error: 'Roll No. ya password galat hai bhai! Dobara try karo.' })
  }

  const token = crypto.randomBytes(32).toString('hex')
  state.sessions[token] = user.rollNo
  saveDB()
  res.json({ token, user: sanitizeUser(user, state.queue) })
})

app.get('/api/auth/me', (req, res) => {
  const auth = getAuthUser(req)
  if (!auth) return res.status(401).json({ error: 'Not logged in' })
  res.json({ user: sanitizeUser(auth.user, loadDB().queue) })
})

app.post('/api/auth/logout', (req, res) => {
  const auth = getAuthUser(req)
  if (auth) {
    const state = loadDB()
    delete state.sessions[auth.token]
    saveDB()
  }
  res.json({ ok: true })
})

// ==================== HEALTH & BOOTSTRAP ====================
app.get('/api/health', (_req, res) => {
  const state = loadDB()
  res.json({
    ok: true,
    service: 'QueueKiller Backend API',
    uptimeSec: Math.round((Date.now() - startedAt) / 1000),
    queueLength: state.queue.length,
    totalTokensServed: state.stats.totalTokensServed,
    timestamp: new Date().toISOString(),
  })
})

app.get('/api/state', (_req, res) => {
  const state = loadDB()
  res.json({
    queue: state.queue,
    nextTokenNum: state.nextTokenNum,
    menu: state.menu,
    stocks: state.stocks,
    portfolio: state.portfolio,
    aunty: state.aunty,
    biscuits: state.biscuits,
    signedRules: state.signedRules,
    crewClaps: state.crewClaps,
    receipts: state.receipts.slice(0, 5),
    leaderboard: state.leaderboard.slice(0, 5),
    highScore: state.leaderboard[0]?.score || 120,
    stats: state.stats,
  })
})

app.post('/api/admin/reset-db', (_req, res) => {
  const fresh = resetDB()
  res.json({ ok: true, state: fresh })
})

// ==================== QUEUE API ====================
app.get('/api/queue', (_req, res) => {
  const state = loadDB()
  res.json({
    queue: state.queue,
    nextTokenNum: state.nextTokenNum,
    estWaitMin: Math.max(0, state.queue.length - 1) * 2,
    totalTokensServed: state.stats.totalTokensServed,
  })
})

app.post('/api/queue/join', requireAuth, (req, res) => {
  const state = loadDB()
  const user = req.authUser
  const now = Date.now()

  // Anti-Fake-Booking Rule 1: Temp ban after repeated no-shows
  if (user.bannedUntil && user.bannedUntil > now) {
    const mins = Math.ceil((user.bannedUntil - now) / 60000)
    return res.status(403).json({
      error: `🚫 2 No-Show strikes! Booking ${mins} min ke liye blocked hai.`,
      code: 'BANNED',
    })
  }

  // Anti-Fake-Booking Rule 2: 1 Verified Student = 1 Active Token
  const existing = state.queue.find((p) => p.ownerRollNo === user.rollNo)
  if (existing) {
    return res.status(409).json({
      error: `Oye! Tera token #${existing.token} already line mein hai. 1 Student = 1 Token!`,
      code: 'ALREADY_IN_QUEUE',
      token: existing.token,
    })
  }

  // Anti-Fake-Booking Rule 3: Cancel cooldown prevents join-cancel-join spam
  if (user.cooldownUntil && user.cooldownUntil > now) {
    const secs = Math.ceil((user.cooldownUntil - now) / 1000)
    return res.status(429).json({
      error: `⏳ Spam mat karo! ${secs}s cooldown baaki hai token cancel karne ke baad.`,
      code: 'COOLDOWN',
    })
  }

  const token = state.nextTokenNum++
  const person = {
    token,
    name: user.name,
    ownerRollNo: user.rollNo,
    status: 'waiting',
    line: 'Verified student · Bhookh real hai!',
    emoji: '🙋',
  }
  state.queue.push(person)
  saveDB()
  res.status(201).json({
    person,
    queue: state.queue,
    nextTokenNum: state.nextTokenNum,
    user: sanitizeUser(user, state.queue),
  })
})

app.post('/api/queue/no-show', (_req, res) => {
  const state = loadDB()
  if (state.queue.length === 0) {
    return res.json({ skipped: null, queue: state.queue })
  }
  const skipped = state.queue.shift()
  let strikeInfo = null
  if (skipped.ownerRollNo) {
    const user = state.users.find((u) => u.rollNo === skipped.ownerRollNo)
    if (user) {
      user.strikes = (user.strikes || 0) + 1
      if (user.strikes >= 2) {
        user.bannedUntil = Date.now() + BAN_DURATION_MS
      }
      strikeInfo = {
        rollNo: user.rollNo,
        name: user.name,
        strikes: user.strikes,
        banned: user.strikes >= 2,
      }
    }
  }
  if (state.queue.length < 3) {
    state.queue.push(makeRandomStudent(state.nextTokenNum++))
  }
  if (state.queue[0]) state.queue[0].status = 'serving'
  state.aunty.mood = Math.min(100, state.aunty.mood + 4)
  saveDB()
  res.json({
    skipped,
    strikeInfo,
    queue: state.queue,
    nextTokenNum: state.nextTokenNum,
    auntyMood: state.aunty.mood,
  })
})

app.post('/api/queue/next', (_req, res) => {
  const state = loadDB()
  if (state.queue.length === 0) {
    return res.json({ served: null, queue: state.queue, stats: state.stats })
  }
  const served = state.queue.shift()
  state.stats.totalTokensServed += 1
  if (state.queue.length < 3) {
    state.queue.push(makeRandomStudent(state.nextTokenNum++))
  }
  if (state.queue[0]) state.queue[0].status = 'serving'
  saveDB()
  res.json({ served, queue: state.queue, nextTokenNum: state.nextTokenNum, stats: state.stats })
})

app.post('/api/queue/rush', (req, res) => {
  const state = loadDB()
  const count = Math.min(10, Math.max(1, Number(req.body?.count) || 3))
  const added = []
  for (let i = 0; i < count; i++) {
    const student = makeRandomStudent(state.nextTokenNum++)
    state.queue.push(student)
    added.push(student)
  }
  state.aunty.mood = Math.min(100, state.aunty.mood + count * 2)
  saveDB()
  res.status(201).json({
    added,
    queue: state.queue,
    nextTokenNum: state.nextTokenNum,
    auntyMood: state.aunty.mood,
  })
})

app.delete('/api/queue/:token', requireAuth, (req, res) => {
  const state = loadDB()
  const token = Number(req.params.token)
  const target = state.queue.find((p) => p.token === token)
  if (!target) return res.status(404).json({ error: 'Token not found' })
  if (target.ownerRollNo && target.ownerRollNo !== req.authUser.rollNo) {
    return res.status(403).json({ error: 'Yeh token tumhara nahi hai! Dusre ka token mat cancel karo.' })
  }
  state.queue = state.queue.filter((p) => p.token !== token)
  // Apply anti-spam cooldown after cancelling
  req.authUser.cooldownUntil = Date.now() + CANCEL_COOLDOWN_MS
  saveDB()
  res.json({
    removed: true,
    queue: state.queue,
    user: sanitizeUser(req.authUser, state.queue),
  })
})

app.post('/api/queue/vip-attempt', (_req, res) => {
  const state = loadDB()
  state.stats.totalVipAttempts += 1
  state.aunty.mood = Math.min(100, state.aunty.mood + 2)
  saveDB()
  res.json({
    rejected: true,
    attemptCount: state.stats.totalVipAttempts,
    charged: 999,
    refunded: 0,
    reason: 'REJECTED BY AUNTY — Izzat deducted, chappal armed.',
    auntyMood: state.aunty.mood,
  })
})

// ==================== MENU API ====================
app.get('/api/menu', (_req, res) => {
  res.json({ menu: loadDB().menu })
})

app.patch('/api/menu/:id', (req, res) => {
  const state = loadDB()
  const item = state.menu.find((m) => m.id === req.params.id)
  if (!item) return res.status(404).json({ error: 'Menu item not found' })

  const cycle = { hot: 'low', low: 'sold', sold: 'hot' }
  const requested = req.body?.status
  const nextStatus = ['hot', 'low', 'sold'].includes(requested) ? requested : cycle[item.status]
  item.status = nextStatus
  item.qty = nextStatus === 'sold' ? 0 : nextStatus === 'low' ? 2 : 14
  saveDB()
  res.json({ item, menu: state.menu })
})

app.post('/api/menu/:id/dibs', (req, res) => {
  const state = loadDB()
  const item = state.menu.find((m) => m.id === req.params.id)
  if (!item) return res.status(404).json({ error: 'Menu item not found' })
  if (item.status === 'sold') {
    return res.status(409).json({
      error: item.soldOutExcuse || 'Sold out beta! Teen bhashaon mein bol chuki hoon: NO, NAHI, NA!',
      item,
    })
  }
  item.dibs = (item.dibs || 0) + 1
  saveDB()
  res.json({ item, menu: state.menu })
})

app.post('/api/menu/sell-out', (_req, res) => {
  const state = loadDB()
  state.menu = state.menu.map((m) => ({ ...m, status: 'sold', qty: 0 }))
  state.aunty.mood = 95
  saveDB()
  res.json({ menu: state.menu, auntyMood: state.aunty.mood })
})

app.post('/api/menu/reset', (_req, res) => {
  const state = loadDB()
  state.menu = INITIAL_MENU.map((m) => ({ ...m, dibs: 0 }))
  state.aunty.mood = 58
  saveDB()
  res.json({ menu: state.menu, auntyMood: state.aunty.mood })
})

// ==================== STOCK EXCHANGE API ====================
app.get('/api/stocks', (_req, res) => {
  const state = loadDB()
  res.json({ stocks: state.stocks, portfolio: state.portfolio })
})

app.post('/api/stocks/:id/trade', (req, res) => {
  const state = loadDB()
  const stock = state.stocks.find((s) => s.id === req.params.id.toUpperCase())
  if (!stock) return res.status(404).json({ error: 'Ticker not found on CSE' })

  const win = Math.random() > 0.45
  const delta = win
    ? Number((1 + Math.random() * 6).toFixed(2))
    : -Number((1 + Math.random() * 5).toFixed(2))
  state.portfolio.balance = Number((state.portfolio.balance + delta).toFixed(2))
  state.portfolio.trades += 1
  const pool = win ? INVEST_QUOTES.profit : INVEST_QUOTES.loss
  const quip = pool[Math.floor(Math.random() * pool.length)]
  state.portfolio.lastTrade = {
    ticker: stock.ticker,
    delta,
    win,
    quip,
    at: new Date().toISOString(),
  }
  saveDB()
  res.json({
    trade: state.portfolio.lastTrade,
    portfolio: state.portfolio,
    stock,
  })
})

// ==================== AUNTY AI ROAST API ====================
app.get('/api/aunty', (_req, res) => {
  res.json(loadDB().aunty)
})

app.patch('/api/aunty/mood', (req, res) => {
  const state = loadDB()
  const mood = Math.min(100, Math.max(20, Number(req.body?.mood) || 60))
  state.aunty.mood = mood
  saveDB()
  res.json({ mood: state.aunty.mood })
})

app.post('/api/aunty/roast', (req, res) => {
  const state = loadDB()
  const message = String(req.body?.message || '').trim().slice(0, 140)
  const spice = ['mild', 'spicy', 'extra'].includes(req.body?.spice) ? req.body.spice : 'spicy'
  const lower = message.toLowerCase()

  const matched = AUNTY_KEYWORD_ROASTS.find((entry) =>
    entry.keys.some((k) => lower.includes(k)),
  )

  let reply
  if (matched) {
    reply = matched.reply
  } else {
    const pool = AUNTY_ROASTS[spice]
    reply = pool[Math.floor(Math.random() * pool.length)]
  }
  if (message && !matched) {
    reply = `“${message}”? ${reply}`
  }

  state.aunty.roastCount += 1
  if (spice === 'extra') {
    state.aunty.mood = Math.min(100, state.aunty.mood + 3)
  }
  const entry = {
    id: Date.now(),
    spice,
    query: message || `(${spice} roast)`,
    reply,
    at: new Date().toISOString(),
  }
  state.aunty.roastHistory = [entry, ...state.aunty.roastHistory].slice(0, 10)
  saveDB()
  res.json({
    entry,
    reply,
    roastCount: state.aunty.roastCount,
    roastHistory: state.aunty.roastHistory,
    mood: state.aunty.mood,
  })
})

// Native macOS Lekha (hi_IN) Hindi Aunty TTS endpoint (returns real AAC .m4a audio!)
app.post('/api/aunty/speak', (req, res) => {
  if (process.platform !== 'darwin') {
    return res.status(501).json({ error: 'Native Lekha TTS is macOS only; use browser speechSynthesis.' })
  }
  const text = String(req.body?.text || '').trim().slice(0, 420)
  const spice = ['mild', 'spicy', 'extra'].includes(req.body?.spice) ? req.body.spice : 'spicy'
  if (!text) return res.status(400).json({ error: 'Text required' })

  const rate = spice === 'extra' ? 205 : spice === 'spicy' ? 182 : 162
  const id = crypto.randomBytes(6).toString('hex')
  const aiffPath = path.join(os.tmpdir(), `qk_aunty_${id}.aiff`)
  const m4aPath = path.join(os.tmpdir(), `qk_aunty_${id}.m4a`)

  const cleanup = () => {
    try { fs.unlinkSync(aiffPath) } catch { /* ignore */ }
    try { fs.unlinkSync(m4aPath) } catch { /* ignore */ }
  }

  execFile('say', ['-v', 'Lekha', '-r', String(rate), '-o', aiffPath, text], { timeout: 10000 }, (err) => {
    if (err) {
      cleanup()
      return res.status(500).json({ error: 'Lekha TTS unavailable' })
    }
    execFile('afconvert', ['-f', 'm4af', '-d', 'aac', aiffPath, m4aPath], { timeout: 10000 }, (err2) => {
      if (err2 || !fs.existsSync(m4aPath)) {
        cleanup()
        return res.status(500).json({ error: 'Audio convert failed' })
      }
      const stat = fs.statSync(m4aPath)
      // If sandbox produced an empty/silent stub (<2KB), tell client to use browser speechSynthesis
      if (stat.size < 2048) {
        cleanup()
        return res.status(503).json({ error: 'Silent audio stub (fallback to browser Lekha)' })
      }
      res.setHeader('Content-Type', 'audio/mp4')
      res.setHeader('Cache-Control', 'no-store')
      const stream = fs.createReadStream(m4aPath)
      stream.on('close', cleanup)
      stream.on('error', () => {
        cleanup()
        if (!res.headersSent) res.status(500).end()
      })
      stream.pipe(res)
    })
  })
})

// ==================== BISCUITS API ====================
app.post('/api/biscuits/eat', (_req, res) => {
  const state = loadDB()
  if (state.biscuits <= 0) {
    return res.status(409).json({ error: 'Biscuit khatam!', biscuits: 0 })
  }
  state.biscuits -= 1
  state.stats.totalBiscuitsEaten += 1
  saveDB()
  res.json({ biscuits: state.biscuits, stats: state.stats })
})

app.post('/api/biscuits/refill', (_req, res) => {
  const state = loadDB()
  state.biscuits = 3
  saveDB()
  res.json({ biscuits: state.biscuits })
})

// ==================== RULES & CREW API ====================
app.post('/api/rules/:id/sign', (req, res) => {
  const state = loadDB()
  const id = String(req.params.id)
  state.signedRules[id] = true
  saveDB()
  res.json({ signedRules: state.signedRules })
})

app.post('/api/crew/:id/clap', (req, res) => {
  const state = loadDB()
  const id = String(req.params.id)
  if (!(id in state.crewClaps)) {
    return res.status(404).json({ error: 'Crew member not found' })
  }
  state.crewClaps[id] += 1
  saveDB()
  res.json({ id, claps: state.crewClaps[id], crewClaps: state.crewClaps })
})

// ==================== RECEIPTS API ====================
app.get('/api/receipts', (_req, res) => {
  res.json({ receipts: loadDB().receipts.slice(0, 10) })
})

app.post('/api/receipts', (req, res) => {
  const state = loadDB()
  const buyer = String(req.body?.buyer || 'Anonymous Bhukkad').trim().slice(0, 40)
  const items = Array.isArray(req.body?.items) ? req.body.items : []
  const validItems = items
    .map((it) => ({
      name: String(it.name || '').slice(0, 40),
      qty: Math.max(0, Math.min(99, Number(it.qty) || 0)),
      price: Math.max(0, Number(it.price) || 0),
    }))
    .filter((it) => it.name && it.qty > 0)

  const subTotal = validItems.reduce((sum, i) => sum + i.qty * i.price, 0)
  const feesTotal = FUNNY_FEES.reduce((sum, f) => sum + f.amt, 0)
  const total = Math.max(0, subTotal + feesTotal)
  const billNo = `QK-${state.nextBillNum++}`

  const receipt = {
    billNo,
    buyer: buyer || 'Anonymous Bhukkad',
    items: validItems,
    fees: FUNNY_FEES,
    subTotal,
    total,
    at: new Date().toISOString(),
  }
  state.receipts = [receipt, ...state.receipts].slice(0, 20)
  state.stats.totalReceiptsPrinted += 1
  saveDB()
  res.status(201).json({ receipt, recentReceipts: state.receipts.slice(0, 5) })
})

// ==================== GAME LEADERBOARD API ====================
app.get('/api/game/leaderboard', (_req, res) => {
  const state = loadDB()
  res.json({
    leaderboard: state.leaderboard.slice(0, 5),
    highScore: state.leaderboard[0]?.score || 120,
  })
})

app.post('/api/game/score', (req, res) => {
  const state = loadDB()
  const name = String(req.body?.name || 'Anonymous Bhukkad').trim().slice(0, 28) || 'Anonymous Bhukkad'
  const score = Math.max(0, Math.min(9999, Math.round(Number(req.body?.score) || 0)))
  const entry = { id: Date.now(), name, score, at: new Date().toISOString() }
  state.leaderboard = [...state.leaderboard, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
  saveDB()
  res.status(201).json({
    entry,
    isHighScore: state.leaderboard[0]?.id === entry.id,
    leaderboard: state.leaderboard.slice(0, 5),
    highScore: state.leaderboard[0]?.score || score,
  })
})

// ==================== SERVE BUILT FRONTEND IN PROD ====================
const distDir = path.join(__dirname, '..', 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' })
})

app.listen(PORT, () => {
  console.log(`🥟 QueueKiller Backend API running at http://localhost:${PORT}`)
})
