/* eslint-disable @typescript-eslint/no-unused-vars */
import { supabase } from './supabase'

export type UploadResult = {
  success: boolean
  url?: string
  error?: string
}

export const imageUploadService = {
  // Upload a single file to Supabase storage
  async uploadImage(file: File, projectSlug: string): Promise<UploadResult> {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        return { success: false, error: 'File must be an image' }
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size > maxSize) {
        return { success: false, error: 'File size must be less than 5MB' }
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${projectSlug}-${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `projects/${fileName}`

      // Upload to Supabase storage
      const { data, error } = await supabase.storage
        .from('project-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        console.error('Upload error:', error)
        return { success: false, error: error.message }
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('project-images')
        .getPublicUrl(filePath)

      return { success: true, url: publicUrl }
    } catch (error) {
      console.error('Unexpected error during upload:', error)
      return { success: false, error: 'Unexpected error occurred' }
    }
  },

  // Upload multiple files
  async uploadMultipleImages(files: File[], projectSlug: string): Promise<UploadResult[]> {
    const uploadPromises = files.map(file => this.uploadImage(file, projectSlug))
    return Promise.all(uploadPromises)
  },

  // Delete image from storage (optional cleanup)
  async deleteImage(imageUrl: string): Promise<boolean> {
    try {
      // Extract file path from URL
      const urlParts = imageUrl.split('/')
      const filePath = urlParts.slice(-2).join('/') // Get 'projects/filename.ext'

      const { error } = await supabase.storage
        .from('project-images')
        .remove([filePath])

      if (error) {
        console.error('Delete error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error during delete:', error)
      return false
    }
  }
}