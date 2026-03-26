"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Home, Briefcase } from "lucide-react"
import { cn } from "@/lib/utils"

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-lg shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Job Portal</span>
          </Link>
          <div className="flex gap-1">
            <Link href="/">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "gap-2 rounded-lg transition-all",
                  pathname === "/"
                    ? "bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:shadow-lg"
                    : "text-slate-700 hover:bg-slate-100"
                )}
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>
            <Link href="/jobs">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "gap-2 rounded-lg transition-all",
                  pathname === "/jobs"
                    ? "bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:shadow-lg"
                    : "text-slate-700 hover:bg-slate-100"
                )}
              >
                <Briefcase className="h-4 w-4" />
                <span className="hidden sm:inline">Jobs</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

