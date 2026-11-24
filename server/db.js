import { createClient } from '@libsql/client'
import { config } from './config.js'

// una sola conexion a Turso para todo el proyecto
export const db = createClient(config.db)
