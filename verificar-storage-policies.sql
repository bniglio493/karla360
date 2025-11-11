-- ============================================
-- VERIFICAR POLICIES DO STORAGE
-- ============================================

-- Lista todas as policies do bucket property-images
SELECT 
  policyname as "Nome da Policy",
  cmd as "Operação",
  qual as "Condição"
FROM pg_policies 
WHERE schemaname = 'storage' 
  AND tablename = 'objects'
  AND policyname LIKE '%property_images%'
ORDER BY policyname;

-- ============================================
-- O QUE VOCÊ DEVE VER:
-- ============================================
-- 4 linhas na tabela com os nomes:
-- 1. authenticated_upload_property_images (INSERT)
-- 2. owner_delete_property_images (DELETE)
-- 3. owner_update_property_images (UPDATE)
-- 4. public_read_property_images (SELECT)
--
-- Se ver as 4, está PERFEITO! ✅
-- ============================================

