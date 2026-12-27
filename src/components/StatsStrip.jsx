export function StatsStrip() {
  const stats = [
    { val: '10,420+', label: 'Samosas Tracked*', sub: 'Mostly eaten by us', bg: '#ffbe26', color: '#241207' },
    { val: '0.00%', label: 'Sabr Remaining', sub: 'Since 12:59 PM', bg: '#227a48', color: '#fff9f0' },
    { val: '₹15', label: 'Fixed Samosa Rate', sub: 'Zero bargaining zone', bg: '#f05414', color: '#fff9f0' },
    { val: '∞ Aura', label: '1 Canteen Aunty', sub: 'Ladle speed: Mach 2', bg: '#241207', color: '#ffbe26' },
  ]

  return (
    <section
      aria-label="QueueKiller stats"
      style={{
        background: '#241207',
        borderTop: '4px solid #241207',
        borderBottom: '4px solid #241207',
      }}
    >
      <div className="truck-art-stripe" aria-hidden="true" />
      <div
        className="container"
        style={{
          padding: '28px 22px',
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
      <div className="truck-art-stripe" aria-hidden="true" />
    </section>
  )
}
