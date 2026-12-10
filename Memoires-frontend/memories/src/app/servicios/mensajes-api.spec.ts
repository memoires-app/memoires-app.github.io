import { aMensaje } from './sincronizacion'

describe('Mensajes de la API', () => {
  it('convierten la fecha ISO y la fecha del plan a la etiqueta de la app', () => {
    const iso = new Date(2026, 10, 28, 17, 30).toISOString()
    const m = aMensaje({ id: 'x', from: '2', text: 'Te propongo: Atardecer', at: '2026-11-26T18:00:00.000Z', plan: { title: 'Atardecer', when: iso, place: 'Mirador', intent: 'romance', status: 'aceptado' } })
    expect(m.at).toBe(Date.parse('2026-11-26T18:00:00.000Z'))
    expect(m.plan?.when).toBe('Sábado 17:30')
  })

  it('dejan igual una etiqueta que ya viene escrita', () => {
    const m = aMensaje({ id: 'y', from: 'me', text: 'Hola', at: 5, plan: { title: 'Café', when: 'Sábado 11:00', place: 'Centro', intent: 'friend', status: 'propuesto' } })
    expect(m.at).toBe(5)
    expect(m.plan?.when).toBe('Sábado 11:00')
  })
})
