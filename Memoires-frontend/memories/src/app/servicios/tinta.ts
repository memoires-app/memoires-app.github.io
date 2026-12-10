/**
 * Mancha de tinta para el cambio de tema (dis-021): cuerpo con lóbulos y dedos que
 * terminan en gota, orilla fibrosa como tinta que se absorbe en el papel y
 * salpicaduras sueltas. Se dibuja en canvas una vez por cambio (la siguiente se
 * prepara en un momento libre) y se usa como máscara de la vista nueva.
 */
export interface Tinta {
  /** Máscara de la mancha (PNG en data URL) */
  mancha: string
  /** Máscara de la orilla mojada, alineada con la mancha */
  orilla: string
  /** Radio que la mancha cubre seguro, como fracción del lado de la imagen */
  solido: number
}

const S = 512
const TAU = Math.PI * 2

export function crearTinta(): Tinta | null {
  const c = document.createElement('canvas')
  const o = document.createElement('canvas')
  c.width = c.height = o.width = o.height = S
  const g = c.getContext('2d')
  const h = o.getContext('2d')
  if (!g || !h) return null
  const r = Math.random
  const C = S / 2
  const R = S * 0.27

  // Contorno: armónicos bajos (lóbulos), altos (orilla temblorosa) y dedos
  const armonicos = [2, 3, 4, 5, 7].map((f, k) => ({ f, a: (0.1 / (k + 1)) * (0.6 + r() * 0.8), p: r() * TAU }))
  const temblor = [13, 19, 29, 41].map((f) => ({ f, a: 0.006 + r() * 0.01, p: r() * TAU }))
  const dedos = Array.from({ length: 5 + Math.floor(r() * 4) }, () => ({ ang: r() * TAU, ancho: 0.07 + r() * 0.09, largo: 0.12 + r() * 0.26 }))
  const N = 480
  const pts: [number, number, number][] = []
  let rmin = Infinity
  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU
    let k = 1
    for (const a of armonicos) k += a.a * Math.sin(a.f * t + a.p)
    for (const a of temblor) k += a.a * Math.sin(a.f * t + a.p)
    for (const d of dedos) {
      const dt = Math.atan2(Math.sin(t - d.ang), Math.cos(t - d.ang))
      k += d.largo * Math.exp(-((dt / d.ancho) ** 2))
    }
    const rr = R * k
    rmin = Math.min(rmin, rr)
    pts.push([C + Math.cos(t) * rr, C + Math.sin(t) * rr, t])
  }
  const contorno = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
  }

  g.fillStyle = '#000'
  g.filter = 'blur(1.2px)'
  contorno(g)
  g.fill()
  // Gota al final de cada dedo
  for (const d of dedos) {
    const dist = R * (1 + d.largo + 0.1 + r() * 0.08)
    g.beginPath()
    g.arc(C + Math.cos(d.ang) * dist, C + Math.sin(d.ang) * dist, R * (0.035 + r() * 0.035), 0, TAU)
    g.fill()
  }
  // Salpicaduras sueltas
  for (let i = 0; i < 18; i++) {
    const a = r() * TAU
    const dist = R * (1.25 + r() * 0.35)
    g.beginPath()
    g.arc(C + Math.cos(a) * dist, C + Math.sin(a) * dist, R * (0.008 + r() * 0.026), 0, TAU)
    g.fill()
  }
  // Fibras: la tinta corre por el papel en hilos cortos desde la orilla
  g.filter = 'none'
  g.strokeStyle = 'rgba(0,0,0,0.55)'
  g.lineCap = 'round'
  for (let i = 0; i < 260; i++) {
    const [x, y, t] = pts[Math.floor(r() * N)]
    const a = t + (r() - 0.5) * 0.9
    const l = R * (0.015 + r() * 0.06)
    g.lineWidth = 0.8 + r() * 1.4
    g.beginPath()
    g.moveTo(x - Math.cos(t) * 2, y - Math.sin(t) * 2)
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }

  // Orilla mojada: un borde más oscuro que sigue el contorno
  h.strokeStyle = '#000'
  h.lineJoin = 'round'
  h.filter = 'blur(1.5px)'
  h.lineWidth = S * 0.012
  contorno(h)
  h.stroke()
  h.globalAlpha = 0.45
  h.lineWidth = S * 0.03
  h.filter = 'blur(4px)'
  contorno(h)
  h.stroke()

  return { mancha: c.toDataURL(), orilla: o.toDataURL(), solido: (rmin * 0.97) / S }
}
