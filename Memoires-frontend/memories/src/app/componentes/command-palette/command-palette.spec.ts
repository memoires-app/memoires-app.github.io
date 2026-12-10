import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { CommandPalette } from './command-palette'
import { ThemeService } from '../../servicios/theme'

describe('CommandPalette', () => {
  let fixture: ComponentFixture<CommandPalette>

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CommandPalette], providers: [provideRouter([])] }).compileComponents()
    fixture = TestBed.createComponent(CommandPalette)
    await fixture.whenStable()
  })

  it('sin texto ofrece destinos y acciones', () => {
    const text = fixture.nativeElement.textContent as string
    expect(text).toContain('Descubre')
    expect(text).toContain('Acciones')
  })

  it('filtra sin importar acentos', async () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement
    input.value = 'suscripcion'
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    const options = fixture.nativeElement.querySelectorAll('[role="option"]')
    expect(options.length).toBeGreaterThan(0)
    expect(options[0].textContent).toContain('suscripción')
  })

  it('Enter cambia el tema aunque el puntero haya marcado una opción que ya no está', async () => {
    const theme = TestBed.inject(ThemeService)
    theme.set('light')
    await fixture.whenStable()
    const el = fixture.nativeElement as HTMLElement
    const input = el.querySelector('input') as HTMLInputElement
    input.value = 'modo'
    input.dispatchEvent(new Event('input'))
    await fixture.whenStable()
    expect(el.querySelectorAll('[role="option"]').length).toBe(1)
    // Como cuando la lista cambia bajo un puntero quieto: queda marcada una opción que ya no existe
    fixture.componentInstance['active'].set(5)
    await fixture.whenStable()
    expect(input.getAttribute('aria-activedescendant')).toBe('pal-0')
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await fixture.whenStable()
    expect(theme.mode()).toBe('dark')
    theme.set('light')
    localStorage.removeItem('memoires-theme')
  })
})
