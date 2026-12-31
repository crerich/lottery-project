import { TAU, clamp } from '@/lib/utils'

export const REDUCED =
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let starCanvas = null
let starCtx = null
let starW = 0
let starH = 0
let stars = []
let shooters = []
let starRaf = 0
let starLast = 0

let fxCanvas = null
let fxCtx = null
let fxW = 0
let fxH = 0
let confetti = []
let fxRaf = 0
let fxLast = 0

export function resizeCanvases() {
  const width = Math.max(1, window.innerWidth)
  const height = Math.max(1, window.innerHeight)
  const dpr = Math.min(2, window.devicePixelRatio || 1)

  starW = width
  starH = height
  fxW = width
  fxH = height

  if (starCanvas && starCtx) {
    starCanvas.width = Math.round(width * dpr)
    starCanvas.height = Math.round(height * dpr)
    starCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    makeStars()
    if (REDUCED) drawStars(0)
  }
  if (fxCanvas && fxCtx) {
    fxCanvas.width = Math.round(width * dpr)
    fxCanvas.height = Math.round(height * dpr)
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

function makeStars() {
  const count = clamp(Math.round((starW * starH) / 9000), 70, 250)
  stars = []
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.random() * starW,
      y: Math.random() * starH,
      r: 0.35 + Math.random() * 1.25,
      base: 0.16 + Math.random() * 0.52,
      phase: Math.random() * TAU,
      speed: 0.0007 + Math.random() * 0.0014,
      driftX: (Math.random() - 0.5) * 0.018,
      driftY: 0.006 + Math.random() * 0.024,
    })
  }
  shooters = []
}

function drawStars(dt) {
  if (!starCtx) return
  starCtx.clearRect(0, 0, starW, starH)
  const step = dt || 0

  for (let i = 0; i < stars.length; i += 1) {
    const star = stars[i]
    star.phase += star.speed * step
    star.x += star.driftX * step
    star.y += star.driftY * step
    if (star.x < -4) star.x = starW + 4
    if (star.x > starW + 4) star.x = -4
    if (star.y > starH + 4) star.y = -4

    const twinkle = 0.55 + 0.45 * Math.sin(star.phase)
    const alpha = star.base * twinkle
    starCtx.beginPath()
    starCtx.arc(star.x, star.y, star.r, 0, TAU)
    starCtx.fillStyle = `rgba(191, 222, 255, ${alpha.toFixed(3)})`
    starCtx.fill()

    if (star.r > 1.38) {
      starCtx.beginPath()
      starCtx.arc(star.x, star.y, star.r * 2.6, 0, TAU)
      starCtx.fillStyle = `rgba(137, 194, 255, ${(alpha * 0.1).toFixed(3)})`
      starCtx.fill()
    }
  }

  if (step > 0) {
    if (Math.random() < 0.0005 * step && shooters.length < 2) {
      shooters.push({
        x: Math.random() * starW * 0.8,
        y: Math.random() * starH * 0.32,
        vx: 6.8 + Math.random() * 5,
        vy: 2.4 + Math.random() * 1.4,
        life: 1,
        len: 70 + Math.random() * 80,
      })
    }
    for (let j = shooters.length - 1; j >= 0; j -= 1) {
      const shooter = shooters[j]
      shooter.x += shooter.vx * step
      shooter.y += shooter.vy * step
      shooter.life -= 0.014 * step
      if (shooter.life <= 0) {
        shooters.splice(j, 1)
        continue
      }
      const tailX = shooter.x - (shooter.vx * shooter.len) / 7
      const tailY = shooter.y - (shooter.vy * shooter.len) / 7
      const grad = starCtx.createLinearGradient(shooter.x, shooter.y, tailX, tailY)
      grad.addColorStop(0, `rgba(214, 239, 255, ${(0.5 * shooter.life).toFixed(3)})`)
      grad.addColorStop(1, 'rgba(155, 204, 255, 0)')
      starCtx.beginPath()
      starCtx.moveTo(shooter.x, shooter.y)
      starCtx.lineTo(tailX, tailY)
      starCtx.strokeStyle = grad
      starCtx.lineWidth = 1.3
      starCtx.lineCap = 'round'
      starCtx.stroke()
    }
  }
}

function starFrame(ts) {
  if (!starCtx) return
  if (!starLast) starLast = ts
  const dt = clamp((ts - starLast) / 16.667, 0.2, 2.6)
  starLast = ts
  drawStars(dt)
  starRaf = window.requestAnimationFrame(starFrame)
}

function addBurst(x, y, angle, spread, count, power, colors) {
  for (let i = 0; i < count; i += 1) {
    const a = angle + (Math.random() - 0.5) * spread
    const velocity = power * (0.35 + Math.random() * 0.95)
    const shapeRoll = Math.random()
    confetti.push({
      x,
      y,
      vx: Math.cos(a) * velocity,
      vy: Math.sin(a) * velocity,
      gravity: 0.105 + Math.random() * 0.05,
      drag: 0.984 + Math.random() * 0.006,
      life: 0,
      ttl: 95 + Math.random() * 85,
      w: 3.5 + Math.random() * 5.5,
      h: 6 + Math.random() * 9,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 0.24,
      wobble: Math.random() * TAU,
      shape: shapeRoll < 0.24 ? 'circle' : shapeRoll < 0.4 ? 'strip' : 'rect',
    })
  }
  if (!fxRaf && fxCtx) {
    fxLast = performance.now()
    fxRaf = window.requestAnimationFrame(fxFrame)
  }
}

function fxFrame(ts) {
  if (!fxCtx) {
    fxRaf = 0
    return
  }
  let dt = (ts - fxLast) / 16.667
  fxLast = ts
  if (!Number.isFinite(dt) || dt <= 0) dt = 1
  dt = Math.min(2.4, dt)
  fxCtx.clearRect(0, 0, fxW, fxH)

  for (let i = 0; i < confetti.length; i += 1) {
    const particle = confetti[i]
    particle.life += dt
    particle.vx *= Math.pow(particle.drag, dt)
    particle.vy = particle.vy * Math.pow(particle.drag, dt) + particle.gravity * dt
    particle.x += (particle.vx + Math.sin(particle.life * 0.085 + particle.wobble) * 0.35) * dt
    particle.y += particle.vy * dt
    particle.rot += particle.vr * dt

    const fade = particle.life < particle.ttl - 26 ? 1 : Math.max(0, (particle.ttl - particle.life) / 26)
    fxCtx.save()
    fxCtx.translate(particle.x, particle.y)
    fxCtx.rotate(particle.rot)
    fxCtx.globalAlpha = fade
    fxCtx.fillStyle = particle.color
    if (particle.shape === 'circle') {
      fxCtx.beginPath()
      fxCtx.arc(0, 0, particle.w * 0.55, 0, TAU)
      fxCtx.fill()
    } else if (particle.shape === 'strip') {
      fxCtx.fillRect(-particle.w * 0.35, -particle.h * 0.5, particle.w * 0.7, particle.h * 1.5)
    } else {
      fxCtx.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h)
    }
    fxCtx.restore()
  }

  confetti = confetti.filter(
    (particle) =>
      particle.life < particle.ttl &&
      particle.y < fxH + 70 &&
      particle.x > -80 &&
      particle.x < fxW + 80,
  )
  if (confetti.length && !REDUCED) {
    fxRaf = window.requestAnimationFrame(fxFrame)
  } else {
    fxCtx.clearRect(0, 0, fxW, fxH)
    confetti = []
    fxRaf = 0
  }
}

/**
 * 揭晓彩带。颜色由抽奖 store 传入当前奖项主题色，避免 composable 反向依赖 store。
 */
export function fireRoundConfetti(count, intensity, accent) {
  if (REDUCED || !fxCtx) return
  const colors = [accent.hex, accent.second, '#ffffff', '#ffd46b', '#7bb8ff']
  addBurst(fxW * 0.035, fxH * 0.82, -Math.PI / 3.05, 0.52, 42 + Math.min(28, count * 2), 19, colors)
  addBurst(fxW * 0.965, fxH * 0.82, (-Math.PI * 1.95) / 3, 0.52, 42 + Math.min(28, count * 2), 19, colors)
  if (intensity >= 1) {
    addBurst(fxW * 0.5, fxH * 0.97, -Math.PI / 2, 1.05, 42, 23, colors)
  }
}

export function fireFinaleConfetti() {
  if (REDUCED || !fxCtx) return
  const colors = ['#FFD46B', '#FFF1BC', '#ffffff', '#5eead4', '#7bb8ff', '#ff9db3']
  addBurst(-20, fxH * 0.76, -Math.PI / 3, 0.42, 38, 25, colors)
  addBurst(fxW + 20, fxH * 0.76, (-Math.PI * 2) / 3, 0.42, 38, 25, colors)
  addBurst(fxW * 0.36, fxH * 0.99, -Math.PI / 2, 0.92, 28, 24, colors)
  addBurst(fxW * 0.64, fxH * 0.99, -Math.PI / 2, 0.92, 28, 24, colors)
  addBurst(fxW * 0.5, fxH * 0.96, -Math.PI / 2, 1.25, 46, 29, colors)
  addBurst(fxW * 0.2, -10, Math.PI / 2, 1.3, 9, 9, colors)
  addBurst(fxW * 0.5, -10, Math.PI / 2, 1.4, 11, 9, colors)
  addBurst(fxW * 0.8, -10, Math.PI / 2, 1.3, 9, 9, colors)
}

/**
 * 初始化星空与彩带画布；返回清理函数，由 StageCanvas 在卸载时调用。
 */
export function initCanvasFx(starElement, fxElement) {
  starCanvas = starElement
  fxCanvas = fxElement
  starCtx = starCanvas && starCanvas.getContext ? starCanvas.getContext('2d') : null
  fxCtx = fxCanvas && fxCanvas.getContext ? fxCanvas.getContext('2d') : null
  resizeCanvases()

  if (starCtx && !REDUCED) {
    starLast = performance.now()
    starRaf = window.requestAnimationFrame(starFrame)
  } else if (starCtx) {
    drawStars(0)
  }

  let resizeTimer = null
  const onResize = () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(resizeCanvases, 120)
  }
  window.addEventListener('resize', onResize)

  return () => {
    window.removeEventListener('resize', onResize)
    window.clearTimeout(resizeTimer)
    if (starRaf) window.cancelAnimationFrame(starRaf)
    if (fxRaf) window.cancelAnimationFrame(fxRaf)
    starRaf = 0
    fxRaf = 0
    starCtx = null
    fxCtx = null
    starCanvas = null
    fxCanvas = null
    stars = []
    shooters = []
    confetti = []
  }
}
