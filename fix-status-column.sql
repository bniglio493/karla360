-- Corrigir tipo da coluna status para message_status
ALTER TABLE messages 
  ALTER COLUMN status TYPE message_status 
  USING (
    CASE 
      WHEN status::text IN ('SENT', 'DELIVERED', 'READ', 'FAILED') 
      THEN status::text::message_status
      ELSE 'SENT'::message_status
    END
  );

ALTER TABLE messages 
  ALTER COLUMN status SET DEFAULT 'SENT'::message_status;

