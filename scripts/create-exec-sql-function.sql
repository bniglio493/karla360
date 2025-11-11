-- Criar função temporária para executar SQL dinâmico
CREATE OR REPLACE FUNCTION exec_sql(sql_query TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  EXECUTE sql_query;
  RETURN 'OK';
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Erro ao executar SQL: %', SQLERRM;
END;
$$;

