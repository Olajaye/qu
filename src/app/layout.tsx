import type { Metadata } from "next";
import "./globals.css";
import ReduxProvider from "@/components/providers/ReduxProviders";
import ToastProvider from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: "Quewd",
  description: "Curated marketplace for video creators",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={""}>
      <body className="antialiased bg-gray-900 text-black">
        <ReduxProvider>
          <main className="min-h-screen flex-grow bg-gray-900 transition-colors">
            {children}
          </main>
          <ToastProvider />
        </ReduxProvider>
      </body>
    </html>
  );
}
