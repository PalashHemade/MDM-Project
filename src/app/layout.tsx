import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans, Archivo } from "next/font/google";
import { getUiLanguage } from "@/lib/i18n/getUiLanguage";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Heavy, expanded display face for Bauhaus-style uppercase headlines.
const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "NordStern – Your Guide to Working in Germany",
  description: "NordStern — the guiding star for your job interview and career start in Germany.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Screen readers and hyphenation follow the UI language the user picked.
  const lang = await getUiLanguage();
  return (
    <html lang={lang} className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${archivo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
