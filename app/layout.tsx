import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BookLoop | เว็บไซต์แบ่งปัน ซื้อขาย แลกเปลี่ยน และแจกฟรีหนังสือเรียนสำหรับนักศึกษา',
  description: 'BookLoop - Marketplace Platform สำหรับส่งต่อ ซื้อขาย แลกเปลี่ยน และแจกฟรีหนังสือเรียนมือสอง สำหรับนักศึกษาในมหาวิทยาลัย',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="font-sans antialiased bg-[#f5f8f6] text-slate-800 selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
