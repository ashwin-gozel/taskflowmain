import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"
import { prepareTasksForExcel, createExcelWorkbook, generateExcelBuffer } from "@/lib/excel-utils"

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")
    const priority = searchParams.get("priority")
    const includeCompleted = searchParams.get("includeCompleted") === "true"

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
    let tasks = db.getTasksByTeamAndDate(user.team_id, date)

    // Apply filters
    if (priority && priority !== "all") {
      const priorities = priority.split(",")
      tasks = tasks.filter((task) => priorities.includes(task.priority))
    }

    if (!includeCompleted) {
      tasks = tasks.filter((task) => task.status !== "Done")
    }

    // Prepare data for Excel export
    const excelData = prepareTasksForExcel(tasks, team.name)

    // Create workbook
    const workbook = createExcelWorkbook(excelData, `Tasks ${date}`)

    // Generate Excel buffer
    const excelBuffer = generateExcelBuffer(workbook)

    // Create response with Excel file
    const response = new NextResponse(excelBuffer)

    response.headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    response.headers.set("Content-Disposition", `attachment; filename="taskflow-tasks-${date}.xlsx"`)
    response.headers.set("Content-Length", excelBuffer.length.toString())

    return response
  } catch (error) {
    console.error("Advanced Excel export error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
