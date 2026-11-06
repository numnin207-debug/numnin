import { NextRequest, NextResponse } from 'next/server';
import { getChatById, addMessageToChat } from '@/lib/storage';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chat = getChatById(params.id);
    if (!chat) {
      return NextResponse.json({ success: false, error: 'ไม่พบบทสนทนา' }, { status: 404 });
    }
    return NextResponse.json({ success: true, chat });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { senderId, text, meetupProposal } = body;

    if (!senderId || (!text && !meetupProposal)) {
      return NextResponse.json(
        { success: false, error: 'ข้อมูลข้อความไม่ครบถ้วน' },
        { status: 400 }
      );
    }

    const messageText = text || `[ข้อเสนอนัดรับ]: ${meetupProposal?.location} (${meetupProposal?.date} ${meetupProposal?.time})`;
    const updatedChat = addMessageToChat(params.id, senderId, messageText, meetupProposal);

    if (!updatedChat) {
      return NextResponse.json({ success: false, error: 'ไม่สามารถส่งข้อความได้' }, { status: 404 });
    }

    return NextResponse.json({ success: true, chat: updatedChat });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

