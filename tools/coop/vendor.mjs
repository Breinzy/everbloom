// The only part of a library that goes to the phone: supabase-js, whole, under one name.
import {createClient} from '@supabase/supabase-js';
window.EB_SUPABASE = {createClient};
