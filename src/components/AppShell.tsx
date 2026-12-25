"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import CustomCursor from "./CustomCursor";
import Navbar from "./Navbar";

/** Trang portfolio công khai và trình ghép dùng cả màn hình, không có thanh menu của app */
const isBare = ([area, page]: string[]) => area === "p" || (area === "manager" && page === "builder");

export default function AppShell({ children }: { children: React.ReactNode }) {
  // Trên tên miền riêng địa chỉ là "/", nên phải nhìn trang đang dựng chứ không nhìn đường dẫn
  if (isBare(useSelectedLayoutSegments())) return <div className="app-bare">{children}</div>;
  return (
    <>
      <CustomCursor />
      <div className="relative flex flex-col min-h-screen">
        <Navbar />
        <main className="w-full flex-grow pt-16">{children}</main>
      </div>
    </>
  );
}
