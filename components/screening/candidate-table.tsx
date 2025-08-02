"use client"

import { Eye, Calendar, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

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

interface CandidateTableProps {
  candidates: Candidate[]
  onViewProfile: (candidate: Candidate) => void
  onScheduleInterview: (candidate: Candidate) => void
}

export default function CandidateTable({ candidates, onViewProfile, onScheduleInterview }: CandidateTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "reviewed":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "interviewed":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "hired":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-400"
    if (score >= 80) return "text-yellow-400"
    if (score >= 70) return "text-orange-400"
    return "text-red-400"
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-300">Candidate</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-300">Match Score</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-300">Experience</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-300">Skills</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-300">Status</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-300">Applied</th>
            <th className="text-right py-4 px-6 text-sm font-medium text-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr
              key={candidate.id}
              className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors duration-200"
            >
              <td className="py-4 px-6">
                <div>
                  <div className="font-medium text-white">{candidate.name}</div>
                  <div className="text-sm text-gray-400 flex items-center mt-1">
                    <Mail className="w-3 h-3 mr-1" />
                    {candidate.email}
                  </div>
                </div>
              </td>
              <td className="py-4 px-6">
                <div className="flex items-center">
                  <div className="w-full bg-gray-700 rounded-full h-2 mr-3 max-w-[80px]">
                    <div
                      className={`h-2 rounded-full ${
                        candidate.matchingScore >= 90
                          ? "bg-green-400"
                          : candidate.matchingScore >= 80
                            ? "bg-yellow-400"
                            : candidate.matchingScore >= 70
                              ? "bg-orange-400"
                              : "bg-red-400"
                      }`}
                      style={{ width: `${candidate.matchingScore}%` }}
                    />
                  </div>
                  <span className={`text-sm font-medium ${getScoreColor(candidate.matchingScore)}`}>
                    {candidate.matchingScore}%
                  </span>
                </div>
              </td>
              <td className="py-4 px-6">
                <span className="text-gray-300">{candidate.experience}</span>
              </td>
              <td className="py-4 px-6">
                <div className="flex flex-wrap gap-1">
                  {candidate.skills.slice(0, 2).map((skill) => (
                    <span key={skill} className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded-md">
                      {skill}
                    </span>
                  ))}
                  {candidate.skills.length > 2 && (
                    <span className="px-2 py-1 bg-gray-800 text-gray-400 text-xs rounded-md">
                      +{candidate.skills.length - 2}
                    </span>
                  )}
                </div>
              </td>
              <td className="py-4 px-6">
                <Badge className={`${getStatusColor(candidate.status)} capitalize`}>{candidate.status}</Badge>
              </td>
              <td className="py-4 px-6">
                <span className="text-gray-400 text-sm">{new Date(candidate.appliedDate).toLocaleDateString()}</span>
              </td>
              <td className="py-4 px-6">
                <div className="flex items-center justify-end gap-2">
                  <Button onClick={() => onViewProfile(candidate)} size="sm" className="btn-secondary">
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button onClick={() => onScheduleInterview(candidate)} size="sm" className="btn-primary">
                    <Calendar className="w-4 h-4 mr-1" />
                    Schedule
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
