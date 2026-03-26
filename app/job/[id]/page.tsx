import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Briefcase, Calendar, ArrowLeft } from "lucide-react"
import { formatRelativeTime } from "@/lib/utils"
import Link from "next/link"
import { Job } from "@/types/job"
import { LinkedInButton } from "@/components/jobs/LinkedInButton"
import pool from "@/lib/db"

async function getJob(id: number): Promise<Job | null> {
  try {
    const db = pool()
    const result = await db.query('SELECT * FROM jobs WHERE id = $1', [id])
    
    if (result.rows.length === 0) {
      return null
    }
    
    const row = result.rows[0]
    return {
      id: row.id,
      company: row.company,
      job_title: row.job_title,
      location: row.location,
      experience: row.experience,
      skills: row.skills || [],
      responsibility: row.responsibility,
      source_url: row.source_url,
      job_type: row.job_type,
      work_mode: row.work_mode,
      created_at: row.created_at,
    }
  } catch (error) {
    console.error("Error fetching job:", error)
    return null
  }
}

export default async function JobDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const id = parseInt(params.id)
  
  if (isNaN(id)) {
    notFound()
  }

  const job = await getJob(id)

  if (!job) {
    notFound()
  }

  const skills = Array.isArray(job.skills) ? job.skills : job.skills.split(',').map(s => s.trim())

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link href="/jobs">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">{job.job_title}</CardTitle>
          <p className="text-xl font-semibold text-primary mt-2">{job.company}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-5 w-5" />
              <span>{job.location || "Not specified"}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Briefcase className="h-5 w-5" />
              <span>{job.experience || "Not specified"}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-5 w-5" />
              <span>{formatRelativeTime(job.created_at)}</span>
            </div>
          </div>

          {(job.job_type || job.work_mode) && (
            <div className="flex flex-wrap gap-2">
              {job.job_type && (
                <Badge variant="secondary" className="text-xs px-3 py-1">
                  {job.job_type}
                </Badge>
              )}
              {job.work_mode && (
                <Badge variant="outline" className="text-xs px-3 py-1">
                  {job.work_mode}
                </Badge>
              )}
            </div>
          )}

          {skills.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Skills Required</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <Badge key={index} variant="secondary" className="text-sm py-1 px-3">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {job.responsibility && (
            <div>
              <h3 className="font-semibold mb-3">Job Description</h3>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {job.responsibility}
                </p>
              </div>
            </div>
          )}

          {job.source_url && (
            <div className="pt-4 border-t">
              <LinkedInButton url={job.source_url} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

