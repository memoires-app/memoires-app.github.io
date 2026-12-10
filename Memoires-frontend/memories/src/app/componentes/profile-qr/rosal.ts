import qrcode from 'qrcode-generator'

/**
 * Geometría del QR como rosal (dis-094 y dis-081, técnica del árbol de Trafalgar):
 * cada módulo oscuro es una hoja o una rosa centrada en su celda, y un tallo lo
 * une con el módulo más cercano ya plantado, desde una raíz bajo el código. Los
 * tres ojos y los patrones de alineación quedan limpios y el centro lleva una rosa grande (corrección H).
 */
export interface Pieza {
  x: number
  y: number
  tipo: 'rosa' | 'hoja'
  /** Tallo: de (px, py) a (x, y) con control en (cx, cy) */
  px: number
  py: number
  cx: number
  cy: number
  /** Ángulo de la hoja (radianes) */
  ang: number
  /** Distancia por el tallo desde la raíz, de 0 a 1 */
  prof: number
  /** Grosor del tallo: 0 cerca de la raíz, 2 en las puntas */
  grosor: number
  espina: boolean
  /** Semilla fija por pieza: el rosal crece igual en cada visita */
  s: number
  /** Posición suelta antes de plegarse a su lugar */
  lx: number
  ly: number
  lr: number
  /** Orden de plegado, del centro hacia afuera (0 a 1) */
  orden: number
}

export interface Rosal {
  n: number
  ojos: { x: number; y: number }[]
  /** Centros de los patrones de alineación (versión 2 en adelante) */
  alineaciones: { x: number; y: number }[]
  piezas: Pieza[]
  centro: { x: number; y: number; r: number }
  raiz: { x: number; y: number }
  oscuro: (fila: number, col: number) => boolean
  enOjo: (fila: number, col: number) => boolean
  enHueco: (fila: number, col: number) => boolean
  enAlineacion: (fila: number, col: number) => boolean
}

// Filas y columnas de los patrones de alineación por versión (ISO/IEC 18004)
const ALINEACION = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]]

export const azar = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return s - Math.floor(s)
}

export function rosal(url: string): Rosal {
  const qr = qrcode(0, 'H')
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount()
  const oscuro = (f: number, c: number) => qr.isDark(f, c)
  const enOjo = (f: number, c: number) => (f < 8 && c < 8) || (f < 8 && c >= n - 8) || (f >= n - 8 && c < 8)
  const mid = n / 2
  const hueco = n * 0.11
  const enHueco = (f: number, c: number) => Math.abs(f + 0.5 - mid) < hueco && Math.abs(c + 0.5 - mid) < hueco
  const raiz = { x: mid, y: n + 1.2 }
  const pos = ALINEACION[(n - 17) / 4] ?? []
  const alineaciones = pos.flatMap((f) => pos.map((c) => ({ f, c }))).filter(({ f, c }) => !enOjo(f, c))
  const enAlineacion = (f: number, c: number) => alineaciones.some((a) => Math.abs(a.f - f) <= 2 && Math.abs(a.c - c) <= 2)

  const nodos: { x: number; y: number; i: number }[] = []
  for (let f = 0; f < n; f++) {
    for (let c = 0; c < n; c++) {
      if (oscuro(f, c) && !enOjo(f, c) && !enHueco(f, c) && !enAlineacion(f, c)) nodos.push({ x: c + 0.5, y: f + 0.5, i: f * n + c })
    }
  }
  const aRaiz = (p: { x: number; y: number }) => Math.hypot(p.x - raiz.x, p.y - raiz.y)
  nodos.sort((a, b) => aRaiz(a) - aRaiz(b))

  // Cada módulo se cuelga del más cercano ya plantado (todos están más cerca de la raíz).
  // La búsqueda va por anillos de celdas para no comparar contra todos.
  const padre = new Int32Array(nodos.length).fill(-1)
  const camino = new Float64Array(nodos.length)
  const hijos = new Int32Array(nodos.length)
  const plantado = new Int32Array(n * n).fill(-1)
  for (let k = 0; k < nodos.length; k++) {
    const a = nodos[k]
    const f0 = Math.floor(a.y)
    const c0 = Math.floor(a.x)
    let mejor = aRaiz(a)
    let p = -1
    for (let r = 1; r < n && r - 1 < mejor; r++) {
      for (let f = f0 - r; f <= f0 + r; f++) {
        if (f < 0 || f >= n) continue
        const paso = f === f0 - r || f === f0 + r ? 1 : 2 * r
        for (let c = c0 - r; c <= c0 + r; c += paso) {
          if (c < 0 || c >= n) continue
          const j = plantado[f * n + c]
          if (j < 0) continue
          const d = Math.hypot(nodos[j].x - a.x, nodos[j].y - a.y)
          if (d < mejor) {
            mejor = d
            p = j
          }
        }
      }
    }
    plantado[f0 * n + c0] = k
    padre[k] = p
    camino[k] = (p < 0 ? 0 : camino[p]) + mejor
    if (p >= 0) hijos[p]++
  }
  const maxCamino = Math.max(1, ...camino)

  const piezas: Pieza[] = nodos.map((a, k) => {
    const p = padre[k] < 0 ? raiz : nodos[padre[k]]
    const largo = Math.hypot(a.x - p.x, a.y - p.y)
    const curva = (azar(a.i, 6) - 0.5) * 0.5 * largo
    const nx = largo ? -(a.y - p.y) / largo : 0
    const ny = largo ? (a.x - p.x) / largo : 0
    const prof = camino[k] / maxCamino
    const rosa = (hijos[k] === 0 && azar(a.i, 5) < 0.5) || azar(a.i, 7) < 0.07
    return {
      x: a.x,
      y: a.y,
      tipo: rosa ? 'rosa' : 'hoja',
      px: p.x,
      py: p.y,
      cx: (p.x + a.x) / 2 + nx * curva,
      cy: (p.y + a.y) / 2 + ny * curva,
      ang: Math.atan2(a.y - p.y, a.x - p.x) + (azar(a.i, 8) - 0.5) * 0.9,
      prof,
      grosor: prof < 0.33 ? 0 : prof < 0.66 ? 1 : 2,
      espina: largo > 0.9 && azar(a.i, 9) < 0.35,
      s: azar(a.i, 10),
      lx: (a.x - mid) * 0.14 + (azar(a.i, 1) - 0.5) * 1.6,
      ly: (a.y - mid) * 0.14 + (azar(a.i, 2) - 0.5) * 1.6,
      lr: (azar(a.i, 3) - 0.5) * 1.75,
      orden: 0,
    }
  })
  const porCentro = piezas.map((p, k) => [k, Math.hypot(p.x - mid, p.y - mid)] as const).sort((a, b) => a[1] - b[1])
  porCentro.forEach(([k], r) => (piezas[k].orden = r / Math.max(1, piezas.length - 1)))

  return {
    n,
    ojos: [
      { x: 0, y: 0 },
      { x: n - 7, y: 0 },
      { x: 0, y: n - 7 },
    ],
    alineaciones: alineaciones.map(({ f, c }) => ({ x: c + 0.5, y: f + 0.5 })),
    piezas,
    centro: { x: mid, y: mid, r: hueco },
    raiz,
    oscuro,
    enOjo,
    enHueco,
    enAlineacion,
  }
}
