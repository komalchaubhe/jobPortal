"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Briefcase, Users, Building2 } from "lucide-react"

export function HeroSection() {
  const router = useRouter()

  const handleBrowseJobs = () => {
    router.push("/jobs")
  }

  const stats = [
    { icon: Briefcase, label: "Jobs Posted", value: "23+" },
    { icon: Building2, label: "Companies", value: "8+" },
    { icon: Users, label: "Job Seekers", value: "1000+" },
  ]

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 px-4 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute -bottom-20 left-20 w-96 h-96 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse" style={{ animationDelay: '2s' }}></div>
      <div className="absolute top-1/2 -right-48 w-96 h-96 bg-red-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '4s' }}></div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="text-center space-y-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight tracking-tight"
          >
            Find Your Next Job{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-cyan-500 to-red-500">
              Opportunity
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Discover thousands of curated job opportunities from top companies. Find your perfect match and start your journey today.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex justify-center items-center pt-4 gap-4 flex-wrap"
          >
            <Button
              onClick={handleBrowseJobs}
              size="lg"
              className="px-8 h-12 text-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              Browse Jobs
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="px-8 h-12 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              For Companies
            </Button>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div
                  key={index}
                  className="flex flex-col items-center gap-3 p-6 rounded-xl bg-white/80 backdrop-blur-md border border-slate-200 hover:bg-white hover:shadow-xl hover:border-blue-200 transition-all group"
                >
                  <div className="p-3 rounded-lg bg-gradient-to-br from-blue-100 to-cyan-100 group-hover:from-blue-200 group-hover:to-cyan-200 transition-colors">
                    <Icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                    <p className="text-sm text-slate-600">{stat.label}</p>
                  </div>
                </div>
              )
            })}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

