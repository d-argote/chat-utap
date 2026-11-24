// Carga estudiantes en la base.
//   npm run seed                      -> datos de prueba (data/estudiantes-ejemplo.json)
//   npm run seed -- otro-archivo.json -> otro archivo con el mismo formato
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { db } from '../server/db.js'
import { createUserRepository } from '../server/chat/repositories/user-repository.js'

const file = process.argv[2] ?? join(import.meta.dirname, '../data/estudiantes-ejemplo.json')
const directory = JSON.parse(await readFile(file, 'utf8'))

const users = createUserRepository(db)
await users.init()
await users.importDirectory(directory)

console.log(`Listo: ${directory.careers.length} carreras y ${directory.students.length} estudiantes`)
