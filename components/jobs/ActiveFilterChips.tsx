"use client"

import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { FILTER_PREFIX_LABELS } from "@/constants/filterLabels"

interface ActiveFilterChipsProps {
  locationFilters: string[]
  jobTypeFilters: string[]
  workModeFilters: string[]
  experienceFilters: string[]
  skillsFilters: string[]
  onRemoveLocation: (value: string) => void
  onRemoveJobType: (value: string) => void
  onRemoveWorkMode: (value: string) => void
  onRemoveExperience: (value: string) => void
  onRemoveSkills: (value: string) => void
  onClearAll: () => void
}

export function ActiveFilterChips({
  locationFilters,
  jobTypeFilters,
  workModeFilters,
  experienceFilters,
  skillsFilters,
  onRemoveLocation,
  onRemoveJobType,
  onRemoveWorkMode,
  onRemoveExperience,
  onRemoveSkills,
  onClearAll,
}: ActiveFilterChipsProps) {
  // Build array of all active filters with their metadata for display
  const allFilters = [
    ...locationFilters.map((v) => ({ value: v, label: `${FILTER_PREFIX_LABELS.LOCATION} ${v}`, remove: onRemoveLocation })),
    ...jobTypeFilters.map((v) => ({ value: v, label: `${FILTER_PREFIX_LABELS.JOB_TYPE} ${v}`, remove: onRemoveJobType })),
    ...workModeFilters.map((v) => ({ value: v, label: `${FILTER_PREFIX_LABELS.WORK_MODE} ${v}`, remove: onRemoveWorkMode })),
    ...experienceFilters.map((v) => ({ value: v, label: `${FILTER_PREFIX_LABELS.EXPERIENCE} ${v}`, remove: onRemoveExperience })),
    ...skillsFilters.map((v) => ({ value: v, label: `${FILTER_PREFIX_LABELS.SKILLS} ${v}`, remove: onRemoveSkills })),
  ]

  if (allFilters.length === 0) return null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">Active Filters:</p>
        <button
          onClick={onClearAll}
          className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold transition-colors"
        >
          Clear All
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {allFilters.map((filter) => (
          <Badge
            key={filter.label}
            className="gap-1.5 px-3 py-1.5 cursor-pointer hover:from-blue-200 hover:to-cyan-200 transition-all bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 font-medium shadow-sm hover:shadow-md"
          >
            <span>{filter.label}</span>
            <button
              onClick={() => filter.remove(filter.value)}
              className="ml-1 hover:scale-125 transition-transform"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  )
}
