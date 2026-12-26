"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, SquarePen } from "lucide-react";
import { toast } from "sonner";
import { PageView } from "@/builder/PageView";
import { reviewPage, type Task } from "@/builder/review";
import { pageLang } from "@/builder/theme";
import type { CustomComponent, EditorPage, PortfolioData } from "@/builder/types";
import { Scaled } from "@/components/site/Preview";
import { useAuthModal } from "@/context/AuthModalContext";
import { localeTag, useLocale, useT, useTranslator } from "@/i18n";
import { useGetMeQuery } from "@/store/queries/auth";
import { useGetMyComponentsQuery, useGetMyPageDataQuery, useGetMyPageQuery } from "@/store/queries/builder";
import { useGetMyStatsQuery } from "@/store/queries/stats";
import { errorMessage } from "@/utils/errorMessage";
import { useSiteAddress } from "@/utils/siteAddress";
import "./desk.css";

/** Bản nháp đã sửa sau lần xuất bản cuối. Xuất bản cũng ghi giờ sửa, nên chừa vài giây */
const hasNews = (page: EditorPage) => !!page.publishedAt && Date.parse(page.updatedAt) - Date.parse(page.publishedAt) > 5000;

function PageCard({ page, data, components }: { page: EditorPage; data: PortfolioData; components: Record<string, CustomComponent> }) {
  const t = useT();
  const doc = useMemo(() => ({ ...page.draft, components, blocks: page.draft.blocks.filter((block) => !block.hidden).slice(0, 5) }), [page.draft, components]);
  return (
    <Link href="/manager/builder" className="dk-page" aria-label={t("Sửa portfolio")}>
      <span inert aria-hidden="true"><Scaled width={1180}><PageView doc={doc} data={data} mode="thumb" /></Scaled></span>
      <b><SquarePen size={17} />{t("Sửa trang")}</b>
    </Link>
  );
}

function LinkCard({ page }: { page: EditorPage }) {
  const t = useT();
  const tag = localeTag(useLocale());
  const address = useSiteAddress();
  const link = page.domain ? `https://${page.domain}` : `${address}/p/${page.slug}`;
  const live = !!page.publishedAt && page.isPublic;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("Trình duyệt không cho chép tự động. Bạn bôi đen link rồi chép nhé."));
    }
  };
  if (!live) return (
    <div className="dk-link">
      <h2>{page.publishedAt ? t("Link đang tắt") : t("Chưa ai xem được trang này")}</h2>
      <p className="st-lead">{page.publishedAt ? t("Mở trình ghép, bấm Xuất bản để bật lại link.") : t("Xuất bản xong bạn sẽ có một link để gửi cho nhà tuyển dụng.")}</p>
      <div className="st-row"><Link href="/manager/builder" className="st-btn st-main">{t("Mở trình ghép")}</Link></div>
    </div>
  );
  return (
    <div className="dk-link">
      <h2>{t("Portfolio đang công khai")}</h2>
      <p className="st-lead">{t("Xuất bản ngày {}.", new Date(page.publishedAt!).toLocaleDateString(tag))} {hasNews(page) && t("Bạn đã sửa thêm sau đó, người xem chưa thấy bản mới.")}</p>
      <p className="dk-address">{link.replace(/^https?:\/\//, "")}</p>
      <div className="st-row">
        <button type="button" className="st-btn st-main" onClick={copy}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? t("Đã chép") : t("Chép link")}</button>
        <a href={link} target="_blank" rel="noopener" className="st-btn"><ArrowUpRight size={17} />{t("Mở trang")}</a>
        {hasNews(page) && <Link href="/manager/builder" className="st-btn">{t("Xuất bản bản mới")}</Link>}
      </div>
    </div>
  );
}

function Tasks({ tasks, published }: { tasks: Task[]; published: boolean }) {
  const t = useT();
  const left = tasks.filter((item) => !item.done);
  return (
    <section>
      <h2>{left.length ? t(published ? "Còn {} việc để trang tốt hơn" : "Còn {} việc nữa là gửi được", left.length) : t("Trang đã sẵn sàng để gửi")}</h2>
      <div className="dk-bar" aria-hidden="true">{tasks.map((item) => <i key={item.id} className={item.done ? "is-done" : ""} />)}</div>
      <ul className="dk-tasks">
        {[...left, ...tasks.filter((item) => item.done)].map((item) => (
          <li key={item.id} className={item.done ? "is-done" : ""}>
            <i aria-hidden="true">{item.done && <Check size={14} strokeWidth={3} />}</i>
            {item.done ? <span>{item.name}<span className="sr-only">, {t("đã xong")}</span></span>
              : <div><Link href={item.href}>{item.name}</Link>{item.hint && <p className="st-muted">{item.hint}</p>}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Visits() {
  const t = useT();
  const { data } = useGetMyStatsQuery(7);
  if (!data) return null;
  const total = data.days.reduce((sum, item) => sum + item.visits, 0);
  const top = Math.max(3, ...data.days.map((item) => item.visits));
  return (
    <section>
      <h2>{t("Người xem 7 ngày qua")}</h2>
      {total ? <>
        <p className="dk-total"><strong>{total}</strong> {t("lượt mở trang")}</p>
        <div className="dk-days" role="img" aria-label={t("{} lượt mở trang trong 7 ngày", total)}>{data.days.map((item) => <i key={item.day} style={{ "--h": item.visits / top } as CSSProperties} />)}</div>
      </> : <p className="st-lead">{data.published ? t("Chưa có ai mở link. Bạn thử gửi cho một người quen trước nhé.") : t("Số người xem sẽ hiện ở đây sau khi bạn xuất bản.")}</p>}
      <Link href="/manager/stats" className="st-link">{t("Xem chi tiết")}</Link>
    </section>
  );
}

function Desk({ page, data }: { page: EditorPage; data: PortfolioData }) {
  const t = useT();
  const inPage = useTranslator(pageLang(page.draft.theme));
  const { data: mine } = useGetMyComponentsQuery();
  const components = useMemo(() => Object.fromEntries((mine ?? []).map((item) => [item.id, item])), [mine]);
  const tasks = useMemo(() => reviewPage(page.draft, data, !!page.publishedAt, inPage, t), [page, data, inPage, t]);
  if (!page.draft.blocks.length) return (
    <div className="st-empty is-work"><h2>{t("Trang của bạn đang trống")}</h2><p className="st-lead">{t("Chọn một mẫu gần với nghề của bạn, hoặc mở trình ghép và trả lời một câu hỏi.")}</p>
      <div className="st-row"><Link href="/manager/builder" className="st-btn st-main">{t("Mở trình ghép")}</Link><Link href="/templates" className="st-btn">{t("Xem kho mẫu")}</Link></div></div>
  );
  return <>
    <div className="dk-top"><PageCard page={page} data={data} components={components} /><LinkCard page={page} /></div>
    <div className="dk-more"><Tasks tasks={tasks} published={!!page.publishedAt} /><Visits /></div>
  </>;
}

export default function DeskPage() {
  const t = useT();
  const me = useGetMeQuery();
  const { openLogin } = useAuthModal();
  const signedIn = !!me.data;
  const page = useGetMyPageQuery(undefined, { skip: !signedIn });
  const data = useGetMyPageDataQuery(undefined, { skip: !signedIn });
  const problem = page.error ?? data.error;
  return (
    <div className="st"><div className="st-wrap st-page">
      {signedIn ? <>
        <header><h1>{t("Portfolio của tôi")}</h1></header>
        {page.data && data.data ? <Desk page={page.data} data={data.data} />
          : problem ? <div className="st-empty"><p>{errorMessage(problem, t("Chưa mở được trang của bạn"))}</p><button type="button" className="st-btn" onClick={() => { page.refetch(); data.refetch(); }}>{t("Thử lại")}</button></div>
            : <div className="dk-top" role="status" aria-label={t("Đang mở portfolio của bạn")}><span className="dk-page" /></div>}
      </> : me.isLoading ? <p role="status">{t("Đang mở portfolio của bạn")}</p>
        : <div className="st-empty"><h1>{t("Đăng nhập để xem portfolio của bạn")}</h1><button type="button" className="st-btn st-main" onClick={openLogin}>{t("Đăng nhập")}</button></div>}
    </div></div>
  );
}
