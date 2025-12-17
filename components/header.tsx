"use client"

import { ShoppingCart, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

export function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-gray-400" />
            <h1 className="text-2xl font-semibold text-indigo-600">Shopping List</h1>
          </Link>

          <div className="flex items-center gap-8">
            <nav className="flex items-center gap-6">
              <Link href="/dashboard" className="text-gray-700 hover:text-indigo-700 font-medium">
                Dashboard
              </Link>
              <Link href="/groups" className="text-gray-700 hover:text-indigo-700 font-medium">
                Groups
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-600" />
                <span className="text-gray-700 font-medium">{user?.name || "User"}</span>
              </div>
              <Button onClick={logout} variant="secondary" className="bg-gray-500 hover:bg-gray-600 text-white">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
