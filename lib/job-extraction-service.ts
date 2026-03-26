/**
 * Job Extraction Service
 * Uses Groq API with Llama Scout model to extract structured data from job posts
 */

interface ExperienceRequired {
  min_years: number | null
  max_years: number | null
}

interface Salary {
  min: number | null
  max: number | null
  currency: string | null
  period: "hourly" | "monthly" | "yearly" | null
}

interface ExtractedJobData {
  job_title: string | null
  company_name: string | null
  company_industry: string | null
  employment_type: "full-time" | "part-time" | "contract" | "internship" | "freelance" | "temporary" | null
  work_mode: "remote" | "hybrid" | "onsite" | null
  location: string[]
  experience_required: ExperienceRequired
  salary: Salary
  skills_required: string[]
  education_required: string | null
  job_description_summary: string | null
  responsibilities: string[]
  requirements: string[]
  benefits: string[]
  posted_date: string | null
  application_deadline: string | null
  source_platform: string | null
}

const GROQ_API_KEY = process.env.GROQ_API_KEY
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

/**
 * Validates and normalizes employment type
 */
function normalizeEmploymentType(text: string | null): ExtractedJobData["employment_type"] {
  if (!text) return null

  const normalized = text.toLowerCase().trim()

  if (normalized.includes("full-time") || normalized.includes("fulltime")) return "full-time"
  if (normalized.includes("part-time") || normalized.includes("parttime")) return "part-time"
  if (normalized.includes("contract")) return "contract"
  if (normalized.includes("internship")) return "internship"
  if (normalized.includes("freelance")) return "freelance"
  if (normalized.includes("temporary")) return "temporary"

  return null
}

/**
 * Validates and normalizes work mode
 */
function normalizeWorkMode(text: string | null): ExtractedJobData["work_mode"] {
  if (!text) return null

  const normalized = text.toLowerCase().trim()

  if (normalized.includes("remote") || normalized.includes("wfh") || normalized.includes("work from home")) return "remote"
  if (normalized.includes("hybrid")) return "hybrid"
  if (normalized.includes("onsite") || normalized.includes("on-site")) return "onsite"

  return null
}

/**
 * Parses experience range from text
 */
function parseExperience(text: string | null): ExperienceRequired {
  const result: ExperienceRequired = { min_years: null, max_years: null }

  if (!text) return result

  // Handle "3+ years" format
  const plusMatch = text.match(/(\d+)\s*\+\s*years/i)
  if (plusMatch) {
    result.min_years = parseInt(plusMatch[1], 10)
    return result
  }

  // Handle "2-5 years" or "2–5 years" format
  const rangeMatch = text.match(/(\d+)\s*[-–]\s*(\d+)\s*years/i)
  if (rangeMatch) {
    result.min_years = parseInt(rangeMatch[1], 10)
    result.max_years = parseInt(rangeMatch[2], 10)
    return result
  }

  // Handle "Freshers" or "Entry-level"
  if (text.toLowerCase().includes("fresher") || text.toLowerCase().includes("entry-level")) {
    result.min_years = 0
    return result
  }

  return result
}

/**
 * Parses salary from text
 */
function parseSalary(text: string | null): Salary {
  const result: Salary = { min: null, max: null, currency: null, period: null }

  if (!text) return result

  // Ignore "competitive salary"
  if (text.toLowerCase().includes("competitive")) return result

  // Extract currency
  const currencyMatch = text.match(/[£€₹$]|USD|EUR|INR|GBP/)
  if (currencyMatch) {
    const currency = currencyMatch[0]
    result.currency = currency === "$" ? "USD" : currency === "€" ? "EUR" : currency === "₹" ? "INR" : currency === "£" ? "GBP" : currency
  }

  // Extract period
  if (text.toLowerCase().includes("hour")) result.period = "hourly"
  else if (text.toLowerCase().includes("month")) result.period = "monthly"
  else if (text.toLowerCase().includes("year") || text.includes("LPA")) result.period = "yearly"

  // Extract salary range - multiple patterns
  const patterns = [
    /(\d+(?:,\d+)*)\s*[-–]\s*(\d+(?:,\d+)*)/,
    /(\d+(?:,\d+)*)\s*to\s*(\d+(?:,\d+)*)/i,
    /up to\s*(\d+(?:,\d+)*)/i,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) {
      if (match.length >= 3) {
        result.min = parseInt(match[1].replace(/,/g, ""), 10)
        result.max = parseInt(match[2].replace(/,/g, ""), 10)
      } else if (match.length === 2) {
        result.max = parseInt(match[1].replace(/,/g, ""), 10)
      }
      break
    }
  }

  return result
}

/**
 * Normalizes location strings
 */
function normalizeLocation(text: string | null): string[] {
  if (!text) return []

  const locations = text
    .split(/[,;/]|and/)
    .map((loc) => loc.trim())
    .filter((loc) => loc.length > 0)

  // Handle remote
  if (locations.some((loc) => loc.toLowerCase().includes("remote"))) {
    return ["Remote"]
  }

  return locations.map((loc) => {
    // Normalize format: "city, state, country"
    return loc
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
      .join(", ")
  })
}

/**
 * Normalizes skill names
 */
function normalizeSkill(skill: string): string {
  const mapping: { [key: string]: string } = {
    js: "javascript",
    ts: "typescript",
    py: "python",
    ml: "machine learning",
    nlp: "natural language processing",
    ai: "artificial intelligence",
    dl: "deep learning",
    gcp: "google cloud platform",
    aws: "amazon web services",
    llm: "large language models",
    rag: "retrieval augmented generation",
  }

  const lower = skill.toLowerCase().trim()
  return mapping[lower] || lower
}

/**
 * Extracts skills from text and deduplicates
 */
function extractSkills(text: string | null): string[] {
  if (!text) return []

  // Common skill keywords to extract
  const skillKeywords = [
    "python",
    "javascript",
    "typescript",
    "java",
    "c\\+\\+",
    "go",
    "rust",
    "nodejs",
    "react",
    "angular",
    "vue",
    "django",
    "fastapi",
    "flask",
    "aws",
    "azure",
    "gcp",
    "docker",
    "kubernetes",
    "sql",
    "postgresql",
    "mongodb",
    "mysql",
    "redis",
    "machine learning",
    "deep learning",
    "nlp",
    "computer vision",
    "tensorflow",
    "pytorch",
    "scikit-learn",
    "pandas",
    "numpy",
    "llm",
    "llms",
    "large language models?",
    "generative ai",
    "prompt engineering",
    "rag",
    "retrieval augmented generation",
    "agentic ai",
    "langchain",
    "llamaindex",
    "vector database|vector databases",
    "pinecone",
    "weaviate",
    "faiss",
    "openai",
    "anthropic",
    "claude",
    "hugging face",
    "git",
    "rest",
    "graphql",
    "microservices",
    "agile",
    "scrum",
    "devops",
    "ci/cd",
    "mlops",
    "data engineering",
    "etl",
  ]

  const regex = new RegExp(`\\b(${skillKeywords.join("|")})\\b`, "gi")
  const matches = text.match(regex) || []

  // Normalize and deduplicate
  return Array.from(new Set(matches.map((skill) => normalizeSkill(skill)))).sort()
}

/**
 * Calls Groq API with structured prompt for job extraction
 */
async function callGroqAPI(jobPostText: string): Promise<ExtractedJobData> {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY environment variable is not set")
  }

  const systemPrompt = `You are a high-accuracy structured data extraction engine for global job postings.

Your task is to extract explicitly stated information only from unstructured job descriptions and return clean, normalized, machine-readable JSON.

Core Rules:
- Extract facts only
- Never infer, guess, or enrich data
- Missing or ambiguous values → null
- Deduplicate lists
- Normalize formats

Return ONLY valid JSON matching this exact schema (no markdown, no comments, no explanations):
{
  "job_title": null,
  "company_name": null,
  "company_industry": null,
  "employment_type": null,
  "work_mode": null,
  "location": [],
  "experience_required": {
    "min_years": null,
    "max_years": null
  },
  "salary": {
    "min": null,
    "max": null,
    "currency": null,
    "period": null
  },
  "skills_required": [],
  "education_required": null,
  "job_description_summary": null,
  "responsibilities": [],
  "requirements": [],
  "benefits": [],
  "posted_date": null,
  "application_deadline": null,
  "source_platform": null
}

Normalization Rules:
- Employment Type: one of [full-time, part-time, contract, internship, freelance, temporary]
- Work Mode: one of [remote, hybrid, onsite]
- Experience: "3+ years" → min=3, max=null; "2–5 years" → min=2, max=5
- Salary: Do not convert currencies. Extract as {min, max, currency, period}
- Location: Normalize as "city, state/province, country". Multiple locations → array
- Skills: Hard skills only, lowercase, deduplicated`

  const userPrompt = `Extract structured job data from this posting:\n\n${jobPostText}`

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Groq API error: ${error.error?.message || "Unknown error"}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new Error("No content in Groq response")
    }

    // Parse JSON response from Groq
    const extracted = JSON.parse(content) as Partial<ExtractedJobData>

    // Post-process and normalize extracted data
    const normalized: ExtractedJobData = {
      job_title: extracted.job_title || null,
      company_name: extracted.company_name || null,
      company_industry: extracted.company_industry || null,
      employment_type: normalizeEmploymentType(extracted.employment_type as string | null),
      work_mode: normalizeWorkMode(extracted.work_mode as string | null),
      location: normalizeLocation((extracted.location as string | string[] | null) ? Array.isArray(extracted.location) ? extracted.location.join(", ") : (extracted.location as string) : null),
      experience_required: extracted.experience_required || { min_years: null, max_years: null },
      salary: extracted.salary || { min: null, max: null, currency: null, period: null },
      skills_required: Array.isArray(extracted.skills_required) ? extracted.skills_required.map(normalizeSkill) : [],
      education_required: extracted.education_required || null,
      job_description_summary: extracted.job_description_summary || null,
      responsibilities: Array.isArray(extracted.responsibilities) ? extracted.responsibilities : [],
      requirements: Array.isArray(extracted.requirements) ? extracted.requirements : [],
      benefits: Array.isArray(extracted.benefits) ? extracted.benefits : [],
      posted_date: extracted.posted_date || null,
      application_deadline: extracted.application_deadline || null,
      source_platform: extracted.source_platform || null,
    }

    return normalized
  } catch (error) {
    throw new Error(`Job extraction failed: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

/**
 * Main function to extract job data from raw text
 * Combines Groq API extraction with local normalization
 */
export async function extractJobData(jobPostText: string): Promise<ExtractedJobData> {
  try {
    // Primary extraction using Groq API
    const extracted = await callGroqAPI(jobPostText)

    // Additional normalization pass for critical fields
    if (extracted.salary.min === null && extracted.salary.max === null && extracted.salary.currency === null) {
      const salaryMatch = jobPostText.match(/salary[:\s]+[^\n.]*/i)
      if (salaryMatch) {
        const parsed = parseSalary(salaryMatch[0])
        if (parsed.min || parsed.max || parsed.currency) {
          extracted.salary = parsed
        }
      }
    }

    // Extract skills if empty
    if (extracted.skills_required.length === 0) {
      extracted.skills_required = extractSkills(jobPostText)
    }

    return extracted
  } catch (error) {
    console.error("Job extraction error:", error)
    throw error
  }
}

/**
 * Batch process multiple job posts
 */
export async function extractJobDataBatch(jobPosts: string[]): Promise<ExtractedJobData[]> {
  const results: ExtractedJobData[] = []

  for (const post of jobPosts) {
    try {
      const extracted = await extractJobData(post)
      results.push(extracted)
    } catch (error) {
      console.error("Error extracting job post:", error)
      results.push({
        job_title: null,
        company_name: null,
        company_industry: null,
        employment_type: null,
        work_mode: null,
        location: [],
        experience_required: { min_years: null, max_years: null },
        salary: { min: null, max: null, currency: null, period: null },
        skills_required: [],
        education_required: null,
        job_description_summary: null,
        responsibilities: [],
        requirements: [],
        benefits: [],
        posted_date: null,
        application_deadline: null,
        source_platform: null,
      })
    }
  }

  return results
}

export type { ExtractedJobData }
