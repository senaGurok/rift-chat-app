-- =============================================
-- DM Realtime Features: Typing & Read Status
-- =============================================

-- 1. TYPING STATUS TABLE
-- Tracks who is currently typing in a DM channel
CREATE TABLE IF NOT EXISTS dm_typing_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dm_channel_id UUID NOT NULL REFERENCES dm_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  is_typing BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(dm_channel_id, user_id)
);

-- 2. READ STATUS TABLE
-- Tracks when each user last read a DM channel (for unread count)
CREATE TABLE IF NOT EXISTS dm_read_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dm_channel_id UUID NOT NULL REFERENCES dm_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(dm_channel_id, user_id)
);

-- 3. RLS POLICIES FOR TYPING STATUS
ALTER TABLE dm_typing_status ENABLE ROW LEVEL SECURITY;

-- Users can view typing status in channels they participate in
CREATE POLICY "dm_typing_select" ON dm_typing_status
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM dm_participants
      WHERE dm_id = dm_typing_status.dm_channel_id
      AND user_id = auth.uid()
    )
  );

-- Users can insert/update their own typing status
CREATE POLICY "dm_typing_upsert" ON dm_typing_status
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "dm_typing_update" ON dm_typing_status
  FOR UPDATE USING (user_id = auth.uid());

-- 4. RLS POLICIES FOR READ STATUS
ALTER TABLE dm_read_status ENABLE ROW LEVEL SECURITY;

-- Users can only see their own read status
CREATE POLICY "dm_read_select" ON dm_read_status
  FOR SELECT USING (user_id = auth.uid());

-- Users can insert/update their own read status
CREATE POLICY "dm_read_insert" ON dm_read_status
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "dm_read_update" ON dm_read_status
  FOR UPDATE USING (user_id = auth.uid());

-- 5. FUNCTION: Get Unread Count for a DM Channel
CREATE OR REPLACE FUNCTION get_dm_unread_count(p_dm_channel_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_last_read TIMESTAMPTZ;
  v_count INTEGER;
BEGIN
  -- Get user's last read timestamp for this channel
  SELECT last_read_at INTO v_last_read
  FROM dm_read_status
  WHERE dm_channel_id = p_dm_channel_id
  AND user_id = auth.uid();

  -- If never read, count all messages not from current user
  IF v_last_read IS NULL THEN
    SELECT COUNT(*) INTO v_count
    FROM direct_messages
    WHERE dm_channel_id = p_dm_channel_id
    AND sender_id != auth.uid();
  ELSE
    -- Count messages after last read that are not from current user
    SELECT COUNT(*) INTO v_count
    FROM direct_messages
    WHERE dm_channel_id = p_dm_channel_id
    AND sender_id != auth.uid()
    AND created_at > v_last_read;
  END IF;

  RETURN COALESCE(v_count, 0);
END;
$$;

-- 6. FUNCTION: Mark DM as Read
CREATE OR REPLACE FUNCTION mark_dm_as_read(p_dm_channel_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO dm_read_status (dm_channel_id, user_id, last_read_at)
  VALUES (p_dm_channel_id, auth.uid(), now())
  ON CONFLICT (dm_channel_id, user_id)
  DO UPDATE SET last_read_at = now();
END;
$$;

-- 7. FUNCTION: Set Typing Status
CREATE OR REPLACE FUNCTION set_typing_status(p_dm_channel_id UUID, p_is_typing BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO dm_typing_status (dm_channel_id, user_id, is_typing, updated_at)
  VALUES (p_dm_channel_id, auth.uid(), p_is_typing, now())
  ON CONFLICT (dm_channel_id, user_id)
  DO UPDATE SET is_typing = p_is_typing, updated_at = now();
END;
$$;

-- 8. REALTIME PUBLICATION
-- Enable realtime for typing status changes
ALTER PUBLICATION supabase_realtime ADD TABLE dm_typing_status;

-- Note: direct_messages should already be in realtime from previous migration
-- If not, uncomment:
-- ALTER PUBLICATION supabase_realtime ADD TABLE direct_messages;
