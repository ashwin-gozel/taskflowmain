import * as XLSX from "xlsx"
import type { TaskWithAssignees } from "./database"

export interface ExcelExportData {
  Team: string
  Date: string
  "Assignee(s)": string
  "Task Name": string
  Priority: string
  Status: string
  "Assigned By": string
  "Created At": string
  "Updated At": string
  Description: string
}

export function prepareTasksForExcel(tasks: TaskWithAssignees[], teamName: string): ExcelExportData[] {
  const excelData: ExcelExportData[] = []

  for (const task of tasks) {
    // Create a row for each assignee
    for (const assignee of task.assignees) {
      excelData.push({
        Team: teamName,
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
        Team: teamName,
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

  return excelData
}

export function createExcelWorkbook(data: ExcelExportData[], sheetName: string): XLSX.WorkBook {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.json_to_sheet(data)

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

  // Add some basic styling to headers
  const headerRange = XLSX.utils.decode_range(worksheet["!ref"] || "A1:J1")
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col })
    if (!worksheet[cellAddress]) continue

    worksheet[cellAddress].s = {
      font: { bold: true },
      fill: { fgColor: { rgb: "E9D5FF" } }, // Light purple background
      alignment: { horizontal: "center" },
    }
  }

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  return workbook
}

export function generateExcelBuffer(workbook: XLSX.WorkBook): Buffer {
  return XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  }) as Buffer
}
