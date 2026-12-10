import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { RouterTestingHarness } from '@angular/router/testing'
import { routes } from '../app.routes'
import { ThemeService } from './theme'

// Sesión de demostración ya iniciada, como al entrar a la app
const SESION = JSON.stringify({
  loggedIn: true,
  onboarded: true,
  arleth: true,
  me: { name: 'Ana', email: 'ana@correo.mx', age: 24, city: 'Guadalajara', bio: 'Recién llegada.', intents: ['friend', 'plan', 'hobby'], interests: ['Correr', 'Café', 'Juegos de mesa', 'Lectura', 'Conciertos'], verified: true },
})

const oscuro = () => document.documentElement.classList.contains('dark')

describe('Cambio de tema dentro de la app', () => {
  let harness: RouterTestingHarness

  beforeEach(async () => {
    localStorage.clear()
    localStorage.setItem('afin-demo-v1', SESION)
    localStorage.setItem('memoires-theme', 'light')
    document.documentElement.classList.remove('dark')
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] })
    harness = await RouterTestingHarness.create()
  })

  afterEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('en Descubre cambia desde el dock y desde la barra de mando, y se conserva al navegar', async () => {
    await harness.navigateByUrl('/app/descubre')
    const el = harness.routeNativeElement?.ownerDocument ?? document
    const dock = el.querySelector('app-dock .dock-tool[aria-label="Activar modo nocturno"]') as HTMLButtonElement
    expect(dock).toBeTruthy()
    dock.click()
    await harness.fixture.whenStable()
    expect(oscuro()).toBe(true)
    expect(localStorage.getItem('memoires-theme')).toBe('dark')

    const barra = el.querySelector('app-command-bar .cmd-icon[aria-label="Activar modo claro"]') as HTMLButtonElement
    expect(barra).toBeTruthy()
    barra.click()
    await harness.fixture.whenStable()
    expect(oscuro()).toBe(false)

    dock.click()
    await harness.fixture.whenStable()
    await harness.navigateByUrl('/app/conexiones')
    expect(oscuro()).toBe(true)
    expect(TestBed.inject(ThemeService).choice()).toBe('dark')
  })

  it('en Ajustes cambia desde Apariencia', async () => {
    await harness.navigateByUrl('/app/ajustes')
    const chips = [...(harness.routeNativeElement as HTMLElement).querySelectorAll('button')]
    const nocturno = chips.find((b) => b.textContent?.trim() === 'Nocturno')
    expect(nocturno).toBeTruthy()
    nocturno?.click()
    await harness.fixture.whenStable()
    expect(oscuro()).toBe(true)
    expect(localStorage.getItem('memoires-theme')).toBe('dark')
    chips.find((b) => b.textContent?.trim() === 'Claro')?.click()
    await harness.fixture.whenStable()
    expect(oscuro()).toBe(false)
    expect(localStorage.getItem('memoires-theme')).toBe('light')
  })
})
