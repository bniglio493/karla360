-- Create reminders table
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('call', 'email', 'meeting', 'follow_up', 'proposal')),
    title TEXT NOT NULL,
    description TEXT,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    completed BOOLEAN DEFAULT false,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL
);

-- Create index for performance
CREATE INDEX idx_reminders_lead_id ON reminders(lead_id);
CREATE INDEX idx_reminders_due_date ON reminders(due_date);
CREATE INDEX idx_reminders_organization_id ON reminders(organization_id);

-- Enable RLS
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view reminders from their organization" ON reminders
    FOR SELECT USING (
        organization_id IN (
            SELECT id FROM organizations 
            WHERE id IN (
                SELECT organization_id FROM memberships 
                WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can insert reminders for their organization" ON reminders
    FOR INSERT WITH CHECK (
        organization_id IN (
            SELECT id FROM organizations 
            WHERE id IN (
                SELECT organization_id FROM memberships 
                WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can update reminders from their organization" ON reminders
    FOR UPDATE USING (
        organization_id IN (
            SELECT id FROM organizations 
            WHERE id IN (
                SELECT organization_id FROM memberships 
                WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can delete reminders from their organization" ON reminders
    FOR DELETE USING (
        organization_id IN (
            SELECT id FROM organizations 
            WHERE id IN (
                SELECT organization_id FROM memberships 
                WHERE user_id = auth.uid()
            )
        )
    );
