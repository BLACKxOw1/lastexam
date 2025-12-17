"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Header } from "@/components/header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Clipboard, Users, User, Lock } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

interface Group {
  _id: string
  name: string
  password: string
  owner: {
    _id: string
    name: string
    username: string
  }
  members: any[]
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [groupPassword, setGroupPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loadingGroups, setLoadingGroups] = useState(true)

  useEffect(() => {
    console.log("[v0] Dashboard mounted, user:", user)
    if (user) {
      fetchGroups()
    }
  }, [user])

  const fetchGroups = async () => {
    try {
      setLoadingGroups(true)
      console.log("[v0] Fetching groups...")
      const response = await api.get("/groups")
      console.log("[v0] Groups fetched:", response.data)
      setGroups(response.data)
    } catch (err: any) {
      console.error("[v0] Failed to fetch groups:", err)
    } finally {
      setLoadingGroups(false)
    }
  }

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!groupPassword.trim()) {
      setError("Please enter a group password")
      return
    }

    setLoading(true)
    try {
      console.log("[v0] Attempting to join group with password")
      await api.post("/groups/join", { password: groupPassword })
      console.log("[v0] Successfully joined group")
      setSuccess("Successfully joined the group!")
      setGroupPassword("")
      await fetchGroups()
    } catch (err: any) {
      console.error("[v0] Join group error:", err)
      setError(err.response?.data?.message || "Failed to join group. Please check the password.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="mb-8">
              <h2 className="text-4xl font-bold text-white mb-2">Welcome, {user?.name}! 👋</h2>
              <p className="text-indigo-100 text-lg">Manage your shopping lists and collaborate with groups</p>
            </div>

            <Card className="mb-6 p-8 bg-white shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="h-6 w-6 text-gray-600" />
                <h3 className="text-2xl font-bold text-gray-900">Join a Group</h3>
              </div>
              <p className="text-gray-600 mb-6">Have a group password? Enter it below to join a group.</p>

              <form onSubmit={handleJoinGroup} className="flex gap-3">
                <Input
                  type="text"
                  value={groupPassword}
                  onChange={(e) => setGroupPassword(e.target.value)}
                  placeholder="Enter group password"
                  className="flex-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium px-8"
                >
                  {loading ? "Joining..." : "Join Group"}
                </Button>
              </form>

              {error && <div className="mt-4 text-red-600 text-sm bg-red-50 p-3 rounded">{error}</div>}
              {success && <div className="mt-4 text-green-600 text-sm bg-green-50 p-3 rounded">{success}</div>}
            </Card>

            <Card className="p-8 bg-white shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Clipboard className="h-6 w-6 text-gray-600" />
                  <h3 className="text-2xl font-bold text-gray-900">My Groups ({groups.length})</h3>
                </div>
                <Link href="/groups">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium">Manage Groups</Button>
                </Link>
              </div>

              {loadingGroups ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                </div>
              ) : groups.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-lg">You haven't joined any groups yet.</p>
                  <p className="text-sm mt-2">Join a group using a password or create your own!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groups.map((group) => (
                    <Link key={group._id} href={`/groups/${group._id}`}>
                      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                        <div className="flex items-start justify-between mb-4">
                          <h4 className="text-xl font-semibold text-indigo-600">{group.name}</h4>
                          {group.owner._id === user?._id && (
                            <span className="bg-green-600 text-white text-xs font-medium px-3 py-1 rounded">Owner</span>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-gray-600">
                            <User className="h-4 w-4" />
                            <span className="text-sm">Owner: {group.owner.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Users className="h-4 w-4" />
                            <span className="text-sm">Members: {group.members?.length || 0}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
