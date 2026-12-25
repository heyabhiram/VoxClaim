import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClaimsProvider } from "@/components/providers/ClaimsProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClaimVoice — Voice-First Motor Insurance Claims",
  description:
    "Register motor insurance claims naturally through voice recordings, smart follow-ups, and an editable structured review flow.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas font-sans text-ink">
        <ClaimsProvider>{children}</ClaimsProvider>
      </body>
    </html>
  );
}
