import type { Metadata } from "next";
import {GoogleAnalytics} from '@next/third-parties/google';

import "./globals.css";
import PayPalProvider from "./context/paypal-provider";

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
        <PayPalProvider>
          {children}
        </PayPalProvider>
      </body>
    </html>
  );
}
