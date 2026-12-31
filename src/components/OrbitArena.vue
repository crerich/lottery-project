<template>
  <div class="orbit-arena" aria-hidden="true">
    <canvas ref="canvasEl" class="orbit-canvas"></canvas>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { REDUCED } from '@/composables/useCanvasFx'
import { clamp } from '@/lib/utils'

const props = defineProps({
  /** scan：星轨扫描（抽奖进行中）；lock：星轨锁定（已揭晓）。 */
  phase: { type: String, default: 'scan' },
  particleCount: { type: Number, default: 72 },
  accent: { type: String, default: '#5EEAD4' },
  accent2: { type: String, default: '#C9FFF7' },
})

const canvasEl = ref(null)

let ctx = null
let observer = null
let raf = 0
let resizeHandler = null
let w = 0
let h = 0
let dpr = 1
let lastTs = 0
let elapsed = 0
let rings = []
let particles = []
let sprites = []
let phaseMix = props.phase === 'scan' ? 1 : 0

let accentRgb = [94, 234, 212]
let accent2Rgb = [201, 255, 247]
const whiteRgb = [240, 248, 255]

function hexToRgb(hex) {
  const value = String(hex || '').replace('#', '')
  if (value.length !== 6) return [94, 234, 212]
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ]
}

function css(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`
}

function buildSprites() {
  const palette = [accentRgb, accent2Rgb, whiteRgb]
  sprites = palette.map((rgb) => {
    const sprite = document.createElement('canvas')
    sprite.width = 48
    sprite.height = 48
    const g = sprite.getContext('2d')
    const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24)
    grad.addColorStop(0, 'rgba(255, 255, 255, .96)')
    grad.addColorStop(0.14, css(rgb, 0.88))
    grad.addColorStop(0.44, css(rgb, 0.24))
    grad.addColorStop(1, css(rgb, 0))
    g.fillStyle = grad
    g.fillRect(0, 0, 48, 48)
    return sprite
  })
}

function buildRings() {
  const configs = [
    { rx: 0.46, ry: 0.27, rot: -0.15, dir: 1, alpha: 0.16 },
    { rx: 0.36, ry: 0.21, rot: 0.1, dir: -1, alpha: 0.2 },
    { rx: 0.27, ry: 0.16, rot: -0.2, dir: 1, alpha: 0.23 },
    { rx: 0.18, ry: 0.108, rot: 0.07, dir: -1, alpha: 0.26 },
    { rx: 0.102, ry: 0.062, rot: -0.08, dir: 1, alpha: 0.22 },
  ]
  const baseRx = Math.min(w * 0.46, h * 1.7)
  const baseRy = Math.min(h * 0.28, baseRx * 0.6)
  rings = configs.map((config) => ({
    rx: baseRx * (config.rx / 0.46),
    ry: baseRy * (config.ry / 0.27),
    rot: config.rot,
    dir: config.dir,
    alpha: config.alpha,
  }))
}

function buildParticles() {
  if (!rings.length) return
  const count = clamp(Math.round(props.particleCount), 16, 120)
  particles = Array.from({ length: count }, (_, index) => {
    const tintRoll = Math.random()
    return {
      ring: index % rings.length,
      angle: Math.random() * Math.PI * 2,
      radial: 0.9 + Math.random() * 0.16,
      size: 0.65 + Math.random() * 1.2,
      speed: 0.65 + Math.random() * 0.8,
      alpha: 0.4 + Math.random() * 0.5,
      tint: tintRoll < 0.58 ? 0 : tintRoll < 0.84 ? 1 : 2,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.002 + Math.random() * 0.002,
    }
  })
}

function pointOn(ring, angle, radial = 1) {
  const ca = Math.cos(angle) * ring.rx * radial
  const sa = Math.sin(angle) * ring.ry * radial
  const cr = Math.cos(ring.rot)
  const sr = Math.sin(ring.rot)
  return {
    x: w * 0.5 + ca * cr - sa * sr,
    y: h * 0.5 + sa * cr + ca * sr,
  }
}

function resize() {
  const element = canvasEl.value
  if (!element || !ctx) return
  const rect = element.getBoundingClientRect()
  const nextW = Math.max(1, rect.width)
  const nextH = Math.max(1, rect.height)
  const nextDpr = Math.min(2, window.devicePixelRatio || 1)
  if (rings.length && nextW === w && nextH === h && nextDpr === dpr) return

  w = nextW
  h = nextH
  dpr = nextDpr
  element.width = Math.round(w * dpr)
  element.height = Math.round(h * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  buildRings()
  buildParticles()
  draw()
}

function draw() {
  if (!ctx || !w || !h) return
  const cx = w * 0.5
  const cy = h * 0.5
  const scanMix = phaseMix
  ctx.clearRect(0, 0, w, h)

  // Track rings and calibration ticks.
  ctx.save()
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < rings.length; i += 1) {
    const ring = rings[i]
    ctx.beginPath()
    ctx.ellipse(cx, cy, ring.rx, ring.ry, ring.rot, 0, Math.PI * 2)
    ctx.strokeStyle = css(accentRgb, ring.alpha * (0.76 + 0.24 * scanMix))
    ctx.lineWidth = 0.8
    ctx.stroke()

    ctx.fillStyle = css(accent2Rgb, 0.16 + 0.12 * scanMix)
    for (let k = 0; k < 24; k += 1) {
      const p = pointOn(ring, (k / 24) * Math.PI * 2)
      ctx.beginPath()
      ctx.arc(p.x, p.y, 0.85, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()

  // Sweeping signal arcs only visible in scanning phase.
  if (scanMix > 0.01) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < rings.length; i += 1) {
      const ring = rings[i]
      const direction = i % 2 === 0 ? 1 : -1
      const end = (elapsed * 0.00042 * direction + i * 1.3) % (Math.PI * 2)
      const lengths = [0.38, 0.17, 0.065]
      const alphas = [0.08, 0.16, 0.46]
      const widths = [1, 2.2, 4]
      for (let j = 0; j < 3; j += 1) {
        ctx.beginPath()
        ctx.ellipse(
          cx,
          cy,
          ring.rx * 1.003,
          ring.ry * 1.003,
          ring.rot,
          end - lengths[j],
          end,
        )
        ctx.strokeStyle = css(j === 2 ? accent2Rgb : accentRgb, alphas[j] * scanMix)
        ctx.lineWidth = widths[j]
        ctx.stroke()
      }
    }
    ctx.restore()
  }

  // Orbiting candidate stars with comet tails.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const baseSpeed = 0.00018 + scanMix * 0.00102
  for (let i = 0; i < particles.length; i += 1) {
    const star = particles[i]
    const ring = rings[star.ring]
    const rgb = star.tint === 0 ? accentRgb : star.tint === 1 ? accent2Rgb : whiteRgb
    const twinkle = 0.78 + 0.22 * Math.sin(elapsed * star.twinkleSpeed + star.twinkle)
    const glow = star.alpha * twinkle
    const trail = baseSpeed * star.speed * 190
    const tailBands = [0.1, 0.22, 0.46]

    for (let j = 0; j < 3; j += 1) {
      const from = star.angle - trail * (1 - j / 3)
      const to = star.angle - trail * (1 - (j + 1) / 3)
      const a = pointOn(ring, from, star.radial)
      const b = pointOn(ring, to, star.radial)
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.strokeStyle = css(rgb, glow * tailBands[j])
      ctx.lineWidth = star.size * (0.5 + j * 0.22)
      ctx.stroke()
    }

    const head = pointOn(ring, star.angle, star.radial)
    const sprite = sprites[star.tint]
    const spriteSize = star.size * (7.4 + scanMix * 4)
    ctx.globalAlpha = Math.min(1, glow * 1.08)
    ctx.drawImage(sprite, head.x - spriteSize / 2, head.y - spriteSize / 2, spriteSize, spriteSize)
    ctx.globalAlpha = 1
  }
  ctx.restore()
}

function frame(ts) {
  if (!ctx) return
  const dt = lastTs ? Math.min(50, ts - lastTs) : 16
  lastTs = ts
  elapsed += dt

  const target = props.phase === 'scan' ? 1 : 0
  phaseMix += (target - phaseMix) * Math.min(1, dt / 260)

  const speed = 0.00018 + phaseMix * 0.00102
  for (let i = 0; i < particles.length; i += 1) {
    const star = particles[i]
    const ring = rings[star.ring]
    star.angle += speed * star.speed * ring.dir * dt
  }
  draw()
  raf = window.requestAnimationFrame(frame)
}

function syncColors() {
  accentRgb = hexToRgb(props.accent)
  accent2Rgb = hexToRgb(props.accent2)
  buildSprites()
  if (REDUCED) draw()
}

onMounted(() => {
  const element = canvasEl.value
  if (!element) return
  ctx = element.getContext('2d')
  if (!ctx) return

  syncColors()
  resize()
  phaseMix = props.phase === 'scan' ? 1 : 0

  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(resize)
    observer.observe(element)
  } else {
    resizeHandler = () => resize()
    window.addEventListener('resize', resizeHandler)
  }

  if (!REDUCED) {
    lastTs = 0
    raf = window.requestAnimationFrame(frame)
  } else {
    draw()
  }
})

onBeforeUnmount(() => {
  if (raf) window.cancelAnimationFrame(raf)
  raf = 0
  if (observer) observer.disconnect()
  observer = null
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
  resizeHandler = null
  ctx = null
})

watch(
  () => [props.accent, props.accent2],
  () => syncColors(),
)

watch(
  () => props.particleCount,
  () => {
    buildParticles()
    if (!raf) draw()
  },
)

watch(
  () => props.phase,
  () => {
    if (REDUCED) {
      phaseMix = props.phase === 'scan' ? 1 : 0
      draw()
    }
  },
)
</script>
