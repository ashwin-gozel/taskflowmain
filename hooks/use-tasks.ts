"use client"

import { useState, useEffect, useCallback } from "react"
import type { TaskWithAssignees } from "@/lib/database"

interface UseTasksOptions {
  date: string
  priority?: string
  search?: string
}

interface UseTasksReturn {
  tasks: TaskWithAssignees[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
  createTask: (taskData: {
    name: string
    description?: string
    priority: "Red" | "Amber" | "Green"
    dueDate: string
    assigneeIds?: number[]
    assignToEveryone?: boolean
  }) => Promise<TaskWithAssignees>
  updateTaskStatus: (taskId: number, status: "Not Started" | "In Progress" | "Done") => Promise<TaskWithAssignees>
  carryForwardTasks: (fromDate: string, toDate: string) => Promise<{ carriedCount: number; message: string }>
}

export function useTasks({ date, priority, search }: UseTasksOptions): UseTasksReturn {
  const [tasks, setTasks] = useState<TaskWithAssignees[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const params = new URLSearchParams({ date })
      if (priority && priority !== "all") params.append("priority", priority)
      if (search && search.trim()) params.append("search", search.trim())

      const response = await fetch(`/api/tasks?${params}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch tasks")
      }

      setTasks(data.tasks)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }, [date, priority, search])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const createTask = async (taskData: {
    name: string
    description?: string
    priority: "Red" | "Amber" | "Green"
    dueDate: string
    assigneeIds?: number[]
    assignToEveryone?: boolean
  }): Promise<TaskWithAssignees> => {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || "Failed to create task")
    }

    // Refetch tasks to update the list
    await fetchTasks()

    return data.task
  }

  const updateTaskStatus = async (
    taskId: number,
    status: "Not Started" | "In Progress" | "Done",
  ): Promise<TaskWithAssignees> => {
    const response = await fetch(`/api/tasks/${taskId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || "Failed to update task status")
    }

    // Update local state
    setTasks((prevTasks) => prevTasks.map((task) => (task.id === taskId ? { ...task, status } : task)))

    return data.task
  }

  const carryForwardTasks = async (
    fromDate: string,
    toDate: string,
  ): Promise<{ carriedCount: number; message: string }> => {
    const response = await fetch("/api/tasks/carry-forward", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromDate, toDate }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || "Failed to carry forward tasks")
    }

    return data
  }

  return {
    tasks,
    isLoading,
    error,
    refetch: fetchTasks,
    createTask,
    updateTaskStatus,
    carryForwardTasks,
  }
}
