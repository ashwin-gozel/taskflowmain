import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { SignUpForm } from "@/components/auth/signup-form"

export default async function SignUpPage() {
  const user = await getCurrentUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-taskflow-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">TaskFlow</h1>
          <p className="text-muted-foreground">Streamline your team's productivity</p>
        </div>

        <div className="bg-taskflow-card rounded-2xl shadow-xl p-8 border border-white/20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-card-foreground mb-2">Join TaskFlow</h2>
            <p className="text-muted-foreground">Create your account and start collaborating</p>
          </div>

          <SignUpForm />

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <a href="/auth/signin" className="text-primary hover:text-primary/80 font-medium">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
