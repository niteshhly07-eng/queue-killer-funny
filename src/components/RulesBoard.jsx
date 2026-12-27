import { useState } from 'react'
import { CheckCircle2, AlertOctagon } from 'lucide-react'
import { RULES } from '../data/canteenData'
import { playPop, playBoom } from '../lib/sound'

const PIN_COLORS = ['#cf2e1a', '#227a48', '#ffbe26', '#f05414', '#1e88e5', '#e11d48', '#f59e0b', '#059669']

export function RulesBoard({ onTriggerChappal, onShowToast, onBurst }) {
  const [signed, setSigned] = useState({})

  const handleSign = (id, e) => {
    playPop(580)
    setSigned((s) => ({ ...s, [id]: true }))
    onBurst(e.clientX, e.clientY, ['✅', '👍', '🥟'])
    onShowToast(`📜 Rule #${id} signed! Good student (+1 imaginary chutney point).`)
  }

  const handleDisagree = () => {
    playBoom()
    onTriggerChappal()
    onShowToast('🩴 Rule todne ki koshish! Aunty ki disappointed nazar incoming!')
  }

  const signedCount = Object.keys(signed).length

  return (
    <section id="laws" aria-labelledby="laws-heading" className="section-pad corkboard-bg">
      <div className="container reveal">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div>
            <span className="eyebrow-pill" style={{ background: '#fffdf8' }}>📌 Notice board</span>
            <h2 id="laws-heading" className="section-heading" style={{ color: '#241207', textShadow: '0 2px 0 rgba(255,245,225,0.6)' }}>
              Line ke likhe-na-likhe rules.
            </h2>
            <p className="section-sub" style={{ color: '#3b210e', fontWeight: 600 }}>
              Kabhi likhe nahi gaye the. To humne likh diye. Aunty ne ek eyebrow utha ke is list ko approve kiya.
            </p>
          </div>
          <div className="comic-card" style={{ padding: '10px 18px', fontWeight: 900, fontSize: 14, background: '#fffdf8' }}>
            ✅ Signed: {signedCount} / {RULES.length} rules
          </div>
        </div>

        <div className="rules-grid">
          {RULES.map((rule, idx) => {
            const isSigned = signed[rule.id]
            return (
              <div
                key={rule.id}
                className="rule-note"
                style={{ background: rule.color, transform: `rotate(${rule.rotate})` }}
                onClick={(e) => !isSigned && handleSign(rule.id, e)}
              >
                {/* Glossy colorful thumbtack */}
                <div className="thumbtack" style={{ background: PIN_COLORS[idx % PIN_COLORS.length] }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span
                    className="font-display"
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      background: 'var(--fg)',
                      color: 'var(--bg)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 17,
                      fontWeight: 900,
                    }}
                  >
                    {rule.id}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 900,
                      padding: '3px 8px',
                      border: '2px solid var(--chili)',
                      color: 'var(--chili)',
                      borderRadius: 6,
                      transform: 'rotate(5deg)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {rule.stamp}
                  </span>
                </div>

                <h3 className="font-display" style={{ fontSize: 19, fontWeight: 800, margin: '0 0 8px' }}>
                  {rule.title}
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--muted-fg)', lineHeight: 1.5, margin: '0 0 14px' }}>
                  {rule.body}
                </p>

                {isSigned ? (
                  <div className="stamp-badge stamp-slam" style={{ borderColor: '#227a48', color: '#227a48', fontSize: 12 }}>
                    <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    MAANA!
                  </div>
                ) : (
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--primary)' }}>
                    Tap to agree →
                  </span>
                )}
              </div>
            )
          })}
        </div>

        <div
          style={{
            marginTop: 34,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
            padding: '18px 22px',
            background: '#fffdf8',
            border: '3.5px dashed var(--chili)',
            borderRadius: 20,
            boxShadow: '0 8px 0 rgba(36,18,7,0.85)',
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 15 }}>
            ⚠️ Rule todne ki sazaa: Aunty ki ek (1) extremely disappointed nazar.
          </div>
          <button
            className="comic-btn comic-btn-chili"
            style={{ padding: '10px 18px', fontSize: 13.5 }}
            onClick={handleDisagree}
          >
            <AlertOctagon size={16} /> Main Nahi Maanta!
          </button>
        </div>
      </div>
    </section>
  )
}
