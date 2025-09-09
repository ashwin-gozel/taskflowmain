import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const db = getDatabase()
    const teamMembers = db.getUsersByTeamId(user.team_id)

    // Remove password hashes from response
    const safeTeamMembers = teamMembers.map((member) => ({
      id: member.id,
      email: member.email,
      team_id: member.team_id,
      created_at: member.created_at,
      updated_at: member.updated_at,
    }))

    return NextResponse.json({
      success: true,
      teamMembers: safeTeamMembers,
    })
  } catch (error) {
    console.error("Get team members error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
