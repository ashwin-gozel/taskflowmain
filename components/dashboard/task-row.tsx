"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { formatTaskDate, getPriorityColor } from "@/lib/task-utils"
import type { TaskWithAssignees } from "@/lib/database"
import { useCurrentUser } from "@/hooks/use-current-user"

interface TaskRowProps {
  task: TaskWithAssignees
  onStatusChange: (taskId: number, status: "Not Started" | "In Progress" | "Done") => Promise<void>
}

export function TaskRow({ task, onStatusChange }: TaskRowProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const { user, isLoading } = useCurrentUser()

  // ✅ Only the signed-in user can toggle their own task, disable until user is loaded
  const canEdit = !isLoading && user ? task.assignees.some(a => a.id === user.id) : false

  const cycleStatus = (current: "Not Started" | "In Progress" | "Done") => {
    switch (current) {
      case "Not Started":
        return "In Progress"
      case "In Progress":
        return "Done"
      case "Done":
        return "Not Started"
      default:
        return "Not Started"
    }
  }

  const handleToggleStatus = async () => {
    if (!canEdit || isUpdating) return
    const newStatus = cycleStatus(task.status)
    try {
      setIsUpdating(true)
      await onStatusChange(task.id, newStatus)
    } catch (error) {
      console.error("Failed to update status:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Not Started":
        return "bg-gray-100 text-gray-800"
      case "In Progress":
        return "bg-blue-100 text-blue-800"
      case "Done":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div
      className="rounded-2xl p-3 border border-purple-50 bg-white 
                 shadow-[6px_6px_12px_rgba(168,85,247,0.15)]"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: getPriorityColor(task.priority) }}
            />
            <h4
              className={`font-medium text-sm text-card-foreground truncate ${
                task.status === "Done" ? "line-through text-gray-400" : ""
              }`}
            >
              {task.name}
            </h4>
          </div>
          {task.description && (
            <p
              className={`text-xs text-muted-foreground line-clamp-2 mb-0 ${
                task.status === "Done" ? "line-through text-gray-300" : ""
              }`}
            >
              {task.description}
            </p>
          )}

          {/* By/Date + Status badge */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span>By: {task.created_by_user.email.split("@")[0]}</span>
              <span>•</span>
              <span>{formatTaskDate(task.due_date)}</span>
            </div>
            <Badge
              variant="secondary"
              className={`${getStatusColor(task.status)} cursor-pointer select-none ${
                !canEdit ? "opacity-50 pointer-events-none" : ""
              }`}
              onClick={canEdit ? handleToggleStatus : undefined}
            >
              {isUpdating ? "Updating..." : task.status}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  )
}
