import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "PDFNEXUS | Every PDF task, handled",
  description: "A private, browser-based workspace for everyday PDF tasks. Merge, split, rotate and organize PDF files.",
  applicationName: "PDFNEXUS"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
