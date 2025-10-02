import { createClient } from '@supabase/supabase-js';
import { Database } from './types';

const supabaseUrl = "https://hzabrzbfglxcysxxbcsu.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh6YWJyemJmZ2x4Y3lzeHhiY3N1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0MjM4NjQsImV4cCI6MjA3NDk5OTg2NH0.2r1fpJZHMfIT-rbyn54YJ8c_BvvwBmD1Gk_zh7soGug";

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);