"use client"

import { useState, useMemo } from "react"
import { Filter, X } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ColumnFilterProps {
  columnId: string
  columnLabel: string
  options: string[]
  selectedValues: string[]
  onFilterChange: (values: string[]) => void
  searchPlaceholder?: string
}

export function ColumnFilter({
  columnId,
  columnLabel,
  options,
  selectedValues,
  onFilterChange,
  searchPlaceholder = `Search ${columnLabel.toLowerCase()}...`,
}: ColumnFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [tempSelected, setTempSelected] = useState<string[]>(selectedValues)

  // Initialize tempSelected when popover opens
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (open) {
      setTempSelected(selectedValues)
      setSearchQuery("")
    }
  }

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery) return options
    const query = searchQuery.toLowerCase()
    return options.filter((option) =>
      option.toLowerCase().includes(query)
    )
  }, [options, searchQuery])

  // Determine Select All state
  const allFilteredSelected = filteredOptions.length > 0 && filteredOptions.every((opt) => tempSelected.includes(opt))
  const someFilteredSelected = filteredOptions.some((opt) => tempSelected.includes(opt))

  // Handle Select All toggle
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Add all filtered options
      const newSelected = [...new Set([...tempSelected, ...filteredOptions])]
      setTempSelected(newSelected)
    } else {
      // Remove all filtered options
      setTempSelected(tempSelected.filter((val) => !filteredOptions.includes(val)))
    }
  }

  // Handle individual checkbox toggle
  const handleOptionToggle = (option: string, checked: boolean) => {
    if (checked) {
      setTempSelected([...tempSelected, option])
    } else {
      setTempSelected(tempSelected.filter((val) => val !== option))
    }
  }

  // Handle Clear
  const handleClear = () => {
    setTempSelected([])
  }

  // Handle Apply
  const handleApply = () => {
    onFilterChange(tempSelected)
    setIsOpen(false)
  }

  const isActive = selectedValues.length > 0

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-8 w-8 p-0 text-slate-600 hover:text-blue-600 hover:bg-blue-50",
            isActive && "text-blue-600 bg-blue-50"
          )}
        >
          <Filter className="h-4 w-4" />
          {isActive && (
            <Badge
              className="ml-1 h-4 px-1.5 text-xs bg-blue-600 text-white"
            >
              {selectedValues.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 border-slate-200 shadow-xl" align="start">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm">{columnLabel} Filter</h4>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-slate-500 hover:text-slate-700"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Search Input */}
          <Input
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 border-slate-300 text-slate-900 placeholder:text-slate-500"
          />

          {/* Select All Checkbox */}
          {filteredOptions.length > 0 && (
            <div className="flex items-center space-x-2 py-2 border-b border-slate-200">
              <Checkbox
                id={`select-all-${columnId}`}
                checked={allFilteredSelected || (someFilteredSelected && !allFilteredSelected)}
                onCheckedChange={handleSelectAll}
              />
              <label
                htmlFor={`select-all-${columnId}`}
                className="text-sm font-semibold cursor-pointer flex-1 text-slate-700"
              >
                Select All ({filteredOptions.length})
              </label>
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto space-y-2">
            {filteredOptions.length === 0 ? (
              <div className="text-sm text-slate-600 text-center py-4">
                No options found
              </div>
            ) : (
              filteredOptions.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${columnId}-${option}`}
                    checked={tempSelected.includes(option)}
                    onCheckedChange={(checked) =>
                      handleOptionToggle(option, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`${columnId}-${option}`}
                    className="text-sm cursor-pointer flex-1 text-slate-700"
                  >
                    {option}
                  </label>
                </div>
              ))
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 bg-slate-50 -mx-4 -mb-4 px-4 py-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              disabled={tempSelected.length === 0}
              className="text-slate-700 hover:bg-slate-200"
            >
              Clear
            </Button>
            <Button 
              size="sm" 
              onClick={handleApply}
              className="bg-blue-600 text-white hover:bg-blue-700 font-semibold"
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
