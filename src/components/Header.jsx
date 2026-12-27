import { Ticket, Volume2, VolumeX, Sparkles, ShieldAlert, LogIn, LogOut } from 'lucide-react'
import { playPop } from '../lib/sound'

export function Header({
  sfxOn,
  onToggleSfx,
  chaos,
  onToggleChaos,
  onOpenStaff,
  queueLength,
  auntyMood,
  apiOnline,
  user,
  onOpenAuth,
  onLogout,
}) {
  const tickerItems = [
    `🟢 SAMOSA ₹15.00 (+4.2%)`,
    `🔴 CHAI ₹12.00 (-1.8%)`,
    `🟡 LIVE LINE: ${queueLength} LOG (~${Math.max(0, queueLength - 1) * 2} MIN)`,
    `👵 AUNTY MOOD: ${auntyMood}% ${auntyMood > 70 ? 'CHAPPAL ALERT' : 'SUSPICIOUS'}`,
    `🥟 BHOPAL POHA: GARAM HAI`,
    `🚫 VIP LINE CUT: BANNED BY AUNTY`,
    `🍪 EMERGENCY PARLE-G: STANDBY`,
  ]

  return (
    <header className="site-header">
      <div className="top-ticker-bar" aria-hidden="true">
        <div className="top-ticker-track">
          {[...tickerItems, ...tickerItems, ...tickerItems].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <div className="container header-inner">
        <a
          href="#queue"
          className="logo-link"
          onClick={() => playPop(480)}
          aria-label="QueueKiller home"
        >
          <span className="logo-badge">
            <Ticket size={22} strokeWidth={2.7} />
          </span>
          <span>
            Queue<span style={{ color: 'var(--primary)' }}>Killer</span>
          </span>
          <span
            className="hide-mobile"
            style={{
              fontSize: 9.5,
              fontWeight: 900,
              background: 'var(--turmeric)',
              border: '2px solid var(--fg)',
              borderRadius: 8,
              padding: '2px 7px',
              transform: 'rotate(7deg)',
              marginLeft: -2,
              boxShadow: '0 2px 0 var(--fg)',
            }}
          >
            FUNNY v2
          </span>
          <span
            className="hide-mobile"
            style={{
              fontSize: 9.5,
              fontWeight: 900,
              background: apiOnline ? '#dcfce7' : '#fee2e2',
              color: apiOnline ? '#227a48' : '#cf2e1a',
              border: '2px solid var(--fg)',
              borderRadius: 999,
              padding: '2px 8px',
              marginLeft: 2,
              boxShadow: '0 2px 0 var(--fg)',
            }}
            title={apiOnline ? 'Connected to Express REST API backend' : 'Backend offline - local fallback'}
          >
            {apiOnline ? '● API LIVE' : '○ OFFLINE'}
          </span>
        </a>

        <nav className="nav-links" aria-label="Page sections">
          <a href="#queue">Live line</a>
          <a href="#exchange">Stocks</a>
          <a href="#game">Game</a>
          <a href="#hunger">Hunger</a>
          <a href="#aunty">Aunty AI</a>
          <a href="#receipt">Bill</a>
          <a href="#menu">Menu</a>
          <a href="#laws">Rules</a>
          <a href="#crew">Crew</a>
        </nav>

        <div className="header-actions">
          <button
            className="icon-pill"
            onClick={onToggleSfx}
            title="Sound effects toggle"
            aria-label="Toggle sound effects"
          >
            {sfxOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="hide-mobile">{sfxOn ? 'SFX ON' : 'MUTED'}</span>
          </button>

          <button
            className={`icon-pill ${chaos ? 'active-chaos' : ''}`}
            onClick={onToggleChaos}
            title="Full Pagal Chaos Mode"
          >
            <Sparkles size={15} />
            <span className="hide-mobile">{chaos ? 'PAGAL: ON' : 'PAGAL MODE'}</span>
          </button>

          {user ? (
            <button
              className="icon-pill"
              style={{ background: '#dcfce7', color: '#166534' }}
              onClick={() => {
                playPop(340)
                onLogout()
              }}
              title={`${user.name} (${user.rollNo}) — Click to logout`}
            >
              <LogOut size={14} />
              <span className="hide-mobile">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              className="icon-pill"
              style={{ background: 'var(--turmeric)', color: 'var(--fg)' }}
              onClick={() => {
                playPop(480)
                onOpenAuth()
              }}
            >
              <LogIn size={14} />
              <span>Login</span>
            </button>
          )}

          <button
            className="icon-pill staff-pill"
            onClick={() => {
              playPop(340)
              onOpenStaff()
            }}
          >
            <ShieldAlert size={15} />
            <span>Staff</span>
          </button>
        </div>
      </div>
    </header>
  )
}
