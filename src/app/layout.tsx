import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { ScreenAmbience } from "@/components/visual/ScreenAmbience";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gurukull",
  description: "Gurukull — invite-only school platform",
  icons: {
    icon: [{ url: "/gurukull-mark.svg", type: "image/svg+xml" }],
    shortcut: "/gurukull-mark.svg",
    apple: "/gurukull-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased`}>
      <body className="app-background relative isolate min-h-screen">
        <ScreenAmbience fixed />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
