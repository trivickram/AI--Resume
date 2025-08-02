"use client"

import type React from "react"

import { useState } from "react"
import { Calendar, Clock, Video, MapPin, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"

interface Candidate {
  id: string
  name: string
  email: string
}

interface InterviewSchedulerModalProps {
  candidate: Candidate | null
  isOpen: boolean
  onClose: () => void
}

export default function InterviewSchedulerModal({ candidate, isOpen, onClose }: InterviewSchedulerModalProps) {
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    duration: "60",
    type: "video",
    location: "",
    interviewer: "",
    notes: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      toast({
        title: "Interview scheduled successfully!",
        description: `Interview with ${candidate?.name} has been scheduled for ${formData.date} at ${formData.time}.`,
      })

      setFormData({
        date: "",
        time: "",
        duration: "60",
        type: "video",
        location: "",
        interviewer: "",
        notes: "",
      })
      onClose()
    }, 1000)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  if (!candidate) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Schedule Interview</DialogTitle>
          <p className="text-gray-400">Schedule an interview with {candidate.name}</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="date" className="text-sm font-medium text-gray-300">
                Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="date"
                  name="date"
                  type="date"
                  required
                  value={formData.date}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="time" className="text-sm font-medium text-gray-300">
                Time *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="time"
                  name="time"
                  type="time"
                  required
                  value={formData.time}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Duration</label>
              <Select
                value={formData.duration}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, duration: value }))}
              >
                <SelectTrigger className="input-field">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Interview Type</label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value }))}
              >
                <SelectTrigger className="input-field">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="video">Video Call</SelectItem>
                  <SelectItem value="phone">Phone Call</SelectItem>
                  <SelectItem value="in-person">In Person</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {formData.type === "video" && (
            <div className="space-y-2">
              <label htmlFor="location" className="text-sm font-medium text-gray-300">
                Meeting Link
              </label>
              <div className="relative">
                <Video className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="location"
                  name="location"
                  type="url"
                  placeholder="https://zoom.us/j/..."
                  value={formData.location}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                />
              </div>
            </div>
          )}

          {formData.type === "in-person" && (
            <div className="space-y-2">
              <label htmlFor="location" className="text-sm font-medium text-gray-300">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="Office address or meeting room"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="interviewer" className="text-sm font-medium text-gray-300">
              Interviewer
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                id="interviewer"
                name="interviewer"
                type="text"
                placeholder="Interviewer name"
                value={formData.interviewer}
                onChange={handleInputChange}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium text-gray-300">
              Additional Notes
            </label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Any additional information or preparation notes..."
              value={formData.notes}
              onChange={handleInputChange}
              className="input-field min-h-[100px] resize-none"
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
                  Scheduling...
                </div>
              ) : (
                <>
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Interview
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
