"use client"

import { useState } from "react"
import { Filter, X } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { FILTER_LABELS } from "@/constants/filterLabels"

interface MainFilterProps {
  locations: string[]
  jobTypes: string[]
  workModes: string[]
  experiences: string[]
  skills: string[]
  selectedLocations: string[]
  selectedJobTypes: string[]
  selectedWorkModes: string[]
  selectedExperiences: string[]
  selectedSkills: string[]
  onLocationsChange: (values: string[]) => void
  onJobTypesChange: (values: string[]) => void
  onWorkModesChange: (values: string[]) => void
  onExperiencesChange: (values: string[]) => void
  onSkillsChange: (values: string[]) => void
}

type FilterCategory = "location" | "jobType" | "workMode" | "experience" | "skills"

export function MainFilter({
  locations,
  jobTypes,
  workModes,
  experiences,
  skills,
  selectedLocations,
  selectedJobTypes,
  selectedWorkModes,
  selectedExperiences,
  selectedSkills,
  onLocationsChange,
  onJobTypesChange,
  onWorkModesChange,
  onExperiencesChange,
  onSkillsChange,
}: MainFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("location")

  // Temporary state for filters
  const [tempLocations, setTempLocations] = useState<string[]>(selectedLocations)
  const [tempJobTypes, setTempJobTypes] = useState<string[]>(selectedJobTypes)
  const [tempWorkModes, setTempWorkModes] = useState<string[]>(selectedWorkModes)
  const [tempExperiences, setTempExperiences] = useState<string[]>(selectedExperiences)
  const [tempSkills, setTempSkills] = useState<string[]>(selectedSkills)

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (open) {
      setTempLocations(selectedLocations)
      setTempJobTypes(selectedJobTypes)
      setTempWorkModes(selectedWorkModes)
      setTempExperiences(selectedExperiences)
      setTempSkills(selectedSkills)
      setSearchQuery("")
      setActiveCategory("location")
    }
  }

  // Filter categories with labels from centralized constants
  const filterCategories = [
    { id: "location" as FilterCategory, label: FILTER_LABELS.LOCATION, count: selectedLocations.length },
    { id: "jobType" as FilterCategory, label: FILTER_LABELS.JOB_TYPE, count: selectedJobTypes.length },
    { id: "experience" as FilterCategory, label: FILTER_LABELS.EXPERIENCE, count: selectedExperiences.length },
    { id: "workMode" as FilterCategory, label: FILTER_LABELS.WORK_MODE, count: selectedWorkModes.length },
    { id: "skills" as FilterCategory, label: FILTER_LABELS.SKILLS, count: selectedSkills.length },
  ]

  // Retrieves available options for the currently active filter category
  const getCategoryOptions = () => {
    switch (activeCategory) {
      case "location":
        return locations
      case "jobType":
        return jobTypes
      case "workMode":
        return workModes
      case "experience":
        return experiences
      case "skills":
        return skills
      default:
        // Fallback to prevent undefined returns (defensive programming)
        return []
    }
  }

  // Retrieves temporary selected values for the currently active filter category
  const getTempSelected = () => {
    switch (activeCategory) {
      case "location":
        return tempLocations
      case "jobType":
        return tempJobTypes
      case "workMode":
        return tempWorkModes
      case "experience":
        return tempExperiences
      case "skills":
        return tempSkills
      default:
        // Fallback to prevent undefined returns (defensive programming)
        return []
    }
  }

  const setTempSelected = (values: string[]) => {
    switch (activeCategory) {
      case "location":
        setTempLocations(values)
        break
      case "jobType":
        setTempJobTypes(values)
        break
      case "workMode":
        setTempWorkModes(values)
        break
      case "experience":
        setTempExperiences(values)
        break
      case "skills":
        setTempSkills(values)
        break
    }
  }

  const filteredOptions = getCategoryOptions().filter((option) =>
    option.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const tempSelected = getTempSelected()
  const allFilteredSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((opt) => tempSelected.includes(opt))
  const someFilteredSelected = filteredOptions.some((opt) => tempSelected.includes(opt))

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const newSelected = [...new Set([...tempSelected, ...filteredOptions])]
      setTempSelected(newSelected)
    } else {
      setTempSelected(tempSelected.filter((val) => !filteredOptions.includes(val)))
    }
  }

  const handleOptionToggle = (option: string, checked: boolean) => {
    if (checked) {
      setTempSelected([...tempSelected, option])
    } else {
      setTempSelected(tempSelected.filter((val) => val !== option))
    }
  }

  const handleApply = () => {
    onLocationsChange(tempLocations)
    onJobTypesChange(tempJobTypes)
    onWorkModesChange(tempWorkModes)
    onExperiencesChange(tempExperiences)
    onSkillsChange(tempSkills)
    setIsOpen(false)
  }

  const handleClearAll = () => {
    setTempLocations([])
    setTempJobTypes([])
    setTempWorkModes([])
    setTempExperiences([])
    setTempSkills([])
  }

  const totalFiltersActive =
    selectedLocations.length +
    selectedJobTypes.length +
    selectedWorkModes.length +
    selectedExperiences.length +
    selectedSkills.length

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-expanded={isOpen}
          aria-controls="filter-panel"
          className={cn(
            "gap-2 bg-blue-600 text-white border-blue-600 hover:bg-blue-700",
            totalFiltersActive > 0 && "bg-blue-600 border-blue-600 text-white"
          )}  
        >
          <Filter className="h-4 w-4" />
          Filter
          {totalFiltersActive > 0 && (
            <Badge variant="secondary" className="ml-1 bg-cyan-100 text-cyan-700 font-semibold">
              {totalFiltersActive}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent id="filter-panel" className="w-96 p-0 border-slate-200 shadow-xl">
        <div className="flex h-96">
          {/* Categories List */}
          <div className="w-32 border-r border-slate-200 bg-gradient-to-b from-slate-50 to-blue-50 flex flex-col">
            {filterCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={cn(
                  "px-3 py-2.5 text-sm font-medium text-left hover:bg-slate-100 transition-colors border-l-4",
                  activeCategory === category.id
                    ? "border-l-blue-600 bg-white text-blue-600 font-semibold"
                    : "border-l-transparent text-slate-600"
                )}
              >
                <div className="flex items-center justify-between">
                  <span>{category.label}</span>
                  {category.count > 0 && (
                    <Badge className="text-xs bg-blue-600 text-white font-semibold">
                      {category.count}
                    </Badge>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Filter Options */}
          <div className="flex-1 flex flex-col bg-white">
            {/* Search */}
            <div className="p-3 border-b border-slate-200 bg-slate-50">
              <Input
                placeholder={`Search ${filterCategories.find((c) => c.id === activeCategory)?.label.toLowerCase()}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 border-slate-300 text-slate-900 placeholder:text-slate-500"
              />
            </div>

            {/* Options List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredOptions.length === 0 ? (
                <p className="text-sm text-slate-600 py-4">
                  No options found
                </p>
              ) : (
                <>
                  {/* Select All */}
                  <div className="flex items-center space-x-2 py-1">
                    <Checkbox
                      id="select-all"
                      checked={allFilteredSelected}
                      indeterminate={someFilteredSelected && !allFilteredSelected}
                      onCheckedChange={handleSelectAll}
                    />
                    <label
                      htmlFor="select-all"
                      className="text-sm font-semibold cursor-pointer text-slate-900"
                    >
                      Select All
                    </label>
                  </div>
                  <div className="h-px bg-slate-200 my-1" />

                  {/* Individual Options */}
                  {filteredOptions.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        id={`option-${option}`}
                        checked={tempSelected.includes(option)}
                        onCheckedChange={(checked) =>
                          handleOptionToggle(option, checked as boolean)
                        }
                      />
                      <label
                        htmlFor={`option-${option}`}
                        className="text-sm cursor-pointer flex-1 text-slate-700"
                      >
                        {option}
                      </label>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="border-t border-slate-200 p-3 flex gap-2 bg-slate-50">
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                className="flex-1 border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Clear All
              </Button>
              <Button
                size="sm"
                onClick={handleApply}
                className="flex-1 bg-blue-600 text-white hover:bg-blue-700 font-semibold"
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
