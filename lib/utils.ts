import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const jobDate = typeof date === 'string' ? new Date(date) : date
  const diffInMs = now.getTime() - jobDate.getTime()
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) {
    return "Today"
  } else if (diffInDays === 1) {
    return "1 day ago"
  } else {
    return `${diffInDays} days ago`
  }
}

// Technical skill categories
const TECHNICAL_SKILLS_PATTERNS = [
  // Programming Languages
  /^(python|javascript|typescript|java|c\+\+|c#|golang|rust|ruby|php|swift|kotlin|scala|clojure|groovy|perl|r|matlab)$/i,
  
  // AI/ML Frameworks & Libraries
  /^(pytorch|tensorflow|keras|scikit-learn|sklearn|pandas|numpy|scipy|hugging face|transformers|langchain|llamaindex|llama index|openai)$/i,
  
  // AI/ML Concepts & Techniques
  /^(generative ai|genai|llm|llms|large language model|nlp|natural language processing|computer vision|deep learning|machine learning|ml|neural network|transformer|bert|gpt|prompt engineering|prompt optimization|fine-tuning|fine tuning|rag|retrieval-augmented generation|vector database|embeddings|semantic search|agentic ai|agents)$/i,
  
  // Vector Databases & Search
  /^(pinecone|weaviate|milvus|chroma|qdrant|elasticsearch|faiss|vector database|vector search)$/i,
  
  // API & Cloud AI Services
  /^(openai api|openai|azure openai|anthropic|claude|gemini|cohere|hugging face api|groq|mistral|replicate)$/i,
  
  // Web Frameworks
  /^(fastapi|django|flask|spring|spring boot|express|next\.js|next\.js|react|vue|angular|asp\.net|asp net)$/i,
  
  // Databases
  /^(postgresql|mysql|mongodb|redis|cassandra|dynamodb|elasticsearch|oracle|sql server|sqlite)$/i,
  
  // Cloud Platforms
  /^(aws|azure|gcp|google cloud|cloud platform|kubernetes|docker|docker|aws services)$/i,
  
  // DevOps & Infrastructure
  /^(docker|kubernetes|k8s|ci\/cd|ci|cd|git|github|gitlab|jenkins|terraform|helm|prometheus|grafana|devops)$/i,
  
  // Security & Compliance
  /^(application security|appsec|prompt injection|prompt injection mitigation|security|cybersecurity|gdpr|hipaa|soc 2|compliance|data protection|encryption)$/i,
  
  // Data & Analytics
  /^(data science|data engineering|sql|etl|big data|spark|hadoop|data pipeline|data modeling)$/i,
  
  // Other Technical Skills
  /^(microservices|api design|system design|architecture|scalability|performance optimization|testing|automation|integration|deployment|monitoring)$/i,
]

// Non-technical (soft) skills to exclude
const SOFT_SKILLS_PATTERNS = [
  /^(team player|teamwork|collaboration|communication|leadership|management|mentoring|coaching|public speaking|presentation|writing|documentation|documentation skills|user research|product management|roadmapping|quick learner|quick learning|problem solving|problem-solving|creativity|innovation|adaptability|flexibility)$/i,
]

export function filterTechnicalSkills(skills: string[]): string[] {
  return skills.filter((skill) => {
    const trimmedSkill = skill.trim()
    
    // Check if it matches any soft skill pattern
    const isSoftSkill = SOFT_SKILLS_PATTERNS.some(pattern => pattern.test(trimmedSkill))
    if (isSoftSkill) return false
    
    // Check if it matches any technical skill pattern
    const isTechnicalSkill = TECHNICAL_SKILLS_PATTERNS.some(pattern => pattern.test(trimmedSkill))
    return isTechnicalSkill
  })
}

export function parseLocations(input: string | string[] | undefined): string[] {
  const tokens: string[] = []
  
  if (!input) return tokens
  
  // Normalize input to array
  const inputs = Array.isArray(input) ? input : [input]
  
  // Process each input
  inputs.forEach((item) => {
    if (!item || typeof item !== "string") return
    
    // Split by comma and slash, then trim and filter empties
    const parts = item
      .split(/[,\/]/)
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
    
    parts.forEach((part) => tokens.push(part))
  })
  
  // Dedupe case-insensitively and preserve original casing
  const seen = new Set<string>()
  const deduped: string[] = []
  tokens.forEach((token) => {
    const lower = token.toLowerCase()
    if (!seen.has(lower)) {
      seen.add(lower)
      deduped.push(token)
    }
  })
  
  // Sort and move "Remote" to front
  const remoteIndex = deduped.findIndex((loc) => loc.toLowerCase() === "remote")
  if (remoteIndex > -1) {
    const remote = deduped[remoteIndex]
    deduped.splice(remoteIndex, 1)
    deduped.unshift(remote)
  }
  
  return deduped
}

export function extractCity(location: string | null | undefined): string {
  if (!location) return ""
  
  // Use parseLocations to extract first token
  const parsed = parseLocations(location)
  return parsed.length > 0 ? parsed[0] : ""
}

// Parse experience range from strings like "5-8+ Years", "5+ Years", "Not Specified"
// Returns [minYears, maxYears] or null if invalid
export function parseExperienceRange(
  experienceStr: string | null | undefined
): [number, number] | null {
  if (!experienceStr) return null

  const str = experienceStr.trim().toLowerCase()

  // Handle "Not Specified"
  if (str === "not specified") return null

  // Handle format like "5-8+ Years" or "5-8 Years"
  const dashMatch = str.match(/(\d+)-(\d+)\+?\s*years?/)
  if (dashMatch) {
    const min = parseInt(dashMatch[1], 10)
    const max = parseInt(dashMatch[2], 10)
    return [min, max]
  }

  // Handle format like "5+ Years"
  const plusMatch = str.match(/(\d+)\+\s*years?/)
  if (plusMatch) {
    const min = parseInt(plusMatch[1], 10)
    return [min, 100] // Assume max 100 years for "5+"
  }

  // Handle single number like "5 Years"
  const singleMatch = str.match(/^(\d+)\s*years?$/)
  if (singleMatch) {
    const years = parseInt(singleMatch[1], 10)
    return [years, years]
  }

  return null
}

// Check if a selected year falls within a job's experience range
export function yearMatchesRange(selectedYear: number, jobExperience: string | null | undefined): boolean {
  const range = parseExperienceRange(jobExperience)
  if (!range) return true // "Not Specified" matches all years
  const [min, max] = range
  return selectedYear >= min && selectedYear <= max
}

// Generate array of years from 0 to 20
export function generateYearOptions(): number[] {
  return Array.from({ length: 21 }, (_, i) => i)
}

