import { ComponentFixture, TestBed } from '@angular/core/testing'
import { ProfileQr } from './profile-qr'
import { rosal } from './rosal'

const URL = 'https://pablo-764.github.io/Memoires/#/app/persona/me'

describe('rosal', () => {
  const d = rosal(URL)

  it('pone una pieza centrada en cada módulo oscuro y ninguna en los claros', () => {
    const enPieza = new Set(d.piezas.map((p) => `${p.y - 0.5},${p.x - 0.5}`))
    for (let f = 0; f < d.n; f++) {
      for (let c = 0; c < d.n; c++) {
        if (d.enOjo(f, c) || d.enHueco(f, c) || d.enAlineacion(f, c)) continue
        expect(enPieza.has(`${f},${c}`)).toBe(d.oscuro(f, c))
      }
    }
  })

  it('conserva los tres ojos y hace crecer cada tallo desde una pieza más cercana a la raíz', () => {
    expect(d.ojos.length).toBe(3)
    expect(d.alineaciones.length).toBeGreaterThan(0)
    const aRaiz = (x: number, y: number) => Math.hypot(x - d.raiz.x, y - d.raiz.y)
    for (const p of d.piezas) {
      expect(aRaiz(p.px, p.py)).toBeLessThanOrEqual(aRaiz(p.x, p.y))
      expect(p.prof).toBeGreaterThanOrEqual(0)
      expect(p.prof).toBeLessThanOrEqual(1)
    }
    expect(d.piezas.some((p) => p.tipo === 'rosa')).toBe(true)
    expect(d.piezas.some((p) => p.tipo === 'hoja')).toBe(true)
  })

  it('crece igual en cada visita', () => {
    expect(rosal(URL).piezas).toEqual(d.piezas)
  })
})

describe('ProfileQr', () => {
  let fixture: ComponentFixture<ProfileQr>

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProfileQr] }).compileComponents()
    fixture = TestBed.createComponent(ProfileQr)
    fixture.componentRef.setInput('url', URL)
    fixture.componentRef.setInput('label', 'Código QR para abrir tu perfil')
    await fixture.whenStable()
  })

  it('nombra la imagen con la URL y no tiene botón de repetir', () => {
    const el: HTMLElement = fixture.nativeElement
    const lienzo = el.querySelector('canvas') as HTMLCanvasElement
    expect(lienzo.getAttribute('role')).toBe('img')
    expect(lienzo.getAttribute('aria-label')).toBe(`Código QR para abrir tu perfil: ${URL}`)
    expect(el.querySelector('button')).toBeNull()
  })

  it('pone el enlace en texto debajo', () => {
    const a = fixture.nativeElement.querySelector('a.qr-enlace') as HTMLAnchorElement
    expect(a.getAttribute('href')).toBe(URL)
    expect(a.textContent?.trim()).toBe('pablo-764.github.io/Memoires/#/app/persona/me')
  })
})
