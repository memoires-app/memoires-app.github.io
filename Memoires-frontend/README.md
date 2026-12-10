# mémoires

Aplicación web para conocer personas según lo que cada quien busca: pareja, amistad, un plan o un pasatiempo. Cada sugerencia explica por qué aparece, verificarse es obligatorio para conectar y el plan de pago vende herramientas, nunca resultados. Proyecto integrador de Programación Web 2 (CETI Colomos).

| Carpeta | Qué es |
| --- | --- |
| [`memories/`](memories/README.md) | Frontend en Angular 22 (signals, zoneless, Tailwind 4) |
| [`backend/`](backend/README.md) | API REST en Node.js con Express y SQLite |

## Cómo levantar todo en local

Requisitos: Node.js 24.13 o posterior.

1. **API**
   ```bash
   cd backend
   npm install
   cp .env.example .env     # en Windows: copy .env.example .env
   ```
   En `backend/.env` pon un `JWT_SECRET` aleatorio de al menos 32 caracteres (por ejemplo, el resultado de `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Para tener una cuenta de moderación, llena también `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` (12 caracteres o más).
   ```bash
   npm run setup            # crea la base SQLite en backend/data/ y la cuenta de moderación
   npm run demo             # opcional: cuentas de demostración (abajo)
   npm run dev              # http://localhost:3000/api
   ```
2. **Front**
   ```bash
   cd memories
   npm install
   npm start                # http://localhost:4200, ya apunta a la API local
   ```
3. Crea una cuenta en `/registro`, verifícate (la selfie es simulada) y entra a Descubre. Para probar conexiones y chat crea una segunda cuenta en otra ventana privada. La moderación está en `/admin` con la cuenta de `SEED_ADMIN_EMAIL`.

Los datos de la base local y los archivos de `.env` nunca se suben al repositorio.

### Cuentas de demostración

Personajes ficticios para probar la app; son contraseñas de prueba, no de nadie.

| Cuenta | Correo | Contraseña de prueba |
| --- | --- | --- |
| André (perfil completo y verificado; su única conexión es Arleth, con un plan acordado) | `andre@memoires.demo` | `Atardecer-jXha68Sc` |
| Arleth (para contestarle a André desde otra ventana) | `arleth@memoires.demo` | `Tapalpa-KjZD6Ats` |

- **Con la API:** `npm run demo` en `backend/` crea las dos cuentas, el chat entre ellas y a los demás personajes como sugerencias en Descubre (sin contraseña conocida). Se puede correr varias veces: deja el chat como al principio.
- **En la demostración sin servidor (GitHub Pages):** en la pantalla de entrar, el botón **Entrar como André** abre esa cuenta con un toque; escribir su correo con cualquier contraseña de 8 caracteres también funciona.

### Pagos con PayPal (sandbox)

En `backend/.env` llena `PAYPAL_CLIENT_ID` y `PAYPAL_CLIENT_SECRET` con las credenciales de una app REST de PayPal Developer en modo sandbox. Sin ellas, la API responde "El pago con PayPal aún no está configurado." (la consola de la API dice qué variables faltan) y no se cobra nada. El monto siempre lo calcula el servidor a partir del plan elegido.

### Demostración sin servidor

`npm run build` en `memories/` genera la versión de GitHub Pages en modo demostración: usa datos de ejemplo guardados en el navegador y no llama a la API.

## Pruebas

```bash
cd backend && npm test                                  # API con node:test
cd memories && npm test -- --watch=false && npm run lint && npm run build
```

## Herramientas y créditos

El detalle de licencias del front está en [`memories/THIRD_PARTY_NOTICES.md`](memories/THIRD_PARTY_NOTICES.md).

**De RemLam (＠RemiH06)**

- [iroFactory](https://github.com/RemiH06/iroFactory) (MIT): temas *disco* (paleta semántica, asanoha y luces ambientales), *tarot* y *mirai*.
- [LinNeo](https://github.com/RemiH06/LinNeo) (AGPL-3.0): solo ideas de diseño, sin código copiado.
- [Fontificar](https://github.com/RemiH06/Fontificar) (MIT): acentos, eñe y `¿ ¡` de la fuente display (Blackout Midnight de Tyler Finck, SIL OFL 1.1).

**Skills de diseño usadas:** impeccable, design-taste-frontend, better-typography, emil-design-eng, gsap-scrolltrigger, refactoring-ui y web-design-guidelines.

**Cartas de diseño** de la baraja de André: dis-019, dis-023, dis-025, dis-027, dis-034, dis-043, dis-059, dis-064, dis-071, dis-081, dis-084, dis-090, dis-094 y dis-101.

**Bibliotecas**

| Biblioteca | Dónde | Licencia |
| --- | --- | --- |
| Angular, RxJS, tslib | Front | MIT, Apache-2.0, 0BSD |
| Tailwind CSS 4 y `@tailwindcss/postcss` | Front | MIT |
| Plus Jakarta Sans (Fontsource) | Front | SIL OFL 1.1 y MIT |
| qrcode-generator | Front | MIT |
| Íconos de Lucide | Front | ISC |
| Vitest, jsdom, ESLint y Prettier | Front (desarrollo) | MIT |
| Express 5 | API | MIT |
| bcryptjs | API | MIT |
| jsonwebtoken | API | MIT |
| helmet | API | MIT |
| cors | API | MIT |
| express-rate-limit | API | MIT |
| dotenv | API | BSD-2-Clause |
