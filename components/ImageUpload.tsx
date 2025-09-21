'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import { imageUploadService } from '@/lib/imageUpload'
import toast from 'react-hot-toast'

interface ImageUploadProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  projectSlug: string
  maxImages?: number
}

export default function ImageUpload({ 
  images, 
  onImagesChange, 
  projectSlug,
  maxImages = 10 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return

    // Check if adding these files would exceed the limit
    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`)
      return
    }

    setUploading(true)
    
    try {
      const uploadResults = await imageUploadService.uploadMultipleImages(files, projectSlug)
      
      const successfulUploads = uploadResults
        .filter(result => result.success && result.url)
        .map(result => result.url!)

      const failedUploads = uploadResults.filter(result => !result.success)

      if (successfulUploads.length > 0) {
        onImagesChange([...images, ...successfulUploads])
        toast.success(`${successfulUploads.length} image(s) uploaded successfully`)
      }

      if (failedUploads.length > 0) {
        failedUploads.forEach(result => {
          toast.error(result.error || 'Upload failed')
        })
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Failed to upload images')
    } finally {
      setUploading(false)
    }
  }, [images, onImagesChange, projectSlug, maxImages])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter(file => 
        file.type.startsWith('image/')
      )
      
      if (files.length === 0) {
        toast.error('Please select only image files')
        return
      }

      handleFiles(files)
    }
  }, [handleFiles])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files)
      handleFiles(files)
    }
  }, [handleFiles])

  const handleRemoveImage = useCallback((index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    onImagesChange(newImages)
    toast.success('Image removed')
  }, [images, onImagesChange])

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      {/* Drag and Drop Zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
          ${uploading ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
        />
        
        <div className="space-y-2">
          <div className="text-gray-600">
            {uploading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span>Uploading...</span>
              </div>
            ) : (
              <>
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg font-medium">Drop images here or click to upload</p>
                <p className="text-sm text-gray-500">
                  Supports: JPG, PNG, GIF, WebP (max 5MB each)
                </p>
                <p className="text-xs text-gray-400">
                  {images.length}/{maxImages} images
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((imageUrl, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square relative overflow-hidden rounded-lg border border-gray-200">
                <Image
                  src={imageUrl}
                  alt={`Upload ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Manual URL Input (fallback) */}
      <details className="border border-gray-200 rounded-lg">
        <summary className="cursor-pointer p-3 text-sm text-gray-600 hover:bg-gray-50">
          Or add image URL manually
        </summary>
        <div className="p-3 border-t border-gray-200">
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com/image.jpg"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const input = e.target as HTMLInputElement
                  const url = input.value.trim()
                  if (url) {
                    if (images.length >= maxImages) {
                      toast.error(`Maximum ${maxImages} images allowed`)
                      return
                    }
                    onImagesChange([...images, url])
                    input.value = ''
                    toast.success('Image URL added')
                  }
                }
              }}
            />
            <button
              type="button"
              onClick={(e) => {
                const input = (e.target as HTMLButtonElement).previousElementSibling as HTMLInputElement
                const url = input.value.trim()
                if (url) {
                  if (images.length >= maxImages) {
                    toast.error(`Maximum ${maxImages} images allowed`)
                    return
                  }
                  onImagesChange([...images, url])
                  input.value = ''
                  toast.success('Image URL added')
                }
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        </div>
      </details>
    </div>
  )
}