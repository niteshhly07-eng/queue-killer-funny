import { useState, useEffect } from 'react'
import { Flame, Send, MessageSquareQuote } from 'lucide-react'
import { AUNTY_QUICK_EXCUSES, AUNTY_ROASTS, AUNTY_KEYWORD_ROASTS } from '../data/canteenData'
import { TextSticker } from './Stickers'
import { playBoom, playPop } from '../lib/sound'

const SPICE_CONFIG = {
  mild: { label: 'Mild', sub: 'Pyar se', color: '#227a48', stamp: 'JUDGED', imgClass: 'aunty-mild', meter: 32 },
  spicy: { label: 'Spicy', sub: 'Thoda mirchi', color: '#f05414', stamp: 'ROASTED', imgClass: 'aunty-spicy', meter: 68 },
  extra: { label: 'Extra spicy', sub: 'Chappal alert', color: '#cf2e1a', stamp: 'BLOCKED!', imgClass: 'aunty-extra', meter: 100 },
}

export function AuntyAI({ onTriggerChappal, onShake, onBurst }) {
  const [spice, setSpice] = useState('spicy')
  const [input, setInput] = useState('')
  const [fullReply, setFullReply] = useState(
    'Bolo beta, aaj kaunsa bahana laye ho? “Friend aa raha hai” ya “2 min mein class hai”?',
  )
  const [shownReply, setShownReply] = useState('')
  const [stampKey, setStampKey] = useState(0)
  const [roastCount, setRoastCount] = useState(42)
  const [isRoasting, setIsRoasting] = useState(false)

  useEffect(() => {
    setShownReply('')
    let i = 0
    const timer = setInterval(() => {
      i++
      setShownReply(fullReply.slice(0, i))
      if (i >= fullReply.length) clearInterval(timer)
    }, 15)
    return () => clearInterval(timer)
  }, [fullReply])

  const triggerRoast = (queryText = '', chosenSpice = spice, e = null) => {
    setIsRoasting(true)
    const lower = queryText.toLowerCase()
    const matched = AUNTY_KEYWORD_ROASTS.find((entry) =>
      entry.keys.some((k) => lower.includes(k)),
    )

    let nextLine
    if (matched) {
      nextLine = matched.reply
    } else {
      const pool = AUNTY_ROASTS[chosenSpice]
      nextLine = pool[Math.floor(Math.random() * pool.length)]
    }

    if (queryText.trim() && !matched) {
      nextLine = `“${queryText.trim()}”? ${nextLine}`
    }

    if (chosenSpice === 'extra') {
      playBoom()
      onShake()
      onTriggerChappal()
      if (e) onBurst(e.clientX, e.clientY, ['🔥', '🩴', '💀', '🌶️'])
    } else {
      playPop(chosenSpice === 'spicy' ? 320 : 520)
      if (e) onBurst(e.clientX, e.clientY, ['🌶️', '👵', '😂'])
    }

    setFullReply(nextLine)
    setStampKey((k) => k + 1)
    setRoastCount((c) => c + 1)
    setTimeout(() => setIsRoasting(false), 620)
  }

  const cfg = SPICE_CONFIG[spice]

  return (
    <section id="aunty" aria-labelledby="aunty-heading" className="section-pad" style={{ background: '#fffdf8', overflow: 'hidden' }}>
      <div className="container reveal">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 38 }}>
          <div>
            <span className="eyebrow-pill" style={{ background: '#ffe3d4' }}>
              <MessageSquareQuote size={14} /> Aunty AI · live roast
            </span>
            <h2 id="aunty-heading" className="section-heading">
              Canteen aunty se roast khilao.
            </h2>
            <p className="section-sub">
              Unhe line dikhti hai, tumhara token dikhta hai, aur unke paas <em>unfiltered opinions</em> hain.
              Spice level chuno ya apna naam/bahana likh ke dekho!
            </p>
          </div>
          <TextSticker
            text={`${roastCount} Students Rula Diye`}
            sub="Aaj ka record 🔥"
            bg="#cf2e1a"
            rotate="4deg"
          />
        </div>

        <div className="aunty-grid">
          {/* PORTRAIT WITH SPINNING SUNBURST */}
          <div style={{ position: 'relative' }}>
            <div className="aunty-sunburst" aria-hidden="true" />
            <div
              className="aunty-portrait-frame"
              style={{
                borderColor: cfg.color,
                boxShadow: `0 12px 0 0 ${cfg.color}, 0 0 ${spice === 'extra' ? '44px' : '18px'} ${cfg.color}55`,
                transition: 'all 0.25s ease',
              }}
            >
              <img
                src="/images/aunty.webp"
                alt="Iconic Canteen Aunty holding a giant steel ladle"
                className={`aunty-img ${isRoasting ? 'aunty-extra' : cfg.imgClass}`}
              />
              <div
                key={stampKey}
                className="stamp-badge stamp-slam"
                style={{
                  position: 'absolute',
                  top: -18,
                  left: -14,
                  fontSize: 16,
                  borderColor: cfg.color,
                  color: cfg.color,
                  zIndex: 12,
                }}
              >
                {cfg.stamp}
              </div>

              {/* Mood Thermometer */}
              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 900, marginBottom: 5 }}>
                  <span>{spice === 'extra' ? '😡 CHAPPAL ARMED' : spice === 'spicy' ? '😏 JUDGE MODE' : '🙂 THODI SHAANT'}</span>
                  <span style={{ color: cfg.color }}>Ladle Rage {cfg.meter}%</span>
                </div>
                <div style={{ height: 10, borderRadius: 99, background: '#f2e0c6', border: '2px solid var(--fg)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${cfg.meter}%`,
                      height: '100%',
                      background: cfg.color,
                      transition: 'width 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CONTROLS & SPEECH */}
          <div>
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--muted-fg)', marginBottom: 9 }}>
                Spice Level Chuno:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {Object.entries(SPICE_CONFIG).map(([key, item]) => {
                  const active = spice === key
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setSpice(key)
                        playPop(key === 'extra' ? 240 : key === 'spicy' ? 380 : 560)
                      }}
                      className="comic-btn"
                      style={{
                        background: active ? item.color : 'var(--bg)',
                        color: active ? '#fff9f0' : 'var(--fg)',
                        padding: '10px 18px',
                        fontSize: 14,
                        transform: active ? 'scale(1.06) rotate(-1.5deg)' : 'none',
                      }}
                    >
                      <Flame size={16} />
                      <span>{item.label}</span>
                      <span style={{ fontSize: 11, opacity: 0.85 }}>({item.sub})</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div
              className="speech-bubble"
              style={{
                borderColor: cfg.color,
                boxShadow: `0 9px 0 0 ${cfg.color}`,
                marginBottom: 18,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: cfg.color, marginBottom: 6 }}>
                  Aunty Bol Rahi Hain:
                </div>
                <div style={{ color: 'var(--fg)' }}>
                  {shownReply}
                  <span style={{ color: cfg.color, fontWeight: 900 }}>▌</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {AUNTY_QUICK_EXCUSES.map((excuse) => (
                <button
                  key={excuse}
                  onClick={(e) => triggerRoast(excuse, spice, e)}
                  className="icon-pill"
                  style={{ fontSize: 12.5, padding: '8px 13px', background: 'var(--secondary)' }}
                >
                  “{excuse}”
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                triggerRoast(input, spice, { clientX: window.innerWidth / 2, clientY: 400 })
                setInput('')
              }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Apna naam, excuse ya judge ka sawaal likho..."
                style={{
                  flex: 1,
                  minWidth: 220,
                  padding: '14px 18px',
                  borderRadius: 16,
                  border: '3px solid var(--fg)',
                  background: 'var(--bg)',
                  fontSize: 15,
                  fontWeight: 700,
                  outline: 'none',
                  boxShadow: 'inset 0 2px 6px rgba(36,18,7,0.08)',
                }}
              />
              <button
                type="submit"
                className="comic-btn"
                style={{ background: cfg.color, fontSize: 15, padding: '14px 24px' }}
              >
                <Send size={16} /> Aunty, Roast Karo!
              </button>
            </form>

            <p style={{ fontSize: 12.5, color: 'var(--muted-fg)', marginTop: 12, fontWeight: 700 }}>
              Tip: Type <strong>&ldquo;Nitesh&rdquo;</strong>, <strong>&ldquo;Shishu&rdquo;</strong>, <strong>&ldquo;Karan&rdquo;</strong>, <strong>&ldquo;Suhani&rdquo;</strong>, ya <strong>&ldquo;judges&rdquo;</strong> 😉
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
