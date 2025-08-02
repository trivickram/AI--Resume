"use client"

import { AlertTriangle, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function DevelopmentBanner() {
  const [isVisible, setIsVisible] = useState(true)

  // Only show in development mode when APIs aren't configured
  const showBanner =
    process.env.NODE_ENV === "development" &&
    (!process.env.NEXT_PUBLIC_API_GATEWAY_URL || process.env.NEXT_PUBLIC_API_GATEWAY_URL.includes("your-api-id"))

  if (!showBanner || !isVisible) {
    return null
  }

  return (
    <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-yellow-400 mr-3" />
          <div>
            <p className="text-yellow-400 font-medium text-sm">Development Mode</p>
            <p className="text-yellow-300 text-xs">AWS services not configured. Using mock data for demonstration.</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsVisible(false)}
          className="text-yellow-400 hover:text-yellow-300 h-8 w-8"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
