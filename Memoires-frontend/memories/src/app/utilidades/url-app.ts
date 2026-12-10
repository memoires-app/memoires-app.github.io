import { environment } from '../../environments/environment'

/**
 * Dirección completa de una ruta de la app, para QR y enlaces que se comparten.
 * Respeta la base publicada (por ejemplo /Memoires/ en GitHub Pages) y, en la
 * demostración, las rutas tras #.
 */
export function urlDeApp(ruta = '/') {
  if (typeof document === 'undefined') return 'https://pablo-764.github.io/Memoires/'
  const limpia = ruta.replace(/^\//, '')
  if (!limpia) return document.baseURI
  return new URL(environment.demo ? `#/${limpia}` : limpia, document.baseURI).href
}
