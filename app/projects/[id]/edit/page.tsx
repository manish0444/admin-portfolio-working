'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ProjectForm from '@/components/ProjectForm'
import { projectService, type Project } from '@/lib/projectService'
import toast, { Toaster } from 'react-hot-toast'

export default function EditProjectPage() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProject()
  }, [params.id])

  const loadProject = async () => {
    try {
      const id = params.id as string
      const data = await projectService.getProject(id)
      
      if (!data) {
        toast.error('Project not found')
        router.push('/')
        return
      }
      
      setProject(data)
    } catch (error) {
      toast.error('Failed to load project')
      console.error('Error loading project:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading project...</div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Project not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ProjectForm project={project} isEditing={true} />
      <Toaster position="top-right" />
    </div>
  )
}