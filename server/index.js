import express from 'express'
import logger from 'morgan'
import { Server } from 'socket.io'
import { createServer } from 'node:http'

import { config } from './config.js'
import { db } from './db.js'
import { createChat } from './chat/index.js'

const app = express()
const server = createServer(app)
const io = new Server(server)

// strict para que /chat y /chat/ no sean lo mismo (las rutas del front son relativas)
app.set('strict routing', true)
app.use(logger('dev'))

app.get(['/', '/chat'], (req, res) => res.redirect('/chat/'))
app.use('/chat', await createChat({ io, db }))

server.listen(config.port, () => {
  console.log(`Chat UTAP en http://localhost:${config.port}/chat/`)
})
