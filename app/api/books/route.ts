import { NextRequest, NextResponse } from 'next/server';
import { getBooks, createBook } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || undefined;
    const category = searchParams.get('category') || undefined;
    const faculty = searchParams.get('faculty') || undefined;
    const type = searchParams.get('type') || undefined;
    const courseCode = searchParams.get('courseCode') || undefined;
    const status = searchParams.get('status') || undefined;

    const books = getBooks({ q, category, faculty, type, courseCode, status });
    return NextResponse.json({ success: true, count: books.length, books });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      author,
      courseCode,
      courseName,
      faculty,
      department,
      category,
      type,
      price,
      originalPrice,
      condition,
      description,
      imageUrl,
      exchangeFor,
      campus,
      meetingPoints,
      sellerId,
    } = body;

    if (!title || !author || !courseCode || !type) {
      return NextResponse.json(
        { success: false, error: 'กรุณากรอกข้อมูลสำคัญให้ครบถ้วน (ชื่อหนังสือ, ผู้แต่ง, รหัสวิชา, ประเภท)' },
        { status: 400 }
      );
    }

    const newBook = createBook({
      title,
      author,
      courseCode: courseCode.toUpperCase().trim(),
      courseName: courseName || '',
      faculty: faculty || 'วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี',
      department: department || '',
      category: category || 'Textbooks (ตำราเรียน)',
      type: type || 'sale',
      price: type === 'free' ? 0 : Number(price || 0),
      originalPrice: Number(originalPrice || price || 0),
      condition: condition || 'good',
      description: description || '',
      imageUrl:
        imageUrl ||
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
      exchangeFor: type === 'swap' ? exchangeFor || 'แลกหนังสือเรียน' : undefined,
      campus: campus || 'มหาวิทยาลัยรังสิต',
      meetingPoints: meetingPoints && meetingPoints.length > 0 ? meetingPoints : ['หน้าหอสมุดกลาง (ตึก 1)'],
      sellerId: sellerId || 'user-me',
      status: 'available',
    });

    return NextResponse.json({ success: true, book: newBook }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

