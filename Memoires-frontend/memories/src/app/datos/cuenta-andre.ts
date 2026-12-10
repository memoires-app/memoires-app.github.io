import type { Profile } from '../servicios/app-store'
import type { Message } from './mock'

/**
 * Cuenta de demostración "André": perfil completo (100 %) y verificado, con una
 * sola conexión, Arleth, y una conversación corta que termina en un plan acordado.
 * Personaje ficticio: las fotos de su galería son ilustraciones, no personas.
 */
export const CORREO_ANDRE = 'andre@memoires.demo'

// Escenas ilustradas en SVG (cielo, sol o luna, horizonte y un detalle)
const escena = (cielo: [string, string], astro: string, suelo: string, detalle: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 400'><defs><linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${cielo[0]}'/><stop offset='1' stop-color='${cielo[1]}'/></linearGradient></defs><rect width='320' height='400' fill='url(#c)'/>${astro}<path d='M0 300 Q 80 260 160 290 T 320 280 V400 H0z' fill='${suelo}'/>${detalle}</svg>`,
  )

export const GALERIA_ANDRE = [
  // Atardecer en la barranca
  escena(['#3b3a7a', '#f2a86f'], "<circle cx='160' cy='250' r='46' fill='#fbe3a1'/>", '#2c2a4a', "<path d='M0 330 L90 270 L150 320 L230 260 L320 320 V400 H0z' fill='#1f1d38'/>"),
  // Cámara sobre la mesa
  escena(['#efe6d6', '#d9c8a8'], '', '#b99a74', "<rect x='100' y='200' width='120' height='80' rx='12' fill='#2a2361'/><circle cx='160' cy='240' r='26' fill='#4a50c8'/><circle cx='160' cy='240' r='14' fill='#141233'/><rect x='118' y='188' width='30' height='14' rx='4' fill='#2a2361'/>"),
  // Noche de estrellas en el bosque
  escena(['#0f1033', '#2b2a6b'], "<circle cx='240' cy='90' r='22' fill='#f2eee7'/><g fill='#f2eee7'><circle cx='60' cy='60' r='2'/><circle cx='110' cy='120' r='1.6'/><circle cx='180' cy='50' r='1.8'/><circle cx='290' cy='160' r='1.4'/><circle cx='30' cy='170' r='1.5'/></g>", '#141a2e', "<g fill='#0b1020'><path d='M40 300 L60 230 L80 300z'/><path d='M230 300 L255 215 L280 300z'/><path d='M270 305 L290 245 L310 305z'/></g>"),
  // Taza de café en la ventana
  escena(['#f7e7cf', '#e9c9a3'], "<circle cx='250' cy='90' r='30' fill='#fff3d6'/>", '#c79b6d', "<rect x='120' y='220' width='70' height='60' rx='10' fill='#f6f0e4'/><path d='M190 235 q24 0 24 18 t-24 18' fill='none' stroke='#f6f0e4' stroke-width='8'/><path d='M140 205 q8 -14 0 -28 M160 205 q8 -14 0 -28' stroke='#8a6a4a' stroke-width='4' fill='none'/>"),
  // Concierto pequeño
  escena(['#221a3a', '#5a2f6b'], "<path d='M60 0 L120 260 L0 260z M260 0 L320 260 L200 260z' fill='#f0b040' opacity='.25'/>", '#120e22', "<rect x='130' y='230' width='60' height='14' rx='3' fill='#2b1842'/><circle cx='160' cy='210' r='16' fill='#f2729a'/><g fill='#0a0716'><circle cx='60' cy='320' r='22'/><circle cx='120' cy='330' r='24'/><circle cx='200' cy='325' r='22'/><circle cx='260' cy='332' r='24'/></g>"),
  // Catedral al atardecer
  escena(['#f6b98a', '#e07a5f'], "<circle cx='70' cy='120' r='28' fill='#fde2b6'/>", '#5a2f2a', "<g fill='#3a1f22'><rect x='130' y='200' width='60' height='100'/><path d='M120 200 L140 120 L160 200z M160 200 L180 120 L200 200z'/><rect x='150' y='240' width='20' height='60' fill='#e9a06a'/></g>"),
]

export const ANDRE_ME: Profile = {
  verified: true,
  rulesAccepted: true,
  name: 'André',
  email: CORREO_ANDRE,
  age: 21,
  city: 'Guadalajara',
  zone: 'Chapultepec',
  pronouns: 'él',
  bio: 'Estudio programación y salgo a fotografiar la ciudad cuando cae la tarde. Busco con quién ver atardeceres y descubrir conciertos pequeños.',
  intents: ['romance', 'plan'],
  interests: ['Fotografía', 'Atardeceres', 'Programación', 'Música en vivo', 'Café', 'Senderismo'],
  decoration: 'none',
  frame: 'none',
  effect: 'none',
  nameStyle: 'none',
  occupation: 'Estudiante de programación',
  education: 'Desarrollo de software',
  languages: ['Español', 'Inglés'],
  availability: 'Fines de semana',
  prompts: [
    { q: 'Mi domingo perfecto', a: 'Café temprano, caminar por el centro con la cámara y terminar viendo el atardecer.' },
    { q: 'Busco a alguien que', a: 'Se anime a salir con tiempo para no perderse la mejor luz.' },
    { q: 'No puedo dejar de hablar de', a: 'La app que estoy programando y el último concierto al que fui.' },
  ],
  favorites: { music: 'Caloncho', movie: 'Coco', food: 'Tortas ahogadas' },
  gallery: GALERIA_ANDRE,
  gender: 'man',
  intentPrefs: {
    romance: { sizes: ['duo'], people: 'verified', genders: ['woman'] },
    plan: { sizes: ['duo', 'small'], people: 'interests', genders: [] },
  },
  personality: [0.35, -0.2, 0.6, 0.1],
  openers: ['¿Cuál es tu lugar favorito para ver el atardecer?', '¿Qué canción pondrías en un viaje a Tapalpa?', '¿Café o chocolate caliente?'],
}

const min = (n: number) => Date.now() - 1000 * 60 * n

/** Conversación con Arleth: se conocen por la fotografía y acuerdan un plan. */
export const CHAT_ARLETH: Message[] = [
  { id: 'an1', from: 'p3', text: 'Hola, André. Vi que también fotografías atardeceres. ¿Tienes un lugar favorito?', at: min(95) },
  { id: 'an2', from: 'me', text: '¡Hola, Arleth! El mirador de la Barranca de Huentitán, aunque casi nunca llego a tiempo.', at: min(90) },
  { id: 'an3', from: 'p3', text: 'Jaja, me pasa igual. Siempre llego cuando el sol ya se fue.', at: min(86) },
  { id: 'an4', from: 'me', text: 'Entonces hay que salir con tiempo. ¿Te late ir juntos este sábado?', at: min(80) },
  { id: 'an5', from: 'p3', text: 'Me encantaría. Yo llevo mi cámara y un termo con café.', at: min(76) },
  {
    id: 'an6',
    from: 'me',
    text: 'Te propongo: Atardecer en la Barranca de Huentitán',
    at: min(74),
    plan: { title: 'Atardecer en la Barranca de Huentitán', when: 'Sábado 17:30', place: 'Mirador de la Barranca de Huentitán', intent: 'romance', status: 'aceptado' },
  },
  { id: 'an7', from: 'p3', text: 'Aceptado. Nos vemos a las cinco y media en el mirador.', at: min(70) },
  { id: 'an8', from: 'me', text: 'Perfecto. Yo llevo pan dulce para el café.', at: min(68) },
]
