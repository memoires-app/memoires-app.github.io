# Lighthouse

Medido el 2026-11-26 con Lighthouse sobre el build de GitHub Pages (`ng build --base-href /Memoires/`, modo demostración), servido en local bajo `/Memoires/` con gzip como Pages y con la sesión de demostración iniciada. Una corrida por ruta, sin otras tareas pesadas en paralelo. Celular usa la simulación de 4G lento y CPU 4 veces más lenta.

| Ruta | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP · TBT |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | celular | 94 | 100 | 100 | 91 | 2.6 s · 90 ms |
| `/` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/entrar` | celular | 94 | 100 | 100 | 91 | 2.7 s · 0 ms |
| `/entrar` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/registro` | celular | 94 | 100 | 100 | 91 | 2.6 s · 10 ms |
| `/registro` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/descubre` | celular | 94 | 100 | 100 | 91 | 2.7 s · 20 ms |
| `/app/descubre` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/conexiones` | celular | 93 | 100 | 100 | 91 | 2.7 s · 20 ms |
| `/app/conexiones` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/chat/p3` | celular | 94 | 100 | 100 | 91 | 2.7 s · 10 ms |
| `/app/chat/p3` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/persona/p3` | celular | 94 | 100 | 100 | 91 | 2.7 s · 10 ms |
| `/app/persona/p3` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/planes` | celular | 93 | 100 | 100 | 91 | 2.8 s · 30 ms |
| `/app/planes` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/perfil` | celular | 94 | 100 | 100 | 91 | 2.7 s · 10 ms |
| `/app/perfil` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/suscripcion` | celular | 94 | 100 | 100 | 91 | 2.7 s · 10 ms |
| `/app/suscripcion` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/app/ajustes` | celular | 93 | 100 | 100 | 91 | 2.8 s · 30 ms |
| `/app/ajustes` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/privacidad` | celular | 96 | 100 | 100 | 91 | 2.3 s · 0 ms |
| `/privacidad` | escritorio | 100 | 100 | 100 | 91 | 0.5 s · 0 ms |
| `/descanso` | celular | 96 | 100 | 100 | 91 | 2.3 s · 0 ms |
| `/descanso` | escritorio | 100 | 100 | 100 | 91 | 0.5 s · 0 ms |
| `/admin` | celular | 94 | 100 | 100 | 91 | 2.6 s · 0 ms |
| `/admin` | escritorio | 100 | 100 | 100 | 91 | 0.6 s · 0 ms |
| `/terminos-suscripcion` | celular | 96 | 100 | 100 | 91 | 2.3 s · 0 ms |
| `/terminos-suscripcion` | escritorio | 100 | 100 | 100 | 91 | 0.5 s · 0 ms |
| `/no-existe` | celular | 96 | 100 | 100 | 91 | 2.3 s · 0 ms |
| `/no-existe` | escritorio | 100 | 100 | 100 | 91 | 0.5 s · 0 ms |

## Lectura

- **Escritorio:** 100 en rendimiento en las 16 rutas.
- **Celular:** de 93 a 96. Llegan a 95 o más las páginas sin estado de app (`/privacidad`, `/descanso`, `/terminos-suscripcion` y la 404). Las demás quedan en 93 o 94: el LCP de 2.6 a 2.8 s en 4G lento lo marca el JavaScript inicial de Angular (el chunk compartido pesa unos 280 kB sin comprimir) antes de pintar el título. Ya se aplicó: rutas con carga diferida y `content-visibility` bajo el pliegue en la portada. Lo siguiente sería separar el cliente HTTP del arranque, que solo hace falta con la API real.
- **SEO 91:** el único punto que falla es `robots.txt`. Lighthouse lo busca en la raíz del dominio (`pablo-764.github.io/robots.txt`), que en una página de proyecto de GitHub Pages no es nuestra; no se puede arreglar desde el repositorio.
- **Accesibilidad:** 100 en todas, y axe (WCAG 2.1 AA) en 0 violaciones en las 16 rutas, en claro y oscuro, a 390 y 1440 px.
