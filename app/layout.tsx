import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sora 2 Video Studio',
  description: 'Chat with Sora 2 on Azure OpenAI and craft whimsical video prompts.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        <main className="max-w-5xl mx-auto px-4 py-10 space-y-8">
          {children}
        </main>
      </body>
    </html>
  );
}
