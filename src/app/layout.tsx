import type { Metadata } from "next";
import "./globals.css";

// Fonts, palette and full metadata come in PLAN.md step 7.
export const metadata: Metadata = {
  title: "Hair by Salin",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
