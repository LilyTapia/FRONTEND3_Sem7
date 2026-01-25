import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import Login from './pages/Login.jsx'
import Protected from './pages/Protected.jsx'
import Register from './pages/Register.jsx'
import OAuthCallback from './pages/OAuthCallback.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const root = document.documentElement
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    let rafId = 0
    let drawRafId = 0
    let animId = 0
    let nextX = 0
    let nextY = 0
    let width = 0
    let height = 0
    let points = []
    let pointer = { x: 0, y: 0, active: false }

    const draw = () => {
      if (!ctx || !width || !height) {
        return
      }

      ctx.clearRect(0, 0, width, height)
      ctx.save()
      ctx.translate(nextX * 60, nextY * 60)

      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(140, 175, 255, 0.35)'

      const baseMaxDist = 150
      const focusRadius = 180
      const focusMaxDist = 95

      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i]
          const b = points[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)

          const midX = (a.x + b.x) / 2
          const midY = (a.y + b.y) / 2
          const pointerDist = pointer.active
            ? Math.hypot(midX - pointer.x, midY - pointer.y)
            : Infinity
          const maxDist = pointerDist < focusRadius ? focusMaxDist : baseMaxDist

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.45
            ctx.globalAlpha = alpha
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      ctx.globalAlpha = 1
      points.forEach((point) => {
        ctx.beginPath()
        ctx.fillStyle = 'rgba(170, 200, 255, 0.9)'
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.fillStyle = 'rgba(100, 140, 255, 0.35)'
        ctx.arc(point.x, point.y, point.r * 3, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.restore()
    }

    const scheduleDraw = () => {
      if (drawRafId) {
        return
      }

      drawRafId = window.requestAnimationFrame(() => {
        drawRafId = 0
        draw()
      })
    }

    const createField = () => {
      if (!canvas || !ctx) {
        return
      }

      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height

      if (!width || !height) {
        return
      }

      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const area = width * height
      const count = Math.min(150, Math.max(70, Math.floor(area / 24000)))

      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.6,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
      }))

      draw()
    }

    const update = () => {
      root.style.setProperty('--mx', nextX.toFixed(3))
      root.style.setProperty('--my', nextY.toFixed(3))
      rafId = 0
      scheduleDraw()
    }

    const handleMove = (event) => {
      const { innerWidth, innerHeight } = window
      nextX = event.clientX / innerWidth - 0.5
      nextY = event.clientY / innerHeight - 0.5
      pointer = { x: event.clientX, y: event.clientY, active: true }

      if (!rafId) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    const handleLeave = () => {
      nextX = 0
      nextY = 0
      pointer = { x: 0, y: 0, active: false }
      if (!rafId) {
        rafId = window.requestAnimationFrame(update)
      }
    }

    const handleResize = () => {
      createField()
    }

    const animate = () => {
      if (!prefersReducedMotion && points.length) {
        points = points.map((point) => {
          let vx = point.vx
          let vy = point.vy
          let x = point.x + vx
          let y = point.y + vy

          if (pointer.active) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < 140 && dist > 0) {
              const push = (140 - dist) / 140
              vx += (dx / dist) * push * 0.2
              vy += (dy / dist) * push * 0.2
            }
          }

          if (x <= 0 || x >= width) {
            vx *= -1
            x = Math.max(0, Math.min(width, x))
          }
          if (y <= 0 || y >= height) {
            vy *= -1
            y = Math.max(0, Math.min(height, y))
          }

          return { ...point, x, y, vx: vx * 0.99, vy: vy * 0.99 }
        })

        scheduleDraw()
      }

      animId = window.requestAnimationFrame(animate)
    }

    createField()
    window.addEventListener('resize', handleResize)

    if (!prefersReducedMotion) {
      window.addEventListener('mousemove', handleMove)
      window.addEventListener('mouseleave', handleLeave)
      animId = window.requestAnimationFrame(animate)
    } else {
      update()
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseleave', handleLeave)
      if (rafId) {
        window.cancelAnimationFrame(rafId)
      }
      if (drawRafId) {
        window.cancelAnimationFrame(drawRafId)
      }
      if (animId) {
        window.cancelAnimationFrame(animId)
      }
    }
  }, [])

  return (
    <div className="app">
      <div className="bg" aria-hidden="true">
        <div className="bg-layer stars" />
        <div className="bg-layer mesh" />
        <div className="bg-layer glow" />
        <canvas ref={canvasRef} className="constellation" />
      </div>
      <header className="app-header">
        <p className="eyebrow">Agencia de Viajes Oeste</p>
        <h1>Portal de acceso</h1>
        <p className="subtitle">
          Registro y acceso seguro con autenticación local y token.
        </p>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <Protected />
              </ProtectedRoute>
            }
          />
          <Route path="/oauth/callback" element={<OAuthCallback />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
