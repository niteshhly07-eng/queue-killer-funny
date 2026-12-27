import { useState, useEffect } from 'react'
import { Flame, Send, MessageSquareQuote, Volume2, VolumeX, Play } from 'lucide-react'
import { AUNTY_QUICK_EXCUSES, AUNTY_ROASTS, AUNTY_KEYWORD_ROASTS } from '../data/canteenData'
import { TextSticker } from './Stickers'
import { playBoom, playPop } from '../lib/sound'
import { api } from '../lib/api'
import {
  speakAsAunty,
  stopSpeaking,
  isVoiceSupported,
  getAvailablePreferredVoices,
  pickHindiAuntyVoice,
} from '../lib/voice'

const SPICE_CONFIG = {
  mild: { label: 'Mild', sub: 'Pyar se', color: '#227a48', stamp: 'JUDGED', imgClass: 'aunty-mild', meter: 32 },
  spicy: { label: 'Spicy', sub: 'Thoda mirchi', color: '#f05414', stamp: 'ROASTED', imgClass: 'aunty-spicy', meter: 68 },
  extra: { label: 'Extra spicy', sub: 'Chappal alert', color: '#cf2e1a', stamp: 'BLOCKED!', imgClass: 'aunty-extra', meter: 100 },
}

export function AuntyAI({ auntyData, onAuntyUpdate, onTriggerChappal, onShake, onBurst }) {
  const [spice, setSpice] = useState('spicy')
  const [input, setInput] = useState('')
  const [fullReply, setFullReply] = useState(
    'Kya miya, aaj kaunsa bahana laaye ho? “Dost aa raha hai” ya “2 min mein class hai”?',
  )
  const [shownReply, setShownReply] = useState('')
  const [stampKey, setStampKey] = useState(0)
  const [isRoasting, setIsRoasting] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState('')
  const [activeVoiceLabel, setActiveVoiceLabel] = useState('')
  const [hasHindiVoice, setHasHindiVoice] = useState(true)
  const roastCount = auntyData?.roastCount ?? 42
  const roastHistory = auntyData?.roastHistory ?? []

  useEffect(() => {
    const syncVoices = () => {
      setVoices(getAvailablePreferredVoices())
      const picked = pickHindiAuntyVoice(selectedVoice)
      setHasHindiVoice(picked.isHindi)
      if (picked.voice) setActiveVoiceLabel(`${picked.voice.name} (${picked.voice.lang})`)
    }
    syncVoices()
    if (isVoiceSupported()) {
      window.speechSynthesis.addEventListener('voiceschanged', syncVoices)
    }
    return () => {
      stopSpeaking()
      if (isVoiceSupported()) {
        window.speechSynthesis.removeEventListener('voiceschanged', syncVoices)
      }
    }
  }, [selectedVoice])

  const speakLine = (line, level = spice) => {
    if (!voiceOn || !isVoiceSupported()) return
    const res = speakAsAunty(line, level, {
      voiceName: selectedVoice,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    })
    if (res.voiceLabel) setActiveVoiceLabel(res.voiceLabel)
  }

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

  const triggerRoast = async (queryText = '', chosenSpice = spice, e = null) => {
    setIsRoasting(true)
    let nextLine

    try {
      const data = await api.roast(queryText, chosenSpice)
      nextLine = data.reply
      if (onAuntyUpdate) {
        onAuntyUpdate({
          mood: data.mood,
          roastCount: data.roastCount,
          roastHistory: data.roastHistory,
        })
      }
    } catch {
      const lower = queryText.toLowerCase()
      const matched = AUNTY_KEYWORD_ROASTS.find((entry) =>
        entry.keys.some((k) => lower.includes(k)),
      )
      if (matched) {
        nextLine = matched.reply
      } else {
        const pool = AUNTY_ROASTS[chosenSpice]
        nextLine = pool[Math.floor(Math.random() * pool.length)]
      }
      if (queryText.trim() && !matched) {
        nextLine = `“${queryText.trim()}”? ${nextLine}`
      }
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
    setTimeout(() => speakLine(nextLine, chosenSpice), chosenSpice === 'extra' ? 280 : 120)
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
                className={`aunty-img ${isRoasting ? 'aunty-extra' : speaking ? 'aunty-spicy' : cfg.imgClass}`}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: cfg.color }}>
                    {speaking ? '🔊 Aunty Bol Ri Hain...' : 'Aunty Bol Rahi Hain:'}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="icon-pill"
                      style={{ padding: '4px 10px', fontSize: 11, background: '#ffebd0' }}
                      onClick={() => {
                        const res = speakAsAunty(fullReply, spice, {
                          voiceName: selectedVoice,
                          onStart: () => setSpeaking(true),
                          onEnd: () => setSpeaking(false),
                        })
                        if (res.voiceLabel) setActiveVoiceLabel(res.voiceLabel)
                      }}
                      title="Aunty ki aawaaz mein suno"
                    >
                      <Play size={12} /> Sunao
                    </button>
                    <button
                      type="button"
                      className="icon-pill"
                      style={{ padding: '4px 10px', fontSize: 11, background: voiceOn ? '#dcfce7' : '#fee2e2' }}
                      onClick={() => {
                        const next = !voiceOn
                        setVoiceOn(next)
                        if (!next) {
                          stopSpeaking()
                          setSpeaking(false)
                        }
                      }}
                      title="Auto-speak toggle"
                    >
                      {voiceOn ? <Volume2 size={12} /> : <VolumeX size={12} />}
                      {voiceOn ? 'Voice ON' : 'OFF'}
                    </button>
                  </div>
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

            {/* Voice Selector */}
            {isVoiceSupported() && (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--muted-fg)' }}>
                  Voice:
                </span>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: '4px 8px',
                    borderRadius: 8,
                    border: '2px solid var(--fg)',
                    background: '#fffdf8',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Auto (Hindi / Indian Best)</option>
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                {activeVoiceLabel && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: hasHindiVoice ? '#227a48' : '#b45309' }}>
                    {hasHindiVoice ? '✅ Hindi voice active' : `Using ${activeVoiceLabel}`}
                  </span>
                )}
                {!hasHindiVoice && (
                  <div style={{ width: '100%', fontSize: 11, color: '#9a3412', fontWeight: 700 }}>
                    Tip: Asli Hindi voice ke liye Mac mein: System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → <strong>Hindi (Lekha)</strong> download karo!
                  </div>
                )}
              </div>
            )}

            {roastHistory.length > 0 && (
              <div
                style={{
                  marginTop: 14,
                  background: '#fff6e7',
                  border: '2px dashed rgba(36,18,7,0.3)',
                  borderRadius: 14,
                  padding: '10px 14px',
                }}
              >
                <div style={{ fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted-fg)', marginBottom: 6 }}>
                  Recent Roasts (Saved in API DB)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {roastHistory.slice(0, 2).map((r) => (
                    <div key={r.id} style={{ fontSize: 12, fontWeight: 600, color: 'var(--fg)', opacity: 0.85 }}>
                      <strong style={{ color: 'var(--primary)' }}>{r.spice.toUpperCase()}:</strong> {r.reply.slice(0, 92)}{r.reply.length > 92 ? '…' : ''}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
