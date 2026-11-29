import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans } from "next/font/google";
import { getUiLanguage } from "@/lib/i18n/getUiLanguage";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Einstieg",
  description: "Germany job interview & career readiness platform",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Screen readers and hyphenation follow the UI language the user picked.
  const lang = await getUiLanguage();
  return (
    <html lang={lang} className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
