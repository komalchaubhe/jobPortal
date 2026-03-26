import getPool from "@/lib/db"
import { ExtractedJobData } from "@/lib/job-extraction-service"

/**
 * Stores extracted job data in the database
 */
export async function storeExtractedJob(jobData: ExtractedJobData): Promise<number | null> {
  try {
    const pool = getPool()

    const result = await pool.query(
      `INSERT INTO jobs (
        company,
        job_title,
        location,
        experience,
        skills,
        responsibility,
        source_url,
        job_type,
        work_mode,
        created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      RETURNING id`,
      [
        jobData.company_name || "",
        jobData.job_title || "",
        jobData.location.join(", ") || null,
        jobData.experience_required.min_years
          ? `${jobData.experience_required.min_years}${jobData.experience_required.max_years ? `-${jobData.experience_required.max_years}` : "+"} years`
          : null,
        jobData.skills_required,
        jobData.job_description_summary || jobData.responsibilities.join("\n") || "",
        null, // source_url (not in extracted data)
        jobData.employment_type || null,
        jobData.work_mode || null,
      ]
    )

    return result.rows[0]?.id || null
  } catch (error) {
    console.error("Error storing extracted job:", error)
    throw error
  }
}

/**
 * Batch store multiple extracted jobs
 */
export async function storeExtractedJobsBatch(
  jobsData: ExtractedJobData[]
): Promise<number[]> {
  const ids: number[] = []

  for (const jobData of jobsData) {
    try {
      const id = await storeExtractedJob(jobData)
      if (id) ids.push(id)
    } catch (error) {
      console.error("Error storing job:", error)
    }
  }

  return ids
}

/**
 * Validates extracted job data before storage
 */
export function validateExtractedJob(jobData: ExtractedJobData): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (!jobData.job_title) {
    errors.push("job_title is required")
  }

  if (!jobData.company_name) {
    errors.push("company_name is required")
  }

  if (
    jobData.skills_required.length === 0 &&
    !jobData.job_description_summary
  ) {
    errors.push(
      "Either skills_required or job_description_summary must be present"
    )
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Formats extracted job data for API response
 */
export function formatJobForResponse(jobData: ExtractedJobData): ExtractedJobData {
  return {
    ...jobData,
    location: jobData.location.filter((l) => l.length > 0),
    skills_required: jobData.skills_required.filter((s) => s.length > 0),
    responsibilities: jobData.responsibilities.filter((r) => r.length > 0),
    requirements: jobData.requirements.filter((r) => r.length > 0),
    benefits: jobData.benefits.filter((b) => b.length > 0),
  }
}

/**
 * Processes raw job posts and returns structured data ready for storage
 */
export async function processJobPosts(
  rawJobPosts: string[],
  validate: boolean = true,
  store: boolean = false
): Promise<{
  jobs: ExtractedJobData[]
  stored: number[]
  failed: Array<{ index: number; post: string; error: string }>
}> {
  const { extractJobDataBatch } = await import("@/lib/job-extraction-service")

  const extracted = await extractJobDataBatch(rawJobPosts)
  const stored: number[] = []
  const failed: Array<{ index: number; post: string; error: string }> = []

  const jobs = extracted.map((job, index) => {
    if (validate) {
      const validation = validateExtractedJob(job)
      if (!validation.valid) {
        failed.push({
          index,
          post: rawJobPosts[index].substring(0, 100),
          error: validation.errors.join("; "),
        })
      }
    }

    return formatJobForResponse(job)
  })

  if (store) {
    const storedIds = await storeExtractedJobsBatch(jobs)
    stored.push(...storedIds)
  }

  return {
    jobs,
    stored,
    failed,
  }
}
