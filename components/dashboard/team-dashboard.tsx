"use client"

import { useState } from "react"
import { TopNavigation } from "./top-navigation"
import { TeamBoard } from "./team-board"
import { NewTaskModal } from "./new-task-modal"
import { PriorityFilters } from "./priority-filters"
import { SearchBar } from "./search-bar"
import { getTodayString } from "@/lib/task-utils"

export function TeamDashboard() {
  const [selectedDate, setSelectedDate] = useState(getTodayString())
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false)

  // Refresh key to trigger re-fetching tasks
  const [refreshKey, setRefreshKey] = useState(0)

  const handleTaskCreated = () => {
    // Increment refreshKey to refresh TeamBoard
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-taskflow-gradient">
      <TopNavigation
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onNewTask={() => setIsNewTaskModalOpen(true)}
      />

      <div className="container mx-auto px-4 py-6">
        {/* Filters and Search */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <PriorityFilters selectedPriority={priorityFilter} onPriorityChange={setPriorityFilter} />
          <SearchBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        </div>

        {/* Team Board */}
        <TeamBoard
          selectedDate={selectedDate}
          priorityFilter={priorityFilter}
          searchQuery={searchQuery}
          refreshKey={refreshKey} // Pass refresh key
        />
      </div>

      {/* New Task Modal */}
      <NewTaskModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        defaultDate={selectedDate}
        onTaskCreated={handleTaskCreated} // Trigger refresh on task creation
      />
    </div>
  )
}
