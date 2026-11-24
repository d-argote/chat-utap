// Modulo del chat. Para meterlo en el proyecto general:
//   app.use('/chat', await createChat({ io, db }))
import express from 'express'
import { join } from 'node:path'

import { createUserRepository } from './repositories/user-repository.js'
import { createMessageRepository } from './repositories/message-repository.js'
import { registerChatSocket } from './chat-socket.js'
import { createChatApi } from './chat-api.js'

const root = join(import.meta.dirname, '../..')

export const createChat = async ({ io, db }) => {
  const users = createUserRepository(db)
  const messages = createMessageRepository(db)
  await users.init()
  await messages.init()

  // namespace propio para no chocar con lo que hagan los demas grupos
  registerChatSocket(io.of('/chat'), { users, messages })

  const router = express.Router()
  router.use('/api', createChatApi(users))
  router.use('/shared', express.static(join(root, 'shared')))
  router.use(express.static(join(root, 'client')))
  return router
}
