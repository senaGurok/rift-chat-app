-- ===========================================
-- 🔐 RLS SECURITY FIX - PRODUCTION BLOCKER
-- ===========================================
-- Bu tablolar RLS kapalı olarak tespit edildi.
-- Production'a geçmeden önce MUTLAKA çalıştırılmalı!
-- ===========================================

-- ==========================================
-- 1. cosmetic_reviews - Kullanıcı yorumları
-- ==========================================
ALTER TABLE public.cosmetic_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cosmetic_reviews_select_public" ON public.cosmetic_reviews
  FOR SELECT USING (true);

CREATE POLICY "cosmetic_reviews_insert_own" ON public.cosmetic_reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "cosmetic_reviews_update_own" ON public.cosmetic_reviews
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "cosmetic_reviews_delete_own" ON public.cosmetic_reviews
  FOR DELETE USING (auth.uid() = user_id);

-- ==========================================
-- 2. fusion_catalysts - Katalog verisi (Read-only)
-- ==========================================
ALTER TABLE public.fusion_catalysts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fusion_catalysts_select_public" ON public.fusion_catalysts
  FOR SELECT USING (true);

-- ==========================================
-- 3. leaderboard_categories - Katalog verisi (Read-only)
-- ==========================================
ALTER TABLE public.leaderboard_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "leaderboard_categories_select_public" ON public.leaderboard_categories
  FOR SELECT USING (true);

-- ==========================================
-- 4. notifications - Kullanıcıya özel
-- ==========================================
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "notifications_insert_system" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "notifications_delete_own" ON public.notifications
  FOR DELETE USING (auth.uid() = user_id);

-- ==========================================
-- 5. outfit_likes - Kullanıcı beğenileri
-- ==========================================
ALTER TABLE public.outfit_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "outfit_likes_select_public" ON public.outfit_likes
  FOR SELECT USING (true);

CREATE POLICY "outfit_likes_insert_own" ON public.outfit_likes
  FOR INSERT WITH CHECK (auth.uid() = liker_id);

CREATE POLICY "outfit_likes_delete_own" ON public.outfit_likes
  FOR DELETE USING (auth.uid() = liker_id);

-- ==========================================
-- 6. profile_music - Katalog verisi (Read-only)
-- ==========================================
ALTER TABLE public.profile_music ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profile_music_select_public" ON public.profile_music
  FOR SELECT USING (true);

-- ==========================================
-- 7. season_missions - Katalog verisi (Read-only)
-- ==========================================
ALTER TABLE public.season_missions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "season_missions_select_public" ON public.season_missions
  FOR SELECT USING (true);

-- ==========================================
-- 8. trade_offers - Kullanıcı teklifleri
-- ==========================================
ALTER TABLE public.trade_offers ENABLE ROW LEVEL SECURITY;

-- Basit policy: Giriş yapmış kullanıcılar görebilir
CREATE POLICY "trade_offers_select_authenticated" ON public.trade_offers
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "trade_offers_insert_authenticated" ON public.trade_offers
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "trade_offers_update_authenticated" ON public.trade_offers
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- ==========================================
-- 9. upgrade_materials - Katalog verisi (Read-only)
-- ==========================================
ALTER TABLE public.upgrade_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "upgrade_materials_select_public" ON public.upgrade_materials
  FOR SELECT USING (true);

-- ==========================================
-- 10. user_mission_progress - Kullanıcıya özel
-- ==========================================
ALTER TABLE public.user_mission_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_mission_progress_select_own" ON public.user_mission_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "user_mission_progress_all_own" ON public.user_mission_progress
  FOR ALL USING (auth.uid() = user_id);

-- ==========================================
-- 11. user_mystery_box_history - Kullanıcıya özel
-- ==========================================
ALTER TABLE public.user_mystery_box_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_mystery_box_history_select_own" ON public.user_mystery_box_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "user_mystery_box_history_insert_own" ON public.user_mystery_box_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- 12. user_wheel_history - Kullanıcıya özel
-- ==========================================
ALTER TABLE public.user_wheel_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_wheel_history_select_own" ON public.user_wheel_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "user_wheel_history_insert_own" ON public.user_wheel_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- 13. webhooks - Server owner only
-- ==========================================
ALTER TABLE public.webhooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "webhooks_select_server_owner" ON public.webhooks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM servers 
      WHERE servers.id = webhooks.server_id 
      AND servers.owner_id = auth.uid()
    )
  );

CREATE POLICY "webhooks_all_server_owner" ON public.webhooks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM servers 
      WHERE servers.id = webhooks.server_id 
      AND servers.owner_id = auth.uid()
    )
  );

-- ==========================================
-- ✅ VERIFICATION QUERY
-- ==========================================
-- Run this after applying fixes:
SELECT 
  tablename,
  CASE WHEN rowsecurity THEN '✅ RLS ON' ELSE '❌ RLS OFF' END as status
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN (
  'cosmetic_reviews', 'fusion_catalysts', 'leaderboard_categories',
  'notifications', 'outfit_likes', 'profile_music', 'season_missions',
  'trade_offers', 'upgrade_materials', 'user_mission_progress',
  'user_mystery_box_history', 'user_wheel_history', 'webhooks'
)
ORDER BY tablename;
