# mémoires: frontend

Aplicación web para conectar personas según su intención declarada (pareja, amistad, un plan o un pasatiempo) y sus intereses, con la seguridad como prioridad. Proyecto integrador de Programación Web 2.

## Cómo ejecutarlo

```bash
npm install
npm start          # http://localhost:4200 contra la API real (backend/ en el puerto 3000)
npm run build      # build de producción en modo demostración (GitHub Pages)
npm test -- --watch=false
npm run lint
```

Hay dos modos, definidos en `src/environments/`:

| Modo | Cuándo | De dónde salen los datos |
| --- | --- | --- |
| API real | `npm start` (configuración `development,api`) | La API de `backend/`: cuentas, Descubre, conexiones, chat, planes, moderación y pagos |
| Demostración | `npm run build` (GitHub Pages) y las pruebas | Datos de `src/app/datos/` guardados en `localStorage`; ninguna llamada a red |

Para levantar todo junto, sigue el [README de la raíz](../README.md).

## Stack

Angular 22 (componentes standalone, signals, zoneless y rutas con carga diferida), TypeScript 6 y Tailwind CSS 4 con `@tailwindcss/postcss`.

## Estructura

Cada componente y cada página vive en su carpeta con su `.ts`, `.html`, `.css` y `.spec.ts`.

| Carpeta | Contenido |
| --- | --- |
| `src/app/componentes` | Piezas reutilizables: barra de mando (`command-bar`), `dock`, paleta de comandos, mapa de afinidad, constelación del héroe, hojas de verificación, "me interesa" y test, `modal`, `avatar`, `seal`, `tier-cards` y más |
| `src/app/pages` | Una carpeta por pantalla: `landing`, `login`, `signup` (registro de 13 pasos), `discover`, `connections`, `chat`, `person`, `plans`, `profile`, `subscription`, `terms`, `settings`, `privacy`, `admin`, `rest` y `not-found` |
| `src/app/servicios` | Estado con signals (`app-store`, caché de lo que devuelve la API), cliente HTTP (`api`), cuenta y sesión (`usuarios`), Descubre, chat y planes (`social`), pagos (`pagos`), interceptor de token (`interceptor`), la unión store-API (`sincronizacion`), tema, celebraciones y la barra de mando (`mando`) |
| `src/app/guards` | Sesión (`requireUser`) y moderación por rol (`requireModerador`) |
| `src/app/directivas` | `pill-group` (indicador que se desliza) y `reveal` |
| `src/app/modelos` | Intenciones, planes de pago, formatos de plan, personalidad, aperturas, navegación y decoraciones |
| `src/app/utilidades` | Afinidad (`matching`), perfil completo (`completitud`), etapas de conexión, semana, imágenes y búsqueda |
| `src/app/datos` | Datos del modo demostración |
| `src/environments` | `environment.ts` (demostración) y `environment.development.ts` (API real) |

Los estilos globales están en `src/styles.css` y se explican en [`DESIGN.md`](DESIGN.md). El proceso del rediseño está en `docs/evolucion/` (pendientes, capturas antes y después, Lighthouse y la prueba de punta a punta en `cierre/`).

## Pantallas

| Ruta | Qué hace |
| --- | --- |
| `/` | Constelación viva: se arrastra un hilo a una intención para empezar |
| `/registro`, `/entrar` | Registro en 13 pantallas (solo mayores de 18, borrador guardado) e inicio de sesión |
| `/app/descubre` | Mapa de afinidad, ficha con "me interesa" por respuesta, hilo dorado, hilo del día y filtros innegociables |
| `/app/conexiones`, `/app/chat/:id` | Tablero por etapas y chat con planes propuestos, imágenes difuminadas y aviso antes de enviar algo hiriente |
| `/app/planes` | Franja de calendario, agenda y planes cumplidos |
| `/app/perfil` | Editor en vivo con anillo de perfil completo, test y verificación |
| `/app/suscripcion`, `/terminos-suscripcion` | Planes de pago honestos con "Qué compras y qué no"; PayPal en sandbox con la API real |
| `/app/ajustes`, `/privacidad` | Ajustes en bloques con su efecto y aviso de privacidad |
| `/admin` | Cola de moderación por prioridad (rol de administrador con la API real) |
| `/descanso` | Pausa de bienestar |

## Herramientas y créditos

El detalle de licencias está en [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

**De RemLam (＠RemiH06)**

- [iroFactory](https://github.com/RemiH06/iroFactory) (MIT): temas *disco* (paleta semántica, asanoha y luces ambientales), *tarot* (marco doble) y *mirai* (retícula editorial, tintas planas y curvas de movimiento).
- [LinNeo](https://github.com/RemiH06/LinNeo) (AGPL-3.0): solo ideas de diseño (UI teñida por contexto, grafo radial, mosaico, buscador con sugerencias y filtros encadenados), sin código copiado.
- [Fontificar](https://github.com/RemiH06/Fontificar) (MIT): agregó los acentos, la eñe y `¿ ¡` a la fuente display. La fuente original, Blackout Midnight de Tyler Finck, conserva su licencia SIL OFL 1.1 en `public/fonts/MemoiresDisplay-OFL.txt`.

**Skills de diseño usadas:** impeccable, design-taste-frontend, better-typography, emil-design-eng, gsap-scrolltrigger, refactoring-ui y web-design-guidelines.

**Cartas de diseño** de la baraja de André aplicadas: dis-019, dis-023, dis-025, dis-027, dis-034, dis-043, dis-059, dis-064, dis-071, dis-081, dis-084, dis-090, dis-094 y dis-101.

**Bibliotecas**

| Biblioteca | Licencia |
| --- | --- |
| Angular (core, router, forms, build, CLI) | MIT |
| Tailwind CSS 4 y `@tailwindcss/postcss` | MIT |
| RxJS | Apache-2.0 |
| tslib | 0BSD |
| Plus Jakarta Sans (vía Fontsource) | SIL OFL 1.1 (fuente) y MIT (paquete) |
| qrcode-generator (Kazuhiko Arase), QR del perfil | MIT |
| Íconos de Lucide (trazos SVG copiados en `componentes/icon/icons.ts`) | ISC |
| Vitest y jsdom (pruebas) | MIT |
| ESLint, angular-eslint y typescript-eslint | MIT |
| Prettier | MIT |

## Fotos

Fotos de [Unsplash](https://unsplash.com), en `public/fotos/`:

- `cafe.webp`: tommao wang
- `correr.webp`: Nathan Nuyda
- `juegos.webp`: 2H Media
- `concierto.webp`: Yvette de Wit
- `biblioteca.webp`: Jim Petkiewicz

No se usan fotos de personas reales como perfiles de usuario: los perfiles de la demostración muestran solo la inicial del nombre.
