import { HttpErrorResponse, HttpResponse, type HttpInterceptorFn } from '@angular/common/http'
import { inject } from '@angular/core'
import { Router } from '@angular/router'
import { catchError, tap, throwError } from 'rxjs'
import { AppStore } from './app-store'
import { Usuarios } from './usuarios'

/**
 * Pone el token en cada petición a la API, adopta el token renovado si el servidor
 * lo manda en X-Token-Renovado, cierra la sesión con un 401 y avisa los errores.
 */
export const interceptorSesion: HttpInterceptorFn = (req, next) => {
  const usuarios = inject(Usuarios)
  const store = inject(AppStore)
  const router = inject(Router)
  const token = usuarios.token()
  const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req

  return next(peticion).pipe(
    tap((evento) => {
      if (evento instanceof HttpResponse) {
        const renovado = evento.headers.get('X-Token-Renovado')
        if (renovado) usuarios.guardarToken(renovado)
      }
    }),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 && token) {
          usuarios.guardarToken(null)
          store.cerrarSesionLocal()
          store.toast('Tu sesión terminó. Vuelve a entrar.', 'danger')
          router.navigateByUrl('/entrar')
        } else if (error.status === 0) {
          store.toast('No hay conexión con el servidor. Revisa que la API esté encendida.', 'danger')
        } else if (error.status !== 401) {
          // 503: algo del servidor aún no está configurado (por ejemplo, PayPal); se avisa sin alarma
          store.toast(error.error?.error ?? 'No se pudo completar la operación.', error.status === 503 ? 'info' : 'danger')
        }
      }
      return throwError(() => error)
    }),
  )
}
