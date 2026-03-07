
-- Add avatar_config JSONB column to profiles
ALTER TABLE public.profiles ADD COLUMN avatar_config jsonb DEFAULT '{"head": "circle", "body": "rounded", "color": "#9CA3AF", "pattern": "solid"}';

-- Create storage bucket for custom avatar patterns
INSERT INTO storage.buckets (id, name, public) VALUES ('avatar-patterns', 'avatar-patterns', true);

-- RLS for avatar-patterns bucket
CREATE POLICY "Anyone can view avatar patterns"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatar-patterns');

CREATE POLICY "Authenticated users can upload avatar patterns"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'avatar-patterns' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own avatar patterns"
ON storage.objects FOR DELETE
USING (bucket_id = 'avatar-patterns' AND auth.uid()::text = (storage.foldername(name))[1]);
