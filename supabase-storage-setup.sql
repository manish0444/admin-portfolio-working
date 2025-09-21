-- Create storage bucket for project images
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', true);

-- Note: RLS is already enabled by default on storage.objects in Supabase
-- No need to manually enable it

-- Create policy to allow public read access to project images
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'project-images');

-- Create policy to allow anyone to upload images (for portfolio project)
CREATE POLICY "Anyone can upload images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'project-images');

-- Create policy to allow anyone to update images
CREATE POLICY "Anyone can update images" ON storage.objects FOR UPDATE USING (bucket_id = 'project-images');

-- Create policy to allow anyone to delete images
CREATE POLICY "Anyone can delete images" ON storage.objects FOR DELETE USING (bucket_id = 'project-images');

-- Alternative: If you want to restrict to authenticated users only, use these instead:
-- CREATE POLICY "Authenticated users can upload images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'project-images' AND auth.role() = 'authenticated');
-- CREATE POLICY "Authenticated users can update images" ON storage.objects FOR UPDATE USING (bucket_id = 'project-images' AND auth.role() = 'authenticated');
-- CREATE POLICY "Authenticated users can delete images" ON storage.objects FOR DELETE USING (bucket_id = 'project-images' AND auth.role() = 'authenticated');

-- Optional: Create policy for anonymous uploads (if you want to allow uploads without authentication)
-- CREATE POLICY "Anyone can upload images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'project-images');

-- Note: Run this SQL in your Supabase SQL editor to set up the storage bucket