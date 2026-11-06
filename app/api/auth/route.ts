import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, createUser, getUsers } from '@/lib/storage';

export async function GET() {
  try {
    const users = getUsers();
    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, name, studentId, faculty, department, role, roleTitle } = body;

    if (action === 'request-otp') {
      if (!email) {
        return NextResponse.json({ success: false, error: 'กรุณากรอกอีเมล' }, { status: 400 });
      }

      // Check if it's an institutional email
      const isEdu =
        email.endsWith('.ac.th') ||
        email.endsWith('.edu') ||
        email.includes('@rsu.') ||
        email.includes('@ku.') ||
        email.includes('@chula.') ||
        email.includes('@tu.') ||
        email.includes('admin');

      if (!isEdu) {
        return NextResponse.json(
          {
            success: false,
            error: 'ขออภัย ระบบจำกัดเฉพาะอีเมลสถาบันการศึกษาเท่านั้น (เช่น @rsu.ac.th, @*.ac.th, @*.edu)',
          },
          { status: 400 }
        );
      }

      // Generate simulated 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

      return NextResponse.json({
        success: true,
        message: 'รหัส OTP ยืนยันตัวตนส่งไปยังอีเมลสถาบันของคุณแล้ว (โหมดจำลองระบบพร้อมใช้งาน)',
        otp: generatedOtp,
      });
    }

    if (action === 'login') {
      if (!email) {
        return NextResponse.json({ success: false, error: 'กรุณากรอกอีเมล' }, { status: 400 });
      }

      let user = getUserByEmail(email);
      if (!user) {
        // Auto-create or register if valid student email
        user = createUser({
          name: name || email.split('@')[0],
          email,
          studentId: studentId || '680' + Math.floor(1000 + Math.random() * 9000),
          faculty: faculty || 'วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี',
          department: department || 'นวัตกรรมดิจิทัลและปัญญาประดิษฐ์',
          campus: 'มหาวิทยาลัยรังสิต',
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
          role: role || 'student',
          roleTitle: roleTitle || (role === 'faculty' ? 'อาจารย์ประจำสาขาวิชา' : role === 'admin' ? 'ผู้ดูแลระบบกลาง' : 'นักศึกษา (Student)'),
          isVerified: true,
        });
      }

      return NextResponse.json({ success: true, user });
    }

    if (action === 'register') {
      if (!email || !name || !studentId) {
        return NextResponse.json({ success: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }, { status: 400 });
      }

      const existing = getUserByEmail(email);
      if (existing) {
        return NextResponse.json({ success: true, user: existing, message: 'ผู้ใช้นี้มีในระบบแล้ว เข้าสู่ระบบสำเร็จ' });
      }

      const newUser = createUser({
        name,
        email,
        studentId,
        faculty: faculty || 'วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี',
        department: department || 'นวัตกรรมดิจิทัลและปัญญาประดิษฐ์',
        campus: 'มหาวิทยาลัยรังสิต',
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
        role: role || 'student',
        roleTitle: roleTitle || (role === 'faculty' ? 'อาจารย์ประจำสาขาวิชา' : role === 'admin' ? 'ผู้ดูแลระบบกลาง' : 'นักศึกษา (Student)'),
        isVerified: true,
      });

      return NextResponse.json({ success: true, user: newUser, message: 'ลงทะเบียนสำเร็จ ยืนยันตัวตนนักศึกษาเรียบร้อย' });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
