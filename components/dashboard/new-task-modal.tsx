"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Users } from "lucide-react"
import { useTeamMembers } from "@/hooks/use-team-members"
import { useTasks } from "@/hooks/use-tasks"

interface NewTaskModalProps {
  isOpen: boolean
  onClose: () => void
  defaultDate: string
  onTaskCreated: () => void
}

export function NewTaskModal({ isOpen, onClose, defaultDate, onTaskCreated }: NewTaskModalProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<"Red" | "Amber" | "Green">("Amber")
  const [dueDate, setDueDate] = useState(defaultDate)
  const [selectedAssignees, setSelectedAssignees] = useState<number[]>([])
  const [assignToEveryone, setAssignToEveryone] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const { teamMembers } = useTeamMembers()
  const { createTask } = useTasks({ date: defaultDate })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      if (!name.trim()) {
        throw new Error("Task name is required")
      }

      if (!assignToEveryone && selectedAssignees.length === 0) {
        throw new Error("Please select at least one assignee or choose 'Assign to everyone'")
      }

      await createTask({
        name: name.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate,
        assigneeIds: assignToEveryone ? undefined : selectedAssignees,
        assignToEveryone,
      })

      // Reset form
      setName("")
      setDescription("")
      setPriority("Amber")
      setDueDate(defaultDate)
      setSelectedAssignees([])
      setAssignToEveryone(false)

      onTaskCreated()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAssigneeToggle = (userId: number) => {
    setSelectedAssignees((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
  }

  const handleAssignToEveryoneChange = (checked: boolean) => {
    setAssignToEveryone(checked)
    if (checked) {
      setSelectedAssignees([])
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>Fill out the form below to create a new task for your team.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="task-name">Task Name *</Label>
            <Input
              id="task-name"
              placeholder="Enter task name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-description">Description</Label>
            <Textarea
              id="task-description"
              placeholder="Enter task description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="task-priority">Priority</Label>
              <Select value={priority} onValueChange={(value: "Red" | "Amber" | "Green") => setPriority(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Red">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500" />
                      High Priority
                    </div>
                  </SelectItem>
                  <SelectItem value="Amber">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      Medium Priority
                    </div>
                  </SelectItem>
                  <SelectItem value="Green">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      Low Priority
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-date">Due Date</Label>
              <Input id="task-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Assignees *</Label>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="assign-everyone"
                checked={assignToEveryone}
                onCheckedChange={handleAssignToEveryoneChange}
              />
              <Label htmlFor="assign-everyone" className="flex items-center gap-2 text-sm font-normal">
                <Users className="h-4 w-4" />
                Assign to everyone
              </Label>
            </div>

            {!assignToEveryone && (
              <div className="space-y-2 max-h-32 overflow-y-auto border rounded-md p-2">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`assignee-${member.id}`}
                      checked={selectedAssignees.includes(member.id)}
                      onCheckedChange={() => handleAssigneeToggle(member.id)}
                    />
                    <Label htmlFor={`assignee-${member.id}`} className="text-sm font-normal">
                      {member.email}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Task"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
