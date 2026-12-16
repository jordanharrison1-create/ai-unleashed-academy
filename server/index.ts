import { config } from './config.ts'
import { openDb } from './db.ts'
import { buildApp } from './app.ts'

const db = openDb(config.databasePath)
buildApp(config, db).listen(config.port, () => {
  console.log(`AI Unleashed Academy on ${config.publicUrl} (port ${config.port})`)
  console.log(`Google sign-in: ${config.google ? 'on' : 'off'} · Microsoft sign-in: ${config.microsoft ? 'on' : 'off'} · Live AI: ${config.anthropicKey ? config.aiModel : 'off'}${config.devLogin ? ' · DEV LOGIN ON' : ''}`)
})
