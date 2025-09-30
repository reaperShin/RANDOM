import { createClient } from "@/lib/supabase/client"

export interface User {
  id: string
  email: string
  verified: boolean
  created_at?: string
  updated_at?: string
}

export interface AuthResponse {
  user?: User
  error?: string
  requiresVerification?: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupCredentials extends LoginCredentials {
  confirmPassword?: string
}

export interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
}

// Client-side auth utilities
export class AuthClient {
  private supabase = createClient()

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      })

      const data = await response.json()

      if (response.ok) {
        return { user: data.user }
      } else {
        return {
          error: data.error,
          requiresVerification: data.requiresVerification,
        }
      }
    } catch (error) {
      return { error: "Network error occurred" }
    }
  }

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      })

      const data = await response.json()

      if (response.ok) {
        return { user: data.user }
      } else {
        return { error: data.error }
      }
    } catch (error) {
      return { error: "Network error occurred" }
    }
  }

  async logout(): Promise<{ error?: string }> {
    try {
      const { error } = await this.supabase.auth.signOut()
      if (error) {
        return { error: error.message }
      }
      return {}
    } catch (error) {
      return { error: "Logout failed" }
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const {
        data: { user },
        error,
      } = await this.supabase.auth.getUser()
      if (error || !user) return null

      return {
        id: user.id,
        email: user.email || "",
        verified: user.email_confirmed_at !== null,
      }
    } catch (error) {
      return null
    }
  }

  async forgotPassword(email: string): Promise<{ error?: string }> {
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        return { error: data.error }
      }
      return {}
    } catch (error) {
      return { error: "Network error occurred" }
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<{ error?: string }> {
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: newPassword }),
      })

      const data = await response.json()

      if (!response.ok) {
        return { error: data.error }
      }
      return {}
    } catch (error) {
      return { error: "Network error occurred" }
    }
  }
}

// Navigation utilities
export const navigateToLogin = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/login"
  }
}

export const navigateToDashboard = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/dashboard"
  }
}

export const navigateToSignup = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/signup"
  }
}

// Validation utilities
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long")
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter")
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter")
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number")
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

export const validateSignupForm = (credentials: SignupCredentials): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!validateEmail(credentials.email)) {
    errors.push("Please enter a valid email address")
  }

  const passwordValidation = validatePassword(credentials.password)
  if (!passwordValidation.isValid) {
    errors.push(...passwordValidation.errors)
  }

  if (credentials.confirmPassword && credentials.password !== credentials.confirmPassword) {
    errors.push("Passwords do not match")
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

// Storage utilities for testing
export const mockLocalStorage = () => {
  const storage: { [key: string]: string } = {}

  return {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => {
      storage[key] = value
    },
    removeItem: (key: string) => {
      delete storage[key]
    },
    clear: () => {
      Object.keys(storage).forEach((key) => delete storage[key])
    },
  }
}

// Auth context helpers
export const createAuthState = (user: User | null = null, loading = false, error: string | null = null): AuthState => ({
  user,
  loading,
  error,
})

export default AuthClient
