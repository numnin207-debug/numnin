import { NextRequest, NextResponse } from 'next/server';
import { getUsers, updateUser, updateUserRole } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const users = await getUsers();
    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userId, role, updates } = body;

    if (action === 'update_role' && userId && role) {
      const ok = await updateUserRole(userId, role === 'admin' ? 'admin' : 'user');
      return NextResponse.json({ success: ok });
    }

    if (action === 'update_user' && userId && updates) {
      const updated = await updateUser(userId, updates);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, user: updated });
    }

    return NextResponse.json(
      { success: false, error: 'Authentication is handled via Supabase Auth on client' },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
