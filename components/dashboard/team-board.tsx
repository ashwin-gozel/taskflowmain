"use client"

import { useTeamMembers } from "@/hooks/use-team-members"
import { UserTaskColumn } from "./user-task-column"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface TeamBoardProps {
  selectedDate: string
  priorityFilter: string
  searchQuery: string
  refreshKey?: number // Added refreshKey
}

export function TeamBoard({ selectedDate, priorityFilter, searchQuery, refreshKey }: TeamBoardProps) {
  const { teamMembers, isLoading, error } = useTeamMembers()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-taskflow-card rounded-2xl p-6 border border-white/20">
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load team members: {error}</AlertDescription>
      </Alert>
    )
  }

  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No team members found.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {teamMembers.map((member) => (
        <UserTaskColumn
          key={member.id}
          user={member}
          selectedDate={selectedDate}
          priorityFilter={priorityFilter}
          searchQuery={searchQuery}
          refreshKey={refreshKey} // Forward refreshKey to each column
        />
      ))}
    </div>
  )
}
