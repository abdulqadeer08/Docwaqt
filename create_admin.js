import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env.local manually
const envPath = path.resolve('.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');

const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^#\s=]+)=(.*)$/);
  if (match) {
    env[match[1]] = match[2].trim();
  }
});

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL'];
const supabaseServiceRoleKey = env['SUPABASE_SERVICE_ROLE_KEY'];

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function createAdmin() {
  const email = env['ADMIN_EMAIL'];
  const password = env['ADMIN_PASSWORD'];

  if (!email || !password) {
    console.error("Please provide ADMIN_EMAIL and ADMIN_PASSWORD in .env.local");
    return;
  }

  // 1. Create user
  const { data: user, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (createError) {
    if (createError.code === 'email_exists' || createError.message.includes('already')) {
      console.log("User already exists, just fetching it.");
    } else {
      console.error("Error creating user:", createError);
      return;
    }
  }

  const { data: users } = await supabase.auth.admin.listUsers();
  const targetUser = users.users.find(u => u.email === email);

  // 2. Assign super_admin role
  const { error: roleError } = await supabase.from('user_roles').upsert({
    user_id: targetUser.id,
    role: 'super_admin'
  }, { onConflict: 'user_id' });

  if (roleError) {
    console.error("Error assigning role:", roleError);
  } else {
    console.log(`Successfully created and assigned super_admin role to ${email}`);
  }
}

createAdmin();
