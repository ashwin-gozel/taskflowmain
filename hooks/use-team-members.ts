"use client"

import { useState, useEffect } from "react"

interface TeamMember {
  id: number
  email: string
  team_id: number
  created_at: string
  updated_at: string
}

interface UseTeamMembersReturn {
  teamMembers: TeamMember[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useTeamMembers(): UseTeamMembersReturn {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTeamMembers = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch("/api/users/team")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch team members")
      }

      setTeamMembers(data.teamMembers)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTeamMembers()
  }, [])

  return {
    teamMembers,
    isLoading,
    error,
    refetch: fetchTeamMembers,
  }
}
