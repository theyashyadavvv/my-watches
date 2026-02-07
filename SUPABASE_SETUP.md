# Supabase Setup Instructions

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization and enter project details
4. Wait for the project to be ready

## 2. Set Up Database Tables

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `supabase/schema.sql`
3. Paste and run the SQL to create all tables

## 3. Create Storage Bucket (for images)

1. Go to **Storage** in your Supabase dashboard
2. Click "New Bucket"
3. Name it `product-images`
4. Enable "Public bucket" for easy image access
5. Add a policy to allow uploads (in bucket policies):
   - Operation: INSERT
   - Policy: Allow all

## 4. Configure Environment Variables

Create a `.env` file in your project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Find these values in:
- **Project Settings** → **API** → **Project URL**
- **Project Settings** → **API** → **anon/public** key

## 5. Run the Application

```bash
npm install
npm run dev
```

The dashboard will be available at `http://localhost:5173`
