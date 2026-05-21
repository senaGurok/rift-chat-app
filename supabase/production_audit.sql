-- ═══════════════════════════════════════════════════════════════════════════════
-- 🚀 PRODUCTION READINESS - MASTER AUDIT QUERY v2.0
-- Tek sorguda tüm kritik bilgiler
-- ═══════════════════════════════════════════════════════════════════════════════

SELECT * FROM (

-- 1. TABLO MİMARİSİ
SELECT '01_TABLE_ARCH' as section, 
  t.table_name as item,
  jsonb_build_object(
    'columns', COUNT(c.column_name),
    'required', COUNT(CASE WHEN c.is_nullable = 'NO' THEN 1 END),
    'rows', COALESCE(s.n_live_tup, 0)
  )::text as details
FROM information_schema.tables t
LEFT JOIN information_schema.columns c ON t.table_name = c.table_name AND c.table_schema = 'public'
LEFT JOIN pg_stat_user_tables s ON t.table_name = s.relname
WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
GROUP BY t.table_name, s.n_live_tup

UNION ALL

-- 2. RLS DURUMU (KRİTİK GÜVENLİK)
SELECT '02_RLS_STATUS', 
  c.relname,
  jsonb_build_object(
    'rls_enabled', c.relrowsecurity,
    'severity', CASE WHEN NOT c.relrowsecurity THEN 'BLOCKER' ELSE 'OK' END,
    'has_policies', EXISTS(SELECT 1 FROM pg_policies WHERE tablename = c.relname)
  )::text
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r'

UNION ALL

-- 3. RLS POLİTİKALARI DETAY
SELECT '03_POLICIES',
  tablename || '::' || policyname,
  jsonb_build_object(
    'command', cmd,
    'permissive', permissive,
    'using', LEFT(qual::text, 100)
  )::text
FROM pg_policies
WHERE schemaname = 'public'

UNION ALL

-- 4. FOREIGN KEY KONTROLÜ
SELECT '04_FK_CONSTRAINTS',
  tc.table_name || '.' || kcu.column_name,
  jsonb_build_object(
    'references', ccu.table_name || '.' || ccu.column_name,
    'constraint', tc.constraint_name
  )::text
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'

UNION ALL

-- 5. FONKSİYONLAR (RPC)
SELECT '05_FUNCTIONS',
  routine_name,
  jsonb_build_object(
    'type', routine_type,
    'return', data_type,
    'security', security_type
  )::text
FROM information_schema.routines
WHERE routine_schema = 'public'

UNION ALL

-- 6. TRİGGERS
SELECT '06_TRIGGERS',
  trigger_name,
  jsonb_build_object(
    'table', event_object_table,
    'event', event_manipulation,
    'timing', action_timing
  )::text
FROM information_schema.triggers
WHERE trigger_schema = 'public'

UNION ALL

-- 7. BOŞ TABLOLAR (Seed data eksik?)
SELECT '07_EMPTY_TABLES',
  relname,
  jsonb_build_object(
    'rows', 0,
    'warning', 'VERIFY: Seed data needed?',
    'severity', 'MEDIUM'
  )::text
FROM pg_stat_user_tables
WHERE n_live_tup = 0

UNION ALL

-- 8. STORAGE
SELECT '08_STORAGE',
  name,
  jsonb_build_object(
    'public', public,
    'size_limit', file_size_limit
  )::text
FROM storage.buckets

UNION ALL

-- 9. REALTIME
SELECT '09_REALTIME',
  tablename,
  jsonb_build_object('enabled', true)::text
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'

UNION ALL

-- 10. ENUM TİPLERİ
SELECT '10_ENUMS',
  t.typname,
  jsonb_build_object(
    'values', array_agg(e.enumlabel ORDER BY e.enumsortorder)
  )::text
FROM pg_type t
JOIN pg_enum e ON t.oid = e.enumtypid
JOIN pg_namespace n ON t.typnamespace = n.oid
WHERE n.nspname = 'public'
GROUP BY t.typname

UNION ALL

-- 11. GÜVENLİK SKORU
SELECT '11_SECURITY_SCORE',
  'OVERALL',
  jsonb_build_object(
    'total_tables', (SELECT COUNT(*) FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'),
    'rls_enabled', (SELECT COUNT(*) FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND relrowsecurity),
    'tables_with_policies', (SELECT COUNT(DISTINCT tablename) FROM pg_policies WHERE schemaname = 'public'),
    'public_storage', (SELECT COUNT(*) FROM storage.buckets WHERE public = true)
  )::text

) AS full_audit
ORDER BY section, item;
