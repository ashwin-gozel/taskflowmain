import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")
    const priority = searchParams.get("priority")
    const search = searchParams.get("search")

    if (!date) {
      return NextResponse.json({ error: "Date parameter is required" }, { status: 400 })
    }

    const db = getDatabase()
    let tasks = db.getTasksByTeamAndDate(user.team_id, date)

    // Apply filters
    if (priority && priority !== "all") {
      const priorities = priority.split(",")
      tasks = tasks.filter((task) => priorities.includes(task.priority))
    }

    if (search && search.trim()) {
      const searchTerm = search.toLowerCase().trim()
      tasks = tasks.filter((task) => task.name.toLowerCase().includes(searchTerm))
    }

    return NextResponse.json({
      success: true,
      tasks,
    })
  } catch (error) {
    console.error("Get tasks error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { name, description, priority, dueDate, assigneeIds, assignToEveryone } = await request.json()

    if (!name?.trim()) {
      return NextResponse.json({ error: "Task name is required" }, { status: 400 })
    }

    if (!priority || !["Red", "Amber", "Green"].includes(priority)) {
      return NextResponse.json({ error: "Valid priority is required" }, { status: 400 })
    }

    if (!dueDate) {
      return NextResponse.json({ error: "Due date is required" }, { status: 400 })
    }

    const db = getDatabase()

    // Handle "assign to everyone" option
    let finalAssigneeIds: number[]
    if (assignToEveryone) {
      const teamMembers = db.getUsersByTeamId(user.team_id)
      finalAssigneeIds = teamMembers.map((member) => member.id)
    } else {
      if (!assigneeIds || assigneeIds.length === 0) {
        return NextResponse.json({ error: "At least one assignee is required" }, { status: 400 })
      }

      // Verify all assignees are in the same team
      const assignees = assigneeIds.map((id: number) => db.getUserById(id)).filter(Boolean)
      if (assignees.some((assignee) => assignee?.team_id !== user.team_id)) {
        return NextResponse.json({ error: "Cannot assign tasks to users outside your team" }, { status: 403 })
      }

      finalAssigneeIds = assigneeIds
    }

    const task = db.createTask(
      name.trim(),
      description?.trim() || null,
      priority,
      dueDate,
      user.team_id,
      user.id,
      finalAssigneeIds,
    )

    return NextResponse.json({
      success: true,
      task,
    })
  } catch (error) {
    console.error("Create task error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
