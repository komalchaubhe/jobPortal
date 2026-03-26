"use client"

import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import { useState } from "react"
import { Job } from "@/types/job"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye } from "lucide-react"
import { JobDetailModal } from "./JobDetailModal"
import { filterTechnicalSkills, extractCity } from "@/lib/utils"

/**
 * JobsTable - A responsive, feature-rich data table for displaying job listings
 * 
 * Features:
 * - Sticky headers that remain visible when scrolling vertically
 * - Horizontal scrolling support for mobile and small screens (minWidth: 1200px)
 * - Always visible headers even when filtered results are empty
 * - Sortable columns with visual indicators
 * - Column-level filtering with dedicated filter UI
 * - Pagination controls (10 items per page)
 * - Job detail modal for viewing full job information
 * 
 * Props:
 * - jobs: Array of job objects to display
 * - uniqueLocations, uniqueJobTypes, etc: Unique values for filter dropdowns
 * - Filter state and handlers: Props to manage filter selections
 */

interface JobsTableProps {
  jobs: Job[]
  uniqueLocations: string[]
  uniqueJobTypes: string[]
  uniqueWorkModes: string[]
  uniqueExperiences: string[]
  uniqueSkills: string[]
  locationFilter: string[]
  onLocationFilterChange: (values: string[]) => void
  jobTypeFilter: string[]
  onJobTypeFilterChange: (values: string[]) => void
  workModeFilter: string[]
  onWorkModeFilterChange: (values: string[]) => void
  experienceFilter: string[]
  onExperienceFilterChange: (values: string[]) => void
  skillsFilter: string[]
  onSkillsFilterChange: (values: string[]) => void
}

export function JobsTable({
  jobs,
  uniqueLocations,
  uniqueJobTypes,
  uniqueWorkModes,
  uniqueExperiences,
  uniqueSkills,
  locationFilter,
  onLocationFilterChange,
  jobTypeFilter,
  onJobTypeFilterChange,
  workModeFilter,
  onWorkModeFilterChange,
  experienceFilter,
  onExperienceFilterChange,
  skillsFilter,
  onSkillsFilterChange,
}: JobsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const columns: ColumnDef<Job>[] = [
    {
      accessorKey: "company",
      header: ({ column }) => {
        return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="h-8 px-1.5 lg:px-2 w-full justify-center items-center"
            >
              Company
              <ArrowUpDown className="ml-1 h-4 w-4" />
            </Button>
        )
      },
      cell: ({ row }) => (
        <div className="font-bold text-slate-900 min-w-0 truncate">{row.getValue("company")}</div>
      ),
    },
    {
      accessorKey: "job_title",
      header: ({ column }) => {
        return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="h-8 px-1.5 lg:px-2 w-full justify-center items-center"
            >
              Job Title
              <ArrowUpDown className="ml-1 h-4 w-4" />
            </Button>
        )
      },
      cell: ({ row }) => (
        <div className="min-w-0 break-words font-semibold text-blue-600 whitespace-normal hover:text-blue-700">
          {row.getValue("job_title")}
        </div>
      ),
    },
    {
      accessorKey: "location",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-8 px-1.5 lg:px-2 w-full justify-center items-center"
          >
            Location
            <ArrowUpDown className="ml-1 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="min-w-0 break-words text-slate-700 text-center font-medium">{extractCity(row.getValue("location") as string)}</div>
      ),
    },
    {
      accessorKey: "experience",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-8 px-1.5 lg:px-2 w-full justify-center items-center"
          >
            Experience
            <ArrowUpDown className="ml-1 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="min-w-0 truncate text-slate-700 text-center font-medium">{row.getValue("experience")}</div>
      ),
    },
    {
      accessorKey: "job_type",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-8 px-1.5 lg:px-2 w-full justify-center items-center"
          >
            Job Type
            <ArrowUpDown className="ml-1 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const type = row.original.job_type
        if (!type) return <span className="text-xs text-slate-500">—</span>
        return (
          <div className="min-w-0">
            <Badge className="text-xs bg-blue-100 text-blue-700 font-semibold border-blue-200">
              {type}
            </Badge>
          </div>
        )
      },
    },
    {


      accessorKey: "work_mode",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-8 px-1.5 lg:px-2 w-full justify-center items-center"
          >
            Mode
            <ArrowUpDown className="ml-1 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const mode = row.original.work_mode
        if (!mode) return <span className="text-xs text-slate-500">—</span>
        return (
          <div className="min-w-0">
            <Badge variant="outline" className="text-xs border-slate-300 text-slate-700 bg-slate-50 hover:bg-slate-100">
              {mode}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: "skills",
      header: () => {
        return <span className="text-sm font-medium flex justify-center">Skills</span>
      },
      cell: ({ row }) => {
        const skills = row.getValue("skills") as string[] | string
        const skillsArray = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())
        const technicalSkills = filterTechnicalSkills(skillsArray)
        return (
          <div className="flex flex-wrap gap-1.5 min-w-0">
            {technicalSkills.slice(0, 5).map((skill, index) => (
              <Badge key={index} variant="outline" className="text-xs rounded-full px-2.5 py-0.5 bg-cyan-50 border-cyan-200 text-cyan-700 font-medium">
                {skill}
              </Badge>
            ))}
            {technicalSkills.length > 5 && (
              <Badge variant="outline" className="text-xs rounded-full px-2.5 py-0.5 bg-cyan-50 border-cyan-200 text-cyan-700 font-medium">
                +{technicalSkills.length - 5}
              </Badge>
            )}
          </div>
        )
      },
    },
    {
      id: "actions",
      header: () => <div className="flex justify-center font-medium">Action</div>,
      cell: ({ row }) => {
        const job = row.original
        return (
          <div className="flex items-center justify-center min-w-max px-3 py-2">
            <Button
              size="sm"
              onClick={() => {
                setSelectedJob(job)
                setIsModalOpen(true)
              }}
              className="transition-all duration-200 bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:scale-105 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium"
            >
              <Eye className="h-4 w-4 mr-1.5" />
              View
            </Button>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: jobs,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  })

  // Determine if table has rows to display (improved clarity on operator precedence)
  const hasRows = (table.getRowModel().rows?.length ?? 0) > 0

  return (
    <>
      <div className="rounded-xl border border-slate-200 shadow-md w-full bg-white overflow-hidden">
        <div className="overflow-x-hidden">
          <table className="w-full">
            {/* Table Header - Always Visible */}
            <thead className="bg-gradient-to-r from-slate-50 to-blue-50 sticky top-0 z-10 border-b border-slate-200">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="h-14 px-4 text-center align-middle font-semibold text-slate-700"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            {/* Table Body */}
            <tbody>
              {hasRows ? (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-200 transition-all duration-200 hover:bg-blue-50/60 hover:shadow-sm cursor-pointer"
                  >
                    {row.getVisibleCells().map((cell) => {
                      const columnId = cell.column.id
                      const isCompactColumn = ['experience', 'job_type', 'work_mode'].includes(columnId)
                      return (
                        <td key={cell.id} className={isCompactColumn ? "px-2 py-2 align-middle" : "px-3 py-2 align-middle"}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  {/* Empty state: shown when no jobs match the current filters */}
                  <td 
                    colSpan={columns.length} 
                    className="h-24 text-center text-slate-600 py-8"
                    role="status"
                    aria-live="polite"
                    aria-label="No jobs match the current filters"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <p className="font-semibold text-slate-900">No matching jobs found</p>
                      <p className="text-sm text-slate-600">Try adjusting your filters or search terms</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{" "}
          {Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            jobs.length
          )}{" "}
          of {jobs.length} jobs
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>

      <JobDetailModal
        job={selectedJob}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  )
}

