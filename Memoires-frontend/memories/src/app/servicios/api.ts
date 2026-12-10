import { HttpClient } from '@angular/common/http'
import { Service, inject } from '@angular/core'
import { firstValueFrom } from 'rxjs'
import { environment } from '../../environments/environment'

/**
 * Cliente HTTP de la API (backend/). Todas las rutas son relativas a `environment.api`.
 * El token y el token renovado los pone el interceptor (servicios/interceptor.ts).
 */
@Service()
export class Api {
  private readonly http = inject(HttpClient)
  readonly base = environment.api

  get<T>(ruta: string, params?: Record<string, string | number | boolean | string[]>) {
    return firstValueFrom(this.http.get<T>(this.base + ruta, { params }))
  }

  post<T>(ruta: string, cuerpo: unknown = {}, headers?: Record<string, string>) {
    return firstValueFrom(this.http.post<T>(this.base + ruta, cuerpo, { headers }))
  }

  patch<T>(ruta: string, cuerpo: unknown = {}) {
    return firstValueFrom(this.http.patch<T>(this.base + ruta, cuerpo))
  }

  put<T>(ruta: string, cuerpo: unknown = {}) {
    return firstValueFrom(this.http.put<T>(this.base + ruta, cuerpo))
  }

  delete<T>(ruta: string) {
    return firstValueFrom(this.http.delete<T>(this.base + ruta))
  }
}
