"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { blockType } from "@/builder/catalog";
import { Modal } from "@/components/site/Modal";
import { useAuthModal } from "@/context/AuthModalContext";
import { useGetMeQuery } from "@/store/queries/auth";
import { useSavePageSettingsMutation } from "@/store/queries/builder";
import { useClearMyStatsMutation, useGetMyStatsQuery, type VisitReport } from "@/store/queries/stats";
import { errorMessage } from "@/utils/errorMessage";
import { localeTag, useLocale, useT } from "@/i18n";
import "./stats.css";

const RANGES = [7, 30, 90];
type Day = VisitReport["days"][number];

/** Cột mỗi ngày. Rê chuột, chạm hoặc dùng phím mũi tên để xem từng ngày */
function DayBars({ days }: { days: Day[] }) {
  const t = useT();
  const tag = localeTag(useLocale());
  const [at, setAt] = useState<number>();
  const top = Math.max(4, ...days.map((item) => item.visits));
  const best = days.findIndex((item) => item.visits === Math.max(...days.map((one) => one.visits)));
  const name = (day: string, long = false) => new Date(`${day}T00:00:00Z`).toLocaleDateString(tag, { timeZone: "UTC", day: "numeric", month: "numeric", ...(long && { weekday: "long" }) });
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(days.length - 1, Math.floor(((event.clientX - box.left) / box.width) * days.length))));
  };
  const onKey = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    setAt((now) => Math.max(0, Math.min(days.length - 1, (now ?? days.length - 1) + step)));
  };
  const shown = at === undefined ? undefined : days[at];
  return (
    <div className="vs-chart">
      <div className="vs-bars" role="img" tabIndex={0} aria-label={t("Lượt xem từng ngày, nhiều nhất là {} lượt ngày {}", days[best].visits, name(days[best].day))}
        onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setAt(undefined)} onKeyDown={onKey} onBlur={() => setAt(undefined)}>
        {days.map((item, index) => <span key={item.day} className={index === at ? "is-on" : ""} style={{ "--h": item.visits / top, "--i": index / days.length } as CSSProperties}>
          {index === best && item.visits > 0 && at === undefined && <b>{item.visits}</b>}
          <i />
        </span>)}
        {shown && <p className="vs-tip" role="status" style={{ "--x": (at! + 0.5) / days.length } as CSSProperties}><strong>{t("{} lượt", shown.visits)}</strong>{t("{} người, {}", shown.visitors, name(shown.day, true))}</p>}
      </div>
      <p className="vs-axis"><span>{name(days[0].day)}</span><span>{name(days[Math.floor(days.length / 2)].day)}</span><span>{t("Hôm nay")}</span></p>
    </div>
  );
}

function HourBars({ hours }: { hours: VisitReport["hours"] }) {
  const t = useT();
  const counts = Array.from({ length: 24 }, (_, hour) => hours.find((item) => item.hour === hour)?.count ?? 0);
  const top = Math.max(1, ...counts);
  return <>
    <ol className="vs-hours">{counts.map((count, hour) => <li key={hour} title={t("{} giờ: {} lượt", hour, count)} style={{ "--p": count / top } as CSSProperties}><span className="sr-only">{t("{} giờ: {} lượt", hour, count)}</span></li>)}</ol>
    <p className="vs-axis" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></p>
  </>;
}

function Bars({ items }: { items: { key: string; name: string; note?: string; value: number; label: string }[] }) {
  const top = Math.max(1, ...items.map((item) => item.value));
  return <ul className="ad-bars">{items.map((item) => <li key={item.key}><span>{item.name}{item.note && <small>{item.note}</small>}</span><span>{item.label}</span><i aria-hidden="true"><b style={{ transform: `scaleX(${item.value / top})` }} /></i></li>)}</ul>;
}

function Report({ report }: { report: VisitReport }) {
  const t = useT();
  const { days } = report;
  const [table, setTable] = useState(false);
  const visits = days.reduce((sum, item) => sum + item.visits, 0);
  const visitors = days.reduce((sum, item) => sum + item.visitors, 0);
  const seconds = report.sections.reduce((sum, item) => sum + item.seconds, 0);
  const time = (value: number) => value < 60 ? t("{} giây", Math.round(value)) : value >= 3600 ? t("{} giờ {} phút", Math.floor(value / 3600), Math.floor((value % 3600) / 60)) : t("{} phút {} giây", Math.floor(value / 60), Math.round(value % 60));
  if (!visits) return (
    <div className="st-empty">
      <h2>{t("Chưa có ai ghé trong khoảng này")}</h2>
      <p className="st-muted">{report.published ? t("Gửi link portfolio cho vài người, số liệu sẽ hiện sau lượt xem đầu tiên. Bạn tự mở thì không tính.") : t("Portfolio chưa công khai nên chưa ai mở được. Xuất bản xong là bắt đầu đếm.")}</p>
      <Link href="/manager/builder" className="st-btn st-main">{report.published ? t("Lấy link portfolio") : t("Mở trình ghép")}</Link>
    </div>
  );
  const sourceName = (key: string) => key || t("Mở thẳng link");
  const read = [...report.sections].sort((a, b) => b.seconds - a.seconds);
  return <>
    <dl className="ad-figures vs-figures">
      <div><dt>{t("Lượt xem")}</dt><dd>{visits}</dd></div>
      <div><dt>{t("Người xem")}</dt><dd>{visitors}</dd></div>
      <div><dt>{t("Đọc trung bình")}</dt><dd>{time(seconds / visits)}</dd></div>
    </dl>
    <section className="st-section">
      <div className="st-between"><h2>{t("Từng ngày")}</h2><button type="button" className="st-link" aria-pressed={table} onClick={() => setTable(!table)}>{table ? t("Xem biểu đồ") : t("Xem dạng bảng")}</button></div>
      {table ? <div className="vs-table"><table className="ad-table"><thead><tr><th>{t("Ngày")}</th><th>{t("Lượt xem")}</th><th>{t("Người xem")}</th></tr></thead><tbody>{[...days].reverse().map((item) => <tr key={item.day}><td>{item.day.split("-").reverse().join("/")}</td><td>{item.visits}</td><td>{item.visitors}</td></tr>)}</tbody></table></div>
        : <DayBars key={days.length} days={days} />}
    </section>
    {read.length > 0 && <section className="st-section">
      <div><h2>{t("Phần được đọc lâu nhất")}</h2><p className="st-muted">{t("Cộng thời gian của mọi người xem. Phần nào ít được đọc thì thử đưa lên cao hơn hoặc viết gọn lại.")}</p></div>
      <Bars items={read.map((item) => {
        const type = blockType(item.type);
        const kind = type ? t(type.name) : item.type;
        return { key: item.id, name: item.title || kind, note: item.title && item.title !== kind ? kind : undefined, value: item.seconds, label: time(item.seconds) };
      })} />
    </section>}
    <div className="ad-two">
      <section className="st-section"><h2>{t("Giờ hay ghé")}</h2><HourBars hours={report.hours} /></section>
      <section className="st-section"><h2>{t("Đến từ đâu")}</h2><Bars items={report.sources.map((item) => ({ key: item.key, name: sourceName(item.key), value: item.count, label: t("{} lượt", item.count) }))} />
        <p className="st-muted">{t("{} lượt bằng điện thoại, {} lượt bằng máy tính.", report.devices.find((item) => item.key === "phone")?.count ?? 0, report.devices.find((item) => item.key === "computer")?.count ?? 0)}</p>
      </section>
    </div>
  </>;
}

function Settings({ counting, onChanged }: { counting: boolean; onChanged: () => void }) {
  const t = useT();
  const [asking, setAsking] = useState(false);
  const [save, { isLoading }] = useSavePageSettingsMutation();
  const [clear, { isLoading: clearing }] = useClearMyStatsMutation();
  const run = async (work: Promise<unknown>, done: string) => {
    try {
      await work;
      toast.success(done);
      onChanged();
    } catch (error) {
      toast.error(errorMessage(error, t("Chưa lưu được, bạn thử lại nhé")));
    }
    setAsking(false);
  };
  return (
    <section className="st-section vs-settings">
      <h2>{t("Cách đếm")}</h2>
      <label className="ad-check"><input type="checkbox" checked={counting} disabled={isLoading} onChange={(event) => run(save({ countVisits: event.target.checked }).unwrap(), event.target.checked ? t("Đã bật đếm lượt xem") : t("Đã tắt đếm lượt xem"))} />
        <span>{t("Đếm lượt xem portfolio của tôi")}<span className="st-muted">{t("Cuối trang có một dòng báo cho người xem biết. Web chỉ giữ con số, không giữ địa chỉ mạng hay ai đã xem, và bỏ qua lượt mở của chính bạn.")}</span></span></label>
      <button type="button" className="st-btn st-small st-danger" onClick={() => setAsking(true)}>{t("Xoá hết số liệu")}</button>
      {asking && <Modal title={t("Xoá hết số liệu người xem")} onClose={() => setAsking(false)}>
        <p>{t("Mọi con số từ trước tới nay sẽ mất và không lấy lại được. Portfolio không bị ảnh hưởng.")}</p>
        <div className="st-row"><button type="button" className="st-btn st-main" disabled={clearing} onClick={() => run(clear().unwrap(), t("Đã xoá số liệu"))}>{t("Xoá số liệu")}</button><button type="button" className="st-btn" onClick={() => setAsking(false)}>{t("Giữ lại")}</button></div>
      </Modal>}
    </section>
  );
}

export default function StatsPage() {
  const t = useT();
  const { data: me, isLoading: signingIn } = useGetMeQuery();
  const { openLogin } = useAuthModal();
  const [range, setRange] = useState(7);
  const { data, error, isLoading, refetch } = useGetMyStatsQuery(range, { skip: !me, refetchOnMountOrArgChange: true });
  const none = (error as { status?: number } | undefined)?.status === 404;
  return (
    <div className="st"><div className="st-wrap st-page vs-page">
      {!me && !signingIn ? <div className="st-empty"><h1>{t("Đăng nhập để xem ai đã ghé portfolio")}</h1><button type="button" className="st-btn st-main" onClick={openLogin}>{t("Đăng nhập")}</button></div> : <>
        <header className="st-between">
          <div><h1>{t("Người xem")}</h1><p className="st-lead">{t("Bao nhiêu người đã mở portfolio, lúc nào, và họ dừng lại ở đâu.")}</p></div>
          <div className="st-seg" role="group" aria-label={t("Khoảng thời gian")}>{RANGES.filter((days) => days === 7 || data?.pro).map((days) => <button key={days} type="button" aria-pressed={range === days} onClick={() => setRange(days)}>{t("{} ngày", days)}</button>)}</div>
        </header>
        {none ? <div className="st-empty"><h2>{t("Bạn chưa có portfolio")}</h2><p className="st-muted">{t("Ghép trang đầu tiên rồi xuất bản, số liệu sẽ hiện ở đây.")}</p><Link href="/manager/builder" className="st-btn st-main">{t("Ghép portfolio")}</Link></div>
          : error ? <div className="st-empty"><p>{errorMessage(error)}</p><button type="button" className="st-btn" onClick={() => refetch()}>{t("Thử lại")}</button></div>
            : isLoading || !data ? <p role="status">{t("Đang tải")}</p>
              : <><Report report={data} />{!data.pro && <p className="vs-more">{t("Gói thường xem được 7 ngày gần nhất. Gói Pro xem lại được 90 ngày.")} <Link href="/manager/pro">{t("Xem gói Pro")}</Link></p>}<Settings counting={data.counting} onChanged={refetch} /></>}
      </>}
    </div></div>
  );
}
