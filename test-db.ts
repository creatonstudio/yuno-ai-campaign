import { config } from 'dotenv';
config({ path: '.env.local' });
import { supabase } from './src/backend/infrastructure/db/supabase';

async function run() {
  if (!supabase) return;
  const { data, error } = await supabase.from('workspace_files').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('[WorkspaceDB] Error fetching files:', error);
  } else {
    console.log("Files length:", data.length);
  }
}
run();
