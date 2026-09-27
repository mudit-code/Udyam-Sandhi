import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
  const currentUser = await getSimulationUser();
  const allUsers = await prisma.user.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { name: 'asc' }
  });

  return (
    <html lang="en">
      <body
        className={`${poppins.variable} font-sans antialiased min-h-screen flex flex-col`}
      >
        <main className="flex-grow bg-background">
          {children}
        </main>
      </body>
    </html>
  );
}
