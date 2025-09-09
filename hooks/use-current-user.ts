"use client"

import { useState, useEffect } from "react"

interface User {
  id: number
  email: string
  teamId: number
}

interface UseCurrentUserReturn {
  user: User | null
  isLoading: boolean
  error: string | null
}

export function useCurrentUser(): UseCurrentUserReturn {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch("/api/auth/me")
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        } else {
          setUser(null)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch user")
      } finally {
        setIsLoading(false)
      }
    }

    fetchCurrentUser()
  }, [])

  return { user, isLoading, error }
}
