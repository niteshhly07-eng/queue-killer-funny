import { useState, useEffect, useRef } from 'react'
import { Play, RotateCcw, Trophy, Flame } from 'lucide-react'
import confetti from 'canvas-confetti'
import { playPop, playBoom, playCoin, playFanfare } from '../lib/sound'
import { api } from '../lib/api'

const ITEM_TYPES = [
  { id: 'samosa', emoji: '🥟', pts: 10, label: '+10', bad: false },
  { id: 'chai', emoji: '☕', pts: 15, label: '+15', bad: false },
  { id: 'biscuit', emoji: '🍪', pts: 20, label: '+20', bad: false },
  { id: 'chappal', emoji: '🩴', pts: -1, label: 'OUCH!', bad: true },
]

export function SamosaGame({ initialLeaderboard, onShowToast, onShake }) {
  const [playing, setPlaying] = useState(false)
  const [score, setScore] = useState(0)
  const [leaderboard, setLeaderboard] = useState(initialLeaderboard || [])
  const [highScore, setHighScore] = useState(initialLeaderboard?.[0]?.score || 120)
  const [playerName, setPlayerName] = useState('')
  const [timeLeft, setTimeLeft] = useState(18)
  const [combo, setCombo] = useState(0)
  const [targets, setTargets] = useState([])
  const [pops, setPops] = useState([])
  const [gameOver, setGameOver] = useState(false)
  const idRef = useRef(1)

  useEffect(() => {
    if (initialLeaderboard?.length) {
      setLeaderboard(initialLeaderboard)
      setHighScore(initialLeaderboard[0].score)
    }
  }, [initialLeaderboard])

  const startGame = () => {
    playFanfare()
    setPlaying(true)
    setGameOver(false)
    setScore(0)
    setCombo(0)
    setTimeLeft(18)
    setTargets([])
    setPops([])
  }

  // Countdown timer
  useEffect(() => {
    if (!playing) return
    if (timeLeft <= 0) {
      setPlaying(false)
      setGameOver(true)
      setTargets([])
      api
        .submitScore(playerName.trim() || 'Anonymous Bhukkad', score)
        .then((res) => {
          setLeaderboard(res.leaderboard || [])
          setHighScore(res.highScore || score)
          if (res.isHighScore) {
            playFanfare()
            confetti({ particleCount: 130, spread: 85, origin: { y: 0.6 } })
            onShowToast(`🏆 NEW SERVER HIGH SCORE: ${score}! Saved in leaderboard!`)
          } else {
            playPop(280)
            onShowToast(`⏱️ Game Over! Score ${score} leaderboard pe save ho gaya!`)
          }
        })
        .catch(() => {
          if (score >= highScore) {
            setHighScore(score)
            playFanfare()
            confetti({ particleCount: 130, spread: 85, origin: { y: 0.6 } })
          }
          onShowToast(`⏱️ Game Over! Score: ${score}.`)
        })
      return
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [playing, timeLeft, score, highScore, onShowToast])

  // Spawner
  useEffect(() => {
    if (!playing) return
    const spawn = setInterval(() => {
      const roll = Math.random()
      const kind =
        roll < 0.34
          ? ITEM_TYPES[0]
          : roll < 0.56
            ? ITEM_TYPES[1]
            : roll < 0.72
              ? ITEM_TYPES[2]
              : ITEM_TYPES[3]
      const newId = idRef.current++
      const item = {
        id: newId,
        ...kind,
        x: 10 + Math.random() * 80,
        y: 16 + Math.random() * 68,
        ttl: Date.now() + (kind.bad ? 1550 : 1850),
      }
      setTargets((prev) => [...prev.slice(-6), item])
    }, 520)

    const cleaner = setInterval(() => {
      const now = Date.now()
      setTargets((prev) => prev.filter((it) => it.ttl > now))
    }, 250)

    return () => {
      clearInterval(spawn)
      clearInterval(cleaner)
    }
  }, [playing])

  const hitTarget = (t, e) => {
    e.stopPropagation()
    setTargets((prev) => prev.filter((it) => it.id !== t.id))

    const popId = Date.now() + Math.random()
    if (t.bad) {
      playBoom()
      onShake()
      setCombo(0)
      setScore((s) => Math.max(0, s - 15))
      setPops((p) => [...p, { id: popId, x: t.x, y: t.y, text: '-15 🩴!', color: '#ef4444' }])
    } else {
      const nextCombo = combo + 1
      const mult = nextCombo >= 5 ? 2 : 1
      const gained = t.pts * mult
      playCoin(true)
      setCombo(nextCombo)
      setScore((s) => s + gained)
      setPops((p) => [
        ...p,
        {
          id: popId,
          x: t.x,
          y: t.y,
          text: mult > 1 ? `+${gained} 🔥2×` : `+${gained}`,
          color: '#22c55e',
        },
      ])
    }
    setTimeout(() => {
      setPops((p) => p.filter((x) => x.id !== popId))
    }, 700)
  }

  return (
    <section
      id="game"
      aria-labelledby="game-heading"
      className="section-pad"
      style={{
        background: 'linear-gradient(135deg, #ffbe26 0%, #ffa812 100%)',
        borderTop: '4px solid var(--fg)',
        borderBottom: '4px solid var(--fg)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="section-bg-num" aria-hidden="true" style={{ color: 'rgba(36,18,7,0.08)' }}>03</div>

      <div className="container reveal">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24 }}>
          <div>
            <span className="eyebrow-pill" style={{ background: '#241207', color: '#ffbe26', borderColor: '#241207' }}>
              🎮 Mini Arcade · 18-Second Heist
            </span>
            <h2 id="game-heading" className="section-heading" style={{ color: '#241207' }}>
              Samosa Rush vs Aunty Ki Chappal!
            </h2>
            <p className="section-sub" style={{ color: '#3b210e', fontWeight: 700 }}>
              Garam <strong>🥟 Samosa, ☕ Chai, 🍪 Biscuit</strong> pakdo (5 combo = <strong>2× points!</strong>) — aur <strong>🩴 Hawai Chappal</strong> se bacho!
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div className="comic-card" style={{ padding: '10px 16px', background: '#fffdf8', textAlign: 'center', minWidth: 100 }}>
              <div style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', color: 'var(--muted-fg)' }}>Score</div>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 900, color: 'var(--primary)' }}>{score}</div>
            </div>
            <div className="comic-card" style={{ padding: '10px 16px', background: '#241207', color: '#ffbe26', textAlign: 'center', minWidth: 100 }}>
              <div style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', opacity: 0.78 }}>Best</div>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 900 }}>
                <Trophy size={18} style={{ verticalAlign: 'middle', marginRight: 3 }} />{highScore}
              </div>
            </div>
            <div className="comic-card" style={{ padding: '10px 16px', background: timeLeft <= 5 && playing ? '#fee2e2' : '#fffdf8', textAlign: 'center', minWidth: 92 }}>
              <div style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', color: 'var(--muted-fg)' }}>Time</div>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 900, color: timeLeft <= 5 && playing ? '#cf2e1a' : '#241207' }}>
                {timeLeft}s
              </div>
            </div>
          </div>
        </div>

        {/* Arcade Arena */}
        <div
          className="arcade-arena"
          style={{
            position: 'relative',
            height: 360,
            borderRadius: 30,
            border: '4px solid var(--fg)',
            background:
              'radial-gradient(circle at 50% 45%, #3c2010 0%, #1c0e06 100%)',
            boxShadow: '0 12px 0 0 var(--fg), inset 0 0 60px rgba(0,0,0,0.65)',
            overflow: 'hidden',
            userSelect: 'none',
          }}
        >
          {/* Subtle grid floor lines */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(255,190,38,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,190,38,0.08) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
              pointerEvents: 'none',
            }}
          />

          {/* Combo badge */}
          {playing && combo >= 2 && (
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 16,
                background: combo >= 5 ? '#f05414' : '#ffbe26',
                color: combo >= 5 ? '#fff' : '#241207',
                border: '2.5px solid #fff',
                borderRadius: 999,
                padding: '4px 12px',
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                zIndex: 8,
                animation: 'qk-pop-in 0.2s ease',
              }}
            >
              <Flame size={14} /> {combo}× COMBO {combo >= 5 ? '(DOUBLE PTS!)' : ''}
            </div>
          )}

          {/* Start / Game Over Overlay */}
          {!playing && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 20,
                zIndex: 12,
                background: 'rgba(20, 9, 4, 0.55)',
                backdropFilter: 'blur(3px)',
              }}
            >
              <div style={{ fontSize: 56, marginBottom: 8, animation: 'qk-hop 1.4s ease-in-out infinite' }}>
                {gameOver ? (score >= highScore ? '🏆' : '😭') : '🥟'}
              </div>
              <h3 className="font-display" style={{ fontSize: 32, fontWeight: 900, color: '#fff5e1', margin: '0 0 8px' }}>
                {gameOver ? `Final Score: ${score}` : 'Ready for Samosa Heist?'}
              </h3>
              <p style={{ color: '#ffdf8a', fontWeight: 700, fontSize: 15, margin: '0 0 20px', maxWidth: 420 }}>
                {gameOver
                  ? score >= 120
                    ? 'LEGENDARY BHUKKAD! Judges se full marks demand karo!'
                    : 'Aunty ki chappal se maar khayi kya? Dobara try kar!'
                  : 'Tap fast! Samosa +10, Chai +15, Biscuit +20, Chappal -15!'}
              </p>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Apna naam (leaderboard ke liye)"
                style={{
                  marginBottom: 14,
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: '2.5px solid #ffbe26',
                  background: '#241207',
                  color: '#fff5e1',
                  fontWeight: 700,
                  fontSize: 13.5,
                  textAlign: 'center',
                  outline: 'none',
                  width: 240,
                }}
              />
              <button className="comic-btn comic-btn-turmeric" style={{ fontSize: 17, padding: '14px 30px' }} onClick={startGame}>
                {gameOver ? <RotateCcw size={19} /> : <Play size={19} />}
                {gameOver ? 'Dobara Khelo!' : 'START GAME'}
              </button>
              {leaderboard.length > 0 && (
                <div style={{ marginTop: 14, fontSize: 12, color: '#fff5e1', opacity: 0.9, fontWeight: 700 }}>
                  🏆 Top: {leaderboard.slice(0, 3).map((e, i) => `#${i + 1} ${e.name} (${e.score})`).join(' · ')}
                </div>
              )}
            </div>
          )}

          {/* Spawned Targets */}
          {playing &&
            targets.map((t) => (
              <button
                key={t.id}
                onClick={(e) => hitTarget(t, e)}
                aria-label={t.id}
                style={{
                  position: 'absolute',
                  left: `${t.x}%`,
                  top: `${t.y}%`,
                  transform: 'translate(-50%, -50%)',
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  border: `3.5px solid ${t.bad ? '#ff4d4d' : '#ffbe26'}`,
                  background: t.bad ? 'rgba(207, 46, 26, 0.28)' : 'rgba(255, 245, 225, 0.16)',
                  fontSize: 38,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: t.bad ? '0 0 24px rgba(255,77,77,0.75)' : '0 0 22px rgba(255,190,38,0.55)',
                  animation: 'qk-pop-in 0.22s ease',
                  zIndex: 6,
                }}
              >
                {t.emoji}
              </button>
            ))}

          {/* Floating score pops */}
          {pops.map((p) => (
            <div
              key={p.id}
              className="font-display"
              style={{
                position: 'absolute',
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -80%)',
                color: p.color,
                fontSize: 22,
                fontWeight: 900,
                textShadow: '0 3px 0 #000',
                pointerEvents: 'none',
                animation: 'qk-pop-in 0.2s ease',
                zIndex: 10,
              }}
            >
              {p.text}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
