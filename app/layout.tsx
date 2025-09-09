import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import ChatBubble from "@/components/dashboard/chatBubble" // ⬅️ make sure ChatBubble.tsx is in components/

export const metadata: Metadata = {
  title: "TaskFlow",
  description: "",
  generator: "",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        {children}
        {/* Floating Chatbot on all pages */}
        <ChatBubble />
      </body>
    </html>
  )
}
