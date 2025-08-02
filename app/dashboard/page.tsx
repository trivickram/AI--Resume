"use client"

import { useState, useEffect } from "react"
import { Plus, Upload, Search, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Navbar from "@/components/layout/navbar"
import JobCard from "@/components/dashboard/job-card"
import CreateJobModal from "@/components/modals/create-job-modal"
import ResumeUpload from "@/components/dashboard/resume-upload"
import LoadingSkeleton from "@/components/ui/loading-skeleton"
import { useAuth } from "@/hooks/use-auth"
import { useApiCall, useApiMutation } from "@/hooks/use-api"
import { apiService, type Job } from "@/lib/api"
import { useRouter } from "next/navigation"

export default function Dashboard() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()

  // Fetch jobs from API
  const { data: jobs, isLoading, refetch } = useApiCall(() => apiService.getJobs(), [])

  // Create job mutation
  const { mutate: createJob, isLoading: isCreating } = useApiMutation(
    (jobData: Omit<Job, "id" | "candidates" | "createdAt" | "createdBy">) => apiService.createJob(jobData),
  )

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/")
    }
  }, [authLoading, isAuthenticated, router])

  const handleCreateJob = async (jobData: Omit<Job, "id" | "candidates" | "createdAt" | "createdBy">) => {
    const result = await createJob(jobData)
    if (result) {
      setIsCreateModalOpen(false)
      refetch() // Refresh the jobs list
    }
  }

  const filteredJobs =
    jobs?.filter(
      (job) =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.skills.some((skill) => skill.toLowerCase().includes(searchQuery.toLowerCase())),
    ) || []

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {user?.name || "User"}!</h1>
          <p className="text-gray-400">Manage your job postings and track candidates</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="glass-effect rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              {(user?.role === "HR" || user?.role === "Admin") && (
                <Button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="btn-primary flex items-center justify-center"
                  disabled={isCreating}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Job
                </Button>
              )}
              <Button className="btn-secondary flex items-center justify-center">
                <Upload className="w-4 h-4 mr-2" />
                Upload Resume
              </Button>
            </div>
          </div>

          <ResumeUpload />
        </div>

        {/* Jobs Section */}
        <div className="glass-effect rounded-xl p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <h2 className="text-xl font-semibold text-white mb-4 sm:mb-0">Job Postings</h2>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-10 w-full sm:w-64"
                />
              </div>
              <Button className="btn-secondary">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <LoadingSkeleton key={i} className="h-64" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} onUpdate={refetch} />
              ))}
            </div>
          )}

          {!isLoading && filteredJobs.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">No jobs found</h3>
              <p className="text-gray-400 mb-4">
                {searchQuery ? "Try adjusting your search terms" : "Create your first job posting to get started"}
              </p>
              {!searchQuery && (user?.role === "HR" || user?.role === "Admin") && (
                <Button onClick={() => setIsCreateModalOpen(true)} className="btn-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Job
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <CreateJobModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateJob}
        isLoading={isCreating}
      />
    </div>
  )
}
