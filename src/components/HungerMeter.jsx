import { useState } from 'react'
import { AlertTriangle, Cookie, RefreshCw, Sparkles } from 'lucide-react'
import { REALITY_CHECKS } from '../data/canteenData'
import { ImageSticker } from './Stickers'
import { playCrunch, playBoom, playPop } from '../lib/sound'

function getHungerMeta(level) {
  if (level <= 4) {
    return { zone: 'Shaant Zone', emoji: '😌', quote: 'Aaraam se chalo, time hai. Abhi dost ko bhejne ki zaroorat nahi.', cls: 'active-low', color: '#4ade80' }
  }
  if (level <= 8) {
    return { zone: 'Thoda Bhookha', emoji: '🤨', quote: 'Pet mein halka music baj raha hai. Samosa radar ON karo.', cls: 'active-mid', color: '#ffbe26' }
  }
  if (level <= 10) {
    return { zone: 'Khatra Zone', emoji: '🥵', quote: 'Emergency biscuits ready rakho! Koi dost “bas ek bite” bole to bhag jao.', cls: 'active-high', color: '#f05414' }
  }
  return { zone: 'BHUKAMP ZONE 💀', emoji: '🌋', quote: 'DANGER! Samosa nahi mila to hostel ki kursi aur syllabus dono khaa jaoge!', cls: 'active-danger', color: '#ef4444' }
}

function SpeedoGauge({ level, color }) {
  const angle = -90 + ((level - 1) / 11) * 180
  return (
    <svg viewBox="0 0 220 124" width="210" height="118" style={{ overflow: 'visible' }}>
      <path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="rgba(255,245,225,0.14)" strokeWidth="22" strokeLinecap="round" />
      <path d="M 20 110 A 90 90 0 0 1 78 26" fill="none" stroke="#4ade80" strokeWidth="14" strokeLinecap="round" opacity="0.6" />
      <path d="M 78 26 A 90 90 0 0 1 154 32" fill="none" stroke="#ffbe26" strokeWidth="14" opacity="0.6" />
      <path d="M 154 32 A 90 90 0 0 1 200 110" fill="none" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" opacity="0.6" />
      <g transform={`translate(110, 110) rotate(${angle})`} style={{ transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
        <polygon points="-5,0 0,-80 5,0" fill={color} stroke="#fff6e7" strokeWidth="2" />
        <circle cx="0" cy="0" r="11" fill="#fff6e7" stroke="#241207" strokeWidth="3" />
      </g>
    </svg>
  )
}

export function HungerMeter({ queueLength, onShake, onShowToast, onBurst }) {
  const autoLevel = Math.min(12, Math.max(2, Math.round(queueLength * 1.15)))
  const [manualOverride, setManualOverride] = useState(null)
  const [biscuits, setBiscuits] = useState(3)
  const [realityText, setRealityText] = useState(null)

  const level = manualOverride !== null ? manualOverride : autoLevel
  const meta = getHungerMeta(level)

  const handleSlider = (val) => {
    setManualOverride(val)
    if (val === 12) {
      playBoom()
      onShake()
      onShowToast('🌋 LEVEL 12! BHUKAMP ALERT: Aunty ko bulao!')
    } else {
      playPop(260 + val * 28)
    }
  }

  const handleEatBiscuit = (e) => {
    if (biscuits > 0) {
      playCrunch()
      setBiscuits((b) => b - 1)
      onBurst(e.clientX, e.clientY, ['🍪', '💥', '✨'])
      const msgs = [
        'CRUNCH! Chai bina sukha biscuit? Himmat hai bhai.',
        'CRUNCH! Emergency glucose deployed! +5% sabr.',
        'Aakhri biscuit khaa liya! Ab sirf hawa aur umeed bachi hai.',
      ]
      onShowToast(msgs[3 - biscuits])
      if (manualOverride !== null && manualOverride > 1) setManualOverride(manualOverride - 1)
    } else {
      playBoom()
      onShowToast('😭 Biscuit khatam! “Dost se maango” button dabao!')
    }
  }

  return (
    <section id="hunger" aria-labelledby="hunger-heading" className="dark-section section-pad">
      <div className="container reveal">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 40, alignItems: 'center' }}>
          {/* LEFT */}
          <div>
            <span
              className="eyebrow-pill"
              style={{ background: '#3a2214', color: 'var(--turmeric)', borderColor: 'var(--turmeric)' }}
            >
              The hunger meter · Bhookh ka meter
            </span>
            <h2 id="hunger-heading" className="section-heading" style={{ color: '#fff5e1' }}>
              Abhi tumhari bhookh kitni khatarnak hai?
            </h2>
            <p className="section-sub">
              Live wait ko hum bhookh ka reading bana dete hain. Chhoti si green row matlab:
              aaraam se chalo. Poori red row matlab: <strong style={{ color: '#ffbe26' }}>emergency biscuits deploy karo!</strong>
            </p>

            {/* Superhero Biscuit Ration Card */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                marginTop: 28,
                flexWrap: 'wrap',
                background: 'rgba(255,245,225,0.06)',
                border: '2.5px dashed rgba(255,190,38,0.45)',
                borderRadius: 24,
                padding: 18,
              }}
            >
              <ImageSticker
                src="/images/sticker-biscuit.jpg"
                alt="Heroic emergency glucose biscuit sticker"
                caption="EMERGENCY OPS"
                size={112}
                rotate="-6deg"
                dark
                onClick={handleEatBiscuit}
              />
              <div style={{ flex: 1, minWidth: 160 }}>
                <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--turmeric)', marginBottom: 6 }}>
                  <Cookie size={17} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Emergency Biscuit · {biscuits} bache
                </div>
                <p style={{ fontSize: 12.5, opacity: 0.78, margin: '0 0 12px' }}>
                  Click karo crunch sunne ke liye!
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="comic-btn comic-btn-turmeric"
                    style={{ padding: '9px 15px', fontSize: 13 }}
                    onClick={handleEatBiscuit}
                  >
                    {biscuits > 0 ? 'Khaa Lo (CRUNCH)' : 'Khatam! 😭'}
                  </button>
                  {biscuits === 0 && (
                    <button
                      className="comic-btn comic-btn-leaf"
                      style={{ padding: '9px 14px', fontSize: 13 }}
                      onClick={() => {
                        playPop(560)
                        setBiscuits(3)
                        onShowToast('🙏 Dost ne taras kha ke 3 biscuit de diye!')
                      }}
                    >
                      <RefreshCw size={14} /> Dost Se Maango
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT GAUGE */}
          <div
            style={{
              background: 'linear-gradient(160deg, #3c2213 0%, #2b160a 100%)',
              border: `3.5px solid ${meta.color}`,
              borderRadius: 30,
              padding: 26,
              boxShadow: `0 12px 0 0 #000, 0 0 42px ${meta.color}33`,
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,245,225,0.65)' }}>
                  Bhookh ka reading {manualOverride !== null ? '(Manual Test)' : '(Live Line)'}
                </div>
                <div className="font-display" style={{ fontSize: 30, fontWeight: 900, color: meta.color }}>
                  {meta.zone}
                </div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 900, marginTop: 4 }}>
                  {meta.emoji} {level} <span style={{ fontSize: 14, opacity: 0.6 }}>/ 12</span>
                </div>
              </div>
              <SpeedoGauge level={level} color={meta.color} />
            </div>

            <div className="hunger-segments" role="meter" aria-valuenow={level} aria-valuemin={1} aria-valuemax={12}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className={`hunger-seg ${i < level ? meta.cls : ''}`}
                  style={{ transitionDelay: `${i * 20}ms` }}
                />
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', opacity: 0.72 }}>
              <span>Shaant</span>
              <span>Thoda bhookha</span>
              <span style={{ color: '#ff7b7b' }}>Khatra zone</span>
            </div>

            <p style={{ margin: '18px 0 14px', fontSize: 16.5, fontWeight: 700, lineHeight: 1.45, color: '#fff5e1' }}>
              “{meta.quote}”
            </p>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 800, marginBottom: 6, color: 'var(--turmeric)' }}>
                <span>Apni bhookh slide karke test karo 👇</span>
                {manualOverride !== null && (
                  <button
                    onClick={() => setManualOverride(null)}
                    style={{ background: 'none', border: 'none', color: '#fff5e1', textDecoration: 'underline', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}
                  >
                    Back to Live
                  </button>
                )}
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={level}
                onChange={(e) => handleSlider(Number(e.target.value))}
                style={{ width: '100%', accentColor: meta.color, cursor: 'pointer' }}
              />
            </div>

            <button
              className="comic-btn comic-btn-secondary"
              style={{ width: '100%' }}
              onClick={() => {
                playPop(340)
                setRealityText(REALITY_CHECKS[Math.floor(Math.random() * REALITY_CHECKS.length)])
              }}
            >
              <AlertTriangle size={17} /> Reality Check Dabao
            </button>

            {realityText && (
              <div
                style={{
                  marginTop: 14,
                  background: '#1b0e06',
                  border: '2px dashed var(--turmeric)',
                  borderRadius: 16,
                  padding: '12px 14px',
                  fontSize: 13.5,
                  fontWeight: 700,
                  lineHeight: 1.45,
                  animation: 'qk-pop-in 0.25s ease',
                }}
              >
                <Sparkles size={14} style={{ color: 'var(--turmeric)', marginRight: 6, verticalAlign: 'middle' }} />
                {realityText}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
