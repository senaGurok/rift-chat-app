// RISK: 🟡 MEDIUM
// Supabase integration layer.
// Handles connection initialization.

import { createClient } from '@supabase/supabase-js';

// Provided Keys
const SUPABASE_URL = 'https://qybpjoqsdjvuwtpvnvbh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5YnBqb3FzZGp2dXd0cHZudmJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5NTA0NDYsImV4cCI6MjA4MzUyNjQ0Nn0.yZx8IEJB1aggZCOlSL77fzifF6FkMdDJKB40JyxPOC4';

// NOTE: Never use SERVICE_ROLE key in frontend code. Use ANON key.

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper to get auth service directly
export const getAuthService = () => {
  return supabase.auth;
};