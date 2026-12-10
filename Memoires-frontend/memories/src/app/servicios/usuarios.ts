import { Service, inject, signal } from '@angular/core'
import { Api } from './api'
import type { Profile } from './app-store'

const TOKEN = 'memoires-token'

export interface UsuarioApi {
  id: number
  email: string | null
  phone: string | null
  role: 'user' | 'admin'
  tier: 'free' | 'grand' | 'lucidite'
  verified: boolean
}

export interface Sesion {
  token?: string
  usuario: UsuarioApi
  perfil: Partial<Profile>
  ajustes?: Record<string, unknown>
}

function leerToken() {
  try {
    return localStorage.getItem(TOKEN)
  } catch {
    return null
  }
}

/** Cuenta y sesión: registro, inicio de sesión, perfil, ajustes y baja. Guarda solo el token. */
@Service()
export class Usuarios {
  private readonly api = inject(Api)
  readonly token = signal<string | null>(leerToken())

  guardarToken(token: string | null) {
    this.token.set(token)
    try {
      if (token) localStorage.setItem(TOKEN, token)
      else localStorage.removeItem(TOKEN)
    } catch {
      /* sin almacenamiento: la sesión dura esta visita */
    }
  }

  async entrar(contacto: string, password: string) {
    const s = await this.api.post<Sesion>('/auth/login', { contact: contacto, password })
    this.guardarToken(s.token ?? null)
    return s
  }

  async registrar(contacto: string, password: string, perfil: Partial<Profile>) {
    const cuerpo = contacto.includes('@') ? { email: contacto, password, profile: perfil } : { phone: contacto, password, profile: perfil }
    const s = await this.api.post<Sesion>('/auth/register', cuerpo)
    this.guardarToken(s.token ?? null)
    return s
  }

  yo() {
    return this.api.get<Sesion>('/auth/me')
  }

  async salir() {
    try {
      await this.api.post('/auth/logout')
    } finally {
      this.guardarToken(null)
    }
  }

  actualizarPerfil(perfil: Partial<Profile>) {
    return this.api.patch<{ perfil: Partial<Profile> }>('/profile', perfil)
  }

  ajustes(cambio: Record<string, unknown>) {
    return this.api.patch<{ ajustes: Record<string, unknown> }>('/settings', cambio)
  }

  iniciarVerificacion() {
    return this.api.post<{ verified: boolean; url?: string }>('/verification/persona')
  }

  estadoVerificacion() {
    return this.api.get<{ verified: boolean; status: string }>('/verification/status')
  }

  guardarUbicacion(latitude: number, longitude: number) {
    return this.api.put<{ enabled: boolean }>('/location', { latitude, longitude })
  }

  borrarUbicacion() {
    return this.api.delete<{ enabled: boolean }>('/location')
  }

  estadoUbicacion() {
    return this.api.get<{ enabled: boolean }>('/location')
  }

  async eliminarCuenta() {
    await this.api.delete('/account')
    this.guardarToken(null)
  }
}
