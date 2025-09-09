"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PriorityFiltersProps {
  selectedPriority: string
  onPriorityChange: (priority: string) => void
}

export function PriorityFilters({ selectedPriority, onPriorityChange }: PriorityFiltersProps) {
  const priorities = [
    { value: "all", label: "All Tasks", color: null },
    { value: "Red", label: "High", color: "bg-red-500" },
    { value: "Amber", label: "Medium", color: "bg-amber-500" },
    { value: "Green", label: "Low", color: "bg-green-500" },
  ]

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-foreground mr-2">Priority:</span>
      {priorities.map((priority) => (
        <Button
          key={priority.value}
          variant={selectedPriority === priority.value ? "default" : "outline"}
          size="sm"
          onClick={() => onPriorityChange(priority.value)}
          className={cn("flex items-center gap-2")}
        >
          {priority.color && <div className={cn("w-2 h-2 rounded-full", priority.color)} />}
          {priority.label}
        </Button>
      ))}
    </div>
  )
}
