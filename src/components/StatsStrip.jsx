import { CURRENCY_LIST, getCurrencyMeta } from '../lib/currency'
import { playPop } from '../lib/sound'

export function StatsStrip({ currency, onChangeCurrency }) {
  const meta = getCurrencyMeta(currency)
  const stats = [
    { val: '10,420+', label: 'Samosas Tracked*', sub: 'Mostly eaten by us', bg: '#ffbe26', color: '#241207' },
    { val: '0.00%', label: 'Sabr Remaining', sub: 'Since 12:59 PM', bg: '#227a48', color: '#fff9f0' },
    { val: '75%', label: 'Min Attendance', sub: '1% = ₹10 economy', bg: '#f05414', color: '#fff9f0' },
    { val: '∞ Aura', label: '1 Canteen Aunty', sub: 'Ladle speed: Mach 2', bg: '#241207', color: '#ffbe26' },
  ]

  return (
    <section
      aria-label="QueueKiller stats and currency switcher"
      style={{
        background: '#241207',
        borderTop: '4px solid #241207',
        borderBottom: '4px solid #241207',
      }}
    >
      <div className="truck-art-stripe" aria-hidden="true" />
      <div className="container" style={{ padding: '28px 22px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 16,
          }}
        >
          {stats.map((st, idx) => (
            <div
              key={st.label}
              className="comic-card"
              style={{
                background: st.bg,
                color: st.color,
                borderColor: '#fff5e1',
                padding: '20px 18px',
                textAlign: 'center',
                transform: idx % 2 === 0 ? 'rotate(-1deg)' : 'rotate(1deg)',
                boxShadow: '0 8px 0 0 #000',
              }}
            >
              <div className="font-display" style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}>
                {st.val}
              </div>
              <div style={{ fontSize: 14, fontWeight: 900, marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {st.label}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.8, marginTop: 3, fontWeight: 700 }}>
                {st.sub}
              </div>
            </div>
          ))}
        </div>

        {/* GLOBAL CHAI & SAMOSA ECONOMY BAR */}
        <div
          style={{
            marginTop: 22,
            background: '#3a2011',
            border: '2.5px dashed #ffbe26',
            borderRadius: 18,
            padding: '12px 18px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            color: '#fff5e1',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#ffbe26' }}>
              Chai &amp; Samosa Economy · Active Currency
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.82, fontWeight: 600 }}>
              {meta.tagline} — Neeche saare prices, stocks &amp; bill live convert honge!
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CURRENCY_LIST.map((c) => {
              const active = currency === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    playPop(active ? 320 : 540)
                    onChangeCurrency(c.id)
                  }}
                  className="icon-pill"
                  style={{
                    background: active ? '#ffbe26' : '#241207',
                    color: active ? '#241207' : '#fff5e1',
                    borderColor: active ? '#fff5e1' : 'rgba(255,245,225,0.35)',
                    padding: '7px 12px',
                    fontSize: 12,
                  }}
                >
                  <span>{c.short}</span>
                  <span>{c.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <div className="truck-art-stripe" aria-hidden="true" />
    </section>
  )
}
