import { NextRequest, NextResponse } from 'next/server';
import { getActiveSwap, updateActiveSwap } from '@/lib/storage';

export async function GET() {
  try {
    const swap = getActiveSwap();
    return NextResponse.json({ success: true, swap });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    updateActiveSwap(body);
    return NextResponse.json({ success: true, swap: body });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

