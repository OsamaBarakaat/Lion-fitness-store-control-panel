import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Alexandria, Manrope } from "next/font/google";
import "./globals.css";
import { AdminProvider } from "@/context/AdminContext";
import { AdminShell } from "@/components/AdminShell";

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600", "700", "800"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Lion Fitness Store — Control Panel",
  description:
    "Full command center for Lion Fitness Store: Products, Meals, Equipment, Categories, Bundles, Sliders, Carousels, Branches, Contacts & Auth.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("lf_admin_locale")?.value;
  const initialLocale = cookieLocale === "ar" ? "ar" : "en";
  const initialDir = initialLocale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={initialLocale}
      dir={initialDir}
      className={`${alexandria.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#070A07] text-[#E5EAE5]">
        <AdminProvider initialLocale={initialLocale}>
          <AdminShell>{children}</AdminShell>
        </AdminProvider>
      </body>
    </html>
  );
}
