/**
 * Supabase connection for the "Elevation Bible Study" project.
 * Both values are public by design (the anon key only works within the Row Level Security
 * policies), so they are safe to ship in the browser bundle. Defaults are built in so the site
 * works on any host (Netlify, Lovable, local) with no setup; environment variables still win if set.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://wnjxyccatwryeteukvol.supabase.co';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Induanh5Y2NhdHdyeWV0ZXVrdm9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkxNTI1MTcsImV4cCI6MjEwNDcyODUxN30.Kr3kF2_7odU8-wpSpNt6t6u33LIPyN3R5IFnfpPxFmI';
