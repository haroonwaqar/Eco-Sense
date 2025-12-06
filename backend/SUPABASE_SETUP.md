# 🚀 Supabase Database Setup

Supabase provides a free PostgreSQL database that's perfect for deployment!

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: Eco Sense (or any name)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free tier is fine

## Step 2: Get Connection String

1. In your Supabase project, go to **Settings** → **Database**
2. Scroll down to **Connection string**
3. Select **URI** tab
4. Copy the connection string (it looks like):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```

## Step 3: Update .env File

Replace `DATABASE_URL` in `backend/.env` with your Supabase connection string:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.xxxxx.supabase.co:5432/postgres?schema=public"
```

**Important**: Replace `YOUR_PASSWORD` with the password you set when creating the project!

## Step 4: Run Setup

```bash
cd backend
npm run create-db
```

This will:
- Create the database tables
- Run Prisma migrations
- Set up everything automatically

## Step 5: Verify

```bash
npm run setup-database
```

You should see: ✅ Database setup complete!

## Benefits of Supabase

✅ **Free tier** - Perfect for development and small projects
✅ **Cloud-hosted** - No local database needed
✅ **Easy deployment** - Works with Vercel, Render, etc.
✅ **Built-in features** - Auth, storage, real-time (for future use)
✅ **Automatic backups** - Your data is safe

## Security Note

⚠️ **Never commit your `.env` file to Git!** It contains your database password.

Make sure `.env` is in your `.gitignore` file.

