import { useEffect, useRef, useState, lazy, Suspense } from 'react'

const Scene = lazy(() => import('./Scene.jsx'))

/** Detect WebGL support so we can gracefully fall back to a static gradient. */
function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return (
      !!window.WebGLRenderingContext &&
      !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch (e) {
    return false
  }
}

function Loader({ progress }) {
  return (
    <div className="scene-fallback" style={{ zIndex: 30, display: 'grid', placeItems: 'center' }}>
      <div className="loader">
        <span>Initializing experience</span>
        <div className="loader-bar">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

const FEATURES = [
  {
    icon: '◉',
    title: 'Real-time WebGL',
    body: 'GPU-accelerated scenes rendered at 60fps with adaptive resolution that scales to any device.',
  },
  {
    icon: '⬡',
    title: 'React Three Fiber',
    body: 'Declarative 3D built the React way — composable, reactive, and effortless to iterate on.',
  },
  {
    icon: '✦',
    title: 'Scroll-Driven Depth',
    body: 'The camera travels as you scroll, turning a flat page into an immersive journey through space.',
  },
  {
    icon: '◈',
    title: 'Optimized Everywhere',
    body: 'Automatic DPR scaling, instanced particles, and graceful fallbacks keep mobile buttery smooth.',
  },
  {
    icon: '⟁',
    title: 'Neon Material System',
    body: 'Physically-based, self-illuminating materials with procedural reflections — no HDR downloads.',
  },
  {
    icon: '◐',
    title: 'Accessible by Default',
    body: 'Respects reduced-motion preferences and provides a static fallback when WebGL is unavailable.',
  },
]

const STATS = [
  { num: '60', label: 'Frames per second' },
  { num: '2.2K', label: 'Live particles' },
  { num: '<5MB', label: 'Total payload' },
  { num: '100%', label: 'Client-rendered' },
]

/** Fade-and-rise reveal as elements enter the viewport. */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export default function App() {
  const [webGL] = useState(() => hasWebGL())
  const [ready, setReady] = useState(false)
  const [progress, setProgress] = useState(8)
  // Normalized scroll depth (0 → 1), read by the 3D scene each frame.
  const scroll = useRef(0)

  useReveal()

  // Track scroll depth without triggering React re-renders.
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      scroll.current = max > 0 ? Math.min(window.scrollY / max, 1) : 0
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Simulated progress bar until the GL context reports ready.
  useEffect(() => {
    if (!webGL || ready) return
    const id = setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.random() * 12 : p))
    }, 180)
    return () => clearInterval(id)
  }, [webGL, ready])

  const handleCreated = () => {
    setProgress(100)
    // Brief beat so the bar visibly completes before we fade the loader out.
    setTimeout(() => setReady(true), 350)
  }

  return (
    <>
      {/* ---------- 3D background layer (or static fallback) ---------- */}
      {webGL ? (
        <Suspense fallback={<div className="scene-fallback" />}>
          <Scene scroll={scroll} onCreated={handleCreated} />
        </Suspense>
      ) : (
        <div className="scene-fallback" aria-hidden="true" />
      )}

      {webGL && !ready && <Loader progress={Math.min(Math.round(progress), 100)} />}

      {/* ---------- Foreground content ---------- */}
      <nav className="nav">
        <div className="brand">
          <span className="brand-dot" />
          NOVA
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#stats">Performance</a>
          <a href="#start">Get Started</a>
        </div>
        <a href="#start" className="nav-cta">Launch</a>
      </nav>

      <main className="content">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">
            <span className="pulse" />
            The future, rendered in real time
          </span>
          <h1>
            Build worlds that live <span className="grad">in the browser</span>
          </h1>
          <p>
            NOVA is a starter for immersive, GPU-powered web experiences. Interactive 3D,
            scroll-driven motion, and a design system tuned for wonder — all shipping as a
            single lightweight bundle.
          </p>
          <div className="hero-actions">
            <a href="#start" className="btn btn-primary">Start Building</a>
            <a href="#features" className="btn btn-ghost">Explore Features</a>
          </div>
          <div className="scroll-hint">
            <span className="line" />
            Scroll to travel deeper
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="features">
          <div className="section-head reveal">
            <div className="tag">Capabilities</div>
            <h2>Everything you need for depth</h2>
            <p>
              A curated stack of modern WebGL tooling, wrapped in ergonomics that make 3D feel
              as natural as building any other React component.
            </p>
          </div>
          <div className="grid">
            {FEATURES.map((f, i) => (
              <div
                className="card reveal"
                key={f.title}
                style={{ transitionDelay: `${(i % 3) * 80}ms` }}
              >
                <div className="icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* STATS */}
        <section id="stats">
          <div className="section-head reveal">
            <div className="tag">Performance</div>
            <h2>Fast where it counts</h2>
          </div>
          <div className="stats reveal">
            {STATS.map((s) => (
              <div className="stat" key={s.label}>
                <div className="num">{s.num}</div>
                <div className="label">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section id="start">
          <div className="cta-band reveal">
            <h2>Ready to bend the third dimension?</h2>
            <p>
              Clone the repo, run one command, and start shaping immersive experiences your
              users will remember.
            </p>
            <a href="#" className="btn btn-primary">Launch NOVA →</a>
          </div>
        </section>

        <footer>
          <div className="brand">
            <span className="brand-dot" />
            NOVA
          </div>
          <div>Crafted with React Three Fiber · WebGL · {new Date().getFullYear()}</div>
        </footer>
      </main>
    </>
  )
}
