-- ═══════════════════════════════════════════════════════════════════════════════
-- 🔧 DM SYSTEM MIGRATION
-- Direct Messages tabloları
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── DM CHANNELS ───
CREATE TABLE IF NOT EXISTS dm_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── DM PARTICIPANTS ───
CREATE TABLE IF NOT EXISTS dm_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dm_id UUID REFERENCES dm_channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(dm_id, user_id)
);

-- ─── INDEXES ───
CREATE INDEX IF NOT EXISTS idx_dm_participants_user ON dm_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_dm_participants_dm ON dm_participants(dm_id);

-- ─── RLS ───
ALTER TABLE dm_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE dm_participants ENABLE ROW LEVEL SECURITY;

-- DM Channels Policies
DROP POLICY IF EXISTS "Users can view their DMs" ON dm_channels;
CREATE POLICY "Users can view their DMs" ON dm_channels
    FOR SELECT USING (
        id IN (SELECT dm_id FROM dm_participants WHERE user_id = auth.uid())
    );

DROP POLICY IF EXISTS "Users can create DMs" ON dm_channels;
CREATE POLICY "Users can create DMs" ON dm_channels
    FOR INSERT WITH CHECK (true);

-- DM Participants Policies
DROP POLICY IF EXISTS "Users can view participants of their DMs" ON dm_participants;
CREATE POLICY "Users can view participants of their DMs" ON dm_participants
    FOR SELECT USING (
        dm_id IN (SELECT dm_id FROM dm_participants WHERE user_id = auth.uid())
    );

DROP POLICY IF EXISTS "Users can add participants" ON dm_participants;
CREATE POLICY "Users can add participants" ON dm_participants
    FOR INSERT WITH CHECK (true);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_dm_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE dm_channels SET updated_at = now() WHERE id = NEW.dm_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_dm_updated ON dm_participants;
CREATE TRIGGER trigger_dm_updated
AFTER INSERT ON dm_participants
FOR EACH ROW EXECUTE FUNCTION update_dm_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════════
-- ✅ DM SYSTEM COMPLETE
-- ═══════════════════════════════════════════════════════════════════════════════
