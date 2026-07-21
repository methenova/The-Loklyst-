import { createClient } from '@supabase/supabase-js';
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase.from('vendor_requests').update({ status: 'resubmission_requested' }).eq('application_id', 'APP-B4EDC766').select();
  console.log('Result:', JSON.stringify({data, error}, null, 2));
}
run();
