'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { projectService } from '@/lib/projectService'
import { type Project } from '@/lib/supabase'
import toast, { Toaster } from 'react-hot-toast'

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      const data = await projectService.getProjects()
      setProjects(data)
    } catch (error) {
      toast.error('Failed to load projects')
      console.error('Error loading projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return

    try {
      await projectService.deleteProject(id)
      setProjects(projects.filter(p => p.id !== id))
      toast.success('Project deleted successfully')
    } catch (error) {
      toast.error('Failed to delete project')
      console.error('Error deleting project:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading projects...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <Link 
            href="/projects/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create New Project
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl text-gray-600 mb-4">No projects yet</h2>
            <Link 
              href="/projects/new"
              className="text-blue-600 hover:text-blue-700"
            >
              Create your first project
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <div key={project.id} className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                {project.summary && (
                  <p className="text-gray-600 mb-4 line-clamp-3">{project.summary}</p>
                )}
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.live_link && (
                    <a 
                      href={project.live_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded"
                    >
                      Live Demo
                    </a>
                  )}
                  {project.github_link && (
                    <a 
                      href={project.github_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded"
                    >
                      GitHub
                    </a>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <Link 
                    href={`/projects/${project.id}`}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    View Details
                  </Link>
                  <div className="flex gap-2">
                    <Link 
                      href={`/projects/${project.id}/edit`}
                      className="text-sm text-yellow-600 hover:text-yellow-700"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={() => handleDelete(project.id)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Toaster position="top-right" />
    </div>
  )
}