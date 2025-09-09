import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { verifyPassword, createSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    console.log("[v0] Sign in attempt for:", email)

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const db = getDatabase()
    const user = db.getUserByEmail(email.toLowerCase().trim())

    if (!user) {
      console.log("[v0] User not found:", email)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    const isValidPassword = await verifyPassword(password, user.password_hash)
    if (!isValidPassword) {
      console.log("[v0] Invalid password for:", email)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // Create session
    await createSession(user)
    console.log("[v0] Sign in successful for:", email)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        teamId: user.team_id,
      },
    })
  } catch (error) {
    console.error("[v0] Sign in error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
