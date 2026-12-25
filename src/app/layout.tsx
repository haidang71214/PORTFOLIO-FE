import "./globals.css";
import clsx from "clsx";
import { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { Providers } from "./providers";
import { siteConfig } from "../config/site";
import { fontHead, fontSans, fontMono } from "../config/fonts";
import { loadFestivals } from "@/festival/load";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

const WAIT_FOR_LANGUAGE = `try{var l=localStorage.getItem("locale");if((l==="en"||l==="zh")&&!/^\\/p\\//.test(location.pathname)){var d=document.documentElement;d.dataset.loading="";setTimeout(function(){delete d.dataset.loading},2500)}}catch(e){}`;

export interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: Readonly<RootLayoutProps>) {
  const festivals = await loadFestivals();
  return (
    <html suppressHydrationWarning className="!pr-0" lang="vi">
      <head>
        {/* Trang dựng sẵn bằng tiếng Việt, ai dùng ngôn ngữ khác thì đợi dịch xong mới hiện để khỏi nháy chữ */}
        <script dangerouslySetInnerHTML={{ __html: WAIT_FOR_LANGUAGE }} />
      </head>
      <body
        suppressHydrationWarning
        className={clsx(
          "min-h-screen font-sans antialiased bg-background text-foreground",
          fontSans.variable,
          fontHead.variable,
          fontMono.variable
        )}
      >
        <Providers festivals={festivals} rendered={Date.now()}>
          <AppShell>{children}</AppShell>
          <Toaster richColors position="bottom-right" />
        </Providers>
      </body>
    </html>
  );
}
