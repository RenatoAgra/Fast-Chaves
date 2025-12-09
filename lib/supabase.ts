import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zjrtqtvbpmqvzdzavjqh.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqcnRxdHZicG1xdnpkemF2anFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMzA2MjAsImV4cCI6MjA4MDgwNjYyMH0.uY-L2lx49nKJvtNkfebIvB6_p3vSm-nZaBcoIcFUF2I';

export const supabase = createClient(supabaseUrl, supabaseKey);