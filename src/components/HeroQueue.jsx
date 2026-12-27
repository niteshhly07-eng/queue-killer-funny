import { useState } from 'react'
import { Crown, Ticket, SkipForward, Users, Clock, Zap, X, ShieldCheck } from 'lucide-react'
import { MARQUEE_TOP, MARQUEE_BOTTOM, VIP_EXCUSES } from '../data/canteenData'
import { TextSticker, ImageSticker } from './Stickers'
import { CanteenAwning, StarburstBadge } from './Decorations'
import { playBoing, playBoom, playBell, playFanfare, playPop } from '../lib/sound'

export function HeroQueue({
  queue,
  user,
  onOpenAuth,
  onCallNext,
  onJoinQueue,
  onAddRush,
  userToken,
  onCancelToken,
  onTriggerChappal,
  onVipAttempt,
  onShowToast,
  onBurst,
}) {
  const [vipTries, setVipTries] = useState(0)
  const [vipOffset, setVipOffset] = useState({ x: 0, y: 0, rot: 0 })
  const [vipLabel, setVipLabel] = useState('Line cut karo · ₹999')
  const [vipModal, setVipModal] = useState(false)
  const [showTicketModal, setShowTicketModal] = useState(false)

  const serving = queue[0]
  const waitingCount = Math.max(0, queue.length - 1)
  const estWait = waitingCount * 2

  const handleVipDodge = (e) => {
    if (vipTries < 4) {
      playBoing()
      const rx = (Math.random() > 0.5 ? 1 : -1) * (44 + Math.random() * 68)
      const ry = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 34)
      const rrot = (Math.random() - 0.5) * 20
      setVipOffset({ x: rx, y: ry, rot: rrot })
      setVipLabel(VIP_EXCUSES[vipTries])
      setVipTries((t) => t + 1)
      onShowToast(`🏃 VIP Button bhaag gaya! Try ${vipTries + 1}/5`)
    } else {
      playBoom()
      onTriggerChappal()
      if (onVipAttempt) onVipAttempt()
      setVipOffset({ x: 0, y: 0, rot: 0 })
      setVipTries(0)
      setVipLabel('Line cut karo · ₹999')
      setVipModal(true)
      onBurst(e.clientX, e.clientY, ['🩴', '❌', '💀', '😂'])
    }
  }

  const handleTakeToken = async (e) => {
    if (e) e.preventDefault()
    if (!user) {
      playPop(340)
      onShowToast('🔒 Fake bookings rokne ke liye pehle Student Login karo!')
      onOpenAuth()
      return
    }
    const ok = await onJoinQueue()
    if (ok) {
      playFanfare()
      setShowTicketModal(true)
    }
  }

  return (
    <section id="queue" aria-labelledby="hero-heading" className="hero-section">
      {/* Huge Comic Background Watermark */}
      <div className="hero-watermark" aria-hidden="true">SAMOSA</div>

      <div className="container">
        <div className="hero-grid">
          {/* LEFT COPY */}
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <span className="eyebrow-pill">
                <span className="live-dot" />
                Canteen ka live board
              </span>
              <span
                className="eyebrow-pill"
                style={{ background: 'var(--turmeric)', transform: 'rotate(2deg)' }}
              >
                Chapter 1 · Bhopal
              </span>
              <span
                className="eyebrow-pill hide-mobile"
                style={{ background: '#ffe3d4', transform: 'rotate(-2deg)' }}
              >
                🔥 Xplore.exe Special
              </span>
            </div>

            <h1 id="hero-heading" className="hero-title">
              Bhookh{' '}
              <span className="hero-3d-orange">
                rukti nahi.
              </span>
              <br />
              <span className="hero-highlight">
                Isliye line ne sab bata diya.
              </span>
            </h1>

            <p
              style={{
                fontSize: 18,
                lineHeight: 1.62,
                color: 'var(--muted-fg)',
                maxWidth: 540,
                margin: '0 0 26px',
              }}
            >
              QueueKiller canteen ka live token board hai — line kitni lambi hai, kitna wait
              karna padega, aur abhi kya garam hai. <strong style={{ color: 'var(--fg)' }}>Dekhna free hai, fake booking pe ban.</strong>{' '}
              Token book karne ke liye bas 1-tap Roll No. login — 1 Student = 1 Token. <em>Aunty phir bhi judge karengi.</em>
            </p>

            {/* CTA ROW */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', marginBottom: 26 }}>
              <button
                className="comic-btn"
                style={{ fontSize: 16.5, padding: '15px 26px' }}
                onClick={() => {
                  playPop(500)
                  const el = document.getElementById('token-input')
                  if (el) el.focus()
                  else setShowTicketModal(true)
                }}
              >
                <Ticket size={20} />
                Token Lo (Free Hai!)
              </button>

              <button
                className="comic-btn comic-btn-turmeric"
                onMouseEnter={() => {
                  if (vipTries > 0 && vipTries < 4) handleVipDodge({ clientX: window.innerWidth / 2, clientY: 300 })
                }}
                onClick={handleVipDodge}
                style={{
                  transform: `translate(${vipOffset.x}px, ${vipOffset.y}px) rotate(${vipOffset.rot}deg)`,
                  position: 'relative',
                  zIndex: 20,
                  fontSize: 15,
                  padding: '14px 22px',
                  transition: 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <Crown size={18} />
                <span>{vipLabel}</span>
              </button>
            </div>

            {/* SEAMLESS FLOATING STICKER PARADE */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <ImageSticker
                src="/images/sticker-samosa.jpg"
                alt="Panicked running samosa sticker"
                caption="BHAAG SAMOSA!"
                size={112}
                rotate="-8deg"
                onClick={(e) => {
                  onBurst(e.clientX, e.clientY, ['🥟', '🔥', '💨'])
                  onShowToast('🥟 Samosa bhaag raha hai! Jaldi token lo!')
                }}
              />
              <ImageSticker
                src="/images/sticker-chai.jpg"
                alt="Cool cutting chai sticker with sunglasses"
                caption="CHAI BOSS"
                size={108}
                rotate="7deg"
                onClick={(e) => {
                  onBurst(e.clientX, e.clientY, ['☕', '😎', '✨'])
                  onShowToast('😎 Ek sip cutting chai = 100% mental peace.')
                }}
              />
              <StarburstBadge bg="#ffbe26" size={92}>
                <div>100%</div>
                <div style={{ fontSize: 13 }}>FREE</div>
                <div>JOKES</div>
              </StarburstBadge>
              <TextSticker
                text="Jaldi hai?"
                sub="Try VIP 5× 😏"
                bg="#f05414"
                rotate="-5deg"
                onSlap={() => onShowToast('😂 VIP button 5 baar dabao, surprise milega!')}
              />
            </div>
          </div>

          {/* RIGHT: CANTEEN AWNING + LED QUEUE BOARD */}
          <div style={{ position: 'relative' }}>
            {/* Aunty Mini Peek on Top Corner */}
            <div
              className="hide-mobile"
              style={{
                position: 'absolute',
                top: -46,
                right: 18,
                width: 78,
                height: 78,
                borderRadius: '50%',
                border: '3.5px solid var(--fg)',
                overflow: 'hidden',
                background: '#fff6e7',
                boxShadow: '0 6px 0 var(--fg)',
                zIndex: 8,
                animation: 'qk-ladle-bob 2.2s ease-in-out infinite',
                cursor: 'pointer',
              }}
              onClick={() => {
                playPop(600)
                onShowToast('👁️ Aunty: "Kya dekh raha hai? Token lo ya niklo!"')
              }}
              title="Aunty is watching you"
            >
              <img
                src="/images/aunty.webp"
                alt="Aunty peeking at the queue"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div className="comic-card" style={{ padding: 0, overflow: 'hidden', position: 'relative', zIndex: 5 }}>
              <CanteenAwning stripes={10} colorA="#f05414" colorB="#fff6e7" />

              <div style={{ padding: 20 }}>
                {/* LED Digital Display */}
                <div className="led-board">
                  <div>
                    <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.75, marginBottom: 2 }}>
                      ● NOW SERVING
                    </div>
                    <div key={serving?.token} className="led-number" style={{ animation: 'qk-pop-in 0.35s ease, qk-led-glow 2s infinite' }}>
                      #{serving ? String(serving.token).padStart(2, '0') : '--'}
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#fff5e1', marginTop: 4 }}>
                      {serving ? `${serving.name} · “${serving.line}”` : 'Line khaali! Chamatkar!'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'right' }}>
                    <div
                      style={{
                        background: 'rgba(255,190,38,0.18)',
                        border: '2px solid #ffbe26',
                        color: '#ffdf8a',
                        borderRadius: 12,
                        padding: '6px 11px',
                        fontWeight: 900,
                        fontSize: 12.5,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        justifyContent: 'flex-end',
                      }}
                    >
                      <Users size={14} /> {queue.length} log
                    </div>
                    <div
                      style={{
                        background: estWait >= 14 ? 'rgba(207,46,26,0.35)' : 'rgba(34,122,72,0.45)',
                        border: `2px solid ${estWait >= 14 ? '#ff8b7b' : '#6ef09c'}`,
                        color: '#fff',
                        borderRadius: 12,
                        padding: '6px 11px',
                        fontWeight: 900,
                        fontSize: 12.5,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        justifyContent: 'flex-end',
                      }}
                    >
                      <Clock size={14} /> ~{estWait} min
                    </div>
                  </div>
                </div>

                {/* Animated Emoji Queue Line */}
                <div className="queue-line-stage" aria-label="Animated canteen queue">
                  {queue.slice(0, 7).map((p, idx) => (
                    <div
                      key={p.token}
                      className={`queue-person ${idx === 0 ? 'serving' : ''}`}
                    >
                      {idx < 2 && (
                        <span className="queue-bubble">
                          {idx === 0 ? 'MY TURN!' : p.token === userToken ? 'YOU!' : 'bhookh 😭'}
                        </span>
                      )}
                      <div
                        className="queue-person-avatar"
                        style={{
                          animationDelay: `${idx * 0.14}s`,
                          borderColor: p.token === userToken ? 'var(--primary)' : 'var(--fg)',
                        }}
                      >
                        {p.emoji}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 900, marginTop: 4 }}>#{p.token}</div>
                      <div style={{ fontSize: 10, color: 'var(--muted-fg)', fontWeight: 700, maxWidth: 64, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.name}
                      </div>
                    </div>
                  ))}
                  {queue.length > 7 && (
                    <div style={{ fontSize: 12, fontWeight: 900, padding: '0 8px', alignSelf: 'center', color: 'var(--chili)' }}>
                      +{queue.length - 7} aur bhukkad
                    </div>
                  )}
                </div>

                {/* Active token banner */}
                {userToken && (
                  <div
                    style={{
                      marginTop: 12,
                      background: '#fef3c7',
                      border: '2.5px dashed var(--fg)',
                      borderRadius: 14,
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      animation: 'qk-pop-in 0.3s ease',
                    }}
                  >
                    <span style={{ fontSize: 13.5, fontWeight: 800 }}>
                      🎫 Tera Token: <span style={{ color: 'var(--primary)', fontSize: 17 }}>#{userToken}</span>
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="icon-pill"
                        style={{ padding: '4px 10px', fontSize: 11 }}
                        onClick={() => setShowTicketModal(true)}
                      >
                        Pass
                      </button>
                      <button
                        className="icon-pill"
                        style={{ padding: '4px 10px', fontSize: 11, background: '#fee2e2' }}
                        onClick={onCancelToken}
                      >
                        Bhaag Jao
                      </button>
                    </div>
                  </div>
                )}

            {/* Verified Student Anti-Spam Join Bar */}
            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '9px 12px',
                  borderRadius: 14,
                  background: user ? '#dcfce7' : '#fef3c7',
                  border: '2px solid var(--fg)',
                  fontSize: 12,
                  fontWeight: 800,
                  marginBottom: 8,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ShieldCheck size={14} color={user ? '#227a48' : '#b45309'} />
                  {user
                    ? `${user.name} (${user.rollNo}) · Strikes: ${user.strikes || 0}/2`
                    : 'Anti-Spam: 1 Verified Student = 1 Token'}
                </span>
                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      playPop(480)
                      onOpenAuth()
                    }}
                    style={{
                      background: '#241207',
                      color: '#ffbe26',
                      border: 'none',
                      borderRadius: 8,
                      padding: '4px 9px',
                      fontSize: 11,
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    Login
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleTakeToken}
                className="comic-btn comic-btn-leaf"
                style={{ width: '100%', padding: '11px 18px', fontSize: 14 }}
              >
                <Ticket size={17} />
                {user
                  ? userToken
                    ? `Already in Queue (#${userToken})`
                    : `Book Token as ${user.name.split(' ')[0]}`
                  : 'Login & Book Real Token'}
              </button>
            </div>

                {/* Demo controls */}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    className="comic-btn comic-btn-secondary"
                    style={{ flex: 1, padding: '9px 12px', fontSize: 12.5 }}
                    onClick={() => {
                      playBell()
                      onCallNext()
                    }}
                  >
                    <SkipForward size={15} /> Next Token Bulao
                  </button>
                  <button
                    className="comic-btn comic-btn-secondary"
                    style={{ padding: '9px 14px', fontSize: 12.5 }}
                    onClick={() => {
                      playPop(620)
                      onAddRush(3)
                    }}
                  >
                    <Zap size={15} /> +3 Rush!
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DUAL SCROLLING MARQUEE */}
      <div style={{ marginTop: 6, paddingBottom: 22, overflow: 'hidden' }}>
        <div className="marquee-wrap marquee-orange">
          <div className="marquee-track">
            {[...MARQUEE_TOP, ...MARQUEE_TOP].map((line, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 28 }}>
                <span>{line}</span>
                <span style={{ color: 'var(--turmeric)' }}>★</span>
              </span>
            ))}
          </div>
        </div>
        <div className="marquee-wrap marquee-dark">
          <div className="marquee-track marquee-track-rev">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((line, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 28 }}>
                <span>{line}</span>
                <span style={{ color: 'var(--primary)' }}>🥟</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* VIP REJECTED MODAL */}
      {vipModal && (
        <div className="modal-backdrop" onClick={() => setVipModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <button
              aria-label="Close"
              onClick={() => setVipModal(false)}
              className="icon-pill"
              style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}
            >
              <X size={16} />
            </button>

            <div className="stamp-badge stamp-slam" style={{ fontSize: 20, marginBottom: 14 }}>
              REJECTED BY AUNTY
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
              <img
                src="/images/sticker-chappal.jpg"
                alt="Flying hawai chappal"
                style={{ width: 148, height: 148, objectFit: 'contain', mixBlendMode: 'multiply' }}
              />
            </div>

            <h3 className="font-display" style={{ fontSize: 26, margin: '8px 0' }}>
              Pakda gaya Ambani! 😂
            </h3>
            <p style={{ color: 'var(--muted-fg)', fontWeight: 600, fontSize: 15, margin: '0 0 18px' }}>
              Fake UPI Receipt: <strong>₹999 → ₹0</strong> (Izzat successfully deducted).
              <br />
              Chup chap line mein lag ja beta, warna agli chappal auto-aim hogi!
            </p>
            <button className="comic-btn" onClick={() => setVipModal(false)}>
              Sorry Aunty, line mein jaata hoon 🙏
            </button>
          </div>
        </div>
      )}

      {/* TOKEN TICKET MODAL */}
      {showTicketModal && userToken && (
        <div className="modal-backdrop" onClick={() => setShowTicketModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <button
              aria-label="Close"
              onClick={() => setShowTicketModal(false)}
              className="icon-pill"
              style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}
            >
              <X size={16} />
            </button>
            <span className="eyebrow-pill" style={{ background: '#dcfce7', marginBottom: 10 }}>
              ✅ Official Bhukkad Pass
            </span>
            <div className="font-display" style={{ fontSize: 66, fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>
              #{userToken}
            </div>
            <p style={{ fontWeight: 700, fontSize: 15, margin: '8px 0 14px' }}>
              Tera spot lock ho gaya! Miss kiya to fresher tera samosa uda le jayega.
            </p>
            <div
              style={{
                display: 'inline-grid',
                gridTemplateColumns: 'repeat(5, 14px)',
                gap: 3,
                padding: 12,
                background: '#fff',
                border: '3px solid var(--fg)',
                borderRadius: 14,
                marginBottom: 10,
              }}
              aria-label="Fake QR code"
            >
              {[1,1,1,0,1, 1,0,1,1,0, 1,1,0,1,1, 0,1,1,0,1, 1,0,1,1,1].map((bit, i) => (
                <div
                  key={i}
                  style={{
                    width: 14,
                    height: 14,
                    background: bit ? '#241207' : 'transparent',
                    borderRadius: 2,
                  }}
                />
              ))}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted-fg)', marginBottom: 18 }}>
              (Scan kiya to exam pass? Nahi beta, padhai kar.)
            </div>
            <button className="comic-btn" onClick={() => setShowTicketModal(false)}>
              Chalo, Intezar Karte Hain 🥟
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
