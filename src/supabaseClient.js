import { createClient } from '@supabase/supabase-js'

const supabaseUrl =https://mscusftahzlswprfsymv.supabase.co
const supabaseAnonKey =eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zY3VzZnRhaHpsc3dwcmZzeW12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMzMxMjQsImV4cCI6MjA5NTkwOTEyNH0.ux9Z7ABTWIEqc5jEyMbEdNvADbC-RN2WoQstlrx5Gws

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL or Anon Key is missing. Check your .env file!")
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)