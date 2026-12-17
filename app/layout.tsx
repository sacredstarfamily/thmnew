import type { Metadata } from "next";
import {GoogleAnalytics} from '@next/third-parties/google';

import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL("https://themiracle.love"),
  robots: { index: false, follow: true },
  title: "themiracle.love | Natural Path Holistic Health",
  description: "Thoughtful, natural wellness products for a more balanced life.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      
      <body
        className="antialiased"
        suppressHydrationWarning={true}
      >
        <GoogleAnalytics gaId="GT-NBXFK8QV" />
        {children}
      </body>
    </html>
  );
}
