import { useState, useEffect, useCallback, type ReactNode } from 'react'
import { motion } from 'framer-motion'

// ─── Constants ────────────────────────────────────────────────────────────────

const SZ = 560
const C = SZ / 2        // 280 — SVG centre
const R = 190           // orbit radius
const NODE_R = 44       // link-node radius (88px diameter)
const HUB_R = 56        // central-hub radius (112px diameter)
const ACID = '#39ff14'

function rad(deg: number) { return (deg * Math.PI) / 180 }

// ─── Link data ────────────────────────────────────────────────────────────────

interface LinkDef {
  id: string
  label: string
  url: string
  angle: number   // degrees (0=E, 90=S in SVG space)
  delay: number
  icon: ReactNode
}

const LINKS: LinkDef[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/durecmiloslav/',
    angle: 225,
    delay: 0,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" width="26" height="26" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/durecmilos/',
    angle: 315,
    delay: 0.625,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" width="26" height="26" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    url: 'https://www.tiktok.com/@durecmilos',
    angle: 45,
    delay: 1.25,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5
          2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01
          a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34
          6.34 6.34 0 0 0 6.33-6.34V9.32a8.15 8.15 0 0 0 4.77 1.52v-3.4
          a4.85 4.85 0 0 1-1-.75z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/miloslavdurec/',
    angle: 135,
    delay: 1.875,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" width="26" height="26" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
]

// Pre-compute node positions in SVG space
const NODES = LINKS.map(l => ({
  ...l,
  x: C + R * Math.cos(rad(l.angle)),
  y: C + R * Math.sin(rad(l.angle)),
}))

// ─── ActAi Logo ───────────────────────────────────────────────────────────────

function ActAiLogo({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-label="Act!Ai"
      style={{
        fontFamily: '"League Spartan", sans-serif',
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1,
        display: 'inline-flex',
        alignItems: 'baseline',
        userSelect: 'none',
      }}
    >
      <span style={{ color: 'var(--text)' }}>Act</span>
      <span
        style={{
          color: ACID,
          display: 'inline-block',
          transform: 'translateY(0.22em)',
          lineHeight: 1,
          textShadow: `0 0 8px ${ACID}80`,
        }}
      >
        !
      </span>
      <span style={{ color: 'var(--text)' }}>Ai</span>
    </span>
  )
}

// ─── Theme Toggle ─────────────────────────────────────────────────────────────

function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: 'dark' | 'light'
  onToggle: () => void
}) {
  return (
    <motion.button
      onClick={onToggle}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.93 }}
      style={{
        position: 'fixed',
        top: 20,
        right: 24,
        width: 44,
        height: 44,
        borderRadius: '50%',
        border: '2px solid var(--node-border)',
        background: 'var(--node-bg)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 0,
        outline: 'none',
      }}
    >
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="var(--text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="var(--text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </motion.button>
  )
}

// ─── Pulse Dot ────────────────────────────────────────────────────────────────

function PulseDot({
  toX,
  toY,
  delay,
  active,
}: {
  toX: number
  toY: number
  delay: number
  active: boolean
}) {
  const dur = active ? 1.4 : 2.5
  return (
    <motion.circle
      key={active ? 'fast' : 'slow'}
      r={4}
      fill={ACID}
      style={{ filter: `drop-shadow(0 0 5px ${ACID})` }}
      initial={{ cx: C, cy: C, opacity: 0 }}
      animate={{
        cx: [C, toX],
        cy: [C, toY],
        opacity: [0, 0.95, 0.95, 0],
      }}
      transition={{
        cx: { duration: dur, repeat: Infinity, delay, ease: 'linear', repeatDelay: 0 },
        cy: { duration: dur, repeat: Infinity, delay, ease: 'linear', repeatDelay: 0 },
        opacity: {
          duration: dur,
          repeat: Infinity,
          delay,
          times: [0, 0.08, 0.88, 1],
          repeatDelay: 0,
        },
      }}
    />
  )
}

// ─── Desktop Neural Network ───────────────────────────────────────────────────

function DesktopNet({ accent }: { accent: string }) {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <div
      style={{
        position: 'relative',
        width: SZ,
        height: SZ,
      }}
    >
      {/* SVG layer — lines + pulse dots */}
      <svg
        width={SZ}
        height={SZ}
        viewBox={`0 0 ${SZ} ${SZ}`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'visible',
        }}
        aria-hidden="true"
      >
        <defs>
          <filter id="glow-acid" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Connection lines */}
        {NODES.map(n => {
          const isActive = hovered === n.id
          return (
            <line
              key={`line-${n.id}`}
              x1={C} y1={C}
              x2={n.x} y2={n.y}
              stroke={isActive ? ACID : accent}
              strokeWidth={isActive ? 1.8 : 1}
              strokeOpacity={isActive ? 0.75 : 0.3}
              filter={isActive ? 'url(#glow-acid)' : undefined}
              style={{ transition: 'stroke 0.3s, stroke-opacity 0.3s, stroke-width 0.3s' }}
            />
          )
        })}

        {/* Pulse dots */}
        {NODES.map(n => (
          <PulseDot
            key={`dot-${n.id}`}
            toX={n.x}
            toY={n.y}
            delay={n.delay}
            active={hovered === n.id}
          />
        ))}
      </svg>

      {/* Central hub */}
      <motion.div
        animate={{
          scale: [1, 1.04, 1],
          boxShadow: [
            `0 0 18px ${accent}50, 0 0 36px ${accent}1a`,
            `0 0 28px ${accent}80, 0 0 56px ${accent}30`,
            `0 0 18px ${accent}50, 0 0 36px ${accent}1a`,
          ],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          left: C - HUB_R,
          top: C - HUB_R,
          width: HUB_R * 2,
          height: HUB_R * 2,
          borderRadius: '50%',
          background: 'var(--node-bg)',
          border: `2px solid ${accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
        }}
      >
        <ActAiLogo size={24} />
      </motion.div>

      {/* Link nodes */}
      {NODES.map(n => {
        const isActive = hovered === n.id
        return (
          <motion.a
            key={n.id}
            href={n.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${n.label} – Miloslav Durec`}
            onHoverStart={() => setHovered(n.id)}
            onHoverEnd={() => setHovered(null)}
            onFocus={() => setHovered(n.id)}
            onBlur={() => setHovered(null)}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.96 }}
            style={{
              position: 'absolute',
              left: n.x - NODE_R,
              top: n.y - NODE_R,
              width: NODE_R * 2,
              height: NODE_R * 2,
              borderRadius: '50%',
              background: 'var(--node-bg)',
              border: `2px solid ${isActive ? ACID : accent}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              cursor: 'pointer',
              textDecoration: 'none',
              color: 'var(--text)',
              boxShadow: isActive
                ? `0 0 20px ${ACID}70, 0 0 40px ${ACID}28`
                : `0 0 12px ${accent}30`,
              transition: 'border-color 0.25s, box-shadow 0.25s',
              zIndex: 10,
            }}
          >
            {n.icon}
            <span
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 10,
                fontWeight: 500,
                color: isActive ? ACID : 'var(--text-muted)',
                letterSpacing: '0.05em',
                transition: 'color 0.25s',
              }}
            >
              {n.label}
            </span>
          </motion.a>
        )
      })}
    </div>
  )
}

// ─── Mobile Layout ────────────────────────────────────────────────────────────

function MobileNet({ accent }: { accent: string }) {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 32,
        width: '100%',
        maxWidth: 320,
      }}
    >
      {/* Central hub */}
      <motion.div
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: 112,
          height: 112,
          borderRadius: '50%',
          background: 'var(--node-bg)',
          border: `2px solid ${accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 0 20px ${accent}50`,
        }}
      >
        <ActAiLogo size={24} />
      </motion.div>

      {/* Vertical connector line */}
      <div
        style={{
          width: 2,
          height: 24,
          marginTop: -20,
          background: `linear-gradient(to bottom, ${accent}80, ${accent}20)`,
        }}
        aria-hidden="true"
      />

      {/* 2×2 grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          width: '100%',
        }}
      >
        {LINKS.map((n, i) => {
          const isActive = hovered === n.id
          return (
            <motion.a
              key={n.id}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${n.label} – Miloslav Durec`}
              onHoverStart={() => setHovered(n.id)}
              onHoverEnd={() => setHovered(null)}
              onFocus={() => setHovered(n.id)}
              onBlur={() => setHovered(null)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }}
              style={{
                borderRadius: '50%',
                aspectRatio: '1',
                background: 'var(--node-bg)',
                border: `2px solid ${isActive ? ACID : accent}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                cursor: 'pointer',
                textDecoration: 'none',
                color: 'var(--text)',
                boxShadow: isActive ? `0 0 18px ${ACID}60` : `0 0 10px ${accent}28`,
                transition: 'border-color 0.25s, box-shadow 0.25s',
              }}
            >
              {n.icon}
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 10,
                  fontWeight: 500,
                  color: isActive ? ACID : 'var(--text-muted)',
                  transition: 'color 0.25s',
                }}
              >
                {n.label}
              </span>
            </motion.a>
          )
        })}
      </div>
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark'
    }
    return 'dark'
  })

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(t => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const accent = theme === 'dark' ? '#2f6bff' : '#1a55e3'

  return (
    <>
      <ThemeToggle theme={theme} onToggle={toggleTheme} />

      <main
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '72px 16px 56px',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          {isMobile ? (
            <MobileNet accent={accent} />
          ) : (
            <DesktopNet accent={accent} />
          )}
        </motion.div>

        <footer
          style={{
            marginTop: 48,
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            color: '#6b7280',
            textAlign: 'center',
            letterSpacing: '0.02em',
          }}
        >
          Miloslav Durec · AI Mentor · Investor
        </footer>
      </main>
    </>
  )
}
