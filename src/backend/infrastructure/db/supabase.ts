import { createClient } from '@supabase/supabase-js';
import { configService } from '../config/config.service';

const supabaseUrl = configService.getSupabaseUrl();
const supabaseKey = configService.getSupabaseKey();

// Make sure these are initialized correctly or error out gracefully if not set
export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;
