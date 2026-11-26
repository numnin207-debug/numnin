import { NextRequest, NextResponse } from 'next/server';
import { getBooks, createBook } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || undefined;
    const category = searchParams.get('category') || undefined;
    const faculty = searchParams.get('faculty') || undefined;
    const type = searchParams.get('type') || undefined;
    const courseCode = searchParams.get('courseCode') || undefined;
    const condition = searchParams.get('condition') || undefined;
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
    const status = searchParams.get('status') || undefined;

    const books = await getBooks({
      q,
      category,
      faculty,
      type,
      courseCode,
      condition,
      minPrice,
      maxPrice,
      status,
    });

    return NextResponse.json({ success: true, count: books.length, books });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, author, category, type, price, imageUrl, cover_url, status, sellerId, user_id } = body;

    if (!title || !author) {
      return NextResponse.json(
        { success: false, error: 'กรุณากรอกชื่อหนังสือและชื่อผู้แต่ง' },
        { status: 400 }
      );
    }

    const newBook = await createBook({
      title,
      author,
      category,
      type: type || 'sale',
      price: type === 'free' || type === 'swap' ? 0 : Number(price || 0),
      imageUrl: cover_url || imageUrl,
      status: status || 'available',
      sellerId: user_id || sellerId,
    });

    return NextResponse.json({ success: true, book: newBook }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
