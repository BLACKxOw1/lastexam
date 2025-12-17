"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Header } from "@/components/header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Clipboard, Users, User, Search } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

interface Group {
  id: string
  name: string
  password: string
  owner: {
    id: string
    name: string
    username: string
  }
  members: any[]
}

export default function GroupsPage() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [filteredGroups, setFilteredGroups] = useState<Group[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newGroupName, setNewGroupName] = useState("")
  const [newGroupPassword, setNewGroupPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [loadingGroups, setLoadingGroups] = useState(true)

  useEffect(() => {
    fetchGroups()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        const filtered = groups.filter((group) => group.name.toLowerCase().includes(searchQuery.toLowerCase()))
        setFilteredGroups(filtered)
      } else {
        setFilteredGroups(groups)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, groups])

  const fetchGroups = async () => {
    try {
      setLoadingGroups(true)
      const response = await api.get("/groups")
      setGroups(response.data)
      setFilteredGroups(response.data)
    } catch (err: any) {
      console.error("Failed to fetch groups:", err)
    } finally {
      setLoadingGroups(false)
    }
  }

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (newGroupName.length < 2) {
      setError("Group name must be at least 2 characters")
      return
    }
    if (newGroupPassword.length < 4) {
      setError("Group password must be at least 4 characters")
      return
    }

    setLoading(true)
    try {
      await api.post("/groups", { name: newGroupName, password: newGroupPassword })
      setNewGroupName("")
      setNewGroupPassword("")
      setShowCreateForm(false)
      await fetchGroups()
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create group")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteGroup = async (groupId: string) => {
    if (!confirm("Are you sure you want to delete this group?")) return

    try {
      await api.delete(`/groups/${groupId}`)
      await fetchGroups()
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete group")
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="mb-8">
              <h2 className="text-4xl font-bold text-white mb-2">My Groups</h2>
              <p className="text-indigo-100 text-lg">Create and manage your shopping list groups</p>
            </div>

            <Card className="mb-6 p-6 bg-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clipboard className="h-6 w-6 text-gray-600" />
                  <h3 className="text-2xl font-bold text-gray-900">Groups</h3>
                </div>
                <Button
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6"
                >
                  {showCreateForm ? "Cancel" : "+ Create Group"}
                </Button>
              </div>
            </Card>

            {showCreateForm && (
              <Card className="mb-6 p-6 bg-white shadow-lg">
                <form onSubmit={handleCreateGroup} className="space-y-4">
                  <div>
                    <label htmlFor="groupName" className="block text-sm font-medium text-gray-900 mb-2">
                      Group Name
                    </label>
                    <Input
                      id="groupName"
                      type="text"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      placeholder="Enter group name"
                      className="border-gray-300"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="groupPassword" className="block text-sm font-medium text-gray-900 mb-2">
                      Group Password
                    </label>
                    <Input
                      id="groupPassword"
                      type="text"
                      value={newGroupPassword}
                      onChange={(e) => setNewGroupPassword(e.target.value)}
                      placeholder="Enter password of you new group"
                      className="border-gray-300"
                      required
                    />
                  </div>

                  {error && <div className="text-red-600 text-sm bg-red-50 p-3 rounded">{error}</div>}

                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white font-medium"
                  >
                    {loading ? "Creating..." : "Create Group"}
                  </Button>
                </form>
              </Card>
            )}

            <Card className="mb-6 p-6 bg-white shadow-lg">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-500" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search groups..."
                  className="pl-10 border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
            </Card>

            <Card className="p-8 bg-white shadow-lg">
              {loadingGroups ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                </div>
              ) : filteredGroups.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-lg">
                    {searchQuery ? "No groups found matching your search." : "You haven't joined any groups yet."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGroups.map((group) => (
                    
                    <div key={group.id} className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">                      
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="text-xl font-semibold text-indigo-600">{group.name}</h4>
                        {/* {group.owner?.id === user?.id && (
                          <span key={group.owner?.id || user.id} className="bg-green-600 text-white text-xs font-medium px-3 py-1 rounded">Owner</span>
                        )} */}
                      </div>

                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-gray-600">
                          <User className="h-4 w-4" />
                          <span className="text-sm">Owner: {group.owner.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users className="h-4 w-4" />
                          <span className="text-sm">Members: {group.members?.length || 0}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link href={`/groups/${group.id}`} className="flex-1">
                          <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium">
                            View Details
                          </Button>
                        </Link>
                        {group.owner?.id === user?.id && (
                          
                          <Button
                            onClick={() => handleDeleteGroup(group.id)}
                            variant="destructive"
                            className="bg-red-600 hover:bg-red-700 text-white font-medium"
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>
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
