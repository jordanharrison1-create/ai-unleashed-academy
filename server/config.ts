// Every setting comes from environment variables, so the same build runs locally,
// in a test, and on the EU host. See docs/BACKEND_SETUP.md for what each one is for.
const env = process.env

const list = (v?: string) => (v ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)

export const config = {
  port: Number(env.PORT ?? 8787),
  /** Public address of the portal, e.g. https://academy.aiunleashedireland.com (used for sign-in redirects). */
  publicUrl: (env.PUBLIC_URL ?? `http://localhost:${env.PORT ?? 8787}`).replace(/\/$/, ''),
  databasePath: env.DATABASE_PATH ?? './data/academy.db',
  /** Folder with the built front end (npm run build). */
  staticDir: env.STATIC_DIR ?? './dist',

  google: env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } : null,
  microsoft:
    env.MS_CLIENT_ID && env.MS_CLIENT_SECRET
      ? { clientId: env.MS_CLIENT_ID, clientSecret: env.MS_CLIENT_SECRET, tenant: env.MS_TENANT || 'organizations' }
      : null,

  /** Only these emails may sign in as teachers (recommended for the pilot). Empty means anyone. */
  teacherEmails: list(env.TEACHER_EMAILS),
  /** Or: anyone with an email on these domains, e.g. "myschool.ie". */
  teacherDomains: list(env.TEACHER_DOMAINS),

  anthropicKey: env.ANTHROPIC_API_KEY ?? '',
  aiModel: env.AI_MODEL || 'claude-haiku-5-5', // Jordan's pick for the pilot: fast, cheapest, with daily caps
  aiDailyLimit: Number(env.AI_DAILY_LIMIT ?? 30),

  /** Local testing only: lets you sign in as a teacher without Google or Microsoft. Never set this in production. */
  devLogin: env.DEV_LOGIN === '1',
  sessionDays: Number(env.SESSION_DAYS ?? 30),
}

export type Config = typeof config
