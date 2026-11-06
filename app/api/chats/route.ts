import { NextRequest, NextResponse } from 'next/server';
import { getChats, createOrFindChat } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'user-me';

    const chats = getChats(userId);
    return NextResponse.json({ success: true, count: chats.length, chats });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { buyerId, sellerId, bookId } = body;

    if (!buyerId || !sellerId || !bookId) {
      return NextResponse.json(
        { success: false, error: 'ข้อมูลไม่ครบถ้วน (buyerId, sellerId, bookId)' },
        { status: 400 }
      );
    }

    const chat = createOrFindChat(buyerId, sellerId, bookId);
    return NextResponse.json({ success: true, chat });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

