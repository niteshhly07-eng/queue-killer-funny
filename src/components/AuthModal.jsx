import { useState } from 'react'
import { X, ShieldCheck, LogIn, UserPlus, Sparkles } from 'lucide-react'
import { api, setAuthToken } from '../lib/api'
import { playFanfare, playBuzzer, playPop } from '../lib/sound'

export function AuthModal({ open, onClose, onSuccess }) {
  const [mode, setMode] = useState('login')
  const [rollNo, setRollNo] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const fillDemo = () => {
    playPop(520)
    setMode('login')
    setRollNo('0103CS231001')
    setPassword('samosa123')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data =
        mode === 'login'
          ? await api.login(rollNo, password)
          : await api.signup(rollNo, name, password)
      setAuthToken(data.token)
      playFanfare()
      onSuccess(data.user)
      setRollNo('')
      setName('')
      setPassword('')
      onClose()
    } catch (err) {
      playBuzzer()
      setError(err.message || 'Login failed! Dobara try karo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <button
          aria-label="Close login modal"
          onClick={onClose}
          className="icon-pill"
          style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}
        >
          <X size={16} />
        </button>

        <span className="eyebrow-pill" style={{ background: '#dcfce7', color: '#227a48', marginBottom: 10 }}>
          <ShieldCheck size={14} /> Anti-Fake-Booking Shield
        </span>
        <h3 className="font-display" style={{ fontSize: 28, fontWeight: 900, margin: '4px 0 6px' }}>
          {mode === 'login' ? 'Student Login' : 'New Student Sign Up'}
        </h3>
        <p style={{ fontSize: 13.5, color: 'var(--muted-fg)', margin: '0 0 16px', lineHeight: 1.45 }}>
          Fake bookings rokne ke liye 1 baar Roll No. se login karo —{' '}
          <strong>1 Student = 1 Active Token.</strong>
        </p>

        {/* Mode Toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            className="comic-btn"
            style={{
              padding: '9px 10px',
              fontSize: 13,
              background: mode === 'login' ? '#241207' : 'var(--card)',
              color: mode === 'login' ? '#fff5e1' : 'var(--fg)',
            }}
            onClick={() => {
              playPop(440)
              setMode('login')
              setError('')
            }}
          >
            <LogIn size={14} /> Login
          </button>
          <button
            type="button"
            className="comic-btn"
            style={{
              padding: '9px 10px',
              fontSize: 13,
              background: mode === 'signup' ? '#241207' : 'var(--card)',
              color: mode === 'signup' ? '#fff5e1' : 'var(--fg)',
            }}
            onClick={() => {
              playPop(480)
              setMode('signup')
              setError('')
            }}
          >
            <UserPlus size={14} /> Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 800, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              College Roll No. / ID
            </label>
            <input
              type="text"
              required
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              placeholder="e.g. 0103CS231042"
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: 13,
                border: '2.5px solid var(--fg)',
                background: '#fffdf8',
                fontSize: 14.5,
                fontWeight: 700,
                outline: 'none',
              }}
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 800, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Display Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Nitesh Pal"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 13,
                  border: '2.5px solid var(--fg)',
                  background: '#fffdf8',
                  fontSize: 14.5,
                  fontWeight: 700,
                  outline: 'none',
                }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 800, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 4 characters"
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: 13,
                border: '2.5px solid var(--fg)',
                background: '#fffdf8',
                fontSize: 14.5,
                fontWeight: 700,
                outline: 'none',
              }}
            />
          </div>

          {error && (
            <div
              style={{
                background: '#fee2e2',
                border: '2px solid #cf2e1a',
                color: '#991b1b',
                borderRadius: 12,
                padding: '9px 12px',
                fontSize: 12.5,
                fontWeight: 800,
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="comic-btn comic-btn-leaf" style={{ width: '100%', fontSize: 15, marginTop: 4 }}>
            {loading ? 'Checking...' : mode === 'login' ? 'Login & Book Token' : 'Account Banao & Login'}
          </button>
        </form>

        {/* Demo Autofill for Judges */}
        <button
          type="button"
          onClick={fillDemo}
          className="icon-pill"
          style={{
            width: '100%',
            justifyContent: 'center',
            marginTop: 12,
            background: '#fef3c7',
            fontSize: 12,
            padding: '8px 12px',
          }}
        >
          <Sparkles size={13} /> Fill Demo Student (`0103CS231001` / `samosa123`)
        </button>

        <div
          style={{
            marginTop: 12,
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--muted-fg)',
            textAlign: 'center',
            lineHeight: 1.45,
          }}
        >
          🔒 Passwords hashed with Node `crypto.scrypt` · Cancel cooldown: 30s · 2 No-Shows = 30m ban
        </div>
      </div>
    </div>
  )
}
