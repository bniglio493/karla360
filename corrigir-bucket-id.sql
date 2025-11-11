-- ============================================
-- CORRIGIR BUCKET_ID DA POLICY DE LEITURA
-- ============================================

-- Remover a policy com bucket_id incorreto
DROP POLICY IF EXISTS "imagens_de_propriedade_de_leitura_públic" ON storage.objects;

-- Criar a policy correta
CREATE POLICY "public_read_property_images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'property-images');

-- ============================================
-- VERIFICAR SE CORRIGIU
-- ============================================
SELECT 
  policyname as "Nome da Policy",
  cmd as "Operação",
  qual as "Condição"
FROM pg_policies 
WHERE schemaname = 'storage' 
  AND tablename = 'objects'
  AND policyname LIKE '%property_images%'
ORDER BY policyname;
