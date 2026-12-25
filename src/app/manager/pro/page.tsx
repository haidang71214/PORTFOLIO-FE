"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CircleDashed, Copy } from "lucide-react";
import { toast } from "sonner";
import { useAuthModal } from "@/context/AuthModalContext";
import { useGetMeQuery } from "@/store/queries/auth";
import { useGetMyPageQuery } from "@/store/queries/builder";
import { useCheckDomainMutation, useClaimDomainMutation, useGetMyPlanQuery, useRemoveDomainMutation, type OwnDomain } from "@/store/queries/pro";
import { errorMessage } from "@/utils/errorMessage";
import { localeTag, useLocale, useT } from "@/i18n";
import "./pro.css";

/** Không hạn thì server giữ một ngày rất xa */
const FOREVER_YEAR = 2900;

function CopyText({ text }: { text: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      toast.error(t("Trình duyệt không cho chép tự động. Bạn bôi đen rồi chép nhé."));
    }
  };
  return <span className="pro-copy"><code>{text}</code><button type="button" className="st-btn st-icon" aria-label={t("Chép {}", text)} onClick={copy}>{done ? <Check size={16} /> : <Copy size={16} />}</button></span>;
}

const Status = ({ done, children }: { done: boolean; children: React.ReactNode }) =>
  <li className={done ? "is-done" : ""}>{done ? <Check size={18} aria-hidden="true" /> : <CircleDashed size={18} aria-hidden="true" />}<span>{children}</span></li>;

function Records({ domain }: { domain: OwnDomain }) {
  const t = useT();
  const [check, { isLoading }] = useCheckDomainMutation();
  const [remove, { isLoading: removing }] = useRemoveDomainMutation();
  const { host, target, txt, verified, pointing } = domain;
  const ip = target && target.ip;
  const rows = [
    { type: "TXT", name: txt.name, value: txt.value },
    ...(ip ? [{ type: "A", name: host, value: ip }, ...(host.startsWith("www.") ? [] : [{ type: "A", name: `www.${host}`, value: ip }])] : []),
  ];
  const run = async () => {
    try {
      const { domain: now } = await check().unwrap();
      if (now?.verified && now.pointing) toast.success(t("Tên miền đã chạy"));
      else toast(t("Chưa thấy đủ bản ghi. Có nơi mất vài giờ mới cập nhật, bạn thử lại sau nhé."));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const drop = async () => {
    try {
      await remove().unwrap();
      toast.success(t("Đã gỡ tên miền"));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return <>
    <p className="pro-host"><strong>{host}</strong>{verified && pointing && <a href={`https://${host}`} target="_blank" rel="noopener" className="st-link">{t("Mở thử")}</a>}</p>
    <ul className="pro-status">
      <Status done={verified}>{verified ? t("Đã xác nhận tên miền là của bạn") : t("Chưa thấy bản ghi TXT xác nhận")}</Status>
      <Status done={pointing}>{pointing ? t("Đã trỏ về DenDen") : target ? t("Tên miền chưa trỏ về DenDen") : t("DenDen chưa lên mạng nên chưa có địa chỉ để trỏ về")}</Status>
    </ul>
    {!(verified && pointing) && <>
      <p>{t("Vào trang quản lý DNS ở nơi bạn mua tên miền, thêm các dòng này:")}</p>
      <div className="pro-records"><table className="ad-table"><thead><tr><th>{t("Loại")}</th><th>{t("Tên")}</th><th>{t("Giá trị")}</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.type + row.name}><td>{row.type}</td><td><CopyText text={row.name} /></td><td><CopyText text={row.value} /></td></tr>)}</tbody></table></div>
      <p className="st-muted">{t("Nếu nơi bán tự thêm đuôi tên miền, bạn chỉ gõ phần đứng trước, ví dụ _denden, @ hoặc www.")}</p>
    </>}
    <div className="st-row">
      {!(verified && pointing) && <button type="button" className="st-btn st-main" disabled={isLoading} onClick={run}>{isLoading ? t("Đang kiểm tra") : t("Kiểm tra")}</button>}
      <button type="button" className="st-btn st-danger" disabled={removing} onClick={drop}>{t("Gỡ tên miền")}</button>
    </div>
  </>;
}

function DomainForm() {
  const t = useT();
  const [host, setHost] = useState("");
  const [problem, setProblem] = useState("");
  const [claim, { isLoading }] = useClaimDomainMutation();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProblem("");
    try {
      await claim(host).unwrap();
    } catch (error) {
      setProblem(errorMessage(error));
    }
  };
  return (
    <form className="pro-form" onSubmit={submit}>
      <label className="st-field"><span>{t("Tên miền bạn đã mua")}</span><input className="st-input" name="host" autoCapitalize="none" spellCheck={false} placeholder="tenban.com" value={host} onChange={(event) => setHost(event.target.value)} /></label>
      <button type="submit" className="st-btn st-main" disabled={isLoading || !host.trim()}>{t("Nối tên miền")}</button>
      {problem && <p className="st-error" role="alert">{problem}</p>}
    </form>
  );
}

export default function ProPage() {
  const t = useT();
  const tag = localeTag(useLocale());
  const { data: me, isLoading: signingIn } = useGetMeQuery();
  const { openLogin } = useAuthModal();
  const { data: plan, error, refetch } = useGetMyPlanQuery(undefined, { skip: !me, refetchOnMountOrArgChange: true });
  const { data: page } = useGetMyPageQuery(undefined, { skip: !me });
  const until = plan?.until ? new Date(plan.until) : null;
  const own = plan?.domain?.host;
  return (
    <div className="st"><div className="st-wrap st-page pro-page">
      <header className="pro-hero">
        <div>
          <h1>{t("Portfolio ở địa chỉ mang tên bạn")}</h1>
          <p>{t("Gói Pro cho bạn tên miền riêng, bỏ dòng chữ DenDen cuối trang và xem lại 90 ngày người xem.")}</p>
        </div>
        <p className="pro-address"><s>denden/p/{page?.slug ?? "ten-ban"}</s><strong>{own ?? t("tenban.com")}</strong></p>
      </header>
      {!me && !signingIn ? <div className="st-row"><button type="button" className="st-btn st-main" onClick={openLogin}>{t("Đăng nhập để xem gói của bạn")}</button></div>
        : error ? <div className="st-empty"><p>{errorMessage(error)}</p><button type="button" className="st-btn" onClick={() => refetch()}>{t("Thử lại")}</button></div>
          : !plan ? <p role="status">{t("Đang tải")}</p>
            : plan.pro ? <>
              <p className="pro-plan"><strong>{t("Bạn đang dùng gói Pro")}</strong> {until && until.getFullYear() < FOREVER_YEAR ? t("tới hết ngày {}", until.toLocaleDateString(tag)) : t("không giới hạn thời gian")}</p>
              <section className="st-section"><h2>{t("Tên miền riêng")}</h2>{plan.domain ? <Records key={plan.domain.host} domain={plan.domain} /> : <DomainForm />}</section>
              <section className="st-section"><h2>{t("Phần còn lại đã bật sẵn")}</h2><p>{t("Cuối portfolio không còn dòng chữ DenDen.")} <Link className="st-link" href="/manager/stats">{t("Xem người xem trong 90 ngày")}</Link></p></section>
            </> : <section className="st-section">
              <h2>{until ? t("Gói Pro của bạn đã hết hạn") : t("Bạn đang dùng gói thường")}</h2>
              <p>{t("Gói thường vẫn ghép, xuất bản và chia sẻ đầy đủ. Gói Pro chưa mở bán, hiện quản trị viên bật cho từng người.")}</p>
              {plan.domain && <p>{t("Tên miền {} được giữ lại và chạy tiếp ngay khi bạn gia hạn.", plan.domain.host)}</p>}
            </section>}
    </div></div>
  );
}
