import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { TeamDashboard } from "@/components/dashboard/team-dashboard"

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/auth/signin")
  }

  return <TeamDashboard />
}
