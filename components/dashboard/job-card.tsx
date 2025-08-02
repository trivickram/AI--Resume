"use client"

import { useState } from "react"
import { Calendar, Users, MoreVertical, Eye, Edit, Trash2, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface Job {
  id: string
  title: string
  description: string
  skills: string[]
  experience: string
  candidates: number
  createdAt: string
  status: "active" | "paused" | "closed"
}

interface JobCardProps {
  job: Job
}

export default function JobCard({ job }: JobCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "paused":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "closed":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  return (
    <div
      className="glass-effect rounded-xl p-6 card-hover"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">{job.title}</h3>
          <Badge className={`${getStatusColor(job.status)} capitalize`}>{job.status}</Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={`text-gray-400 hover:text-white transition-opacity duration-200 ${
                isHovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
            <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700">
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700">
              <Edit className="w-4 h-4 mr-2" />
              Edit Job
            </DropdownMenuItem>
            <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700">
              {job.status === "active" ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  Pause Job
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Activate Job
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-gray-700" />
            <DropdownMenuItem className="text-red-400 hover:text-red-300 hover:bg-gray-700">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Job
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="text-gray-400 text-sm mb-4 line-clamp-2">{job.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded-md">
            {skill}
          </span>
        ))}
        {job.skills.length > 3 && (
          <span className="px-2 py-1 bg-gray-800 text-gray-300 text-xs rounded-md">+{job.skills.length - 3} more</span>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
        <div className="flex items-center">
          <Users className="w-4 h-4 mr-1" />
          {job.candidates} candidates
        </div>
        <div className="flex items-center">
          <Calendar className="w-4 h-4 mr-1" />
          {new Date(job.createdAt).toLocaleDateString()}
        </div>
      </div>

      <div className="flex gap-2">
        <Link href="/screening" className="flex-1">
          <Button className="w-full btn-primary text-sm">View Candidates</Button>
        </Link>
        <Button className="btn-secondary text-sm">Edit</Button>
      </div>
    </div>
  )
}
