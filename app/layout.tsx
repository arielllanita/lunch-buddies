import { Toaster } from "@/components/ui/sonner";
import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const font = IBM_Plex_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["100", "200", "300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Innovuze Lunch Buddies",
  description: "Culinary delights at your fingertips with Innovuze's lunch food app",
  openGraph: {
    type: "website",
    title: "Innovuze Lunch Buddies",
    description: "Culinary delights at your fingertips with Innovuze's lunch food app",
    url: process.env.NEXTAUTH_URL,
    images: [{ url: `${process.env.NEXTAUTH_URL}/images/logo-lunch-buddies.png` }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${font.className} subpixel-antialiased`} suppressHydrationWarning>
        {children}
        <Toaster richColors />
      </body>
    </html>
  );
}
