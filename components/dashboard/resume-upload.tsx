"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Upload, File, X, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useApiMutation } from "@/hooks/use-api"
import { apiService } from "@/lib/api"

interface UploadedFile {
  file: File
  status: "pending" | "uploading" | "completed" | "error"
  progress: number
  error?: string
}

export default function ResumeUpload() {
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const { toast } = useToast()

  // Get presigned URL mutation
  const { mutate: getPresignedUrl } = useApiMutation(({ fileName, fileType }: { fileName: string; fileType: string }) =>
    apiService.getPresignedUrl(fileName, fileType),
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      const files = Array.from(e.dataTransfer.files).filter(
        (file) => file.type === "application/pdf" || file.name.endsWith(".pdf"),
      )

      if (files.length > 0) {
        const newFiles = files.map((file) => ({
          file,
          status: "pending" as const,
          progress: 0,
        }))
        setUploadedFiles((prev) => [...prev, ...newFiles])
      } else {
        toast({
          title: "Invalid file type",
          description: "Please upload PDF files only.",
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(
      (file) => file.type === "application/pdf" || file.name.endsWith(".pdf"),
    )

    if (files.length > 0) {
      const newFiles = files.map((file) => ({
        file,
        status: "pending" as const,
        progress: 0,
      }))
      setUploadedFiles((prev) => [...prev, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const uploadFile = async (fileIndex: number) => {
    const fileData = uploadedFiles[fileIndex]
    if (!fileData || fileData.status === "uploading") return

    try {
      // Update status to uploading
      setUploadedFiles((prev) => prev.map((f, i) => (i === fileIndex ? { ...f, status: "uploading", progress: 0 } : f)))

      // Check if API is configured
      if (!process.env.NEXT_PUBLIC_API_GATEWAY_URL || process.env.NEXT_PUBLIC_API_GATEWAY_URL.includes("your-api-id")) {
        // Simulate upload for development
        console.warn("API Gateway not configured. Simulating file upload for development.")

        // Simulate upload progress
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise((resolve) => setTimeout(resolve, 100))
          setUploadedFiles((prev) => prev.map((f, i) => (i === fileIndex ? { ...f, progress } : f)))
        }

        setUploadedFiles((prev) =>
          prev.map((f, i) => (i === fileIndex ? { ...f, status: "completed", progress: 100 } : f)),
        )

        toast({
          title: "Upload successful! (Development Mode)",
          description: `${fileData.file.name} has been uploaded successfully.`,
        })
        return
      }

      // Get presigned URL
      const presignedResponse = await getPresignedUrl({
        fileName: fileData.file.name,
        fileType: fileData.file.type,
      })

      if (!presignedResponse) {
        throw new Error("Failed to get upload URL")
      }

      // For development, if we get a mock URL, simulate the upload
      if (presignedResponse.uploadUrl.includes("mock-s3-url")) {
        // Simulate upload progress
        for (let progress = 0; progress <= 100; progress += 20) {
          await new Promise((resolve) => setTimeout(resolve, 200))
          setUploadedFiles((prev) => prev.map((f, i) => (i === fileIndex ? { ...f, progress } : f)))
        }

        setUploadedFiles((prev) =>
          prev.map((f, i) => (i === fileIndex ? { ...f, status: "completed", progress: 100 } : f)),
        )

        toast({
          title: "Upload successful! (Development Mode)",
          description: `${fileData.file.name} has been uploaded successfully.`,
        })
        return
      }

      // Real S3 upload with progress tracking
      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100)
          setUploadedFiles((prev) => prev.map((f, i) => (i === fileIndex ? { ...f, progress } : f)))
        }
      })

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          setUploadedFiles((prev) =>
            prev.map((f, i) => (i === fileIndex ? { ...f, status: "completed", progress: 100 } : f)),
          )
          toast({
            title: "Upload successful!",
            description: `${fileData.file.name} has been uploaded successfully.`,
          })
        } else {
          throw new Error("Upload failed")
        }
      })

      xhr.addEventListener("error", () => {
        throw new Error("Upload failed")
      })

      xhr.open("PUT", presignedResponse.uploadUrl)
      xhr.setRequestHeader("Content-Type", fileData.file.type)
      xhr.send(fileData.file)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Upload failed"
      setUploadedFiles((prev) =>
        prev.map((f, i) => (i === fileIndex ? { ...f, status: "error", error: errorMessage } : f)),
      )
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  const uploadAllFiles = async () => {
    const pendingFiles = uploadedFiles
      .map((file, index) => ({ file, index }))
      .filter(({ file }) => file.status === "pending")

    for (const { index } of pendingFiles) {
      await uploadFile(index)
    }
  }

  const getStatusIcon = (status: UploadedFile["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-400" />
      case "uploading":
        return <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
      case "error":
        return <X className="w-4 h-4 text-red-400" />
      default:
        return <File className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: UploadedFile["status"]) => {
    switch (status) {
      case "completed":
        return "border-green-500/30 bg-green-500/10"
      case "uploading":
        return "border-blue-500/30 bg-blue-500/10"
      case "error":
        return "border-red-500/30 bg-red-500/10"
      default:
        return "border-gray-700"
    }
  }

  return (
    <div className="glass-effect rounded-xl p-6">
      <h2 className="text-xl font-semibold text-white mb-4">Resume Upload</h2>

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
          isDragOver ? "border-white bg-gray-800/50" : "border-gray-600 hover:border-gray-500"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-white font-medium mb-2">Drop your resume files here</p>
        <p className="text-gray-400 text-sm mb-4">or click to browse (PDF files only)</p>

        <input type="file" multiple accept=".pdf" onChange={handleFileSelect} className="hidden" id="resume-upload" />
        <label htmlFor="resume-upload">
          <Button className="btn-secondary cursor-pointer">Browse Files</Button>
        </label>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="text-sm font-medium text-gray-300">Files:</h3>
          {uploadedFiles.map((fileData, index) => (
            <div
              key={index}
              className={`flex items-center justify-between bg-gray-800 rounded-lg p-3 border ${getStatusColor(fileData.status)}`}
            >
              <div className="flex items-center flex-1">
                {getStatusIcon(fileData.status)}
                <div className="ml-3 flex-1">
                  <span className="text-sm text-gray-300 truncate block">{fileData.file.name}</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{(fileData.file.size / 1024 / 1024).toFixed(1)} MB</span>
                    {fileData.status === "uploading" && (
                      <span className="text-xs text-blue-400">{fileData.progress}%</span>
                    )}
                    {fileData.status === "error" && <span className="text-xs text-red-400">{fileData.error}</span>}
                  </div>
                  {fileData.status === "uploading" && (
                    <div className="w-full bg-gray-700 rounded-full h-1 mt-1">
                      <div
                        className="bg-blue-400 h-1 rounded-full transition-all duration-300"
                        style={{ width: `${fileData.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {fileData.status === "pending" && (
                  <Button onClick={() => uploadFile(index)} size="sm" className="btn-primary text-xs">
                    Upload
                  </Button>
                )}
                {fileData.status !== "uploading" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(index)}
                    className="text-gray-400 hover:text-red-400 h-8 w-8"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          {uploadedFiles.some((f) => f.status === "pending") && (
            <Button onClick={uploadAllFiles} className="w-full btn-primary mt-4">
              <Upload className="w-4 h-4 mr-2" />
              Upload All Files
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
