import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/nav";
import { ToastHost } from "@/components/ui";
import { AuthProvider } from "@/lib/auth";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: "পলি সাথী — বাংলাদেশের পলিটেকনিক ছাত্রদের সঙ্গী",
  description: "সরকারি নোটিশ, রেজাল্ট, নিজের প্রতিষ্ঠানের ফি, ফর্ম ফিলাপের সাহায্য আর ছাত্রদের চ্যাট — পুরোপুরি বাংলায়।",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b6e5d" };

const themeScript = `try{var t=localStorage.getItem('ps-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthProvider>
          <main className="shell">{children}</main>
          <BottomNav />
          <ToastHost />
          <PwaRegister />
        </AuthProvider>
      </body>
    </html>
  );
}
