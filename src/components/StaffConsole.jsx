import { X, Bell, Zap, Skull, RotateCcw, UserX } from 'lucide-react'
import { playBell, playBoom, playPop } from '../lib/sound'

export function StaffConsole({
  open,
  onClose,
  menu,
  onToggleItemStatus,
  onCallNext,
  onMarkNoShow,
  onAddRush,
  onSellOutAll,
  onResetMenu,
  auntyMood,
  onSetAuntyMood,
}) {
  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 620, maxHeight: '88vh', overflowY: 'auto' }}
      >
        <button
          aria-label="Close staff console"
          onClick={onClose}
          className="icon-pill"
          style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}
        >
          <X size={16} />
        </button>

        <span className="eyebrow-pill" style={{ background: 'var(--fg)', color: 'var(--bg)', marginBottom: 10 }}>
          🛡️ Aunty Admin Console (TOP SECRET)
        </span>
        <h3 className="font-display" style={{ fontSize: 28, fontWeight: 900, margin: '6px 0 4px' }}>
          Ab canteen ka control tere haath mein!
        </h3>
        <p style={{ fontSize: 13.5, color: 'var(--muted-fg)', margin: '0 0 18px' }}>
          Yahan se changes directly live queue, stock exchange, hunger meter aur menu board pe dikhenge!
        </p>

        {/* Big Chaos Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 20 }}>
          <button
            className="comic-btn"
            style={{ padding: '10px', fontSize: 12.5 }}
            onClick={() => {
              playBell()
              onCallNext()
            }}
          >
            <Bell size={15} /> Next Token
          </button>
          <button
            className="comic-btn comic-btn-secondary"
            style={{ padding: '10px', fontSize: 12.5, borderColor: '#cf2e1a', color: '#cf2e1a' }}
            onClick={() => {
              playBoom()
              onMarkNoShow()
            }}
            title="Skip front student & add 1 No-Show strike (2 strikes = 30m ban!)"
          >
            <UserX size={15} /> No-Show!
          </button>
          <button
            className="comic-btn comic-btn-turmeric"
            style={{ padding: '10px', fontSize: 12.5 }}
            onClick={() => {
              playPop(600)
              onAddRush(5)
            }}
          >
            <Zap size={15} /> +5 Rush!
          </button>
          <button
            className="comic-btn comic-btn-chili"
            style={{ padding: '10px', fontSize: 12.5 }}
            onClick={() => {
              playBoom()
              onSellOutAll()
            }}
          >
            <Skull size={15} /> Lunch Over
          </button>
          <button
            className="comic-btn comic-btn-leaf"
            style={{ padding: '10px', fontSize: 12.5 }}
            onClick={() => {
              playPop(500)
              onResetMenu()
            }}
          >
            <RotateCcw size={15} /> Refill Tray
          </button>
        </div>

        {/* Aunty Mood Slider */}
        <div
          style={{
            background: 'var(--card)',
            border: '2.5px solid var(--fg)',
            borderRadius: 16,
            padding: 14,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 13.5, marginBottom: 6 }}>
            <span>Aunty Mood Index (CSE Synced):</span>
            <span style={{ color: auntyMood > 70 ? 'var(--chili)' : 'var(--leaf)' }}>
              {auntyMood} pts {auntyMood > 75 ? '😡 CHAPPAL!' : auntyMood > 50 ? '🤨 SUSPICIOUS' : '😊 CHILL'}
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={auntyMood}
            onChange={(e) => onSetAuntyMood(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--chili)', cursor: 'pointer' }}
          />
        </div>

        {/* Quick Menu Status Switcher */}
        <div style={{ fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10, color: 'var(--muted-fg)' }}>
          Menu Item Status Flip (Click to cycle):
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8 }}>
          {menu.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                playPop(420)
                onToggleItemStatus(item.id)
              }}
              className="icon-pill"
              style={{
                justifyContent: 'space-between',
                padding: '8px 10px',
                background:
                  item.status === 'hot' ? '#dcfce7' : item.status === 'low' ? '#fef3c7' : '#fee2e2',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.emoji} {item.name.split(' ')[0]}
              </span>
              <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase' }}>
                {item.status}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
