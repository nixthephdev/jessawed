import { useEffect, useRef } from 'react'
import { motionAllowed } from './gsap'

type Heart = { x: number; y: number; size: number; vy: number; sway: number; phase: number; spin: number; angle: number; color: string; alpha: number }

const COLORS = ['#c9a25e', '#e8d3b0', '#a3233f', '#f4ebdd', '#7d1430']

function heartPath(context: CanvasRenderingContext2D, size: number) {
  const s = size / 2
  context.beginPath()
  context.moveTo(0, s * 0.6)
  context.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 0.6, -s * 1.05, 0, -s * 0.45)
  context.bezierCurveTo(s * 0.6, -s * 1.05, s * 1.2, -s * 0.1, 0, s * 0.6)
  context.closePath()
}

/**
 * Small hearts drifting down and swaying across a canvas that fills its parent.
 * Pauses while off screen; renders nothing with reduced motion.
 */
export function HeartRain({ className = '', density = 1 }: { className?: string; density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!motionAllowed()) return
    const canvas = canvasRef.current!
    const context = canvas.getContext('2d')
    if (!context) return

    let width = 0
    let height = 0
    let frame = 0
    let hearts: Heart[] = []
    const ratio = Math.min(window.devicePixelRatio || 1, 2)

    const spawn = (anywhere: boolean): Heart => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -12,
      size: Math.random() * 6 + 4,
      vy: Math.random() * 0.45 + 0.25,
      sway: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      angle: (Math.random() - 0.5) * 0.8,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.45 + 0.3,
    })

    const resize = () => {
      const box = canvas.getBoundingClientRect()
      width = box.width
      height = box.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const count = Math.round(Math.min(46, Math.max(14, (width * height) / 26000)) * density)
      hearts = Array.from({ length: count }, () => spawn(true))
    }

    const draw = () => {
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      for (const heart of hearts) {
        heart.phase += 0.012
        heart.angle += heart.spin
        heart.y += heart.vy
        heart.x += Math.sin(heart.phase) * heart.sway * 0.4
        if (heart.y > height + 12) Object.assign(heart, spawn(false))
        context.setTransform(ratio, 0, 0, ratio, heart.x * ratio, heart.y * ratio)
        context.rotate(heart.angle)
        context.globalAlpha = heart.alpha
        context.fillStyle = heart.color
        heartPath(context, heart.size)
        context.fill()
      }
      context.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    visibility.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibility.disconnect()
    }
  }, [density])

  return <canvas ref={canvasRef} className={`heart-rain ${className}`} aria-hidden="true" />
}
