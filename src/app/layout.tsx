import { Analytics } from "@vercel/analytics/react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import "./globals.css";
import type { Metadata } from "next";
import { EB_Garamond } from "next/font/google";
import localFont from "next/font/local";

const roman = EB_Garamond({ subsets: ["latin"], variable: "--font-roman" });
const grotesk = localFont({
  src: "../fonts/Geist-Variable.woff2",
  weight: "100 900",
  variable: "--font-grotesk",
});

const title = "Kush Gabani";
const description =
  "I build and ship agentic systems that let everyone increase their throughput by commanding a fleet of agents.";

/* the icons and share images are the files beside this one */
export const metadata: Metadata = {
  metadataBase: new URL("https://kush.gabani.me"),
  title,
  description,
  themeColor: "#4F2B37",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: title,
    title,
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${roman.variable} ${grotesk.variable}`}>
      <body id="top">
        {/* smooth scrolling; it steps aside for reduced motion */}
        <ReactLenis root options={{ anchors: true }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
