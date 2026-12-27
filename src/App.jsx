import { useState, useEffect, useCallback } from 'react'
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
import { HungerMeter } from './components/HungerMeter'
import { AuntyAI } from './components/AuntyAI'
import { ReceiptPrinter } from './components/ReceiptPrinter'
import { MenuBoard } from './components/MenuBoard'
import { RulesBoard } from './components/RulesBoard'
import { CrewCredits } from './components/CrewCredits'
import { StaffConsole } from './components/StaffConsole'
import { ScallopDivider } from './components/Decorations'
import { useScrollReveal } from './lib/useReveal'
import { setMuted, playPop, playFanfare } from './lib/sound'

const RAIN_ITEMS = ['🥟', '☕', '🍪', '🌶️', '🩴', '🍜', '🍋']

export default function App() {
  useScrollReveal()

  const [queue, setQueue] = useState(INITIAL_QUEUE_PEOPLE)
  const [nextTokenNum, setNextTokenNum] = useState(22)
  const [userToken, setUserToken] = useState(null)
  const [menu, setMenu] = useState(INITIAL_MENU)
  const [auntyMood, setAuntyMood] = useState(64)

  const [sfxOn, setSfxOn] = useState(true)
  const [chaos, setChaos] = useState(false)
  const [staffOpen, setStaffOpen] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [chappalKey, setChappalKey] = useState(0)
  const [toast, setToast] = useState(null)
  const [particles, setParticles] = useState([])
  const [scrollPct, setScrollPct] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setScrollPct(h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const showToast = useCallback((msg) => {
    setToast({ msg, id: Date.now() })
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

  const handleCallNext = () => {
    setQueue((prev) => {
      if (prev.length === 0) return prev
      const done = prev[0]
      if (done.token === userToken) {
        setUserToken(null)
        playFanfare()
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
        showToast(`🎉 TOKEN #${done.token}! Tera number aa gaya! Bhaag ke samosa le!`)
      } else {
        showToast(`🔔 Token #${done.token} (${done.name}) served! Agla aao!`)
      }
      const rest = prev.slice(1)
      if (rest.length < 3) {
        const extra = {
          token: nextTokenNum,
          name: RANDOM_STUDENT_NAMES[Math.floor(Math.random() * RANDOM_STUDENT_NAMES.length)],
          status: 'waiting',
          line: RANDOM_QUEUE_THOUGHTS[Math.floor(Math.random() * RANDOM_QUEUE_THOUGHTS.length)],
          emoji: RANDOM_EMOJIS[Math.floor(Math.random() * RANDOM_EMOJIS.length)],
        }
        setNextTokenNum((n) => n + 1)
        return [...rest, extra]
      }
      return rest
    })
  }

  const handleJoinQueue = (name) => {
    const t = nextTokenNum
    setQueue((prev) => [
      ...prev,
      { token: t, name, status: 'waiting', line: 'Bhookh level extreme!', emoji: '🙋' },
    ])
    setNextTokenNum((n) => n + 1)
    setUserToken(t)
    showToast(`🎫 Token #${t} issued to ${name}! Line mein khade rehna.`)
  }

  const handleCancelToken = () => {
    playPop(220)
    setQueue((prev) => prev.filter((p) => p.token !== userToken))
    setUserToken(null)
    showToast('😭 Line chhod di? Ab canteen ke bahar se samosa soongh!')
  }

  const handleAddRush = (count = 3) => {
    const additions = Array.from({ length: count }).map((_, i) => ({
      token: nextTokenNum + i,
      name: RANDOM_STUDENT_NAMES[(nextTokenNum + i) % RANDOM_STUDENT_NAMES.length],
      status: 'waiting',
      line: RANDOM_QUEUE_THOUGHTS[Math.floor(Math.random() * RANDOM_QUEUE_THOUGHTS.length)],
      emoji: RANDOM_EMOJIS[Math.floor(Math.random() * RANDOM_EMOJIS.length)],
    }))
    setQueue((prev) => [...prev, ...additions])
    setNextTokenNum((n) => n + count)
    setAuntyMood((m) => Math.min(100, m + count * 2))
    showToast(`🚨 RUSH ALERT! +${count} bhookhe students line mein ghus gaye!`)
  }

  const handleToggleItemStatus = (id) => {
    const cycle = { hot: 'low', low: 'sold', sold: 'hot' }
    setMenu((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        const nextStatus = cycle[m.status]
        return { ...m, status: nextStatus, qty: nextStatus === 'sold' ? 0 : nextStatus === 'low' ? 2 : 14 }
      }),
    )
  }

  const handleSellOutAll = () => {
    setMenu((prev) => prev.map((m) => ({ ...m, status: 'sold', qty: 0 })))
    setAuntyMood(95)
    triggerShake()
    showToast('💀 LUNCH OVER! Sab SOLD OUT. Ab ghar jao beta!')
  }

  const handleResetMenu = () => {
    setMenu(INITIAL_MENU)
    setAuntyMood(58)
    showToast('🥟 Fresh tray out! Sab garam garam ready hai!')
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
      {/* Gliding Samosa Scroll Progress Bar */}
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
      />

      <main>
        <HeroQueue
          queue={queue}
          onCallNext={handleCallNext}
          onJoinQueue={handleJoinQueue}
          onAddRush={handleAddRush}
          userToken={userToken}
          onCancelToken={handleCancelToken}
          onTriggerChappal={triggerChappal}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <StatsStrip />

        <StockExchange
          auntyMood={auntyMood}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <SamosaGame
          onShowToast={showToast}
          onShake={triggerShake}
        />

        <HungerMeter
          queueLength={queue.length}
          onShake={triggerShake}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <ScallopDivider topColor="#241207" bottomColor="#fffdf8" />

        <AuntyAI
          onTriggerChappal={triggerChappal}
          onShake={triggerShake}
          onBurst={spawnBurst}
        />

        <ReceiptPrinter onShowToast={showToast} />

        <MenuBoard
          menu={menu}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <RulesBoard
          onTriggerChappal={triggerChappal}
          onShowToast={showToast}
          onBurst={spawnBurst}
        />

        <CrewCredits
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
              Ek hackathon mein banaya, bhookhe logon dwara. Jokes free hain, samosa ₹15 ka, Aunty ki daant priceless.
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
        onAddRush={handleAddRush}
        onSellOutAll={handleSellOutAll}
        onResetMenu={handleResetMenu}
        auntyMood={auntyMood}
        onSetAuntyMood={setAuntyMood}
      />
    </div>
  )
}
