import type { Metadata } from "next";
import { Inter, Heebo } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import Notification from "@/components/Notification";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "CV Agent - AI-Powered Resume Builder",
  description: "Create professional CVs tailored to job descriptions using AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className="w-full">
      <body
        className={`${inter.variable} ${heebo.variable} antialiased w-full`}
      >
        <AppProvider>
          <Notification />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
