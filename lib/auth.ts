import bcrypt from "bcryptjs"
import { cookies } from "next/headers"
import { getDatabase, type User } from "./database"

const SESSION_COOKIE_NAME = "taskflow_session"
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days

export interface AuthSession {
  userId: number
  email: string
  teamId: number
  expiresAt: number
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateSessionId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export async function createSession(user: User): Promise<string> {
  const sessionId = generateSessionId()
  const expiresAt = Date.now() + SESSION_DURATION

  const db = getDatabase()
  db.createSession(sessionId, user.id, expiresAt)

  const cookieStore = await cookies()
  const isProduction = process.env.NODE_ENV === "production"

  cookieStore.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: SESSION_DURATION / 1000,
    path: "/",
  })

  console.log(`[v0] Session created for user ${user.email}`)
  return sessionId
}

export async function getSession(): Promise<AuthSession | null> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value

    if (!sessionId) {
      console.log("[v0] No session cookie found")
      return null
    }

    const db = getDatabase()
    const sessionData = db.getSession(sessionId)

    if (!sessionData) {
      console.log("[v0] Session not found in database")
      return null
    }

    // Check if session is expired
    if (Date.now() > sessionData.expires_at) {
      console.log("[v0] Session expired")
      db.deleteSession(sessionId)
      return null
    }

    const user = db.getUserById(sessionData.user_id)
    if (!user) {
      console.log("[v0] User not found for session")
      db.deleteSession(sessionId)
      return null
    }

    return {
      userId: user.id,
      email: user.email,
      teamId: user.team_id,
      expiresAt: sessionData.expires_at,
    }
  } catch (error) {
    console.error("[v0] Error getting session:", error)
    return null
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession()
  if (!session) return null

  const db = getDatabase()
  return db.getUserById(session.userId)
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (sessionId) {
    const db = getDatabase()
    db.deleteSession(sessionId)
  }

  // Clear cookie
  cookieStore.delete(SESSION_COOKIE_NAME)
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error("Authentication required")
  }
  return user
}
