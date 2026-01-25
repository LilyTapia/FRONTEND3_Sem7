import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import crypto from 'crypto'
import rateLimit from 'express-rate-limit'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = process.env.PORT || 4000
const JWT_SECRET =
  process.env.JWT_SECRET || 'dev-secret-change-me-for-production'
const DATA_DIR = path.join(__dirname, 'data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const CORS_ORIGINS = (process.env.CORS_ORIGINS || FRONTEND_URL)
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || ''
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || ''
const GITHUB_CALLBACK_URL =
  process.env.GITHUB_CALLBACK_URL || `${process.env.API_URL || `http://localhost:${PORT}`}/api/oauth/github/callback`

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Estados efímeros para evitar ataques CSRF en el flujo OAuth.
const oauthStates = new Map()
const OAUTH_STATE_TTL_MS = 15 * 60 * 1000

// Persistimos usuarios en un archivo JSON simple para el entorno local.
const ensureDataFile = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(USERS_FILE)
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(USERS_FILE, '[]', 'utf-8')
    } else {
      throw error
    }
  }
}

const readUsers = async () => {
  await ensureDataFile()
  const content = await fs.readFile(USERS_FILE, 'utf-8')
  try {
    const parsed = JSON.parse(content)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const saveUsers = async (users) => {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8')
}

// Genera un JWT breve con los datos básicos del usuario.
const createToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      provider: user.provider || 'local',
      username: user.username,
    },
    JWT_SECRET,
    { expiresIn: '2h' },
  )

const app = express()

// Limita intentos de login para mitigar fuerza bruta.
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutos
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message:
      'Demasiados intentos de inicio de sesión. Inténtalo nuevamente en unos minutos.',
  },
})

// Genera un nuevo state y limpia los expirados antes de reutilizar el mapa.
const ensureState = () => {
  const now = Date.now()
  for (const [key, entry] of oauthStates.entries()) {
    if (now - entry.createdAt > OAUTH_STATE_TTL_MS) {
      oauthStates.delete(key)
    }
  }

  const state = crypto.randomBytes(24).toString('hex')
  oauthStates.set(state, { createdAt: now })
  return state
}

// Verifica que el state exista, no esté vencido y se use una sola vez.
const validateState = (state) => {
  const entry = oauthStates.get(state)
  if (!entry) {
    return false
  }

  const isFresh = Date.now() - entry.createdAt <= OAUTH_STATE_TTL_MS
  oauthStates.delete(state)
  return isFresh
}

app.use(
  cors({
    // Restringe los orígenes permitidos; las peticiones sin origen (CLI/cURL) son aceptadas.
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      if (CORS_ORIGINS.includes(origin)) return callback(null, true)
      return callback(new Error('Origen no permitido por CORS'), false)
    },
  }),
)
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/oauth/github/start', (req, res) => {
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET || !GITHUB_CALLBACK_URL) {
    return res.status(500).json({
      message:
        'Faltan variables de entorno de GitHub (GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_CALLBACK_URL).',
    })
  }

  const state = ensureState()
  const authorizeUrl = new URL('https://github.com/login/oauth/authorize')
  authorizeUrl.searchParams.set('client_id', GITHUB_CLIENT_ID)
  authorizeUrl.searchParams.set('redirect_uri', GITHUB_CALLBACK_URL)
  authorizeUrl.searchParams.set('scope', 'read:user user:email')
  authorizeUrl.searchParams.set('state', state)
  authorizeUrl.searchParams.set('allow_signup', 'false')

  return res.redirect(authorizeUrl.toString())
})

app.get('/api/oauth/github/callback', async (req, res) => {
  const code = req.query.code
  const state = req.query.state

  if (!code || !state) {
    return res.redirect(
      `${FRONTEND_URL}/oauth/callback?error=Faltan parámetros de autenticación.`,
    )
  }

  if (!validateState(state)) {
    return res.redirect(
      `${FRONTEND_URL}/oauth/callback?error=Estado inválido, vuelve a intentarlo.`,
    )
  }

  try {
    const tokenResponse = await fetch(
      'https://github.com/login/oauth/access_token',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: GITHUB_CALLBACK_URL,
        }),
      },
    )

    const tokenData = await tokenResponse.json()
    const accessToken = tokenData?.access_token

    if (!accessToken) {
      return res.redirect(
        `${FRONTEND_URL}/oauth/callback?error=No se pudo obtener el token de GitHub.`,
      )
    }

    const profileResponse = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'User-Agent': 'local-auth-app',
      },
    })
    const profile = await profileResponse.json()

    const emailsResponse = await fetch('https://api.github.com/user/emails', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'User-Agent': 'local-auth-app',
      },
    })
    const emails = (await emailsResponse.json()) || []
    const primaryEmail =
      emails.find((item) => item.primary && item.verified)?.email ||
      emails.find((item) => item.verified)?.email ||
      profile.email ||
      ''

    const fullName =
      profile.name && typeof profile.name === 'string' && profile.name.trim()
        ? profile.name.trim()
        : profile.login
    const [firstName, ...rest] = fullName ? fullName.split(' ') : ['']
    const externalUser = {
      id: profile.id || profile.node_id || crypto.randomUUID(),
      email: primaryEmail,
      firstName,
      lastName: rest.join(' '),
      provider: 'github',
      username: profile.login,
      avatarUrl: profile.avatar_url,
    }

    // Guardamos o actualizamos el usuario en almacenamiento local (users.json)
    try {
      const users = await readUsers()
      const byEmail = primaryEmail
        ? users.find(
            (u) => u.email && u.email.toLowerCase() === primaryEmail.toLowerCase(),
          )
        : undefined
      const byUsername = users.find(
        (u) =>
          u.provider === 'github' &&
          u.username &&
          u.username.toLowerCase() === profile.login.toLowerCase(),
      )
      const existing = byEmail || byUsername

      if (existing) {
        console.log('Actualizando usuario GitHub:', {
          email: existing.email,
          username: existing.username,
        })
        existing.provider = 'github'
        existing.username = profile.login
        existing.firstName = firstName
        existing.lastName = rest.join(' ')
        existing.avatarUrl = profile.avatar_url || existing.avatarUrl
        existing.email = primaryEmail || existing.email || ''
        existing.lastLogin = new Date().toISOString()
        existing.updatedAt = new Date().toISOString()
      } else {
        console.log('Creando usuario GitHub:', {
          email: primaryEmail,
          username: profile.login,
        })
        users.push({
          ...externalUser,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        })
      }

      await saveUsers(users)
    } catch (persistError) {
      console.error('No se pudo persistir usuario GitHub:', persistError)
    }

    const token = createToken(externalUser)
    const redirectUrl = new URL('/oauth/callback', FRONTEND_URL)
    redirectUrl.searchParams.set('token', token)
    if (primaryEmail) redirectUrl.searchParams.set('email', primaryEmail)
    if (fullName) redirectUrl.searchParams.set('name', fullName)
    redirectUrl.searchParams.set('provider', 'github')
    if (profile.avatar_url)
      redirectUrl.searchParams.set('avatar', profile.avatar_url)

    return res.redirect(redirectUrl.toString())
  } catch (error) {
    console.error('Error en OAuth GitHub:', error)
    return res.redirect(
      `${FRONTEND_URL}/oauth/callback?error=Error al autenticar con GitHub.`,
    )
  }
})

app.post('/api/register', async (req, res) => {
  const email = (req.body?.email || '').trim()
  const password = (req.body?.password || '').trim()
  const firstName = (req.body?.firstName || '').trim()
  const lastName = (req.body?.lastName || '').trim()

  if (!email || !password || !firstName || !lastName) {
    return res
      .status(400)
      .json({ message: 'Nombre, apellido, email y contraseña son requeridos.' })
  }

  if (!emailPattern.test(email)) {
    return res.status(400).json({ message: 'Ingresa un correo válido.' })
  }

  if (password.length < 8) {
    return res
      .status(400)
      .json({ message: 'La contraseña debe tener al menos 8 caracteres.' })
  }

  const passwordHasUpper = /[A-Z]/.test(password)
  const passwordHasLower = /[a-z]/.test(password)
  const passwordHasNumber = /\d/.test(password)
  const passwordHasSpecial = /[^A-Za-z0-9]/.test(password)

  if (
    !passwordHasUpper ||
    !passwordHasLower ||
    !passwordHasNumber ||
    !passwordHasSpecial
  ) {
    return res.status(400).json({
      message:
        'La contraseña debe incluir mayúsculas, minúsculas, números y caracteres especiales.',
    })
  }

  if (firstName.trim().length < 2 || lastName.trim().length < 2) {
    return res
      .status(400)
      .json({ message: 'Nombre y apellido deben tener al menos 2 caracteres.' })
  }

  const users = await readUsers()
  const exists = users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase(),
  )

  if (exists) {
    return res.status(409).json({ message: 'El usuario ya existe.' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const newUser = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    firstName,
    lastName,
    passwordHash,
    createdAt: new Date().toISOString(),
  }

  users.push(newUser)
  await saveUsers(users)

  return res
    .status(201)
    .json({
      message: 'Usuario registrado correctamente. Inicia sesión.',
      user: {
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
      },
    })
})

app.post('/api/login', loginLimiter, async (req, res) => {
  const email = (req.body?.email || '').trim()
  const password = (req.body?.password || '').trim()

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos.' })
  }

  const users = await readUsers()
  const user = users.find(
    (item) => item.email.toLowerCase() === email.toLowerCase(),
  )

  if (!user) {
    return res.status(401).json({ message: 'Credenciales inválidas.' })
  }

  const isValid = await bcrypt.compare(password, user.passwordHash)

  if (!isValid) {
    return res.status(401).json({ message: 'Credenciales inválidas.' })
  }

  const token = createToken(user)

  return res.json({
    message: 'Inicio de sesión exitoso.',
    token,
    user: {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`.trim(),
    },
  })
})

app.post('/api/logout', (req, res) => {
  return res.json({ message: 'Sesión cerrada.' })
})

app.listen(PORT, () => {
  console.log(`Servidor local escuchando en http://localhost:${PORT}`)
})
