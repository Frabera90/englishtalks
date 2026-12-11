import type { Metadata } from "next";
import "./globals.css";
import { SourceTracker } from "@/components/site/SourceTracker";

export const metadata: Metadata = {
  title: "English Talks — Studio",
  description: "Learn about what you love. Talk about it in English.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body><SourceTracker />{children}</body>
    </html>
  );
}
