import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL!
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

async function main() {
  const { data, error } = await supabase.from('vendor_documents').select('*').limit(1)
  console.log('vendor_documents schema sample:', data, error)
  const { data: d2 } = await supabase.from('vendor_requests').select('*').limit(1)
  console.log('vendor_requests schema sample:', d2)
}

main()
