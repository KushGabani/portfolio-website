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

export const metadata: Metadata = {
  title: "Kush Gabani",
  description:
    "Kush Gabani builds tools that let one person run a fleet of agents. Co-founder and CTO of Worklayer.",
  themeColor: "#4F2B37",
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
