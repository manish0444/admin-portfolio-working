import ProjectForm from '@/components/ProjectForm'
import { Toaster } from 'react-hot-toast'

export default function NewProjectPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <ProjectForm />
      <Toaster position="top-right" />
    </div>
  )
}