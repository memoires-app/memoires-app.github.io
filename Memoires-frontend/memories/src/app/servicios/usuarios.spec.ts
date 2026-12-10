import { TestBed } from '@angular/core/testing'
import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { Usuarios } from './usuarios'
import { interceptorSesion } from './interceptor'
import { Pagos } from './pagos'
import { AppStore } from './app-store'

describe('Usuarios', () => {
  let usuarios: Usuarios
  let http: HttpTestingController

  beforeEach(() => {
    localStorage.clear()
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'entrar', children: [] }]), provideHttpClient(withInterceptors([interceptorSesion])), provideHttpClientTesting()] })
    usuarios = TestBed.inject(Usuarios)
    http = TestBed.inject(HttpTestingController)
  })

  it('guarda el token al entrar y lo manda en las siguientes peticiones', async () => {
    const entrar = usuarios.entrar('ana@ejemplo.mx', 'clave-segura-1')
    http.expectOne((r) => r.url.endsWith('/auth/login')).flush({ token: 'abc', usuario: { id: 1, role: 'user' }, perfil: {} })
    await entrar
    expect(localStorage.getItem('memoires-token')).toBe('abc')
    const yo = usuarios.yo()
    const req = http.expectOne((r) => r.url.endsWith('/auth/me'))
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc')
    req.flush({ usuario: { id: 1, role: 'user' }, perfil: {} }, { headers: { 'X-Token-Renovado': 'nuevo' } })
    await yo
    expect(usuarios.token()).toBe('nuevo')
  })

  it('con un 401 borra el token', async () => {
    usuarios.guardarToken('viejo')
    const yo = usuarios.yo().catch(() => 'error')
    http.expectOne((r) => r.url.endsWith('/auth/me')).flush({ error: 'La sesión venció' }, { status: 401, statusText: 'No autorizado' })
    expect(await yo).toBe('error')
    expect(usuarios.token()).toBeNull()
  })

  it('si PayPal no está configurado, muestra el aviso del servidor sin tono de error', async () => {
    usuarios.guardarToken('abc')
    const orden = TestBed.inject(Pagos).crearOrden('grand').catch(() => 'error')
    http.expectOne((r) => r.url.endsWith('/billing/paypal/orders')).flush({ error: 'El pago con PayPal aún no está configurado.' }, { status: 503, statusText: 'Service Unavailable' })
    expect(await orden).toBe('error')
    const aviso = TestBed.inject(AppStore).toasts().at(-1)
    expect(aviso?.text).toBe('El pago con PayPal aún no está configurado.')
    expect(aviso?.tone).toBe('info')
  })
})
