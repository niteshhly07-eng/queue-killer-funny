import { useState } from 'react'
import { playBuzzer, playPop } from '../lib/sound'

const STATUS_META = {
  hot: { label: 'Abhi garam', bg: '#dcfce7', color: '#227a48', badge: 'GARAM! 🔥', bar: '#22c55e', top: '#e9fbe9' },
  low: { label: 'Bas thode bache', bg: '#fef3c7', color: '#b45309', badge: 'LAST FEW ⚡', bar: '#f59e0b', top: '#fff4d6' },
  sold: { label: 'Khatam (sold out)', bg: '#fee2e2', color: '#cf2e1a', badge: 'SOLD OUT ❌', bar: '#ef4444', top: '#fde7e5' },
}

export function MenuBoard({ menu, onShowToast, onBurst }) {
  const [filter, setFilter] = useState('all')
  const [dibsMap, setDibsMap] = useState({})
  const [shakeId, setShakeId] = useState(null)

  const counts = {
    all: menu.length,
    hot: menu.filter((m) => m.status === 'hot').length,
    low: menu.filter((m) => m.status === 'low').length,
    sold: menu.filter((m) => m.status === 'sold').length,
  }

  const visible = filter === 'all' ? menu : menu.filter((m) => m.status === filter)

  const handleAction = (item, e) => {
    if (item.status === 'sold') {
      playBuzzer()
      setShakeId(item.id)
      setTimeout(() => setShakeId(null), 500)
      onShowToast(`🙅‍♀️ ${item.name}: ${item.soldOutExcuse}`)
      return
    }
    playPop(540)
    setDibsMap((d) => ({ ...d, [item.id]: (d[item.id] || 0) + 1 }))
    onBurst(e.clientX, e.clientY, [item.emoji, '🔥', '😋'])
    onShowToast(`✋ Dibs! "${item.name}" ke liye fake booking done. Paisa phir bhi dena padega!`)
  }

  return (
    <section id="menu" aria-labelledby="menu-heading" className="section-pad">
      <div className="container reveal">
        <span className="eyebrow-pill" style={{ background: '#ffebd0' }}>Aaj ka counter</span>
        <h2 id="menu-heading" className="section-heading">
          Abhi kya garam hai?
        </h2>
        <p className="section-sub">
          Sold out likha hai to sold out hai — Aunty se dobara mat poochho. Unhone teen
          bhashaon mein &ldquo;na&rdquo; bol diya hai: <strong>NO, NAHI, NA.</strong>
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 24 }}>
          {[
            { id: 'all', label: 'Sab kuch' },
            { id: 'hot', label: 'Abhi garam' },
            { id: 'low', label: 'Bas thode bache' },
            { id: 'sold', label: 'Khatam (sold out)' },
          ].map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playPop(440)
                  setFilter(tab.id)
                }}
                className="comic-btn"
                style={{
                  background: active ? '#241207' : 'var(--card)',
                  color: active ? '#fff5e1' : 'var(--fg)',
                  padding: '9px 16px',
                  fontSize: 13.5,
                }}
              >
                {tab.label}{' '}
                <span
                  style={{
                    background: active ? 'var(--primary)' : 'var(--secondary)',
                    color: active ? '#fff' : 'var(--fg)',
                    padding: '1px 8px',
                    borderRadius: 999,
                    fontSize: 12,
                  }}
                >
                  {counts[tab.id]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="menu-grid">
          {visible.map((item) => {
            const st = STATUS_META[item.status]
            const dibs = dibsMap[item.id] || 0
            const pct = item.status === 'sold' ? 0 : Math.min(100, Math.round((item.qty / 28) * 100))
            return (
              <div
                key={item.id}
                className={`comic-card ${shakeId === item.id ? 'screen-shake' : ''}`}
                style={{
                  padding: 0,
                  overflow: 'visible',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  opacity: item.status === 'sold' ? 0.86 : 1,
                  position: 'relative',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: -12,
                    right: 14,
                    background: item.status === 'sold' ? '#cf2e1a' : 'var(--turmeric)',
                    color: item.status === 'sold' ? '#fff' : '#241207',
                    border: '2.5px solid var(--fg)',
                    borderRadius: 9,
                    padding: '3px 9px',
                    fontSize: 10,
                    fontWeight: 900,
                    fontFamily: 'var(--font-display)',
                    transform: 'rotate(4.5deg)',
                    letterSpacing: '0.06em',
                    boxShadow: '0 3px 0 rgba(36,18,7,0.35)',
                    zIndex: 5,
                  }}
                >
                  {item.sticker}
                </span>

                {/* Tinted top showcase header */}
                <div
                  style={{
                    background: st.top,
                    borderBottom: '2.5px solid var(--fg)',
                    borderRadius: '23px 23px 0 0',
                    padding: '16px 18px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: 44, lineHeight: 1, filter: 'drop-shadow(0 4px 0 rgba(36,18,7,0.16))' }}>
                    {item.emoji}
                  </span>
                  <span
                    className="font-display"
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      background: '#241207',
                      color: '#ffbe26',
                      padding: '4px 12px',
                      borderRadius: 12,
                      transform: 'rotate(-2deg)',
                    }}
                  >
                    ₹{item.price}
                  </span>
                </div>

                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px' }}>
                    {item.name}
                  </h3>
                  <p style={{ fontSize: 13.5, color: 'var(--muted-fg)', lineHeight: 1.48, margin: '0 0 14px', flex: 1 }}>
                    {item.desc}
                  </p>

                  {/* Mini Stock Meter */}
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                      <span
                        style={{
                          background: st.bg,
                          color: st.color,
                          border: `2px solid ${st.color}`,
                          borderRadius: 999,
                          padding: '2px 9px',
                          fontSize: 10.5,
                          fontWeight: 900,
                        }}
                      >
                        {st.badge}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--muted-fg)' }}>
                        {item.status === 'sold' ? '0 left' : `${item.qty} bache`}
                      </span>
                    </div>
                    <div style={{ height: 7, borderRadius: 99, background: '#f2e1c7', overflow: 'hidden', border: '1.5px solid rgba(36,18,7,0.18)' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: st.bar, transition: 'width 0.3s ease' }} />
                    </div>
                  </div>

                  <button
                    className={`comic-btn ${item.status === 'sold' ? 'comic-btn-secondary' : 'comic-btn-leaf'}`}
                    style={{ width: '100%', padding: '10px 12px', fontSize: 13 }}
                    onClick={(e) => handleAction(item, e)}
                  >
                    {item.status === 'sold'
                      ? 'Dobara Poochho (Risky)'
                      : dibs > 0
                        ? `Dibs Lag Gaya! (${dibs})`
                        : 'Dibs Lagao (Sapne Mein)'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
