// Crisp decorative SVG dividers, awnings, and comic bursts

export function ScallopDivider({ topColor = '#fff6e7', bottomColor = '#fffdf8', flip = false }) {
  return (
    <div
      aria-hidden="true"
      style={{
        lineHeight: 0,
        background: topColor,
        transform: flip ? 'scaleY(-1)' : 'none',
        marginTop: -1,
        marginBottom: -1,
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 1200 42"
        preserveAspectRatio="none"
        style={{ display: 'block', width: '100%', height: 34 }}
      >
        <path
          d="M0,18 Q50,42 100,18 T200,18 T300,18 T400,18 T500,18 T600,18 T700,18 T800,18 T900,18 T1000,18 T1100,18 T1200,18 L1200,42 L0,42 Z"
          fill={bottomColor}
        />
        <path
          d="M0,18 Q50,42 100,18 T200,18 T300,18 T400,18 T500,18 T600,18 T700,18 T800,18 T900,18 T1000,18 T1100,18 T1200,18"
          fill="none"
          stroke="#2a170b"
          strokeWidth="3.2"
        />
      </svg>
    </div>
  )
}

export function ZigZagDivider({ topColor = '#fffdf8', bottomColor = '#2a170b' }) {
  return (
    <div
      aria-hidden="true"
      style={{
        lineHeight: 0,
        background: topColor,
        marginTop: -1,
        marginBottom: -1,
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        style={{ display: 'block', width: '100%', height: 28 }}
      >
        <polygon
          points="0,32 0,16 30,2 60,16 90,2 120,16 150,2 180,16 210,2 240,16 270,2 300,16 330,2 360,16 390,2 420,16 450,2 480,16 510,2 540,16 570,2 600,16 630,2 660,16 690,2 720,16 750,2 780,16 810,2 840,16 870,2 900,16 930,2 960,16 990,2 1020,16 1050,2 1080,16 1110,2 1140,16 1170,2 1200,16 1200,32"
          fill={bottomColor}
        />
      </svg>
    </div>
  )
}

export function CanteenAwning({ stripes = 10, colorA = '#eb5a1c', colorB = '#fff6e7' }) {
  return (
    <div
      aria-hidden="true"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${stripes}, 1fr)`,
        width: '100%',
        borderBottom: '3px solid #2a170b',
        overflow: 'hidden',
        borderRadius: '21px 21px 0 0',
      }}
    >
      {Array.from({ length: stripes }).map((_, i) => (
        <div
          key={i}
          style={{
            height: 22,
            background: i % 2 === 0 ? colorA : colorB,
            borderRight: i < stripes - 1 ? '2px solid rgba(42,23,11,0.18)' : 'none',
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
          }}
        />
      ))}
    </div>
  )
}

export function StarburstBadge({ children, bg = '#f7b731', color = '#2a170b', size = 84, style = {} }) {
  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          animation: 'qk-spin-slow 16s linear infinite',
          filter: 'drop-shadow(0 4px 0 #2a170b)',
        }}
      >
        <polygon
          points="50,2 60,18 78,10 78,28 96,30 86,46 98,60 80,66 84,84 66,80 58,98 46,84 30,94 28,76 10,74 20,56 4,44 22,36 16,18 34,22"
          fill={bg}
          stroke="#2a170b"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
      <span
        style={{
          position: 'relative',
          zIndex: 2,
          fontFamily: 'var(--font-display)',
          fontWeight: 900,
          fontSize: 11,
          lineHeight: 1.05,
          color,
          textTransform: 'uppercase',
          letterSpacing: '0.02em',
          transform: 'rotate(-8deg)',
        }}
      >
        {children}
      </span>
    </div>
  )
}
