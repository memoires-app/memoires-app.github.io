import { inject } from '@angular/core'
import { Router, type CanActivateFn } from '@angular/router'
import { AppStore } from '../servicios/app-store'
import { Sincronizacion } from '../servicios/sincronizacion'

export const requireUser: CanActivateFn = () => {
  const store = inject(AppStore)
  const router = inject(Router)
  if (!store.loggedIn()) return router.parseUrl('/entrar')
  if (!store.onboarded()) return router.parseUrl('/bienvenida')
  return true
}

/** Moderación: con la API real exige el rol de administrador que devolvió el servidor. */
export const requireModerador: CanActivateFn = async () => {
  const store = inject(AppStore)
  const router = inject(Router)
  if (store.demo) return router.parseUrl('/entrar')
  await inject(Sincronizacion).lista
  if (!store.loggedIn()) return router.parseUrl('/entrar')
  const email = store.me().email.toLowerCase()
  return store.rol() === 'admin' && ['admin@gmail.com', 'cowboy@gmail.com'].includes(email)
    ? true
    : router.parseUrl('/app/descubre')
}
