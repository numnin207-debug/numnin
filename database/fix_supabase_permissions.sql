-- ============================================================
-- BookLoop RSU — Fix Permissions for Vercel & Supabase
-- วิธีใช้: เปิด Supabase Dashboard -> ไปที่เมนู SQL Editor
-- วางคำสั่งด้านล่างนี้แล้วกด "RUN" เพื่อเปิดสิทธิ์ให้ Web บน Vercel ใช้งานได้ 100%
-- ============================================================

-- 1. Grant Schema Usage to public/anon/authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Ensure Books table has all columns for full editing (Price, Type, Description, etc.)
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS price numeric DEFAULT 0;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS type text DEFAULT 'sale';
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS course_code text;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS faculty text;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS condition_percent integer DEFAULT 95;

-- 3. Ensure Messages table has required columns for 1-on-1 Realtime Chat & Notification Badges
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS receiver_id text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS book_title text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS sender_name text;

-- Create Indexes for ultra-fast unread count and room lookup
CREATE INDEX IF NOT EXISTS idx_messages_unread_badge ON public.messages(receiver_id, is_read);
CREATE INDEX IF NOT EXISTS idx_messages_book_room ON public.messages(book_id, created_at);

-- 4. Grant Table Permissions for Books, Messages, Reports, and Profiles
GRANT ALL ON TABLE public.books TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.messages TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.reports TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.profiles TO anon, authenticated, service_role;

-- 4. Grant Sequences for Auto-increment IDs (e.g. reports id)
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

-- 5. Disable Row Level Security (RLS) so any student/tester can browse, trade, chat, and test smoothly
ALTER TABLE public.books DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- 6. Enable Supabase Realtime for Messages & Books (สำหรับแชทสดและอัปเดตสถานะแบบ Real-time)
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.books;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
END $$;
