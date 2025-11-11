-- Migration: Create Documents Table
-- Description: Creates a documents table for managing organization documents with file storage support

-- Create document_status enum
DO $$ BEGIN
  CREATE TYPE document_status AS ENUM ('approved', 'pending', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create document_type enum
DO $$ BEGIN
  CREATE TYPE document_type AS ENUM ('contract', 'images', 'video', 'report', 'blueprint', 'other');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- File info
    name TEXT NOT NULL,
    filename TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT,
    format TEXT,
    
    -- Document metadata
    type document_type NOT NULL DEFAULT 'other',
    category TEXT NOT NULL,
    description TEXT,
    tags TEXT[] DEFAULT '{}',
    status document_status DEFAULT 'pending',
    
    -- Relationships
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
    contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
    
    -- Metadata
    is_public BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    download_count INTEGER DEFAULT 0,
    version TEXT DEFAULT '1.0',
    
    -- Timestamps
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_modified TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    
    -- User info
    uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL,
    
    -- Metadata JSONB
    metadata JSONB DEFAULT '{}'
);

-- Create indexes
CREATE INDEX idx_documents_organization_id ON documents(organization_id);
CREATE INDEX idx_documents_type ON documents(type);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_category ON documents(category);
CREATE INDEX idx_documents_property_id ON documents(property_id);
CREATE INDEX idx_documents_lead_id ON documents(lead_id);
CREATE INDEX idx_documents_contact_id ON documents(contact_id);
CREATE INDEX idx_documents_uploaded_by ON documents(uploaded_by);
CREATE INDEX idx_documents_uploaded_at ON documents(uploaded_at DESC);
CREATE INDEX idx_documents_is_deleted ON documents(is_deleted) WHERE is_deleted = false;

-- Create GIN index for full-text search on tags
CREATE INDEX idx_documents_tags ON documents USING GIN(tags);

-- Create GIN index for metadata JSONB search
CREATE INDEX idx_documents_metadata ON documents USING GIN(metadata);

-- Add trigger for updated_at
CREATE TRIGGER update_documents_updated_at 
  BEFORE UPDATE ON documents 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Policy: Users can view documents from their organization
CREATE POLICY "Users can view documents from their organization" 
  ON documents FOR SELECT 
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
    AND is_deleted = false
  );

-- Policy: Users can insert documents to their organization
CREATE POLICY "Users can insert documents to their organization" 
  ON documents FOR INSERT 
  WITH CHECK (
    organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
  );

-- Policy: Users can update documents from their organization
CREATE POLICY "Users can update documents from their organization" 
  ON documents FOR UPDATE 
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
  );

-- Policy: Users can delete documents from their organization
CREATE POLICY "Users can delete documents from their organization" 
  ON documents FOR DELETE 
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
  );

-- Create storage bucket for documents (commented out - needs to be run manually in Supabase dashboard)
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('documents', 'documents', true)
-- ON CONFLICT (id) DO NOTHING;

-- Storage policy: Allow authenticated users to upload documents
-- CREATE POLICY "Allow authenticated users to upload documents"
--   ON storage.objects FOR INSERT
--   WITH CHECK (
--     bucket_id = 'documents' 
--     AND auth.role() = 'authenticated'
--   );

-- Storage policy: Allow authenticated users to view documents
-- CREATE POLICY "Allow authenticated users to view documents"
--   ON storage.objects FOR SELECT
--   USING (
--     bucket_id = 'documents'
--     AND auth.role() = 'authenticated'
--   );

-- Storage policy: Allow authenticated users to delete their documents
-- CREATE POLICY "Allow authenticated users to delete documents"
--   ON storage.objects FOR DELETE
--   USING (
--     bucket_id = 'documents'
--     AND auth.role() = 'authenticated'
--   );

COMMENT ON TABLE documents IS 'Stores organization documents with file metadata';
COMMENT ON COLUMN documents.file_url IS 'Public URL to the file in storage';
COMMENT ON COLUMN documents.file_path IS 'Internal storage path';
COMMENT ON COLUMN documents.download_count IS 'Number of times the file has been downloaded';
COMMENT ON COLUMN documents.version IS 'Document version (e.g., 1.0, 2.1)';
