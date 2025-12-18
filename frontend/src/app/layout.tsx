import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ChatWidget from "@/components/ChatWidget";

export const metadata: Metadata = {
  title: "AI Traffic Monitor | Advanced Violation Detection",
  description: "Next-generation traffic law enforcement using AI and Computer Vision.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="layout-root">
          <Navbar />

          <main className="container">
            {children}
          </main>

          <footer style={{
            marginTop: '80px',
            padding: '40px 0',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: '0.85rem',
            borderTop: '1px solid var(--border-color)'
          }}>
            <p>© 2024 AI Traffic Enforcement System. Built with Advanced AI.</p>
          </footer>
          <ChatWidget />
        </div>
      </body>
    </html>
  );
}
