import { useEffect, useRef } from 'react'
import { motionAllowed } from './gsap'

type Mote = { x: number; y: number; r: number; vx: number; vy: number; phase: number; twinkle: number }

/**
 * Softly rising, twinkling gold specks drawn on a canvas that fills its parent.
 * Pauses while off screen; renders nothing with reduced motion.
 */
export function GoldDust({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!motionAllowed()) return
    const canvas = canvasRef.current!
    const context = canvas.getContext('2d')
    if (!context) return

    let width = 0
    let height = 0
    let frame = 0
    let motes: Mote[] = []
    const ratio = Math.min(window.devicePixelRatio || 1, 2)

    const spawn = (anywhere: boolean): Mote => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 8,
      r: Math.random() * 1.5 + 0.4,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(Math.random() * 0.28 + 0.08),
      phase: Math.random() * Math.PI * 2,
      twinkle: Math.random() * 0.025 + 0.008,
    })

    const resize = () => {
      const box = canvas.getBoundingClientRect()
      width = box.width
      height = box.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.round(Math.min(80, Math.max(22, (width * height) / 9000)))
      motes = Array.from({ length: count }, () => spawn(true))
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      for (const mote of motes) {
        mote.phase += mote.twinkle
        mote.x += mote.vx + Math.sin(mote.phase) * 0.1
        mote.y += mote.vy
        if (mote.y < -8) Object.assign(mote, spawn(false))
        const alpha = Math.max(0.06, 0.38 + Math.sin(mote.phase) * 0.32)
        context.beginPath()
        context.fillStyle = `rgba(224, 192, 122, ${alpha})`
        context.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2)
        context.fill()
      }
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
  }, [])

  return <canvas ref={canvasRef} className={`gold-dust ${className}`} aria-hidden="true" />
}
