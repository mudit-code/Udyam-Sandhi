import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

import { PageLoadingProvider } from "@/components/PageLoadingProvider";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Udyam Sandhi",
  description: "Government Innovation Procurement Pipeline",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en">
      <body
        className={`${poppins.variable} font-sans antialiased min-h-screen flex flex-col`}
      >
        <LanguageProvider>
          <PageLoadingProvider>
            <main className="flex-grow bg-background">
              {children}
            </main>
          </PageLoadingProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
