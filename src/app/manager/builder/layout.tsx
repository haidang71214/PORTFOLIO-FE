import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ghép portfolio" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
