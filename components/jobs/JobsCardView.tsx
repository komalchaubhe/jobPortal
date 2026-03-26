"use client"

import { Job } from "@/types/job"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, MapPin, Briefcase, Calendar } from "lucide-react"
import { formatRelativeTime } from "@/lib/utils"
import { JobDetailModal } from "./JobDetailModal"
import { useState } from "react"
import { motion } from "framer-motion"

interface JobsCardViewProps {
  jobs: Job[]
}

export function JobsCardView({ jobs }: JobsCardViewProps) {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.map((job, index) => {
          const skills = Array.isArray(job.skills) ? job.skills : job.skills.split(',').map(s => s.trim())
          
          return (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card className="h-full hover:shadow-xl hover:border-blue-200 transition-all duration-300 cursor-pointer border-slate-200 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="relative pb-3">
                  <CardTitle className="text-lg font-bold text-slate-900">{job.company}</CardTitle>
                  <p className="text-base font-semibold text-blue-600 mt-2 break-words whitespace-normal group-hover:text-blue-700">{job.job_title}</p>
                  {(job.job_type || job.work_mode) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {job.job_type && (
                        <Badge className="text-xs px-2 py-1 bg-blue-100 text-blue-700 font-medium">
                          {job.job_type}
                        </Badge>
                      )}
                      {job.work_mode && (
                        <Badge variant="outline" className="text-xs px-2 py-1 border-slate-300 text-slate-700 bg-slate-50">
                          {job.work_mode}
                        </Badge>
                      )}
                    </div>
                  )}
                </CardHeader>
                <CardContent className="space-y-4 relative">
                  {/* Excel-like column structure */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-slate-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="font-medium text-slate-600 text-xs block mb-1">Location</span>
                        <span className="text-slate-700 break-words">{job.location || "Not specified"}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Briefcase className="h-4 w-4 text-slate-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="font-medium text-slate-600 text-xs block mb-1">Experience</span>
                        <span className="text-slate-700">{job.experience || "Not specified"}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Calendar className="h-4 w-4 text-slate-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="font-medium text-slate-600 text-xs block mb-1">Posted</span>
                        <span className="text-slate-700">{formatRelativeTime(job.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  {skills.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-700 mb-2">Skills:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 4).map((skill, idx) => (
                          <Badge key={idx} className="text-xs bg-cyan-100 text-cyan-700 font-medium">
                            {skill}
                          </Badge>
                        ))}
                        {skills.length > 4 && (
                          <Badge className="text-xs bg-slate-100 text-slate-700 font-medium">
                            +{skills.length - 4}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <Button
                    className="w-full mt-4 bg-blue-600 text-white hover:bg-blue-700 font-semibold shadow-sm hover:shadow-md transition-all"
                    onClick={() => {
                      setSelectedJob(job)
                      setIsModalOpen(true)
                    }}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <JobDetailModal
        job={selectedJob}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  )
}

