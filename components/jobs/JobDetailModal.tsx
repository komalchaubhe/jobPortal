"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Job } from "@/types/job"
import { ExternalLink, MapPin, Briefcase, Calendar } from "lucide-react"
import { formatRelativeTime, filterTechnicalSkills } from "@/lib/utils"

interface JobDetailModalProps {
  job: Job | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function JobDetailModal({ job, open, onOpenChange }: JobDetailModalProps) {
  if (!job) return null

  const allSkills = Array.isArray(job.skills) ? job.skills : job.skills.split(',').map(s => s.trim())
  const skills = filterTechnicalSkills(allSkills)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto border-slate-200 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl text-slate-900 font-bold">{job.job_title}</DialogTitle>
          <DialogDescription className="text-lg font-semibold text-blue-600 mt-2">
            {job.company}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <MapPin className="h-5 w-5 text-blue-600" />
              <span>{job.location || "Not specified"}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Briefcase className="h-5 w-5 text-blue-600" />
              <span>{job.experience || "Not specified"}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span>{formatRelativeTime(job.created_at)}</span>
            </div>
          </div>

          {(job.job_type || job.work_mode) && (
            <div className="flex flex-wrap gap-2">
              {job.job_type && (
                <Badge className="text-xs px-3 py-1.5 bg-blue-100 text-blue-700 font-semibold">
                  {job.job_type}
                </Badge>
              )}
              {job.work_mode && (
                <Badge variant="outline" className="text-xs px-3 py-1.5 border-slate-300 text-slate-700 bg-slate-50 font-medium">
                  {job.work_mode}
                </Badge>
              )}
            </div>
          )}

          {skills.length > 0 && (
            <div>
              <h3 className="font-bold text-lg text-slate-900 mb-3">Skills Required</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <Badge key={index} className="bg-cyan-100 text-cyan-700 font-medium text-xs px-3 py-1.5">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {job.responsibility && (
            <div>
              <h3 className="font-bold text-lg text-slate-900 mb-3">Job Description</h3>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">
                  {job.responsibility}
                </p>
              </div>
            </div>
          )}

          {job.source_url && (
            <div className="pt-4 border-t border-slate-200">
              <Button
                onClick={() => window.open(job.source_url, "_blank")}
                className="w-full sm:w-auto bg-blue-600 text-white hover:bg-blue-700 font-semibold shadow-sm hover:shadow-md"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                View on LinkedIn
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

