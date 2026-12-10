# Pendientes del rediseño (lista única)

Rama `diseno-evolucion` · PR https://github.com/Pablo-764/Memoires/pull/2 · Demo https://pablo-764.github.io/Memoires/
Si el trabajo se interrumpe, se retoma desde el primer `[ ]` de esta lista.

## E9 (lo que faltó del corte)

- [ ] `impeccable` critique y polish (se hace sobre el diseño FORMA, en F7)
- [ ] Revisión final de `design-taste-frontend` (se hace sobre el diseño FORMA, en F7)
- [ ] Lighthouse de rendimiento en 95 o más en todas las rutas
- [x] Capturas de antes y después: absorbido por F8 (las de E9 quedan en `antes-despues/E9/`)
- [x] Descripción del PR: absorbido por F8 (PR #2)

## Fase F (`PLAN_EVOLUCION_FORMA.md`)

### F0
- [x] Wireframes antes contra nuevo (`F0-comparacion.png`) y aviso a Arthemis

### F1: estructura global y componentes
- [x] Sin barra lateral: `sidebar` borrado
- [x] Barra de mando flotante: monograma, 4 destinos con indicador deslizante, Ctrl+K, avisos, avatar con menú (plan, tema, ajustes, privacidad, salir); se oculta al bajar
- [x] Dock en celular con "Conectar" elevado que toma la acción principal de cada página
- [x] Paleta de comandos (personas, intereses, conversaciones, ajustes, cambiar tema)
- [x] Páginas sin cajas y retícula editorial de 12 columnas
- [x] Botón primario de 48 px que se hunde y desliza su ícono; secundario como texto con subrayado animado
- [x] Chips sin caja en mono con punto
- [x] Tarjetas sin borde con filo superior de la intención
- [x] Campos con etiqueta flotante y línea que crece
- [x] Hojas laterales (escritorio) e inferiores (celular) con arrastre para cerrar
- [x] Confirmación en el lugar de la acción; avisos sueltos solo para errores
- [x] Pestañas como segmentado con indicador deslizante
- [x] Avatar con anillo de intención y sello de verificación
- [x] Estados vacíos con la constelación y una acción
- [x] Limpieza: `sidebar`, `ascii-art`, `inflado`, `polaroid-board`, `navbar`, `tab-bar`, `theme-segmented`, `thread` y `discover-graph`

### F2: portada
- [x] Héroe a pantalla completa como constelación viva (cursor con inercia, nebulosas por número real de personas)
- [x] Registro que empieza arrastrando un hilo, con 4 botones accesibles equivalentes
- [x] "Cómo funciona" en 3 capítulos con escena fija
- [x] Bloque de seguridad con sello
- [x] Pie con QR

### F3: Descubre
- [x] Mapa de afinidad a pantalla completa (distancia por afinidad, tamaño por intención)
- [x] Hilos de intereses al pasar el cursor o enfocar
- [x] Ficha flotante (hoja inferior en celular) con por qué, plan ideal y sello
- [x] Gestos: "Me interesa" anuda y orbita; "Ahora no" aleja; atajos → y ←
- [x] Dial de intenciones y "Afinar" como hoja
- [x] Modo "Mazo" en abanico de 3 tarjetas

### F4: Conexiones y chat
- [x] Tablero por etapas (columnas en escritorio, pestañas en celular), automático y arrastrable
- [x] Cintas con avatar, intereses, último mensaje, próximo plan y medidor de hilo
- [x] Cuadrícula o lista y buscador
- [x] Estado vacío ilustrado
- [x] Chat: encabezado con intereses y seguridad, ideas de plan, "Proponer plan" estructurado, escritura como hilo, burbujas con la intención

### F5: Perfil
- [x] Pantalla dividida con vista previa en vivo y pasos
- [x] Anillo de perfil completo que dice qué falta
- [x] Preguntas como tarjetas en carrusel
- [x] Campos de etiquetas con búsqueda
- [x] Momentos tipo polaroid con arrastre y carga diseñada
- [x] Una tarjeta por intención con sus preferencias
- [x] QR en "Compartir"

### F6: resto de pantallas
- [x] Planes: franja de calendario y mosaico
- [x] Suscripción: escala visual con el recomendado elevado y tabla aparte
- [x] Ajustes y privacidad en bloques con el efecto de cada opción
- [x] Moderación como cola de trabajo con prioridad y acciones rápidas
- [x] Descanso y 404 con ilustración propia

### F7
- [x] Movimiento de los gestos y movimiento reducido
- [x] axe en 0 (16 rutas, claro y oscuro, 390 y 1440)
- [x] Pruebas existentes en verde y lint
- [ ] `impeccable` critique y polish (ver E9)
- [ ] `design-taste-frontend` (ver E9)
- [ ] Lighthouse 95 o más en todas las rutas (ver E9)

### F8
- [x] Capturas de las 16 pantallas, antes y después, en `docs/evolucion/antes-despues/` (las de E9 en `antes-despues/E9/`)
- [x] DESIGN.md de la fase FORMA
- [x] Descripción del PR para el equipo

## Funciones y plan de pago (`PLAN_FUNCIONES_Y_PLANES.md`)

### P1
- [x] Registro de 13 pasos (una pregunta por pantalla, hilo de progreso, constelación de fondo, borrador que se conserva)
- [x] Prompts por intención (3 en el registro)
- [x] "Me interesa" a un prompt concreto con comentario que llega como primer mensaje
- [x] "Me interesa" a una foto concreta
- [x] Tu hilo del día (gratis, con la razón)
- [x] Hilo dorado (1 gratis por semana, comentario obligatorio, no obliga a responder)
- [x] Filtros innegociables (sin marcar solo ordenan)
- [x] Chat: imágenes difuminadas
- [x] Chat: "¿Seguro que quieres enviar esto?"
- [x] Primeros pasos de un toque
- [x] Plan de pago rehecho sin "matches" como beneficio
- [x] "Qué compras y qué no" antes de pagar
- [x] Garantías medibles y cancelación en 2 toques
- [x] `/terminos-suscripcion`
- [x] Marca "Impulsado" y tope de 1 de cada 10 sugerencias
- [x] Guía de perfil con la frase de visibilidad gratuita

### 4b: verificación obligatoria y perfil completo
- [x] Sin verificar: no "me interesa", hilo dorado, comentario, chat ni unirse a planes
- [x] "Verifícate para conectar" en la ficha de Descubre, la persona, el chat y los planes
- [x] Selfie con pose aleatoria simulada, sello azul y confirmación
- [x] Texto "Nadie habla con perfiles falsos" en la verificación y en las reglas de la casa
- [x] Aviso fijo y discreto en la barra de mando (y el dock) hasta verificar
- [x] Identificación oficial opcional con sello dorado
- [x] `matching` excluye a los no verificados de las sugerencias de otros
- [x] Registro: la selfie se puede saltar y el resumen dice que sin verificar no se conecta
- [x] Puntaje 0 a 100 con los pesos de la tabla
- [x] Anillo con lo que falta y cuánto sube ("+10 %")
- [x] Peso de completitud en el orden de sugerencias (0.6 / 1 / 1.25), igual para quien paga
- [x] Solo perfiles con 80 % o más entran a "Tu hilo del día" de otros
- [x] Frase de visibilidad gratuita en "Qué compras y qué no"

### Pruebas pedidas
- [x] Registro completo con test y sin test
- [x] Menor de 18 rechazado
- [x] Ningún texto ofrece "matches" como beneficio de pago
- [x] "Qué compras y qué no" visible antes de pagar
- [x] Cancelación en 2 pasos
- [x] Sin verificar no puede dar "me interesa", chatear ni unirse a planes; tras verificar, sí
- [x] Un no verificado no aparece en sugerencias de otros
- [x] Bordes del puntaje: 49, 50, 79 y 80 %
- [x] El orden de sugerencias aplica los pesos
- [x] Quien paga no recibe el peso de completitud sin completar su perfil

### P2 (si hay tiempo)
- [ ] Planes con fecha, lugar seguro y cupo; recordatorio
- [ ] Círculos por interés con planes abiertos
- [ ] "¿Se cumplió el plan?" con calificación privada
- [ ] "Comparte tu plan" y registro de llegada
- [ ] Hilos que se aflojan a las 72 h y se archivan a los 7 días
- [x] Test de personalidad (en el registro y en el perfil)

### P3 (si hay tiempo)
- [ ] Prompts de audio de 30 s
- [ ] Videollamada de seguridad
- [ ] Modo viaje "Voy a…"
- [ ] Modo incógnito
- [ ] Impulso con garantía medida
- [ ] Resumen semanal

## README y avisos
- [x] "Herramientas y créditos" con RemiH06
- [x] Revisar que siga correcto tras los cambios: sin GSAP ni Lenis y con los íconos de Lucide (ISC)

## Cierre y backend

Cambio de alcance (2026-11-26): el backend ya lo subió un compañero en `9e4b6c3` (Express y SQLite). Se respeta su estructura y solo se corrige lo roto. P2 y P3 quedan como trabajo futuro.

### C0: sincronizar
- [x] `main` al día; `@Service()` existe en Angular 22 y compila

### E9 / C1: terminar el front
- [x] Pulido propio (sin subagentes): sin etiquetas sobre títulos, sin franjas laterales de color, superficies del navegador con la paleta
- [x] axe en 0 (16 rutas, claro y oscuro, 390 y 1440)
- [x] Lighthouse con sesión en todas las rutas (`docs/evolucion/lighthouse.md`): escritorio 100; celular 93 a 96 (lo que frena está explicado ahí)
- Descartado: las revisiones de impeccable con dos subagentes y la de design-taste-frontend se cortaron dos veces por el límite de uso; se reemplazaron por el pulido propio con la guía de impeccable (craft floor y polish)

### C2: repo
- [x] Una sola carpeta `servicios/`: `api.ts` y `usuarios.ts` de Gavodx son ahora los servicios reales; `productos.ts` se borró (no hay productos)
- [x] `backend/package.json` con descripción y `npm test`
- [x] README nuevo en la raíz; README del front y de la API al día con "Herramientas y créditos"
- [x] `.gitignore` con la base SQLite y `backend/uploads/`; `.env` nunca rastreado
- [x] `npm audit`: 0 vulnerabilidades en front y API
- [x] Código muerto fuera (clases `.eyebrow` sin uso, carpeta `services/`)

### C3: backend del compañero (correcciones)
- [x] Descubre mostraba perfiles sin verificar: la consulta ahora exige `verified=1` (regla 4b)
- [x] Peso por perfil completo en el orden de Descubre (0.6 / 1 / 1.25), igual pague o no
- [x] PayPal regresa a `/app/suscripcion` (return_url y cancel_url)
- [x] Pruebas con `node:test` (6 en verde)

### C4: front conectado
- [x] Servicios HTTP, interceptor (token, X-Token-Renovado si llega, 401, red caída)
- [x] `app-store` como caché; con la API no guarda datos en localStorage
- [x] Modo demo solo para Pages (`npm run build`) y las pruebas
- [x] Guarda de moderación por rol y aviso de carga
- [x] Prueba de punta a punta con capturas en `docs/evolucion/cierre/`

### C6: documento
- [x] `Memoires/COMO_FUNCIONA_MEMOIRES.md` (fuera del repo)
- [x] `.pdf`

### C7: QR del rosal (portada y perfil)
- [x] Los módulos son hojas y rosas sobre tallos que crecen desde una raíz (técnica del árbol de Trafalgar, sin GSAP: canvas).
- [x] Se arma al entrar en pantalla y se reinicia al salir; sin botón de repetir.
- [x] En reposo respira y se mece y suelta un pétalo de vez en cuando; se abre hacia el cursor, el dedo o el foco; con clic, toque, Enter o Espacio suelta una lluvia de pétalos.
- [x] Ojos y patrones de alineación limpios; colores del tema (claro: beige y violeta; nocturno: durazno, morado y naranja) siempre oscuro sobre claro.
- [x] Movimiento reducido: completo y quieto. Solo corre mientras se ve.
- [x] Verificado con jsQR (`herramientas/probar-qr.mjs`): se lee en reposo, con el cursor, tras los pétalos, a 96, 128, 176 y 240 px, en los dos temas y en el perfil; 60 cuadros por segundo; axe en 0; Lighthouse de la portada en celular 93 a 94 (antes 94).

### C8: cambio de tema con mancha de tinta
- [x] En los dos sentidos la vista nueva aparece bajo una mancha de tinta que se esparce desde el botón, el avatar, Ajustes o la opción de Ctrl+K (sin origen: el elemento enfocado o el centro). Basado en dis-021 (commit 5824fa4), rehecho con View Transitions y máscara.
- [x] Mancha generada en canvas con lóbulos, dedos que terminan en gota, orilla fibrosa, salpicaduras y orilla mojada (morada al ir a oscuro, beige al ir a claro); la siguiente se prepara en un momento libre.
- [x] Rápido al principio y frena al final (1,150 ms). Durante el cambio se apagan las transiciones CSS de color, así que todo cambia con la tinta; `theme-color` al día.
- [x] Clics seguidos a mitad del cambio: el actual termina rápido y sigue el nuevo, sin restos.
- [x] Movimiento reducido: fundido de 150 ms. Sin View Transitions: fundido de colores de 220 ms.
- [x] Verificado (`herramientas/probar-tinta.mjs` y `cuadros-tinta.mjs`): escritorio y celular, 60 cuadros por segundo después de la captura inicial de la vista (33 a 67 ms, propia de View Transitions), sin errores; axe en 0.

### C9: cambiar el tema dentro de la app
- [x] Causa: en celular la barra de mando (avatar, buscar y modo nocturno) está oculta y el dock no tenía tema; registro, bienvenida y moderación no tenían control. Además, en Ctrl+K el puntero quieto dejaba marcada una opción que ya no existía y Enter no hacía nada.
- [x] Botón de tema visible en la barra de mando; en celular, buscar y tema sobre el dock; botón de tema en registro, bienvenida y moderación. Todos usan la tinta y, con teclado, la tinta sale del centro del control.
- [x] Paleta: el índice activo se acota a los resultados y solo el movimiento real del ratón elige.
- [x] Pruebas: `theme-en-app.spec.ts` (Descubre y Ajustes) y la paleta; en navegador (`herramientas/tema-app.mjs`) avatar, barra, dock, buscar, Ctrl+K, registro, moderación y ajustes, en escritorio y celular, y se conserva al recargar.

### C10: cuenta de demostración de André
- [x] Demostración: botón "Entrar como André" (o su correo `andre@memoires.demo`); perfil completo (100 %) y verificado, galería ilustrada, sin datos ni fotos reales. Su única conexión es Arleth (perfil completo), con un chat de 8 mensajes que termina en un plan acordado; Descubre sigue sugiriendo a los demás.
- [x] API: `npm run demo` crea a André, a Arleth y a los demás personajes base; contraseñas de prueba solo en el README (aquí van sus hashes).
- [x] Arreglo encontrado al probarlo con la API: las fechas de los mensajes y de los planes del chat llegaban en ISO; ahora se muestran como en la app ("Sábado 17:30").
- [x] Verificado en navegador (`herramientas/andre.mjs`) en demostración y con la API, escritorio y celular.

### C11: Descubre y PayPal con la API
- [x] Descubre vacío para André: la API excluía a quien ya recibió "me interesa" o "ahora no" (8 de 9 tras las pruebas) y quedaban dos que no pasaban sus preferencias. `npm run demo` ahora borra sus decisiones (menos Arleth) y siembra a los 53 personajes de la demostración; el mapeo de la API conserva `groupSizes`. Prueba: `semilla-api.spec.ts` (5 sugerencias o más).
- [x] CORS no dejaba pasar `Idempotency-Key`: el pago desde el navegador fallaba como "sin conexión". Ahora pasa y se expone `X-Token-Renovado`.
- [x] Sin credenciales de PayPal la API responde 503 "El pago con PayPal aún no está configurado." y el front lo muestra como aviso informativo en Suscripción.
- [x] `backend/package-lock.json`: el cambio era solo de fines de línea; se revirtió.

### Trabajo futuro (P2 y P3, fuera de alcance)
- P2: planes con recordatorio, Círculos, "¿Se cumplió el plan?", "Comparte tu plan" con registro de llegada, hilos que se aflojan a las 72 h.
- P3: prompts de audio, videollamada, modo viaje, incógnito, impulso con garantía medida, resumen semanal.
- La API no tiene aún: tope de impulso de 1 de cada 10 en el servidor, hilo del día en el servidor, identificación oficial (sello dorado) ni personajes de demostración en la base.

### Pendiente de André
- Subir la historia reescrita sin marcas: `git push --force-with-lease origin main gh-pages diseno-evolucion frontend-memoires`, y después el `gh-pages` con el QR del rosal.
- `backend/.env`: `JWT_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`.
