import { useState } from 'react'
import { playPop } from '../lib/sound'

const STICKER_QUIPS = [
  'Ouch! Dheere maar bhai!',
  'Garam hai, haath jalega!',
  'Aunty ne dekh liya!',
  'Stickers free hain, samosa ₹15 ka!',
  'Slap recorded in Aunty ki diary!',
  'Isse tez padhai kar leta to topper hota!',
]

export function TextSticker({
  text,
  sub,
  bg = '#f05414',
  color = '#fff9f0',
  rotate = '-6deg',
  className = '',
  style = {},
  onSlap,
}) {
  const [popMsg, setPopMsg] = useState(null)

  const handleClick = (e) => {
    playPop(380 + Math.random() * 240)
    const msg = STICKER_QUIPS[Math.floor(Math.random() * STICKER_QUIPS.length)]
    setPopMsg(msg)
    setTimeout(() => setPopMsg(null), 1500)
    if (onSlap) onSlap(e)
  }

  return (
    <div
      className={`sticker-chip sticker-float ${className}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick(e)}
      style={{
        background: bg,
        color,
        '--rot': rotate,
        transform: `rotate(${rotate})`,
        ...style,
      }}
      title="Click karke dekho!"
    >
      <span style={{ fontSize: 12.5, letterSpacing: '0.04em' }}>{text}</span>
      {sub && (
        <span style={{ fontSize: 9.5, opacity: 0.92, marginTop: 2, letterSpacing: '0.05em' }}>
          {sub}
        </span>
      )}
      {popMsg && (
        <span
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 10px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#241207',
            color: '#fff5e1',
            padding: '5px 11px',
            borderRadius: 10,
            fontSize: 11,
            whiteSpace: 'nowrap',
            border: '2px solid #ffbe26',
            pointerEvents: 'none',
            animation: 'qk-pop-in 0.2s ease',
            zIndex: 60,
          }}
        >
          {popMsg}
        </span>
      )}
    </div>
  )
}

export function ImageSticker({
  src,
  alt,
  caption,
  size = 128,
  rotate = '-8deg',
  dark = false,
  className = '',
  style = {},
  onClick,
}) {
  const [clicked, setClicked] = useState(false)

  const handleClick = (e) => {
    playPop(540)
    setClicked(true)
    setTimeout(() => setClicked(false), 680)
    if (onClick) onClick(e)
  }

  return (
    <div
      className={`${dark ? 'sticker-badge-dark' : 'sticker-blend-wrap'} sticker-float ${className}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick(e)}
      style={{
        width: size,
        height: size,
        '--rot': rotate,
        transform: `rotate(${rotate})`,
        flexShrink: 0,
        ...style,
      }}
      title={caption || alt}
    >
      <img src={src} alt={alt} />
      {clicked && (
        <span
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            background: '#f05414',
            color: '#fff9f0',
            border: '2.5px solid #241207',
            borderRadius: 999,
            padding: '2px 8px',
            fontSize: 10,
            fontWeight: 900,
            fontFamily: 'var(--font-display)',
            animation: 'qk-pop-in 0.2s ease',
            boxShadow: '0 2px 0 #241207',
            zIndex: 10,
          }}
        >
          BOOP!
        </span>
      )}
      {caption && (
        <div
          style={{
            position: 'absolute',
            bottom: dark ? 6 : -2,
            left: '50%',
            transform: 'translateX(-50%) rotate(-2deg)',
            background: '#241207',
            color: '#ffbe26',
            fontSize: 9.5,
            fontWeight: 900,
            padding: '3px 9px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
            border: '2px solid #fffdf8',
            boxShadow: '0 3px 0 rgba(36,18,7,0.45)',
            letterSpacing: '0.04em',
            zIndex: 8,
          }}
        >
          {caption}
        </div>
      )}
    </div>
  )
}
