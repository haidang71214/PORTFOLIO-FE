"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Locale = "vi" | "en";

interface I18nContextProps {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const translations = {
  vi: {
    "nav.builder": "Ghép portfolio",
    "nav.projects": "Dự án của tôi",
    "nav.admin": "Quản trị",
    "nav.main": "Menu chính",
    "nav.account": "Tài khoản",
    "nav.menu": "Mở menu",
    "home.title": "Ghép portfolio từ những khối nhỏ",
    "home.lead": "Chọn nghề, kéo khối vào trang, đổi phong cách rồi gửi link cho nhà tuyển dụng.",
    "home.start": "Ghép portfolio",
    "home.browse": "Xem mẫu",
    "home.styles": "Đổi phong cách của trang bên cạnh",
    "home.styles.title": "Một nội dung, mười phong cách",
    "home.styles.lead": "Bấm thử từng kiểu. Chữ, màu, tranh và chuyển động đổi theo, nội dung giữ nguyên.",
    "home.blocks.title": "Mỗi khối một kiểu trình bày",
    "home.blocks.lead": "Có hơn 160 mẫu, từ dự án, kỹ năng tới bảng nhân vật và showreel. Nhiều mẫu biết chuyển động.",
    "home.jobs.title": "Bắt đầu từ mẫu của nghề bạn",
    "home.jobs.lead": "Mở ra là có sẵn bố cục, bạn chỉ thay nội dung.",
    "home.jobs.all": "Xem tất cả mẫu",
    "home.draw.title": "Không có khối vừa ý thì tự vẽ",
    "home.draw.lead": "Vẽ ngay trong trình ghép, hoặc tải file SVG, PNG, JPG, WebP lên rồi chọn cách nó chuyển động.",
    "home.link.title": "Nhà tuyển dụng chỉ cần mở link",
    "home.link.lead": "Không tải file, không đăng nhập. Bạn sửa bản nháp thoải mái, bấm Xuất bản thì người xem mới thấy bản mới.",
    "home.end": "Trang của bạn bắt đầu bằng một khối",
    "nav.home": "Trang chủ",
    "nav.templates": "Kho mẫu",
    "nav.login": "Đăng nhập",
    "nav.register": "Đăng ký",
    "nav.logout": "Đăng xuất",
    "nav.profile": "Tài khoản",
    "nav.manageProfile": "Dữ liệu hồ sơ",
  },
  en: {
    "nav.builder": "Build portfolio",
    "nav.projects": "My projects",
    "nav.admin": "Admin",
    "nav.main": "Main menu",
    "nav.account": "Account",
    "nav.menu": "Open menu",
    "home.title": "Build a portfolio from small blocks",
    "home.lead": "Pick your profession, drag blocks onto the page, switch the style and send recruiters a link.",
    "home.start": "Build portfolio",
    "home.browse": "See templates",
    "home.styles": "Change the style of the page beside this",
    "home.styles.title": "One portfolio, ten styles",
    "home.styles.lead": "Try each one. Type, colour, art and motion change while your content stays the same.",
    "home.blocks.title": "Every block has its own layout",
    "home.blocks.lead": "Over 160 variants, from projects and skills to character sheets and showreels. Many of them move.",
    "home.jobs.title": "Start from a template for your work",
    "home.jobs.lead": "The layout is ready when you open it. You only change the content.",
    "home.jobs.all": "See all templates",
    "home.draw.title": "Draw the block you can't find",
    "home.draw.lead": "Draw it in the builder, or upload an SVG, PNG, JPG or WebP file and choose how it moves.",
    "home.link.title": "Recruiters only need the link",
    "home.link.lead": "No download and no sign-in. Edit your draft freely; visitors see changes after you publish.",
    "home.end": "Your page starts with one block",
    "nav.home": "Home",
    "nav.templates": "Templates",
    "nav.login": "Login",
    "nav.register": "Register",
    "nav.logout": "Logout",
    "nav.profile": "Account",
    "nav.manageProfile": "Profile data",
  }
};

const I18nContext = createContext<I18nContextProps | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("vi");

  useEffect(() => {
    const saved = localStorage.getItem("locale") as Locale;
    if (saved === "vi" || saved === "en") {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("locale", newLocale);
  };

  const t = (key: string): string => {
    const langData = translations[locale];
    // @ts-ignore
    return langData[key] || key;
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
