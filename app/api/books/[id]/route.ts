import { NextRequest, NextResponse } from 'next/server';
import { getBookById, updateBook, deleteBook } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const book = await getBookById(params.id);
    if (!book) {
      return NextResponse.json({ success: false, error: 'ไม่พบหนังสือที่ระบุ' }, { status: 404 });
    }
    return NextResponse.json({ success: true, book });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updated = await updateBook(params.id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'ไม่พบหนังสือ' }, { status: 404 });
    }

    return NextResponse.json({ success: true, book: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return PATCH(request, { params });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const success = await deleteBook(params.id);
    if (!success) {
      return NextResponse.json({ success: false, error: 'ไม่สามารถลบหนังสือได้' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'ลบหนังสือเรียบร้อยแล้ว' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
