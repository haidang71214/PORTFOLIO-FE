"use client";

import { use, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Monitor, Smartphone } from "lucide-react";
import { PageView } from "@/builder/PageView";
import { allTemplates, localTemplate, styleOf } from "@/builder/templates";
import { Scaled, priceOf } from "@/components/site/Preview";
import { useGetMeQuery } from "@/store/queries/auth";
import { useGetMyPageDataQuery } from "@/store/queries/builder";
import { useGetAllTemplatesQuery } from "@/store/queries/templates";
import { useLocale, useT } from "@/i18n";

const onResize = (done: () => void) => {
  window.addEventListener("resize", done);
  return () => window.removeEventListener("resize", done);
};

export default function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const t = useT();
  const { id } = use(params);
  const { data: server, isLoading } = useGetAllTemplatesQuery();
  const { data: me } = useGetMeQuery();
  const { data: own } = useGetMyPageDataQuery(undefined, { skip: !me });
  const small = useSyncExternalStore(onResize, () => window.innerWidth < 720, () => false);
  const [picked, setPhone] = useState<boolean>();
  // Đang cầm điện thoại thì xem khổ điện thoại trước
  const phone = picked ?? small;
  const [mine, setMine] = useState(false);
  const lang = useLocale();
  const found = useMemo(() => allTemplates(server).find((one) => one.id === id), [server, id]);
  const item = useMemo(() => found && localTemplate(found, lang, t), [found, lang, t]);

  if (!item) return (
    <div className="st"><div className="st-wrap st-page">{isLoading
      ? <p role="status"><Loader2 className="st-spin" aria-hidden="true" />{t(" Đang mở mẫu")}</p>
      : <div className="st-empty"><h1>{t("Không tìm thấy mẫu này")}</h1><p className="st-lead">{t("Mẫu có thể đã được gỡ khỏi kho.")}</p><Link href="/templates" className="st-btn">{t("Về kho mẫu")}</Link></div>}</div></div>
  );
  const data = mine && own ? own : item.data;
  // Khối chưa có dữ liệu vẫn hiện chỗ trống khi xem bằng hồ sơ của mình, để biết cần điền gì
  const view = <PageView doc={mine ? item.doc : item.demo} data={data} mode={mine ? "edit" : "public"} />;

  return (
    <div className="st">
      <div className="st-viewer-bar">
        <div className="st-wrap">
          <Link href="/templates" className="st-btn st-icon" aria-label={t("Về kho mẫu")}><ArrowLeft size={20} /></Link>
          <h1>{item.name}</h1>
          <span className="st-muted">{[t(styleOf(item)), priceOf(item.price)].filter(Boolean).join(", ")}</span>
          {own && (
            <div className="st-seg" role="group" aria-label={t("Nội dung xem thử")}>
              <button type="button" aria-pressed={!mine} onClick={() => setMine(false)}>{t("Ví dụ")}</button>
              <button type="button" aria-pressed={mine} onClick={() => setMine(true)}>{t("Hồ sơ của tôi")}</button>
            </div>
          )}
          <div className="st-seg" role="group" aria-label={t("Khổ xem")}>
            <button type="button" aria-label={t("Khổ máy tính")} aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={17} /></button>
            <button type="button" aria-label={t("Khổ điện thoại")} aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={17} /></button>
          </div>
          {item.price > 0
            ? <button type="button" className="st-btn st-main" disabled>{t("Sắp có")}</button>
            : <Link href={`/manager/builder?mau=${encodeURIComponent(item.id)}`} className="st-btn st-main">{t("Dùng mẫu này")}</Link>}
        </div>
      </div>
      <div className="st-wrap st-viewer">
        {phone ? <div className="is-phone" key="phone">{view}</div> : <div key="desktop"><Scaled width={1200}>{view}</Scaled></div>}
      </div>
    </div>
  );
}
