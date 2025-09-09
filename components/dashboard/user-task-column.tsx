"use client"

import { useTasks } from "@/hooks/use-tasks"
import { TaskRow } from "./task-row"
import { groupTasksByPriority } from "@/lib/task-utils"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useEffect, useState } from "react"

interface User {
  id: number
  email: string
  team_id: number
  created_at: string
  updated_at: string
}

interface UserTaskColumnProps {
  user: User
  selectedDate: string
  priorityFilter: string
  searchQuery: string
  refreshKey?: number // Add a key to trigger re-fetch
}

export function UserTaskColumn({
  user,
  selectedDate,
  priorityFilter,
  searchQuery,
  refreshKey,
}: UserTaskColumnProps) {
  const { tasks, isLoading, error, updateTaskStatus, refetch } = useTasks({
    date: selectedDate,
    priority: priorityFilter,
    search: searchQuery,
  })

  // Re-fetch tasks when refreshKey changes
  useEffect(() => {
    if (refreshKey !== undefined) {
      refetch()
    }
  }, [refreshKey, refetch])

  // Filter tasks assigned to this user
  let userTasks = tasks.filter((task) =>
    task.assignees.some((assignee) => assignee.id === user.id)
  )

  // Sort so "Done" tasks are at the bottom
  userTasks = userTasks.sort((a, b) => {
    if (a.status === "Done" && b.status !== "Done") return 1
    if (a.status !== "Done" && b.status === "Done") return -1
    return 0
  })

  // Group tasks by priority
  const groupedTasks = groupTasksByPriority(userTasks)

  const handleStatusChange = async (
    taskId: number,
    newStatus: "Not Started" | "In Progress" | "Done"
  ) => {
    try {
      await updateTaskStatus(taskId, newStatus)
    } catch (error) {
      console.error("Failed to update task status:", error)
    }
  }

  return (
    <div className="bg-taskflow-card rounded-2xl p-6 border border-white/20 shadow-lg">
      {/* User Header */}
      <div className="mb-4">
        <h3 className="font-semibold text-card-foreground">
          {user.email.split("@")[0]}
        </h3>
        <p className="text-sm text-muted-foreground">{user.email}</p>
      </div>

      {/* Tasks Content */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertDescription className="text-sm">
            Failed to load tasks
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-4">
          {/* High Priority */}
          {groupedTasks.Red.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-sm font-medium text-card-foreground">
                  High Priority
                </span>
              </div>
              <div className="space-y-2">
                {groupedTasks.Red.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Medium Priority */}
          {groupedTasks.Amber.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-sm font-medium text-card-foreground">
                  Medium Priority
                </span>
              </div>
              <div className="space-y-2">
                {groupedTasks.Amber.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Low Priority */}
          {groupedTasks.Green.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-sm font-medium text-card-foreground">
                  Low Priority
                </span>
              </div>
              <div className="space-y-2">
                {groupedTasks.Green.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {userTasks.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                No tasks for this day
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
