"use client";

import { createContext, useContext } from "react";
import { type Locale, type Translate } from "./core";
import { pageTranslate } from "./page-words";

/** Ngôn ngữ chủ trang chọn cho portfolio, không phụ thuộc người xem đang dùng ngôn ngữ nào */
export const PageLang = createContext<Locale>("vi");

/** Dành cho các khối trong trang portfolio */
export const useT = (): Translate => pageTranslate(useContext(PageLang));
