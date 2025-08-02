"use client"

import type React from "react"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Job } from "@/lib/api"

interface CreateJobModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (jobData: Omit<Job, "id" | "candidates" | "createdAt" | "createdBy">) => void
  isLoading?: boolean
}

export default function CreateJobModal({ isOpen, onClose, onSubmit, isLoading = false }: CreateJobModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    skills: "",
    experience: "",
    status: "active" as const,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const skillsArray = formData.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill.length > 0)

    onSubmit({
      title: formData.title,
      description: formData.description,
      skills: skillsArray,
      experience: formData.experience,
      status: formData.status,
    })

    // Reset form
    setFormData({
      title: "",
      description: "",
      skills: "",
      experience: "",
      status: "active",
    })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Create New Job</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-gray-300">
              Job Title *
            </label>
            <Input
              id="title"
              name="title"
              type="text"
              required
              placeholder="e.g. Senior Frontend Developer"
              value={formData.title}
              onChange={handleInputChange}
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-gray-300">
              Job Description *
            </label>
            <Textarea
              id="description"
              name="description"
              required
              placeholder="Describe the role, responsibilities, and requirements..."
              value={formData.description}
              onChange={handleInputChange}
              className="input-field min-h-[120px] resize-none"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="skills" className="text-sm font-medium text-gray-300">
              Required Skills *
            </label>
            <Input
              id="skills"
              name="skills"
              type="text"
              required
              placeholder="React, TypeScript, Node.js (comma-separated)"
              value={formData.skills}
              onChange={handleInputChange}
              className="input-field"
            />
            <p className="text-xs text-gray-400">Enter skills separated by commas</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="experience" className="text-sm font-medium text-gray-300">
              Experience Range *
            </label>
            <Input
              id="experience"
              name="experience"
              type="text"
              required
              placeholder="e.g. 3-5 years"
              value={formData.experience}
              onChange={handleInputChange}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="btn-primary">
              {isLoading ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-gray-600 border-t-gray-900 rounded-full animate-spin mr-2"></div>
                  Creating...
                </div>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Job
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
