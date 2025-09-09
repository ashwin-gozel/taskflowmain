import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { fromDate, toDate } = await request.json()

    if (!fromDate || !toDate) {
      return NextResponse.json({ error: "Both fromDate and toDate are required" }, { status: 400 })
    }

    const db = getDatabase()
    const carriedCount = db.carryForwardTasks(fromDate, toDate, user.team_id)

    return NextResponse.json({
      success: true,
      carriedCount,
      message: `${carriedCount} incomplete tasks carried forward from ${fromDate} to ${toDate}`,
    })
  } catch (error) {
    console.error("Carry forward tasks error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
