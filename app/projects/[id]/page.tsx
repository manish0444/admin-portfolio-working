'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { projectService } from '@/lib/projectService'
import { type Project } from '@/lib/supabase'
import toast, { Toaster } from 'react-hot-toast'

// Dynamically import markdown preview to avoid SSR issues
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default.Markdown),
  { ssr: false }
)

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProject = useCallback(async () => {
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
    } finally {
      setLoading(false)
    }
  }, [params.id, router])

  useEffect(() => {
    loadProject()
  }, [loadProject])

  const handleDelete = async () => {
    if (!project || !confirm('Are you sure you want to delete this project?')) return

    try {
      await projectService.deleteProject(project.id)
      toast.success('Project deleted successfully')
      router.push('/')
    } catch (error) {
      toast.error('Failed to delete project')
      console.error('Error deleting project:', error)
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.title}</h1>
              <p className="text-sm text-gray-500">Slug: {project.slug}</p>
            </div>
            <div className="flex gap-2">
              <Link 
                href={`/projects/${project.id}/edit`}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
              >
                Edit
              </Link>
              <button 
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>

          {project.summary && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Summary</h2>
              <p className="text-gray-700">{project.summary}</p>
            </div>
          )}

          {project.description && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Description</h2>
              <p className="text-gray-700">{project.description}</p>
            </div>
          )}

          {project.images && project.images.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Images</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.images.map((image, index) => (
                  <div key={index} className="relative w-full h-48">
                    <Image
                      src={image}
                      alt={`Project image ${index + 1}`}
                      fill
                      className="object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4 mb-6">
            {project.live_link && (
              <a
                href={project.live_link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                View Live Demo
              </a>
            )}
            {project.github_link && (
              <a
                href={project.github_link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition-colors"
              >
                View on GitHub
              </a>
            )}
          </div>

          {project.content && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-4">Content</h2>
              <div className="prose max-w-none" data-color-mode="light">
                <MDEditor source={project.content} />
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Created: {new Date(project.created_at).toLocaleDateString()}
              {project.updated_at !== project.created_at && (
                <span> • Updated: {new Date(project.updated_at).toLocaleDateString()}</span>
              )}
            </p>
          </div>

          <div className="mt-6">
            <Link 
              href="/"
              className="text-blue-600 hover:text-blue-700"
            >
              ← Back to Projects
            </Link>
          </div>
        </div>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}