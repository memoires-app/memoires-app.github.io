import semilla from '../../../../backend/database/demo-personajes.json'
import type { Profile } from './app-store'
import type { PerfilApi } from './social'
import { aPersona } from './sincronizacion'
import { DEFAULT_FILTERS, rankSuggestions } from '../utilidades/matching'
import { completitud } from '../utilidades/completitud'

interface Cuenta {
  id: string
  email: string
  verified: boolean
  profile: Record<string, unknown>
}

// Así llegan de GET /api/discover: el perfil guardado, con id y verificación
const cuentas = semilla.cuentas as Cuenta[]
const deLaApi = (c: Cuenta) => aPersona({ ...(c.profile as Partial<PerfilApi>), id: c.id, verified: c.verified })

describe('Semilla de demostración de la API (npm run demo)', () => {
  const andre = cuentas.find((c) => c.id === 'andre')?.profile as unknown as Profile

  it('André llega completo y verificado, y su única conexión es Arleth', () => {
    expect(completitud(andre)).toBe(100)
    expect(cuentas.find((c) => c.id === 'andre')?.verified).toBe(true)
    expect(semilla.conexion).toEqual(['andre', 'p3'])
    expect(semilla.chat.length).toBeGreaterThanOrEqual(6)
    expect(semilla.chat.length).toBeLessThanOrEqual(10)
  })

  it('Descubre le sugiere a André por lo menos 5 personajes con lo que manda la API', () => {
    const gente = cuentas.filter((c) => c.id !== 'andre' && c.id !== 'p3').map(deLaApi)
    const sugerencias = rankSuggestions(andre, gente, new Set(), DEFAULT_FILTERS)
    expect(sugerencias.length).toBeGreaterThanOrEqual(5)
  })

  it('el mapeo de la API conserva los tamaños de grupo que piden las preferencias de planes', () => {
    const conGrupos = cuentas.find((c) => Array.isArray(c.profile['groupSizes']) && (c.profile['groupSizes'] as string[]).length)
    expect(conGrupos).toBeTruthy()
    if (conGrupos) expect(deLaApi(conGrupos).groupSizes).toEqual(conGrupos.profile['groupSizes'])
  })
})
