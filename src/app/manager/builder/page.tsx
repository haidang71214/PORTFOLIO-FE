"use client";

import "@/builder/editor/editor.css";
import "@/builder/editor/drawn.css";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2 } from "@/components/site/icons";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect } from "react";
import { allTemplates } from "@/builder/templates";
import { useAuthModal } from "@/context/AuthModalContext";
import { useGetMeQuery } from "@/store/queries/auth";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";
import { useGetMyPageDataQuery, useGetMyPageQuery } from "@/store/queries/builder";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

const Editor = dynamic(() => import("@/builder/editor/Editor").then((module) => module.Editor), { ssr: false, loading: () => <Waiting /> });

function Waiting() {
  const t = useT();
  return <div className="ed-wait" role="status"><Loader2 className="animate-spin" size={22} /><p>{t("Đang mở trình ghép")}</p></div>;
}

export default function BuilderPage() {
  return <Suspense fallback={<Waiting />}><Builder /></Suspense>;
}

function Builder() {
  const t = useT();
  const asked = useSearchParams();
  const wanted = asked.get("mau");
  const focus = asked.get("khoi") ?? undefined;
  const me = useGetMeQuery();
  const { openLogin, openRegister } = useAuthModal();
  const signedIn = !!me.data;
  const page = useGetMyPageQuery(undefined, { skip: !signedIn });
  const data = useGetMyPageDataQuery(undefined, { skip: !signedIn });
  const { refetch } = data;
  const store = useGetAllTemplatesQuery(undefined, { skip: !wanted });
  // Mẫu trả phí chưa bán nên không mở được bằng cách sửa link
  const template = allTemplates(store.data).find((item) => item.id === wanted && item.price === 0);
  const templateDone = useCallback(() => window.history.replaceState(null, "", "/manager/builder"), []);

  // Người dùng hay sửa hồ sơ ở tab khác rồi quay lại
  useEffect(() => {
    if (!signedIn) return;
    const refresh = () => { if (document.visibilityState === "visible") refetch(); };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [signedIn, refetch]);

  if (page.data && data.data && !store.isLoading) return <Editor page={page.data} data={data.data} template={template} focus={focus} onTemplateDone={templateDone} onDataChange={refetch} />;
  if (store.isLoading || me.isLoading || page.isLoading || data.isLoading) return <Waiting />;
  if (!signedIn) return (
    <div className="ed-wait"><h1>{t("Tạo tài khoản để ghép portfolio")}</h1><p>{t("Miễn phí. Trang của bạn được lưu theo tài khoản, mở máy nào cũng sửa tiếp được.")}</p>
      <div className="ed-row"><button type="button" className="ed-btn ed-main" onClick={openRegister}>{t("Tạo tài khoản")}</button><button type="button" className="ed-btn" onClick={openLogin}>{t("Đăng nhập")}</button></div><Link href="/">{t("Về trang chủ")}</Link></div>
  );
  return (
    <div className="ed-wait"><h1>{t("Chưa mở được trang của bạn")}</h1><p>{errorMessage(page.error ?? data.error, t("Không kết nối được với server"))}</p>
      <button type="button" className="ed-btn ed-main" onClick={() => { page.refetch(); data.refetch(); }}>{t("Thử lại")}</button></div>
  );
}
