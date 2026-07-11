import { config } from 'dotenv';
config({ path: '.env.local' });
import { supabase } from './src/backend/infrastructure/db/supabase';

async function run() {
  if (!supabase) return;
  
  const files = [
    {
        id: '00000000-0000-4000-8000-000000000202',
        workspace_id: '00000000-0000-4000-8000-000000000001',
        folder_id: '00000000-0000-4000-8000-000000000102',
        title: 'Official Campaign Logo',
        type: 'image',
        storage_path: '/assets/logo.png',
        summary: 'The main logo for the campaign, used across all visual materials.',
        description: 'Brand logo in high resolution.',
        priority: 'high',
        visibility: 'public',
        metadata: { "entity": "brand", "topics": ["logo", "brand", "visual"] }
    },
    {
        id: '00000000-0000-4000-8000-000000000203',
        workspace_id: '00000000-0000-4000-8000-000000000001',
        folder_id: '00000000-0000-4000-8000-000000000102',
        title: 'Candidate Profile Photo',
        type: 'image',
        storage_path: '/assets/candidate.jpg',
        summary: 'The official candidate and founder photo.',
        description: 'Candidate profile picture.',
        priority: 'high',
        visibility: 'public',
        metadata: { "entity": "founder", "topics": ["candidate", "founder"] }
    }
  ];
  
  for (const f of files) {
      const { data: existing } = await supabase.from('workspace_files').select('id').eq('id', f.id).single();
      if (!existing) {
          const { error } = await supabase.from('workspace_files').insert([f]);
          console.log(`Inserted ${f.title}:`, error || "Success");
      } else {
          console.log(`${f.title} already exists.`);
      }
  }
}

run();
