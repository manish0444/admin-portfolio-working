# Image Upload Setup Instructions

This project includes a drag-and-drop image upload feature that stores images in Supabase Storage.

## Setup Required

### 1. Create Supabase Storage Bucket

Run the SQL commands in `supabase-storage-setup.sql` in your Supabase SQL editor:

1. Go to your Supabase project dashboard
2. Navigate to "SQL Editor"
3. Copy and paste the contents of `supabase-storage-setup.sql`
4. Click "Run" to execute the SQL

This will:
- Create a public storage bucket named `project-images`
- Set up the necessary Row Level Security (RLS) policies
- Allow public read access to images
- Allow authenticated users to upload, update, and delete images

### 2. Environment Variables

Make sure your `.env.local` file contains the required Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Schema

Your projects table should already be set up with the schema provided:

```sql
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  summary TEXT,
  content TEXT,
  images TEXT[], -- Array of image URLs
  live_link VARCHAR(500),
  github_link VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

## Features

### Image Upload Component

The `ImageUpload` component provides:

- **Drag & Drop**: Drag images directly onto the upload zone
- **Click to Upload**: Click the upload zone to open file picker
- **Multiple File Support**: Upload multiple images at once
- **File Validation**: Ensures only image files are uploaded (max 5MB each)
- **Progress Indication**: Shows upload progress with spinner
- **Image Previews**: Displays uploaded images in a grid
- **Remove Images**: Click the × button to remove images
- **Manual URL Input**: Fallback option to add image URLs manually
- **Upload Limit**: Configurable maximum number of images (default: 10)

### Supported Formats

- JPEG/JPG
- PNG
- GIF
- WebP
- Maximum file size: 5MB per image

### Storage Structure

Images are stored in Supabase Storage with the following structure:
```
project-images/
└── projects/
    ├── project-slug-timestamp-random.jpg
    ├── project-slug-timestamp-random.png
    └── ...
```

## Usage

The image upload is integrated into the ProjectForm component. When creating or editing a project:

1. Fill in the project title (this generates the slug used for file naming)
2. Scroll to the "Images" section
3. Drag and drop images or click to upload
4. Images are automatically uploaded to Supabase Storage
5. Image URLs are added to the project's images array
6. Preview images are shown with remove buttons

## Error Handling

The component handles various error scenarios:
- File type validation (only images allowed)
- File size validation (max 5MB)
- Upload failures (network issues, storage errors)
- Maximum image count enforcement
- User feedback via toast notifications

## Security

- Storage bucket is configured for public read access (for displaying images)
- Upload permissions require authentication (can be modified in SQL setup)
- File type and size validation on both client and server side
- RLS policies protect against unauthorized access