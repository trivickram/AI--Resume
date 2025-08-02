"use client"

import { AWS_CONFIG, API_ENDPOINTS } from "./aws-config"
import { authService } from "./auth"

export interface ApiResponse<T = any> {
  data: T
  message?: string
  error?: string
}

export interface Job {
  id: string
  title: string
  description: string
  skills: string[]
  experience: string
  candidates: number
  createdAt: string
  status: "active" | "paused" | "closed"
  createdBy: string
}

export interface Candidate {
  id: string
  name: string
  email: string
  matchingScore: number
  experience: string
  skills: string[]
  resumeUrl: string
  appliedDate: string
  status: "new" | "reviewed" | "interviewed" | "hired" | "rejected"
  jobId: string
}

export interface Interview {
  id: string
  candidateId: string
  jobId: string
  scheduledDate: string
  scheduledTime: string
  duration: number
  type: "video" | "phone" | "in-person"
  location?: string
  interviewer: string
  notes?: string
  status: "scheduled" | "completed" | "cancelled"
}

export interface PresignedUrlResponse {
  uploadUrl: string
  fileKey: string
  downloadUrl: string
}

class ApiService {
  private baseUrl: string

  constructor() {
    this.baseUrl = AWS_CONFIG.apiGateway.baseUrl
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      // Check if API Gateway is configured
      if (!this.baseUrl || this.baseUrl.includes("your-api-id")) {
        console.warn(`API Gateway not configured. Simulating API call for ${endpoint}`)

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Return mock data based on endpoint
        return this.getMockResponse<T>(endpoint, options)
      }

      const tokens = authService.getTokens()

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...options.headers,
      }

      // Add authorization header if tokens are available
      if (tokens?.accessToken && !tokens.accessToken.includes("dev-")) {
        headers["Authorization"] = `Bearer ${tokens.accessToken}`
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      })

      // Handle token refresh if needed
      if (response.status === 401 && tokens?.refreshToken) {
        try {
          await authService.refreshTokens()
          const newTokens = authService.getTokens()
          if (newTokens?.accessToken) {
            headers["Authorization"] = `Bearer ${newTokens.accessToken}`
            const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, {
              ...options,
              headers,
            })
            return await retryResponse.json()
          }
        } catch (refreshError) {
          console.error("Token refresh failed:", refreshError)
          throw new Error("Authentication expired")
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      // If it's a network error, return mock data for development
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.warn(`Network error for ${endpoint}. Returning mock data for development.`)
        return this.getMockResponse<T>(endpoint, options)
      }

      console.error(`API Error (${endpoint}):`, error)
      throw error
    }
  }

  // Add mock response method
  private getMockResponse<T>(endpoint: string, options: RequestInit): ApiResponse<T> {
    // Mock responses for different endpoints
    if (endpoint === API_ENDPOINTS.jobs) {
      const mockJobs: Job[] = [
        {
          id: "1",
          title: "Senior Frontend Developer",
          description: "We are looking for an experienced frontend developer to join our team...",
          skills: ["React", "TypeScript", "Tailwind CSS"],
          experience: "3-5 years",
          candidates: 12,
          createdAt: "2024-01-15",
          status: "active",
          createdBy: "dev-user-123",
        },
        {
          id: "2",
          title: "Product Manager",
          description: "Seeking a product manager to drive our product strategy...",
          skills: ["Product Strategy", "Analytics", "Agile"],
          experience: "2-4 years",
          candidates: 8,
          createdAt: "2024-01-14",
          status: "active",
          createdBy: "dev-user-123",
        },
      ]
      return { data: mockJobs as T, message: "Mock data loaded" }
    }

    if (endpoint === API_ENDPOINTS.candidates) {
      const mockCandidates: Candidate[] = [
        {
          id: "1",
          name: "Sarah Johnson",
          email: "sarah.johnson@email.com",
          matchingScore: 92,
          experience: "5 years",
          skills: ["React", "TypeScript", "Node.js", "AWS"],
          resumeUrl: "/placeholder.pdf",
          appliedDate: "2024-01-15",
          status: "new",
          jobId: "1",
        },
        {
          id: "2",
          name: "Michael Chen",
          email: "michael.chen@email.com",
          matchingScore: 88,
          experience: "4 years",
          skills: ["React", "Python", "Docker", "PostgreSQL"],
          resumeUrl: "/placeholder.pdf",
          appliedDate: "2024-01-14",
          status: "reviewed",
          jobId: "1",
        },
      ]
      return { data: mockCandidates as T, message: "Mock data loaded" }
    }

    if (endpoint.includes("presigned-url")) {
      const mockPresignedUrl: PresignedUrlResponse = {
        uploadUrl: "https://mock-s3-url.com/upload",
        fileKey: "mock-file-key",
        downloadUrl: "https://mock-s3-url.com/download",
      }
      return { data: mockPresignedUrl as T, message: "Mock presigned URL generated" }
    }

    if (options.method === "POST" && endpoint === API_ENDPOINTS.createJob) {
      const mockJob: Job = {
        id: Date.now().toString(),
        title: "New Job",
        description: "Job created successfully",
        skills: ["Skill1", "Skill2"],
        experience: "1-3 years",
        candidates: 0,
        createdAt: new Date().toISOString().split("T")[0],
        status: "active",
        createdBy: "dev-user-123",
      }
      return { data: mockJob as T, message: "Job created successfully (mock)" }
    }

    // Default mock response
    return { data: {} as T, message: "Mock response" }
  }

  // Job Management APIs
  async getJobs(): Promise<ApiResponse<Job[]>> {
    return this.makeRequest<Job[]>(API_ENDPOINTS.jobs)
  }

  async createJob(jobData: Omit<Job, "id" | "candidates" | "createdAt" | "createdBy">): Promise<ApiResponse<Job>> {
    return this.makeRequest<Job>(API_ENDPOINTS.createJob, {
      method: "POST",
      body: JSON.stringify(jobData),
    })
  }

  async updateJob(jobId: string, jobData: Partial<Job>): Promise<ApiResponse<Job>> {
    return this.makeRequest<Job>(`${API_ENDPOINTS.jobs}/${jobId}`, {
      method: "PUT",
      body: JSON.stringify(jobData),
    })
  }

  async deleteJob(jobId: string): Promise<ApiResponse<void>> {
    return this.makeRequest<void>(`${API_ENDPOINTS.jobs}/${jobId}`, {
      method: "DELETE",
    })
  }

  // Resume Management APIs
  async getPresignedUrl(fileName: string, fileType: string): Promise<ApiResponse<PresignedUrlResponse>> {
    return this.makeRequest<PresignedUrlResponse>(
      `${API_ENDPOINTS.getPresignedUrl}?fileName=${encodeURIComponent(fileName)}&fileType=${encodeURIComponent(fileType)}`,
    )
  }

  async uploadToS3(presignedUrl: string, file: File): Promise<void> {
    const response = await fetch(presignedUrl, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to upload file to S3")
    }
  }

  // Candidate Management APIs
  async getCandidates(jobId?: string): Promise<ApiResponse<Candidate[]>> {
    const endpoint = jobId ? `${API_ENDPOINTS.candidates}?jobId=${jobId}` : API_ENDPOINTS.candidates
    return this.makeRequest<Candidate[]>(endpoint)
  }

  async getCandidateById(candidateId: string): Promise<ApiResponse<Candidate>> {
    return this.makeRequest<Candidate>(`${API_ENDPOINTS.candidates}/${candidateId}`)
  }

  async updateCandidateStatus(candidateId: string, status: Candidate["status"]): Promise<ApiResponse<Candidate>> {
    return this.makeRequest<Candidate>(`${API_ENDPOINTS.candidates}/${candidateId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    })
  }

  // Interview Management APIs
  async getInterviews(): Promise<ApiResponse<Interview[]>> {
    return this.makeRequest<Interview[]>(API_ENDPOINTS.interviews)
  }

  async scheduleInterview(interviewData: Omit<Interview, "id" | "status">): Promise<ApiResponse<Interview>> {
    return this.makeRequest<Interview>(API_ENDPOINTS.scheduleInterview, {
      method: "POST",
      body: JSON.stringify({
        ...interviewData,
        status: "scheduled",
      }),
    })
  }

  async updateInterview(interviewId: string, interviewData: Partial<Interview>): Promise<ApiResponse<Interview>> {
    return this.makeRequest<Interview>(`${API_ENDPOINTS.interviews}/${interviewId}`, {
      method: "PUT",
      body: JSON.stringify(interviewData),
    })
  }

  async cancelInterview(interviewId: string): Promise<ApiResponse<void>> {
    return this.makeRequest<void>(`${API_ENDPOINTS.interviews}/${interviewId}`, {
      method: "DELETE",
    })
  }

  // User Profile APIs
  async getUserProfile(): Promise<ApiResponse<any>> {
    return this.makeRequest<any>(API_ENDPOINTS.userProfile)
  }
}

export const apiService = new ApiService()
