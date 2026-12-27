import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Coins, Flame } from 'lucide-react'
import { INITIAL_STOCKS, INVEST_QUOTES } from '../data/canteenData'
import { TextSticker } from './Stickers'
import { playCoin } from '../lib/sound'
import { api } from '../lib/api'
import { formatMoney } from '../lib/currency'

function AreaSparkline({ points, color, id }) {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * 100
    const y = 34 - ((p - min) / range) * 26
    return { x, y }
  })
  const line = coords.map((c) => `${c.x},${c.y}`).join(' ')
  const area = `0,38 ${line} 100,38`
  const last = coords[coords.length - 1]

  return (
    <svg viewBox="0 0 100 40" width="100%" height="44" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.38" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#grad-${id})`} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={line}
      />
      <circle cx={last.x} cy={last.y} r="4" fill={color} stroke="#241207" strokeWidth="1.8" />
    </svg>
  )
}

export function StockExchange({ auntyMood, currency = 'samosa', initialStocks, initialPortfolio, onShowToast, onBurst }) {
  const [stocks, setStocks] = useState(initialStocks || INITIAL_STOCKS)
  const [flashMap, setFlashMap] = useState({})
  const [portfolio, setPortfolio] = useState(initialPortfolio?.balance || 0)
  const [trades, setTrades] = useState(initialPortfolio?.trades || 0)

  useEffect(() => {
    if (initialStocks?.length) setStocks(initialStocks)
  }, [initialStocks])

  useEffect(() => {
    if (initialPortfolio) {
      setPortfolio(initialPortfolio.balance || 0)
      setTrades(initialPortfolio.trades || 0)
    }
  }, [initialPortfolio])

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const data = await api.getStocks()
        if (data?.stocks) {
          setStocks((prev) => {
            const nextFlash = {}
            data.stocks.forEach((ns) => {
              const old = prev.find((p) => p.id === ns.id)
              nextFlash[ns.id] = !old || ns.price >= old.price ? 'up' : 'down'
            })
            setFlashMap(nextFlash)
            return data.stocks
          })
          if (data.portfolio) {
            setPortfolio(data.portfolio.balance)
            setTrades(data.portfolio.trades)
          }
          return
        }
      } catch {
        // fallback local tick if API unreachable
      }
      setStocks((prev) =>
        prev.map((s) => {
          const drift = s.id === 'AUNTY' ? (auntyMood - s.price) * 0.15 : (Math.random() - 0.48) * 1.4
          const delta = drift + (Math.random() - 0.5) * 1.2
          const next = Math.max(s.base * 0.65, Number((s.price + delta).toFixed(1)))
          const change = Number((((next - s.base) / s.base) * 100).toFixed(1))
          return {
            ...s,
            price: s.id === 'AUNTY' ? Math.round(next) : next,
            change,
            history: [...s.history.slice(1), next],
          }
        }),
      )
    }, 2800)
    return () => clearInterval(timer)
  }, [auntyMood])

  const handleInvest = async (stock, e) => {
    try {
      const data = await api.tradeStock(stock.id)
      const { win, delta, quip } = data.trade
      playCoin(win)
      setPortfolio(data.portfolio.balance)
      setTrades(data.portfolio.trades)
      onShowToast(`${win ? '📈' : '📉'} ${stock.ticker}: ${formatMoney(delta, currency, { showSign: true })} — ${quip}`)
      onBurst(e.clientX, e.clientY, win ? ['💸', '📈', '🥟'] : ['😭', '📉', '💀'])
    } catch {
      const win = Math.random() > 0.45
      const amt = win ? Number((1 + Math.random() * 6).toFixed(2)) : -Number((1 + Math.random() * 5).toFixed(2))
      playCoin(win)
      setPortfolio((p) => Number((p + amt).toFixed(2)))
      setTrades((t) => t + 1)
      const pool = win ? INVEST_QUOTES.profit : INVEST_QUOTES.loss
      onShowToast(`${win ? '📈' : '📉'} ${stock.ticker}: ${win ? '+' : ''}₹${amt} — ${pool[Math.floor(Math.random() * pool.length)]}`)
      onBurst(e.clientX, e.clientY, win ? ['💸', '📈', '🥟'] : ['😭', '📉', '💀'])
    }
  }

  return (
    <section
      id="exchange"
      aria-labelledby="exchange-heading"
      className="section-pad"
      style={{ background: '#fffdf8' }}
    >
      <div className="container reveal">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <span className="eyebrow-pill" style={{ background: '#ffebd0' }}>
                <span className="live-dot" /> CSE · Canteen Stock Exchange
              </span>
              <TextSticker
                text="SEBI? Kaun SEBI?"
                sub="Unregistered AF"
                bg="#ffbe26"
                color="#241207"
                rotate="4deg"
              />
            </div>
            <h2 id="exchange-heading" className="section-heading">
              Jo cheezein sach mein matter karti hain, unka market.
            </h2>
            <p className="section-sub">
              Live-ish prices, har 2.6 second mein update. Click karke fake ₹10 invest karo —
              profit hua to pudina chutney, loss hua to Aunty ki daant!
            </p>
          </div>

          <div
            className="comic-card"
            style={{
              padding: '14px 22px',
              background: portfolio >= 0 ? 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)' : 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
              minWidth: 220,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              Tera Fake Portfolio · {trades} trades
            </div>
            <div className="font-display" style={{ fontSize: 32, fontWeight: 900, color: portfolio >= 0 ? 'var(--leaf)' : 'var(--chili)', marginTop: 2 }}>
              {formatMoney(portfolio, currency, { showSign: true })}
            </div>
          </div>
        </div>

        {/* Market Status Bar */}
        <div
          style={{
            marginTop: 22,
            background: '#241207',
            color: '#fff5e1',
            borderRadius: 16,
            border: '3px solid #241207',
            padding: '10px 18px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            fontSize: 12.5,
            fontWeight: 800,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#ffbe26' }}>
            <Flame size={15} /> BULL RUN: SAMOSA FUTURES TO THE MOON 🚀
          </span>
          <span style={{ opacity: 0.78 }}>Exchange Open: 10:00 AM – Jab Tak Tawa Garam Rahe</span>
        </div>

        <div className="stock-grid">
          {stocks.map((s) => {
            const up = s.change >= 0
            return (
              <div
                key={s.id}
                className={`comic-card ${flashMap[s.id] === 'up' ? 'stock-up' : 'stock-down'}`}
                style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                {/* Accent color top band */}
                <div style={{ height: 7, background: s.color }} />
                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                      <span
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 14,
                          background: `${s.color}20`,
                          border: `2.5px solid ${s.color}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 26,
                        }}
                      >
                        {s.emoji}
                      </span>
                      <div>
                        <div className="font-display" style={{ fontWeight: 900, fontSize: 20, letterSpacing: '0.02em' }}>
                          {s.ticker}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted-fg)', fontWeight: 700 }}>{s.company}</div>
                      </div>
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 12,
                        fontWeight: 900,
                        padding: '4px 10px',
                        borderRadius: 999,
                        border: '2px solid var(--fg)',
                        background: up ? '#dcfce7' : '#fee2e2',
                        color: up ? 'var(--leaf)' : 'var(--chili)',
                      }}
                    >
                      {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      {up ? `+${s.change}` : s.change}%
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginTop: 4 }}>
                    <div className="font-display" style={{ fontSize: 30, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
                      {s.unit === '₹' ? formatMoney(s.price, currency) : `${s.price}${s.unit}`}
                    </div>
                    <div style={{ width: 128 }}>
                      <AreaSparkline points={s.history} color={up ? '#227a48' : '#cf2e1a'} id={s.id} />
                    </div>
                  </div>

                  <div style={{ fontSize: 13.5, fontWeight: 800 }}>{s.tag}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted-fg)', fontStyle: 'italic', marginBottom: 4 }}>{s.funnyNote}</div>

                  <button
                    className="comic-btn comic-btn-secondary"
                    style={{ width: '100%', padding: '10px 12px', fontSize: 13, marginTop: 'auto' }}
                    onClick={(e) => handleInvest(s, e)}
                  >
                    <Coins size={15} /> Lagao {formatMoney(10, currency)} ({s.ticker === 'AUNTY' ? 'Chappal Hedge' : 'Jua Khelo'})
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
