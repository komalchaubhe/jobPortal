/**
 * Filter category labels and configuration
 * Centralized for easy maintenance and localization
 */

export const FILTER_LABELS = {
  LOCATION: "Location",
  JOB_TYPE: "Job Type",
  EXPERIENCE: "Experience",
  WORK_MODE: "Work Mode",
  SKILLS: "Skills",
} as const

export const FILTER_PREFIX_LABELS = {
  LOCATION: "Location:",
  JOB_TYPE: "Job Type:",
  EXPERIENCE: "Experience:",
  WORK_MODE: "Work Mode:",
  SKILLS: "Skills:",
} as const

export type FilterLabelKey = keyof typeof FILTER_LABELS
export type FilterPrefixKey = keyof typeof FILTER_PREFIX_LABELS
