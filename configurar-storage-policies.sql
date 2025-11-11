-- ============================================
-- CONFIGURAÇÃO DE POLICIES - SUPABASE STORAGE
-- Bucket: property-images
-- ============================================

-- POLICY 1: Public Read (Qualquer pessoa pode VER as fotos)
-- Necessário para portais imobiliários públicos
CREATE POLICY "public_read_property_images"
ON storage.objects FOR SELECT
USING (bucket_id = 'property-images');

-- POLICY 2: Authenticated Upload (Usuários autenticados podem fazer UPLOAD)
CREATE POLICY "authenticated_upload_property_images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'property-images' 
  AND auth.role() = 'authenticated'
);

-- POLICY 3: Owner Update (Dono da propriedade pode ATUALIZAR)
-- Permite definir capa, reordenar, etc
CREATE POLICY "owner_update_property_images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'property-images' 
  AND EXISTS (
    SELECT 1 FROM properties
    WHERE properties.id = (storage.foldername(name))[1]::uuid
    AND properties.user_id = auth.uid()
  )
);

-- POLICY 4: Owner Delete (Dono da propriedade pode DELETAR)
CREATE POLICY "owner_delete_property_images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'property-images' 
  AND EXISTS (
    SELECT 1 FROM properties
    WHERE properties.id = (storage.foldername(name))[1]::uuid
    AND properties.user_id = auth.uid()
  )
);

-- ============================================
-- ✅ PRONTO! 4 POLICIES CRIADAS
-- ============================================

-- Para verificar se foram criadas:
-- SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';

