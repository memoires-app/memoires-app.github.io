import { Service, inject } from '@angular/core'
import { Router } from '@angular/router'
import { AppStore, EMPTY_ME, type Profile } from './app-store'
import { Usuarios, type Sesion } from './usuarios'
import { Social, type MensajeApi, type PerfilApi, type PlanApi } from './social'
import { Pagos } from './pagos'
import { PERSON_DETAILS, type Person, type Plan, type Report, type Message } from '../datos/mock'
import { etiquetaDe, isoDe } from '../utilidades/semana'
import type { PlanPropuesto } from '../utilidades/etapas'

/** Lo que el store avisa al servidor en cada acción (modo API). */
export interface Remoto {
  salir(): void
  perfil(me: Profile): void
  decidir(id: string, cuerpo: { decision: 'like' | 'pass'; golden?: boolean; about?: string; comment?: string }): void
  enviar(id: string, cuerpo: { text?: string; plan?: Omit<PlanPropuesto, 'status'> }): void
  moverPlan(id: string, mensajeId: string, when: string): void
  verificar(): void
  registrar(me: Profile, password: string): void
  unirse(planId: string): void
  crearPlan(p: Omit<Plan, 'id' | 'hostId' | 'attendees'>): void
  quitarConexion(id: string): void
  vaciarChat(id: string): void
  bloquear(id: string): void
  reportar(id: string, reason: string, detail: string): void
  moderar(reportId: string, status: Report['status']): void
  ajustes(cambio: object): void
  eliminarCuenta(): void
}

const tono = (id: string) => ([...id].reduce((t, c) => t * 31 + c.charCodeAt(0), 7) >>> 0) % 360

/** Perfil público de la API a la persona que dibujan las pantallas. */
export function aPersona(p: PerfilApi): Person {
  PERSON_DETAILS[p.id] = {
    occupation: p.occupation ?? '',
    education: p.education ?? '',
    memberSince: '',
    prompts: p.prompts ?? [],
    favorites: p.favorites ?? { music: '', movie: '', food: '' },
  }
  return {
    id: p.id,
    name: p.name || 'Sin nombre',
    age: p.age ?? 18,
    city: p.city ?? '',
    zone: p.zone,
    distanceKm: p.distanceKm,
    bio: p.bio ?? '',
    intents: p.intents ?? [],
    interests: p.interests ?? [],
    hue: tono(p.id),
    likesYou: false,
    verified: !!p.verified,
    languages: p.languages ?? ['Español'],
    availability: (p.availability as Person['availability']) ?? 'Cualquier día',
    decoration: p.decoration ?? 'none',
    frame: p.frame,
    effect: p.effect,
    nameStyle: p.nameStyle,
    gender: p.gender === 'unsaid' ? undefined : p.gender,
    groupSizes: p.groupSizes,
    tier: (p.tier as Person['tier']) ?? 'free',
  }
}

/** Mensaje de la API: la fecha llega como texto ISO y el plan del chat con fecha ISO. */
export function aMensaje(m: MensajeApi): Message {
  return {
    ...m,
    at: typeof m.at === 'string' ? Date.parse(m.at) : m.at,
    ...(m.plan ? { plan: { ...m.plan, when: etiquetaDe(m.plan.when) } } : {}),
  }
}

function aPlan(p: PlanApi): Plan {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    place: p.place,
    when: etiquetaDe(p.when),
    hostId: p.hostId,
    intent: p.intent,
    capacity: p.capacity,
    attendees: p.attendees,
    audience: p.audience,
  }
}

/**
 * Une el store con la API: carga los datos al entrar y avisa cada acción al servidor.
 * Solo se usa con `environment.demo` en falso (ng serve contra backend/).
 */
@Service()
export class Sincronizacion implements Remoto {
  private readonly store = inject(AppStore)
  private readonly usuarios = inject(Usuarios)
  private readonly social = inject(Social)
  private readonly pagos = inject(Pagos)
  private readonly router = inject(Router)
  private perfilPendiente: ReturnType<typeof setTimeout> | undefined
  private verificacionTimer: ReturnType<typeof setInterval> | undefined
  private verificacionEnCurso = false
  /** Se resuelve cuando la primera carga terminó (lo esperan las guardas). */
  lista: Promise<void> = Promise.resolve()

  iniciar() {
    this.store.conectar(this)
    if (this.usuarios.token()) {
      this.lista = this.cargar()
      this.iniciarVigilanciaVerificacion()
    }
  }

  private iniciarVigilanciaVerificacion() {
    if (this.verificacionTimer) return
    this.verificacionTimer = setInterval(() => void this.actualizarVerificacion(), 60_000)
    document.addEventListener('visibilitychange', this.alVolverVisible)
  }

  private readonly alVolverVisible = () => {
    if (document.visibilityState === 'visible') void this.actualizarVerificacion()
  }

  private async actualizarVerificacion() {
    if (!this.usuarios.token() || this.store.verified() || this.verificacionEnCurso) return
    this.verificacionEnCurso = true
    try {
      const estado = await this.usuarios.estadoVerificacion()
      if (estado.verified) {
        this.store.aplicar((s) => ({ me: { ...s.me, verified: true } }))
        this.store.toast('Tu cuenta ya aparece como verificada.', 'ok')
        await this.cargarDescubre().catch(() => undefined)
      }
    } catch {
      // No borrar el estado local ante una falla temporal de red.
    } finally {
      this.verificacionEnCurso = false
    }
  }

  /** Aplica la sesión que devolvió la API (entrar, registrarse o /auth/me). */
  private aplicarSesion(s: Sesion) {
    this.store.rol.set(s.usuario.role)
    this.store.aplicar({
      loggedIn: true,
      onboarded: true,
      tier: s.usuario.tier,
      me: { ...EMPTY_ME, ...s.perfil, email: s.usuario.email ?? s.usuario.phone ?? '', verified: s.usuario.verified } as Profile,
      ...(s.ajustes ? { ajustes: s.ajustes as never } : {}),
    })
  }

  async entrar(contacto: string, password: string) {
    this.iniciarVigilanciaVerificacion()
    this.aplicarSesion(await this.usuarios.entrar(contacto, password))
    await this.cargar()
  }

  async cargar() {
    this.store.cargando.set(true)
    try {
      const personaReturn = new URLSearchParams(location.search).has('inquiry-id')
      const alreadyVerified = this.store.verified()
      if (personaReturn) history.replaceState(null, '', location.pathname)
      this.aplicarSesion(await this.usuarios.yo())
      if (personaReturn) {
        void this.confirmarRegresoPersona(alreadyVerified)
      } else {
        const estadoVerificacion = await this.usuarios.estadoVerificacion().catch(() => null)
        if (estadoVerificacion?.verified) {
          this.store.aplicar((s) => ({ me: { ...s.me, verified: true } }))
          if (!alreadyVerified) this.store.toast('Persona confirmó que ya estás verificado.', 'ok')
        }
      }
      await Promise.all([this.cargarDescubre(), this.cargarConexiones(), this.cargarPlanes(), this.cargarPlan()])
    } catch {
      /* el interceptor ya avisó; con 401 cerró la sesión */
    } finally {
      this.store.cargando.set(false)
    }
  }

  private async confirmarRegresoPersona(alreadyVerified: boolean) {
    for (let intento = 0; intento < 20; intento++) {
      const estado = await this.usuarios.estadoVerificacion().catch(() => null)
      if (estado?.verified) {
        this.store.aplicar((s) => ({ me: { ...s.me, verified: true } }))
        this.store.toast(alreadyVerified ? 'Tu verificaci\u00f3n sigue activa.' : 'Persona confirm\u00f3 que ya est\u00e1s verificado.', 'ok')
        return
      }
      if (intento < 19) await new Promise((resolve) => setTimeout(resolve, 1000))
    }
    this.store.toast('Recibimos tu verificaci\u00f3n; Persona a\u00fan no confirma la aprobaci\u00f3n. Vuelve a cargar en un momento.', 'info')
  }

  async cargarDescubre() {
    const lista = await this.social.descubrir(this.store.me().city)
    this.store.setPersonas(lista.map(aPersona))
  }

  async cargarConexiones() {
    const lista = await this.social.conexiones()
    this.store.setPersonas(lista.map((c) => aPersona(c.profile)))
    const ids = lista.map((c) => c.profile.id)
    const hilos = await Promise.all(ids.map((id) => this.social.mensajes(id).then((l) => l.map(aMensaje)).catch(() => [])))
    this.store.aplicar((s) => ({
      connections: ids,
      decisions: { ...s.decisions, ...Object.fromEntries(ids.map((id) => [id, 'like' as const])) },
      messages: { ...s.messages, ...Object.fromEntries(ids.map((id, i) => [id, hilos[i]])) },
    }))
  }

  async cargarMensajes(id: string) {
    const mensajes = (await this.social.mensajes(id)).map(aMensaje)
    this.store.aplicar((s) => ({ messages: { ...s.messages, [id]: mensajes } }))
  }

  async cargarPlanes() {
    const lista = await this.social.planes()
    this.store.setPersonas(lista.flatMap((p) => (p.host ? [aPersona(p.host)] : [])))
    this.store.aplicar({ plans: lista.map(aPlan), joinedPlans: lista.filter((p) => p.joined).map((p) => p.id) })
  }

  async cargarPlan() {
    const { tier } = await this.pagos.actual()
    this.store.aplicar({ tier })
  }

  async cargarReportes() {
    const lista = await this.social.reportes()
    this.store.aplicar({
      reports: lista.map((r) => ({
        id: r.id,
        reportedId: String(r.reported_id),
        reporter: r.reporter_email ?? 'Usuario',
        reason: r.reason,
        detail: r.detail,
        at: Date.parse(r.created_at),
        status: r.status,
      })),
    })
  }

  // Acciones que avisa el store

  salir() {
    if (this.verificacionTimer) clearInterval(this.verificacionTimer)
    this.verificacionTimer = undefined
    document.removeEventListener('visibilitychange', this.alVolverVisible)
    void this.usuarios.salir().catch(() => undefined)
  }

  perfil(me: Profile) {
    // El editor cambia con cada tecla: se guarda medio segundo después de la última
    clearTimeout(this.perfilPendiente)
    this.perfilPendiente = setTimeout(() => {
      // El correo y la verificación no se editan desde el perfil
      const perfil: Partial<Profile> = { ...me }
      delete perfil.email
      delete perfil.verified
      delete perfil.idVerified
      void this.usuarios.actualizarPerfil(perfil).catch(() => undefined)
    }, 600)
  }

  decidir(id: string, cuerpo: { decision: 'like' | 'pass'; golden?: boolean; about?: string; comment?: string }) {
    void this.social
      .decidir(id, cuerpo)
      .then(async (r) => {
        if (r.status !== 'match') return
        await this.cargarConexiones()
        this.store.announceMatch(id)
      })
      .catch(() => this.cargarDescubre().catch(() => undefined))
  }

  enviar(id: string, cuerpo: { text?: string; plan?: Omit<PlanPropuesto, 'status'> }) {
    void this.social
      .enviar(id, cuerpo)
      .then(() => this.cargarMensajes(id))
      .catch(() => this.cargarMensajes(id).catch(() => undefined))
  }

  moverPlan(id: string, mensajeId: string, when: string) {
    void this.social
      .responderPlan(id, mensajeId, { action: 'move', when: isoDe(when) })
      .then(() => this.cargarMensajes(id))
      .catch(() => undefined)
  }

  verificar() {
    void this.actualizarVerificacion()
  }

  registrar(me: Profile, password: string) {
    const { email } = me
    const perfil: Partial<Profile> = { ...me }
    delete perfil.email
    delete perfil.verified
    delete perfil.idVerified
    void this.usuarios
      .registrar(email, password, perfil)
      .then(async (s) => {
        this.aplicarSesion(s)
        await this.cargar()
      })
      .catch(() => {
        // Sin cuenta creada se vuelve al registro, que conserva el borrador
        this.store.cerrarSesionLocal()
        void this.router.navigateByUrl('/registro')
      })
  }

  unirse(planId: string) {
    void this.social
      .unirse(planId)
      .then(() => this.cargarPlanes())
      .catch(() => this.cargarPlanes().catch(() => undefined))
  }

  crearPlan(p: Omit<Plan, 'id' | 'hostId' | 'attendees'>) {
    void this.social
      .crearPlan({ title: p.title, description: p.description, place: p.place, when: isoDe(p.when), intent: p.intent, capacity: p.capacity, audience: p.audience ?? 'any' })
      .then(() => this.cargarPlanes())
      .catch(() => undefined)
  }

  quitarConexion(id: string) {
    void this.social.quitarConexion(id).catch(() => undefined)
  }

  vaciarChat(id: string) {
    void this.social.vaciarChat(id).catch(() => undefined)
  }

  bloquear(id: string) {
    void this.social.bloquear(id).catch(() => undefined)
  }

  reportar(id: string, reason: string, detail: string) {
    void this.social.reportar(id, reason, detail).catch(() => undefined)
  }

  moderar(reportId: string, status: Report['status']) {
    void this.social.moderar(reportId, status).catch(() => this.cargarReportes().catch(() => undefined))
  }

  ajustes(cambio: object) {
    void this.usuarios.ajustes(cambio as Record<string, unknown>).catch(() => undefined)
  }

  eliminarCuenta() {
    void this.usuarios.eliminarCuenta().catch(() => undefined)
  }

  // Pagos con PayPal: el servidor calcula el monto; aquí solo se aprueba y se captura

  async pagar(tier: 'grand' | 'lucidite') {
    const orden = await this.pagos.crearOrden(tier)
    if (orden.approveUrl) window.location.href = orden.approveUrl
  }

  async pagarConStripe(tier: 'grand' | 'lucidite') {
    const checkout = await this.pagos.crearStripeCheckout(tier)
    window.location.assign(checkout.url)
  }

  async confirmarStripe(sessionId: string) {
    const result = await this.pagos.confirmarStripeCheckout(sessionId)
    await this.cargarPlan()
    if (result.status === 'PENDING') throw new Error('El pago sigue pendiente.')
  }

  async abrirPortalStripe() {
    const portal = await this.pagos.portalStripe()
    window.location.assign(portal.url)
  }

  async capturar(ordenId: string) {
    await this.pagos.capturar(ordenId)
    await this.cargarPlan()
  }

  async cancelarPlan() {
    await this.pagos.cancelar()
    await this.cargarPlan()
  }
}
