import { ApplicationRef, Injectable, computed, inject, signal } from '@angular/core'
import { crearTinta, type Tinta } from './tinta'

export type ThemeChoice = 'light' | 'dark' | 'system'
const KEY = 'memoires-theme'

interface Origen {
  x: number
  y: number
}

/** Punto de donde sale la tinta: el clic o, con teclado (sin coordenadas), el centro del control */
function origenDe(e: Event): Origen | undefined {
  const el = e.currentTarget instanceof Element ? e.currentTarget : e.target instanceof Element ? e.target : null
  if (e instanceof MouseEvent && e.detail > 0 && (e.clientX || e.clientY)) return { x: e.clientX, y: e.clientY }
  if (!el) return undefined
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly appRef = inject(ApplicationRef)
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)')
  private readonly systemDark = signal(this.media.matches)

  readonly choice = signal<ThemeChoice>(read())
  readonly mode = computed<'light' | 'dark'>(() => {
    const c = this.choice()
    return c === 'system' ? (this.systemDark() ? 'dark' : 'light') : c
  })

  constructor() {
    this.apply()
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.prepararTinta()
    this.media.addEventListener('change', (e) => {
      this.systemDark.set(e.matches)
      this.apply()
    })
  }

  private apply() {
    const dark = this.mode() === 'dark'
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#16140f' : '#f7f5f0')
  }

  private corriendo: { transicion: ViewTransition; animaciones: Animation[] } | null = null
  private pendiente: { next: ThemeChoice; origin?: Origen } | null = null
  private tinta: Tinta | null = null

  /** Alterna entre claro y nocturno; la tinta sale del control que se tocó */
  alternar(desde?: Origen | Event) {
    this.set(this.mode() === 'dark' ? 'light' : 'dark', desde)
  }

  /** Prepara la siguiente mancha en un momento libre para no trabar el clic */
  private prepararTinta() {
    const hacer = () => {
      if (!this.tinta) this.tinta = crearTinta()
    }
    if ('requestIdleCallback' in window) requestIdleCallback(hacer, { timeout: 2000 })
    else setTimeout(hacer, 200)
  }

  /** Sin origen (paleta Ctrl+K o teclado): sale del elemento enfocado o del centro */
  private origenPorDefecto() {
    const el = document.activeElement
    if (el instanceof HTMLElement && el !== document.body) {
      const r = el.getBoundingClientRect()
      if (r.width && r.bottom > 0 && r.top < innerHeight) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }
    return { x: innerWidth / 2, y: innerHeight / 2 }
  }

  /**
   * Cambia el tema. La vista nueva aparece bajo una mancha de tinta que se esparce
   * desde el punto tocado (View Transition con máscara), en los dos sentidos. Sin
   * View Transitions, un fundido corto; con movimiento reducido, fundido de 150 ms.
   */
  set(next: ThemeChoice, desde?: Origen | Event) {
    const origin = desde instanceof Event ? origenDe(desde) : desde
    // A mitad de un cambio: termina rápido el actual y luego hace este
    if (this.corriendo) {
      this.pendiente = { next, origin }
      for (const a of this.corriendo.animaciones) a.playbackRate = 5
      return
    }
    const commit = () => {
      this.choice.set(next)
      try {
        if (next === 'system') localStorage.removeItem(KEY)
        else localStorage.setItem(KEY, next)
      } catch {
        /* almacenamiento no disponible: el tema dura solo esta visita */
      }
      this.apply()
      this.appRef.tick()
    }

    const from = this.mode()
    const to = next === 'system' ? (this.systemDark() ? 'dark' : 'light') : next
    const root = document.documentElement
    if (from === to) {
      commit()
      return
    }
    if (!document.startViewTransition) {
      root.classList.add('theme-fading')
      commit()
      setTimeout(() => root.classList.remove('theme-fading'), 260)
      return
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tinta = reduce ? null : (this.tinta ?? crearTinta())
    this.tinta = null
    let orilla: HTMLElement | null = null
    const clases = ['theme-switching', tinta ? 'ink' : 'theme-reduce']
    root.classList.add(...clases)
    if (tinta) {
      root.style.setProperty('--ink-mancha', `url("${tinta.mancha}")`)
      root.style.setProperty('--ink-orilla', `url("${tinta.orilla}")`)
    }
    const transicion = document.startViewTransition(() => {
      commit()
      if (!tinta) return
      // Orilla mojada: solo existe durante el cambio, encima de todo
      orilla = document.createElement('div')
      orilla.className = 'ink-orilla'
      orilla.setAttribute('aria-hidden', 'true')
      document.body.appendChild(orilla)
    })
    const actual = { transicion, animaciones: [] as Animation[] }
    this.corriendo = actual
    const limpiar = () => {
      root.classList.remove(...clases)
      root.style.removeProperty('--ink-mancha')
      root.style.removeProperty('--ink-orilla')
      orilla?.remove()
      for (const a of actual.animaciones) a.cancel()
      if (this.corriendo === actual) this.corriendo = null
      if (tinta) this.prepararTinta()
      const p = this.pendiente
      this.pendiente = null
      if (p) this.set(p.next, p.origin)
    }
    transicion.finished.then(limpiar, limpiar)
    if (!tinta) return

    const { x, y } = origin ?? this.origenPorDefecto()
    const lejos = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const fin = (lejos / tinta.solido) * 1.04
    const en = (lado: number) => ({ maskSize: `${lado}px ${lado}px`, maskPosition: `${x - lado / 2}px ${y - lado / 2}px` })
    // Rápido al principio y frena al final, como tinta que se absorbe
    const opciones = { duration: 1150, easing: 'linear(0, 0.12 8%, 0.27 25%, 0.44 45%, 0.62 65%, 0.8 83%, 0.93 94%, 1)', fill: 'both' as const }
    transicion.ready.then(() => {
      actual.animaciones.push(
        root.animate([en(0), en(fin)], { ...opciones, pseudoElement: '::view-transition-new(root)' }),
        root.animate(
          [
            { ...en(0), opacity: 1 },
            { ...en(fin * 0.7), opacity: 1, offset: 0.7 },
            { ...en(fin), opacity: 0 },
          ],
          { ...opciones, pseudoElement: '::view-transition-new(ink-orilla)' },
        ),
      )
      if (this.pendiente) for (const a of actual.animaciones) a.playbackRate = 5
    }, () => undefined)
  }
}
