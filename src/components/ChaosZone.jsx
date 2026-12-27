import { useState, useEffect } from 'react'
import {
  AlertTriangle,
  RotateCcw,
  X,
  ShieldAlert,
  HeartCrack,
  Loader,
  Check,
  PartyPopper,
  MapPin,
  Copy,
  Megaphone,
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { playBoom, playBuzzer, playPop, playFanfare } from '../lib/sound'
import { speakAsAunty } from '../lib/voice'

const DNP_STAGES = [
  {
    btn: 'DO NOT PRESS',
    sub: 'Aunty ne mana kiya hai miya. Sach mein.',
  },
  {
    btn: 'ABBE KAAHE DABAYA?!',
    sub: 'Warning 1/4 · Chappal nikal chuki hai!',
    aunty: 'अरे मियां, साफ-साफ लिखा था मत दबाना... फिर काइकू दबा दिया?',
    stamp: 'WARNING #1',
    toast: '💥 Screen hila di! Ab bhi time hai ruk jao!',
  },
  {
    btn: 'BAS KAR BHIYA!!',
    sub: 'Warning 2/4 · PAGAL MODE activated!',
    aunty: 'दो बार दबा दिया! अब तो कैंटीन का पूरा तवा हिलेगा मियां!',
    stamp: 'PAGAL ON!',
    toast: '🤪 FULL PAGAL MODE forced ON! Samose girne lage!',
  },
  {
    btn: 'AUNTY AA RI HAIN 🚨',
    sub: 'Warning 3/4 · EMERGENCY SIREN ON!',
    aunty: 'तीसरी बार? अरे कोई पकड़ो इस छोरे को, पूरा सिस्टम हिला दिया!',
    stamp: 'BHOPAL ALERT',
    toast: '🚨 EMERGENCY ALERT: Counter 2 se chappal launch detected!',
  },
  {
    btn: 'LAST CHANCE 💀',
    sub: 'Warning 4/4 · Page hilne wala hai!',
    aunty: 'चौथी बार?! अब तो सीधी हवाई चप्पल भोजताल से उड़ के आएगी!',
    stamp: 'NO MERCY',
    toast: '🩴 CHAPPAL STORM + EARTHQUAKE! Sab pakad ke baitho!',
  },
]

const LIFE_DECISIONS = [
  { id: 'eng', emoji: '🎓', label: 'Engineering / College le liya' },
  { id: 'ex', emoji: '📱', label: 'Ex ko 2 AM pe “hi” bheja' },
  { id: 'diet', emoji: '🥗', label: '“Kal se pakka diet” bola' },
  { id: '8am', emoji: '😴', label: '8 AM class mein alarm band kiya' },
  { id: 'ketchup', emoji: '🍅', label: 'Samosa ke saath ketchup liya' },
  { id: 'group', emoji: '😩', label: 'Group project akele banaya' },
  { id: 'chai', emoji: '☕', label: 'Cutting chai pi li' },
  { id: 'samosa', emoji: '🥟', label: 'Garam samosa khaa liya' },
  { id: 'assign', emoji: '⏰', label: 'Assignment subah 5 baje likha' },
]

const BHOPAL_EXCUSES = [
  'Sir, hostel router 3rd floor pe sirf 1 dandi pakad ra tha — PDF Board Office signal pe atak gaya!',
  'Sir, Kolar Road se MP Nagar nikalte hi auto wale ne “shortcut” bolke Upper Lake ghuma diya!',
  'Sir, upload 99% pe tha par canteen mein fresh samosa nikal aaya — priority samjho sir.',
  'Sir, hostel mess ki sabzi dekh ke laptop ne khud hi shutdown maang liya!',
  'Sir, New Market mein parking dhoondhte-dhoondhte poori evening nikal gayi, submission miss ho gaya!',
  'Sir, hostel Wi-Fi itna slow hai ki Google bhi keh ra “kal subah try karna beta.”',
]

export function ChaosZone({
  chaos,
  dramaMode,
  dramaCount = 0,
  onToggleDrama,
  onTriggerDrama,
  queueLength = 8,
  onEnableChaos,
  onDisableChaos,
  onShake,
  onTriggerChappal,
  onShowToast,
  onBurst,
}) {
  // ---- Giant DO NOT PRESS state ----
  const [pressCount, setPressCount] = useState(0)
  const [strobe, setStrobe] = useState(false)
  const [stampKey, setStampKey] = useState(0)
  const [meltdown, setMeltdown] = useState(false)

  // ---- Cursed Captcha state ----
  const [captchaOpen, setCaptchaOpen] = useState(false)
  const [selected, setSelected] = useState({})
  const [captchaMsg, setCaptchaMsg] = useState('')
  const [captchaSolved, setCaptchaSolved] = useState(false)

  // ---- Emotional Blackmail state ----
  const [blackmailOpen, setBlackmailOpen] = useState(false)
  const [leaveBtnOffset, setLeaveBtnOffset] = useState({ x: 0, y: 0, scale: 1 })
  const [leaveTries, setLeaveTries] = useState(0)

  // ---- Bribery Loading Bar state ----
  const [bribeOpen, setBribeOpen] = useState(false)
  const [progress, setProgress] = useState(12)
  const [bribeStep, setBribeStep] = useState(0)
  const [bribeDone, setBribeDone] = useState(false)
  const [bribeMsg, setBribeMsg] = useState('')

  // ---- Reverse Logic state ----
  const [cancelCount, setCancelCount] = useState(0)
  const [reverseStampKey, setReverseStampKey] = useState(0)

  // ---- Bhopal Inside Joke state ----
  const [bhopalOpen, setBhopalOpen] = useState(false)
  const [excuseIdx, setExcuseIdx] = useState(0)
  const [mpNagarMin, setMpNagarMin] = useState(22)
  const [copiedExcuse, setCopiedExcuse] = useState(false)

  useEffect(() => {
    if (!bribeOpen || bribeDone || progress >= 99) return
    const timer = setTimeout(() => {
      setProgress((p) => {
        if (p < 70) return Math.min(99, p + 18)
        if (p < 95) return Math.min(99, p + 7)
        return 99
      })
    }, 180)
    return () => clearTimeout(timer)
  }, [bribeOpen, progress, bribeDone])

  const stage = DNP_STAGES[Math.min(pressCount, DNP_STAGES.length - 1)]

  const triggerQuakeTilt = () => {
    document.body.classList.add('qk-tilt-quake')
    setTimeout(() => document.body.classList.remove('qk-tilt-quake'), 1900)
  }

  const handlePress = (e) => {
    const next = pressCount + 1
    setPressCount(next)
    setStampKey((k) => k + 1)
    const cx = e.clientX || window.innerWidth / 2
    const cy = e.clientY || window.innerHeight / 2

    if (next === 1) {
      playBoom()
      onShake()
      onTriggerChappal()
      onBurst(cx, cy, ['⚠️', '🩴', '💥', '😱'])
      onShowToast(DNP_STAGES[1].toast)
      speakAsAunty(DNP_STAGES[1].aunty, 'spicy')
      return
    }
    if (next === 2) {
      playFanfare()
      onShake()
      if (!chaos) onEnableChaos()
      confetti({ particleCount: 130, spread: 95, origin: { y: 0.6 }, colors: ['#f05414', '#ffbe26', '#cf2e1a', '#227a48'] })
      onBurst(cx, cy, ['🤪', '🥟', '☕', '🔥'])
      onShowToast(DNP_STAGES[2].toast)
      speakAsAunty(DNP_STAGES[2].aunty, 'extra')
      return
    }
    if (next === 3) {
      playBuzzer()
      onShake()
      setStrobe(true)
      setTimeout(() => setStrobe(false), 1800)
      onTriggerChappal()
      onBurst(cx, cy, ['🚨', '🌶️', '💀', '🔥'])
      onShowToast(DNP_STAGES[3].toast)
      speakAsAunty(DNP_STAGES[3].aunty, 'extra')
      return
    }
    if (next === 4) {
      playBoom()
      onShake()
      triggerQuakeTilt()
      setStrobe(true)
      setTimeout(() => setStrobe(false), 2000)
      onTriggerChappal()
      setTimeout(() => onTriggerChappal(), 380)
      setTimeout(() => onTriggerChappal(), 760)
      onBurst(cx, cy, ['🩴', '🩴', '💥', '🌋'])
      onShowToast(DNP_STAGES[4].toast)
      speakAsAunty(DNP_STAGES[4].aunty, 'extra')
      return
    }

    playBoom()
    setTimeout(() => playFanfare(), 250)
    onShake()
    triggerQuakeTilt()
    if (!chaos) onEnableChaos()
    confetti({ particleCount: 220, spread: 120, origin: { y: 0.5 }, colors: ['#ff2e2e', '#ffbe26', '#f05414', '#fff5e1'] })
    onShowToast('💀 FULL MELTDOWN! Aunty ne poora system seize kar liya!')
    speakAsAunty('पांचवीं बार?! बस बहुत हो गया मियां, अब तेरा पूरा सिस्टम जब्त!', 'extra')
    setMeltdown(true)
  }

  const handleReset = () => {
    setPressCount(0)
    setMeltdown(false)
    setStrobe(false)
    document.body.classList.remove('qk-tilt-quake')
    if (onDisableChaos) onDisableChaos()
    onShowToast('😇 Sab shaant ho gaya miya. Ab dobara mat dabana!')
  }

  // Captcha helpers
  const openCaptcha = () => {
    playPop(440)
    setSelected({})
    setCaptchaMsg('')
    setCaptchaSolved(false)
    setCaptchaOpen(true)
  }

  const verifyCaptcha = () => {
    const picked = Object.keys(selected).filter((k) => selected[k])
    if (picked.includes('chai') || picked.includes('samosa')) {
      playBuzzer()
      onShake()
      setCaptchaMsg('❌ Chai aur Samosa kabhi galat decision ni hote miya! Uncheck karo!')
      speakAsAunty('चाय और समोसा गलत फैसला नी होते मियां, हटाओ उनको!', 'spicy')
      return
    }
    if (!picked.includes('eng')) {
      playBuzzer()
      setCaptchaMsg('❌ Jhooth mat bolo! “Engineering / College le liya” bhool gaye kya? 😂')
      return
    }
    if (picked.length < 3) {
      playBuzzer()
      setCaptchaMsg('⚠️ Kam se kam 3 galat life decisions toh maano bhiya!')
      return
    }
    playFanfare()
    setCaptchaSolved(true)
    confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } })
    onShowToast('✅ Human Verified! Confirmed 100% dukhi student.')
    speakAsAunty('हां मियां, अब लगे असली इंसान! चलो जाओ समोसा खाओ।', 'mild')
  }

  // Blackmail helpers
  const openBlackmail = () => {
    playBoom()
    setLeaveBtnOffset({ x: 0, y: 0, scale: 1 })
    setLeaveTries(0)
    setBlackmailOpen(true)
    speakAsAunty('जा रे हो क्या मियां? आंटी का तवा ठंडा पड़ जाएगा!', 'mild')
  }

  const dodgeLeave = () => {
    playBuzzer()
    const next = leaveTries + 1
    setLeaveTries(next)
    setLeaveBtnOffset({
      x: (Math.random() > 0.5 ? 1 : -1) * (25 + Math.random() * 45),
      y: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 24),
      scale: Math.max(0.55, 1 - next * 0.1),
    })
    onShowToast(
      next === 1
        ? '😢 Sach mein jaare ho? Samosa ro raha hai!'
        : next === 2
          ? '💔 Aunty ki aankhon mein aansoo aa gaye!'
          : '🙏 Dekho button bhi chhota ho gaya sharam se!',
    )
  }

  // Bribery bar helpers
  const openBribe = () => {
    playPop(420)
    setProgress(12)
    setBribeStep(0)
    setBribeDone(false)
    setBribeMsg('')
    setBribeOpen(true)
  }

  const giveBribe = (nextPct, reply, e) => {
    if (bribeDone) return
    playPop(580)
    setProgress(nextPct)
    setBribeStep((s) => s + 1)
    setBribeMsg(reply)
    if (e) onBurst(e.clientX, e.clientY, ['🥟', '☕', '💸', '✨'])
    if (nextPct >= 100) {
      playFanfare()
      setBribeDone(true)
      confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } })
      onShowToast('🤝 Rishwat accepted! Loading 100% ho gaya miya!')
      speakAsAunty('वाह मियां, पहले बोल देते... अब हो गया सौ प्रतिशत लोड!', 'mild')
    } else {
      speakAsAunty(reply, 'spicy')
    }
  }

  const handleReverseCancel = (e) => {
    const next = cancelCount + 1
    setCancelCount(next)
    setReverseStampKey((k) => k + 1)
    playFanfare()
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#22c55e', '#ffbe26', '#f05414', '#fff5e1'],
    })
    onBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, ['🎉', '🥟', '🥳', '✨'])
    onShowToast(`🥟 Aree ruk miya! Ghar jaane ki jagah ${next * 2}× Garam Samosa pack ho gaye!`)
    speakAsAunty('घर? अरे ना भिया, अभी तो गरमा-गरम दो समोसे पैक किए हैं तेरे लिए!', 'mild')
  }

  const openBhopalModal = () => {
    playPop(520)
    setMpNagarMin(16 + Math.floor(Math.random() * 19))
    setBhopalOpen(true)
  }

  const nextExcuse = () => {
    playPop(560)
    setCopiedExcuse(false)
    const next = (excuseIdx + 1) % BHOPAL_EXCUSES.length
    setExcuseIdx(next)
    setMpNagarMin(16 + Math.floor(Math.random() * 19))
    speakAsAunty('लो मियां, एक और भोपाली बहाना तैयार है!', 'mild')
  }

  const copyExcuse = async () => {
    try {
      await navigator.clipboard.writeText(BHOPAL_EXCUSES[excuseIdx])
      setCopiedExcuse(true)
      playPop(600)
      onShowToast('📋 Bahana copied! Sir ko WhatsApp pe bhej do!')
      setTimeout(() => setCopiedExcuse(false), 1800)
    } catch {
      onShowToast('Bahana ready hai miya!')
    }
  }

  return (
    <section
      id="chaos-zone"
      aria-labelledby="chaos-zone-heading"
      style={{
        background: 'radial-gradient(circle at 26% 50%, #4b150d 0%, #1b0b07 68%)',
        color: '#fff5e1',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="hazard-stripe" aria-hidden="true" />
      {strobe && <div className="dnp-strobe-overlay" aria-hidden="true" />}

      <div className="container reveal" style={{ padding: '68px 22px', position: 'relative', zIndex: 2 }}>
        <div style={{ textAlign: 'center', marginBottom: 42 }}>
          <span
            className="eyebrow-pill"
            style={{ background: '#ffbe26', color: '#241207', borderColor: '#000', boxShadow: '0 4px 0 #000' }}
          >
            <AlertTriangle size={14} /> High Voltage · Chaos &amp; Sabotage UX
          </span>
          <h2
            id="chaos-zone-heading"
            className="font-display"
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.7rem)',
              fontWeight: 900,
              margin: '14px 0 10px',
              letterSpacing: '-0.03em',
              lineHeight: 1.02,
            }}
          >
            Isko bilkul{' '}
            <span style={{ color: '#ff4b3e', textShadow: '0 4px 0 #000' }}>mat dabana</span>{' '}
            — aur tang bhi ho jao.
          </h2>
          <p style={{ fontSize: 16.5, color: 'rgba(255,245,225,0.76)', maxWidth: 600, margin: '0 auto', fontWeight: 600 }}>
            Left mein ek ziddi emergency button, right mein 3 hostile UX traps jo user ko poora pareshan kar denge!
          </p>
        </div>

        {/* UNIFIED 2-COLUMN SHOWCASE */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 40,
            alignItems: 'center',
          }}
        >
          {/* LEFT: GIANT DO NOT PRESS BUTTON */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {pressCount > 0 && (
                <div
                  key={stampKey}
                  className="stamp-badge stamp-slam"
                  style={{
                    position: 'absolute',
                    top: -26,
                    right: -24,
                    fontSize: 13.5,
                    background: '#ffbe26',
                    color: '#241207',
                    borderColor: '#000',
                    zIndex: 10,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {stage.stamp || 'UNHINGED!'}
                </div>
              )}

              <button
                type="button"
                onClick={handlePress}
                className={`giant-dnp-btn ${pressCount >= 3 ? 'dnp-critical' : ''}`}
              >
                <span className="giant-dnp-inner">
                  <AlertTriangle size={34} strokeWidth={2.8} />
                  <span className="giant-dnp-label">{stage.btn}</span>
                  <span style={{ fontSize: 12, fontWeight: 800, opacity: 0.9, letterSpacing: '0.12em' }}>
                    {pressCount === 0 ? 'SERIOUSLY, DON’T' : `PRESSED ${pressCount}×`}
                  </span>
                </span>
              </button>
            </div>

            <p style={{ marginTop: 28, fontSize: 14.5, fontWeight: 700, color: '#ffdf8a' }}>
              {stage.sub}
            </p>

            {pressCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="icon-pill"
                style={{
                  marginTop: 8,
                  background: 'rgba(255,245,225,0.12)',
                  color: '#fff5e1',
                  borderColor: 'rgba(255,245,225,0.45)',
                }}
              >
                <RotateCcw size={14} /> Sorry Aunty, shaant kar do
              </button>
            )}
          </div>

          {/* RIGHT: 3 HOSTILE / SABOTAGE UX CARDS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* 1. Cursed Captcha */}
            <div
              className="comic-card"
              style={{
                padding: 20,
                background: '#fffdf8',
                color: '#241207',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: '#dbeafe',
                  border: '3px solid #241207',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldAlert size={26} color="#1d4ed8" />
              </div>
              <div style={{ flex: 1, minWidth: 170 }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 3px' }}>
                  Cursed Captcha
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted-fg)', margin: 0, lineHeight: 1.4 }}>
                  Apne <strong>galat life decisions</strong> select karke prove karo tum insaan ho!
                </p>
              </div>
              <button className="comic-btn" style={{ padding: '10px 15px', fontSize: 13 }} onClick={openCaptcha}>
                Verify Dukhi
              </button>
            </div>

            {/* 2. Emotional Blackmail */}
            <div
              className="comic-card"
              style={{
                padding: 20,
                background: '#fffdf8',
                color: '#241207',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: '#fee2e2',
                  border: '3px solid #241207',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <HeartCrack size={26} color="#cf2e1a" />
              </div>
              <div style={{ flex: 1, minWidth: 170 }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 3px' }}>
                  Emotional Blackmail
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted-fg)', margin: 0, lineHeight: 1.4 }}>
                  Exit try karo aur Aunty ka <strong>full Bollywood rona-dhona</strong> jhelo!
                </p>
              </div>
              <button className="comic-btn comic-btn-chili" style={{ padding: '10px 15px', fontSize: 13 }} onClick={openBlackmail}>
                Try to Leave
              </button>
            </div>

            {/* 3. Rishwat Loading Bar */}
            <div
              className="comic-card"
              style={{
                padding: 20,
                background: '#fffdf8',
                color: '#241207',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: '#fef3c7',
                  border: '3px solid #241207',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Loader size={26} color="#b45309" />
              </div>
              <div style={{ flex: 1, minWidth: 170 }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 3px' }}>
                  Rishwat Loading Bar
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted-fg)', margin: 0, lineHeight: 1.4 }}>
                  <strong>99.0%</strong> pe atak jaata hai aur aage badhne ko <strong>rishwat</strong> maangta hai!
                </p>
              </div>
              <button className="comic-btn comic-btn-turmeric" style={{ padding: '10px 15px', fontSize: 13 }} onClick={openBribe}>
                Start Loading
              </button>
            </div>

            {/* 4. Reverse Logic */}
            <div
              className="comic-card"
              style={{
                padding: 20,
                background: '#fffdf8',
                color: '#241207',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
                position: 'relative',
              }}
            >
              {cancelCount > 0 && (
                <div
                  key={reverseStampKey}
                  className="stamp-badge stamp-slam"
                  style={{
                    position: 'absolute',
                    top: -14,
                    right: 14,
                    fontSize: 10.5,
                    background: '#dcfce7',
                    borderColor: '#227a48',
                    color: '#227a48',
                  }}
                >
                  CONFIRMED ×{cancelCount * 2}!
                </div>
              )}
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: '#dcfce7',
                  border: '3px solid #241207',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <PartyPopper size={26} color="#227a48" />
              </div>
              <div style={{ flex: 1, minWidth: 170 }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 3px' }}>
                  Ulta-Pulta Counter
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted-fg)', margin: 0, lineHeight: 1.4 }}>
                  Yahan bhaag ke nikalna chaho toh <strong>aur zyada Samosa</strong> mil jaata hai miya!
                </p>
              </div>
              <button className="comic-btn comic-btn-leaf" style={{ padding: '10px 15px', fontSize: 13 }} onClick={handleReverseCancel}>
                Ghar Jaao 👋
              </button>
            </div>

            {/* 5. Bhopal Inside Joke */}
            <div
              className="comic-card"
              style={{
                padding: 20,
                background: '#fffdf8',
                color: '#241207',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: '#f3e8ff',
                  border: '3px solid #241207',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <MapPin size={26} color="#7e22ce" />
              </div>
              <div style={{ flex: 1, minWidth: 170 }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 3px' }}>
                  MP Nagar vs Canteen
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted-fg)', margin: 0, lineHeight: 1.4 }}>
                  Live signal race + 1-tap <strong>hostel survival bahana</strong> generator!
                </p>
              </div>
              <button
                className="comic-btn"
                style={{ padding: '10px 15px', fontSize: 13, background: 'linear-gradient(180deg, #9333ea 0%, #6b21a8 100%)' }}
                onClick={openBhopalModal}
              >
                Check Scene
              </button>
            </div>

            {/* 6. Dramatic Overreaction */}
            <div
              className="comic-card"
              style={{
                padding: 20,
                background: dramaMode ? '#fef3c7' : '#fffdf8',
                color: '#241207',
                borderColor: dramaMode ? '#cf2e1a' : '#241207',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: dramaMode ? '#fee2e2' : '#ffedd5',
                  border: '3px solid #241207',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Megaphone size={26} color="#cf2e1a" />
              </div>
              <div style={{ flex: 1, minWidth: 170 }}>
                <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: '0 0 3px' }}>
                  Drama Queen Mode
                </h3>
                <p style={{ fontSize: 13, color: 'var(--muted-fg)', margin: 0, lineHeight: 1.4 }}>
                  Har click &amp; typing pe app <strong>roye, panic kare, ya roast mare!</strong> ({dramaCount}×)
                </p>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={`comic-btn ${dramaMode ? 'comic-btn-chili' : 'comic-btn-secondary'}`}
                  style={{ padding: '10px 13px', fontSize: 12.5 }}
                  onClick={onToggleDrama}
                >
                  {dramaMode ? 'ON 🔥' : 'Turn ON'}
                </button>
                <button
                  className="comic-btn comic-btn-turmeric"
                  style={{ padding: '10px 12px', fontSize: 12.5 }}
                  onClick={onTriggerDrama}
                  title="Ek random drama burst!"
                >
                  Panic!
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hazard-stripe" aria-hidden="true" />

      {/* MELTDOWN MODAL */}
      {meltdown && (
        <div className="modal-backdrop" onClick={() => setMeltdown(false)}>
          <div
            className="modal-box"
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#1b0b07', color: '#fff5e1', borderColor: '#ff4b3e', boxShadow: '0 14px 0 #000, 0 0 60px rgba(255,75,62,0.6)', textAlign: 'center' }}
          >
            <button aria-label="Close" onClick={() => setMeltdown(false)} className="icon-pill" style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}>
              <X size={16} />
            </button>
            <div className="stamp-badge stamp-slam" style={{ fontSize: 18, marginBottom: 14, background: '#ffbe26', color: '#241207', borderColor: '#000' }}>
              SYSTEM SEIZED BY AUNTY
            </div>
            <div style={{ fontSize: 64, lineHeight: 1, marginBottom: 8 }}>💀🩴</div>
            <h3 className="font-display" style={{ fontSize: 30, fontWeight: 900, margin: '4px 0 10px', color: '#ffbe26' }}>
              Lo ho gaya poora bawaal!
            </h3>
            <p style={{ fontSize: 14.5, opacity: 0.85, lineHeight: 1.5, margin: '0 0 18px' }}>
              <strong>5 baar</strong> button dabane ka inaam:
              <br />
              🥟 Samosas Saved: <strong>0</strong> · 🩴 Chappals Launched: <strong>47</strong>
              <br />
              📚 Attendance Hack: <strong>+0.0% (padhai kar miya!)</strong>
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="comic-btn comic-btn-turmeric" onClick={handleReset}>
                <RotateCcw size={16} /> Maaf Karo Aunty, Reset!
              </button>
              <button className="comic-btn comic-btn-chili" onClick={() => setMeltdown(false)}>
                Aur Chaos Rakho 😈
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CURSED CAPTCHA MODAL */}
      {captchaOpen && (
        <div className="modal-backdrop" onClick={() => setCaptchaOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500, padding: 24, color: '#241207' }}>
            <button aria-label="Close" onClick={() => setCaptchaOpen(false)} className="icon-pill" style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}>
              <X size={16} />
            </button>
            <div style={{ background: '#1d4ed8', color: '#fff', borderRadius: 16, padding: '14px 18px', border: '3px solid #241207', marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', opacity: 0.85 }}>Not-A-Robot Verification</div>
              <div className="font-display" style={{ fontSize: 21, fontWeight: 900, marginTop: 2 }}>
                Apne saare galat life decisions select karein:
              </div>
            </div>

            {captchaSolved ? (
              <div style={{ textAlign: 'center', padding: '18px 8px' }}>
                <div style={{ fontSize: 64, lineHeight: 1, marginBottom: 8 }}>✅😭</div>
                <h4 className="font-display" style={{ fontSize: 24, fontWeight: 900, margin: '0 0 8px' }}>
                  Confirmed: 100% Asli Insaan!
                </h4>
                <p style={{ fontSize: 14, color: 'var(--muted-fg)', fontWeight: 600, margin: '0 0 18px' }}>
                  Koi robot itne galat faisle nahi le sakta. Jao samosa khao miya!
                </p>
                <button className="comic-btn comic-btn-leaf" onClick={() => setCaptchaOpen(false)}>
                  <Check size={16} /> Shukriya, Chalta Hoon
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
                  {LIFE_DECISIONS.map((tile) => {
                    const active = !!selected[tile.id]
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => {
                          playPop(500)
                          setSelected((prev) => ({ ...prev, [tile.id]: !prev[tile.id] }))
                          setCaptchaMsg('')
                        }}
                        style={{
                          position: 'relative',
                          padding: '10px 6px',
                          borderRadius: 12,
                          border: `3px solid ${active ? '#1d4ed8' : '#241207'}`,
                          background: active ? '#dbeafe' : '#fffdf8',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 4,
                          minHeight: 82,
                          justifyContent: 'center',
                          transform: active ? 'scale(0.95)' : 'scale(1)',
                          transition: 'all 0.14s ease',
                        }}
                      >
                        {active && (
                          <span style={{ position: 'absolute', top: 4, right: 4, width: 18, height: 18, borderRadius: '50%', background: '#1d4ed8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900 }}>
                            ✓
                          </span>
                        )}
                        <span style={{ fontSize: 24 }}>{tile.emoji}</span>
                        <span style={{ fontSize: 10.5, fontWeight: 800, lineHeight: 1.2, textAlign: 'center' }}>{tile.label}</span>
                      </button>
                    )
                  })}
                </div>
                {captchaMsg && (
                  <div style={{ background: '#fee2e2', border: '2px solid #cf2e1a', color: '#991b1b', borderRadius: 12, padding: '8px 12px', fontSize: 12.5, fontWeight: 800, marginBottom: 12 }}>
                    {captchaMsg}
                  </div>
                )}
                <button className="comic-btn" style={{ width: '100%' }} onClick={verifyCaptcha}>
                  Verify Karo
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* EMOTIONAL BLACKMAIL MODAL */}
      {blackmailOpen && (
        <div className="modal-backdrop" onClick={() => setBlackmailOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: 460, color: '#241207' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <img
                src="/images/aunty.webp"
                alt="Sad Aunty"
                style={{ width: 108, height: 108, borderRadius: '50%', objectFit: 'cover', border: '4px solid #cf2e1a', boxShadow: '0 6px 0 #241207', filter: 'grayscale(30%)' }}
              />
            </div>
            <div className="stamp-badge stamp-slam" style={{ marginBottom: 10 }}>💔 DIL TOOT JAYEGA</div>
            <h3 className="font-display" style={{ fontSize: 27, fontWeight: 900, margin: '4px 0 8px' }}>
              Sach mein chhod ke jaare ho miya?
            </h3>
            <p style={{ fontSize: 14.5, color: 'var(--muted-fg)', fontWeight: 600, lineHeight: 1.5, margin: '0 0 20px' }}>
              Agar abhi band kiya toh <strong>Aunty ka tawa thanda pad jayega</strong>, garam samosa akele royega, aur attendance bhi kam lag jayegi!
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
              <button
                className="comic-btn comic-btn-leaf"
                style={{ width: '100%', fontSize: 16, padding: '14px 20px' }}
                onClick={() => {
                  playFanfare()
                  setBlackmailOpen(false)
                  onShowToast('🥰 Shabaash! Aunty ne extra chutney approve kar di!')
                }}
              >
                Ruk Jaata Hoon, Sorry Aunty! 🙏
              </button>
              <button
                type="button"
                onMouseEnter={leaveTries < 3 ? dodgeLeave : undefined}
                onClick={() => {
                  if (leaveTries < 3) {
                    dodgeLeave()
                  } else {
                    playBoom()
                    onTriggerChappal()
                    setBlackmailOpen(false)
                    onShowToast('🩴 Jaao, par yaad rakhna: bhookh wapas yahin laayegi!')
                  }
                }}
                style={{
                  background: 'transparent',
                  border: '1.5px dashed #9ca3af',
                  color: '#6b7280',
                  borderRadius: 10,
                  padding: '6px 12px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transform: `translate(${leaveBtnOffset.x}px, ${leaveBtnOffset.y}px) scale(${leaveBtnOffset.scale})`,
                  transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                Nahi, main patthar dil hoon (Leave)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RISHWAT LOADING BAR MODAL */}
      {bribeOpen && (
        <div className="modal-backdrop" onClick={() => setBribeOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: 470, color: '#241207' }}>
            <button aria-label="Close" onClick={() => setBribeOpen(false)} className="icon-pill" style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}>
              <X size={16} />
            </button>
            <span className="eyebrow-pill" style={{ background: '#fef3c7', marginBottom: 10 }}>
              <AlertTriangle size={14} /> Sarkari Speed Server
            </span>
            <h3 className="font-display" style={{ fontSize: 25, fontWeight: 900, margin: '4px 0 14px' }}>
              {bribeDone ? '🎉 Loading 100% Complete!' : 'Please wait… samosa download ho ra'}
            </h3>
            <div style={{ width: '100%', height: 30, borderRadius: 999, background: '#f2e0c6', border: '3px solid #241207', overflow: 'hidden', marginBottom: 8, position: 'relative' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: bribeDone ? 'linear-gradient(90deg, #22c55e, #16a34a)' : 'linear-gradient(90deg, #f05414, #ffbe26)', transition: 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }} />
              <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 900, color: '#241207' }}>
                {progress.toFixed(1)}%
              </span>
            </div>
            {bribeMsg && (
              <p style={{ fontSize: 13, fontWeight: 800, color: bribeDone ? '#227a48' : '#cf2e1a', margin: '8px 0 12px' }}>
                {bribeMsg}
              </p>
            )}
            {progress >= 99 && !bribeDone && (
              <div style={{ background: '#fff3eb', border: '2.5px dashed #f05414', borderRadius: 16, padding: 14, marginTop: 10 }}>
                <div style={{ fontSize: 13.5, fontWeight: 900, marginBottom: 10 }}>
                  😏 99.0% pe atak gaya miya! Aage badhne ke liye <strong>rishwat</strong> do:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                  <button className="comic-btn" style={{ padding: '8px 12px', fontSize: 12.5 }} onClick={(e) => giveBribe(bribeStep === 0 ? 99.4 : bribeStep === 1 ? 99.8 : 100, bribeStep === 0 ? 'Bas ek chai? Kam se kam samosa bhi do!' : bribeStep === 1 ? 'Aur thodi si meherbani miya…' : 'Chalo maan liya, 100%!', e)}>
                    ☕ 1 Chai Khilao
                  </button>
                  <button className="comic-btn comic-btn-turmeric" style={{ padding: '8px 12px', fontSize: 12.5 }} onClick={(e) => giveBribe(bribeStep === 0 ? 99.6 : 100, bribeStep === 0 ? 'Ek garam samosa?! Almost ho gaya, 1 aur!' : 'Waah bhai jaan! Deal pakki, 100%!', e)}>
                    🥟 1 Samosa Do
                  </button>
                  <button className="comic-btn comic-btn-leaf" style={{ padding: '8px 12px', fontSize: 12.5 }} onClick={(e) => giveBribe(100, 'Pair chhoo liye? Seedha VIP 100% pass!', e)}>
                    🙏 Pair Chhoo Lo
                  </button>
                </div>
              </div>
            )}
            {bribeDone && (
              <button className="comic-btn comic-btn-leaf" style={{ marginTop: 12 }} onClick={() => setBribeOpen(false)}>
                Shabaash, Band Karo
              </button>
            )}
          </div>
        </div>
      )}

      {/* BHOPAL INSIDE JOKE MODAL */}
      {bhopalOpen && (
        <div className="modal-backdrop" onClick={() => setBhopalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480, color: '#241207' }}>
            <button aria-label="Close" onClick={() => setBhopalOpen(false)} className="icon-pill" style={{ position: 'absolute', top: 14, right: 14, padding: 6 }}>
              <X size={16} />
            </button>
            <span className="eyebrow-pill" style={{ background: '#f3e8ff', color: '#6b21a8', marginBottom: 10 }}>
              <MapPin size={14} /> Bhopal Campus Radar
            </span>
            <h3 className="font-display" style={{ fontSize: 25, fontWeight: 900, margin: '4px 0 14px' }}>
              MP Nagar Jam vs Canteen Line
            </h3>

            {/* Live Comparison Bars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800, marginBottom: 4 }}>
                  <span>🚦 Board Office / MP Nagar Signal</span>
                  <span style={{ color: '#cf2e1a' }}>{mpNagarMin} min</span>
                </div>
                <div style={{ height: 14, borderRadius: 99, background: '#f2e0c6', border: '2px solid #241207', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, mpNagarMin * 2.8)}%`, height: '100%', background: '#cf2e1a' }} />
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800, marginBottom: 4 }}>
                  <span>🥟 Apna Canteen Queue</span>
                  <span style={{ color: '#227a48' }}>{Math.max(0, queueLength - 1) * 2} min</span>
                </div>
                <div style={{ height: 14, borderRadius: 99, background: '#f2e0c6', border: '2px solid #241207', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, Math.max(8, (queueLength - 1) * 5.5))}%`, height: '100%', background: '#22c55e' }} />
                </div>
              </div>
            </div>

            <div
              style={{
                background: '#f3e8ff',
                border: '2.5px dashed #7e22ce',
                borderRadius: 16,
                padding: '14px 16px',
                fontSize: 14,
                fontWeight: 700,
                lineHeight: 1.5,
                marginBottom: 14,
              }}
            >
              “{BHOPAL_EXCUSES[excuseIdx]}”
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="comic-btn" style={{ flex: 1, background: 'linear-gradient(180deg, #9333ea 0%, #6b21a8 100%)' }} onClick={nextExcuse}>
                Naya Bahana 🎲
              </button>
              <button className="comic-btn comic-btn-secondary" onClick={copyExcuse}>
                {copiedExcuse ? <Check size={16} /> : <Copy size={16} />}
                {copiedExcuse ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
