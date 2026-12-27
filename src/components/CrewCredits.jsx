import { useState } from 'react'
import { Star, Heart, Trophy, ExternalLink } from 'lucide-react'
import confetti from 'canvas-confetti'
import { CREW, RESEARCH_FACTS } from '../data/canteenData'
import { playFanfare, playPop } from '../lib/sound'

function CrewCard({ member, onBurst }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [claps, setClaps] = useState(0)

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -y * 10, ry: x * 12 })
  }

  return (
    <div
      className="crew-card"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        borderColor: member.color,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span
          style={{
            background: member.color,
            color: '#fff',
            fontSize: 10.5,
            fontWeight: 900,
            padding: '3px 9px',
            borderRadius: 999,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {member.player} · {member.badge}
        </span>
        <span style={{ display: 'inline-flex', gap: 1, color: '#f7b731' }}>
          {Array.from({ length: member.stars }).map((_, i) => (
            <Star key={i} size={12} fill="#f7b731" />
          ))}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 16,
            background: member.color,
            border: '2.5px solid #fff6e7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
          }}
        >
          {member.avatar}
        </div>
        <div>
          <h3 className="font-display" style={{ fontSize: 21, fontWeight: 800, margin: 0 }}>
            {member.name}
          </h3>
          <div style={{ fontSize: 12.5, opacity: 0.72, fontWeight: 600 }}>{member.role}</div>
        </div>
      </div>

      <p style={{ fontSize: 13.5, lineHeight: 1.45, margin: '0 0 12px', opacity: 0.92 }}>
        <strong style={{ color: '#f7b731' }}>Special skill:</strong> {member.skill}
      </p>

      {/* Funny GTA-style stats */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
        {member.stats.map((st) => (
          <div key={st.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, opacity: 0.85, marginBottom: 3 }}>
              <span>{st.label}</span>
              <span>{st.val}%</span>
            </div>
            <div style={{ height: 7, borderRadius: 99, background: 'rgba(255,246,231,0.16)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${st.val}%`,
                  height: '100%',
                  background: st.val < 15 ? '#ef4444' : member.color,
                  borderRadius: 99,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          background: 'rgba(255,246,231,0.08)',
          border: '1.5px dashed rgba(247,183,49,0.55)',
          borderRadius: 12,
          padding: '9px 11px',
          fontSize: 12.5,
          fontStyle: 'italic',
          lineHeight: 1.4,
          marginBottom: 12,
        }}
      >
        Aunty: {member.auntyQuote}
      </div>

      <button
        className="comic-btn"
        style={{
          width: '100%',
          padding: '8px 12px',
          fontSize: 12.5,
          background: '#fff6e7',
          color: '#2a170b',
        }}
        onClick={(e) => {
          playPop(560)
          setClaps((c) => c + 1)
          onBurst(e.clientX, e.clientY, ['👏', '🔥', '⭐'])
        }}
      >
        <Heart size={14} fill={claps > 0 ? '#eb5a1c' : 'none'} color={claps > 0 ? '#eb5a1c' : '#2a170b'} />
        Salute / Clap {claps > 0 ? `(${claps})` : ''}
      </button>
    </div>
  )
}

export function CrewCredits({ onShowToast, onBurst }) {
  const [judgesClicked, setJudgesClicked] = useState(false)

  const handleJudgesButton = () => {
    playFanfare()
    setJudgesClicked(true)
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.7 },
      colors: ['#eb5a1c', '#f7b731', '#2e7d4f', '#fff6e7'],
    })
    onShowToast('🏆 10/10 dene pe 1 Samosa + Unlimited Chai FREE! (T&C: Sirf sapne mein 😂)')
  }

  return (
    <section id="crew" aria-labelledby="crew-heading" className="dark-section section-pad">
      <div className="container reveal">
        <span
          className="eyebrow-pill"
          style={{ background: '#3a2214', color: 'var(--turmeric)', borderColor: 'var(--turmeric)' }}
        >
          On air · Chapter 1 · Bhopal · Roll credits
        </span>
        <h2 id="crew-heading" className="section-heading" style={{ color: '#fff6e7' }}>
          Chaar player. Ek samosa. Zero sabr.
        </h2>
        <p className="section-sub">
          Yeh crew <strong>27.12.26</strong> ko <strong>Xplore.exe</strong> ke{' '}
          <strong style={{ color: '#f7b731' }}>&ldquo;Grand Theft Logic&rdquo;</strong> mein mili, ek hi mission leke:
          bhookh ka heist. Taaki koi dost &ldquo;jaake dekh ke aata hoon&rdquo; bole bina bach jaye.
        </p>

        <div className="crew-grid">
          {CREW.map((m) => (
            <CrewCard key={m.id} member={m} onBurst={onBurst} />
          ))}
        </div>

        {/* Case File + Homework */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 20,
            marginTop: 40,
          }}
        >
          <div
            style={{
              background: '#3a2214',
              border: '3px solid rgba(255,246,231,0.28)',
              borderRadius: 24,
              padding: 24,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--turmeric)', marginBottom: 10 }}>
              Case file · Mission brief
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.55 }}>
              <strong>Problem:</strong> Ek samosa lene ke liye canteen jao, aur wahan pata chale — 20 log pehle se line mein hain.
            </p>
            <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.55 }}>
              <strong>Idea:</strong> QueueKiller live canteen queue dikhata hai — taaki &ldquo;jaake dekh ke aata hoon&rdquo; wala dost retirement le sake.
            </p>
            <p style={{ margin: 0, fontSize: 13.5, opacity: 0.78 }}>
              <strong>Wait, what? test:</strong> Bahar wale ne bola &ldquo;wait, what?&rdquo; → pass. Bola &ldquo;that’s useful&rdquo; → aur funny banao!
            </p>
          </div>

          <div
            style={{
              background: '#3a2214',
              border: '3px solid rgba(255,246,231,0.28)',
              borderRadius: 24,
              padding: 24,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--turmeric)', marginBottom: 12 }}>
              Homework · Humne sach mein padha hai
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {RESEARCH_FACTS.map((fact) => (
                <div key={fact.stat} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <span
                    className="font-display"
                    style={{
                      background: '#fff6e7',
                      color: '#2a170b',
                      padding: '5px 10px',
                      borderRadius: 10,
                      fontWeight: 900,
                      fontSize: 14,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {fact.stat}
                  </span>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'rgba(255,246,231,0.82)' }}>
                    {fact.text}{' '}
                    <a
                      href={fact.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#f7b731', textDecoration: 'underline', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    >
                      Source <ExternalLink size={11} />
                    </a>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Judges Secret Banner */}
        <div
          style={{
            marginTop: 28,
            border: '3px dashed var(--turmeric)',
            borderRadius: 24,
            padding: '22px 26px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <div className="font-display" style={{ fontSize: 22, fontWeight: 900 }}>
              Queue Killers · Xplore.exe · Grand Theft Logic · 27.12.26
            </div>
            <div style={{ fontSize: 13.5, opacity: 0.78, marginTop: 4 }}>
              Shishu Pal · Nitesh Pal · Karan Patel · Suhani Rathore · AIESEC in Bhopal
            </div>
          </div>

          <button
            className="comic-btn comic-btn-turmeric"
            style={{ fontSize: 14.5 }}
            onClick={handleJudgesButton}
          >
            <Trophy size={17} />
            {judgesClicked ? '10/10 Confirmed! 🎉' : 'Judges: Secret Button Dabao'}
          </button>
        </div>
      </div>
    </section>
  )
}
