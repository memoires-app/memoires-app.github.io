import { TestBed } from '@angular/core/testing'
import { AppStore } from '../servicios/app-store'
import { completitud } from '../utilidades/completitud'
import { etapaDe } from '../utilidades/etapas'
import { ANDRE_ME, CHAT_ARLETH, CORREO_ANDRE } from './cuenta-andre'
import { PEOPLE } from './mock'

describe('Cuenta de demostración de André', () => {
  beforeEach(() => {
    localStorage.clear()
    TestBed.configureTestingModule({})
  })
  afterEach(() => localStorage.clear())

  it('tiene el perfil completo y verificado', () => {
    expect(completitud(ANDRE_ME)).toBe(100)
    expect(ANDRE_ME.verified).toBe(true)
  })

  it('entra con una sola conexión, Arleth, y su chat de 6 a 10 mensajes con un plan acordado', () => {
    const store = TestBed.inject(AppStore)
    store.entrarComoAndre()
    expect(store.loggedIn()).toBe(true)
    expect(store.me().name).toBe('André')
    expect(store.connections()).toEqual(['p3'])
    const chat = store.messages()['p3']
    expect(chat.length).toBeGreaterThanOrEqual(6)
    expect(chat.length).toBeLessThanOrEqual(10)
    expect(Object.keys(store.messages())).toEqual(['p3'])
    expect(etapaDe('p3', chat, store.plans(), store.pasados(), undefined)).toBe('acordado')
    expect(store.pasados()).toEqual([])
  })

  it('Arleth es un personaje verificado con perfil completo, y Descubre conserva a los demás', () => {
    const arleth = PEOPLE.find((p) => p.id === 'p3')
    expect(arleth?.verified).toBe(true)
    expect(arleth?.completo).toBe(100)
    expect(PEOPLE.length).toBeGreaterThan(10)
    expect(CHAT_ARLETH.every((m) => m.from === 'me' || m.from === 'p3')).toBe(true)
  })

  it('escribir su correo en el formulario también abre su cuenta', () => {
    const store = TestBed.inject(AppStore)
    store.login(CORREO_ANDRE)
    expect(store.connections()).toEqual(['p3'])
    store.logout()
    store.login('ana@correo.mx')
    expect(store.me().name).toBe('Ana')
    expect(store.connections().length).toBeGreaterThan(1)
  })
})
