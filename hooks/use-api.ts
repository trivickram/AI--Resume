"use client"

import { useState, useEffect } from "react"
import type { ApiResponse } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export function useApiCall<T>(apiCall: () => Promise<ApiResponse<T>>, dependencies: any[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const execute = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await apiCall()
      setData(response.data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred"
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    execute()
  }, dependencies)

  return { data, isLoading, error, refetch: execute }
}

export function useApiMutation<T, P = any>(apiCall: (params: P) => Promise<ApiResponse<T>>) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const mutate = async (params: P): Promise<T | null> => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await apiCall(params)

      if (response.message) {
        toast({
          title: "Success",
          description: response.message,
        })
      }

      return response.data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred"
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
      return null
    } finally {
      setIsLoading(false)
    }
  }

  return { mutate, isLoading, error }
}
