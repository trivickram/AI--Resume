"use client"

import { Calendar, Mail, MapPin, Download, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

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

interface CandidateProfileModalProps {
  candidate: Candidate | null
  isOpen: boolean
  onClose: () => void
  onScheduleInterview: () => void
}

export default function CandidateProfileModal({
  candidate,
  isOpen,
  onClose,
  onScheduleInterview,
}: CandidateProfileModalProps) {
  if (!candidate) return null

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-400 bg-green-500/20"
    if (score >= 80) return "text-yellow-400 bg-yellow-500/20"
    if (score >= 70) return "text-orange-400 bg-orange-500/20"
    return "text-red-400 bg-red-500/20"
  }

  const mockProfile = {
    location: "San Francisco, CA",
    phone: "+1 (555) 123-4567",
    summary:
      "Experienced frontend developer with a passion for creating intuitive user interfaces and scalable web applications. Strong background in React ecosystem and modern JavaScript frameworks.",
    workExperience: [
      {
        title: "Senior Frontend Developer",
        company: "TechCorp Inc.",
        duration: "2022 - Present",
        description:
          "Led development of customer-facing web applications using React and TypeScript. Improved application performance by 40% through code optimization.",
      },
      {
        title: "Frontend Developer",
        company: "StartupXYZ",
        duration: "2020 - 2022",
        description:
          "Built responsive web applications and collaborated with design team to implement pixel-perfect UI components.",
      },
    ],
    education: [
      {
        degree: "Bachelor of Science in Computer Science",
        school: "University of California, Berkeley",
        year: "2020",
      },
    ],
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Candidate Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">{candidate.name}</h2>
                  <div className="flex items-center text-gray-400 text-sm mb-2">
                    <Mail className="w-4 h-4 mr-2" />
                    {candidate.email}
                  </div>
                  <div className="flex items-center text-gray-400 text-sm mb-2">
                    <MapPin className="w-4 h-4 mr-2" />
                    {mockProfile.location}
                  </div>
                  <div className="flex items-center text-gray-400 text-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    Applied on {new Date(candidate.appliedDate).toLocaleDateString()}
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`inline-flex items-center px-3 py-2 rounded-lg font-medium ${getScoreColor(candidate.matchingScore)}`}
                  >
                    {candidate.matchingScore}% Match
                  </div>
                </div>
              </div>

              <p className="text-gray-300 mb-4">{mockProfile.summary}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {candidate.skills.map((skill) => (
                  <Badge key={skill} className="bg-gray-800 text-gray-300 border-gray-700">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Resume Preview */}
            <div className="lg:w-80">
              <div className="glass-effect rounded-lg p-4">
                <h3 className="font-semibold text-white mb-3">Resume</h3>
                <div className="bg-gray-800 rounded-lg p-4 mb-3 min-h-[200px] flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <ExternalLink className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">PDF Preview</p>
                  </div>
                </div>
                <Button className="w-full btn-secondary">
                  <Download className="w-4 h-4 mr-2" />
                  Download Resume
                </Button>
              </div>
            </div>
          </div>

          {/* Work Experience */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Work Experience</h3>
            <div className="space-y-4">
              {mockProfile.workExperience.map((job, index) => (
                <div key={index} className="glass-effect rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-white">{job.title}</h4>
                    <span className="text-sm text-gray-400">{job.duration}</span>
                  </div>
                  <p className="text-gray-300 font-medium mb-2">{job.company}</p>
                  <p className="text-gray-400 text-sm">{job.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Education</h3>
            <div className="space-y-3">
              {mockProfile.education.map((edu, index) => (
                <div key={index} className="glass-effect rounded-lg p-4">
                  <h4 className="font-medium text-white">{edu.degree}</h4>
                  <p className="text-gray-300">{edu.school}</p>
                  <p className="text-gray-400 text-sm">{edu.year}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
            <Button onClick={onClose} className="btn-secondary">
              Close
            </Button>
            <Button onClick={onScheduleInterview} className="btn-primary">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Interview
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
