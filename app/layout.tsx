import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/authContext';

export const metadata: Metadata = {
  title: 'BookLoop | ระบบตลาดย่อยกลางแบ่งปัน แลกเปลี่ยน และซื้อขายหนังสือมือสองสำหรับนักศึกษา',
  description: 'BookLoop - แพลตฟอร์มส่งต่อ ซื้อขาย แลกเปลี่ยน และแจกฟรีหนังสือเรียนสำหรับนักศึกษาในมหาวิทยาลัย (DIT204/DIT205)',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="font-sans antialiased bg-[#080d0b] text-slate-100 selection:bg-emerald-500 selection:text-black">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
