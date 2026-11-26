-- ============================================================
-- BookLoop RSU — Seed 13 Books from lib/mockData.ts to Supabase
-- วิธีใช้: เปิด Supabase Dashboard -> SQL Editor -> วางโค้ดนี้แล้วกด Run
-- ============================================================

INSERT INTO public.books (title, author, category, cover_url, status, user_id)
VALUES
  (
    'Organization and Management องค์การและการจัดการ',
    'รศ. ดร.วรรณี ศรีสวัสดิ์, ผศ. ดร.ประภาศรี พงศ์ธนาพาณิช',
    'ซื้อขาย · ฿180',
    '/books/organization-management.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'ENG 322 Critical Reading',
    'Dr. Nattapon Kuptanaroj',
    'ซื้อขาย · ฿150',
    '/books/critical-reading.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'ภาษาไทยเพื่อการสื่อสาร',
    'ภาควิชาภาษาไทย คณะมนุษยศาสตร์',
    'แจกฟรี',
    '/books/thai-communication.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'VOICES 5 (Combo Split B)',
    'Daniel Barber, Marek Kiczkowiak, Lewis Lansford',
    'แลกเปลี่ยน',
    '/books/voices-5.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'WORLDLINK 2B: Developing English Fluency (Combo Split)',
    'Nancy Douglas, James R. Morgan',
    'ซื้อขาย · ฿160',
    '/books/worldlink-2b.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'STRETCH 1 Student Book (Second Edition)',
    'Oxford University Press',
    'แจกฟรี',
    '/books/stretch-1.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'VOICES 4 (Combo Split B)',
    'Chia Suan Chong, Lewis Lansford, Helen Stephenson',
    'แลกเปลี่ยน',
    '/books/voices-4.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'English Works for the Office 2',
    'Jessica Beck (Caves ESP / Alston)',
    'ซื้อขาย · ฿140',
    '/books/english-works-2.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'Present Yourself 2: Viewpoints (Second Edition)',
    'Steven Gershon (Cambridge)',
    'แลกเปลี่ยน',
    '/books/present-yourself-2.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'VOICES Intermediate B1 (Combo Split B)',
    'Chia Suan Chong, Lewis Lansford, Helen Stephenson',
    'แจกฟรี',
    '/books/voices-b1.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'ผีเสื้อ',
    'หนก (王帝)',
    'ซื้อขาย · ฿120',
    '/books/butterfly.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'ที่นี่ สถานีบางรัก (รวมบทร้อยกรอง)',
    'รพีพรรณ เพชรอนันต์กุล',
    'แลกเปลี่ยน',
    '/books/bangrak-station.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  ),
  (
    'โลกสีเทา เราสีเดียวกัน (รวมบทร้อยกรอง)',
    'แมน คล้ายสุวรรณ',
    'แจกฟรี',
    '/books/grey-world.jpg',
    'available',
    (SELECT id FROM public.profiles LIMIT 1)
  );
