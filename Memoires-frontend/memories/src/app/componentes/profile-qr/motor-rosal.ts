import { azar, rosal, type Rosal } from './rosal'

/**
 * Dibuja y anima el rosal en un canvas. Se arma cada vez que entra en pantalla
 * (y se reinicia al salir), en reposo respira y se mece sin mover el centro de
 * ningún módulo, se abre hacia el cursor o el dedo y suelta pétalos al tocarlo.
 * Solo corre mientras se ve; con movimiento reducido queda fijo y completo.
 */
interface Colores {
  papel: string
  tinta: string
  rosa: string
  rosa2: string
  hoja: string
  hoja2: string
  tallo: string
  petalo: string
}

interface Particula {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  vida: number
  total: number
  color: string
  cae: boolean
}

type Estado = 'espera' | 'creciendo' | 'quieto'

/** Duración del armado (ms) */
export const DURACION = 1850
const Q = 3
const GROSORES = [0.17, 0.12, 0.08]
const TAU = Math.PI * 2

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const salir = (t: number) => 1 - (1 - t) ** 3
const vaiven = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const rebote = (t: number) => (t <= 0 ? 0 : 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2)

export class MotorRosal {
  private readonly ctx: CanvasRenderingContext2D | null
  private url: string
  private rosal: Rosal | null = null
  private col: Colores | null = null
  private escala = 1
  private estado: Estado = 'espera'
  private inicio = 0
  private ultimo = 0
  private visible = false
  private raf = 0
  private reducir: boolean
  private capa: HTMLCanvasElement | null = null
  private abierto = new Float32Array(0)
  private sacudida = new Float32Array(0)
  private puntero: { x: number; y: number } | null = null
  private foco = false
  private particulas: Particula[] = []
  private proximaCaida = 0
  private sacudidaCentro = 0
  private abiertoCentro = 0
  // Transformación de cada pieza en el cuadro actual
  private tx = new Float32Array(0)
  private ty = new Float32Array(0)
  private tr = new Float32Array(0)
  private te = new Float32Array(0)
  private readonly soltar: (() => void)[] = []

  constructor(
    private readonly lienzo: HTMLCanvasElement,
    url: string,
  ) {
    this.url = url
    this.ctx = lienzo.getContext('2d')
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    this.reducir = mq.matches
    if (!this.ctx) return

    const alCambiarMovimiento = () => {
      this.reducir = mq.matches
      this.detener()
      if (this.reducir) this.fijar()
      else if (this.visible) this.armar()
    }
    mq.addEventListener('change', alCambiarMovimiento)
    this.soltar.push(() => mq.removeEventListener('change', alCambiarMovimiento))

    const ro = new ResizeObserver(() => this.medir())
    ro.observe(lienzo)
    this.soltar.push(() => ro.disconnect())

    // Tema claro u oscuro: relee los colores
    const mo = new MutationObserver(() => {
      this.col = null
      this.capa = null
      this.pintarSiQuieto()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    this.soltar.push(() => mo.disconnect())

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (es) => {
          for (const e of es) {
            if (e.intersectionRatio >= 0.35 && !this.visible) {
              this.visible = true
              this.medir()
              if (this.reducir) this.fijar()
              else this.armar()
            } else if (!e.isIntersecting && this.visible) {
              // Al salir de la vista se reinicia: al volver se arma de nuevo
              this.visible = false
              this.detener()
              if (!this.reducir) this.ponerEstado('espera')
            }
          }
        },
        { threshold: [0, 0.35] },
      )
      io.observe(lienzo)
      this.soltar.push(() => io.disconnect())
    } else this.fijar()

    const imprimir = () => this.fijar()
    window.addEventListener('beforeprint', imprimir)
    this.soltar.push(() => window.removeEventListener('beforeprint', imprimir))

    this.escuchar('pointermove', (e) => (this.puntero = this.aModulos(e as PointerEvent)))
    this.escuchar('pointerleave', () => (this.puntero = null))
    this.escuchar('pointercancel', () => (this.puntero = null))
    this.escuchar('pointerdown', (e) => {
      const p = this.aModulos(e as PointerEvent)
      this.puntero = p
      this.estallar(p.x, p.y)
    })
    this.escuchar('keydown', (e) => {
      const k = (e as KeyboardEvent).key
      if (k !== 'Enter' && k !== ' ') return
      e.preventDefault()
      this.estallar(this.d.centro.x, this.d.centro.y)
    })
    this.escuchar('focus', () => (this.foco = lienzo.matches(':focus-visible')))
    this.escuchar('blur', () => (this.foco = false))
    this.medir()
  }

  /** Cambia la URL: nuevo rosal, se arma otra vez si está a la vista */
  cambiarUrl(url: string) {
    if (url === this.url) return
    this.url = url
    this.rosal = null
    if (!this.visible) return
    this.medir()
    if (!this.reducir) this.armar()
  }

  /** El rosal se calcula la primera vez que hace falta, no al cargar la página */
  private get d(): Rosal {
    if (!this.rosal) {
      this.rosal = rosal(this.url)
      this.preparar()
    }
    return this.rosal
  }

  destruir() {
    this.detener()
    for (const f of this.soltar) f()
  }

  private preparar() {
    const m = this.d.piezas.length
    this.abierto = new Float32Array(m)
    this.sacudida = new Float32Array(m)
    this.tx = new Float32Array(m)
    this.ty = new Float32Array(m)
    this.tr = new Float32Array(m)
    this.te = new Float32Array(m)
    this.capa = null
    this.particulas = []
  }

  private escuchar(tipo: string, f: (e: Event) => void) {
    this.lienzo.addEventListener(tipo, f)
    this.soltar.push(() => this.lienzo.removeEventListener(tipo, f))
  }

  private ponerEstado(e: Estado) {
    this.estado = e
    this.lienzo.dataset['estado'] = e
  }

  private aModulos(e: PointerEvent) {
    const r = this.lienzo.getBoundingClientRect()
    const lado = this.d.n + 2 * Q
    return { x: ((e.clientX - r.left) / r.width) * lado - Q, y: ((e.clientY - r.top) / r.height) * lado - Q }
  }

  private medir(forzar = false) {
    if (!this.ctx || (!this.visible && !forzar)) return
    const w = this.lienzo.getBoundingClientRect().width
    if (!w) return
    const px = Math.round(w * Math.min(window.devicePixelRatio || 1, 2))
    if (this.lienzo.width !== px) {
      this.lienzo.width = px
      this.lienzo.height = px
    }
    this.escala = px / (this.d.n + 2 * Q)
    this.capa = null
    this.pintarSiQuieto()
  }

  private pintarSiQuieto() {
    if (!this.raf) this.cuadro(performance.now())
  }

  private armar() {
    this.detener()
    this.particulas = []
    this.abierto.fill(0)
    this.sacudida.fill(0)
    this.inicio = performance.now()
    this.ultimo = this.inicio
    this.proximaCaida = this.inicio + DURACION + 1200
    this.ponerEstado('creciendo')
    this.raf = requestAnimationFrame(this.bucle)
  }

  private fijar() {
    this.detener()
    this.particulas = []
    this.ponerEstado('quieto')
    this.medir(true)
    this.cuadro(performance.now())
  }

  private detener() {
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private readonly bucle = (ahora: number) => {
    this.raf = 0
    if (!this.visible || this.reducir) return
    this.cuadro(ahora)
    this.raf = requestAnimationFrame(this.bucle)
  }

  private colores(): Colores {
    if (this.col) return this.col
    const cs = getComputedStyle(this.lienzo)
    const v = (n: string, def: string) => cs.getPropertyValue(n).trim() || def
    this.col = {
      papel: v('--color-qr-paper', '#f6f0e4'),
      tinta: v('--color-qr-ink', '#2a2361'),
      rosa: v('--color-qr-rose', '#4a50c8'),
      rosa2: v('--color-qr-rose-2', '#2a2361'),
      hoja: v('--color-qr-leaf', '#2f4a35'),
      hoja2: v('--color-qr-leaf-2', '#3a3a6a'),
      tallo: v('--color-qr-stem', '#b3a993'),
      petalo: v('--color-qr-petal', '#c9c4ef'),
    }
    return this.col
  }

  /** Lleva el contexto a coordenadas de módulo */
  private base(c: CanvasRenderingContext2D) {
    const e = this.escala
    c.setTransform(e, 0, 0, e, Q * e, Q * e)
  }

  // Papel, tallos, espinas y ojos: fijos tras el armado, se guardan en una capa
  private fondo(c: CanvasRenderingContext2D, a: number) {
    const col = this.colores()
    const { n, piezas, ojos } = this.d
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, this.lienzo.width, this.lienzo.height)
    this.base(c)
    c.fillStyle = col.papel
    c.beginPath()
    c.roundRect(-Q, -Q, n + 2 * Q, n + 2 * Q, 1.6)
    c.fill()

    c.strokeStyle = col.tallo
    c.fillStyle = col.tallo
    c.lineCap = 'round'
    for (let g = 0; g < 3; g++) {
      c.beginPath()
      for (const p of piezas) {
        if (p.grosor !== g) continue
        const t = clamp((a - (150 + p.prof * 700)) / 260)
        if (t <= 0) continue
        // De Casteljau: el tallo crece de su padre hacia la pieza
        const ax = p.px + (p.cx - p.px) * t
        const ay = p.py + (p.cy - p.py) * t
        const bx = ax + (p.cx + (p.x - p.cx) * t - ax) * t
        const by = ay + (p.cy + (p.y - p.cy) * t - ay) * t
        c.moveTo(p.px, p.py)
        c.quadraticCurveTo(ax, ay, bx, by)
      }
      c.lineWidth = GROSORES[g]
      c.stroke()
    }
    c.beginPath()
    for (const p of piezas) {
      if (!p.espina || a < 150 + p.prof * 700 + 260) continue
      const mx = 0.25 * p.px + 0.5 * p.cx + 0.25 * p.x
      const my = 0.25 * p.py + 0.5 * p.cy + 0.25 * p.y
      const dx = p.x - p.px
      const dy = p.y - p.py
      const l = Math.hypot(dx, dy) || 1
      const ux = dx / l
      const uy = dy / l
      const lado = p.s < 0.5 ? 1 : -1
      c.moveTo(mx - ux * 0.09, my - uy * 0.09)
      c.lineTo(mx + ux * 0.05 - uy * 0.16 * lado, my + uy * 0.05 + ux * 0.16 * lado)
      c.lineTo(mx + ux * 0.09, my + uy * 0.09)
      c.closePath()
    }
    c.fill()

    // Ojos limpios y con contraste: los lectores los buscan primero
    const pe = a >= DURACION ? 1 : rebote(clamp((a - 1200) / 450))
    if (pe <= 0) return
    for (const o of ojos) {
      c.save()
      c.translate(o.x + 3.5, o.y + 3.5)
      c.scale(pe, pe)
      c.fillStyle = col.tinta
      c.beginPath()
      c.roundRect(-3.5, -3.5, 7, 7, 1.6)
      c.roundRect(-2.5, -2.5, 5, 5, 0.9)
      c.fill('evenodd')
      c.fillStyle = col.rosa2
      c.beginPath()
      c.roundRect(-1.5, -1.5, 3, 3, 0.7)
      c.fill()
      c.restore()
    }
    for (const o of this.d.alineaciones) {
      c.save()
      c.translate(o.x, o.y)
      c.scale(pe, pe)
      c.fillStyle = col.tinta
      c.beginPath()
      c.roundRect(-2.5, -2.5, 5, 5, 1)
      c.roundRect(-1.5, -1.5, 3, 3, 0.5)
      c.fill('evenodd')
      c.fillStyle = col.rosa2
      c.beginPath()
      c.arc(0, 0, 0.55, 0, TAU)
      c.fill()
      c.restore()
    }
  }

  private cuadro(ahora: number) {
    const c = this.ctx
    if (!c || !this.lienzo.width) return
    const a = this.estado === 'creciendo' ? ahora - this.inicio : this.estado === 'quieto' ? Infinity : -1
    if (this.estado === 'creciendo' && a >= DURACION) this.ponerEstado('quieto')
    const dt = Math.min(0.05, Math.max(0, (ahora - this.ultimo) / 1000))
    this.ultimo = ahora
    const t = ahora / 1000
    const vivo = !this.reducir && a >= DURACION

    if (a >= DURACION) {
      if (!this.capa) {
        const capa = document.createElement('canvas')
        capa.width = this.lienzo.width
        capa.height = this.lienzo.height
        const cc = capa.getContext('2d')
        if (cc) {
          this.fondo(cc, Infinity)
          this.capa = capa
        }
      }
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, this.lienzo.width, this.lienzo.height)
      if (this.capa) c.drawImage(this.capa, 0, 0)
      else this.fondo(c, Infinity)
    } else this.fondo(c, a)

    if (vivo) this.reaccionar()
    this.piezas(c, a, t, vivo)
    this.rosaCentral(c, a, t, vivo)
    if (vivo) {
      this.caer(ahora)
      this.particulasDibujar(c, dt)
    }
  }

  // Cuánto se abre cada pieza hacia el cursor, el dedo o el foco
  private reaccionar() {
    const { piezas, centro, n } = this.d
    const p = this.puntero ?? (this.foco ? centro : null)
    const radio = this.puntero ? 4 : n
    for (let i = 0; i < piezas.length; i++) {
      let meta = 0
      if (p) {
        const d = Math.hypot(piezas[i].x - p.x, piezas[i].y - p.y)
        if (d < radio) meta = this.puntero ? (1 - d / radio) ** 2 : piezas[i].tipo === 'rosa' ? 0.6 : 0.25
      }
      this.abierto[i] += (meta - this.abierto[i]) * 0.14
      this.sacudida[i] *= 0.93
    }
    const dc = p ? Math.hypot(centro.x - p.x, centro.y - p.y) : Infinity
    const metaC = !p ? 0 : this.puntero ? (dc < 5 ? (1 - dc / 5) ** 2 : 0) : 0.6
    this.abiertoCentro += (metaC - this.abiertoCentro) * 0.14
    this.sacudidaCentro *= 0.93
  }

  private piezas(c: CanvasRenderingContext2D, a: number, t: number, vivo: boolean) {
    const col = this.colores()
    const { piezas } = this.d
    const p = this.puntero ?? (this.foco ? this.d.centro : null)
    for (let i = 0; i < piezas.length; i++) {
      const P = piezas[i]
      let x = P.x
      let y = P.y
      let rot = P.ang
      let esc = 1
      if (a < DURACION) {
        const sp = salir(clamp((a - (350 + P.prof * 650 + azar(i, 4) * 80)) / 220))
        if (sp <= 0) {
          this.te[i] = 0
          continue
        }
        const fp = vaiven(clamp((a - (1150 + P.orden * 140)) / 420))
        x += P.lx * (1 - fp)
        y += P.ly * (1 - fp)
        rot += P.lr * (1 - fp)
        esc = fp > 0 ? 0.8 + 0.2 * fp : 0.8 * sp
      } else if (vivo) {
        const o = this.abierto[i]
        const sh = this.sacudida[i]
        const temblor = sh * Math.sin(t * 28 + i) * 0.22
        if (P.tipo === 'hoja') {
          rot += Math.sin(t * 1.3 + P.x * 0.35 + P.y * 0.12) * 0.07 + temblor
          if (p && o > 0.001) rot += o * 0.35 * Math.sin(Math.atan2(p.y - y, p.x - x) - rot)
        } else {
          esc *= 1 + 0.045 * Math.sin(t * 1.8 + P.s * TAU) + 0.2 * o + 0.1 * sh
          rot += temblor + o * 0.6
          if (p && o > 0.001) {
            const d = Math.hypot(p.x - x, p.y - y) || 1
            x += ((p.x - x) / d) * 0.1 * o
            y += ((p.y - y) / d) * 0.1 * o
          }
        }
      }
      this.tx[i] = x
      this.ty[i] = y
      this.tr[i] = rot
      this.te[i] = esc
    }

    const e = this.escala
    const poner = (i: number) => {
      const cs = Math.cos(this.tr[i]) * this.te[i] * e
      const sn = Math.sin(this.tr[i]) * this.te[i] * e
      c.setTransform(cs, sn, -sn, cs, (Q + this.tx[i]) * e, (Q + this.ty[i]) * e)
    }
    // Hojas en dos tonos
    for (const tono of [0, 1]) {
      c.beginPath()
      for (let i = 0; i < piezas.length; i++) {
        if (piezas[i].tipo !== 'hoja' || !this.te[i] || (piezas[i].s < 0.62 ? 0 : 1) !== tono) continue
        poner(i)
        c.moveTo(-0.56, 0)
        c.quadraticCurveTo(0, -0.8, 0.56, 0)
        c.quadraticCurveTo(0, 0.8, -0.56, 0)
      }
      c.fillStyle = tono ? col.hoja2 : col.hoja
      c.fill()
    }
    // Rosas: cinco pétalos, el botón oscuro y una espiral clara
    c.beginPath()
    for (let i = 0; i < piezas.length; i++) {
      if (piezas[i].tipo !== 'rosa' || !this.te[i]) continue
      poner(i)
      const abre = 0.2 + 0.07 * this.abierto[i]
      for (let k = 0; k < 5; k++) {
        const g = piezas[i].s * TAU + k * 1.2566
        const px = Math.cos(g) * abre
        const py = Math.sin(g) * abre
        c.moveTo(px + Math.cos(g) * 0.3, py + Math.sin(g) * 0.3)
        c.ellipse(px, py, 0.3, 0.22, g, 0, TAU)
      }
    }
    c.fillStyle = col.rosa
    c.fill()
    c.beginPath()
    for (let i = 0; i < piezas.length; i++) {
      if (piezas[i].tipo !== 'rosa' || !this.te[i]) continue
      poner(i)
      c.moveTo(0.26, 0)
      c.arc(0, 0, 0.26, 0, TAU)
    }
    c.fillStyle = col.rosa2
    c.fill()
    c.beginPath()
    for (let i = 0; i < piezas.length; i++) {
      if (piezas[i].tipo !== 'rosa' || !this.te[i]) continue
      poner(i)
      const g = piezas[i].s * TAU
      c.moveTo(Math.cos(g) * 0.14, Math.sin(g) * 0.14)
      c.arc(0, 0, 0.14, g, g + 4.4)
    }
    this.base(c)
    c.strokeStyle = col.papel
    c.globalAlpha = 0.5
    c.lineWidth = 0.045
    c.stroke()
    c.globalAlpha = 1
  }

  // Rosa grande en el centro, donde la corrección H deja lugar
  private rosaCentral(c: CanvasRenderingContext2D, a: number, t: number, vivo: boolean) {
    const pc = a >= DURACION ? 1 : rebote(clamp((a - 1300) / 500))
    if (pc <= 0) return
    const col = this.colores()
    const { x, y, r } = this.d.centro
    const o = this.abiertoCentro
    const resp = vivo ? 1 + 0.035 * Math.sin(t * 1.6) + 0.12 * o + 0.08 * this.sacudidaCentro : 1
    const giro = vivo ? Math.sin(t * 0.7) * 0.06 + o * 0.4 + this.sacudidaCentro * Math.sin(t * 26) * 0.15 : 0
    this.base(c)
    c.translate(x, y)
    c.rotate(giro)
    c.scale(pc * resp, pc * resp)
    c.fillStyle = col.hoja
    c.beginPath()
    for (const g of [2.45, 0.55]) {
      c.save()
      c.rotate(g)
      c.moveTo(r * 0.3, 0)
      c.quadraticCurveTo(r * 0.75, -r * 0.42, r * 1.22, 0)
      c.quadraticCurveTo(r * 0.75, r * 0.42, r * 0.3, 0)
      c.restore()
    }
    c.fill()
    const capas: [number, number, number, number, string][] = [
      [7, 0.46 + 0.06 * o, 0.48, 0.34, col.rosa],
      [5, 0.22 + 0.04 * o, 0.32, 0.24, col.rosa2],
    ]
    for (const [k, dist, rx, ry, color] of capas) {
      c.beginPath()
      for (let j = 0; j < k; j++) {
        const g = (j * TAU) / k + (k === 5 ? 0.4 : 0)
        const px = Math.cos(g) * r * dist
        const py = Math.sin(g) * r * dist
        c.moveTo(px + Math.cos(g) * r * rx, py + Math.sin(g) * r * rx)
        c.ellipse(px, py, r * rx, r * ry, g, 0, TAU)
      }
      c.fillStyle = color
      c.fill()
    }
    c.beginPath()
    c.arc(0, 0, r * 0.24, 0.3, 0.3 + 4.6)
    c.moveTo(r * 0.1, 0)
    c.arc(0, 0, r * 0.1, 0, 3.6)
    c.strokeStyle = col.papel
    c.globalAlpha = 0.55
    c.lineWidth = 0.09
    c.lineCap = 'round'
    c.stroke()
    c.globalAlpha = 1
  }

  /** Lluvia de pétalos desde el punto tocado; las rosas cercanas se sacuden */
  private estallar(x: number, y: number) {
    if (this.reducir || this.estado !== 'quieto' || !this.visible) return
    const col = this.colores()
    for (let k = 0; k < 26; k++) {
      const g = Math.random() * TAU
      const v = 3 + Math.random() * 4
      this.particulas.push({
        x,
        y,
        vx: Math.cos(g) * v,
        vy: Math.sin(g) * v - 2.5,
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 10,
        vida: 0,
        total: 1 + Math.random() * 0.5,
        color: k % 2 ? col.rosa : col.petalo,
        cae: false,
      })
    }
    if (this.particulas.length > 90) this.particulas.splice(0, this.particulas.length - 90)
    const { piezas, centro } = this.d
    for (let i = 0; i < piezas.length; i++) {
      const d = Math.hypot(piezas[i].x - x, piezas[i].y - y)
      if (d < 5) this.sacudida[i] = Math.max(this.sacudida[i], 1 - d / 5)
    }
    this.sacudidaCentro = Math.max(this.sacudidaCentro, 1 - Math.min(1, Math.hypot(centro.x - x, centro.y - y) / 6))
  }

  // De vez en cuando una rosa suelta un pétalo
  private caer(ahora: number) {
    if (ahora < this.proximaCaida) return
    this.proximaCaida = ahora + 2200 + Math.random() * 2600
    const rosas = this.d.piezas.filter((p) => p.tipo === 'rosa')
    if (!rosas.length) return
    const r = rosas[Math.floor(Math.random() * rosas.length)]
    this.particulas.push({ x: r.x, y: r.y, vx: (Math.random() - 0.5) * 0.4, vy: 0.55, rot: Math.random() * TAU, vr: 1.2, vida: 0, total: 3.4, color: this.colores().petalo, cae: true })
  }

  private particulasDibujar(c: CanvasRenderingContext2D, dt: number) {
    if (!this.particulas.length) return
    const lado = this.d.n + Q
    this.particulas = this.particulas.filter((p) => {
      p.vida += dt
      if (p.cae) {
        p.x += (p.vx + Math.sin(p.vida * 2.4) * 0.5) * dt
        p.y += p.vy * dt
      } else {
        p.vy += 9 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
      }
      p.rot += p.vr * dt
      return p.vida < p.total && p.y < lado && p.x > -Q && p.x < lado
    })
    this.base(c)
    for (const p of this.particulas) {
      const vida = p.vida / p.total
      c.globalAlpha = (p.cae ? Math.min(1, p.vida * 2) : 1) * (1 - vida) * 0.9
      c.fillStyle = p.color
      c.beginPath()
      c.ellipse(p.x, p.y, 0.2, 0.12, p.rot, 0, TAU)
      c.fill()
    }
    c.globalAlpha = 1
  }
}
