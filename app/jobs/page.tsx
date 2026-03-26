"use client"

import { useState, useEffect, useCallback } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { JobsTable } from "@/components/jobs/JobsTable"
import { JobsCardView } from "@/components/jobs/JobsCardView"
import { MainFilter } from "@/components/jobs/MainFilter"
import { ActiveFilterChips } from "@/components/jobs/ActiveFilterChips"
import { EmptyState } from "@/components/jobs/EmptyState"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Search, LayoutGrid, Table2, Download } from "lucide-react"
import { Job } from "@/types/job"
import { motion } from "framer-motion"
import { parseLocations, generateYearOptions, yearMatchesRange } from "@/lib/utils"
import genAiJobsData from "@/gen_ai_jobs.json"

type ViewMode = "table" | "card"

// Transform GenAI job posts to Job type with proper error handling
function transformJobPosts(): Job[] {
  const jobs: Job[] = []

  try {
    if (!genAiJobsData?.jobPosts || !Array.isArray(genAiJobsData.jobPosts)) {
      console.warn("genAiJobsData is invalid or empty")
      return jobs
    }

    // Transform each job post with fallbacks
    genAiJobsData.jobPosts.forEach((jobPost: any, index: number) => {
      try {
        const job: Job = {
          id: jobPost.id || index + 1,
          company: jobPost.company?.trim() || "GenAI Company",
          job_title: jobPost.job_title?.trim() || "GenAI Position",
          location: jobPost.location?.trim() || "Remote",
          locations: parseLocations(jobPost.locations ?? jobPost.location),
          experience: jobPost.experience?.trim() || "Not specified",
          job_type: jobPost.job_type?.trim() || "Full-time",
          work_mode: jobPost.work_mode?.trim() || "Remote",
          skills: Array.isArray(jobPost.skills)
            ? jobPost.skills
            : typeof jobPost.skills === "string"
              ? [jobPost.skills]
              : [],
          responsibility: jobPost.responsibility?.trim() || "Job details available upon inquiry",
          source_url: jobPost.source_url?.trim() || "",
          created_at: jobPost.created_at || new Date().toISOString(),
        }
        jobs.push(job)
      } catch (err) {
        console.error(`Failed to transform job at index ${index}:`, err)
        // Skip malformed entries instead of breaking
      }
    })
  } catch (error) {
    console.error("Error transforming job posts:", error)
  }

  return jobs
}

// FIX: Cache transformation result to prevent double function execution (performance optimization)
const TRANSFORMED_JOBS = transformJobPosts()

// JSON data loaded with transformed jobs
const DUMMY_JOBS: Job[] = TRANSFORMED_JOBS.length > 0 ? TRANSFORMED_JOBS : [
  {
    id: 1,
    company: "Fallback Company",
    job_title: "Position",
    location: "Remote",
    experience: "Not specified",
    job_type: "Full-time",
    work_mode: "Remote",
    skills: [],
    responsibility: "Job details loading...",
    source_url: "https://genai-jobs.portal.com",
    created_at: new Date().toISOString(),
  },
]

// Helper function to parse array from URL params (handles multiple params: ?location=Remote&location=Bangalore)
function parseArrayParam(searchParams: URLSearchParams, key: string): string[] {
  const values = searchParams.getAll(key)
  return values.filter((v) => v && v !== "" && v !== "all-types" && v !== "all-modes")
}

// Helper function to serialize array to URL params
function serializeArrayParam(params: URLSearchParams, key: string, values: string[]): void {
  // Remove existing params for this key
  params.delete(key)
  // Add each value as a separate param
  values.forEach((value) => {
    if (value) params.append(key, value)
  })
}

// Helper functions to extract unique values from jobs
function getUniqueLocations(jobs: Job[]): string[] {
  const allLocations = jobs.flatMap((job) => job.locations || [])

  // Dedupe case-insensitively
  const seen = new Set<string>()
  const uniqueLocations: string[] = []
  allLocations.forEach((loc) => {
    const lower = loc.toLowerCase()
    if (!seen.has(lower)) {
      seen.add(lower)
      uniqueLocations.push(loc)
    }
  })

  // Sort alphabetically
  uniqueLocations.sort()

  // Move "Remote" to the top if it exists
  const remoteIndex = uniqueLocations.findIndex((loc) => loc.toLowerCase() === "remote")
  if (remoteIndex > -1) {
    const remote = uniqueLocations[remoteIndex]
    uniqueLocations.splice(remoteIndex, 1)
    uniqueLocations.unshift(remote)
  }

  return uniqueLocations
}

function getUniqueJobTypes(jobs: Job[]): string[] {
  const types = jobs
    .map((job) => job.job_type)
    .filter((type): type is string => Boolean(type))
  return Array.from(new Set(types)).sort()
}

function getUniqueWorkModes(jobs: Job[]): string[] {
  const modes = jobs
    .map((job) => job.work_mode)
    .filter((mode): mode is string => Boolean(mode))
  return Array.from(new Set(modes)).sort()
}

function getUniqueExperiences(jobs: Job[]): string[] {
  // Return individual years from 0 to 20
  return generateYearOptions().map((year) => `${year} Year${year === 1 ? "" : "s"}`)
}

function getUniqueSkills(jobs: Job[]): string[] {
  const allSkills = jobs.flatMap((job) => {
    if (Array.isArray(job.skills)) {
      return job.skills
    }
    return job.skills.split(",").map((s) => s.trim())
  })
  return Array.from(new Set(allSkills)).sort()
}

export default function JobsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("table")
  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [locationFilter, setLocationFilter] = useState<string[]>(() => parseArrayParam(searchParams, "location"))
  const [skillsFilter, setSkillsFilter] = useState<string[]>(() => parseArrayParam(searchParams, "skills"))
  const [experienceFilter, setExperienceFilter] = useState<string[]>(() => parseArrayParam(searchParams, "experience"))
  const [responsibility, setResponsibility] = useState(searchParams.get("responsibility") || "")
  const [jobTypeFilter, setJobTypeFilter] = useState<string[]>(() => parseArrayParam(searchParams, "jobType"))
  const [workModeFilter, setWorkModeFilter] = useState<string[]>(() => parseArrayParam(searchParams, "workMode"))
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"))
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const fetchJobs = useCallback(() => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      serializeArrayParam(params, "location", locationFilter)
      serializeArrayParam(params, "skills", skillsFilter)
      serializeArrayParam(params, "experience", experienceFilter)
      if (responsibility) params.set("responsibility", responsibility)
      serializeArrayParam(params, "jobType", jobTypeFilter)
      serializeArrayParam(params, "workMode", workModeFilter)
      params.set("page", page.toString())

      const searchLower = search.toLowerCase()
      const responsibilityLower = responsibility.toLowerCase()

      let filtered = DUMMY_JOBS.filter((job) => {
        const skillsArray = Array.isArray(job.skills)
          ? job.skills
          : job.skills.split(",").map((s) => s.trim())
        const skillsText = skillsArray.join(", ").toLowerCase()

        const matchesSearch =
          !searchLower ||
          job.company.toLowerCase().includes(searchLower) ||
          job.job_title.toLowerCase().includes(searchLower) ||
          String(job.responsibility || "")
            .toLowerCase()
            .includes(searchLower)

        // Normalize filter values to lowercase and trim for exact matching
        const normalizedFilterLocations = locationFilter.map((loc) => loc.toLowerCase().trim())
        // Normalize job locations to lowercase and trim for case-insensitive exact matching
        const normalizedJobLocations = (job.locations || []).map((loc) => loc.toLowerCase().trim())
        const matchesLocation =
          !locationFilter.length ||
          normalizedFilterLocations.some((filterLoc) =>
            normalizedJobLocations.some((jobLoc) => jobLoc === filterLoc)
          )

        const matchesSkills =
          !skillsFilter.length ||
          skillsFilter.some((skill) =>
            skillsArray.some((s) => s.toLowerCase().includes(skill.toLowerCase()))
          )

        const matchesExperience =
          !experienceFilter.length ||
          experienceFilter.some((selectedExp) => {
            // Extract the year number from "5 Years" format
            const yearMatch = selectedExp.match(/^(\d+)\s*Years?$/)
            if (yearMatch) {
              const selectedYear = parseInt(yearMatch[1], 10)
              return yearMatchesRange(selectedYear, job.experience)
            }
            return false
          })

        const matchesResponsibility =
          !responsibilityLower ||
          String(job.responsibility || "")
            .toLowerCase()
            .includes(responsibilityLower)

        const matchesJobType =
          !jobTypeFilter.length ||
          (job.job_type && jobTypeFilter.includes(job.job_type))

        const matchesWorkMode =
          !workModeFilter.length ||
          (job.work_mode && workModeFilter.includes(job.work_mode))

        return (
          matchesSearch &&
          matchesLocation &&
          matchesSkills &&
          matchesExperience &&
          matchesResponsibility &&
          matchesJobType &&
          matchesWorkMode
        )
      })

      setJobs(filtered)
      setTotal(filtered.length)
      setTotalPages(1)

      // Update URL without navigation (keeps filters in the address bar)
      router.replace(`/jobs?${params.toString()}`, { scroll: false })
    } finally {
      setLoading(false)
    }
  }, [
    search,
    locationFilter,
    skillsFilter,
    experienceFilter,
    responsibility,
    jobTypeFilter,
    workModeFilter,
    page,
    router,
  ])

  const handleSearch = useCallback(() => {
    setPage(1)
    fetchJobs()
  }, [fetchJobs])

  // Register search function for nav bar
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).triggerJobsSearch = handleSearch
    }
    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).triggerJobsSearch
      }
    }
  }, [handleSearch])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const handleDownloadExcel = () => {
    window.open("/api/jobs/export", "_blank")
  }

  // Calculate unique values for filters
  const uniqueLocations = getUniqueLocations(DUMMY_JOBS)
  const uniqueJobTypes = getUniqueJobTypes(DUMMY_JOBS)
  const uniqueWorkModes = getUniqueWorkModes(DUMMY_JOBS)
  const uniqueExperiences = getUniqueExperiences(DUMMY_JOBS)
  const uniqueSkills = getUniqueSkills(DUMMY_JOBS)

  // Filter change handlers that trigger search
  const handleLocationFilterChange = useCallback(
    (values: string[]) => {
      setLocationFilter(values)
      setPage(1)
    },
    []
  )

  const handleJobTypeFilterChange = useCallback(
    (values: string[]) => {
      setJobTypeFilter(values)
      setPage(1)
    },
    []
  )

  const handleWorkModeFilterChange = useCallback(
    (values: string[]) => {
      setWorkModeFilter(values)
      setPage(1)
    },
    []
  )

  const handleExperienceFilterChange = useCallback(
    (values: string[]) => {
      setExperienceFilter(values)
      setPage(1)
    },
    []
  )

  const handleSkillsFilterChange = useCallback(
    (values: string[]) => {
      setSkillsFilter(values)
      setPage(1)
    },
    []
  )

  // Clear all filters
  const handleClearAllFilters = useCallback(() => {
    setLocationFilter([])
    setJobTypeFilter([])
    setWorkModeFilter([])
    setExperienceFilter([])
    setSkillsFilter([])
    setSearch("")
    setPage(1)
  }, [])

  if (loading && jobs.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#4F46E5] to-[#FB7185] bg-clip-text text-transparent">
            Job Listings
          </h1>
          <p className="text-sm text-[#6B7280]">
            Search and filter all available job opportunities.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white/80 backdrop-blur-sm p-4 md:p-6 shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#6B7280]" />
            <Input
              type="text"
              placeholder="Search jobs, companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10 border-[#E5E7EB]"
            />
          </div>
        </div>

        {total > 0 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-[#6B7280]">
              Found {total} job{total !== 1 ? "s" : ""}
            </div>
            <MainFilter
              locations={uniqueLocations}
              jobTypes={uniqueJobTypes}
              workModes={uniqueWorkModes}
              experiences={uniqueExperiences}
              skills={uniqueSkills}
              selectedLocations={locationFilter}
              selectedJobTypes={jobTypeFilter}
              selectedWorkModes={workModeFilter}
              selectedExperiences={experienceFilter}
              selectedSkills={skillsFilter}
              onLocationsChange={handleLocationFilterChange}
              onJobTypesChange={handleJobTypeFilterChange}
              onWorkModesChange={handleWorkModeFilterChange}
              onExperiencesChange={handleExperienceFilterChange}
              onSkillsChange={handleSkillsFilterChange}
            />
          </div>
        )}

        {/* Active Filter Chips */}
        {(locationFilter.length > 0 ||
          jobTypeFilter.length > 0 ||
          workModeFilter.length > 0 ||
          experienceFilter.length > 0 ||
          skillsFilter.length > 0) && (
            <ActiveFilterChips
              locationFilters={locationFilter}
              jobTypeFilters={jobTypeFilter}
              workModeFilters={workModeFilter}
              experienceFilters={experienceFilter}
              skillsFilters={skillsFilter}
              onRemoveLocation={(value) =>
                handleLocationFilterChange(locationFilter.filter((v) => v !== value))
              }
              onRemoveJobType={(value) =>
                handleJobTypeFilterChange(jobTypeFilter.filter((v) => v !== value))
              }
              onRemoveWorkMode={(value) =>
                handleWorkModeFilterChange(workModeFilter.filter((v) => v !== value))
              }
              onRemoveExperience={(value) =>
                handleExperienceFilterChange(experienceFilter.filter((v) => v !== value))
              }
              onRemoveSkills={(value) =>
                handleSkillsFilterChange(skillsFilter.filter((v) => v !== value))
              }
              onClearAll={handleClearAllFilters}
            />
          )}

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-64 w-full" />
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            hasFilters={
              locationFilter.length > 0 ||
              jobTypeFilter.length > 0 ||
              workModeFilter.length > 0 ||
              experienceFilter.length > 0 ||
              skillsFilter.length > 0
            }
            onClearFilters={handleClearAllFilters}
          />
        ) : (
          <>
            {viewMode === "table" ? (
              <JobsTable
                jobs={jobs}
                uniqueLocations={uniqueLocations}
                uniqueJobTypes={uniqueJobTypes}
                uniqueWorkModes={uniqueWorkModes}
                uniqueExperiences={uniqueExperiences}
                uniqueSkills={uniqueSkills}
                locationFilter={locationFilter}
                onLocationFilterChange={handleLocationFilterChange}
                jobTypeFilter={jobTypeFilter}
                onJobTypeFilterChange={handleJobTypeFilterChange}
                workModeFilter={workModeFilter}
                onWorkModeFilterChange={handleWorkModeFilterChange}
                experienceFilter={experienceFilter}
                onExperienceFilterChange={handleExperienceFilterChange}
                skillsFilter={skillsFilter}
                onSkillsFilterChange={handleSkillsFilterChange}
              />
            ) : (
              <JobsCardView jobs={jobs} />
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}

