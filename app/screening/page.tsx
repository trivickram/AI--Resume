"use client"

import { useState, useEffect } from "react"
import { Search, Filter, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Navbar from "@/components/layout/navbar"
import CandidateTable from "@/components/screening/candidate-table"
import CandidateProfileModal from "@/components/modals/candidate-profile-modal"
import InterviewSchedulerModal from "@/components/modals/interview-scheduler-modal"
import LoadingSkeleton from "@/components/ui/loading-skeleton"

interface Candidate {
  id: string
  name: string
  email: string
  matchingScore: number
  experience: string
  skills: string[]
  resumeUrl: string
  appliedDate: string
  status: "new" | "reviewed" | "interviewed" | "hired" | "rejected"
}

export default function ScreeningPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"score" | "date" | "name">("score")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isSchedulerModalOpen, setIsSchedulerModalOpen] = useState(false)

  useEffect(() => {
    // Simulate loading candidates
    setTimeout(() => {
      setCandidates([
        {
          id: "1",
          name: "Sarah Johnson",
          email: "sarah.johnson@email.com",
          matchingScore: 92,
          experience: "5 years",
          skills: ["React", "TypeScript", "Node.js", "AWS"],
          resumeUrl: "/placeholder.pdf",
          appliedDate: "2024-01-15",
          status: "new",
        },
        {
          id: "2",
          name: "Michael Chen",
          email: "michael.chen@email.com",
          matchingScore: 88,
          experience: "4 years",
          skills: ["React", "Python", "Docker", "PostgreSQL"],
          resumeUrl: "/placeholder.pdf",
          appliedDate: "2024-01-14",
          status: "reviewed",
        },
        {
          id: "3",
          name: "Emily Rodriguez",
          email: "emily.rodriguez@email.com",
          matchingScore: 85,
          experience: "3 years",
          skills: ["Vue.js", "JavaScript", "MongoDB", "Express"],
          resumeUrl: "/placeholder.pdf",
          appliedDate: "2024-01-13",
          status: "new",
        },
        {
          id: "4",
          name: "David Kim",
          email: "david.kim@email.com",
          matchingScore: 78,
          experience: "2 years",
          skills: ["Angular", "TypeScript", "Firebase", "GraphQL"],
          resumeUrl: "/placeholder.pdf",
          appliedDate: "2024-01-12",
          status: "interviewed",
        },
      ])
      setIsLoading(false)
    }, 1000)
  }, [])

  const handleViewProfile = (candidate: Candidate) => {
    setSelectedCandidate(candidate)
    setIsProfileModalOpen(true)
  }

  const handleScheduleInterview = (candidate: Candidate) => {
    setSelectedCandidate(candidate)
    setIsSchedulerModalOpen(true)
  }

  const handleSort = (field: "score" | "date" | "name") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortOrder("desc")
    }
  }

  const filteredAndSortedCandidates = candidates
    .filter(
      (candidate) =>
        candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.skills.some((skill) => skill.toLowerCase().includes(searchQuery.toLowerCase())),
    )
    .sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortBy) {
        case "score":
          aValue = a.matchingScore
          bValue = b.matchingScore
          break
        case "date":
          aValue = new Date(a.appliedDate)
          bValue = new Date(b.appliedDate)
          break
        case "name":
          aValue = a.name
          bValue = b.name
          break
        default:
          return 0
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Candidate Screening</h1>
          <p className="text-gray-400">Review and manage candidate applications</p>
        </div>

        {/* Filters and Search */}
        <div className="glass-effect rounded-xl p-6 mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search candidates..."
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

            <div className="flex gap-2">
              <Button
                onClick={() => handleSort("score")}
                className={`btn-secondary ${sortBy === "score" ? "bg-gray-700" : ""}`}
              >
                Score
                <ArrowUpDown className="w-4 h-4 ml-1" />
              </Button>
              <Button
                onClick={() => handleSort("date")}
                className={`btn-secondary ${sortBy === "date" ? "bg-gray-700" : ""}`}
              >
                Date
                <ArrowUpDown className="w-4 h-4 ml-1" />
              </Button>
              <Button
                onClick={() => handleSort("name")}
                className={`btn-secondary ${sortBy === "name" ? "bg-gray-700" : ""}`}
              >
                Name
                <ArrowUpDown className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* Candidates Table */}
        <div className="glass-effect rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="p-6">
              <LoadingSkeleton className="h-8 mb-4" />
              {[...Array(5)].map((_, i) => (
                <LoadingSkeleton key={i} className="h-16 mb-3" />
              ))}
            </div>
          ) : (
            <CandidateTable
              candidates={filteredAndSortedCandidates}
              onViewProfile={handleViewProfile}
              onScheduleInterview={handleScheduleInterview}
            />
          )}
        </div>

        {!isLoading && filteredAndSortedCandidates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No candidates found</h3>
            <p className="text-gray-400">
              {searchQuery ? "Try adjusting your search terms" : "No candidates have applied yet"}
            </p>
          </div>
        )}
      </main>

      {/* Modals */}
      <CandidateProfileModal
        candidate={selectedCandidate}
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onScheduleInterview={() => {
          setIsProfileModalOpen(false)
          setIsSchedulerModalOpen(true)
        }}
      />

      <InterviewSchedulerModal
        candidate={selectedCandidate}
        isOpen={isSchedulerModalOpen}
        onClose={() => setIsSchedulerModalOpen(false)}
      />
    </div>
  )
}
