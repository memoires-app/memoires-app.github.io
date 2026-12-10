import { TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { Api } from './api'

describe('Api', () => {
  it('pide las rutas relativas a la URL base del entorno', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] })
    const api = TestBed.inject(Api)
    const http = TestBed.inject(HttpTestingController)
    const respuesta = api.get<{ ok: boolean }>('/health')
    http.expectOne(api.base + '/health').flush({ ok: true })
    expect(await respuesta).toEqual({ ok: true })
    http.verify()
  })
})
