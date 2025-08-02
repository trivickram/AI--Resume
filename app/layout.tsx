import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ToastProvider } from "@/components/ui/toast-provider"
import { AuthProvider } from "@/hooks/use-auth"
import DevelopmentBanner from "@/components/ui/development-banner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "HireMate - AI-Powered Resume Screening & Interview Scheduler",
  description:
    "Streamline your hiring process with AI-powered resume screening and automated interview scheduling for startup HR teams.",
  keywords: "HR, recruitment, AI, resume screening, interview scheduling, hiring",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
        <AuthProvider>
          <DevelopmentBanner />
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
