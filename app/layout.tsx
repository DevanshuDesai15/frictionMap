import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'FrictionMap — Find your way through', description: 'Community-powered navigation for everyday processes. Prepare, navigate bottlenecks, and learn from real experiences.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html> }
