import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core'
import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { environment } from '../environments/environment'
import { interceptorSesion } from './servicios/interceptor'
import { Sincronizacion } from './servicios/sincronizacion'
import { type ActivatedRouteSnapshot, provideRouter, withComponentInputBinding, withHashLocation, withInMemoryScrolling, withViewTransitions } from '@angular/router'
import { routes } from './app.routes'

const NAV_ORDER = ['descubre', 'conexiones', 'planes', 'perfil', 'suscripcion', 'ajustes']

function leafPath(snapshot: ActivatedRouteSnapshot) {
  let node = snapshot
  while (node.firstChild) node = node.firstChild
  return node.routeConfig?.path ?? ''
}

// Cada recorrido entra por su propio lado
function transitionKind(from: string, to: string) {
  if (to.startsWith('chat') || to.startsWith('persona')) return 'push'
  if (from.startsWith('chat') || from.startsWith('persona')) return 'pop'
  const a = NAV_ORDER.indexOf(from)
  const b = NAV_ORDER.indexOf(to)
  if (a < 0 || b < 0) return 'fade'
  return b > a ? 'down' : 'up'
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([interceptorSesion])),
    // Con la API real, el store se conecta al servidor al arrancar; en la demostración no
    provideAppInitializer(() => {
      if (!environment.demo) inject(Sincronizacion).iniciar()
    }),
    provideRouter(
      routes,
      withComponentInputBinding(),
      // GitHub Pages solo sirve archivos: en la demostración las rutas van tras # para que refrescar no dé 404
      ...(environment.demo ? [withHashLocation()] : []),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        // Los nombres solo existen durante la transición para no crear contextos de apilamiento permanentes
        onViewTransitionCreated: ({ transition, from, to }) => {
          const root = document.documentElement
          root.dataset['vtKind'] = transitionKind(leafPath(from), leafPath(to))
          root.classList.add('vt-route')
          const clear = () => root.classList.remove('vt-route')
          transition.finished.then(clear, clear)
        },
      }),
    ),
  ],
}
