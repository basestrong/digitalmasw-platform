import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigitalMasW · Run an entire AI marketing agency. All by yourself.",
  description:
    "All-in-one AI agency workspace for local client research, ads, images, reels, hosted landing pages, AI receptionists, CRM follow-ups & client portals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#0f172a] antialiased">
        {children}
      </body>
    </html>
  );
}
