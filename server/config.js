import dotenv from 'dotenv'

dotenv.config()

// si falta la URL de la base mejor que falle de una vez
if (!process.env.DB_URL) {
  throw new Error('Falta DB_URL en el .env (mira .env.example)')
}

export const config = {
  port: process.env.PORT ?? 3000,
  db: {
    url: process.env.DB_URL,
    authToken: process.env.DB_TOKEN
  }
}
