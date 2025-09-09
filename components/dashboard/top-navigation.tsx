"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChevronLeft, ChevronRight, CalendarIcon, Plus, Download, LogOut } from "lucide-react"
import { format } from "date-fns"
import { formatTaskDate, getNextDay, getPreviousDay } from "@/lib/task-utils"
import { cn } from "@/lib/utils"
import { useCurrentUser } from "@/hooks/use-current-user"

interface TopNavigationProps {
  selectedDate: string
  onDateChange: (date: string) => void
  onNewTask: () => void
}

export function TopNavigation({ selectedDate, onDateChange, onNewTask }: TopNavigationProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [teamName, setTeamName] = useState("Team") // default placeholder
  const router = useRouter()
  const { user } = useCurrentUser()

  // Fetch team name from team ID
  useEffect(() => {
    if (user?.teamId) {
      const fetchTeamName = async () => {
        try {
          const res = await fetch(`/api/teams/${user.teamId}`)
          if (res.ok) {
            const data = await res.json()
            setTeamName(data.name || "Team")
          } else {
            setTeamName("Team")
          }
        } catch (err) {
          console.error("Failed to fetch team name", err)
          setTeamName("Team")
        }
      }
      fetchTeamName()
    }
  }, [user?.teamId])

  const handlePreviousDay = () => onDateChange(getPreviousDay(selectedDate))
  const handleNextDay = () => onDateChange(getNextDay(selectedDate))
  const handleDateSelect = (date: Date | undefined) => {
    if (date) onDateChange(format(date, "yyyy-MM-dd"))
    setIsCalendarOpen(false)
  }

  const handleExport = async () => {
    try {
      setIsExporting(true)
      const response = await fetch(`/api/export/excel?date=${selectedDate}`)
      if (!response.ok) throw new Error("Export failed")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `taskflow-tasks-${selectedDate}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Export error:", error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/signout", { method: "POST" })
      router.push("/auth/signin")
      router.refresh()
    } catch (error) {
      console.error("Sign out error:", error)
    }
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm border-b border-white/20 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Left: Logo + Date Navigation */}
        <div className="flex items-center gap-6">
          <h1 className="text-2xl font-bold text-primary">TaskFlow</h1>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePreviousDay}>
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("min-w-[140px] justify-start text-left font-normal")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formatTaskDate(selectedDate)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={new Date(selectedDate)}
                  onSelect={handleDateSelect}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Button variant="outline" size="sm" onClick={handleNextDay}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Center: Team Name */}
        <div className="absolute left-1/2 transform -translate-x-1/2 font-semibold text-primary">
          {teamName}
        </div>

        {/* Right: Actions + User */}
        <div className="flex items-center gap-2">
          <Button onClick={onNewTask} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Task
          </Button>

          <Button variant="outline" size="sm" onClick={handleExport} disabled={isExporting}>
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? "Exporting..." : "Export"}
          </Button>

          <span className="text-sm font-medium text-gray-700">{user?.email.split("@")[0]}</span>

          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  )
}
