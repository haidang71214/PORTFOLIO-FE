"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Database, FolderKanban, LogOut, Menu, Shield, SquarePen, User, X } from "lucide-react";
import { useAuthModal } from "@/context/AuthModalContext";
import { useI18n } from "@/context/I18nContext";
import { useGetMeQuery, useLogoutMutation } from "@/store/queries/auth";
import { clearLoginToken } from "@/store/slices/auth";
import { useAppDispatch, useAppSelector } from "@/utils/redux";
import webStorageClient from "@/utils/webStorageClient";
import ThemeToggle from "@/Provider/ThemeToggle";
import LanguageToggle from "./LanguageToggle";

/** Portfolio công khai kiểu cũ có khung riêng */
const HIDDEN = /^\/(admin|portfolio)(\/|$)|^\/auth\/admin-login/;

export default function Navbar() {
  return HIDDEN.test(usePathname() ?? "") ? null : <NavbarContent />;
}

function NavbarContent() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { user, isAuthenticatedAccount } = useAppSelector((state) => state.auth);
  const { openLogin, openRegister } = useAuthModal();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const [logout] = useLogoutMutation();
  useGetMeQuery(undefined, { skip: !webStorageClient.getToken() });

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onPointer = (event: PointerEvent) => !bar.current?.contains(event.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    // Server cần xoá cookie refreshToken; dù gọi lỗi thì vẫn đăng xuất ở máy này
    await logout();
    dispatch(clearLoginToken());
  };

  const signedIn = isAuthenticatedAccount && !!user;
  const links = [["/", t("nav.home")], ["/templates", t("nav.templates")], ["/manager/builder", t("nav.builder")]] as const;
  const current = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href)) ? "page" as const : undefined;

  return (
    <header ref={bar} className={`st-nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="st-wrap st-nav-in">
        <Link href="/" className="st-brand">DenDen</Link>
        <nav aria-label={t("nav.main")}>{links.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}</nav>
        <div className="st-nav-end">
          <span className="st-wide"><LanguageToggle /></span>
          <ThemeToggle />
          {signedIn ? (
            <button type="button" className="st-avatar" aria-label={t("nav.account")} aria-expanded={open} onClick={() => setOpen(!open)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {user.images_url ? <img src={user.images_url} alt="" /> : user.username.slice(0, 1).toUpperCase()}
            </button>
          ) : <>
            <button type="button" className="st-btn st-small st-wide" onClick={openLogin}>{t("nav.login")}</button>
            <button type="button" className="st-btn st-small st-main" onClick={openRegister}>{t("nav.register")}</button>
          </>}
          <button type="button" className="st-btn st-icon st-burger" aria-label={t("nav.menu")} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {open && (
        <div className="st-menu">
          {signedIn && <div><p><strong>{user.username}</strong></p><p className="st-muted">{user.email}</p></div>}
          <span className="md:hidden">{links.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}</span>
          {signedIn ? <>
            {user.role === "admin" && <Link href="/admin"><Shield size={17} />{t("nav.admin")}</Link>}
            <Link href="/manager/builder"><SquarePen size={17} />{t("nav.builder")}</Link>
            <Link href="/manager/portfolio"><Database size={17} />{t("nav.manageProfile")}</Link>
            <Link href="/manager/projects"><FolderKanban size={17} />{t("nav.projects")}</Link>
            <Link href="/profile"><User size={17} />{t("nav.profile")}</Link>
            <button type="button" onClick={handleLogout}><LogOut size={17} />{t("nav.logout")}</button>
          </> : <button type="button" className="md:hidden" onClick={() => { setOpen(false); openLogin(); }}>{t("nav.login")}</button>}
        </div>
      )}
    </header>
  );
}
