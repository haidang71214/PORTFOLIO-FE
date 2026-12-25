import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dự án của tôi" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
