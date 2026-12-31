import type { Metadata } from "next";
import { Hanken_Grotesk, Marcellus, Pinyon_Script } from "next/font/google";
import { wedding } from "@/lib/wedding";
import "./globals.css";

const display = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
});

const body = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

const script = Pinyon_Script({
  variable: "--font-pinyon",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${wedding.partnerOne} & ${wedding.partnerTwo} are getting married`,
  description: `Join us on ${wedding.dateLabel} at ${wedding.venue}, ${wedding.town}. ${wedding.hashtag}`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${script.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
