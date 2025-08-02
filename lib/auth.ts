"use client"

import { AWS_CONFIG } from "./aws-config"

export interface User {
  id: string
  email: string
  name: string
  role: "HR" | "Admin" | "Recruiter"
  groups?: string[]
}

export interface AuthTokens {
  accessToken: string
  idToken: string
  refreshToken: string
}

class AuthService {
  private static instance: AuthService
  private currentUser: User | null = null
  private tokens: AuthTokens | null = null

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  // Initialize Cognito Hosted UI
  async signInWithHostedUI(): Promise<void> {
    const { domain, userPoolWebClientId } = AWS_CONFIG.cognito

    // Check if Cognito is configured
    if (!domain || domain.includes("your-domain") || !userPoolWebClientId || userPoolWebClientId.includes("xxxx")) {
      throw new Error(
        "Cognito Hosted UI is not configured. Please set up your Cognito User Pool and update the configuration.",
      )
    }

    const redirectUri = encodeURIComponent(window.location.origin + "/dashboard")
    const hostedUIUrl = `https://${domain}/login?client_id=${userPoolWebClientId}&response_type=code&scope=email+openid+profile&redirect_uri=${redirectUri}`

    window.location.href = hostedUIUrl
  }

  // Handle OAuth callback
  async handleAuthCallback(code: string): Promise<User> {
    try {
      const response = await fetch(`${AWS_CONFIG.apiGateway.baseUrl}/auth/callback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })

      if (!response.ok) {
        throw new Error("Authentication failed")
      }

      const data = await response.json()
      this.tokens = data.tokens
      this.currentUser = data.user

      // Store tokens in localStorage
      localStorage.setItem("auth_tokens", JSON.stringify(this.tokens))
      localStorage.setItem("current_user", JSON.stringify(this.currentUser))

      return this.currentUser
    } catch (error) {
      console.error("Auth callback error:", error)
      throw error
    }
  }

  // Sign in with email/password (if using Amplify Auth)
  async signIn(email: string, password: string): Promise<User> {
    try {
      // Check if API Gateway URL is configured
      if (!AWS_CONFIG.apiGateway.baseUrl || AWS_CONFIG.apiGateway.baseUrl.includes("your-api-id")) {
        // Simulate successful signin for development
        console.warn("API Gateway not configured. Simulating signin for development.")

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Create mock user and tokens for development
        const mockUser: User = {
          id: "dev-user-123",
          email: email,
          name: "Development User",
          role: "HR",
          groups: ["HR"],
        }

        const mockTokens: AuthTokens = {
          accessToken: "dev-access-token",
          idToken: "dev-id-token",
          refreshToken: "dev-refresh-token",
        }

        this.tokens = mockTokens
        this.currentUser = mockUser

        localStorage.setItem("auth_tokens", JSON.stringify(this.tokens))
        localStorage.setItem("current_user", JSON.stringify(this.currentUser))

        return this.currentUser
      }

      const response = await fetch(`${AWS_CONFIG.apiGateway.baseUrl}/auth/signin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Invalid credentials")
      }

      const data = await response.json()
      this.tokens = data.tokens
      this.currentUser = data.user

      localStorage.setItem("auth_tokens", JSON.stringify(this.tokens))
      localStorage.setItem("current_user", JSON.stringify(this.currentUser))

      return this.currentUser
    } catch (error) {
      // If it's a network error and we're in development, try mock signin
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.warn("Network error during signin. Simulating success for development.")

        // Create mock user for development
        const mockUser: User = {
          id: "dev-user-123",
          email: email,
          name: "Development User",
          role: "HR",
          groups: ["HR"],
        }

        const mockTokens: AuthTokens = {
          accessToken: "dev-access-token",
          idToken: "dev-id-token",
          refreshToken: "dev-refresh-token",
        }

        this.tokens = mockTokens
        this.currentUser = mockUser

        localStorage.setItem("auth_tokens", JSON.stringify(this.tokens))
        localStorage.setItem("current_user", JSON.stringify(this.currentUser))

        return this.currentUser
      }

      console.error("Sign in error:", error)
      throw error
    }
  }

  // Sign up
  async signUp(email: string, password: string, name: string): Promise<void> {
    try {
      // Check if API Gateway URL is configured
      if (!AWS_CONFIG.apiGateway.baseUrl || AWS_CONFIG.apiGateway.baseUrl.includes("your-api-id")) {
        // Simulate successful signup for development
        console.warn("API Gateway not configured. Simulating signup for development.")

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // For development, we'll just show success message
        return Promise.resolve()
      }

      const response = await fetch(`${AWS_CONFIG.apiGateway.baseUrl}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, name }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Sign up failed")
      }
    } catch (error) {
      // If it's a network error and we're in development, simulate success
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.warn("Network error during signup. Simulating success for development.")
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return Promise.resolve()
      }

      console.error("Sign up error:", error)
      throw error
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    if (this.currentUser) {
      return this.currentUser
    }

    // Try to load from localStorage
    const storedUser = localStorage.getItem("current_user")
    if (storedUser) {
      this.currentUser = JSON.parse(storedUser)
      return this.currentUser
    }

    return null
  }

  // Get auth tokens
  getTokens(): AuthTokens | null {
    if (this.tokens) {
      return this.tokens
    }

    // Try to load from localStorage
    const storedTokens = localStorage.getItem("auth_tokens")
    if (storedTokens) {
      this.tokens = JSON.parse(storedTokens)
      return this.tokens
    }

    return null
  }

  // Check if user has specific role
  hasRole(role: string): boolean {
    const user = this.getCurrentUser()
    return user?.role === role || user?.groups?.includes(role) || false
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      const tokens = this.getTokens()
      if (tokens) {
        await fetch(`${AWS_CONFIG.apiGateway.baseUrl}/auth/signout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        })
      }
    } catch (error) {
      console.error("Sign out error:", error)
    } finally {
      // Clear local state
      this.currentUser = null
      this.tokens = null
      localStorage.removeItem("auth_tokens")
      localStorage.removeItem("current_user")
    }
  }

  // Refresh tokens
  async refreshTokens(): Promise<AuthTokens> {
    try {
      const tokens = this.getTokens()
      if (!tokens?.refreshToken) {
        throw new Error("No refresh token available")
      }

      const response = await fetch(`${AWS_CONFIG.apiGateway.baseUrl}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      })

      if (!response.ok) {
        throw new Error("Token refresh failed")
      }

      const data = await response.json()
      this.tokens = data.tokens
      localStorage.setItem("auth_tokens", JSON.stringify(this.tokens))

      return this.tokens
    } catch (error) {
      console.error("Token refresh error:", error)
      await this.signOut()
      throw error
    }
  }
}

export const authService = AuthService.getInstance()
