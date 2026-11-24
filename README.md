# Chat UTAP

Chat en tiempo real para la universidad (Express + socket.io + Turso).

- **General UTAP**: canal para toda la universidad.
- **Canal de tu carrera**: solo lo ven los estudiantes de esa carrera (Desarrollo de Software, Administración…).
- **Mensajes directos**: con cualquier compañero del directorio (buscador por nombre o carrera).
- Selector de emojis, historial, contador de mensajes sin leer, hora de cada mensaje, modo claro/oscuro y versión móvil.

## Arrancar

```sh
npm install
cp .env.example .env   # y rellena DB_URL y DB_TOKEN
npm run seed           # carga el directorio de ejemplo (estudiantes FICTICIOS)
npm run dev            # http://localhost:3000/chat/
npm test               # pruebas de las reglas de acceso
```

Para probar entra con un correo de `data/estudiantes-ejemplo.json` (p. ej. `ana.gomez@utap.test`) y abre otra pestaña con otro (p. ej. `carlos.perez@utap.test`).

## Estructura

```
shared/
  rooms.js                    → reglas de las conversaciones (las usan servidor y navegador)
server/
  index.js                    → arranque: solo une las piezas
  config.js                   → lee el .env (única fuente de configuración)
  db.js                       → la conexión a Turso (una sola para todo)
  chat/
    index.js                  → punto de entrada del módulo (createChat)
    chat-socket.js            → eventos en tiempo real (historial, conversaciones, mensajes)
    chat-api.js               → HTTP: login temporal y directorio
    repositories/
      user-repository.js      → único sitio con SQL de estudiantes y carreras
      message-repository.js   → único sitio con SQL de mensajes
client/
  index.html + chat.js        → pantalla del chat (estado y eventos)
  render.js                   → crea los elementos del DOM
  emoji-picker.js             → selector de emojis (API Popover de HTML)
  login.html + login.js       → inicio de sesión TEMPORAL
  session.js                  → sesión del usuario (lo único que cambia con el login real)
  styles.css                  → estilos con los colores de la UTAP (variables CSS)
  img/logo-utap.png           → logo institucional
scripts/seed.js               → importa un directorio de estudiantes
data/estudiantes-ejemplo.json → directorio ficticio para desarrollo
tests/rooms.test.js           → pruebas de las reglas de acceso
```

## Conversaciones y permisos

| Sala | Quién puede leer y escribir |
| --- | --- |
| `general` | todos |
| `career:<id>` | solo los estudiantes de esa carrera |
| `dm:<a>-<b>` | solo los usuarios `a` y `b` |

El servidor comprueba el permiso en **cada** mensaje y cada historial (`shared/rooms.js`), no solo el navegador.

## Datos de estudiantes

- **No se usa el directorio de contactos del correo**: son datos personales protegidos por la Ley 1581 de 2012 (habeas data) y no tenemos autorización para copiarlos.
- Mientras llega la base oficial del profesor se trabaja con `data/estudiantes-ejemplo.json` (datos ficticios).
- Cuando llegue, se convierte a ese mismo formato y se importa con `npm run seed -- ruta/al/archivo.json`. Ese archivo **no** se sube al repositorio.
- El directorio que ve cada usuario muestra nombre y carrera, **no** el correo.

## Integración en el proyecto general

El chat es un módulo independiente. Recibe `io` (socket.io) y `db` (cliente libSQL) y devuelve un router de Express:

```js
import { createChat } from './chat/index.js'

app.set('strict routing', true) // /chat y /chat/ no son lo mismo
app.get('/chat', (req, res) => res.redirect('/chat/'))
app.use('/chat', await createChat({ io, db }))
```

- El tiempo real usa el namespace `/chat` de socket.io, así no choca con otros módulos.
- El usuario se identifica con `socket.handshake.auth.userId`; el servidor rechaza la conexión si no está en el directorio.

### Inicio de sesión temporal

Mientras no exista el login del proyecto, `login.html` pide el correo del directorio (sin contraseña) y guarda el usuario en `sessionStorage` (cada pestaña es un usuario distinto, útil para probar). **No es seguro**: cualquiera que sepa un correo puede entrar como esa persona. Para conectar el login real:

1. Reescribir `client/session.js` manteniendo `getUser()`, `login()` y `logout()`.
2. En `server/chat/chat-socket.js`, identificar al usuario con la sesión/token del login real en lugar de `auth.userId`.

## Estilo

- Colores y fuente tomados de [utap.edu.co](https://utap.edu.co/sitio/): azul `#2e4f8f`, azul oscuro `#235787`, azul claro `#1e73be`, fuente Montserrat. Están como variables en `client/styles.css`.
- HTML, CSS y JS según las guías de [MDN en español](https://developer.mozilla.org/es/).
