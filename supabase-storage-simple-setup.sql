-- Alternative setup for Supabase Storage with simpler policies

-- 1. Create storage bucket for project images (if not already created)
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Drop any existing policies for this bucket
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete images" ON storage.objects;

-- 3. Create simple policies that allow public access
CREATE POLICY "Allow public read" ON storage.objects FOR SELECT USING (bucket_id = 'project-images');
CREATE POLICY "Allow public insert" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'project-images');
CREATE POLICY "Allow public update" ON storage.objects FOR UPDATE USING (bucket_id = 'project-images');
CREATE POLICY "Allow public delete" ON storage.objects FOR DELETE USING (bucket_id = 'project-images');

-- Note: This setup allows anyone to upload, update, and delete images.
-- For production use, you might want to add authentication requirements.