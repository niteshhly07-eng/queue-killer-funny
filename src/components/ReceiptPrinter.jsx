import { useState, useEffect } from 'react'
import { Printer, Plus, Minus, Sparkles } from 'lucide-react'
import confetti from 'canvas-confetti'
import { playPop, playFanfare } from '../lib/sound'
import { api } from '../lib/api'
import { formatMoney } from '../lib/currency'

const RECEIPT_ITEMS = [
  { id: 'samosa', name: 'Garam Samosa', price: 15, emoji: '🥟' },
  { id: 'chai', name: 'Cutting Chai', price: 12, emoji: '☕' },
  { id: 'maggi', name: '2-Min Scam Maggi', price: 30, emoji: '🍜' },
  { id: 'vada', name: 'Vada Pav Bomb', price: 18, emoji: '🍔' },
  { id: 'chutney', name: 'Extra Chutney (Risky)', price: 0, emoji: '🥣' },
]

const FUNNY_FEES = [
  { label: '“Friend Aa Raha Hai” Tax', amt: 99 },
  { label: 'Aunty Eye-Contact Fee', amt: 45 },
  { label: 'Class Bunk Insurance', amt: 25 },
  { label: 'Izzat Discount (Sorry)', amt: -2 },
]

export function ReceiptPrinter({ currency = 'samosa', initialReceipts, onShowToast }) {
  const [cart, setCart] = useState({ samosa: 2, chai: 1, chutney: 1 })
  const [buyer, setBuyer] = useState('Nitesh Pal')
  const [printKey, setPrintKey] = useState(0)
  const [billNo, setBillNo] = useState('QK-LIVE')
  const [recentBills, setRecentBills] = useState(initialReceipts || [])

  useEffect(() => {
    if (initialReceipts?.length) setRecentBills(initialReceipts)
  }, [initialReceipts])

  const adjust = (id, delta) => {
    playPop(delta > 0 ? 520 : 320)
    setCart((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }))
  }

  const subTotal = RECEIPT_ITEMS.reduce((acc, it) => acc + (cart[it.id] || 0) * it.price, 0)
  const feesTotal = FUNNY_FEES.reduce((acc, f) => acc + f.amt, 0)
  const grandTotal = Math.max(0, subTotal + feesTotal)

  const handlePrint = async () => {
    playFanfare()
    const items = RECEIPT_ITEMS
      .filter((i) => (cart[i.id] || 0) > 0)
      .map((i) => ({ name: i.name, qty: cart[i.id], price: i.price }))
    try {
      const data = await api.saveReceipt(buyer, items)
      setBillNo(data.receipt.billNo)
      setRecentBills(data.recentReceipts || [])
      onShowToast(`🧾 Bill #${data.receipt.billNo} DB mein save! Total ₹${data.receipt.total}`)
    } catch {
      onShowToast(`🧾 Bill printed! Total ₹${grandTotal} — Google Pay nahi chalega, cash lao!`)
    }
    setPrintKey((k) => k + 1)
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } })
  }

  return (
    <section
      id="receipt"
      aria-labelledby="receipt-heading"
      className="section-pad"
      style={{
        background: 'linear-gradient(135deg, #dff6e7 0%, #c6eed4 100%)',
        borderTop: '4px solid var(--fg)',
        borderBottom: '4px solid var(--fg)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="section-bg-num" aria-hidden="true" style={{ color: 'rgba(34,122,72,0.1)' }}>06</div>

      <div className="container reveal">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 40, alignItems: 'center' }}>
          {/* LEFT: ORDER BUILDER */}
          <div>
            <span className="eyebrow-pill" style={{ background: '#fffdf8' }}>
              🧾 Viral Bill Generator
            </span>
            <h2 id="receipt-heading" className="section-heading">
              Apna Canteen Bill Print Karo!
            </h2>
            <p className="section-sub" style={{ color: '#244030', fontWeight: 600, marginBottom: 20 }}>
              Order chuno aur dekho Aunty ka asli GST — <em>Gussa, Sarcasm &amp; Taana Tax!</em>
            </p>

            <input
              type="text"
              value={buyer}
              onChange={(e) => setBuyer(e.target.value)}
              placeholder="Apna naam likho..."
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 14,
                border: '3px solid var(--fg)',
                background: '#fffdf8',
                fontSize: 15,
                fontWeight: 800,
                marginBottom: 14,
                outline: 'none',
              }}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
              {RECEIPT_ITEMS.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#fffdf8',
                    border: '2.5px solid var(--fg)',
                    borderRadius: 14,
                    padding: '10px 14px',
                    boxShadow: '0 4px 0 var(--fg)',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 14.5 }}>
                    <span style={{ marginRight: 8, fontSize: 20 }}>{item.emoji}</span>
                    {item.name}{' '}
                    <span style={{ color: 'var(--primary)' }}>{formatMoney(item.price, currency)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button className="icon-pill" style={{ padding: '4px 8px' }} onClick={() => adjust(item.id, -1)}>
                      <Minus size={14} />
                    </button>
                    <span className="font-display" style={{ fontWeight: 900, minWidth: 20, textAlign: 'center', fontSize: 16 }}>
                      {cart[item.id] || 0}
                    </span>
                    <button className="icon-pill" style={{ padding: '4px 8px', background: 'var(--turmeric)' }} onClick={() => adjust(item.id, 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button className="comic-btn" style={{ width: '100%', fontSize: 16 }} onClick={handlePrint}>
              <Printer size={19} /> Receipt Print Karo (Khat-Khat!)
            </button>
          </div>

          {/* RIGHT: THERMAL PAPER RECEIPT */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Printer Slot */}
            <div
              style={{
                width: '100%',
                maxWidth: 380,
                height: 24,
                background: '#241207',
                borderRadius: 12,
                boxShadow: '0 6px 0 #000',
                position: 'relative',
                zIndex: 5,
              }}
            >
              <div style={{ width: '88%', height: 6, background: '#000', borderRadius: 99, margin: '9px auto' }} />
            </div>

            {/* Jagged Paper Receipt */}
            <div
              key={printKey}
              className="thermal-receipt"
              style={{
                width: '92%',
                maxWidth: 350,
                background: '#fffdf8',
                color: '#241207',
                borderLeft: '3px solid #241207',
                borderRight: '3px solid #241207',
                padding: '22px 22px 28px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 12.5,
                boxShadow: '0 16px 32px rgba(36,18,7,0.22)',
                animation: 'qk-receipt-drop 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                position: 'relative',
                marginTop: -6,
              }}
            >
              <div style={{ textAlign: 'center', borderBottom: '2px dashed #241207', paddingBottom: 10, marginBottom: 10 }}>
                <div className="font-display" style={{ fontSize: 21, fontWeight: 900, letterSpacing: '0.02em' }}>
                  QUEUEKILLER CANTEEN
                </div>
                <div style={{ fontSize: 10.5, fontWeight: 700 }}>Xplore.exe · Bhopal · Bill #{billNo}</div>
                <div style={{ fontSize: 10.5 }}>Customer: <strong>{buyer || 'Anonymous Bhukkad'}</strong></div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, borderBottom: '2px dashed #241207', paddingBottom: 10, marginBottom: 10 }}>
                {RECEIPT_ITEMS.filter((i) => (cart[i.id] || 0) > 0).map((it) => (
                  <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{cart[it.id]}× {it.name}</span>
                    <span>{formatMoney(cart[it.id] * it.price, currency)}</span>
                  </div>
                ))}
                {subTotal === 0 && <div style={{ opacity: 0.6 }}>Hawa khane aaye ho kya?</div>}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11.5, borderBottom: '2px dashed #241207', paddingBottom: 10, marginBottom: 10 }}>
                {FUNNY_FEES.map((f) => (
                  <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', color: f.amt < 0 ? '#227a48' : '#725238' }}>
                    <span>{f.label}</span>
                    <span>{formatMoney(f.amt, currency)}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 900, marginBottom: 12 }}>
                <span>TOTAL PAY</span>
                <span style={{ color: '#f05414' }}>{formatMoney(grandTotal, currency)}</span>
              </div>

              <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 800, color: grandTotal >= 750 ? '#227a48' : '#cf2e1a', marginBottom: 8 }}>
                {grandTotal >= 750
                  ? '✅ 75% Attendance crossed! Exam hall entry pakki!'
                  : `📚 Attendance worth: ${(grandTotal / 10).toFixed(1)}% (need 75% for safe zone!)`}
              </div>

              <div style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, opacity: 0.85 }}>
                <Sparkles size={11} style={{ verticalAlign: 'middle' }} /> NO REFUND · NO UDHAR · NO CHUTNEY FIGHT
              </div>
              <div style={{ textAlign: 'center', fontSize: 10, marginTop: 6, letterSpacing: '0.2em' }}>
                ||||| |||| ||| ||||| ||
              </div>
            </div>

            {recentBills.length > 0 && (
              <div style={{ marginTop: 24, fontSize: 11.5, fontWeight: 800, color: '#244030', textAlign: 'center' }}>
                Saved in DB: {recentBills.slice(0, 3).map((b) => `#${b.billNo} (₹${b.total})`).join(' · ')}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
