import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase.from('vendor_requests').select('status, documents').eq('application_id', 'APP-B4EDC766');
  console.log('Result:', JSON.stringify({data, error}, null, 2));
}
run();
