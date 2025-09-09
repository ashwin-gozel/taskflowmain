import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const taskId = Number.parseInt(params.id)
    if (Number.isNaN(taskId)) {
      return NextResponse.json({ error: "Invalid task ID" }, { status: 400 })
    }

    const { status } = await request.json()

    if (!status || !["Not Started", "In Progress", "Done"].includes(status)) {
      return NextResponse.json({ error: "Valid status is required" }, { status: 400 })
    }

    const db = getDatabase()
    const task = db.getTaskWithAssignees(taskId)

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }

    // Verify task belongs to user's team
    if (task.team_id !== user.team_id) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }

    // Verify user is assigned to this task (only assignees can change status)
    const isAssigned = task.assignees.some((assignee) => assignee.id === user.id)
    if (!isAssigned) {
      return NextResponse.json({ error: "Only assignees can change task status" }, { status: 403 })
    }

    const success = db.updateTaskStatus(taskId, status, user.id)

    if (!success) {
      return NextResponse.json({ error: "Failed to update task status" }, { status: 500 })
    }

    // Return updated task
    const updatedTask = db.getTaskWithAssignees(taskId)

    return NextResponse.json({
      success: true,
      task: updatedTask,
    })
  } catch (error) {
    console.error("Update task status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
