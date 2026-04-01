import type { Metadata } from "next";
import { ThemeProvider } from "@/providers/ThemeProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://raisul.dev";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Raisul — Portfolio",
    template: "%s | Raisul",
  },
  description:
    "Full-stack developer portfolio featuring projects, writing, interactive tools, and mini games.",
  keywords: [
    "portfolio",
    "developer",
    "full-stack",
    "next.js",
    "typescript",
    "react",
  ],
  authors: [{ name: "Raisul" }],
  creator: "Raisul",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "Raisul — Portfolio",
    title: "Raisul — Portfolio",
    description:
      "Full-stack developer portfolio featuring projects, writing, interactive tools, and mini games.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raisul — Portfolio",
    description:
      "Full-stack developer portfolio featuring projects, writing, interactive tools, and mini games.",
    creator: "@raisul",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground flex min-h-screen flex-col antialiased">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
