"use client"

import { Frown, Search } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  hasFilters: boolean
  onClearFilters: () => void
}

export function EmptyState({ hasFilters, onClearFilters }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="rounded-full bg-blue-100 p-4 mb-4">
        {hasFilters ? (
          <Search className="h-12 w-12 text-slate-600" />
        ) : (
          <Frown className="h-12 w-12 text-slate-600" />
        )}
      </div>
      
      <h3 className="text-2xl font-bold text-slate-900 mb-2">
        {hasFilters ? "No jobs found" : "No jobs available"}
      </h3>
      
      <p className="text-slate-600 text-center max-w-md mb-6 leading-relaxed">
        {hasFilters
          ? "Try adjusting your filters or search criteria to find more opportunities."
          : "Sorry, there are no job listings available at the moment. Please check back later."}
      </p>

      {hasFilters && (
        <Button
          onClick={onClearFilters}
          className="gap-2 bg-blue-600 text-white hover:bg-blue-700 font-semibold shadow-md hover:shadow-lg"
        >
          <Search className="h-4 w-4" />
          Clear Filters
        </Button>
      )}
    </div>
  )
}
