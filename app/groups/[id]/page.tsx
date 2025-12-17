"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Users, User, Search, ArrowLeft } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"

interface Member {
  id: string
  name: string
  username: string
}

interface Group {
  id: string
  name: string
  password: string
  owner: Member
  members: Member[]
}

interface SearchResult {
  id: string
  name: string
  username: string
}

export default function GroupDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [group, setGroup] = useState<Group | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (params.id) {
      fetchGroupDetails()
    }
  }, [params.id])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        searchUsers()
      } else {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const fetchGroupDetails = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/groups/${params.id}`)
      setGroup(response.data)
    } catch (err: any) {
      setError("Failed to load group details")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const searchUsers = async () => {
    try {
      setSearching(true)
      const response = await api.get(`/users/search?q=${searchQuery}`)
      const filtered = response.data.filter(
        (u: SearchResult) => !group?.members.some((m) => m.id === u.id) && u.id !== group?.owner.id,
      )
      setSearchResults(filtered)
    } catch (err: any) {
      console.error("Search failed:", err)
    } finally {
      setSearching(false)
    }
  }

  const handleAddMember = async (userId: string) => {
    try {
      await api.post(`/groups/${params.id}/members`, { userId })
      await fetchGroupDetails()
      setSearchQuery("")
      setSearchResults([])
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to add member")
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return

    try {
      await api.delete(`/groups/${params.id}/members/${memberId}`)
      await fetchGroupDetails()
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to remove member")
    }
  }

  const handleLeaveGroup = async () => {
    if (!confirm("Are you sure you want to leave this group?")) return

    try {
      await api.post("/groups/leave", { groupId: params.id })
      router.push("/groups")
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to leave group")
    }
  }

  const handleDeleteGroup = async () => {
    if (!confirm("Are you sure you want to delete this group? This action cannot be undone.")) return

    try {
      await api.delete(`/groups/${params.id}`)
      router.push("/groups")
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete group")
    }
  }

  const isOwner = group?.owner.id === user?._id

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </ProtectedRoute>
    )
  }

  if (error || !group) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600">
          <Card className="p-8 text-center">
            <p className="text-red-600 mb-4">{error || "Group not found"}</p>
            <Link href="/groups">
              <Button>Back to Groups</Button>
            </Link>
          </Card>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <Link
            href="/groups"
            className="inline-flex items-center gap-2 text-white hover:text-indigo-100 mb-8 font-medium"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Groups
          </Link>

          <Card className="p-8 bg-white shadow-lg mb-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-3xl font-bold text-indigo-600 mb-2">{group.name}</h2>
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="h-4 w-4" />
                  <span className="text-sm">
                    Owner: {group.owner.name} (@{group.owner.username})
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {isOwner && (
                  <span className="bg-green-600 text-white text-sm font-medium px-4 py-2 rounded">Owner</span>
                )}
              </div>
            </div>

            {isOwner && (
              <div className="mt-6">
                <Button
                  onClick={handleDeleteGroup}
                  variant="destructive"
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete Group
                </Button>
              </div>
            )}
          </Card>

          {isOwner && (
            <Card className="p-8 bg-white shadow-lg mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-100 p-2 rounded">
                  <Users className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Add Members</h3>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users by name or username..."
                  className="pl-10 border-gray-300"
                />
              </div>

              {searching && (
                <div className="mt-4 text-center text-gray-500">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto"></div>
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="mt-4 space-y-2">
                  {searchResults.map((result) => (
                    <div
                      key={result.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded hover:bg-gray-50"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{result.name}</p>
                        <p className="text-sm text-gray-500">@{result.username}</p>
                      </div>
                      <Button
                        onClick={() => handleAddMember(result.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                        size="sm"
                      >
                        Add
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                <p className="mt-4 text-center text-gray-500">No users found</p>
              )}
            </Card>
          )}

          <Card className="p-8 bg-white shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <Users className="h-6 w-6 text-gray-600" />
              <h3 className="text-2xl font-bold text-gray-900">Members ({group.members.length})</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.members.map((member) => {
                const isMemberOwner = member.id === group.owner.id
                const isCurrentUser = member.id === user?._id

                return (
                  <div key={member.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{member.name}</p>
                        <p className="text-sm text-gray-500">@{member.username}</p>
                      </div>
                      {isMemberOwner && (
                        <span className="bg-cyan-500 text-white text-xs font-medium px-2 py-1 rounded">Owner</span>
                      )}
                    </div>

                    {isOwner && !isMemberOwner && (
                      <Button
                        onClick={() => handleRemoveMember(member.id)}
                        variant="destructive"
                        className="w-full bg-red-600 hover:bg-red-700 text-white"
                        size="sm"
                      >
                        Remove
                      </Button>
                    )}

                    {!isOwner && isCurrentUser && !isMemberOwner && (
                      <Button
                        onClick={handleLeaveGroup}
                        variant="outline"
                        className="w-full border-red-600 text-red-600 hover:bg-red-50 bg-transparent"
                        size="sm"
                      >
                        Leave Group
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  )
}
