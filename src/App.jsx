import { useState, useEffect, useCallback, useRef } from 'react'
import { Ticket } from 'lucide-react'
import confetti from 'canvas-confetti'
import {
  INITIAL_QUEUE_PEOPLE,
  INITIAL_MENU,
  MEME_TOASTS,
  RANDOM_STUDENT_NAMES,
  RANDOM_QUEUE_THOUGHTS,
  RANDOM_EMOJIS,
} from './data/canteenData'
import { Header } from './components/Header'
import { HeroQueue } from './components/HeroQueue'
import { StatsStrip } from './components/StatsStrip'
import { StockExchange } from './components/StockExchange'
import { SamosaGame } from './components/SamosaGame'
import { ChaosZone } from './components/ChaosZone'
import { HungerMeter } from './components/HungerMeter'
import { AuntyAI } from './components/AuntyAI'
import { ReceiptPrinter } from './components/ReceiptPrinter'
import { MenuBoard } from './components/MenuBoard'
import { RulesBoard } from './components/RulesBoard'
import { CrewCredits } from './components/CrewCredits'
import { StaffConsole } from './components/StaffConsole'
import { AuthModal } from './components/AuthModal'
import { ScallopDivider } from './components/Decorations'
import { useScrollReveal } from './lib/useReveal'
import { setMuted, playPop, playFanfare, playBuzzer, playBoom } from './lib/sound'
import { speakAsAunty } from './lib/voice'
import { api, getAuthToken, setAuthToken } from './lib/api'

const RAIN_ITEMS = ['🥟', '☕', '🍪', '🌶️', '🩴', '🍜', '🍋']

const CLICK_DRAMAS = [
  { msg: '😭 HAIN?! Click kaiku maara? Mera poora button ro pada!', sfx: 'buzzer', shake: false, voice: 'अरे मियां, काइकू दबाया? मेरा बटन रो पड़ा!' },
  { msg: '🚨 PANIC! Kisi ne screen chhoo di! Aunty ko bulao jaldi!', sfx: 'boom', shake: true, voice: 'बचाओ! किसी ने स्क्रीन छू दी, आंटी को बुलाओ!' },
  { msg: '🔥 Itti jor se mouse kaa ko daba ra? Keyboard se ladai hui kya?', sfx: 'pop', shake: false, voice: 'इत्ती ज़ोर से काइकू दबा रा? कीबोर्ड से लड़ाई हुई क्या?' },
  { msg: '💔 Ohho! Dil toot gaya click se… 1 garam samosa khila ke manao.', sfx: 'buzzer', shake: false, voice: 'दिल टूट गया मियां, एक गरम समोसा खिला के मनाओ!' },
  { msg: '🩴 ALERT! Faltu click detected — chappal trajectory locked!', sfx: 'boom', shake: true, chappal: true, voice: 'फालतू क्लिक पकड़ा गया भिया, चप्पल तैयार है!' },
]

const TYPE_DRAMAS = [
  '😱 OMG type kar ra hai! Spelling check kar lena miya!',
  '🏃 Itta tez type? NASA se chhutti leke aaya kya?',
  '👀 Dekh ra hoon main kya likh ra hai… Aunty ko bata doon?',
  '😭 Backspace maar le bhai jaan, kuch toh gadbad hai!',
]

export default function App() {
  useScrollReveal()

  const [apiOnline, setApiOnline] = useState(false)
  const [user, setUser] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [logoutTries, setLogoutTries] = useState(0)
  const [queue, setQueue] = useState(INITIAL_QUEUE_PEOPLE)
  const [nextTokenNum, setNextTokenNum] = useState(22)
  const [userToken, setUserToken] = useState(null)
  const [menu, setMenu] = useState(INITIAL_MENU)
  const [stocks, setStocks] = useState(null)
  const [portfolio, setPortfolio] = useState(null)
  const [auntyData, setAuntyData] = useState({ mood: 64, roastCount: 42, roastHistory: [] })
  const [biscuits, setBiscuits] = useState(3)
  const [signedRules, setSignedRules] = useState({})
  const [crewClaps, setCrewClaps] = useState({})
  const [receipts, setReceipts] = useState([])
  const [leaderboard, setLeaderboard] = useState([])

  const [sfxOn, setSfxOn] = useState(true)
  const [chaos, setChaos] = useState(false)
  const [dramaMode, setDramaMode] = useState(false)
  const [dramaCount, setDramaCount] = useState(0)
  const lastDramaRef = useRef(0)
  const [currency, setCurrency] = useState('samosa')
  const [staffOpen, setStaffOpen] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [chappalKey, setChappalKey] = useState(0)
  const [toast, setToast] = useState(null)
  const [particles, setParticles] = useState([])
  const [scrollPct, setScrollPct] = useState(0)

  const auntyMood = auntyData.mood

  const showToast = useCallback((msg) => {
    setToast({ msg, id: Date.now() })
  }, [])

  // Hydrate initial full-stack state from Express backend API
  useEffect(() => {
    api
      .getState()
      .then((data) => {
        setApiOnline(true)
        if (data.queue) setQueue(data.queue)
        if (data.nextTokenNum) setNextTokenNum(data.nextTokenNum)
        if (data.menu) setMenu(data.menu)
        if (data.stocks) setStocks(data.stocks)
        if (data.portfolio) setPortfolio(data.portfolio)
        if (data.aunty) setAuntyData(data.aunty)
        if (typeof data.biscuits === 'number') setBiscuits(data.biscuits)
        if (data.signedRules) setSignedRules(data.signedRules)
        if (data.crewClaps) setCrewClaps(data.crewClaps)
        if (data.receipts) setReceipts(data.receipts)
        if (data.leaderboard) setLeaderboard(data.leaderboard)
      })
      .catch(() => {
        setApiOnline(false)
      })

    if (getAuthToken()) {
      api
        .me()
        .then((res) => {
          setUser(res.user)
          if (res.user?.activeToken) setUserToken(res.user.activeToken)
        })
        .catch(() => setAuthToken(''))
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setScrollPct(h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    const interval = setInterval(() => {
      if (chaos || Math.random() > 0.45) {
        const msg = MEME_TOASTS[Math.floor(Math.random() * MEME_TOASTS.length)]
        showToast(msg)
      }
    }, chaos ? 5500 : 12000)
    return () => clearInterval(interval)
  }, [chaos, showToast])

  const triggerShake = useCallback(() => {
    setShaking(true)
    setTimeout(() => setShaking(false), 480)
  }, [])

  const triggerChappal = useCallback(() => {
    setChappalKey((k) => k + 1)
  }, [])

  const triggerDramaReaction = useCallback(
    (x, y, forceVoice = false) => {
      const d = CLICK_DRAMAS[Math.floor(Math.random() * CLICK_DRAMAS.length)]
      setDramaCount((c) => c + 1)
      if (d.sfx === 'boom') playBoom()
      else if (d.sfx === 'buzzer') playBuzzer()
      else playPop(320 + Math.random() * 280)
      if (d.shake) triggerShake()
      if (d.chappal) triggerChappal()
      showToast(d.msg)
      if (forceVoice || Math.random() > 0.55) {
        speakAsAunty(d.voice, d.shake ? 'extra' : 'spicy')
      }
      if (x && y) {
        const idBase = Date.now() + Math.random()
        const emojis = ['😭', '🚨', '💥', '🩴', '😱']
        const created = Array.from({ length: 6 }).map((_, i) => ({
          id: `${idBase}-${i}`,
          x,
          y,
          dx: (Math.random() - 0.5) * 140,
          dy: -40 - Math.random() * 70,
          dr: `${(Math.random() - 0.5) * 280}deg`,
          emoji: emojis[i % emojis.length],
        }))
        setParticles((prev) => [...prev.slice(-24), ...created])
        setTimeout(() => {
          setParticles((prev) => prev.filter((p) => !created.some((c) => c.id === p.id)))
        }, 900)
      }
    },
    [showToast, triggerShake, triggerChappal],
  )

  // Global Dramatic Overreaction listener (only active when dramaMode === true)
  useEffect(() => {
    if (!dramaMode) return
    const onClick = (e) => {
      const now = Date.now()
      if (now - lastDramaRef.current < 1400) return
      lastDramaRef.current = now
      triggerDramaReaction(e.clientX, e.clientY, false)
    }
    const onKey = (e) => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') return
      const now = Date.now()
      if (now - lastDramaRef.current < 2400) return
      lastDramaRef.current = now
      playPop(460)
      setDramaCount((c) => c + 1)
      showToast(TYPE_DRAMAS[Math.floor(Math.random() * TYPE_DRAMAS.length)])
    }
    window.addEventListener('click', onClick)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [dramaMode, triggerDramaReaction, showToast])

  const spawnBurst = useCallback((x, y, emojis = ['🥟', '🔥', '✨']) => {
    const idBase = Date.now() + Math.random()
    const created = Array.from({ length: 8 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4
      const dist = 60 + Math.random() * 75
      return {
        id: `${idBase}-${i}`,
        x: x || window.innerWidth / 2,
        y: y || window.innerHeight / 2,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 20,
        dr: `${(Math.random() - 0.5) * 320}deg`,
        emoji: emojis[i % emojis.length],
      }
    })
    setParticles((prev) => [...prev.slice(-24), ...created])
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !created.some((c) => c.id === p.id)))
    }, 950)
  }, [])

  const handleToggleSfx = () => {
    const next = !sfxOn
    setSfxOn(next)
    setMuted(!next)
    if (next) playPop(520)
    showToast(next ? '🔊 Sound FX ON! Sunne ke liye ready.' : '🔇 Muted! Library mode activated.')
  }

  const handleToggleChaos = () => {
    const next = !chaos
    setChaos(next)
    if (next) {
      playFanfare()
      triggerShake()
      confetti({
        particleCount: 110,
        spread: 90,
        origin: { y: 0.2 },
        colors: ['#f05414', '#ffbe26', '#227a48', '#cf2e1a'],
      })
      showToast('🤪 FULL PAGAL MODE ACTIVATED! Sab kuch hilne laga!')
    } else {
      playPop(340)
      showToast('😌 Normal mode wapas. Aunty ne saans li.')
    }
  }

  const handleCallNext = async () => {
    try {
      const data = await api.callNext()
      setQueue(data.queue)
      if (data.nextTokenNum) setNextTokenNum(data.nextTokenNum)
      if (data.served) {
        if (data.served.token === userToken) {
          setUserToken(null)
          playFanfare()
          confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
          showToast(`🎉 TOKEN #${data.served.token}! Tera number aa gaya! Bhaag ke samosa le!`)
        } else {
          showToast(`🔔 Token #${data.served.token} (${data.served.name}) served! Agla aao!`)
        }
      }
    } catch {
      setQueue((prev) => prev.slice(1))
    }
  }

  const handleJoinQueue = async () => {
    try {
      const data = await api.joinQueue()
      setQueue(data.queue)
      setNextTokenNum(data.nextTokenNum)
      setUserToken(data.person.token)
      if (data.user) setUser(data.user)
      showToast(`🎫 Verified Token #${data.person.token} booked for ${data.person.name}!`)
      return true
    } catch (err) {
      playBuzzer()
      if (err.code === 'AUTH_REQUIRED' || err.status === 401) {
        setAuthOpen(true)
      }
      showToast(err.message || 'Booking failed!')
      return false
    }
  }

  const handleAuthSuccess = (loggedUser) => {
    setUser(loggedUser)
    setUserToken(loggedUser.activeToken || null)
    showToast(`🎓 Welcome ${loggedUser.name} (${loggedUser.rollNo})! Ab real token book karo!`)
  }

  const handleLogout = async () => {
    // Reverse Logic: refuse to let user leave on the first 2 clicks!
    if (logoutTries < 2) {
      const next = logoutTries + 1
      setLogoutTries(next)
      if (next === 1) {
        playFanfare()
        confetti({ particleCount: 90, spread: 70, origin: { x: 0.85, y: 0.1 } })
        showToast('🚪 Kundi lag gayi miya! Bina chai piye kidhar chal diye? (1/3)')
        speakAsAunty('बिना चाय पिए किधर चल दिए मियां? कुंडी लग गई है अभी!', 'mild')
      } else {
        playBoom()
        triggerShake()
        triggerChappal()
        showToast('🩴 Aunty ne chappal utha li! Himmat ho toh ek baar aur dabao (2/3)')
        speakAsAunty('आंटी ने चप्पल उठा ली भिया, हिम्मत हो तो एक बार और दबा के दिखाओ!', 'spicy')
      }
      return
    }

    setLogoutTries(0)
    try {
      await api.logout()
    } catch {
      // ignore offline
    }
    setAuthToken('')
    setUser(null)
    setUserToken(null)
    showToast('👋 Finally chhoot gaye! Wapas bhookh lage toh aa jana.')
  }

  const handleMarkNoShow = async () => {
    try {
      const data = await api.markNoShow()
      setQueue(data.queue)
      if (data.nextTokenNum) setNextTokenNum(data.nextTokenNum)
      setAuntyData((prev) => ({ ...prev, mood: data.auntyMood }))
      if (data.skipped?.token === userToken) setUserToken(null)
      if (data.strikeInfo) {
        if (user && data.strikeInfo.rollNo === user.rollNo) {
          setUser((u) =>
            u ? { ...u, strikes: data.strikeInfo.strikes, activeToken: null } : u,
          )
        }
        showToast(
          data.strikeInfo.banned
            ? `🚫 ${data.strikeInfo.name} BANNED 30 min (2 No-Show strikes)!`
            : `⚠️ No-Show! ${data.strikeInfo.name} ko Strike #${data.strikeInfo.strikes}/2 mila.`,
        )
      } else if (data.skipped) {
        showToast(`⏭️ Token #${data.skipped.token} (${data.skipped.name}) marked No-Show & skipped!`)
      }
    } catch {
      showToast('No-show update failed!')
    }
  }

  const handleCancelToken = async () => {
    playPop(220)
    const token = userToken
    setUserToken(null)
    try {
      const data = await api.cancelToken(token)
      setQueue(data.queue)
      if (data.user) setUser(data.user)
    } catch (err) {
      showToast(err.message || 'Cancel failed!')
      return
    }
    showToast('😭 Line chhod di? 30s anti-spam cooldown start!')
  }

  const handleAddRush = async (count = 3) => {
    try {
      const data = await api.addRush(count)
      setQueue(data.queue)
      setNextTokenNum(data.nextTokenNum)
      setAuntyData((prev) => ({ ...prev, mood: data.auntyMood }))
    } catch {
      const additions = Array.from({ length: count }).map((_, i) => ({
        token: nextTokenNum + i,
        name: RANDOM_STUDENT_NAMES[(nextTokenNum + i) % RANDOM_STUDENT_NAMES.length],
        status: 'waiting',
        line: RANDOM_QUEUE_THOUGHTS[Math.floor(Math.random() * RANDOM_QUEUE_THOUGHTS.length)],
        emoji: RANDOM_EMOJIS[Math.floor(Math.random() * RANDOM_EMOJIS.length)],
      }))
      setQueue((prev) => [...prev, ...additions])
      setNextTokenNum((n) => n + count)
    }
    showToast(`🚨 RUSH ALERT! +${count} bhookhe students line mein ghus gaye!`)
  }

  const handleVipAttempt = async () => {
    try {
      const data = await api.logVipAttempt()
      setAuntyData((prev) => ({ ...prev, mood: data.auntyMood }))
    } catch {
      // ignore offline
    }
  }

  const handleToggleItemStatus = async (id) => {
    try {
      const data = await api.toggleMenuItem(id)
      setMenu(data.menu)
    } catch {
      const cycle = { hot: 'low', low: 'sold', sold: 'hot' }
      setMenu((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, status: cycle[m.status], qty: cycle[m.status] === 'sold' ? 0 : cycle[m.status] === 'low' ? 2 : 14 }
            : m,
        ),
      )
    }
  }

  const handleDibsItem = async (item) => {
    try {
      const data = await api.dibsMenuItem(item.id)
      setMenu(data.menu)
      showToast(`✋ Dibs! "${item.name}" DB mein saved (${data.item.dibs}). Paisa phir bhi dena padega!`)
    } catch (err) {
      showToast(err.message || `🙅‍♀️ ${item.name} sold out hai!`)
    }
  }

  const handleSellOutAll = async () => {
    try {
      const data = await api.sellOutAll()
      setMenu(data.menu)
      setAuntyData((prev) => ({ ...prev, mood: data.auntyMood }))
    } catch {
      setMenu((prev) => prev.map((m) => ({ ...m, status: 'sold', qty: 0 })))
    }
    triggerShake()
    showToast('💀 LUNCH OVER! Sab SOLD OUT. Ab ghar jao beta!')
  }

  const handleResetMenu = async () => {
    try {
      const data = await api.resetMenu()
      setMenu(data.menu)
      setAuntyData((prev) => ({ ...prev, mood: data.auntyMood }))
    } catch {
      setMenu(INITIAL_MENU)
    }
    showToast('🥟 Fresh tray out! Sab garam garam ready hai!')
  }

  const handleSetAuntyMood = async (mood) => {
    setAuntyData((prev) => ({ ...prev, mood }))
    try {
      await api.setAuntyMood(mood)
    } catch {
      // ignore offline
    }
  }

  const handleEatBiscuit = async () => {
    try {
      const data = await api.eatBiscuit()
      setBiscuits(data.biscuits)
    } catch {
      setBiscuits((b) => Math.max(0, b - 1))
    }
  }

  const handleRefillBiscuits = async () => {
    try {
      const data = await api.refillBiscuits()
      setBiscuits(data.biscuits)
    } catch {
      setBiscuits(3)
    }
    showToast('🙏 Dost ne taras kha ke 3 biscuit de diye!')
  }

  const handleSignRule = async (id) => {
    try {
      const data = await api.signRule(id)
      setSignedRules(data.signedRules)
    } catch {
      setSignedRules((s) => ({ ...s, [id]: true }))
    }
    showToast(`📜 Rule #${id} signed & saved in DB! Good student (+1 chutney point).`)
  }

  const handleClapCrew = async (id) => {
    try {
      const data = await api.clapCrew(id)
      setCrewClaps(data.crewClaps)
    } catch {
      setCrewClaps((c) => ({ ...c, [id]: (c[id] || 0) + 1 }))
    }
  }

  const handleSamosaRain = (e) => {
    playFanfare()
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { x: 0.85, y: 0.85 },
      colors: ['#f05414', '#ffbe26', '#227a48', '#cf2e1a'],
    })
    spawnBurst(e.clientX, e.clientY, ['🥟', '☕', '🍪', '🔥', '😂'])
    showToast('🥟 SAMOSA BOOM! Jokes free hain, samosa ₹15 ka!')
  }

  return (
    <div className={`${chaos ? 'chaos-mode' : ''} ${shaking ? 'screen-shake' : ''}`}>
      <div className="scroll-progress-wrap" aria-hidden="true">
        <div className="scroll-progress-fill" style={{ width: `${scrollPct}%` }}>
          <span className="scroll-progress-samosa">🥟</span>
        </div>
      </div>

      {chaos &&
        Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="rain-item"
            style={{
              left: `${(i * 7.3) % 96}%`,
              animationDuration: `${3.2 + (i % 4) * 1.1}s`,
              animationDelay: `-${i * 0.6}s`,
            }}
          >
            {RAIN_ITEMS[i % RAIN_ITEMS.length]}
          </div>
        ))}

      {chappalKey > 0 && (
        <img
          key={chappalKey}
          src="/images/sticker-chappal.jpg"
          alt="Flying Aunty Chappal"
          className="chappal-projectile"
          style={{ borderRadius: 28, border: '4px solid #241207' }}
        />
      )}

      {particles.map((p) => (
        <div
          key={p.id}
          className="burst-particle"
          style={{ left: p.x, top: p.y, '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--dr': p.dr }}
        >
          {p.emoji}
        </div>
      ))}

      <Header
        sfxOn={sfxOn}
        onToggleSfx={handleToggleSfx}
        chaos={chaos}
        onToggleChaos={handleToggleChaos}
        onOpenStaff={() => setStaffOpen(true)}
        queueLength={queue.length}
        auntyMood={auntyMood}
        apiOnline={apiOnline}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main>
        <HeroQueue
          queue={queue}
          user={user}
          onOpenAuth={() => setAuthOpen(true)}
          onCallNext={handleCallNext}
          onJoinQueue={handleJoinQueue}
          onAddRush={handleAddRush}
          userToken={userToken}
          onCancelToken={handleCancelToken}
          onTriggerChappal={triggerChappal}
          onVipAttempt={handleVipAttempt}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <StatsStrip
          currency={currency}
          onChangeCurrency={(c) => {
            setCurrency(c)
            showToast(
              c === 'samosa'
                ? '🥟 Economy switched to Samosas (1 🥟 = ₹15)!'
                : c === 'chai'
                  ? '☕ Economy switched to Cutting Chai Cups (1 ☕ = ₹12)!'
                  : c === 'att'
                    ? '📚 Economy switched to 75% College Attendance!'
                    : '₹ Back to boring normal Rupees.',
            )
          }}
        />

        <StockExchange
          auntyMood={auntyMood}
          currency={currency}
          initialStocks={stocks}
          initialPortfolio={portfolio}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <SamosaGame
          initialLeaderboard={leaderboard}
          onShowToast={showToast}
          onShake={triggerShake}
        />

        <ChaosZone
          chaos={chaos}
          dramaMode={dramaMode}
          dramaCount={dramaCount}
          onToggleDrama={() => {
            const next = !dramaMode
            setDramaMode(next)
            lastDramaRef.current = Date.now()
            if (next) {
              playFanfare()
              showToast('🎭 DRAMA QUEEN MODE ON! Ab kuch bhi click/type karo!')
            } else {
              playPop(340)
              showToast('😌 Drama shaant! Normal mode wapas.')
            }
          }}
          onTriggerDrama={(e) => {
            lastDramaRef.current = Date.now()
            triggerDramaReaction(e?.clientX || window.innerWidth / 2, e?.clientY || window.innerHeight / 2, true)
          }}
          queueLength={queue.length}
          onEnableChaos={() => setChaos(true)}
          onDisableChaos={() => setChaos(false)}
          onShake={triggerShake}
          onTriggerChappal={triggerChappal}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <HungerMeter
          queueLength={queue.length}
          biscuits={biscuits}
          onEatBiscuit={handleEatBiscuit}
          onRefillBiscuits={handleRefillBiscuits}
          onShake={triggerShake}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <ScallopDivider topColor="#241207" bottomColor="#fffdf8" />

        <AuntyAI
          auntyData={auntyData}
          onAuntyUpdate={setAuntyData}
          onTriggerChappal={triggerChappal}
          onShake={triggerShake}
          onBurst={spawnBurst}
        />

        <ReceiptPrinter
          currency={currency}
          initialReceipts={receipts}
          onShowToast={showToast}
        />

        <MenuBoard
          menu={menu}
          currency={currency}
          onDibs={handleDibsItem}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <RulesBoard
          signedRules={signedRules}
          onSignRule={handleSignRule}
          onTriggerChappal={triggerChappal}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <CrewCredits
          crewClaps={crewClaps}
          onClapCrew={handleClapCrew}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />
      </main>

      <footer
        style={{
          background: '#170a04',
          color: '#fff5e1',
          borderTop: '4px solid var(--turmeric)',
          padding: '44px 0 18px',
          overflow: 'hidden',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22 }}>
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  background: 'var(--primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #fff5e1',
                }}
              >
                <Ticket size={19} color="#fff" />
              </span>
              Queue<span style={{ color: 'var(--primary)' }}>Killer</span>
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 13.5, opacity: 0.72, maxWidth: 420 }}>
              Full-stack hackathon build — React + Vite frontend &amp; Express REST API backend with persistent JSON database.
            </p>
          </div>
          <div style={{ fontSize: 12.5, opacity: 0.74, fontWeight: 700, textAlign: 'right' }}>
            Xplore.exe presents · Grand Theft Logic · 27.12.26 · AIESEC in Bhopal
            <br />
            Crew: Shishu · Nitesh · Karan · Suhani
          </div>
        </div>
        <div className="footer-mega-word" aria-hidden="true">QUEUEKILLER</div>
      </footer>

      <button className="floating-samosa-fab" onClick={handleSamosaRain} title="Confetti + Samosa blast!">
        <span style={{ fontSize: 21 }}>🥟</span> Ek Samosa Udao!
      </button>

      {toast && (
        <div key={toast.id} className="meme-toast" role="status">
          {toast.msg}
        </div>
      )}

      <StaffConsole
        open={staffOpen}
        onClose={() => setStaffOpen(false)}
        menu={menu}
        onToggleItemStatus={handleToggleItemStatus}
        onCallNext={handleCallNext}
        onMarkNoShow={handleMarkNoShow}
        onAddRush={handleAddRush}
        onSellOutAll={handleSellOutAll}
        onResetMenu={handleResetMenu}
        auntyMood={auntyMood}
        onSetAuntyMood={handleSetAuntyMood}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  )
}
