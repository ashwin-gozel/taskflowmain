import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { hashPassword, createSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, teamOption, teamId, teamName } = body

    console.log("[v0] Sign up attempt for:", email, "with team option:", teamOption)

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
    }

    if (teamOption === "existing" && !teamId) {
      return NextResponse.json({ error: "Please select a team" }, { status: 400 })
    }

    if (teamOption === "new" && !teamName?.trim()) {
      return NextResponse.json({ error: "Please enter a team name" }, { status: 400 })
    }

    const db = getDatabase()

    // Check if user already exists
    const existingUser = db.getUserByEmail(email.toLowerCase().trim())
    if (existingUser) {
      console.log("[v0] User already exists:", email)
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 })
    }

    // Handle team creation or selection
    let finalTeamId: number

    if (teamOption === "new") {
      // Check if team name already exists
      const existingTeam = db.getTeamByName(teamName.trim())
      if (existingTeam) {
        console.log("[v0] Team already exists:", teamName)
        return NextResponse.json({ error: "A team with this name already exists" }, { status: 409 })
      }

      const newTeam = db.createTeam(teamName.trim())
      finalTeamId = newTeam.id
      console.log("[v0] Created new team:", teamName, "with ID:", finalTeamId)
    } else {
      // Verify team exists
      const team = db.getTeamById(teamId)
      if (!team) {
        console.log("[v0] Team not found:", teamId)
        return NextResponse.json({ error: "Selected team does not exist" }, { status: 400 })
      }
      finalTeamId = teamId
      console.log("[v0] Joining existing team:", team.name)
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password)
    const user = db.createUser(email.toLowerCase().trim(), passwordHash, finalTeamId)

    // Create session
    await createSession(user)
    console.log("[v0] Sign up successful for:", email)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        teamId: user.team_id,
      },
    })
  } catch (error) {
    console.error("[v0] Sign up error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
