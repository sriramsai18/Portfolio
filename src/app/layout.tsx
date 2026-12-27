import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SceneLoader from "@/components/SceneLoader";
import { PROFILE } from "@/content/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });

const description = "Portfolio of Sriram Sai: AI tools, RAG systems, data pipelines, experience and certificates.";

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.site),
  title: { default: PROFILE.name, template: `%s | ${PROFILE.name}` },
  description,
  openGraph: { type: "website", siteName: PROFILE.name, title: PROFILE.name, description },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#e6eaf2" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${instrument.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="btn btn-main fixed left-3 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <SceneLoader />
        <Header />
        <main id="main" className="relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
