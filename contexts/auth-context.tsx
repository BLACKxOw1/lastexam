"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"

interface User {
  _id: string
  name: string
  username: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (name: string, username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    const savedUser = localStorage.getItem("user")

    console.log("[v0] Checking saved auth:", { hasToken: !!token, hasSavedUser: !!savedUser })

    if (token && savedUser) {
      const userData = JSON.parse(savedUser)
      setUser(userData)
      console.log("[v0] User restored from localStorage:", userData)
    }
    setLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    console.log("[v0] Login attempt:", { username })
    try {
      const response = await api.post("/auth", { username, password })
      console.log("[v0] Login response:", response.data)

      const { token, _id, name, username: returnedUsername } = response.data

      const userData = {
        _id,
        name,
        username: returnedUsername,
      }

      if (!token) {
        console.error("[v0] No token in response")
        throw new Error("No token received from server")
      }

      localStorage.setItem("token", token)
      localStorage.setItem("user", JSON.stringify(userData))
      setUser(userData)
      console.log("[v0] Login successful, user set:", userData)
      router.push("/dashboard")
    } catch (error: any) {
      console.error("[v0] Login error:", error.response?.data || error.message)
      throw error
    }
  }

  const register = async (name: string, username: string, password: string) => {
    console.log("[v0] Register attempt:", { name, username })
    try {
      const response = await api.post("/users", { name, username, password })
      console.log("[v0] Register response:", response.data)

      await login(username, password)
    } catch (error: any) {
      console.error("[v0] Register error:", error.response?.data || error.message)
      throw error
    }
  }

  const logout = () => {
    console.log("[v0] Logging out")
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    router.push("/login")
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
