import { format, addDays, subDays, isToday, isTomorrow, isYesterday } from "date-fns"

export function formatTaskDate(date: string): string {
  const taskDate = new Date(date)

  if (isToday(taskDate)) {
    return "Today"
  }

  if (isTomorrow(taskDate)) {
    return "Tomorrow"
  }

  if (isYesterday(taskDate)) {
    return "Yesterday"
  }

  return format(taskDate, "MMM d, yyyy")
}

export function getDateString(date: Date): string {
  return format(date, "yyyy-MM-dd")
}

export function getNextDay(dateString: string): string {
  const date = new Date(dateString)
  return getDateString(addDays(date, 1))
}

export function getPreviousDay(dateString: string): string {
  const date = new Date(dateString)
  return getDateString(subDays(date, 1))
}

export function getTodayString(): string {
  return getDateString(new Date())
}

export function getPriorityColor(priority: "Red" | "Amber" | "Green"): string {
  switch (priority) {
    case "Red":
      return "#EF4444" // red-500
    case "Amber":
      return "#F59E0B" // amber-500
    case "Green":
      return "#10B981" // emerald-500
    default:
      return "#6B7280" // gray-500
  }
}

export function getPriorityBgColor(priority: "Red" | "Amber" | "Green"): string {
  switch (priority) {
    case "Red":
      return "#FEF2F2" // red-50
    case "Amber":
      return "#FFFBEB" // amber-50
    case "Green":
      return "#ECFDF5" // emerald-50
    default:
      return "#F9FAFB" // gray-50
  }
}

export function getStatusColor(status: "Not Started" | "In Progress" | "Done"): string {
  switch (status) {
    case "Not Started":
      return "#6B7280" // gray-500
    case "In Progress":
      return "#3B82F6" // blue-500
    case "Done":
      return "#10B981" // emerald-500
    default:
      return "#6B7280" // gray-500
  }
}

export function canChangeStatus(task: { assignees: { id: number }[] }, currentUserId: number): boolean {
  return task.assignees.some((assignee) => assignee.id === currentUserId)
}

export function groupTasksByPriority<T extends { priority: "Red" | "Amber" | "Green" }>(
  tasks: T[],
): {
  Red: T[]
  Amber: T[]
  Green: T[]
} {
  return {
    Red: tasks.filter((task) => task.priority === "Red"),
    Amber: tasks.filter((task) => task.priority === "Amber"),
    Green: tasks.filter((task) => task.priority === "Green"),
  }
}

export function sortTasksByPriority<T extends { priority: "Red" | "Amber" | "Green" }>(tasks: T[]): T[] {
  const priorityOrder = { Red: 0, Amber: 1, Green: 2 }
  return tasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
}
