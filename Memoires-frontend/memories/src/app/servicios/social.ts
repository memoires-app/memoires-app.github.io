import { Service, inject } from '@angular/core'
import { Api } from './api'
import type { Profile } from './app-store'
import type { PlanPropuesto } from '../utilidades/etapas'
import type { PlanSize } from '../modelos/plan-formats'

/** Perfil público que devuelve la API (el mismo formato del perfil del front). */
export type PerfilApi = Partial<Profile> & { id: string; verified?: boolean; tier?: string; groupSizes?: PlanSize[]; distanceKm?: number }

export interface MensajeApi {
  id: string
  from: string
  text: string
  at: number | string
  plan?: PlanPropuesto
}

export interface PlanApi {
  id: string
  title: string
  description: string
  place: string
  when: string
  hostId: string
  intent: 'romance' | 'friend' | 'plan' | 'hobby'
  capacity: number
  audience: 'any' | 'interests' | 'intent'
  attendees: string[]
  joined: boolean
  host: PerfilApi | null
}

export interface ReporteApi {
  id: string
  reported_id: number
  reporter_email: string | null
  reason: string
  detail: string
  status: 'pendiente' | 'descartado' | 'advertido' | 'suspendido'
  created_at: string
}

/** Descubre, conexiones, chat, planes, seguridad y moderación. */
@Service()
export class Social {
  private readonly api = inject(Api)

  descubrir(city: string) {
    return this.api.get<PerfilApi[]>('/discover', city ? { city } : {})
  }

  decidir(id: string, cuerpo: { decision: 'like' | 'pass'; golden?: boolean; about?: string; comment?: string }) {
    return this.api.post<{ status: 'match' | 'liked' | 'passed' }>(`/discover/${id}/decision`, cuerpo)
  }

  perfil(id: string) {
    return this.api.get<PerfilApi>(`/users/${id}`)
  }

  conexiones() {
    return this.api.get<{ profile: PerfilApi; createdAt: string }[]>('/connections')
  }

  quitarConexion(id: string) {
    return this.api.delete(`/connections/${id}`)
  }

  mensajes(id: string) {
    return this.api.get<MensajeApi[]>(`/connections/${id}/messages`)
  }

  enviar(id: string, cuerpo: { text?: string; plan?: Omit<PlanPropuesto, 'status'> }) {
    return this.api.post<MensajeApi>(`/connections/${id}/messages`, cuerpo)
  }

  responderPlan(id: string, mensajeId: string, cuerpo: { action: 'accept' | 'move'; when?: string }) {
    return this.api.patch(`/connections/${id}/messages/${mensajeId}/plan`, cuerpo)
  }

  vaciarChat(id: string) {
    return this.api.delete(`/connections/${id}/messages`)
  }

  planes() {
    return this.api.get<PlanApi[]>('/plans')
  }

  crearPlan(cuerpo: { title: string; description: string; place: string; when: string; intent: string; capacity: number; audience: string }) {
    return this.api.post<PlanApi>('/plans', cuerpo)
  }

  unirse(id: string) {
    return this.api.post<{ joined: boolean }>(`/plans/${id}/join`)
  }

  bloquear(id: string) {
    return this.api.post(`/users/${id}/block`)
  }

  reportar(id: string, reason: string, detail: string) {
    return this.api.post(`/users/${id}/reports`, { reason, detail })
  }

  reportes() {
    return this.api.get<ReporteApi[]>('/admin/reports')
  }

  moderar(id: string, status: string) {
    return this.api.patch(`/admin/reports/${id}`, { status })
  }
}
