# Supabase Database Setup Guide

This guide will walk you through setting up the Supabase database for TaskFlow.

## Quick Setup (Copy & Paste)

1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor**
3. Copy and paste the entire SQL script below
4. Click **Run** or press `Cmd/Ctrl + Enter`

```sql
-- ============================================
-- TaskFlow Database Setup Script
-- ============================================
-- This script creates the tasks table with proper security policies

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS tasks_user_id_idx ON tasks(user_id);
CREATE INDEX IF NOT EXISTS tasks_status_idx ON tasks(status);
CREATE INDEX IF NOT EXISTS tasks_created_at_idx ON tasks(created_at DESC);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for clean setup)
DROP POLICY IF EXISTS "Users can view their own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can insert their own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update their own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete their own tasks" ON tasks;

-- Create RLS policies
CREATE POLICY "Users can view their own tasks"
  ON tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
  ON tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
  ON tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Create or replace the updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions (optional, but good practice)
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON tasks TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO authenticated;
```

## Verify the Setup

After running the script, verify everything is set up correctly:

### 1. Check Table Creation

Go to **Database** → **Tables** and verify:
- The `tasks` table exists
- It has all the required columns

### 2. Check RLS Policies

Go to **Database** → **Tables** → **tasks** → **Policies** and verify:
- 4 policies exist (SELECT, INSERT, UPDATE, DELETE)
- All policies reference `auth.uid()`

### 3. Test the Setup

Run this test query in the SQL Editor:

```sql
-- This should return an empty result (no tasks yet)
SELECT * FROM tasks;

-- Check if RLS is enabled (should return true)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename = 'tasks';
```

## Enable Realtime (Recommended)

For real-time updates across devices:

1. Go to **Database** → **Replication**
2. Find the `tasks` table
3. Toggle the switch to enable replication
4. Click **Save**

## Configure Authentication

1. Go to **Authentication** → **Providers**
2. Ensure **Email** is enabled
3. Configure email templates (optional):
   - Confirmation email
   - Password recovery
   - Magic link

## Get Your API Credentials

1. Go to **Settings** → **API**
2. Copy these values for your `.env` file:
   - **Project URL**: `VITE_SUPABASE_URL`
   - **anon/public key**: `VITE_SUPABASE_ANON_KEY`

⚠️ **Important**: Never commit your `.env` file or expose your `service_role` key!

## Database Schema Reference

### Tasks Table

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | UUID | No | gen_random_uuid() | Primary key |
| user_id | UUID | No | - | Foreign key to auth.users |
| title | TEXT | No | - | Task title |
| description | TEXT | Yes | null | Task description |
| status | TEXT | No | 'todo' | Task status (todo, in_progress, done) |
| priority | TEXT | No | 'medium' | Task priority (low, medium, high) |
| due_date | DATE | Yes | null | Due date for the task |
| created_at | TIMESTAMPTZ | No | now() | Creation timestamp |
| updated_at | TIMESTAMPTZ | No | now() | Last update timestamp |

### Indexes

- `tasks_user_id_idx` - Speeds up queries filtering by user
- `tasks_status_idx` - Speeds up queries filtering by status
- `tasks_created_at_idx` - Speeds up queries sorting by creation date

## Troubleshooting

### "permission denied for table tasks"

This means RLS is blocking the query. Ensure:
1. RLS policies are created correctly
2. You're authenticated when making requests
3. The user_id matches the authenticated user

### "relation 'tasks' does not exist"

The table wasn't created. Re-run the setup script.

### Real-time updates not working

1. Check that replication is enabled for the tasks table
2. Verify your subscription code is correct
3. Check browser console for errors

### Can't insert tasks

1. Verify INSERT policy exists
2. Ensure `user_id` matches authenticated user
3. Check that all required fields are provided

## Next Steps

After setting up the database:

1. Copy your API credentials to `.env`
2. Run the app locally: `npm run dev`
3. Create a test account
4. Create some tasks to verify everything works!

---

Need help? Check the main [README.md](README.md) or open an issue on GitHub.
