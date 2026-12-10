import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ResumeForge — Local-First ATS Resume Builder',
  description:
    'Free, private, offline-capable ATS-friendly resume builder. Your data stays on your device.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
