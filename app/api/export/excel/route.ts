import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"
import * as XLSX from "xlsx"

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")

    if (!date) {
      return NextResponse.json({ error: "Date parameter is required" }, { status: 400 })
    }

    const db = getDatabase()

    // Get team info
    const team = db.getTeamById(user.team_id)
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 })
    }

    // Get tasks for the selected date
    const tasks = db.getTasksByTeamAndDate(user.team_id, date)

    // Prepare data for Excel export
    const excelData = []

    for (const task of tasks) {
      // Create a row for each assignee
      for (const assignee of task.assignees) {
        excelData.push({
          Team: team.name,
          Date: task.due_date,
          "Assignee(s)": assignee.email,
          "Task Name": task.name,
          Priority: task.priority,
          Status: task.status,
          "Assigned By": task.created_by_user.email,
          "Created At": new Date(task.created_at).toLocaleString(),
          "Updated At": new Date(task.updated_at).toLocaleString(),
          Description: task.description || "",
        })
      }

      // If task has no assignees (shouldn't happen, but safety check)
      if (task.assignees.length === 0) {
        excelData.push({
          Team: team.name,
          Date: task.due_date,
          "Assignee(s)": "No assignees",
          "Task Name": task.name,
          Priority: task.priority,
          Status: task.status,
          "Assigned By": task.created_by_user.email,
          "Created At": new Date(task.created_at).toLocaleString(),
          "Updated At": new Date(task.updated_at).toLocaleString(),
          Description: task.description || "",
        })
      }
    }

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.json_to_sheet(excelData)

    // Set column widths for better readability
    const columnWidths = [
      { wch: 15 }, // Team
      { wch: 12 }, // Date
      { wch: 25 }, // Assignee(s)
      { wch: 30 }, // Task Name
      { wch: 10 }, // Priority
      { wch: 12 }, // Status
      { wch: 25 }, // Assigned By
      { wch: 20 }, // Created At
      { wch: 20 }, // Updated At
      { wch: 40 }, // Description
    ]
    worksheet["!cols"] = columnWidths

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, `Tasks ${date}`)

    // Generate Excel buffer
    const excelBuffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    })

    // Create response with Excel file
    const response = new NextResponse(excelBuffer)

    response.headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    response.headers.set("Content-Disposition", `attachment; filename="taskflow-tasks-${date}.xlsx"`)
    response.headers.set("Content-Length", excelBuffer.length.toString())

    return response
  } catch (error) {
    console.error("Excel export error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
